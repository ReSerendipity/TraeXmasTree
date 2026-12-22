import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export interface CinemaSlide {
  key: string;
  /** 顶部进度点的短名称 */
  label: string;
  /** 这一屏的标题 */
  title: string;
  /** 这一屏的正文（只读放映版） */
  content: ReactNode;
}

interface Props {
  slides: CinemaSlide[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
  theme: 'aurora' | 'gold';
  /** V7：当前年度颜色，用于放映厅氛围光 */
  accent?: string;
}

const SPEEDS = [
  { ms: 8000, label: '慢 8s' },
  { ms: 5500, label: '标准 5.5s' },
  { ms: 2500, label: '快 2.5s' },
];

/** V6 年报放映模式：一屏一幕、自动推进、进度点回看、暂停、调速、键盘控制 */
export default function YearCinema({ slides, index, onIndex, onClose, theme, accent }: Props) {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(5500);
  const last = slides.length - 1;
  const safe = Math.max(0, Math.min(last, index));
  const slide = slides[safe];

  /* 自动推进：到终章自动停下 */
  useEffect(() => {
    if (!playing) return;
    if (safe >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => onIndex(Math.min(last, safe + 1)), speed);
    return () => window.clearTimeout(t);
  }, [playing, safe, speed, last, onIndex]);

  /* 键盘：捕获阶段拦截，避免 Esc 被 App 的外层抽屉监听先关掉整个年报 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase() || '';
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
        return;
      }
      if (typing) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onIndex(Math.min(last, safe + 1));
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onIndex(Math.max(0, safe - 1));
        return;
      }
      if (e.key === ' ' && tag !== 'BUTTON') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setPlaying((p) => !p);
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        const n = Number(e.key) - 1;
        if (n <= last) {
          e.preventDefault();
          e.stopImmediatePropagation();
          onIndex(n);
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [safe, last, onIndex, onClose]);

  /* V9：数字滚动揭晓——本屏的大数字与列表数字从 0 滚到目标值；prefers-reduced-motion 下不动 */
  useEffect(() => {
    if (!slide) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.year-cinema .cinema-slide-body .cinema-big > b, .year-cinema .cinema-slide-body .cinema-list > li > b'
      )
    );
    const rafs: number[] = [];
    const restores: Array<() => void> = [];
    nodes.forEach((el, idx) => {
      // 有子元素（如 <em>单位</em>）时只动第一个文本节点，保留元素结构
      let original = '';
      let setText: ((s: string) => void) | null = null;
      if (el.children.length === 0) {
        original = el.textContent ?? '';
        setText = (s: string) => {
          el.textContent = s;
        };
      } else if (el.firstChild && el.firstChild.nodeType === 3) {
        const tn = el.firstChild as Text;
        original = tn.nodeValue ?? '';
        setText = (s: string) => {
          tn.nodeValue = s;
        };
      }
      if (!setText) return;
      const m = /^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(original);
      if (!m) return;
      const prefix = m[1];
      const numStr = m[2];
      const suffix = m[3];
      const target = parseFloat(numStr.replace(/,/g, ''));
      if (!Number.isFinite(target) || target < 5 || (target >= 1900 && target <= 2100)) return;
      const hasComma = numStr.includes(',');
      const decimals = (numStr.split('.')[1] || '').length;
      const fmtVal = (v: number) => {
        const fixed = v.toFixed(decimals);
        return hasComma
          ? Number(fixed).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
          : fixed;
      };
      const apply = setText;
      const dur = 900;
      const start = performance.now() + 120 + idx * 90;
      apply(`${prefix}${fmtVal(0)}${suffix}`);
      const tick = (now: number) => {
        const p = Math.max(0, Math.min(1, (now - start) / dur));
        if (p < 1) {
          const eased = 1 - Math.pow(1 - p, 3);
          apply(`${prefix}${fmtVal(target * eased)}${suffix}`);
          rafs.push(requestAnimationFrame(tick));
        } else {
          apply(`${prefix}${fmtVal(target)}${suffix}`);
        }
      };
      rafs.push(requestAnimationFrame(tick));
      restores.push(() => apply(original));
    });
    return () => {
      rafs.forEach((id) => cancelAnimationFrame(id));
      restores.forEach((fn) => fn());
    };
  }, [safe, slide?.key]);

  if (!slide) return null;

  const node = (
    <div className="year-cinema" role="dialog" aria-modal="true" aria-label="我的 2026 社区年报放映">
      <div className="cinema-backdrop" aria-hidden="true" />
      <div
        className={`cinema-stage ${theme}`}
        style={accent ? ({ ['--cinema-accent' as string]: accent } as CSSProperties) : undefined}
      >
        <header className="cinema-top">
          <div className="cinema-brand">
            <span className="cinema-rec" aria-hidden="true" />
            TRAE 社区 · 2026 年报放映
          </div>
          <div className="cinema-dots" role="tablist" aria-label="放映片段">
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={i === safe}
                aria-current={i === safe ? 'step' : undefined}
                className={`cinema-dot ${i === safe ? 'active' : ''} ${i < safe ? 'seen' : ''}`}
                onClick={() => onIndex(i)}
                title={`回看：${s.label}`}
              >
                <i aria-hidden="true" />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
          <button type="button" className="cinema-close" onClick={onClose}>
            退出放映
          </button>
        </header>

        <div className="cinema-frame">
          <div key={slide.key} className="cinema-slide">
            <div className="cinema-slide-head">
              <span>
                {String(safe + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
              <h3>{slide.title}</h3>
            </div>
            <div className="cinema-slide-body">{slide.content}</div>
          </div>
        </div>

        <div className="cinema-progress" aria-hidden="true">
          <i style={{ width: `${((safe + 1) / slides.length) * 100}%` }} />
        </div>

        <footer className="cinema-controls">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onIndex(Math.max(0, safe - 1))}
            disabled={safe === 0}
          >
            ← 上一幕
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm cinema-play"
            onClick={() => setPlaying((p) => !p)}
            disabled={safe === last}
          >
            {safe === last ? '放映结束' : playing ? '暂停放映' : '继续放映'}
          </button>
          <div className="cinema-speed" role="group" aria-label="放映速度">
            {SPEEDS.map((s) => (
              <button
                key={s.ms}
                type="button"
                className={`cinema-speed-chip ${speed === s.ms ? 'active' : ''}`}
                aria-pressed={speed === s.ms}
                onClick={() => setSpeed(s.ms)}
              >
                {s.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onIndex(Math.min(last, safe + 1))}
            disabled={safe === last}
          >
            下一幕 →
          </button>
        </footer>
        <p className="cinema-hint">空格 暂停/继续 · ← → 切换 · 数字键 1–{slides.length} 回看任意片段 · Esc 退出</p>
      </div>
    </div>
  );
  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
}