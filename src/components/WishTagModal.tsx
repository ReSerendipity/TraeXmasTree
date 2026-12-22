import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  MAX_WISH_LEN,
  MAX_WISH_NAME_LEN,
  WISH_MOODS,
  normalizeWishName,
  normalizeWishText,
  wishMoodDef,
  type TreeWishTag,
  type WishMood,
} from '../lib/wishTag';

interface Props {
  existing: TreeWishTag | null;
  defaultName: string;
  prefillText: string;
  onClose: () => void;
  onSave: (text: string, mood: WishMood, name: string) => void;
  onRemove: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function WishTagModal({ existing, defaultName, prefillText, onClose, onSave, onRemove }: Props) {
  const [text, setText] = useState(() => existing?.text ?? normalizeWishText(prefillText));
  const [mood, setMood] = useState<WishMood>(() => existing?.mood ?? 'hope');
  const [name, setName] = useState(() => existing?.name ?? normalizeWishName(defaultName) ?? '');
  const dialogRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const cleanText = useMemo(() => normalizeWishText(text), [text]);
  const cleanName = useMemo(() => normalizeWishName(name) || '一位来客', [name]);
  const moodDef = wishMoodDef(mood);
  const canSave = cleanText.length > 0;
  const isUpdate = !!existing;

  useEffect(() => {
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const raf = window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      const end = el.value.length;
      el.setSelectionRange(end, end);
    });
    return () => {
      window.cancelAnimationFrame(raf);
      const prev = restoreRef.current;
      if (prev && prev.isConnected) prev.focus({ preventScroll: true });
    };
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const root = dialogRef.current;
    if (!root) return;
    const list = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.getAttribute('aria-hidden') !== 'true' && (el.offsetWidth > 0 || el.offsetHeight > 0)
    );
    if (!list.length) {
      e.preventDefault();
      root.focus({ preventScroll: true });
      return;
    }
    const first = list[0];
    const last = list[list.length - 1];
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!active || !root.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const submit = () => {
    if (!canSave) return;
    onSave(cleanText, mood, cleanName);
  };

  return (
    <div
      className="wish-mask"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="wish-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wish-modal-title"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        style={{ ['--wish-accent' as string]: moodDef.color, ['--wish-glow' as string]: moodDef.glow }}
      >
        <header className="wish-head">
          <div className="wish-head-copy">
            <span className="wish-eyebrow">
              <i aria-hidden="true" />
              树下的许愿木牌 · 只存在这台设备
            </span>
            <h2 id="wish-modal-title">{isUpdate ? '改一改你的许愿木牌' : '把一句话挂在树上'}</h2>
            <p>不用长，一句话就够。它会变成一块木牌，挂在属于你的圣诞树下。</p>
          </div>
          <button type="button" className="icon-btn wish-close" onClick={onClose} aria-label="关闭许愿木牌编辑" title="关闭">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="wish-body">
          <div className="wish-preview" aria-label="木牌预览">
            <span className="wish-preview-tag">木牌预览</span>
            <div className="wish-preview-board">
              <span className="wish-preview-nail" aria-hidden="true" />
              <span className="wish-preview-kicker">我的 2027 许愿木牌</span>
              <p className={cleanText ? 'wish-preview-text' : 'wish-preview-text is-empty'}>
                {cleanText ? `“${cleanText}”` : '你的 2027 愿望会写在这里'}
              </p>
              <span className="wish-preview-meta">
                —— {cleanName} · {moodDef.label}
              </span>
            </div>
            <p className="wish-preview-note">
              只保存在你的浏览器里，不会上传社区，也不会出现在别人的树上；想改随时点木牌就能改。
            </p>
          </div>

          <div className="wish-form">
            <label className="wish-label" htmlFor="wish-text">
              <span>给 2027 的一句话</span>
              <em>
                {cleanText.length} / {MAX_WISH_LEN}
              </em>
            </label>
            <textarea
              id="wish-text"
              ref={textareaRef}
              className="wish-textarea"
              value={text}
              maxLength={MAX_WISH_LEN}
              rows={3}
              placeholder="例如：愿明年的我，依然敢把想法写出来。"
              onChange={(e) => setText(e.target.value)}
            />
            {existing && (
              <p className="wish-prefill-hint">可以删掉重写，也可以直接在原来的句子上改几个字。</p>
            )}

            <div className="wish-field">
              <span className="wish-label">
                <span>选一个心情色</span>
              </span>
              <div className="wish-moods" role="radiogroup" aria-label="木牌心情色">
                {WISH_MOODS.map((m) => {
                  const active = m.id === mood;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={active ? 'wish-mood-chip active' : 'wish-mood-chip'}
                      style={{ ['--chip' as string]: m.color, ['--chip-glow' as string]: m.glow }}
                      onClick={() => setMood(m.id)}
                      title={m.hint}
                    >
                      <i aria-hidden="true" />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="wish-field">
              <label className="wish-label" htmlFor="wish-name">
                <span>署名</span>
                <em>{cleanName.length} / {MAX_WISH_NAME_LEN}</em>
              </label>
              <input
                id="wish-name"
                className="wish-name-input"
                type="text"
                value={name}
                maxLength={MAX_WISH_NAME_LEN}
                placeholder="一位来客"
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>
        </div>

        <footer className="wish-foot">
          {isUpdate ? (
            <button type="button" className="wish-remove-btn" onClick={onRemove}>
              取下木牌
            </button>
          ) : (
            <span className="wish-foot-privacy">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="5" y="10" width="14" height="10" rx="2.5" />
                <path d="M8.5 10V7.5a3.5 3.5 0 017 0V10" />
              </svg>
              仅本机保存 · 不会上传
            </span>
          )}
          <div className="wish-foot-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              先不写
            </button>
            <button type="button" className="btn btn-primary wish-save-btn" disabled={!canSave} onClick={submit}>
              {isUpdate ? '保存木牌' : '挂上许愿木牌'}
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}