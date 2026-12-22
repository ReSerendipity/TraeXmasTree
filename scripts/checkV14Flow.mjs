// V14 完整问卷路径 + 年报开启后的共建足迹回归
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE_URL || 'http://localhost:5178/';
const OUT = process.argv[2] || process.env.SHOOT_OUT || join(ROOT, 'screenshots', 'e2e');
mkdirSync(OUT, { recursive: true });
const EDGE = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ['--disable-gpu-sandbox', '--enable-unsafe-swiftshader', '--no-first-run'],
  defaultViewport: { width: 1440, height: 900 },
});
const errors = [];
const page = await browser.newPage();
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push('CONSOLE ' + m.text()); });
await page.evaluateOnNewDocument(() => localStorage.clear());
await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => { const i = document.querySelector('#boot-name'); return !!i && !i.disabled; }, { timeout: 30000 });
await page.type('#boot-name', '阿灯');
await page.keyboard.press('Enter');
await page.waitForFunction(() => !!document.querySelector('.quiz-panel') && !document.querySelector('.boot-terminal'), { timeout: 12000 });
await sleep(450);
const click = (sel) => page.evaluate((s) => { const el = document.querySelector(s); if (!el) throw new Error('missing ' + s); el.click(); }, sel);

// 焦点管理：问卷打开后焦点落在第一个选项，Shift+Tab / 连续 Tab 不会逃出弹层
const focusStart = await page.evaluate(() => ({
  activeClass: document.activeElement?.className ?? '',
  inDialog: !!document.activeElement?.closest?.('.quiz-mask'),
  isFirstOption: document.activeElement === document.querySelector('.quiz-q .quiz-option'),
}));
await page.keyboard.down('Shift');
await page.keyboard.press('Tab');
await page.keyboard.up('Shift');
const focusAfterShiftTab = await page.evaluate(() => ({
  inDialog: !!document.activeElement?.closest?.('.quiz-mask'),
  activeText: document.activeElement?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 24) ?? '',
}));
let tabStayedInside = true;
for (let i = 0; i < 18; i++) {
  await page.keyboard.press('Tab');
  if (!(await page.evaluate(() => !!document.activeElement?.closest?.('.quiz-mask')))) { tabStayedInside = false; break; }
}
console.log('FOCUS_MANAGEMENT', JSON.stringify({ focusStart, focusAfterShiftTab, tabStayedInside }));
for (const idx of [2, 1, 3, 1, 1]) {
  await click(`.quiz-options .quiz-option:nth-child(${idx})`);
  await sleep(260);
  await click('.quiz-next-btn');
  await sleep(360);
}
await sleep(300);
const reveal = await page.evaluate(() => !!document.querySelector('.quiz-reveal-card'));
await click('.quiz-reveal-btn');
await sleep(700);
const identity = await page.evaluate(() => document.querySelector('.quiz-result-title')?.textContent?.trim());
await click('.quiz-result-actions .btn-primary');
await sleep(350);
console.log('AFTER_IDENTITY', JSON.stringify({
  reveal,
  identity,
  quizGone: await page.evaluate(() => !document.querySelector('.quiz-mask')),
  growing: await page.evaluate(() => document.querySelector('.app')?.classList.contains('is-growing')),
  hud: await page.evaluate(() => document.querySelector('.grow-hud')?.textContent?.replace(/\s+/g, ' ').trim() ?? null),
}));
await page.screenshot({ path: join(OUT, 'v14-14-after-quiz-growth.png') });
await sleep(4600);
console.log('AFTER_GROW', JSON.stringify({
  hudDone: await page.evaluate(() => !!document.querySelector('.grow-hud.is-done') || !document.querySelector('.grow-hud')),
  pill: await page.evaluate(() => document.querySelector('.cobuild-pill')?.textContent?.replace(/\s+/g, ' ').trim()),
  seeds: await page.evaluate(() => JSON.parse(localStorage.getItem('trae-xmas-cobuild-v1') || 'null')?.seeds),
  deeds: await page.evaluate(() => JSON.parse(localStorage.getItem('trae-xmas-cobuild-v1') || 'null')?.deeds?.map((d) => d.id)),
}));
await click('.top-link');
await sleep(900);
console.log('REPORT_AFTER_QUIZ', JSON.stringify({
  report: await page.evaluate(() => !!document.querySelector('.report')),
  seeds: await page.evaluate(() => JSON.parse(localStorage.getItem('trae-xmas-cobuild-v1') || 'null')?.seeds),
  deeds: await page.evaluate(() => JSON.parse(localStorage.getItem('trae-xmas-cobuild-v1') || 'null')?.deeds?.map((d) => d.id)),
  pillTitle: await page.evaluate(() => document.querySelector('.cobuild-pill')?.getAttribute('title')),
}));
await page.screenshot({ path: join(OUT, 'v14-15-report-after-quiz.png') });
console.log('ERRORS', JSON.stringify(errors));
await browser.close();