import qrcode from 'qrcode-generator';
import type { GiftMood, OrnamentFrame, OverviewStats, UserProfile, YearColorId } from '../types';
import { fmt, fmtDate } from './format';
import { profilePersona } from './persona';
import { moodDef } from './gifts';
import { buildPersonalYear } from './yearbook';
import { drawFrameBadge } from './frames';
import { yearColorDef } from './journal';

const FONT = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif';
const SERIF = '"Noto Serif SC", "Source Han Serif SC", "Songti SC", "STZhongsong", "SimSun", Georgia, serif';
const DISPLAY = 'Georgia, "Times New Roman", "Songti SC", "SimSun", serif';

export interface ShareCardInput {
  treeDataUrl: string;
  profile: UserProfile;
  blessing: string;
  stats: OverviewStats;
  fetchedAt: string;
  /** 挂饰外框小符号，会画在头像右下角 */
  frame?: OrnamentFrame;
}

export interface GiftCardInput {
  treeDataUrl: string;
  /** 送出星愿的人（可能还没挂自己的挂饰） */
  sender: UserProfile | null;
  /** 收到这颗星的人 */
  recipient: UserProfile;
  mood: GiftMood;
  blessing: string;
  fetchedAt: string;
}

/* -------------------------------- 基础绘制 -------------------------------- */

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const chars = Array.from(text);
  const lines: string[] = [];
  let cur = '';
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i];
    if (ctx.measureText(cur + ch).width > maxWidth && cur) {
      if (lines.length === maxLines - 1) {
        // 最后一行：把剩下的内容尽量塞进来，放不下就省略
        let rest = cur;
        let j = i;
        while (j < chars.length && ctx.measureText(rest + chars[j]).width <= maxWidth - 30) {
          rest += chars[j];
          j += 1;
        }
        lines.push(rest + '…');
        return lines;
      }
      lines.push(cur);
      cur = ch;
      i += 1;
    } else {
      cur += ch;
      i += 1;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const chars = Array.from(text);
  while (chars.length > 1 && ctx.measureText(chars.join('') + '…').width > maxWidth) chars.pop();
  return chars.join('') + '…';
}

function makeRng(seed0: number): () => number {
  let seed = seed0 >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function drawStars(ctx: CanvasRenderingContext2D, W: number, H: number, seed: number, count = 180) {
  const rnd = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * W;
    const y = rnd() * H * 0.86;
    const r = rnd() * 2.1 + 0.6;
    const a = 0.12 + rnd() * 0.5;
    ctx.fillStyle = `rgba(${200 + Math.floor(rnd() * 55)},${215 + Math.floor(rnd() * 40)},255,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGlow(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(8, 8, 8, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
}

function starPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  points = 5
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
  ctx.fill();
  ctx.restore();
}

/** 卡片四角的金色角花 */
function cornerFlourish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 46 * sx, y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y + 46 * sy);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 14 * sx, y + 14 * sy, 4, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 64 * sx, y + 10 * sy);
  ctx.quadraticCurveTo(x + 34 * sx, y + 10 * sy, x + 34 * sx, y + 34 * sy);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 70 * sx, y + 10 * sy, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOrnamentBorder(ctx: CanvasRenderingContext2D, W: number, H: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  roundRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(148, 247, 194, 0.16)';
  ctx.lineWidth = 1;
  roundRect(ctx, 48, 48, W - 96, H - 96, 34);
  ctx.stroke();
  const c2 = 'rgba(139, 246, 189, 0.55)';
  cornerFlourish(ctx, 66, 66, 1, 1, c2);
  cornerFlourish(ctx, W - 66, 66, -1, 1, c2);
  cornerFlourish(ctx, 66, H - 66, 1, -1, c2);
  cornerFlourish(ctx, W - 66, H - 66, -1, -1, c2);
  ctx.restore();
}

async function drawTreeFrame(
  ctx: CanvasRenderingContext2D,
  treeDataUrl: string,
  rect: { x: number; y: number; w: number; h: number },
  borderColor: string,
  radius = 30
): Promise<void> {
  ctx.save();
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, radius);
  ctx.clip();
  ctx.fillStyle = 'rgba(10, 11, 12, 0.55)';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  const treeImg = await loadImage(treeDataUrl);
  if (treeImg) {
    const isPortrait = treeImg.height > treeImg.width;
    const ratio = isPortrait
      ? Math.min(rect.w / treeImg.width, rect.h / treeImg.height)
      : Math.max(rect.w / treeImg.width, rect.h / treeImg.height);
    const dw = treeImg.width * ratio;
    const dh = treeImg.height * ratio;
    ctx.drawImage(treeImg, rect.x + (rect.w - dw) / 2, rect.y + (rect.h - dh) / 2, dw, dh);
  }
  // 底部渐隐，给角标文字留一点底
  const fade = ctx.createLinearGradient(0, rect.y + rect.h - 110, 0, rect.y + rect.h);
  fade.addColorStop(0, 'rgba(8, 9, 9, 0)');
  fade.addColorStop(1, 'rgba(8, 9, 9, 0.62)');
  ctx.fillStyle = fade;
  ctx.fillRect(rect.x, rect.y + rect.h - 110, rect.w, 110);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  roundRect(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, radius - 1);
  ctx.stroke();
  ctx.restore();
}

async function drawAvatar(
  ctx: CanvasRenderingContext2D,
  avatarUrl: string,
  name: string,
  cx: number,
  cy: number,
  r: number,
  ringColor: string,
  glowColor: string
): Promise<void> {
  ctx.save();
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 26;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fillStyle = ringColor;
  ctx.fill();
  ctx.restore();

  const img = await loadImage(avatarUrl);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#222326';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (img) {
    const ratio = Math.max((r * 2) / img.width, (r * 2) / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(r * 0.9)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((name || '?').trim().charAt(0), cx, cy + 4);
  }
  ctx.restore();
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png');
  });
}

/** 在画布上画一枚真二维码（白底深码，供手机直接扫） */
function drawQrCode(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  dark = '#111214'
): void {
  if (!text) return;
  try {
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    // 按标准留足 4 个模块的静区，保证缩到手机屏幕后仍可扫
    const cell = size / (count + 8);
    const pad = cell * 4;
    ctx.save();
    roundRect(ctx, x, y, size, size, Math.round(size * 0.1));
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.fillStyle = dark;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (!qr.isDark(r, c)) continue;
        const rx = x + pad + Math.floor(c * cell);
        const ry = y + pad + Math.floor(r * cell);
        const rw = x + pad + Math.ceil((c + 1) * cell) - rx;
        const rh = y + pad + Math.ceil((r + 1) * cell) - ry;
        ctx.fillRect(rx, ry, rw, rh);
      }
    }
    ctx.restore();
  } catch {
    /* 二维码只是增强项：URL 过长/环境异常时不阻塞海报生成 */
  }
}

/** 当前站点分享地址（用于二维码与晒年报文案） */
export function currentSiteUrl(): string {
  try {
    return window.location.origin + window.location.pathname;
  } catch {
    return 'https://forum.trae.cn/t/topic/615886';
  }
}

/* ------------------------------ 我的社区挂饰卡 ------------------------------ */

/** 合成 1080×1440 的「社区圣诞纪念卡」PNG */
export async function generateShareCardBlob(input: ShareCardInput): Promise<Blob> {
  const W = 1080;
  const H = 1440;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // 背景
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#080909');
  bg.addColorStop(0.42, '#1f2023');
  bg.addColorStop(1, '#0b0b0c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, W, H, 20261221);
  drawGlow(ctx, W / 2, 450, 560, 'rgba(102, 243, 168, 0.16)');
  drawGlow(ctx, 170, 1230, 430, 'rgba(153, 159, 172, 0.14)');
  drawGlow(ctx, 930, 180, 360, 'rgba(164, 170, 181, 0.12)');
  drawOrnamentBorder(ctx, W, H, 'rgba(139, 246, 189, 0.34)');

  // 树画面
  const rect = { x: 64, y: 60, w: W - 128, h: 782 };
  await drawTreeFrame(ctx, input.treeDataUrl, rect, 'rgba(148, 247, 194, 0.38)', 30);

  // 小标题
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#95d9b5';
  ctx.font = `600 20px ${DISPLAY}`;
  ctx.fillText('T R A E   C O M M U N I T Y   ·   C H R I S T M A S   2 0 2 6', 82, 886);

  // 标题
  const titleGrad = ctx.createLinearGradient(80, 0, 660, 0);
  titleGrad.addColorStop(0, '#dffded');
  titleGrad.addColorStop(0.6, '#88f6bb');
  titleGrad.addColorStop(1, '#64f3a7');
  ctx.fillStyle = titleGrad;
  ctx.font = `800 60px ${FONT}`;
  ctx.fillText('TRAE 社区圣诞树', 80, 952);

  ctx.fillStyle = '#b5b9c2';
  ctx.font = `500 25px ${FONT}`;
  ctx.fillText('2026 圣诞 VibeCoding · 我的社区挂饰', 82, 994);

  // 社区人格
  const persona = profilePersona(input.profile);
  ctx.font = `600 26px ${FONT}`;
  const pillLabel = `「${persona.title}」`;
  const pillW = ctx.measureText(pillLabel).width + 36;
  ctx.fillStyle = 'rgba(120, 245, 178, 0.13)';
  roundRect(ctx, 82, 1014, pillW, 44, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 245, 178, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#92f7c1';
  ctx.fillText(pillLabel, 100, 1044);
  ctx.fillStyle = '#cacdd3';
  ctx.font = `500 23px ${FONT}`;
  ctx.fillText(fitText(ctx, persona.line, W - 82 - (82 + pillW + 16)), 82 + pillW + 16, 1044);

  // 头像 / 昵称 / 头衔
  await drawAvatar(
    ctx,
    input.profile.avatar,
    input.profile.name,
    148,
    1162,
    66,
    '#63f3a6',
    'rgba(120, 245, 178, 0.85)'
  );
  if (input.frame) drawFrameBadge(ctx, input.frame, 148 + 46, 1162 + 46, 26);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 42px ${FONT}`;
  ctx.fillText(input.profile.name, 242, 1140, 760);
  let sub = `@${input.profile.username}`;
  if (input.profile.title) sub += `  ·  ${input.profile.title}`;
  ctx.fillStyle = '#78f5b2';
  ctx.font = `500 25px ${FONT}`;
  ctx.fillText(fitText(ctx, sub, 760), 242, 1183);

  // 社区足迹
  const meta: string[] = [];
  if (input.profile.joinedDays) meta.push(`与社区同行 ${input.profile.joinedDays} 天`);
  if (input.profile.readHours) meta.push(`阅读 ${input.profile.readHours} 小时`);
  if (input.profile.badgeCount) meta.push(`徽章 ${input.profile.badgeCount} 枚`);
  if (meta.length) {
    ctx.fillStyle = '#a8adb7';
    ctx.font = `500 23px ${FONT}`;
    ctx.fillText(fitText(ctx, meta.join('  ·  '), 760), 242, 1222);
  }

  // 圣诞祝福
  const blessing = (input.blessing || '圣诞快乐，愿社区的光一直亮着。').trim();
  ctx.font = `600 32px ${FONT}`;
  const lines = wrapLines(ctx, `“${blessing}”`, 860, 2);
  const lineH = 46;
  const blockTop = 1262;
  ctx.fillStyle = '#78f5b2';
  ctx.fillRect(80, blockTop, 6, lines.length * lineH + 8);
  ctx.fillStyle = '#d5fce7';
  lines.forEach((line, i) => {
    ctx.fillText(line, 112, blockTop + 34 + i * lineH);
  });

  // 页脚
  ctx.fillStyle = '#6fa88a';
  ctx.font = `500 20px ${FONT}`;
  ctx.fillText(`数据截至 ${fmtDate(input.fetchedAt)} · 来自 forum.trae.cn 公开统计`, 82, 1412, 700);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#78f5b2';
  ctx.font = `600 21px ${FONT}`;
  ctx.fillText('TRAE 社区 · 2026 圣诞', W - 82, 1412);

  return toBlob(c);
}

/* ------------------------------ 送星卡（星愿卡） ------------------------------ */

/** 合成 1080×1440 的「圣诞星愿卡」PNG：把一颗星和一句话送给某位社区伙伴 */
export async function generateGiftCardBlob(input: GiftCardInput): Promise<Blob> {
  const W = 1080;
  const H = 1440;
  const md = moodDef(input.mood);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // 背景：深夜蓝 + 心意的颜色
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a0b0c');
  bg.addColorStop(0.4, '#191a1c');
  bg.addColorStop(1, '#080808');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.84;
  const tint = ctx.createLinearGradient(0, 0, 0, H);
  tint.addColorStop(0, md.glow + '40');
  tint.addColorStop(0.55, 'rgba(8, 8, 8, 0)');
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  drawStars(ctx, W, H, 12251995, 200);
  drawGlow(ctx, W / 2, 190, 420, md.glow + '55');
  drawGlow(ctx, 160, 1150, 420, 'rgba(153, 159, 172, 0.12)');
  drawGlow(ctx, 930, 400, 360, md.color + '22');
  drawOrnamentBorder(ctx, W, H, 'rgba(139, 246, 189, 0.36)');

  // 顶部小标
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#95d9b5';
  ctx.font = `600 21px ${DISPLAY}`;
  ctx.fillText('T R A E   C O M M U N I T Y   ·   C H R I S T M A S   2 0 2 6', W / 2, 108);

  // 大星星
  const sx = W / 2;
  const sy = 206;
  const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 180);
  halo.addColorStop(0, md.glow + 'aa');
  halo.addColorStop(0.45, md.glow + '33');
  halo.addColorStop(1, 'rgba(8, 8, 8, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 180, sy - 180, 360, 360);

  ctx.save();
  ctx.shadowColor = md.glow;
  ctx.shadowBlur = 38;
  starPath(ctx, sx, sy, 86, 37);
  const sg = ctx.createLinearGradient(sx - 60, sy - 80, sx + 60, sy + 80);
  sg.addColorStop(0, '#ebfdf3');
  sg.addColorStop(0.45, md.color);
  sg.addColorStop(1, md.glow);
  ctx.fillStyle = sg;
  ctx.fill();
  ctx.restore();
  starPath(ctx, sx, sy, 86, 37);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // 星星周围的小闪光
  drawSparkle(ctx, sx - 150, sy - 64, 15, '#d1fbe5');
  drawSparkle(ctx, sx + 142, sy - 36, 11, md.color);
  drawSparkle(ctx, sx + 112, sy + 74, 8, '#ffffff');
  drawSparkle(ctx, sx - 128, sy + 58, 7, md.color);

  // 收件人头像 + 称呼
  await drawAvatar(ctx, input.recipient.avatar, input.recipient.name, W / 2, 336, 46, md.color, md.glow + 'cc');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#edeef1';
  ctx.font = `500 24px ${FONT}`;
  ctx.fillText('致', W / 2, 422);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 62px ${SERIF}`;
  ctx.fillText(fitText(ctx, input.recipient.name, 820), W / 2, 496);
  let handle = `@${input.recipient.username}`;
  if (input.recipient.title) handle += `  ·  ${input.recipient.title}`;
  ctx.fillStyle = '#78f5b2';
  ctx.font = `500 24px ${FONT}`;
  ctx.fillText(fitText(ctx, handle, 820), W / 2, 540);

  // 装饰分隔线
  ctx.strokeStyle = 'rgba(139, 246, 189, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 170, 566);
  ctx.lineTo(W / 2 - 24, 566);
  ctx.moveTo(W / 2 + 24, 566);
  ctx.lineTo(W / 2 + 170, 566);
  ctx.stroke();
  starPath(ctx, W / 2, 566, 9, 4);
  ctx.fillStyle = md.color;
  ctx.fill();

  // 祝福正文（居中排版，最多 3 行）
  const blessing = (input.blessing || md.defaultBlessing).trim();
  ctx.font = `600 38px ${SERIF}`;
  const lines = wrapLines(ctx, `“${blessing}”`, 840, 3);
  const lineH = 60;
  const msgTop = 640;
  ctx.fillStyle = '#ddfceb';
  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, msgTop + i * lineH);
  });

  // 落款
  const senderName = input.sender?.name ?? '一位社区伙伴';
  const attrY = msgTop + (lines.length - 1) * lineH + 74;
  ctx.fillStyle = md.color;
  ctx.font = `600 28px ${FONT}`;
  ctx.fillText(`—— 来自 ${senderName} 的圣诞星愿`, W / 2, attrY);

  // 树画面
  const rect = { x: 84, y: 886, w: W - 168, h: 356 };
  await drawTreeFrame(ctx, input.treeDataUrl, rect, 'rgba(148, 247, 194, 0.32)', 26);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(217, 252, 233, 0.86)';
  ctx.font = `600 21px ${FONT}`;
  ctx.fillText('2026 圣诞 · TRAE 社区圣诞树', rect.x + 22, rect.y + rect.h - 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(208, 211, 217, 0.75)';
  ctx.font = `500 19px ${FONT}`;
  ctx.fillText(`数据截至 ${fmtDate(input.fetchedAt)}`, rect.x + rect.w - 22, rect.y + rect.h - 22);

  // 底部
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(204, 251, 226, 0.72)';
  ctx.font = `italic 500 26px ${DISPLAY}`;
  ctx.fillText('Merry Christmas & Happy Vibe Coding', W / 2, 1318);
  ctx.fillStyle = '#78f5b2';
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText(`「${md.label}」· 把你的名字，也挂到这棵树上`, W / 2, 1374);

  return toBlob(c);
}

/* ------------------------------ 我的年度报告长图 ------------------------------ */

export type YearReportTheme = 'aurora' | 'gold';

/** 用户在年报第 4 幕亲手选定的「年度代表数字」 */
export interface YearReportStat {
  label: string;
  value: string;
  unit: string;
}

export interface YearReportInput {
  profile: UserProfile;
  blessing: string;
  /** 本机点过的星愿，会作为小注写进年报（多颗时汇总成一行） */
  gifts: Array<{ name: string; blessing: string }>;
  stats: OverviewStats;
  fetchedAt: string;
  /** 挂饰外框小符号，会画在头像右下角 */
  frame?: OrnamentFrame;
  /** 长图主题：极光蓝（默认）/ 暖金 */
  theme?: YearReportTheme;
  /** 是否为本人年报；非本人只生成「社区足迹」语义的只读卡 */
  isOwn?: boolean;
  /** 用户在参与式年报里选定/写下的年度关键词 */
  keyword?: string;
  /** 用户在参与式年报里选定的年度代表数字 */
  selectedStat?: YearReportStat | null;
  /** 用户写给 2027 的话（未填时回落到挂饰祝福） */
  yearWish?: string;
  /** V6：年度板块 / 年度颜色 / 年报印章（年度之最与收藏感） */
  selectedCategory?: string;
  yearColor?: YearColorId | '';
  sealVariant?: '' | 'standard' | 'all-lit';
  /** V8：年度称号（由公开样本百分位推导，盖章后写进海报；没盖章 / 没样本时不传） */
  yearTitle?: string;
  /** 站点地址，用于生成海报二维码 */
  siteUrl?: string;
}

/** V6：年报收藏印章（标准款 / 七类痕迹全亮的隐藏款） */
function drawSealStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  variant: 'standard' | 'all-lit',
  theme: YearReportTheme = 'aurora'
): void {
  const ink = variant === 'all-lit' ? (theme === 'gold' ? '#f97f76' : '#a7f5cb') : theme === 'gold' ? '#a7f8cd' : '#92f7c1';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.16);
  ctx.globalAlpha = 0.94;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = variant === 'all-lit' ? 'rgba(167, 245, 203, 0.12)' : 'rgba(120, 245, 178, 0.1)';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(2, r * 0.055);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(1, r * 0.025);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(r * 0.34)}px ${SERIF}`;
  ctx.fillText('2026', 0, -r * 0.28);
  ctx.font = `800 ${Math.round(r * 0.25)}px ${SERIF}`;
  ctx.fillText(variant === 'all-lit' ? '全亮隐藏款' : '年报印章', 0, r * 0.06);
  ctx.font = `600 ${Math.round(r * 0.17)}px ${FONT}`;
  ctx.fillText(variant === 'all-lit' ? '七类痕迹全亮' : '五幕完成', 0, r * 0.42);
  ctx.font = `${Math.round(r * 0.2)}px ${FONT}`;
  ctx.fillText('★', 0, -r * 0.6);
  ctx.restore();
}

/** 合成 1080×1920 的「我的 2026 社区年报」长图 PNG */
export async function generateYearReportBlob(input: YearReportInput): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const theme: YearReportTheme = input.theme === 'gold' ? 'gold' : 'aurora';
  const isOwn = input.isOwn !== false;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // 背景：极光蓝 / 暖金两套配色
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (theme === 'gold') {
    bg.addColorStop(0, '#030b07');
    bg.addColorStop(0.38, '#0a2b19');
    bg.addColorStop(1, '#030906');
  } else {
    bg.addColorStop(0, '#080909');
    bg.addColorStop(0.38, '#1f2023');
    bg.addColorStop(1, '#09090a');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  if (theme === 'gold') {
    const warm = ctx.createRadialGradient(W / 2, 280, 40, W / 2, 280, 720);
    warm.addColorStop(0, 'rgba(117, 245, 177, 0.18)');
    warm.addColorStop(0.55, 'rgba(92, 243, 162, 0.06)');
    warm.addColorStop(1, 'rgba(8, 8, 8, 0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, W, 900);
  }
  drawStars(ctx, W, H, 20261225, 240);
  if (theme === 'gold') {
    drawGlow(ctx, W / 2, 360, 540, 'rgba(102, 243, 168, 0.22)');
    drawGlow(ctx, 170, 1500, 460, 'rgba(248, 107, 97, 0.16)');
    drawGlow(ctx, 930, 220, 380, 'rgba(120, 245, 178, 0.14)');
    drawOrnamentBorder(ctx, W, H, 'rgba(129, 246, 184, 0.42)');
  } else {
    drawGlow(ctx, W / 2, 360, 520, 'rgba(102, 243, 168, 0.15)');
    drawGlow(ctx, 170, 1500, 440, 'rgba(153, 159, 172, 0.14)');
    drawGlow(ctx, 930, 220, 360, 'rgba(164, 170, 181, 0.12)');
    drawOrnamentBorder(ctx, W, H, 'rgba(139, 246, 189, 0.34)');
  }

  // 页眉
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#95d9b5';
  ctx.font = `600 20px ${DISPLAY}`;
  ctx.fillText('T R A E   C O M M U N I T Y   ·   2 0 2 6   Y E A R B O O K', W / 2, 112);

  const titleGrad = ctx.createLinearGradient(240, 0, 840, 0);
  titleGrad.addColorStop(0, '#dffded');
  titleGrad.addColorStop(0.55, '#88f6bb');
  titleGrad.addColorStop(1, '#64f3a7');
  ctx.fillStyle = titleGrad;
  ctx.font = `800 66px ${SERIF}`;
  ctx.fillText(fitText(ctx, isOwn ? '我的 2026 社区年报' : `${input.profile.name} 的 2026 社区足迹`, 940), W / 2, 204);

  ctx.strokeStyle = 'rgba(139, 246, 189, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 150, 238);
  ctx.lineTo(W / 2 - 26, 238);
  ctx.moveTo(W / 2 + 26, 238);
  ctx.lineTo(W / 2 + 150, 238);
  ctx.stroke();
  starPath(ctx, W / 2, 238, 9, 4);
  ctx.fillStyle = '#78f5b2';
  ctx.fill();

  // 头像 / 昵称 / 头衔
  await drawAvatar(
    ctx,
    input.profile.avatar,
    input.profile.name,
    W / 2,
    336,
    62,
    theme === 'gold' ? '#83f6b9' : '#63f3a6',
    theme === 'gold' ? 'rgba(129, 246, 184, 0.9)' : 'rgba(120, 245, 178, 0.85)'
  );
  if (input.frame) drawFrameBadge(ctx, input.frame, W / 2 + 44, 336 + 44, 24);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 50px ${SERIF}`;
  ctx.fillText(fitText(ctx, input.profile.name, 900), W / 2, 462);
  let handle = `@${input.profile.username}`;
  if (input.profile.title) handle += `  ·  ${input.profile.title}`;
  ctx.fillStyle = '#78f5b2';
  ctx.font = `500 25px ${FONT}`;
  ctx.fillText(fitText(ctx, handle, 900), W / 2, 506);

  // 社区人格 + V8 年度称号（两枚并排胶囊；称号只在盖章后传入）
  const persona = profilePersona(input.profile);
  ctx.font = `600 26px ${FONT}`;
  const pillLabel = `「${persona.title}」`;
  const pillW = Math.min(720, ctx.measureText(pillLabel).width + 48);
  const titleText = input.yearTitle ? `年度称号 · ${input.yearTitle}` : '';
  const titlePillW = titleText ? Math.min(420, ctx.measureText(titleText).width + 44) : 0;
  const rowW = pillW + (titleText ? titlePillW + 14 : 0);
  const rowX = W / 2 - rowW / 2;
  ctx.fillStyle = 'rgba(120, 245, 178, 0.13)';
  roundRect(ctx, rowX, 540, pillW, 48, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 245, 178, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#92f7c1';
  ctx.fillText(pillLabel, rowX + pillW / 2, 573);
  if (titleText) {
    const tx = rowX + pillW + 14;
    ctx.fillStyle = 'rgba(120, 245, 178, 0.09)';
    roundRect(ctx, tx, 540, titlePillW, 48, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 245, 178, 0.34)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = '#acf9d0';
    ctx.fillText(titleText, tx + titlePillW / 2, 573);
  }
  if (persona.line) {
    ctx.fillStyle = '#d9dbe0';
    ctx.font = `500 26px ${SERIF}`;
    ctx.fillText(fitText(ctx, persona.line, 900), W / 2, 640);
  }

  // 四格年度数字
  const year = buildPersonalYear(input.profile, input.stats, input.fetchedAt);
  const tiles = [
    {
      label: '加入社区',
      value: fmt(year.joinedDays),
      unit: '天',
      sub: year.joinDate !== '—' ? `${year.joinDate} 初见` : '与社区相遇',
    },
    {
      label: '阅读时光',
      value: fmt(year.readHours),
      unit: '小时',
      sub: `日均 ${year.dailyReadMinutes} 分钟`,
    },
    {
      label: '收藏的徽章',
      value: fmt(year.badgeCount),
      unit: '枚',
      sub: year.trustLevel ? `信任等级 Lv.${year.trustLevel}` : '每一步都被看见',
    },
    {
      label: '社区积分',
      value: fmt(year.score),
      unit: year.score != null ? '分' : '',
      sub: year.profileViews != null ? `主页被看过 ${fmt(year.profileViews)} 次` : '认真留下的足迹',
    },
  ];
  const tileW = 450;
  const tileH = 158;
  const tileGap = 20;
  const x0 = 80;
  const y0 = 692;
  tiles.forEach((t, i) => {
    const tx = x0 + (i % 2) * (tileW + tileGap);
    const ty = y0 + Math.floor(i / 2) * (tileH + tileGap);
    ctx.save();
    roundRect(ctx, tx, ty, tileW, tileH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 246, 189, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b5b9c2';
    ctx.font = `500 22px ${FONT}`;
    ctx.fillText(t.label, tx + 28, ty + 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 56px ${FONT}`;
    ctx.fillText(t.value, tx + 28, ty + 112);
    const vw = ctx.measureText(t.value).width;
    if (t.unit) {
      ctx.fillStyle = '#78f5b2';
      ctx.font = `600 23px ${FONT}`;
      ctx.fillText(t.unit, tx + 28 + vw + 10, ty + 110);
    }
    ctx.fillStyle = '#a3a9b4';
    ctx.font = `500 20px ${FONT}`;
    ctx.fillText(fitText(ctx, t.sub, tileW - 56), tx + 28, ty + 142);
    ctx.restore();
  });

  // 与社区同行
  const secLeft = 86;
  const secW = 908;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#78f5b2';
  ctx.beginPath();
  ctx.arc(secLeft + 7, 1100, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#acf9d0';
  ctx.font = `700 30px ${SERIF}`;
  ctx.fillText('与社区同行', secLeft + 26, 1110);

  ctx.fillStyle = '#d9dbe0';
  ctx.font = `500 26px ${FONT}`;
  ctx.fillText(
    `社区已走过 ${fmt(year.communityDays)} 天，你陪它走了 ${fmt(year.joinedDays)} 天。`,
    secLeft,
    1160,
    secW
  );

  const barY = 1186;
  const barH = 12;
  roundRect(ctx, secLeft, barY, secW, barH, 6);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fill();
  const fillW = Math.max(barH, Math.round(secW * (year.journeyShare / 100)));
  ctx.save();
  const fillGrad = ctx.createLinearGradient(secLeft, 0, secLeft + fillW, 0);
  fillGrad.addColorStop(0, '#78f5b2');
  fillGrad.addColorStop(1, '#66f3a8');
  ctx.shadowColor = 'rgba(120, 245, 178, 0.6)';
  ctx.shadowBlur = 16;
  roundRect(ctx, secLeft, barY, fillW, barH, 6);
  ctx.fillStyle = fillGrad;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#78f5b2';
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText(`占社区历史的 ${year.journeyShare}%`, secLeft, 1238);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#a3a9b4';
  ctx.font = `500 22px ${FONT}`;
  ctx.fillText(`今天是树的第 ${fmt(year.communityDays)} 天`, secLeft + secW, 1238);

  const mins = [
    { label: '社区伙伴', value: fmt(input.stats.users) },
    { label: '主题帖', value: fmt(input.stats.topics) },
    { label: '累计点赞', value: fmt(input.stats.likes) },
  ];
  const mw = (secW - 2 * 16) / 3;
  mins.forEach((m, i) => {
    const mx = secLeft + i * (mw + 16);
    const my = 1262;
    const mh = 92;
    roundRect(ctx, mx, my, mw, mh, 18);
    ctx.fillStyle = 'rgba(120, 245, 178, 0.055)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 245, 178, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b5b9c2';
    ctx.font = `500 20px ${FONT}`;
    ctx.fillText(m.label, mx + 20, my + 34);
    ctx.fillStyle = '#b9fad7';
    ctx.font = `700 32px ${FONT}`;
    ctx.fillText(m.value, mx + 20, my + 74, mw - 40);
  });

  // 2026 年度关键词（由用户在参与式年报里选定或自写）
  const keyword = (input.keyword || persona.title || '认真走过 2026').trim().slice(0, 16);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#78f5b2';
  ctx.beginPath();
  ctx.arc(secLeft + 7, 1398, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#acf9d0';
  ctx.font = `700 30px ${SERIF}`;
  ctx.fillText(isOwn ? '我的 2026 年度关键词' : 'TA 的 2026 年度关键词', secLeft + 26, 1408);

  ctx.fillStyle = '#d7fce8';
  ctx.font = `800 50px ${SERIF}`;
  ctx.fillText(fitText(ctx, `「${keyword}」`, input.sealVariant ? 720 : 860), secLeft, 1468);

  const stat = input.selectedStat ?? {
    label: '加入社区',
    value: fmt(year.joinedDays),
    unit: '天',
  };
  const cdef = yearColorDef(input.yearColor);
  const hasExtra = !!(input.selectedCategory || input.yearColor);
  const extraBits = [
    input.selectedCategory ? `年度板块 · ${input.selectedCategory}` : '',
    input.yearColor ? `年度颜色 · ${cdef.label}` : '',
  ]
    .filter(Boolean)
    .join('  ·  ');
  const rowMax = W - secLeft * 2;
  const statText = `年度代表数字 · ${stat.label} ${stat.value} ${stat.unit}`;
  const statMax = hasExtra ? Math.floor(rowMax * 0.42) : rowMax;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d9dbe0';
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText(fitText(ctx, statText, statMax), secLeft, 1508);
  if (hasExtra) {
    // 右侧「年度板块 · 年度颜色」按实际剩余宽度自适应，不再被截成省略号
    const statW = Math.min(ctx.measureText(statText).width, statMax);
    const extraMax = Math.max(240, rowMax - statW - 22);
    ctx.textAlign = 'right';
    ctx.fillStyle = cdef.color;
    ctx.font = `600 ${extraBits.length > 24 ? 19 : 20}px ${FONT}`;
    ctx.fillText(fitText(ctx, extraBits, extraMax), W - secLeft, 1508);
    ctx.textAlign = 'left';
  }
  if (input.sealVariant) {
    drawSealStamp(ctx, W - secLeft - 44, 1440, 44, input.sealVariant, theme);
  }

  // 写给 2027 的话（没写时回落到挂饰祝福）
  const hasYearWish = !!(input.yearWish || '').trim();
  const wish = (hasYearWish ? input.yearWish! : input.blessing || '圣诞快乐，愿社区的光一直亮着。').trim();
  ctx.fillStyle = '#78f5b2';
  ctx.beginPath();
  ctx.arc(secLeft + 7, 1548, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#acf9d0';
  ctx.font = `700 28px ${SERIF}`;
  ctx.fillText(hasYearWish ? (isOwn ? '我写给 2027 的话' : 'TA 写给 2027 的话') : '我的圣诞愿望', secLeft + 26, 1558);

  ctx.font = `600 30px ${SERIF}`;
  const lines = wrapLines(ctx, `“${wish}”`, 850, 2);
  const lineH = 42;
  const blockTop = 1574;
  ctx.fillStyle = '#78f5b2';
  ctx.fillRect(secLeft, blockTop, 6, lines.length * lineH + 4);
  ctx.fillStyle = '#d5fce7';
  ctx.font = `600 30px ${SERIF}`;
  lines.forEach((line, i) => ctx.fillText(line, secLeft + 28, blockTop + 36 + i * lineH));

  let cursorY = blockTop + (lines.length - 1) * lineH + 36 + 38;
  ctx.fillStyle = '#78f5b2';
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText(
    hasYearWish
      ? `—— ${input.profile.name} 写给 2027`
      : `—— ${input.profile.name} 的圣诞祝福`,
    secLeft + 28,
    cursorY
  );

  const giftLines = Array.isArray(input.gifts) ? input.gifts : [];
  if (giftLines.length > 0 && cursorY <= 1684) {
    cursorY += 34;
    ctx.fillStyle = '#d9dbe0';
    ctx.font = `500 20px ${FONT}`;
    let giftLine: string;
    if (giftLines.length === 1) {
      giftLine = `也为 @${giftLines[0].name} 点了一颗星：「${giftLines[0].blessing}」`;
    } else {
      const preview = giftLines
        .slice(0, 2)
        .map((g) => `@${g.name}「${g.blessing}」`)
        .join('、');
      giftLine = `还点亮了 ${giftLines.length} 颗星愿：${preview}${giftLines.length > 2 ? ' 等' : ''}`;
    }
    ctx.fillText(fitText(ctx, giftLine, 880), secLeft + 28, cursorY);
  }

  // 页脚：累计口径标注 + 二维码
  const fy = 1740;
  ctx.strokeStyle = 'rgba(139, 246, 189, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(secLeft, fy);
  ctx.lineTo(W - secLeft, fy);
  ctx.stroke();
  const qrUrl = (input.siteUrl || '').trim();
  const hasQr = !!qrUrl;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7eb698';
  ctx.font = `500 19px ${FONT}`;
  ctx.fillText(
    `累计社区足迹 · 数据截至 ${fmtDate(input.fetchedAt)} · forum.trae.cn 公开数据`,
    secLeft,
    fy + 36,
    hasQr ? 640 : 900
  );
  ctx.fillStyle = '#78f5b2';
  ctx.font = `600 21px ${FONT}`;
  ctx.fillText('TRAE 社区 · 2026 圣诞', secLeft, fy + 64);
  ctx.fillStyle = 'rgba(208, 211, 217, 0.78)';
  ctx.font = `italic 500 24px ${DISPLAY}`;
  ctx.fillText('Merry Christmas & Happy Vibe Coding', secLeft, fy + 94, hasQr ? 640 : 900);
  if (hasQr) {
    const qrSize = 92;
    const qx = W - secLeft - qrSize;
    const qy = fy + 12;
    drawQrCode(ctx, qrUrl, qx, qy, qrSize, '#111214');
    // 说明文字放在二维码左侧，整块落在页脚安全区内，避免越出底框
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a3a9b4';
    ctx.font = `500 17px ${FONT}`;
    ctx.fillText('扫码生成你的年报', qx - 16, qy + qrSize / 2 + 6);
  }

  return toBlob(c);
}

/** 合成 1080×1440 的「年度摘要海报」3:4 PNG：关键词 + 年度代表数字 + 二维码，适合直接发社区/朋友圈 */
export async function generateYearSummaryBlob(input: YearReportInput): Promise<Blob> {
  const W = 1080;
  const H = 1440;
  const theme: YearReportTheme = input.theme === 'gold' ? 'gold' : 'aurora';
  const isOwn = input.isOwn !== false;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (theme === 'gold') {
    bg.addColorStop(0, '#030b07');
    bg.addColorStop(0.42, '#0a2b19');
    bg.addColorStop(1, '#030906');
  } else {
    bg.addColorStop(0, '#080909');
    bg.addColorStop(0.42, '#1f2023');
    bg.addColorStop(1, '#09090a');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, W, H, 20261225, 190);
  if (theme === 'gold') {
    drawGlow(ctx, W / 2, 260, 520, 'rgba(102, 243, 168, 0.22)');
    drawGlow(ctx, 180, 1180, 430, 'rgba(248, 107, 97, 0.16)');
    drawOrnamentBorder(ctx, W, H, 'rgba(129, 246, 184, 0.42)');
  } else {
    drawGlow(ctx, W / 2, 260, 500, 'rgba(102, 243, 168, 0.15)');
    drawGlow(ctx, 180, 1180, 420, 'rgba(153, 159, 172, 0.14)');
    drawGlow(ctx, 920, 240, 340, 'rgba(164, 170, 181, 0.12)');
    drawOrnamentBorder(ctx, W, H, 'rgba(139, 246, 189, 0.34)');
  }

  // 页眉 / 标题
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#95d9b5';
  ctx.font = `600 19px ${DISPLAY}`;
  ctx.fillText('T R A E   C O M M U N I T Y   ·   2 0 2 6   Y E A R B O O K', W / 2, 96);

  const titleGrad = ctx.createLinearGradient(220, 0, 860, 0);
  titleGrad.addColorStop(0, '#dffded');
  titleGrad.addColorStop(0.55, '#88f6bb');
  titleGrad.addColorStop(1, '#64f3a7');
  ctx.fillStyle = titleGrad;
  ctx.font = `800 60px ${SERIF}`;
  const title = isOwn ? '我的 2026 社区年报' : `${input.profile.name} 的 2026 社区足迹`;
  ctx.fillText(fitText(ctx, title, 920), W / 2, 168);

  ctx.strokeStyle = 'rgba(139, 246, 189, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, 198);
  ctx.lineTo(W / 2 - 24, 198);
  ctx.moveTo(W / 2 + 24, 198);
  ctx.lineTo(W / 2 + 140, 198);
  ctx.stroke();
  starPath(ctx, W / 2, 198, 9, 4);
  ctx.fillStyle = '#78f5b2';
  ctx.fill();

  // 头像 / 昵称 / 人格
  await drawAvatar(
    ctx,
    input.profile.avatar,
    input.profile.name,
    150,
    304,
    56,
    theme === 'gold' ? '#83f6b9' : '#63f3a6',
    theme === 'gold' ? 'rgba(129, 246, 184, 0.9)' : 'rgba(120, 245, 178, 0.85)'
  );
  if (input.frame) drawFrameBadge(ctx, input.frame, 150 + 40, 304 + 40, 22);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 44px ${SERIF}`;
  ctx.fillText(fitText(ctx, input.profile.name, 640), 240, 294);
  let handle = `@${input.profile.username}`;
  if (input.profile.title) handle += `  ·  ${input.profile.title}`;
  ctx.fillStyle = '#78f5b2';
  ctx.font = `500 22px ${FONT}`;
  ctx.fillText(fitText(ctx, handle, 640), 240, 332);

  const persona = profilePersona(input.profile);
  ctx.font = `600 22px ${FONT}`;
  const pillLabel = `「${persona.title}」`;
  const pillW = ctx.measureText(pillLabel).width + 32;
  ctx.fillStyle = 'rgba(120, 245, 178, 0.13)';
  roundRect(ctx, 240, 346, pillW, 38, 19);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 245, 178, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#92f7c1';
  ctx.fillText(pillLabel, 256, 372);
  // V8：年度称号（盖章后传入；和人格胶囊并排，超宽时自动缩字）
  if (input.yearTitle) {
    const titleText = `年度称号 · ${input.yearTitle}`;
    let fontPx = 22;
    ctx.font = `600 ${fontPx}px ${FONT}`;
    let tw = ctx.measureText(titleText).width + 30;
    const maxRight = W - 80;
    if (240 + pillW + 10 + tw > maxRight) {
      fontPx = 19;
      ctx.font = `600 ${fontPx}px ${FONT}`;
      tw = ctx.measureText(titleText).width + 28;
    }
    const tx = 240 + pillW + 10;
    if (tx + tw <= maxRight) {
      ctx.fillStyle = 'rgba(120, 245, 178, 0.09)';
      roundRect(ctx, tx, 346, tw, 38, 19);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 245, 178, 0.34)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = '#acf9d0';
      ctx.fillText(titleText, tx + 15, 372);
    }
  }

  // 年度关键词卡 + 年度代表数字
  roundRect(ctx, 80, 418, W - 160, 130, 26);
  ctx.fillStyle = theme === 'gold' ? 'rgba(120, 245, 178, 0.075)' : 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 245, 178, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cacdd3';
  ctx.font = `500 21px ${FONT}`;
  ctx.fillText(isOwn ? '我亲手选定的 2026 年度关键词' : 'TA 的 2026 年度关键词', W / 2, 458);
  const keyword = (input.keyword || persona.title || '认真走过 2026').trim().slice(0, 16);
  ctx.fillStyle = '#d7fce8';
  ctx.font = `800 48px ${SERIF}`;
  ctx.fillText(fitText(ctx, `「${keyword}」`, input.sealVariant ? 680 : 820), W / 2, 520);

  const year = buildPersonalYear(input.profile, input.stats, input.fetchedAt);
  const stat = input.selectedStat ?? {
    label: '加入社区',
    value: fmt(year.joinedDays),
    unit: '天',
  };
  const cdef = yearColorDef(input.yearColor);
  const extraBits = [
    input.selectedCategory ? `年度板块 · ${input.selectedCategory}` : '',
    input.yearColor ? `年度颜色 · ${cdef.label}` : '',
  ]
    .filter(Boolean)
    .join('  ·  ');
  const summaryLine = `年度代表数字 · ${stat.label} ${stat.value} ${stat.unit}${extraBits ? `  ｜  ${extraBits}` : ''}`;
  ctx.fillStyle = '#78f5b2';
  ctx.font = `600 ${summaryLine.length > 46 ? 21 : 26}px ${FONT}`;
  ctx.fillText(fitText(ctx, summaryLine, input.sealVariant ? 760 : 900), W / 2, 600);
  if (input.sealVariant) drawSealStamp(ctx, W - 142, 478, 40, input.sealVariant, theme);

  // 四格社区足迹
  const tiles = [
    { label: '加入社区', value: fmt(year.joinedDays), unit: '天' },
    { label: '阅读时光', value: fmt(year.readHours), unit: '小时' },
    { label: '收藏徽章', value: fmt(year.badgeCount), unit: '枚' },
    { label: '社区积分', value: fmt(year.score), unit: year.score != null ? '分' : '' },
  ];
  const tileW = (W - 160 - 3 * 16) / 4;
  const tileH = 126;
  const tileY = 636;
  tiles.forEach((t, i) => {
    const tx = 80 + i * (tileW + 16);
    roundRect(ctx, tx, tileY, tileW, tileH, 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 246, 189, 0.2)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b5b9c2';
    ctx.font = `500 20px ${FONT}`;
    ctx.fillText(t.label, tx + 20, tileY + 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 42px ${FONT}`;
    ctx.fillText(fitText(ctx, t.value, tileW - 76), tx + 20, tileY + 94);
    if (t.unit) {
      const vw = ctx.measureText(fitText(ctx, t.value, tileW - 76)).width;
      ctx.fillStyle = '#78f5b2';
      ctx.font = `600 19px ${FONT}`;
      ctx.fillText(t.unit, tx + 20 + vw + 6, tileY + 92);
    }
  });

  // 写给 2027 / 圣诞愿望
  const hasYearWish = !!(input.yearWish || '').trim();
  const wish = (hasYearWish ? input.yearWish! : input.blessing || '圣诞快乐，愿社区的光一直亮着。').trim();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#78f5b2';
  ctx.fillRect(80, 824, 6, 150);
  ctx.fillStyle = '#78f5b2';
  ctx.font = `700 24px ${SERIF}`;
  ctx.fillText(hasYearWish ? '写给 2027 的话' : '我的圣诞愿望', 108, 838);
  ctx.fillStyle = '#d5fce7';
  ctx.font = `600 32px ${SERIF}`;
  const wishLines = wrapLines(ctx, `“${wish}”`, 860, 2);
  wishLines.forEach((line, i) => ctx.fillText(line, 108, 892 + i * 46));
  ctx.fillStyle = '#78f5b2';
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText(`—— ${input.profile.name}`, 108, 996);

  const giftLines = Array.isArray(input.gifts) ? input.gifts : [];
  if (giftLines.length > 0) {
    const giftLine =
      giftLines.length === 1
        ? `也为 @${giftLines[0].name} 点了一颗星：「${giftLines[0].blessing}」`
        : `还点亮了 ${giftLines.length} 颗星愿：${giftLines
            .slice(0, 2)
            .map((g) => `@${g.name}`)
            .join('、')}${giftLines.length > 2 ? ' 等' : ''}`;
    ctx.fillStyle = '#d9dbe0';
    ctx.font = `500 22px ${FONT}`;
    ctx.fillText(fitText(ctx, giftLine, 900), 80, 1046);
  }

  // 底部 CTA + 二维码
  const qrSize = 148;
  const qrX = W - 80 - qrSize;
  const qrY = 1100;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d7fce8';
  ctx.font = `700 34px ${SERIF}`;
  ctx.fillText('2026 的最后一颗星，', 84, 1136);
  ctx.fillText('留给你自己挂上。', 84, 1182);
  ctx.fillStyle = '#cacdd3';
  ctx.font = `500 23px ${FONT}`;
  ctx.fillText('扫码打开「TRAE 社区圣诞树」', 84, 1232);
  ctx.fillStyle = '#78f5b2';
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText('输入社区昵称，领你的 2026 年度报告', 84, 1268);
  drawQrCode(ctx, (input.siteUrl || '').trim(), qrX, qrY, qrSize, theme === 'gold' ? '#05160d' : '#111214');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a3a9b4';
  ctx.font = `500 16px ${FONT}`;
  const qrLabel = (input.siteUrl || '').trim() ? '扫码生成你的年报' : '';
  if (qrLabel) ctx.fillText(qrLabel, qrX + qrSize / 2, qrY + qrSize + 24);

  // 页脚
  ctx.strokeStyle = 'rgba(139, 246, 189, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(80, 1298);
  ctx.lineTo(W - 80, 1298);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7eb698';
  ctx.font = `500 19px ${FONT}`;
  ctx.fillText(`累计社区足迹 · 数据截至 ${fmtDate(input.fetchedAt)} · forum.trae.cn 公开数据`, 80, 1332, 760);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#78f5b2';
  ctx.font = `600 20px ${FONT}`;
  ctx.fillText('TRAE 社区 · 2026 圣诞', W - 80, 1332);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(208, 211, 217, 0.78)';
  ctx.font = `italic 500 23px ${DISPLAY}`;
  ctx.fillText('Merry Christmas & Happy Vibe Coding', W / 2, 1368);

  return toBlob(c);
}

/* ------------------------------ V6 微卡片体系 ------------------------------ */
/* 每幕微卡片 / 年度关键词卡 1:1·4:5 / 感谢卡 / 双人足迹对照卡，共用一套纪念册版式 */

export type MicroCardVariant = 'act' | 'keyword' | 'thanks' | 'compare';

export interface MicroCardLine {
  label: string;
  value: string;
  unit?: string;
}

export interface CompareSide {
  profile: UserProfile;
  rows: Array<{ label: string; value: string }>;
}

export interface MicroCardInput {
  variant: MicroCardVariant;
  ratio?: '1:1' | '4:5';
  theme?: YearReportTheme;
  yearColor?: YearColorId | '';
  profile: UserProfile;
  frame?: OrnamentFrame;
  year?: number;
  kicker?: string;
  title: string;
  subtitle?: string;
  actNo?: number;
  lines?: MicroCardLine[];
  quote?: string;
  quoteBy?: string;
  chips?: string[];
  siteUrl?: string;
  sealVariant?: '' | 'standard' | 'all-lit';
  /** 感谢卡收件人 */
  recipient?: UserProfile;
  sender?: UserProfile | null;
  moodLabel?: string;
  /** 双人对照左右两侧 */
  left?: CompareSide;
  right?: CompareSide;
}

interface MicroPalette {
  bg0: string;
  bg1: string;
  glowA: string;
  glowB: string;
  ink: string;
  sub: string;
  border: string;
}

function microPalette(theme: YearReportTheme): MicroPalette {
  if (theme === 'gold') {
    return {
      bg0: '#082a18',
      bg1: '#0d0e0f',
      glowA: 'rgba(105, 244, 170, 0.34)',
      glowB: 'rgba(249, 122, 113, 0.24)',
      ink: '#d7fce8',
      sub: '#a5e6c3',
      border: '#78f5b2',
    };
  }
  return {
    bg0: '#17181a',
    bg1: '#0d0e0f',
    glowA: 'rgba(165, 171, 182, 0.34)',
    glowB: 'rgba(90, 224, 153, 0.22)',
    ink: '#f6f6f7',
    sub: '#cbced5',
    border: '#c9ccd3',
  };
}

function microBackground(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  theme: YearReportTheme,
  accent: string
): MicroPalette {
  const p = microPalette(theme);
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, p.bg0);
  g.addColorStop(0.55, p.bg1);
  g.addColorStop(1, '#09090a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const glow = (x: number, y: number, r: number, color: string) => {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, color);
    rg.addColorStop(1, 'rgba(8, 8, 8, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
  };
  glow(W * 0.15, H * 0.12, W * 0.72, p.glowA);
  glow(W * 0.92, H * 0.68, W * 0.68, p.glowB);
  glow(W * 0.45, H * 0.98, W * 0.55, `${accent}22`);
  drawStars(ctx, W, H, 20261221, 130);
  // 细网格手账纸纹
  ctx.save();
  ctx.globalAlpha = 0.045;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  for (let y = 48; y < H; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
  // 双层纪念册边框
  ctx.save();
  ctx.strokeStyle = p.border;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 2.5;
  roundRect(ctx, 30, 30, W - 60, H - 60, 30);
  ctx.stroke();
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1.2;
  roundRect(ctx, 44, 44, W - 88, H - 88, 22);
  ctx.stroke();
  ctx.restore();
  return p;
}

function microFooter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  input: MicroCardInput,
  p: MicroPalette,
  accent: string
): void {
  const lineY = H - 152;
  ctx.save();
  ctx.strokeStyle = `${p.border}55`;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([2, 8]);
  ctx.beginPath();
  ctx.moveTo(72, lineY);
  ctx.lineTo(W - 190, lineY);
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = p.ink;
  ctx.font = `700 28px ${SERIF}`;
  ctx.fillText(fitText(ctx, input.profile.name, 660), 72, H - 107);
  ctx.fillStyle = p.sub;
  ctx.font = `500 19px ${FONT}`;
  ctx.fillText(fitText(ctx, `@${input.profile.username} · 2026 社区年报 · 本机参与记录`, 680), 72, H - 79);
  ctx.fillStyle = accent;
  ctx.font = `600 18px ${FONT}`;
  ctx.fillText('#圣诞VibeCoding · TRAE 社区', 72, H - 55);
  const qrSize = 84;
  const url = input.siteUrl || `${typeof location !== 'undefined' ? location.origin : ''}/?report=me`;
  drawQrCode(ctx, url, W - 160, H - 138, qrSize);
}

function microHeader(
  ctx: CanvasRenderingContext2D,
  W: number,
  kicker: string,
  p: MicroPalette,
  accent: string
): void {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = accent;
  ctx.font = `700 21px ${FONT}`;
  ctx.fillText('TRAE COMMUNITY · 2026 YEARBOOK', W / 2, 90);
  ctx.fillStyle = p.sub;
  ctx.font = `600 23px ${FONT}`;
  ctx.fillText(fitText(ctx, kicker, 720), W / 2, 126);
  ctx.save();
  ctx.strokeStyle = `${p.border}66`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 190, 144);
  ctx.lineTo(W / 2 + 190, 144);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = `16px ${FONT}`;
  ctx.fillText('✦', W / 2, 150);
  ctx.restore();
}

function microChips(
  ctx: CanvasRenderingContext2D,
  chips: string[],
  cx: number,
  y: number,
  p: MicroPalette,
  accent: string,
  maxWidth = 880
): number {
  const list = chips.filter(Boolean).slice(0, 3);
  if (!list.length) return y;
  ctx.save();
  ctx.font = `600 22px ${FONT}`;
  const widths = list.map((c) => Math.min(maxWidth / list.length - 12, ctx.measureText(c).width + 44));
  const total = widths.reduce((a, b) => a + b, 0) + (list.length - 1) * 14;
  let x = cx - total / 2;
  list.forEach((c, i) => {
    const w = widths[i];
    roundRect(ctx, x, y - 32, w, 46, 23);
    ctx.fillStyle = `${accent}1f`;
    ctx.fill();
    ctx.strokeStyle = `${accent}77`;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = p.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fitText(ctx, c, w - 24), x + w / 2, y - 8);
    x += w + 14;
  });
  ctx.restore();
  return y + 36;
}

async function renderMicroCard(input: MicroCardInput): Promise<Blob> {
  const W = 1080;
  const H = input.ratio === '1:1' ? 1080 : 1350;
  const theme = input.theme ?? 'aurora';
  const cdef = yearColorDef(input.yearColor || (theme === 'gold' ? 'gold' : 'aurora'));
  const accent = cdef.color;
  const seal: 'standard' | 'all-lit' | null =
    input.sealVariant === 'standard' || input.sealVariant === 'all-lit' ? input.sealVariant : null;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas context');
  const p = microBackground(ctx, W, H, theme, accent);
  const year = input.year ?? 2026;

  if (seal && input.variant !== 'compare') {
    drawSealStamp(ctx, W - 118, 128, 46, seal, theme);
  }

  if (input.variant === 'act') {
    microHeader(ctx, W, input.kicker || '参与式年报 · 一幕', p, accent);
    const actNo = String(input.actNo ?? 1).padStart(2, '0');
    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 260px ${DISPLAY}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.fillText(actNo, W - 56, 392);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = accent;
    ctx.font = `700 23px ${FONT}`;
    ctx.fillText(`ACT ${actNo} / 05 · ${year}`, 80, 206);
    ctx.fillStyle = p.ink;
    ctx.font = `800 66px ${SERIF}`;
    ctx.fillText(fitText(ctx, input.title, 720), 80, 286);
    if (input.subtitle) {
      ctx.fillStyle = p.sub;
      ctx.font = `500 26px ${FONT}`;
      ctx.fillText(fitText(ctx, input.subtitle, 720), 80, 334);
    }
    ctx.strokeStyle = `${accent}88`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(80, 360);
    ctx.lineTo(192, 360);
    ctx.stroke();

    let y = 408;
    const lines = (input.lines || []).slice(0, 3);
    lines.forEach((ln) => {
      roundRect(ctx, 80, y, W - 160, 126, 22);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
      ctx.fill();
      ctx.strokeStyle = `${accent}44`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = p.sub;
      ctx.font = `600 22px ${FONT}`;
      ctx.fillText(fitText(ctx, ln.label, 760), 110, y + 44);
      ctx.fillStyle = accent;
      ctx.font = `800 56px ${SERIF}`;
      const vw = ctx.measureText(ln.value).width;
      ctx.fillText(fitText(ctx, ln.value, 620), 110, y + 102);
      if (ln.unit) {
        ctx.fillStyle = p.sub;
        ctx.font = `600 25px ${FONT}`;
        ctx.fillText(ln.unit, 110 + Math.min(vw, 620) + 12, y + 100);
      }
      y += 146;
    });
    if (input.chips?.length) {
      y = microChips(ctx, input.chips, 80 + (W - 160) / 2, y + 22, p, accent);
      y += 26;
    }
    const quote = (input.quote || '').trim();
    if (quote) {
      const qy = Math.max(y + 34, 760);
      ctx.fillStyle = `${accent}cc`;
      ctx.font = `700 64px ${SERIF}`;
      ctx.textAlign = 'left';
      ctx.fillText('“', 80, qy + 44);
      ctx.fillStyle = p.ink;
      ctx.font = `600 34px ${SERIF}`;
      const qlines = wrapLines(ctx, quote, W - 250, 3);
      qlines.forEach((line, i) => ctx.fillText(line, 136, qy + 24 + i * 54));
      ctx.fillStyle = p.sub;
      ctx.font = `500 22px ${FONT}`;
      ctx.fillText(fitText(ctx, input.quoteBy || `—— ${input.profile.name} · 2026`, 700), 136, qy + 36 + qlines.length * 54);
    }
    microFooter(ctx, W, H, input, p, accent);
  } else if (input.variant === 'keyword') {
    microHeader(ctx, W, input.kicker || '2026 年度关键词', p, accent);
    const kY = H === 1080 ? 392 : 486;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = accent;
    ctx.font = `700 24px ${FONT}`;
    ctx.fillText('MY ANNUAL KEYWORD', W / 2, kY - 118);
    const kw = input.title || '雪夜赶路人';
    const kwText = `「${kw}」`;
    // 关键词最长可自定义 12 字：按实际宽度逐档缩字号，保证完整展示、不出现省略号
    let kwSize = kw.length > 7 ? 82 : 104;
    ctx.font = `800 ${kwSize}px ${SERIF}`;
    while (ctx.measureText(kwText).width > 880 && kwSize > 48) {
      kwSize -= 4;
      ctx.font = `800 ${kwSize}px ${SERIF}`;
    }
    ctx.save();
    ctx.shadowColor = `${accent}77`;
    ctx.shadowBlur = 36;
    ctx.fillStyle = p.ink;
    ctx.fillText(kwText, W / 2, kY);
    ctx.restore();
    let y = kY + 74;
    if (input.subtitle) {
      ctx.fillStyle = p.sub;
      ctx.font = `600 30px ${SERIF}`;
      ctx.fillText(fitText(ctx, input.subtitle, 860), W / 2, y);
      y += 56;
    }
    const lines = (input.lines || []).slice(0, 2);
    lines.forEach((ln) => {
      ctx.fillStyle = p.sub;
      ctx.font = `500 23px ${FONT}`;
      ctx.fillText(fitText(ctx, ln.label, 760), W / 2, y);
      y += 44;
      ctx.fillStyle = accent;
      ctx.font = `800 38px ${SERIF}`;
      const txt = `${ln.value}${ln.unit ? ` ${ln.unit}` : ''}`;
      ctx.fillText(fitText(ctx, txt, 800), W / 2, y);
      y += 52;
    });
    if (input.chips?.length) y = microChips(ctx, input.chips, W / 2, y + 20, p, accent) + 14;
    const wish = (input.quote || '').trim();
    if (wish) {
      const isSq = H === 1080;
      const sepY = H - 152;
      ctx.font = `600 32px ${SERIF}`;
      const wl = wrapLines(ctx, `“${wish}”`, isSq ? 760 : 780, isSq ? 2 : 3);
      const lineH = 46;
      const boxH = 66 + wl.length * lineH + 18;
      const wy = Math.max(
        y + 20,
        Math.min(isSq ? 700 : 816, sepY - 24 - boxH)
      );
      if (wy + boxH <= sepY - 8) {
        ctx.save();
        roundRect(ctx, 118, wy, W - 236, boxH, 24);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
        ctx.fill();
        ctx.strokeStyle = `${accent}55`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.font = `700 20px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('TO 2027', W / 2, wy + 36);
        ctx.fillStyle = p.ink;
        ctx.font = `600 32px ${SERIF}`;
        wl.forEach((line, i) => ctx.fillText(line, W / 2, wy + 78 + i * lineH));
        ctx.restore();
      }
    }
    microFooter(ctx, W, H, input, p, accent);
  } else if (input.variant === 'thanks') {
    const recipient = input.recipient || input.profile;
    const sender = input.sender ?? input.profile;
    microHeader(ctx, W, input.kicker || '2026 · 年度感谢卡', p, accent);
    ctx.textAlign = 'center';
    ctx.fillStyle = p.sub;
    ctx.font = `600 30px ${SERIF}`;
    ctx.fillText('谢谢你，', W / 2, 228);
    ctx.fillStyle = p.ink;
    ctx.font = `800 78px ${SERIF}`;
    ctx.fillText(fitText(ctx, recipient.name, 860), W / 2, 322);
    await drawAvatar(ctx, sender.avatar, sender.name, 318, 512, 58, `${accent}cc`, `${accent}66`);
    await drawAvatar(ctx, recipient.avatar, recipient.name, 726, 486, 88, '#78f5b2', '#78f5b277');
    ctx.fillStyle = `${accent}dd`;
    ctx.font = `700 46px ${SERIF}`;
    ctx.fillText('✦', W / 2, 500);
    ctx.fillStyle = p.sub;
    ctx.font = `500 21px ${FONT}`;
    ctx.fillText('点亮星愿的人', 318, 604);
    ctx.fillStyle = p.ink;
    ctx.font = `700 26px ${SERIF}`;
    ctx.fillText(fitText(ctx, sender.name, 300), 318, 640);
    ctx.fillStyle = p.sub;
    ctx.font = `500 21px ${FONT}`;
    ctx.fillText('年度最想感谢的人', 726, 612);
    ctx.fillStyle = p.ink;
    ctx.font = `700 28px ${SERIF}`;
    ctx.fillText(fitText(ctx, recipient.name, 360), 726, 650);
    if (input.moodLabel) {
      microChips(ctx, [input.moodLabel], W / 2, 706, p, accent);
    }
    const quote = (input.quote || '').trim();
    if (quote) {
      const qy = 766;
      ctx.save();
      ctx.font = `600 36px ${SERIF}`;
      const qlines = wrapLines(ctx, `“${quote}”`, 800, 3);
      const boxH = 92 + qlines.length * 54;
      roundRect(ctx, 96, qy, W - 192, boxH, 26);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fill();
      ctx.strokeStyle = `${accent}66`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = p.ink;
      ctx.textAlign = 'center';
      qlines.forEach((line, i) => ctx.fillText(line, W / 2, qy + 70 + i * 54));
      ctx.fillStyle = p.sub;
      ctx.font = `500 23px ${FONT}`;
      ctx.fillText(fitText(ctx, input.quoteBy || `—— ${sender.name} 写给 ${recipient.name}`, 760), W / 2, qy + 46 + qlines.length * 54);
      ctx.restore();
    }
    if (input.chips?.length) microChips(ctx, input.chips, W / 2, 1082, p, accent);
    microFooter(ctx, W, H, input, p, accent);
  } else {
    // compare：双人公开足迹对照（不是联合年报）
    const left = input.left!;
    const right = input.right!;
    microHeader(ctx, W, input.kicker || '2026 · 双人足迹对照', p, accent);
    ctx.textAlign = 'center';
    ctx.fillStyle = p.ink;
    ctx.font = `800 56px ${SERIF}`;
    ctx.fillText(fitText(ctx, input.title || '我们的 2026 足迹对照', 880), W / 2, 224);
    ctx.fillStyle = p.sub;
    ctx.font = `500 22px ${FONT}`;
    ctx.fillText('只对照公开累计足迹，不读取 TA 的本机参与记录', W / 2, 264);
    await drawAvatar(ctx, left.profile.avatar, left.profile.name, 264, 376, 58, '#c9ccd3', '#c9ccd366');
    await drawAvatar(ctx, right.profile.avatar, right.profile.name, W - 264, 376, 58, '#78f5b2', '#78f5b266');
    ctx.fillStyle = p.ink;
    ctx.font = `700 30px ${SERIF}`;
    ctx.fillText(fitText(ctx, left.profile.name, 360), 264, 478);
    ctx.fillText(fitText(ctx, right.profile.name, 360), W - 264, 478);
    ctx.fillStyle = p.sub;
    ctx.font = `500 20px ${FONT}`;
    ctx.fillText(`@${left.profile.username}`, 264, 508);
    ctx.fillText(`@${right.profile.username}`, W - 264, 508);
    const rows = left.rows.slice(0, 8);
    let ry = 548;
    rows.forEach((row, i) => {
      if (i % 2 === 0) {
        roundRect(ctx, 72, ry - 33, W - 144, 62, 14);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.fill();
      }
      // 三栏严格分区：左值右对齐（≤390）｜标签居中（440–640）｜右值左对齐（≥690），互不重叠
      ctx.textAlign = 'center';
      ctx.fillStyle = p.sub;
      ctx.font = `600 21px ${FONT}`;
      ctx.fillText(fitText(ctx, row.label, 196), W / 2, ry + 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = accent;
      ctx.font = `800 32px ${SERIF}`;
      ctx.fillText(fitText(ctx, row.value, 246), 390, ry + 4);
      ctx.textAlign = 'left';
      ctx.fillStyle = p.ink;
      ctx.font = `800 32px ${SERIF}`;
      ctx.fillText(fitText(ctx, right.rows[i]?.value || '—', 246), 690, ry + 4);
      ctx.textAlign = 'center';
      ctx.fillStyle = `${accent}66`;
      ctx.font = `18px ${FONT}`;
      ctx.fillText('VS', W / 2, ry + 30);
      ry += 70;
    });
    ctx.fillStyle = p.sub;
    ctx.font = `500 19px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('公开累计数据来自 TRAE 社区公开资料；有隐私限制或缺席的项以「—」表示', W / 2, 1156);
    microFooter(ctx, W, H, input, p, accent);
  }
  return toBlob(canvas);
}

export async function generateActCardBlob(input: MicroCardInput): Promise<Blob> {
  return renderMicroCard({ ...input, variant: 'act', ratio: '4:5' });
}

export async function generateKeywordCardBlob(
  input: MicroCardInput,
  ratio: '1:1' | '4:5' = '1:1'
): Promise<Blob> {
  return renderMicroCard({ ...input, variant: 'keyword', ratio });
}

export async function generateThanksCardBlob(input: MicroCardInput): Promise<Blob> {
  return renderMicroCard({ ...input, variant: 'thanks', ratio: '4:5' });
}

export async function generateCompareCardBlob(input: MicroCardInput): Promise<Blob> {
  return renderMicroCard({ ...input, variant: 'compare', ratio: '4:5' });
}

/* -------------------------------- 下载工具 -------------------------------- */

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** 移动端优先调起系统原生分享；桌面端或浏览器不支持时回落到下载 PNG */
export async function shareOrDownloadBlob(
  blob: Blob,
  filename: string,
  text: string
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const isTouch =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false;
  if (isTouch && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      const data: ShareData = { files: [file], title: '我的 2026 社区年报', text };
      const canShare = typeof navigator.canShare === 'function' ? navigator.canShare(data) : true;
      if (canShare) {
        await navigator.share(data);
        return 'shared';
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return 'cancelled';
      /* 分享失败继续走下载回落 */
    }
  }
  downloadBlob(blob, filename);
  return 'downloaded';
}

export function safeFilename(name: string): string {
  return (name || 'me').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 32);
}

/** 供 TypeScript 检查时引用，避免 stats 字段被移除后无人发现 */
export type ShareCardStats = OverviewStats;