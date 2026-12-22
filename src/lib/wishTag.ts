/** V16：树下许愿木牌 —— 本机私人留言，不上传、不展示给其他访客 */

export type WishMood = 'hope' | 'thanks' | 'cheer' | 'peace';

export interface TreeWishTag {
  version: 1;
  text: string;
  mood: WishMood;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface WishMoodDef {
  id: WishMood;
  label: string;
  color: string;
  glow: string;
  hint: string;
}

export const WISH_TAG_KEY = 'trae-xmas-wish-tag-v1';
export const MAX_WISH_LEN = 40;
export const MAX_WISH_NAME_LEN = 16;

export const WISH_MOODS: WishMoodDef[] = [
  {
    id: 'hope',
    label: '给 2027',
    color: '#ffd27a',
    glow: 'rgba(255, 210, 122, 0.45)',
    hint: '写给明年的自己',
  },
  {
    id: 'thanks',
    label: '谢谢有你',
    color: '#83f6b9',
    glow: 'rgba(131, 246, 185, 0.42)',
    hint: '谢谢今年遇到的人',
  },
  {
    id: 'cheer',
    label: '继续发光',
    color: '#ff9aac',
    glow: 'rgba(255, 154, 172, 0.42)',
    hint: '为还在创作的人加油',
  },
  {
    id: 'peace',
    label: '平安顺遂',
    color: '#9fd4ff',
    glow: 'rgba(159, 212, 255, 0.42)',
    hint: '愿来年安稳从容',
  },
];

export const isWishMood = (v: unknown): v is WishMood =>
  typeof v === 'string' && WISH_MOODS.some((m) => m.id === v);

export const wishMoodDef = (mood: WishMood): WishMoodDef =>
  WISH_MOODS.find((m) => m.id === mood) ?? WISH_MOODS[0];

export function normalizeWishText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_WISH_LEN);
}

export function normalizeWishName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_WISH_NAME_LEN);
}

export function readWishTag(): TreeWishTag | null {
  try {
    const raw = localStorage.getItem(WISH_TAG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TreeWishTag> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    const text = normalizeWishText(parsed.text);
    if (!text) return null;
    const now = new Date().toISOString();
    return {
      version: 1,
      text,
      mood: isWishMood(parsed.mood) ? parsed.mood : 'hope',
      name: normalizeWishName(parsed.name) || '一位来客',
      createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : now,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : now,
    };
  } catch {
    return null;
  }
}

export function writeWishTag(tag: TreeWishTag): void {
  try {
    localStorage.setItem(WISH_TAG_KEY, JSON.stringify(tag));
  } catch {
    /* 隐私模式或存储已满时静默降级，只保留内存态 */
  }
}

export function clearWishTag(): void {
  try {
    localStorage.removeItem(WISH_TAG_KEY);
  } catch {
    /* ignore */
  }
}