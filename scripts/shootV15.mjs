// V15 官方海报启动页 / 共建双路径（社区发帖 + 页面点亮弹幕）回归
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE_URL || 'http://localhost:5178/';
// 输出目录优先级：命令行参数 > SHOOT_OUT > screenshots/e2e（已 gitignore）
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
const hook = (page, tag) => {
  page.on('pageerror', (e) => errors.push(`${tag} PAGEERROR ` + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('404')) errors.push(`${tag} CONSOLE ` + m.text());
  });
};
const text = (page, sel) =>
  page.evaluate((s) => document.querySelector(s)?.textContent?.replace(/\s+/g, ' ').trim() ?? null, sel);
const click = (page, sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) throw new Error('missing selector ' + s);
    el.click();
  }, sel);

// ---------- 1. 桌面 ----------
{
  const page = await browser.newPage();
  hook(page, 'desktop');
  await page.evaluateOnNewDocument(() => localStorage.clear());
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(520);
  console.log('BOOT_TYPING', JSON.stringify({
    terminal: await page.evaluate(() => !!document.querySelector('.boot-terminal.poster-boot')),
    inputDisabled: await page.evaluate(() => document.querySelector('#boot-name')?.disabled ?? null),
    title: await text(page, '.boot-title'),
    dateGone: await page.evaluate(() => !document.querySelector('.boot-date')),
    prizeGone: await page.evaluate(() => !document.querySelector('.poster-prize')),
    codeTree: await page.evaluate(() => !!document.querySelector('.code-tree')),
    codeSanta: await page.evaluate(() => !!document.querySelector('.code-santa')),
    codeTreeRows: await page.evaluate(() => document.querySelectorAll('.code-tree-line').length),
    codeTreeText: await page.evaluate(() => [...document.querySelectorAll('.code-tree-line')].slice(0, 5).map((e) => e.textContent)),
    code: await page.evaluate(() => [...document.querySelectorAll('.boot-code-row')].map((e) => e.textContent.replace(/\s+/g, ' ').trim())),
  }));
  await page.screenshot({ path: join(OUT, 'v15-01-poster-typing-desktop.png') });

  await page.waitForFunction(() => {
    const i = document.querySelector('#boot-name');
    return !!i && !i.disabled;
  }, { timeout: 30000 });
  await sleep(420);
  console.log('BOOT_READY', JSON.stringify({
    log: await page.evaluate(() => [...document.querySelectorAll('.boot-log .boot-line')].map((e) => e.textContent.replace(/\s+/g, ' ').trim())),
    code: await page.evaluate(() => [...document.querySelectorAll('.boot-code-row')].map((e) => e.textContent.replace(/\s+/g, ' ').trim())),
    codeOn: await page.evaluate(() => !!document.querySelector('.boot-code-row.is-on')),
    treeLit: await page.evaluate(() => !!document.querySelector('.code-tree.is-lit')),
    treeHiddenBeforeEnter: await page.evaluate(() => getComputedStyle(document.querySelector('.code-tree')).visibility === 'hidden'),
    mascot: await page.evaluate(() => {
      const el = document.querySelector('.poster-mascot');
      const im = document.querySelector('.poster-mascot-img');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        display: getComputedStyle(el).display,
        w: Math.round(r.width),
        top: Math.round(r.top),
        right: Math.round(r.right),
        imgLoaded: !!im && im.complete && im.naturalWidth > 0,
      };
    }),
    santaStyle: await page.evaluate(() => {
      const el = document.querySelector('.code-santa');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { w: Math.round(r.width), h: Math.round(r.height), font: cs.fontSize, right: Math.round(r.right) };
    }),
    codeTreeRect: await page.evaluate(() => {
      const r = document.querySelector('.code-tree')?.getBoundingClientRect();
      return r && [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)];
    }),
    enterText: await text(page, '.boot-enter'),
    overflowX: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1),
    overflowY: await page.evaluate(() => {
      const el = document.querySelector('.boot-terminal');
      return el ? el.scrollHeight > el.clientHeight + 1 : null;
    }),
    titleRect: await page.evaluate(() => {
      const r = document.querySelector('.boot-title')?.getBoundingClientRect();
      const a = document.querySelector('.boot-poster-art')?.getBoundingClientRect();
      return { title: r && [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], art: a && [Math.round(a.left), Math.round(a.top), Math.round(a.right), Math.round(a.bottom)] };
    }),
  }));
  await page.screenshot({ path: join(OUT, 'v15-02-poster-ready-desktop.png') });

  await page.type('#boot-name', 'TRAE-小阳');
  await page.keyboard.press('Enter');
  await sleep(700);
  console.log('BOOT_SUBMITTED', JSON.stringify({
    submitted: await page.evaluate(() => !!document.querySelector('.boot-terminal.is-submitted')),
    leaving: await page.evaluate(() => !!document.querySelector('.boot-terminal.is-leaving')),
    treeVisibility: await page.evaluate(() => {
      const el = document.querySelector('.code-tree');
      if (!el) return null;
      const cs = getComputedStyle(el);
      const lines = [...document.querySelectorAll('.code-tree-line')];
      const visibleLines = lines.filter((l) => Number(getComputedStyle(l).opacity) > 0.5).length;
      return { visibility: cs.visibility, animation: cs.animationName, visibleLines, totalLines: lines.length };
    }),
    submittedText: await text(page, '.boot-submitted'),
    coBuild: await page.evaluate(() => JSON.parse(localStorage.getItem('trae-xmas-cobuild-v1') || 'null')),
  }));
  await page.screenshot({ path: join(OUT, 'v15-03-poster-leaving-desktop.png') });

  await page.waitForFunction(() => !!document.querySelector('.boot-terminal.is-leaving'), { timeout: 12000 });
  await sleep(160);
  await page.screenshot({ path: join(OUT, 'v15-03b-poster-flash-desktop.png') });
  await page.waitForFunction(() => !!document.querySelector('.quiz-mask.is-entering'), { timeout: 12000 });
  await page.waitForFunction(() => !document.querySelector('.boot-terminal'), { timeout: 12000 });
  await sleep(170);
  await page.screenshot({ path: join(OUT, 'v15-04a-quiz-transition-desktop.png') });
  console.log('QUIZ_ENTERING', JSON.stringify({
    entering: await page.evaluate(() => !!document.querySelector('.quiz-mask.is-entering')),
    clip: await page.evaluate(() => {
      const el = document.querySelector('.quiz-mask.is-entering');
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { clipPath: cs.clipPath, animation: cs.animationName };
    }),
  }));
  await page.waitForFunction(() => !!document.querySelector('.quiz-panel'), { timeout: 12000 });
  await sleep(1050);
  await page.screenshot({ path: join(OUT, 'v15-04-quiz-handoff-desktop.png') });
  await click(page, '.quiz-exit');
  await sleep(240);
  console.log('GROW_EARLY', JSON.stringify({
    hud: await text(page, '.grow-hud'),
    growing: await page.evaluate(() => document.querySelector('.app')?.classList.contains('is-growing')),
  }));
  await page.screenshot({ path: join(OUT, 'v15-05-grow-early-desktop.png') });

  await page.waitForFunction(() => !!document.querySelector('.grow-hud.is-done'), { timeout: 25000 }).catch(() => {});
  console.log('GROW_DONE', JSON.stringify({
    hudDone: await page.evaluate(() => !!document.querySelector('.grow-hud.is-done')),
    hudText: await text(page, '.grow-hud'),
    pill: await text(page, '.cobuild-pill'),
    pillTitle: await page.evaluate(() => document.querySelector('.cobuild-pill')?.getAttribute('title')),
  }));
  await page.screenshot({ path: join(OUT, 'v15-06-grow-done-desktop.png') });
  await page.waitForFunction(() => !document.querySelector('.grow-hud'), { timeout: 15000 }).catch(() => {});
  await sleep(500);
  await page.screenshot({ path: join(OUT, 'v15-07-home-desktop.png') });

  // 共建面板：社区发帖 + 页面点亮
  await click(page, '.cobuild-pill');
  await sleep(550);
  console.log('PANEL_OPEN', JSON.stringify({
    open: await page.evaluate(() => !!document.querySelector('.cobuild-panel')),
    title: await text(page, '.cobuild-title'),
    postNum: await text(page, '.cobuild-way-post .cobuild-way-num'),
    lightNum: await text(page, '.cobuild-way-light .cobuild-way-num'),
    feedCount: await page.evaluate(() => document.querySelectorAll('.cobuild-feed-item').length),
    firstFeed: await text(page, '.cobuild-feed-item'),
  }));
  await page.screenshot({ path: join(OUT, 'v15-08-cobuild-panel-desktop.png') });

  // 面板里点亮一次 → 弹幕从右往左飘过
  await click(page, '.cobuild-light-btn');
  await sleep(420);
  console.log('LIGHT_IN_PANEL', JSON.stringify({
    danmakuCount: await page.evaluate(() => document.querySelectorAll('.danmaku-item').length),
    danmakuTexts: await page.evaluate(() => [...document.querySelectorAll('.danmaku-item')].map((e) => e.textContent.replace(/\s+/g, ' ').trim())),
    lightNum: await text(page, '.cobuild-way-light .cobuild-way-num'),
    journalLights: await page.evaluate(() => JSON.parse(localStorage.getItem('trae-xmas-journal-v1') || 'null')?.litTreeCount),
    toast: await text(page, '.toast'),
  }));
  await sleep(1500);
  await page.screenshot({ path: join(OUT, 'v15-09-light-danmaku-desktop.png') });

  await click(page, '.cobuild-close');
  await sleep(350);
  await page.screenshot({ path: join(OUT, 'v15-09b-panel-closed-desktop.png') });
  console.log('PANEL_CLOSED', JSON.stringify({
    panelGone: await page.evaluate(() => !document.querySelector('.cobuild-panel')),
    pill: await text(page, '.cobuild-pill'),
    pillTitle: await page.evaluate(() => document.querySelector('.cobuild-pill')?.getAttribute('title')),
  }));

  // Dock 点亮第二次 → 新弹幕
  await click(page, '.dock-primary');
  await sleep(380);
  console.log('LIGHT_IN_DOCK', JSON.stringify({
    danmakuCount: await page.evaluate(() => document.querySelectorAll('.danmaku-item').length),
    danmakuTexts: await page.evaluate(() => [...document.querySelectorAll('.danmaku-item')].map((e) => e.textContent.replace(/\s+/g, ' ').trim())),
    journalLights: await page.evaluate(() => JSON.parse(localStorage.getItem('trae-xmas-journal-v1') || 'null')?.litTreeCount),
    pill: await text(page, '.cobuild-pill'),
    toast: await text(page, '.toast'),
  }));
  await page.screenshot({ path: join(OUT, 'v15-10-dock-danmaku-desktop.png') });

  // 从面板点一篇发帖 → 树上聚焦对应苹果
  await click(page, '.cobuild-pill');
  await sleep(450);
  await click(page, '.cobuild-feed-item');
  await sleep(650);
  console.log('PICK_APPLE', JSON.stringify({
    panelGone: await page.evaluate(() => !document.querySelector('.cobuild-panel')),
    cardOpen: await page.evaluate(() => !!document.querySelector('.card')),
    cardText: await text(page, '.card'),
  }));
  await page.screenshot({ path: join(OUT, 'v15-11-picked-apple-desktop.png') });

  // 深链保持直达
  await page.goto(BASE + '?report=me', { waitUntil: 'domcontentloaded' });
  await sleep(2600);
  console.log('DEEP_LINK', JSON.stringify({
    terminalSkipped: await page.evaluate(() => !document.querySelector('.boot-terminal')),
    reportOpen: await page.evaluate(() => !!document.querySelector('.report-me')),
  }));
  await page.close();
}

// ---------- 2. 手机 390×844 ----------
{
  const page = await browser.newPage();
  hook(page, 'mobile');
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(() => localStorage.clear());
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const i = document.querySelector('#boot-name');
    return !!i && !i.disabled;
  }, { timeout: 30000 });
  await sleep(380);
  console.log('MOBILE_BOOT', JSON.stringify({
    overflowX: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1),
    posterH: await page.evaluate(() => document.querySelector('.boot-poster')?.getBoundingClientRect().height),
    inputVisible: await page.evaluate(() => {
      const r = document.querySelector('.boot-input-row')?.getBoundingClientRect();
      return !!r && r.bottom <= window.innerHeight && r.top >= 0;
    }),
    treeVisible: await page.evaluate(() => {
      const r = document.querySelector('.code-tree')?.getBoundingClientRect();
      return !!r && r.height > 100 && r.width > 80;
    }),
    codeTreeRect: await page.evaluate(() => {
      const r = document.querySelector('.code-tree')?.getBoundingClientRect();
      return r && [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)];
    }),
    terminalOverflowY: await page.evaluate(() => {
      const el = document.querySelector('.boot-terminal');
      return el ? el.scrollHeight > el.clientHeight + 1 : null;
    }),
  }));
  await page.screenshot({ path: join(OUT, 'v15-12-poster-ready-mobile.png') });

  await page.type('#boot-name', '小阳');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!document.querySelector('.quiz-panel') && !document.querySelector('.boot-terminal'), { timeout: 12000 });
  await sleep(400);
  await click(page, '.quiz-exit');
  await page.waitForFunction(() => !!document.querySelector('.grow-hud.is-done'), { timeout: 25000 }).catch(() => {});
  console.log('MOBILE_GROWN', JSON.stringify({
    hudDone: await page.evaluate(() => !!document.querySelector('.grow-hud.is-done')),
    hudText: await text(page, '.grow-hud'),
    overflowX: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1),
    pill: await text(page, '.cobuild-pill'),
  }));
  await page.screenshot({ path: join(OUT, 'v15-13-home-mobile.png') });

  await click(page, '.cobuild-pill');
  await sleep(500);
  console.log('MOBILE_PANEL', JSON.stringify({
    open: await page.evaluate(() => !!document.querySelector('.cobuild-panel')),
    ways: await page.evaluate(() => document.querySelectorAll('.cobuild-way').length),
    overflowX: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1),
    panelVisible: await page.evaluate(() => {
      const r = document.querySelector('.cobuild-panel')?.getBoundingClientRect();
      return !!r && r.top >= 0 && r.bottom <= window.innerHeight + 1;
    }),
  }));
  await page.screenshot({ path: join(OUT, 'v15-14-cobuild-panel-mobile.png') });

  await click(page, '.cobuild-light-btn');
  await sleep(420);
  console.log('MOBILE_DANMAKU', JSON.stringify({
    count: await page.evaluate(() => document.querySelectorAll('.danmaku-item').length),
    texts: await page.evaluate(() => [...document.querySelectorAll('.danmaku-item')].map((e) => e.textContent.replace(/\s+/g, ' ').trim())),
    lightNum: await text(page, '.cobuild-way-light .cobuild-way-num'),
    overflowX: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1),
  }));
  await sleep(1200);
  await page.screenshot({ path: join(OUT, 'v15-15-light-danmaku-mobile.png') });
  await page.close();
}

console.log('ERRORS', JSON.stringify(errors));
await browser.close();