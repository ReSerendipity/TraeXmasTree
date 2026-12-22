import { useEffect, useState } from 'react';
import { christmasCountdown, type ChristmasCountdownState } from '../lib/countdown';

function CountdownGlyph({ phase }: { phase: ChristmasCountdownState['phase'] }) {
  if (phase === 'after') {
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
        <path
          d="M19.2 14.8A8 8 0 0 1 9.2 4.8a8.2 8.2 0 1 0 10 10Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M17.5 5.2v2.4M16.3 6.4h2.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
      <path
        d="m12 3.2 2.2 5.7 6.1.4-4.7 3.9 1.5 5.9L12 15.8 6.9 19.1l1.5-5.9L3.7 9.3l6.1-.4L12 3.2Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M19.2 3.2v2M18.2 4.2h2M5.2 17.4v2M4.2 18.4h2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export default function ChristmasCountdown() {
  const [state, setState] = useState<ChristmasCountdownState>(() => christmasCountdown());

  useEffect(() => {
    const tick = () => setState(christmasCountdown());
    const timer = window.setInterval(tick, 60_000);
    const onVisible = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const spoken =
    state.phase === 'today'
      ? `${state.lead}。${state.sub}`
      : `${state.lead} ${state.days} ${state.unit}。${state.sub}`;

  return (
    <aside className={`xmas-count glass is-${state.phase}`} role="status" aria-live="polite" aria-label={spoken}>
      <span className="xmas-count-icon" aria-hidden="true">
        <CountdownGlyph phase={state.phase} />
      </span>
      <span className="xmas-count-body">
        <span className="xmas-count-kicker">{state.eyebrow}</span>
        <span className="xmas-count-line xmas-count-line-full">
          <span className="xmas-count-lead">{state.lead}</span>
          {state.phase !== 'today' && (
            <strong className="xmas-count-days">
              {state.days}
              <em>{state.unit}</em>
            </strong>
          )}
        </span>
        <span className="xmas-count-line xmas-count-line-short">
          <span className="xmas-count-lead">
            {state.phase === 'before' ? '距圣诞' : state.phase === 'after' ? '节后' : '圣诞快乐'}
          </span>
          {state.phase !== 'today' && (
            <strong className="xmas-count-days">
              {state.days}
              <em>{state.unit}</em>
            </strong>
          )}
        </span>
        <span className="xmas-count-sub">{state.sub}</span>
      </span>
    </aside>
  );
}