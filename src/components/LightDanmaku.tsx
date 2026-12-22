import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

/* V15：页面点亮时的弹幕层。
   - 每次点亮由父组件调用 fire({ name, count })，生成 3 条弹幕从右往左飘过；
   - 纯装饰性（aria-hidden），不拦截鼠标；
   - prefers-reduced-motion 下不启动飞行动画。 */

export type DanmakuTone = 'user' | 'cream' | 'green' | 'gold';

interface DanmakuItem {
  id: number;
  text: string;
  tone: DanmakuTone;
  top: number;
  delay: number;
  duration: number;
}

export interface DanmakuHandle {
  fire: (payload: { name: string; count: number }) => void;
}

const FESTIVE = [
  '2026，愿每一片针叶都发光',
  '圣诞快乐，把光传给下一位共建者',
  '树又亮了一点，是因为你',
  '愿你的 2027 也有人一起点亮',
  '每一次点亮，都会留下一束弹幕',
  '这一束光，从屏幕这头飘到那头',
];

const COBUILD = [
  '社区发帖长成苹果，页面点亮汇成灯串',
  '发帖 + 点亮，这棵树由社区一起共建',
  '#圣诞VibeCoding 正在长成一片森林',
  '161,000+ 位伙伴里，今天你也在树上',
  '点亮一次，就是给这棵树添一盏灯',
  '谢谢你，又让这棵树亮了一点',
];

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

const LightDanmaku = forwardRef<DanmakuHandle>(function LightDanmaku(_props, ref) {
  const [items, setItems] = useState<DanmakuItem[]>([]);
  const seqRef = useRef(0);
  const laneRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const fire = useCallback(({ name, count }: { name: string; count: number }) => {
    if (prefersReducedMotion()) return;
    const safeName = name.trim() || '路过的共建者';
    const festive = FESTIVE[(Math.max(1, count) - 1) % FESTIVE.length];
    const cobuild = COBUILD[(Math.max(1, count) - 1) % COBUILD.length];
    const burst: { text: string; tone: DanmakuTone }[] = [
      { text: `「${safeName}」点亮了第 ${count} 束光`, tone: 'user' },
      { text: festive, tone: 'cream' },
      { text: cobuild, tone: count % 2 === 0 ? 'gold' : 'green' },
    ];

    const baseLane = laneRef.current;
    laneRef.current = (laneRef.current + 3) % 8;

    const created: DanmakuItem[] = burst.map((b, i) => {
      const lane = (baseLane + i * 3) % 8;
      return {
        id: ++seqRef.current,
        text: b.text,
        tone: b.tone,
        top: 15 + lane * 7.6,
        delay: i * 0.24,
        duration: 9.6 + i * 0.7,
      };
    });

    setItems((prev) => [...prev, ...created].slice(-18));

    created.forEach((item) => {
      const ms = (item.delay + item.duration + 0.5) * 1000;
      const timer = window.setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== item.id));
        timersRef.current = timersRef.current.filter((id) => id !== timer);
      }, ms);
      timersRef.current.push(timer);
    });
  }, []);

  useImperativeHandle(ref, () => ({ fire }), [fire]);

  if (!items.length) return null;

  return (
    <div className="danmaku-layer" aria-hidden="true">
      {items.map((item) => (
        <span
          key={item.id}
          className={`danmaku-item danmaku-${item.tone}`}
          style={{
            top: `${item.top}%`,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
          }}
        >
          <i className="danmaku-dot" />
          {item.text}
        </span>
      ))}
    </div>
  );
});

export default LightDanmaku;