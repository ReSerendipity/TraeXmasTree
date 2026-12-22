import type { GiftMood } from '../types';

export interface GiftMoodDef {
  id: GiftMood;
  label: string;
  /** 星愿主色（星体 / 卡片强调色） */
  color: string;
  /** 光晕色 */
  glow: string;
  hint: string;
  defaultBlessing: string;
}

export const GIFT_MOODS: GiftMoodDef[] = [
  {
    id: 'thanks',
    label: '谢谢有你',
    color: '#ffc857',
    glow: '#ff9d2e',
    hint: '送给帮助过你的人',
    defaultBlessing: '谢谢你今年在社区里的每一次回复和分享，圣诞快乐。',
  },
  {
    id: 'xmas',
    label: '圣诞快乐',
    color: '#ff6f86',
    glow: '#ff3d6e',
    hint: '送给熟悉的朋友',
    defaultBlessing: '圣诞快乐！愿新的一年，你的代码都不报错。',
  },
  {
    id: 'cheer',
    label: '为你加油',
    color: '#5fd6ff',
    glow: '#2f9dff',
    hint: '送给并肩创作的人',
    defaultBlessing: '圣诞快乐，新一年继续一起 Vibe Coding，作品大卖！',
  },
  {
    id: 'miss',
    label: '好久不见',
    color: '#b79bff',
    glow: '#7b5cff',
    hint: '送给想念的伙伴',
    defaultBlessing: '好久不见，圣诞快乐。愿你被这个世界温柔以待。',
  },
];

export const isGiftMood = (v: unknown): v is GiftMood =>
  typeof v === 'string' && GIFT_MOODS.some((m) => m.id === v);

export const moodDef = (mood: GiftMood): GiftMoodDef =>
  GIFT_MOODS.find((m) => m.id === mood) ?? GIFT_MOODS[0];