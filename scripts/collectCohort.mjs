// 采集 TRAE 社区公开用户目录（forum.trae.cn/directory_items.json）的「年度」公开统计，
// 生成本地年度样本库 server/data/cohort.json：
//   - 9 个排序维度 × 第 0–15 页（每页 50 条，服务端最多接受 page=15）× period=yearly
//   - 按 username 去重后只保留数值列（不写用户名），供 /api/user-summary 计算样本内百分位与排名
// 用法：node scripts/collectCohort.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FORUM = 'https://forum.trae.cn';
const UA = 'TRAE-Community-Xmas-Tree/1.0 (read-only public data demo)';
const PERIOD = 'yearly';
const PERIOD_LABEL = '2026 年度';
const ORDERS = [
  'post_count',
  'topic_count',
  'likes_received',
  'likes_given',
  'days_visited',
  'posts_read',
  'topics_entered',
  'solutions',
  'gamification_score',
];
const MAX_PAGE = 15; // 上限探测：服务端在超出可翻页范围（本次为 page=11 起）返回 400 invalid_parameters，遇到即停
const PAGE_SIZE = 50;
const CONCURRENCY = 3;
const RETRIES = 2;

/** 写入 cohort.json 的数值列（顺序即 rows 的下标；/api 端按同一顺序读取） */
export const COHORT_COLS = [
  'days_visited',
  'posts_read',
  'topics_entered',
  'likes_given',
  'likes_received',
  'post_count',
  'topic_count',
  'solutions',
  'gamification_score',
  'trust_level',
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.join(__dirname, '..', 'server', 'data', 'cohort.json');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchPage(order, page) {
  const url = `${FORUM}/directory_items.json?period=${PERIOD}&order=${order}&page=${page}`;
  let lastErr;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
      if (r.status === 400) return { done: true, items: [] }; // 超出可翻页范围
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const json = await r.json();
      return { done: false, items: Array.isArray(json.directory_items) ? json.directory_items : [] };
    } catch (err) {
      lastErr = err;
      await sleep(700 * (attempt + 1));
    }
  }
  throw new Error(`fetch failed order=${order} page=${page}: ${lastErr?.message || lastErr}`);
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

async function main() {
  const tasks = [];
  for (const order of ORDERS) {
    for (let page = 0; page <= MAX_PAGE; page++) tasks.push({ order, page });
  }

  /** username -> 数值行 */
  const byUser = new Map();
  /** 每个 order 实际取到多少条 / 多少页 */
  const orderInfo = {};
  let cursor = 0;
  let failed = 0;

  const worker = async () => {
    while (cursor < tasks.length) {
      const { order, page } = tasks[cursor++];
      const { done, items } = await fetchPage(order, page);
      if (!orderInfo[order]) orderInfo[order] = { pages: 0, items: 0 };
      if (done || items.length === 0) continue;
      orderInfo[order].pages += 1;
      orderInfo[order].items += items.length;
      for (const it of items) {
        const username = it?.user?.username;
        if (!username || byUser.has(username)) continue;
        byUser.set(username, [
          num(it.days_visited),
          num(it.posts_read),
          num(it.topics_entered),
          num(it.likes_given),
          num(it.likes_received),
          num(it.post_count),
          num(it.topic_count),
          num(it.solutions),
          num(it.gamification_score),
          num(it.user?.trust_level),
        ]);
      }
      if (items.length < PAGE_SIZE) continue;
    }
  };

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker().catch((e) => {
    failed += 1;
    console.error('[collect]', e.message);
  })));
  if (failed) console.warn(`[collect] ${failed} 个 worker 出错，已采集 ${byUser.size} 位用户`);

  const rows = [...byUser.values()];
  if (rows.length < 500) throw new Error(`样本量过小（${rows.length}），中止写出以免污染统计`);

  const payload = {
    version: 1,
    collectedAt: new Date().toISOString(),
    period: PERIOD,
    periodLabel: PERIOD_LABEL,
    source: `${FORUM}/directory_items.json`,
    method:
      `forum.trae.cn 公开用户目录（period=yearly）× ${ORDERS.length} 个排序维度各翻完可翻页范围（每页 ${PAGE_SIZE} 条，本次每维度 ${Math.min(...Object.values(orderInfo).map((x) => x.pages || 0))} 页）按用户名去重合并，共 ${rows.length} 位公开可见的年度活跃伙伴；仅保留数值列，不保存用户名。样本偏向活跃伙伴，百分位/排名均指「样本内」。`,
    sampleSize: rows.length,
    cols: COHORT_COLS,
    rows,
  };

  await mkdir(path.dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(payload), 'utf-8');

  // 终端摘要，便于核对样本是否合理
  const col = (i) => rows.map((r) => r[i]).sort((a, b) => a - b);
  const pct = (arr, p) => arr[Math.min(arr.length - 1, Math.floor(arr.length * p))];
  console.log(`[collect] saved -> ${OUT_FILE}`);
  console.log(`[collect] sampleSize=${rows.length} collectedAt=${payload.collectedAt}`);
  for (const o of ORDERS) console.log(`[collect]   ${o}: pages=${orderInfo[o]?.pages ?? 0} items=${orderInfo[o]?.items ?? 0}`);
  COHORT_COLS.forEach((c, i) => {
    const a = col(i);
    console.log(`[collect]   ${c}: min=${a[0]} p25=${pct(a, 0.25)} med=${pct(a, 0.5)} p90=${pct(a, 0.9)} max=${a[a.length - 1]}`);
  });
}

main().catch((err) => {
  console.error('[collect] failed:', err);
  process.exitCode = 1;
});