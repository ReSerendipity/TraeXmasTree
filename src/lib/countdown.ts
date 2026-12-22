/** V18：圣诞树页面倒计时。以 2026 年 12 月 25 日（本地日历日）为锚点，按自然日计算，前后状态不同。 */
export const CHRISTMAS_YEAR = 2026;
export type ChristmasPhase = 'before' | 'today' | 'after';

export interface ChristmasCountdownState {
  phase: ChristmasPhase;
  days: number;
  eyebrow: string;
  lead: string;
  unit: string;
  sub: string;
}

const DAY_MS = 86_400_000;

function startOfLocalDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function christmasCountdown(now: Date = new Date()): ChristmasCountdownState {
  const target = startOfLocalDay(new Date(CHRISTMAS_YEAR, 11, 25));
  const today = startOfLocalDay(now);
  const diff = Math.round((target - today) / DAY_MS);

  if (diff > 0) {
    return {
      phase: 'before',
      days: diff,
      eyebrow: `CHRISTMAS COUNTDOWN · ${CHRISTMAS_YEAR}`,
      lead: `距离 ${CHRISTMAS_YEAR} 圣诞节还有`,
      unit: '天',
      sub: diff === 1 ? '明天就是平安夜 · 今晚先把树上的灯点亮' : '平安夜在即 · 每一片针叶都在等这一天',
    };
  }

  if (diff === 0) {
    return {
      phase: 'today',
      days: 0,
      eyebrow: `MERRY CHRISTMAS · ${CHRISTMAS_YEAR}`,
      lead: `今天就是 ${CHRISTMAS_YEAR} 圣诞节`,
      unit: '',
      sub: '树已经为你亮起 · 愿此刻的光陪你过冬',
    };
  }

  return {
    phase: 'after',
    days: Math.abs(diff),
    eyebrow: `CHRISTMAS AFTERGLOW · ${CHRISTMAS_YEAR}`,
    lead: `${CHRISTMAS_YEAR} 圣诞节已过去`,
    unit: '天',
    sub: '树还亮着 · 圣诞的余温留在这片雪地里',
  };
}