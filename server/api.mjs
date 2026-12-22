// TRAE 社区圣诞树 —— 后端薄代理（只读 forum.trae.cn 公开 JSON，带内存缓存与降级）
// 同时被 Vite 开发/预览中间件（vite.config.ts）与生产服务器（server.mjs）复用。
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleWallApi } from './wall.mjs';

const FORUM = 'https://forum.trae.cn';
const UA = 'TRAE-Community-Xmas-Tree/1.0 (read-only public data demo)';
export const DEFAULT_TAG_PATH = '138-tag/138'; // #圣诞VibeCoding
export const ACTIVITY_TOPIC_URL = `${FORUM}/t/topic/615886`;
export const ACTIVITY_CATEGORY_URL = `${FORUM}/c/10-category/10`;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_FILE = path.join(__dirname, '..', 'src', 'data', 'snapshot.json');
// V8：年度公开样本库（由 scripts/collectCohort.mjs 采集，仅服务端读取，不进前端包）
const COHORT_FILE = path.join(__dirname, 'data', 'cohort.json');

/** summary 字段 → cohort.json 数值列名（两边同名口径：都是 forum.trae.cn 公开的年度统计） */
const COHORT_DIM_BY_SUMMARY_FIELD = {
  daysVisited: 'days_visited',
  postsReadCount: 'posts_read',
  topicsEntered: 'topics_entered',
  likesGiven: 'likes_given',
  likesReceived: 'likes_received',
  postCount: 'post_count',
  topicCount: 'topic_count',
  solvedCount: 'solutions',
};

/* ------------------------------- 基础工具 ------------------------------- */

function sendJson(res, data, status = 200) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function fetchJson(pathname, { timeout = 9000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const r = await fetch(FORUM + pathname, {
      headers: { 'User-Agent': UA, Accept: 'application/json' },
      signal: ctrl.signal,
    });
    if (!r.ok) {
      const err = new Error(`upstream ${r.status} for ${pathname}`);
      err.status = r.status;
      throw err;
    }
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

/** 把 Discourse 的 avatar_template 换成走本地代理的同源地址（避免跨域污染 canvas） */
export function avatarUrl(template, size = 96) {
  if (!template) return '';
  const p = template.replace('{size}', String(size));
  if (/^https?:\/\//i.test(p)) return p;
  return `/api/avatar?p=${encodeURIComponent(p)}`;
}

const memoStore = new Map();
const memoInflight = new Map();
async function memo(key, ttlMs, loader) {
  const hit = memoStore.get(key);
  if (hit && Date.now() - hit.at < ttlMs) {
    return { data: hit.data, source: 'live', cached: true };
  }
  // 同一 key 的并发请求共用一次上游拉取，避免缓存失效瞬间打爆论坛接口
  let pending = memoInflight.get(key);
  if (!pending) {
    pending = (async () => {
      try {
        const data = await loader();
        memoStore.set(key, { at: Date.now(), data });
        if (memoStore.size > 300) memoStore.delete(memoStore.keys().next().value);
        return data;
      } finally {
        memoInflight.delete(key);
      }
    })();
    memoInflight.set(key, pending);
  }
  try {
    const data = await pending;
    return { data, source: 'live', cached: !!hit };
  } catch (err) {
    if (hit) return { data: hit.data, source: 'stale-cache', cached: true };
    throw err;
  }
}

const SAFE_TAG_PATH = /^[A-Za-z0-9\-\u4e00-\u9fa5]{1,32}\/\d{1,12}$/;
export function isSafeTagPath(pathname) {
  return typeof pathname === 'string' && SAFE_TAG_PATH.test(pathname);
}

function fmtRatio(n, count) {
  if (!count) return '1:1';
  return '1:' + Math.max(1, Math.round(n / count)).toLocaleString('en-US');
}

/* ------------------------------- 数据整形 ------------------------------- */

export async function buildOverview() {
  const json = await fetchJson('/about.json');
  const about = json.about || {};
  const s = about.stats || {};
  const tracked = json.tracked_users || [];
  const rawUsers = json.users || [];

  const users = rawUsers
    .filter((u) => u && u.username && u.avatar_template)
    .slice(0, 12)
    .map((u) => ({
      id: u.id,
      username: u.username,
      name: u.name || u.username,
      title: u.title || '',
      avatar: avatarUrl(u.avatar_template, 96),
    }));

  return {
    stats: {
      users: s.users_count ?? 0,
      posts: s.posts_count ?? 0,
      topics: s.topics_count ?? 0,
      likes: s.likes_count ?? 0,
      active30: s.active_users_30_days ?? 0,
      usersToday: s.users_last_day ?? 0,
      postsToday: s.posts_last_day ?? 0,
      likesToday: s.likes_last_day ?? 0,
      users7d: s.users_7_days ?? 0,
      posts7d: s.posts_7_days ?? 0,
      likes7d: s.likes_7_days ?? 0,
      siteCreatedAt: about.site_creation_date || null,
      title: about.title || 'TRAE 官方中文社区',
    },
    users,
    trackedUsers: tracked.slice(0, 20),
  };
}

async function loadCategoryMap() {
  const r = await memo('categories', 3600_000, async () => {
    const json = await fetchJson('/categories.json');
    const map = {};
    const walk = (cats = []) => {
      for (const c of cats) {
        if (c && c.id != null) map[c.id] = c.name;
        if (Array.isArray(c?.subcategory_list)) walk(c.subcategory_list);
      }
    };
    walk(json.category_list?.categories || []);
    return map;
  });
  return r.data;
}

export async function buildTagged(tagPath = DEFAULT_TAG_PATH) {
  const safePath = isSafeTagPath(tagPath) ? tagPath : DEFAULT_TAG_PATH;
  const [json, categories] = await Promise.all([
    fetchJson(`/tag/${safePath}.json`),
    loadCategoryMap().catch(() => ({})),
  ]);
  const list = json.topic_list?.topics || [];
  const tags = json.topic_list?.tags || [];
  const tag = tags[0] || {};

  const topics = list
    .map((t) => ({
      id: t.id,
      title: t.title || '(无标题)',
      slug: t.slug || 'topic',
      postsCount: t.posts_count ?? 1,
      replyCount: t.reply_count ?? Math.max(0, (t.posts_count ?? 1) - 1),
      createdAt: t.created_at,
      excerpt: (t.excerpt || '').replace(/\s+/g, ' ').slice(0, 140),
      views: t.views ?? null,
      likeCount: t.like_count ?? null,
      lastPoster: t.last_poster_username || null,
      category: categories[t.category_id] || null,
      url: `${FORUM}/t/topic/${t.id}`,
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    tag: {
      id: tag.id ?? 138,
      name: tag.name || '圣诞VibeCoding',
      slug: tag.slug || safePath,
      path: safePath,
      url: `${FORUM}/tag/${safePath}`,
      topicCount: tag.topic_count ?? topics.length,
    },
    topics,
    activityUrl: ACTIVITY_TOPIC_URL,
    categoryUrl: ACTIVITY_CATEGORY_URL,
  };
}

export async function buildTopic(id) {
  if (!/^\d+$/.test(String(id))) throw Object.assign(new Error('bad id'), { status: 400 });
  const [json, categories] = await Promise.all([
    fetchJson(`/t/${id}.json`),
    loadCategoryMap().catch(() => ({})),
  ]);
  const first = json.post_stream?.posts?.[0] || {};
  return {
    id: json.id,
    title: json.title || '',
    postsCount: json.posts_count ?? 1,
    replyCount: json.reply_count ?? 0,
    views: json.views ?? null,
    likeCount: json.like_count ?? null,
    createdAt: json.created_at,
    category: categories[json.category_id] || null,
    excerpt: (json.excerpt || first.excerpt || '').replace(/\s+/g, ' ').slice(0, 140),
    url: `${FORUM}/t/topic/${json.id}`,
    poster: first.username
      ? {
          username: first.username,
          name: first.name || first.username,
          avatar: avatarUrl(first.avatar_template, 96),
        }
      : null,
  };
}

function assertUsername(username) {
  const name = String(username || '').trim();
  if (!name || name.length > 60 || /[/\\?#%\u0000-\u001f]/.test(name) || name.includes('..')) {
    throw Object.assign(new Error('bad username'), { status: 400 });
  }
  return name;
}

export async function buildUser(username) {
  const name = assertUsername(username);
  const json = await fetchJson(`/u/${encodeURIComponent(name)}.json`);
  const u = json.user;
  if (!u || !u.username) throw Object.assign(new Error('not found'), { status: 404 });
  const joinedAt = u.created_at ? new Date(u.created_at) : null;
  const joinedDays = joinedAt
    ? Math.max(1, Math.floor((Date.now() - joinedAt.getTime()) / 86400000))
    : null;
  return {
    username: u.username,
    name: u.name || u.username,
    title: u.title || '',
    avatar: avatarUrl(u.avatar_template, 144),
    joinedAt: u.created_at || null,
    lastSeenAt: u.last_seen_at || null,
    joinedDays,
    trustLevel: u.trust_level ?? null,
    badgeCount: u.badge_count ?? (Array.isArray(json.user_badges) ? json.user_badges.length : 0),
    readHours: Math.round((u.time_read || 0) / 3600),
    score: u.gamification_score ?? null,
    profileViews: u.profile_view_count ?? null,
  };
}

/* --------------------------- V8：年度公开样本库 --------------------------- */

let cohortPromise = null;
let cohortWarned = false;

/**
 * 读取并索引 server/data/cohort.json（只读一次，失败返回 null 并降级）。
 * 返回 { meta, sorted: Map<col, number[]> }，sorted 为各列升序数组，用于二分求百分位与排名。
 */
export function loadCohort() {
  if (cohortPromise) return cohortPromise;
  cohortPromise = (async () => {
    try {
      const raw = await readFile(COHORT_FILE, 'utf-8');
      const json = JSON.parse(raw);
      const cols = Array.isArray(json.cols) ? json.cols : [];
      const rows = Array.isArray(json.rows) ? json.rows : [];
      if (!cols.length || !rows.length) throw new Error('cohort empty');
      const sorted = new Map();
      cols.forEach((col, i) => {
        const arr = rows
          .map((r) => (Array.isArray(r) ? Number(r[i]) : NaN))
          .filter((v) => Number.isFinite(v))
          .sort((a, b) => a - b);
        sorted.set(col, arr);
      });
      return {
        meta: {
          sampleSize: sorted.get(cols[0])?.length ?? 0,
          collectedAt: typeof json.collectedAt === 'string' ? json.collectedAt : '',
          periodLabel: typeof json.periodLabel === 'string' ? json.periodLabel : '',
          source: typeof json.source === 'string' ? json.source : '',
          method: typeof json.method === 'string' ? json.method : '',
        },
        sorted,
      };
    } catch (err) {
      if (!cohortWarned) {
        cohortWarned = true;
        console.warn('[cohort] unavailable:', err?.message || err);
      }
      return null;
    }
  })();
  return cohortPromise;
}

/** 升序数组中严格小于 value 的个数（lowerBound） / 小于等于 value 的个数（upperBound） */
function bound(sorted, value, upper) {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (upper ? sorted[mid] <= value : sorted[mid] < value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * 把一位用户的公开足迹摘要换算成「样本内百分位 + 样本内排名」。
 * percentile = 样本中严格低于该值的占比（0–100 取整）；rank = 1 + 严格高于该值的人数。
 * 用户隐藏统计 / 样本库缺失 / 该字段为 null 时返回 null，不编造数字。
 */
export async function buildCohortStats(summary) {
  if (!summary) return null;
  const cohort = await loadCohort();
  if (!cohort) return null;
  const dims = {};
  for (const [field, col] of Object.entries(COHORT_DIM_BY_SUMMARY_FIELD)) {
    const value = summary[field];
    const sorted = cohort.sorted.get(col);
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) continue;
    if (!sorted || !sorted.length) continue;
    const below = bound(sorted, value, false);
    const above = sorted.length - bound(sorted, value, true);
    dims[field] = {
      value,
      // 一位小数：避免 1981/1986 被四舍五入成「超过 100%」
      percentile: Math.round((below / sorted.length) * 1000) / 10,
      rank: 1 + above,
      sampleSize: sorted.length,
    };
  }
  if (!Object.keys(dims).length) return null;
  return {
    sampleSize: cohort.meta.sampleSize,
    collectedAt: cohort.meta.collectedAt,
    periodLabel: cohort.meta.periodLabel,
    dims,
  };
}

/** 公开的社区足迹摘要（仅白名单字段，用于年报第 4 幕作佐证；用户隐藏统计时返回 restricted） */
export async function buildUserSummary(username) {
  const name = assertUsername(username);
  const json = await fetchJson(`/u/${encodeURIComponent(name)}/summary.json`);
  const us = json.user_summary;
  if (!us || us.can_see_summary_stats === false) {
    return { username: name, restricted: true, summary: null, cohort: null };
  }
  const n = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
  const people = (list, countKey) =>
    (Array.isArray(list) ? list : [])
      .filter((u) => u && typeof u.username === 'string')
      .slice(0, 3)
      .map((u) => ({
        username: u.username,
        name: typeof u.name === 'string' && u.name.trim() ? u.name : u.username,
        count: n(u[countKey]) ?? 0,
      }));
  const topCategories = (Array.isArray(us.top_categories) ? us.top_categories : [])
    .filter((c) => c && typeof c.name === 'string')
    .slice(0, 3)
    .map((c) => ({ name: c.name, topicCount: n(c.topic_count) ?? 0, postCount: n(c.post_count) ?? 0 }));
  const summary = {
    daysVisited: n(us.days_visited),
    postsReadCount: n(us.posts_read_count),
    topicsEntered: n(us.topics_entered),
    likesGiven: n(us.likes_given),
    likesReceived: n(us.likes_received),
    topicCount: n(us.topic_count),
    postCount: n(us.post_count),
    solvedCount: n(us.solved_count),
    topCategories,
    mostLikedUsers: people(us.most_liked_users, 'count'),
    mostRepliedUsers: people(us.most_replied_to_users, 'count'),
    mostLikedByUsers: people(us.most_liked_by_users, 'count'),
  };
  // V8：与论坛公开用户目录年度样本比对，给出「样本内百分位 / 排名」；样本缺失时返回 null
  const cohort = await buildCohortStats(summary).catch(() => null);
  return { username: name, restricted: false, summary, cohort };
}

export async function buildSnapshot() {
  const overview = { fetchedAt: new Date().toISOString(), source: 'snapshot', ...(await buildOverview()) };
  let tagged;
  try {
    tagged = { fetchedAt: new Date().toISOString(), source: 'snapshot', ...(await buildTagged(DEFAULT_TAG_PATH)) };
  } catch {
    tagged = {
      fetchedAt: new Date().toISOString(),
      source: 'snapshot',
      tag: { id: 138, name: '圣诞VibeCoding', slug: DEFAULT_TAG_PATH, path: DEFAULT_TAG_PATH, url: `${FORUM}/tag/${DEFAULT_TAG_PATH}`, topicCount: 0 },
      topics: [],
      activityUrl: ACTIVITY_TOPIC_URL,
      categoryUrl: ACTIVITY_CATEGORY_URL,
    };
  }
  return { overview, tagged };
}

/* ------------------------------- 路由处理 ------------------------------- */

async function serveSnapshot(res, key) {
  try {
    const raw = await readFile(SNAPSHOT_FILE, 'utf-8');
    const snap = JSON.parse(raw);
    if (!snap[key]) throw new Error('snapshot missing');
    sendJson(res, snap[key]);
    return true;
  } catch {
    return false;
  }
}

const MAX_AVATAR_BYTES = 3 * 1024 * 1024;
const AVATAR_HOST = /(^|\.)trae(?:\.com)?\.cn$/i;

async function proxyAvatar(p, res) {
  const ok =
    typeof p === 'string' &&
    p.length <= 512 &&
    p.startsWith('/') &&
    !p.startsWith('//') &&
    !p.includes('..') &&
    /^\/(user_avatar|letter_avatar_proxy|user_avatar_proxy|avatars)\//.test(p);
  if (!ok) {
    sendJson(res, { error: 'bad_avatar' }, 400);
    return;
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(FORUM + p, {
      redirect: 'follow',
      headers: { 'User-Agent': UA, Accept: 'image/*' },
      signal: ctrl.signal,
    });
    const finalUrl = new URL(r.url || FORUM + p);
    const hostOk = finalUrl.protocol === 'https:' && AVATAR_HOST.test(finalUrl.hostname);
    const ct = r.headers.get('content-type') || '';
    const sizeHint = Number(r.headers.get('content-length') || 0);
    if (!r.ok || !ct.startsWith('image/') || !hostOk || sizeHint > MAX_AVATAR_BYTES) {
      sendJson(res, { error: 'avatar_unavailable' }, 404);
      return;
    }
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX_AVATAR_BYTES) {
      sendJson(res, { error: 'avatar_unavailable' }, 404);
      return;
    }
    res.writeHead(200, {
      'content-type': ct,
      'content-length': buf.length,
      'cache-control': 'public, max-age=86400',
      'x-content-type-options': 'nosniff',
    });
    res.end(buf);
  } finally {
    clearTimeout(timer);
  }
}

export async function handleApi(req, res) {
  const url = new URL(req.url || '/', 'http://localhost');
  const pathname = url.pathname;
  // V17：雪地信箱写接口（GET / POST / DELETE），其余 API 仍保持只读
  if (pathname === '/api/wall' || pathname.startsWith('/api/wall/')) {
    await handleWallApi(req, res, url);
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, { error: 'method_not_allowed' }, 405);
    return;
  }
  try {
    if (pathname === '/api/avatar') {
      await proxyAvatar(url.searchParams.get('p') || '', res);
      return;
    }
    if (pathname === '/api/overview') {
      try {
        const r = await memo('overview', 120_000, buildOverview);
        sendJson(res, { fetchedAt: new Date().toISOString(), ...r.data, source: r.source, cached: r.cached });
      } catch (e) {
        if (!(await serveSnapshot(res, 'overview'))) sendJson(res, { error: 'upstream_unavailable' }, 502);
      }
      return;
    }
    if (pathname === '/api/tagged') {
      const rawTag = url.searchParams.get('tag') || DEFAULT_TAG_PATH;
      const tagPath = isSafeTagPath(rawTag) ? rawTag : DEFAULT_TAG_PATH;
      try {
        const r = await memo(`tagged:${tagPath}`, 45_000, () => buildTagged(tagPath));
        sendJson(res, { fetchedAt: new Date().toISOString(), ...r.data, source: r.source, cached: r.cached });
      } catch (e) {
        if (!(await serveSnapshot(res, 'tagged'))) sendJson(res, { error: 'upstream_unavailable' }, 502);
      }
      return;
    }
    if (pathname === '/api/topic') {
      const id = url.searchParams.get('id') || '';
      if (!/^\d{1,12}$/.test(id)) {
        sendJson(res, { error: 'bad_id' }, 400);
        return;
      }
      try {
        const r = await memo(`topic:${id}`, 180_000, () => buildTopic(id));
        sendJson(res, { fetchedAt: new Date().toISOString(), ...r.data, source: r.source });
      } catch (e) {
        const status = e.status === 404 ? 404 : e.status === 400 ? 400 : 502;
        sendJson(
          res,
          { error: status === 404 ? 'not_found' : status === 400 ? 'bad_id' : 'upstream_error' },
          status
        );
      }
      return;
    }
    if (pathname === '/api/user') {
      const name = (url.searchParams.get('name') || '').trim();
      if (!name || name.length > 60) {
        sendJson(res, { error: 'bad_name' }, 400);
        return;
      }
      const key = `user:${name}`;
      try {
        const r = await memo(key, 300_000, () => buildUser(name));
        sendJson(res, { fetchedAt: new Date().toISOString(), ...r.data, source: r.source });
      } catch (e) {
        const status = e.status === 400 ? 400 : e.status === 404 ? 404 : 502;
        sendJson(res, { error: status === 404 ? 'not_found' : status === 400 ? 'bad_name' : 'upstream_error' }, status);
      }
      return;
    }
    if (pathname === '/api/user-summary') {
      const name = (url.searchParams.get('name') || '').trim();
      if (!name || name.length > 60) {
        sendJson(res, { error: 'bad_name' }, 400);
        return;
      }
      const key = `user-summary:${name}`;
      try {
        const r = await memo(key, 300_000, () => buildUserSummary(name));
        sendJson(res, { fetchedAt: new Date().toISOString(), ...r.data, source: r.source });
      } catch (e) {
        const status = e.status === 400 ? 400 : e.status === 404 ? 404 : 502;
        sendJson(res, { error: status === 404 ? 'not_found' : status === 400 ? 'bad_name' : 'upstream_error' }, status);
      }
      return;
    }
    if (pathname === '/api/health') {
      sendJson(res, { ok: true, time: new Date().toISOString() });
      return;
    }
    sendJson(res, { error: 'not_found' }, 404);
  } catch (err) {
    console.error('[api]', err);
    if (!res.headersSent) sendJson(res, { error: 'internal_error' }, 500);
    else res.end();
  }
}