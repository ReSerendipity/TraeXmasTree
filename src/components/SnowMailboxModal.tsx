import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  MAX_WALL_NAME,
  MAX_WALL_TEXT,
  WALL_MOODS,
  deleteWall,
  fetchWall,
  getWallVisitorId,
  normalizeWallName,
  normalizeWallText,
  postWall,
  wallMoodDef,
  wallTextLength,
  type WallError,
  type WallMessage,
  type WallMeta,
  type WallMood,
} from '../lib/wall';

interface Props {
  defaultName: string;
  onClose: () => void;
  onPosted?: (text: string) => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

function timeLabel(iso: string): string {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '刚刚';
  const diff = Math.max(0, Date.now() - t);
  if (diff < 60_000) return '刚刚';
  if (diff < 3600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3600_000)} 小时前`;
  const d = new Date(t);
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

function MailboxGlyph({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 27c0-8.3 6.7-15 15-15h17c7.2 0 13 5.8 13 13v12H24c-7.7 0-14-3.5-14-10z" />
      <path d="M24 12v25M10 30h45M18 34v18M51 37v15M14 52h44" />
      <path d="M39 16h10a4 4 0 014 4v7H43a4 4 0 01-4-4v-7z" fill="currentColor" fillOpacity="0.22" />
      <path d="M22 40h17a3 3 0 013 3v4H22z" />
      <path d="M49 22h7l-2.5-3.5M56 22l-2.5 3.5" />
    </svg>
  );
}

export default function SnowMailboxModal({ defaultName, onClose, onPosted }: Props) {
  const visitor = useMemo(() => getWallVisitorId(), []);
  const [messages, setMessages] = useState<WallMessage[]>([]);
  const [total, setTotal] = useState(0);
  const [meta, setMeta] = useState<WallMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [text, setText] = useState('');
  const [nickname, setNickname] = useState(() => normalizeWallName(defaultName).slice(0, MAX_WALL_NAME));
  const [mood, setMood] = useState<WallMood>('hope');
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const dialogRef = useRef<HTMLElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const mountedRef = useRef(true);

  const cleanText = useMemo(() => normalizeWallText(text), [text]);
  const textLen = wallTextLength(text);
  const overLimit = textLen > MAX_WALL_TEXT;
  const canSend = textLen > 0 && !overLimit && !sending && cooldown <= 0;

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    setLoadError('');
    try {
      const data = await fetchWall(visitor);
      if (!mountedRef.current) return;
      setMessages(data.messages);
      setTotal(data.total);
      setMeta(data.meta);
    } catch (err) {
      if (!mountedRef.current) return;
      const e = err as WallError;
      setLoadError(e.message || '信箱暂时打不开，请稍后再试。');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    void load();
    const raf = window.requestAnimationFrame(() => {
      textareaRef.current?.focus({ preventScroll: true });
    });
    return () => {
      mountedRef.current = false;
      window.cancelAnimationFrame(raf);
      const prev = restoreRef.current;
      if (prev && prev.isConnected) prev.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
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

  const submit = async () => {
    if (!canSend) return;
    if (!cleanText) {
      setFormError('写一句想留在雪地里的话吧。');
      return;
    }
    if (textLen > MAX_WALL_TEXT) {
      setFormError(`留言最多 ${MAX_WALL_TEXT} 个字，再删掉 ${textLen - MAX_WALL_TEXT} 个字就好。`);
      return;
    }
    setSending(true);
    setFormError('');
    setNotice('');
    try {
      const res = await postWall(
        {
          text: cleanText,
          nickname: normalizeWallName(nickname).slice(0, MAX_WALL_NAME) || '路过雪地的人',
          mood,
        },
        visitor
      );
      if (!mountedRef.current) return;
      setMessages((prev) => [res.message, ...prev].slice(0, 30));
      setTotal(res.total);
      setMeta(res.meta);
      setText('');
      setNotice('已投进雪地信箱，你的话已经挂在树下了。');
      onPosted?.(res.message.text);
      textareaRef.current?.focus({ preventScroll: true });
    } catch (err) {
      if (!mountedRef.current) return;
      const e = err as WallError;
      setFormError(e.message || '投信失败，请稍后再试。');
      if (e.retryAfterSec && e.retryAfterSec > 0) setCooldown(e.retryAfterSec);
    } finally {
      if (mountedRef.current) setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setLoadError('');
    try {
      const res = await deleteWall(id, visitor);
      if (!mountedRef.current) return;
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setTotal(res.total);
      setMeta(res.meta);
      setNotice('已从雪地信箱取下这条留言。');
    } catch (err) {
      if (!mountedRef.current) return;
      const e = err as WallError;
      setLoadError(e.message || '取下失败，请稍后再试。');
    } finally {
      if (mountedRef.current) setDeletingId(null);
    }
  };

  const mockMode = meta?.mode === 'mock';

  return (
    <div
      className="mailbox-mask"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="mailbox-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mailbox-title"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        style={{ ['--wall-accent' as string]: wallMoodDef(mood).color }}
      >
        <header className="mailbox-head">
          <span className="mailbox-head-art" aria-hidden="true">
            <MailboxGlyph size={46} />
          </span>
          <div className="mailbox-head-copy">
            <span className="mailbox-eyebrow">
              <i aria-hidden="true" />
              雪地信箱 · 树下的公共留言板
            </span>
            <h2 id="mailbox-title">给雪地里的下一位来客，留一句话</h2>
            <p>短短一句就够。它会和别人的话一起，变成树下信箱里的一封雪地来信。</p>
          </div>
          <button type="button" className="icon-btn mailbox-close" onClick={onClose} aria-label="关闭雪地信箱" title="关闭">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className={`mailbox-mode${mockMode ? ' is-mock' : ''}`} role="status">
          <span className="mailbox-mode-dot" aria-hidden="true" />
          <div>
            <b>{meta?.label ?? '正在连接雪地信箱…'}</b>
            <p>
              {meta?.note ??
                '正在读取信箱状态。当前版本优先使用本地演示存储，留言的可见范围以这里显示的模式为准。'}
            </p>
          </div>
        </div>

        <div className="mailbox-body">
          <section className="mailbox-compose" aria-label="写一封雪地来信">
            <label className="mailbox-label" htmlFor="wall-text">
              <span>想留在树下的一句话</span>
              <em className={overLimit ? 'is-over' : ''}>
                {textLen} / {MAX_WALL_TEXT}
              </em>
            </label>
            <textarea
              id="wall-text"
              ref={textareaRef}
              className={overLimit ? 'mailbox-textarea is-over' : 'mailbox-textarea'}
              rows={3}
              value={text}
              maxLength={120}
              placeholder="例如：今年也认真做完了几个小东西，明年继续。"
              onChange={(e) => {
                setText(e.target.value);
                if (formError) setFormError('');
              }}
            />

            <div className="mailbox-field">
              <span className="mailbox-label">
                <span>给这句话选一个心情色</span>
              </span>
              <div className="mailbox-moods" role="radiogroup" aria-label="信件心情色">
                {WALL_MOODS.map((m) => {
                  const active = m.id === mood;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={active ? 'mail-mood-chip active' : 'mail-mood-chip'}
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

            <div className="mailbox-field">
              <label className="mailbox-label" htmlFor="wall-nickname">
                <span>署名</span>
                <em>{normalizeWallName(nickname).length} / {MAX_WALL_NAME}</em>
              </label>
              <input
                id="wall-nickname"
                className="mailbox-name-input"
                type="text"
                value={nickname}
                maxLength={MAX_WALL_NAME}
                placeholder="路过雪地的人"
                onChange={(e) => setNickname(e.target.value)}
              />
              <p className="mailbox-hint">署名会公开展示，请只写愿意被大家看到的名字，不要填写隐私信息。</p>
            </div>

            {formError && (
              <p className="mailbox-error" role="alert">
                {formError}
              </p>
            )}
            {notice && (
              <p className="mailbox-notice" role="status">
                {notice}
              </p>
            )}

            <div className="mailbox-submit-row">
              <span className="mailbox-submit-note">
                {cooldown > 0 ? `写慢一点，${cooldown} 秒后可以再投一封` : '每条最多 48 字 · 可以随时取下自己写的'}
              </span>
              <button
                type="button"
                className="btn btn-primary mailbox-send-btn"
                disabled={!canSend}
                onClick={submit}
              >
                {sending ? '正在投进信箱…' : cooldown > 0 ? `冷却中 ${cooldown}s` : '投进雪地信箱'}
              </button>
            </div>
          </section>

          <section className="mailbox-letters" aria-label="雪地上的留言">
            <div className="mailbox-letters-head">
              <div>
                <span className="mailbox-label">
                  <span>雪地上的留言</span>
                </span>
                <p>
                  共 <b>{total}</b> 封 · 展示最新 30 封
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm mailbox-refresh"
                onClick={() => void load(true)}
                disabled={loading}
              >
                {loading ? '读取中…' : '刷新信箱'}
              </button>
            </div>

            {loadError && (
              <p className="mailbox-error" role="alert">
                {loadError}
              </p>
            )}

            {loading && messages.length === 0 ? (
              <div className="mailbox-empty">
                <span className="mailbox-empty-icon" aria-hidden="true">
                  <MailboxGlyph size={38} />
                </span>
                <p>正在打开雪地信箱…</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="mailbox-empty">
                <span className="mailbox-empty-icon" aria-hidden="true">
                  <MailboxGlyph size={38} />
                </span>
                <b>雪地信箱还是空的</b>
                <p>写下第一句吧，让下一位来客知道，这里有人来过。</p>
              </div>
            ) : (
              <ul className="mailbox-list">
                {messages.map((m) => {
                  const md = wallMoodDef(m.mood);
                  return (
                    <li
                      key={m.id}
                      className={m.mine ? 'mail-item is-mine' : 'mail-item'}
                      style={{ ['--mail-color' as string]: md.color, ['--mail-glow' as string]: md.glow }}
                    >
                      <div className="mail-item-head">
                        <span className="mail-item-avatar" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3.5" y="6" width="17" height="12" rx="2" />
                            <path d="M4 7l8 6 8-6" />
                          </svg>
                        </span>
                        <b>{m.nickname}</b>
                        {m.mine && <em className="mail-item-you">你</em>}
                        <span className="mail-item-mood">{md.label}</span>
                        <time dateTime={m.createdAt}>{timeLabel(m.createdAt)}</time>
                      </div>
                      <p className="mail-item-text">{m.text}</p>
                      {m.mine && (
                        <button
                          type="button"
                          className="mail-item-delete"
                          onClick={() => void handleDelete(m.id)}
                          disabled={deletingId === m.id}
                        >
                          {deletingId === m.id ? '正在取下…' : '取下这条'}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <footer className="mailbox-foot">
          <span>
            {mockMode
              ? '演示模式提醒：当前留言只保存在服务进程内存里，重启或重新部署后会清空。'
              : '留言由外部留言服务保存；请友善表达，不要填写个人隐私。'}
          </span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            回到树下
          </button>
        </footer>
      </section>
    </div>
  );
}