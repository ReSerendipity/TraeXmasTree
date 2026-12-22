// 生产服务器：托管 dist/ 静态文件 + /api 薄代理
// 静态资源带 Brotli/gzip 压缩、hashed 资源长期缓存与基础安全响应头
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { brotliCompress, gzip, constants as zlibConstants } from 'node:zlib';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApi } from './server/api.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT || 5178);
const HOST = process.env.HOST || '0.0.0.0';

const brotli = promisify(brotliCompress);
const gzipAsync = promisify(gzip);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.map']);
const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'SAMEORIGIN',
};

/** 压缩结果按文件 + mtime/size 缓存，dist 重新构建后自动失效 */
const compressedCache = new Map();

async function getCompressed(file, st, data, enc) {
  const key = `${file}|${enc}`;
  const hit = compressedCache.get(key);
  if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) return hit.buf;
  const buf =
    enc === 'br'
      ? await brotli(data, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 5 } })
      : await gzipAsync(data, { level: 7 });
  compressedCache.set(key, { mtimeMs: st.mtimeMs, size: st.size, buf });
  if (compressedCache.size > 40) compressedCache.delete(compressedCache.keys().next().value);
  return buf;
}

function sendText(res, status, text) {
  const body = Buffer.from(text, 'utf-8');
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'content-type': 'text/plain; charset=utf-8',
    'content-length': body.length,
    'cache-control': 'no-store',
  });
  res.end(body);
}

async function statOrNull(file) {
  try {
    return await stat(file);
  } catch {
    return null;
  }
}

const server = http.createServer(async (req, res) => {
  try {
    let url;
    try {
      url = new URL(req.url || '/', 'http://localhost');
    } catch {
      sendText(res, 400, 'Bad request');
      return;
    }
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendText(res, 405, 'Method not allowed');
      return;
    }

    let rel;
    try {
      rel = decodeURIComponent(url.pathname);
    } catch {
      sendText(res, 400, 'Bad request');
      return;
    }
    if (rel.includes('\0')) {
      sendText(res, 400, 'Bad request');
      return;
    }
    if (rel === '/' || rel === '') rel = '/index.html';

    let file = path.normalize(path.join(DIST, rel));
    const inDist = (p) => p === DIST || p.startsWith(DIST + path.sep);
    if (!inDist(file)) {
      sendText(res, 403, 'Forbidden');
      return;
    }

    let st = await statOrNull(file);
    if (st && st.isDirectory()) {
      file = path.join(file, 'index.html');
      st = await statOrNull(file);
    }
    if (!st || !st.isFile()) {
      // SPA 回退：无扩展名的路径都交给 index.html；带扩展名的缺失资源直接 404
      if (path.extname(rel)) {
        sendText(res, 404, 'Not found');
        return;
      }
      file = path.join(DIST, 'index.html');
      st = await statOrNull(file);
      if (!st || !st.isFile()) {
        sendText(res, 404, 'Not found');
        return;
      }
    }

    const ext = path.extname(file).toLowerCase();
    const data = await readFile(file);
    const isIndex = file === path.join(DIST, 'index.html');
    const isHashedAsset = file.startsWith(path.join(DIST, 'assets') + path.sep);
    const headers = {
      ...SECURITY_HEADERS,
      'content-type': MIME[ext] || 'application/octet-stream',
      'cache-control': isIndex
        ? 'no-cache'
        : isHashedAsset
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600',
      vary: 'Accept-Encoding',
    };

    let body = data;
    const accept = String(req.headers['accept-encoding'] || '');
    const enc = /\bbr\b/.test(accept) ? 'br' : /\bgzip\b/.test(accept) ? 'gzip' : null;
    if (enc && COMPRESSIBLE.has(ext) && data.length >= 1024) {
      body = await getCompressed(file, st, data, enc);
      headers['content-encoding'] = enc;
    }
    headers['content-length'] = body.length;
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (err) {
    console.error('[static]', err);
    if (!res.headersSent) sendText(res, 500, 'Server error');
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`TRAE 社区圣诞树已启动: http://localhost:${PORT}  (dist: ${DIST})`);
});