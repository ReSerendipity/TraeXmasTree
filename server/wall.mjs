// V17 P1：雪地信箱（树语墙）后端
// 当前平台没有持久化存储：默认使用进程内 mock 存储，仅用于本地/单实例验收。
// 设置 WALL_BASE_URL（可选 WALL_TOKEN）后，本文件会把 /api/wall 转发到外部留言服务；
// 外部服务需要实现同一套契约：
//   GET    {WALL_BASE_URL}/messages?limit=30
//   POST   {WALL_BASE_URL}/messages       body: { text, nickname, mood, visitorId }
//   DELETE {WALL_BASE_URL}/messages/:id   header: x-wall-visitor
import { randomUUID } from 'node:crypto';

const MAX_TEXT = 48;
const MAX_NAME = 16;
const MAX_BODY = 4096;
const KEEP_MAX = 200;
const LIST_LIMIT = 30;
const MOODS = new Set(['hope', 'thanks', 'cheer', 'peace']);
const BANNED_WORDS = [
  '操你',
  '傻逼',
  '草泥马',
  '妈的',
  '色情',
  '裸聊',
  '赌博',
  '代刷',
  '刷单',
  '加微信',
  'fuck',
  'shit',
  'bitch',
];
const VISITOR_RE = /^[A-Za-z0-9_-]{8,64}$/;
const ID_RE = /^[A-Za-z0-9-]{6,64}$/;

/** 进程内 mock 数据：重启 / 重新部署 / 多实例都会丢，绝不声称持久化 */
const mockMessages = [];
const rateBuckets = new Map();

function sendJson(res, data, status = 200, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function wallMeta() {
  const remote = typeof process.env.WALL_BASE_URL === 'string' && /^https?:\/\//i.test(process.env.WALL_BASE_URL);
  return {
    mode: remote ? 'remote' : 'mock',
    persistent: remote,
    label: remote ? '外部留言服务' : '本地演示模式（非持久化）',
    note: remote
      ? '留言通过后端转发到外部留言服务保存。'
      : '当前未接入外部存储：留言只保存在这台服务进程的内存里，服务重启、重新部署或切换到其他实例后会清空；仅用于本地演示与验收。',
  };
}

function normalizeText(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u200b-\u200f\ufeff]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeName(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u200b-\u200f\ufeff]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasBlockedContent(text) {
  const lower = text.toLowerCase();
  if (/(https?:\/\/|www\.)/i.test(text)) return 'links_not_allowed';
  if (BANNED_WORDS.some((w) => lower.includes(w.toLowerCase()))) return 'blocked_content';
  return '';
}

function clientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) return xff.split(',')[0].trim();
  const real = req.headers['x-real-ip'];
  if (typeof real === 'string' && real.trim()) return real.trim();
  return req.socket?.remoteAddress || 'unknown';
}

function getVisitor(req, url) {
  const raw =
    (typeof req.headers['x-wall-visitor'] === 'string' ? req.headers['x-wall-visitor'] : '') ||
    url.searchParams.get('visitor') ||
    '';
  const visitor = raw.trim();
  return VISITOR_RE.test(visitor) ? visitor : '';
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('too_large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', (err) => reject(err));
  });
}

function checkRateLimit(ip, visitor) {
  const now = Date.now();
  const cooldownMs = Math.max(3000, Number(process.env.WALL_COOLDOWN_MS) || 15000);
  const hourlyMax = Math.max(1, Number(process.env.WALL_HOURLY_MAX) || 12);
  const ipHourlyMax = Math.max(hourlyMax, Number(process.env.WALL_IP_HOURLY_MAX) || 40);
  const hourAgo = now - 3600_000;

  const sweep = (key) => {
    const arr = (rateBuckets.get(key) || []).filter((t) => t > hourAgo);
    if (arr.length) rateBuckets.set(key, arr);
    else rateBuckets.delete(key);
    return arr;
  };

  const vKey = `v:${ip}|${visitor}`;
  const vTimes = sweep(vKey);
  const last = vTimes[vTimes.length - 1] || 0;
  if (last && now - last < cooldownMs) {
    return Math.ceil((cooldownMs - (now - last)) / 1000);
  }
  if (vTimes.length >= hourlyMax) {
    return Math.ceil((vTimes[0] + 3600_000 - now) / 1000);
  }
  const ipKey = `ip:${ip}`;
  const ipTimes = sweep(ipKey);
  if (ipTimes.length >= ipHourlyMax) {
    return Math.ceil((ipTimes[0] + 3600_000 - now) / 1000);
  }

  vTimes.push(now);
  ipTimes.push(now);
  rateBuckets.set(vKey, vTimes);
  rateBuckets.set(ipKey, ipTimes);
  if (rateBuckets.size > 5000) rateBuckets.delete(rateBuckets.keys().next().value);
  return 0;
}

function publicMessage(m, visitor) {
  return {
    id: m.id,
    text: m.text,
    nickname: m.nickname,
    mood: m.mood,
    createdAt: m.createdAt,
    mine: !!visitor && m.visitorId === visitor,
  };
}

function listLocal(visitor) {
  const sorted = [...mockMessages].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return {
    messages: sorted.slice(0, LIST_LIMIT).map((m) => publicMessage(m, visitor)),
    total: mockMessages.length,
    meta: wallMeta(),
  };
}

function createLocal(body, req, visitor) {
  const text = normalizeText(body?.text);
  const nicknameRaw = normalizeName(body?.nickname);
  const nickname = nicknameRaw.slice(0, MAX_NAME) || '路过雪地的人';
  const mood = MOODS.has(body?.mood) ? body.mood : 'hope';

  if (!text) return { status: 400, error: 'empty_text', message: '写一句想留在雪地里的话吧。' };
  if (Array.from(text).length > MAX_TEXT) {
    return { status: 400, error: 'too_long', message: `留言最多 ${MAX_TEXT} 个字。` };
  }
  if (nicknameRaw && Array.from(nicknameRaw).length > MAX_NAME + 8) {
    return { status: 400, error: 'name_too_long', message: `昵称最多 ${MAX_NAME} 个字。` };
  }
  const blocked = hasBlockedContent(text) || hasBlockedContent(nickname);
  if (blocked) {
    return { status: 400, error: blocked, message: blocked === 'links_not_allowed' ? '信箱里暂时不能放链接。' : '这句话里有不适合公开展示的内容。' };
  }

  const ip = clientIp(req);
  const wait = checkRateLimit(ip, visitor);
  if (wait > 0) {
    return {
      status: 429,
      error: 'rate_limited',
      message: `写慢一点，${wait} 秒后再来投信。`,
      retryAfterSec: wait,
      headers: { 'retry-after': String(wait) },
    };
  }

  const message = {
    id: randomUUID(),
    text,
    nickname,
    mood,
    createdAt: new Date().toISOString(),
    visitorId: visitor,
    ip,
  };
  mockMessages.push(message);
  if (mockMessages.length > KEEP_MAX) mockMessages.splice(0, mockMessages.length - KEEP_MAX);
  return { status: 201, data: { message: publicMessage(message, visitor), total: mockMessages.length, meta: wallMeta() } };
}

function deleteLocal(id, req, url) {
  const visitor = getVisitor(req, url);
  if (!visitor) return { status: 400, error: 'visitor_required', message: '缺少访客标识，无法删除留言。' };
  const idx = mockMessages.findIndex((m) => m.id === id);
  if (idx < 0) return { status: 404, error: 'not_found', message: '这条留言已经不在了。' };
  if (mockMessages[idx].visitorId !== visitor) {
    return { status: 403, error: 'not_owner', message: '只能取下自己写的那一条。' };
  }
  mockMessages.splice(idx, 1);
  return { status: 200, data: { ok: true, total: mockMessages.length, meta: wallMeta() } };
}

async function proxyRemote(req, res, url, body) {
  const base = String(process.env.WALL_BASE_URL || '').replace(/\/+$/, '');
  const token = process.env.WALL_TOKEN || '';
  const method = req.method === 'HEAD' ? 'GET' : req.method;
  let target = `${base}/messages`;
  let pathSuffix = '';
  if (url.pathname.startsWith('/api/wall/')) {
    const id = url.pathname.slice('/api/wall/'.length);
    if (!ID_RE.test(id)) {
      sendJson(res, { error: 'bad_id', message: '留言编号不正确。' }, 400);
      return;
    }
    pathSuffix = `/${id}`;
    target += pathSuffix;
  } else if (method === 'GET') {
    target += '?limit=30';
  }

  const headers = {
    Accept: 'application/json',
    'x-wall-visitor': getVisitor(req, url) || '',
    'x-forwarded-for': clientIp(req),
    'user-agent': 'TRAE-Xmas-Tree/1.0 wall-proxy',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(target, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    const text = await r.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: 'wall_upstream_bad_json' };
    }
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      data.meta = { ...(data.meta || {}), ...wallMeta() };
    }
    sendJson(res, data, r.status);
  } catch {
    sendJson(res, { error: 'wall_upstream_error', message: '外部留言服务暂时不可用。', meta: wallMeta() }, 502);
  } finally {
    clearTimeout(timer);
  }
}

export async function handleWallApi(req, res, url) {
  const method = req.method || 'GET';
  const remote = wallMeta().mode === 'remote';
  const visitor = getVisitor(req, url);

  if (method === 'OPTIONS') {
    res.writeHead(204, { allow: 'GET, HEAD, POST, DELETE, OPTIONS' });
    res.end();
    return;
  }

  if (method === 'GET' || method === 'HEAD') {
    if (remote) {
      await proxyRemote(req, res, url);
      return;
    }
    const data = listLocal(visitor);
    if (method === 'HEAD') {
      const body = JSON.stringify(data);
      res.writeHead(200, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        'content-length': Buffer.byteLength(body),
      });
      res.end();
      return;
    }
    sendJson(res, data);
    return;
  }

  if (method === 'POST') {
    if (url.pathname !== '/api/wall' && url.pathname !== '/api/wall/') {
      sendJson(res, { error: 'not_found' }, 404);
      return;
    }
    if (!visitor) {
      sendJson(res, { error: 'visitor_required', message: '缺少访客标识，无法投信。' }, 400);
      return;
    }
    let body;
    try {
      const raw = await readBody(req);
      body = raw ? JSON.parse(raw) : {};
    } catch (e) {
      const status = e?.status === 413 ? 413 : 400;
      sendJson(res, { error: status === 413 ? 'too_large' : 'bad_json', message: status === 413 ? '留言内容太长了。' : '请求格式不正确。' }, status);
      return;
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      sendJson(res, { error: 'bad_json', message: '请求格式不正确。' }, 400);
      return;
    }
    if (remote) {
      await proxyRemote(req, res, url, { ...body, visitorId: visitor });
      return;
    }
    const out = createLocal(body, req, visitor);
    if (out.error) {
      sendJson(res, { error: out.error, message: out.message, retryAfterSec: out.retryAfterSec }, out.status, out.headers);
      return;
    }
    sendJson(res, out.data, out.status);
    return;
  }

  if (method === 'DELETE') {
    let id = '';
    if (url.pathname.startsWith('/api/wall/')) {
      id = url.pathname.slice('/api/wall/'.length);
    } else if (url.pathname === '/api/wall' || url.pathname === '/api/wall/') {
      id = url.searchParams.get('id') || '';
    }
    if (!ID_RE.test(id)) {
      sendJson(res, { error: 'bad_id', message: '留言编号不正确。' }, 400);
      return;
    }
    if (remote) {
      await proxyRemote(req, res, url);
      return;
    }
    const out = deleteLocal(id, req, url);
    if (out.error) {
      sendJson(res, { error: out.error, message: out.message }, out.status);
      return;
    }
    sendJson(res, out.data, out.status);
    return;
  }

  sendJson(res, { error: 'method_not_allowed', message: '不支持的请求方法。' }, 405, { allow: 'GET, HEAD, POST, DELETE, OPTIONS' });
}

/** 测试辅助：清空 mock 数据与限频记录（仅 node 测试脚本使用） */
export function __resetWallForTest() {
  mockMessages.length = 0;
  rateBuckets.clear();
}