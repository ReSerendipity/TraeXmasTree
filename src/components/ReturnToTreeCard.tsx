import { useEffect, useRef } from 'react';

interface Props {
  prefill: string;
  giftsCount: number;
  maxGifts: number;
  onWriteWish: () => void;
  onGiveStar: () => void;
  onDismiss: () => void;
}

export default function ReturnToTreeCard({ prefill, giftsCount, maxGifts, onWriteWish, onGiveStar, onDismiss }: Props) {
  const primaryRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const raf = window.requestAnimationFrame(() => primaryRef.current?.focus({ preventScroll: true }));
    return () => {
      window.cancelAnimationFrame(raf);
      const prev = restoreRef.current;
      if (prev && prev.isConnected) prev.focus({ preventScroll: true });
    };
  }, []);

  const remaining = Math.max(0, maxGifts - giftsCount);
  const starHint = giftsCount === 0 ? `星愿架还空着 · 还差 ${remaining} 颗` : `已挂 ${giftsCount} / ${maxGifts} 颗 · 还能点 ${remaining} 颗`;

  return (
    <section className="return-card" role="dialog" aria-modal="false" aria-labelledby="return-card-title">
      <div className="return-card-host" aria-hidden="true">
        <img src="/trae-ba/host-cheer.png" alt="" draggable={false} />
      </div>

      <div className="return-card-main">
        <span className="return-card-eyebrow">
          <i aria-hidden="true" />
          TRAE宝 · 归树前的小提醒
        </span>
        <h2 id="return-card-title">报告看完了，给这棵树留一句话再走吧</h2>
        {prefill ? (
          <p className="return-card-quote">
            你写在年报里的那句：<b>「{prefill}」</b>
            <span>点一下，就能把它变成一块木牌挂在树下。</span>
          </p>
        ) : (
          <p className="return-card-sub">一句话就够。它会变成一块木牌，挂在属于你的圣诞树下，随时回来都能看到。</p>
        )}

        <div className="return-card-actions">
          <button ref={primaryRef} type="button" className="btn btn-primary return-card-primary" onClick={onWriteWish}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20h4L18.5 9.5a2.1 2.1 0 00-3-3L5 17v3zM14 6l4 4" />
            </svg>
            {prefill ? '用这句话挂上许愿木牌' : '写一块许愿木牌'}
          </button>
          <button type="button" className="btn btn-ghost return-card-star" onClick={onGiveStar}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3.6l2.5 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.1 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6z" />
            </svg>
            为伙伴点颗星
            <em>{starHint}</em>
          </button>
          <button type="button" className="return-card-dismiss" onClick={onDismiss}>
            先随便逛逛
          </button>
        </div>
      </div>

      <button type="button" className="icon-btn return-card-close" onClick={onDismiss} aria-label="关闭归树提醒" title="先逛逛">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </section>
  );
}