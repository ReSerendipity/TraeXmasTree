// 生成离线快照 src/data/snapshot.json：接口不可用或纯静态部署时前端兜底用
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSnapshot } from '../server/api.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outFile = path.join(__dirname, '..', 'src', 'data', 'snapshot.json');

try {
  const snap = await buildSnapshot();
  await mkdir(path.dirname(outFile), { recursive: true });
  await writeFile(outFile, JSON.stringify(snap, null, 2), 'utf-8');
  console.log(
    `[snapshot] saved -> ${outFile}\n[snapshot] users=${snap.overview.stats.users} topics=${snap.overview.stats.topics} taggedTopics=${snap.tagged.topics.length}`
  );
} catch (err) {
  console.error('[snapshot] failed:', err.message);
  process.exitCode = 1;
}