import { useMemo, type CSSProperties } from 'react';
import type { GiftBoxTone } from '../lib/giftbox';

interface Props {
  text: string;
  anchor: { x: number; y: number } | null;
  tone: GiftBoxTone;
  final?: boolean;
}

const TONE_COLOR: Record<GiftBoxTone, string> = {
  gold: '#ffd28a',
  red: '#ff9a9a',
  green: '#7ce3ab',
  blue: '#9db9ff',
};

const BUBBLE_MAX_W = 300;

/** V19：拆开礼盒后从礼盒上方冒出的祝福气泡（自动 clamp 在视口内、不压住 Dock） */
export default function GiftBlessing({ text, anchor, tone, final }: Props) {
  const pos = useMemo(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const half = Math.min(BUBBLE_MAX_W, vw - 24) / 2 + 12;
    const dock = typeof document !== 'undefined' ? document.querySelector('.dock-wrap') : null;
    const dockRect = dock?.getBoundingClientRect();
    const safeTop = dockRect && dockRect.top > 0 ? dockRect.top - 10 : vh - 112;
    if (!anchor) return { left: vw / 2, top: safeTop };
    const left = Math.max(half, Math.min(anchor.x, vw - half));
    const top = Math.max(70, Math.min(anchor.y - 14, safeTop));
    return { left, top };
  }, [anchor, text]);

  const style = {
    left: pos.left,
    top: pos.top,
    '--gb-accent': TONE_COLOR[tone],
  } as CSSProperties;

  return (
    <div
      className={`gift-blessing${final ? ' is-final' : ''}`}
      style={style}
      role="status"
      aria-live="polite"
    >
      <span className="gift-blessing-icon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4" y="10" width="16" height="10" rx="1.6" />
          <path d="M3.4 10h17.2V7.2H3.4V10zM12 7.2V20" />
          <path d="M12 7.2c-1.6-3-5.4-3.2-5.4-1.2 0 1.4 2 1.7 5.4 1.2zM12 7.2c1.6-3 5.4-3.2 5.4-1.2 0 1.4-2 1.7-5.4 1.2z" />
        </svg>
      </span>
      <p className="gift-blessing-text">{text}</p>
    </div>
  );
}
