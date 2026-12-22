export const GIFT_BOX_COUNT = 6;

export type GiftBoxTone = 'gold' | 'red' | 'green' | 'blue';

/** 6 个树下礼盒的主色调（与 TreeScene 盒体配色顺序一致） */
export const GIFT_BOX_TONES: GiftBoxTone[] = ['red', 'green', 'gold', 'blue', 'red', 'blue'];

/** 拆开礼盒时的随机圣诞祝福（≤ 26 字，不承诺奖品或数据） */
export const GIFT_BLESSINGS: string[] = [
  '圣诞快乐，愿你的 2027 也亮着灯。',
  '雪落在树下，愿望落在心里，都会发芽。',
  '愿你写下的每一行代码，最后都长成礼物。',
  '今夜没有 bug，只有雪和好消息。',
  '你点亮的每一束光，都在替未来照路。',
  '愿你在社区的每一次相遇，都算数。',
  '把 2026 的辛苦折好，装进 2027 的口袋。',
  '树下的礼盒会空，许下的心愿不会。',
  '愿你的灵感像雪一样，安静地落满整夜。',
  '代码会跑通，愿望会兑现，人会再见。',
  '敬这一年的认真，也敬下一年的好奇。',
  '愿你的每次「再试一次」，都换来「终于成了」。',
  '圣诞树下没有陌生人，只有还没打招呼的伙伴。',
  '今夜雪很轻，愿你的烦恼也一样。',
  '2027 的第一束光，会从你按下回车的地方亮起。',
  '愿有人陪你看雪，也有人等你回信。',
];

export const GIFT_ALL_BLESSING = '六个礼盒都拆开啦——愿 2027 的每一份期待，都如约而至。';

export function pickGiftBlessing(prev?: string): string {
  const pool = prev ? GIFT_BLESSINGS.filter((s) => s !== prev) : GIFT_BLESSINGS;
  return pool[Math.floor(Math.random() * pool.length)] ?? GIFT_BLESSINGS[0];
}
