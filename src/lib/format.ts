import type { OverviewStats } from '../types';

export interface ScaleCounts {
  /** 针叶粒子数（对应注册用户） */
  needles: number;
  /** 灯串光点数（对应点赞） */
  lights: number;
  /** 雪花数（对应帖子与回复） */
  flakes: number;
  /** 主题帖装饰球数 */
  balls: number;
  /** 亮星数（对应近 30 天活跃用户） */
  stars: number;
  /** 各类数据的缩放比例文案，如 "1:10" */
  ratios: {
    users: string;
    likes: string;
    topics: string;
    posts: string;
    active: string;
  };
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

function ratio(total: number, count: number): string {
  if (!count) return '1:1';
  const r = Math.round(total / count);
  return `1:${Math.max(1, r).toLocaleString('en-US')}`;
}

/**
 * 数据 → 视觉元素的映射规则（全站唯一口径）：
 * - 注册用户  → 针叶粒子（默认 1:10，性能上限 26000）
 * - 点赞      → 灯串光点（默认 1:100，性能上限 14000）
 * - 主题帖    → 装饰球（默认 1:1000，上限 160）
 * - 帖子+回复 → 雪花（默认 1:250，上限 9000）
 * - 近30天活跃→ 天空亮星（默认 1:100，上限 400）
 */
export function computeScale(stats: OverviewStats): ScaleCounts {
  const needles = clamp(Math.round((stats.users || 0) / 10), 2000, 26000);
  const lights = clamp(Math.round((stats.likes || 0) / 100), 1000, 14000);
  const flakes = clamp(Math.round((stats.posts || 0) / 250), 800, 9000);
  const balls = clamp(Math.round((stats.topics || 0) / 1000), 30, 160);
  const stars = clamp(Math.round((stats.active30 || 0) / 100), 40, 400);
  return {
    needles,
    lights,
    flakes,
    balls,
    stars,
    ratios: {
      users: ratio(stats.users || 0, needles),
      likes: ratio(stats.likes || 0, lights),
      topics: ratio(stats.topics || 0, balls),
      posts: ratio(stats.posts || 0, flakes),
      active: ratio(stats.active30 || 0, stars),
    },
  };
}

export const fmt = (n: number | null | undefined): string =>
  typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('zh-CN') : '—';

const TZ = 'Asia/Shanghai';

export function fmtTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: TZ,
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return '—';
  }
}

export function fmtClock(iso: string | null | undefined): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: TZ,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return '—';
  }
}

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '—';
  }
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return '';
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '';
  const diff = Date.now() - t;
  const m = Math.floor(diff / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} 天前`;
  return fmtDate(iso);
}

/** 两个 ISO 时间之间相差的天数（向上取整，至少 0） */
export function daysSince(iso: string | null | undefined, refIso?: string | null): number {
  if (!iso) return 0;
  const a = new Date(iso).getTime();
  const b = refIso ? new Date(refIso).getTime() : Date.now();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.ceil((b - a) / 86_400_000));
}

export const truncate = (s: string, max: number): string =>
  s.length > max ? s.slice(0, max - 1) + '…' : s;