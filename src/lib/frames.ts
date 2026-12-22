import type { OrnamentFrame } from '../types';

export interface FrameDef {
  id: OrnamentFrame;
  label: string;
  hint: string;
  /** 光晕 / 徽章描边主色 */
  glow: string;
  /** 头像球金环渐变（亮 → 中 → 暗） */
  ring: [string, string, string];
  /** 徽章底色 */
  badgeBg: string;
}

export const ORNAMENT_FRAMES: FrameDef[] = [
  {
    id: 'halo',
    label: '星环',
    hint: '经典鎏金星环',
    glow: '#ffcf6e',
    ring: ['#fff3c4', '#ffc857', '#ff9a3c'],
    badgeBg: '#221a0c',
  },
  {
    id: 'snow',
    label: '雪花',
    hint: '冰蓝六角雪花',
    glow: '#bfe6ff',
    ring: ['#f4fbff', '#c5e8ff', '#7cb8ff'],
    badgeBg: '#0e2036',
  },
  {
    id: 'bell',
    label: '铃铛',
    hint: '暖金圣诞铃',
    glow: '#ffd36e',
    ring: ['#fff6cf', '#ffd166', '#d98b2b'],
    badgeBg: '#2a1c08',
  },
  {
    id: 'bow',
    label: '蝴蝶结',
    hint: '莓红蝴蝶结',
    glow: '#ff9db6',
    ring: ['#ffe3ec', '#ff9db6', '#e0567d'],
    badgeBg: '#31101c',
  },
];

export const DEFAULT_FRAME: OrnamentFrame = 'halo';

export function isOrnamentFrame(v: unknown): v is OrnamentFrame {
  return v === 'halo' || v === 'snow' || v === 'bell' || v === 'bow';
}

export function frameDef(id: OrnamentFrame | undefined | null): FrameDef {
  return ORNAMENT_FRAMES.find((f) => f.id === (id ?? DEFAULT_FRAME)) ?? ORNAMENT_FRAMES[0];
}

/** 在 2D Canvas 上画一枚圆形外框徽章：底色 + 彩色描边 + 外框小符号（3D 头像球与分享卡共用） */
export function drawFrameBadge(
  ctx: CanvasRenderingContext2D,
  frame: OrnamentFrame,
  cx: number,
  cy: number,
  r: number
): void {
  const def = frameDef(frame);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = def.badgeBg;
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.strokeStyle = def.glow;
  ctx.shadowColor = def.glow;
  ctx.shadowBlur = r * 0.55;
  ctx.stroke();
  ctx.shadowBlur = 0;
  const s = r * 0.62;
  ctx.fillStyle = def.glow;
  ctx.strokeStyle = def.glow;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (frame === 'halo') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? s : s * 0.44;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  } else if (frame === 'snow') {
    ctx.lineWidth = Math.max(1.8, r * 0.11);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      const dx = Math.cos(a) * s;
      const dy = Math.sin(a) * s;
      ctx.beginPath();
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const bx = cx + Math.cos(a) * s * 0.72;
      const by = cy + Math.sin(a) * s * 0.72;
      for (const side of [-1, 1]) {
        const ta = a + side * 0.65;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(ta) * s * 0.3, by + Math.sin(ta) * s * 0.3);
        ctx.stroke();
      }
    }
  } else if (frame === 'bell') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.58, cy + s * 0.42);
    ctx.quadraticCurveTo(cx - s * 0.42, cy + s * 0.1, cx - s * 0.4, cy - s * 0.28);
    ctx.quadraticCurveTo(cx - s * 0.38, cy - s * 0.62, cx, cy - s * 0.72);
    ctx.quadraticCurveTo(cx + s * 0.38, cy - s * 0.62, cx + s * 0.4, cy - s * 0.28);
    ctx.quadraticCurveTo(cx + s * 0.42, cy + s * 0.1, cx + s * 0.58, cy + s * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.58, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.8, s * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // bow
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx - s * 0.95, cy - s * 0.72, cx - s * 0.78, cy + s * 0.06);
    ctx.quadraticCurveTo(cx - s * 0.66, cy + s * 0.52, cx, cy);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + s * 0.95, cy - s * 0.72, cx + s * 0.78, cy + s * 0.06);
    ctx.quadraticCurveTo(cx + s * 0.66, cy + s * 0.52, cx, cy);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = def.badgeBg;
    ctx.lineWidth = Math.max(1.5, r * 0.08);
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.08, cy + s * 0.16);
    ctx.lineTo(cx - s * 0.28, cy + s * 0.78);
    ctx.moveTo(cx + s * 0.08, cy + s * 0.16);
    ctx.lineTo(cx + s * 0.28, cy + s * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}