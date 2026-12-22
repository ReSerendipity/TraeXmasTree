import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { CommunityUser, GiftMood, GiftStarState, OrnamentFrame, UserProfile } from '../types';
import { lookupUser } from '../lib/api';
import { GIFT_MOODS, moodDef } from '../lib/gifts';
import { profilePersona } from '../lib/persona';
import { DEFAULT_FRAME, ORNAMENT_FRAMES, frameDef } from '../lib/frames';
import { FramedAvatar, FrameGlyph } from './FrameGlyph';

const DEFAULT_BLESSING = '圣诞快乐，愿社区的光一直亮着。';
const SELF_PRESETS = [
  '圣诞快乐，愿社区的光一直亮着。',
  '愿新的一年，写的代码都一次跑通。',
  '谢谢每一个认真回答过我问题的人。',
];
const MAX_GIFTS = 6;

interface Props {
  initialTab?: 'self' | 'gift';
  initialProfile?: UserProfile | null;
  initialUsername?: string;
  initialBlessing?: string;
  initialFrame?: OrnamentFrame;
  prefillGiftUsername?: string;
  gifts: GiftStarState[];
  maxGifts?: number;
  suggestions: CommunityUser[];
  onClose: () => void;
  onHang: (profile: UserProfile, blessing: string, frame: OrnamentFrame) => void;
  onGift: (profile: UserProfile, mood: GiftMood, blessing: string) => boolean;
  onRemoveGift?: (id: string) => void;
}

export default function MyOrnamentModal({
  initialTab = 'self',
  initialProfile = null,
  initialUsername = '',
  initialBlessing = '',
  initialFrame = DEFAULT_FRAME,
  prefillGiftUsername = '',
  gifts,
  maxGifts = MAX_GIFTS,
  suggestions,
  onClose,
  onHang,
  onGift,
  onRemoveGift,
}: Props) {
  const [tab, setTab] = useState<'self' | 'gift'>(initialTab);

  /* ------------------------------ 挂上我自己 ------------------------------ */
  const [username, setUsername] = useState(initialUsername);
  const [step, setStep] = useState<'input' | 'preview'>(initialProfile ? 'preview' : 'input');
  const [profile, setProfile] = useState<UserProfile | null>(initialProfile);
  const [blessing, setBlessing] = useState(initialBlessing);
  const [frame, setFrame] = useState<OrnamentFrame>(initialFrame);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 深链 ?modal=self 先于本机挂饰恢复完成挂载时，等 initialProfile 到位后自动进入预览（仅接管一次，不干扰「重新查找」）
  const initialProfileApplied = useRef(!!initialProfile);

  // 从「头像球 → 为 TA 点一颗星」进来时，自动替用户查一次
  useEffect(() => {
    if (initialProfileApplied.current || !initialProfile) return;
    initialProfileApplied.current = true;
    setProfile(initialProfile);
    setStep('preview');
    setFrame(initialFrame);
    setBlessing((cur) => cur.trim() || DEFAULT_BLESSING);
  }, [initialProfile, initialFrame]);

  /* ------------------------------ 为 TA 点颗星 ------------------------------ */
  const [giftName, setGiftName] = useState(prefillGiftUsername);
  const [giftStep, setGiftStep] = useState<'input' | 'preview'>('input');
  const [giftProfile, setGiftProfile] = useState<UserProfile | null>(null);
  const [mood, setMood] = useState<GiftMood>('thanks');
  const [giftBlessing, setGiftBlessing] = useState(GIFT_MOODS[0].defaultBlessing);
  const [giftBusy, setGiftBusy] = useState(false);
  const [giftError, setGiftError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // 从「头像球 → 为 TA 点一颗星」进来时，自动替用户查一次
  useEffect(() => {
    if (initialTab === 'gift' && prefillGiftUsername) void runGiftLookup(prefillGiftUsername);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const existingGift = giftProfile
    ? gifts.find((g) => g.profile.username.toLowerCase() === giftProfile.username.toLowerCase()) ?? null
    : null;
  const shelfFull = gifts.length >= maxGifts;

  /* -------------------------------- 自己的挂饰 -------------------------------- */

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    const name = username.trim();
    if (!name) {
      setError('先填一下你的社区昵称吧');
      return;
    }
    setBusy(true);
    setError(null);
    const res = await lookupUser(name);
    setBusy(false);
    if (res.ok) {
      setProfile(res.profile);
      setStep('preview');
      if (!blessing.trim()) setBlessing(DEFAULT_BLESSING);
    } else if (res.error === 'not_found') {
      setError(`没找到「${name}」这位社区伙伴，检查一下昵称的大小写或中文是否和社区里一致`);
    } else if (res.error === 'bad_name') {
      setError('昵称格式好像不太对，去掉空格和特殊符号再试试');
    } else {
      setError('查询失败了，社区接口暂时没有响应，稍后再试一次');
    }
  }

  function handleConfirm() {
    if (!profile) return;
    const text = (blessing.trim() || DEFAULT_BLESSING).slice(0, 40);
    onHang(profile, text, frame);
  }

  /* -------------------------------- 送给 TA 的星 -------------------------------- */

  async function runGiftLookup(rawName: string) {
    const name = rawName.trim();
    if (!name) {
      setGiftError('先写下 TA 的社区昵称吧');
      return;
    }
    setGiftBusy(true);
    setGiftError(null);
    const res = await lookupUser(name);
    setGiftBusy(false);
    if (res.ok) {
      setGiftProfile(res.profile);
      setGiftStep('preview');
      const prev = gifts.find((g) => g.profile.username.toLowerCase() === res.profile.username.toLowerCase());
      if (prev) {
        setMood(prev.mood);
        setGiftBlessing(prev.blessing);
      }
    } else if (res.error === 'not_found') {
      setGiftError(`没找到「${name}」这位社区伙伴，检查一下昵称的大小写或中文是否和社区里一致`);
    } else if (res.error === 'bad_name') {
      setGiftError('昵称格式好像不太对，去掉空格和特殊符号再试试');
    } else {
      setGiftError('查询失败了，社区接口暂时没有响应，稍后再试一次');
    }
  }

  function handleGiftLookup(e: FormEvent) {
    e.preventDefault();
    void runGiftLookup(giftName);
  }

  function chooseMood(next: GiftMood) {
    setMood(next);
    const nextDef = moodDef(next);
    setGiftBlessing((cur) => {
      const trimmed = cur.trim();
      if (!trimmed || GIFT_MOODS.some((m) => m.defaultBlessing === trimmed)) return nextDef.defaultBlessing;
      return cur;
    });
  }

  function handleGiftConfirm() {
    if (!giftProfile) return;
    const text = (giftBlessing.trim() || moodDef(mood).defaultBlessing).slice(0, 60);
    const ok = onGift(giftProfile, mood, text);
    if (!ok) {
      setGiftError(`树上的星愿架已经挂满 ${maxGifts} 颗啦，先取下一颗再送给新的伙伴`);
    }
  }

  const selfPersona = profile ? profilePersona(profile) : null;
  const giftPersona = giftProfile ? profilePersona(giftProfile) : null;
  const frameInfo = frameDef(frame);

  return (
    <div
      className="modal-mask"
      role="dialog"
      aria-modal="true"
      aria-label={tab === 'self' ? '挂上我的名字' : '为 TA 点一颗星'}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal glass">
        <div className="modal-ribbon" aria-hidden="true" />
        <button className="icon-btn modal-close" onClick={onClose} aria-label="关闭" title="关闭">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="modal-head">
          <div className={tab === 'gift' ? 'modal-badge gift' : 'modal-badge'} aria-hidden="true">
            {tab === 'gift' ? (
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
                <path
                  d="M12 3l2.6 5.8 6.4.6-4.8 4.2 1.4 6.2L12 16.6 6.4 19.8 7.8 13.6 3 9.4l6.4-.6L12 3z"
                  fill="url(#ms)"
                />
                <defs>
                  <linearGradient id="ms" x1="4" y1="3" x2="20" y2="20">
                    <stop stopColor="#fff6cf" />
                    <stop offset="0.5" stopColor="#ffc857" />
                    <stop offset="1" stopColor="#ff8f3c" />
                  </linearGradient>
                </defs>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                <path d="M12 3v4M10 4.5h4" stroke="#ffd98a" strokeWidth="2" strokeLinecap="round" />
                <circle cx="12" cy="14" r="7" fill="url(#mg)" />
                <ellipse cx="9.5" cy="11.5" rx="2.4" ry="1.5" fill="rgba(255, 255, 255, 0.5)" transform="rotate(-28 9.5 11.5)" />
                <defs>
                  <radialGradient id="mg" cx="0.35" cy="0.3" r="0.85">
                    <stop offset="0" stopColor="#fff3c4" />
                    <stop offset="0.55" stopColor="#ffc857" />
                    <stop offset="1" stopColor="#ff8f3c" />
                  </radialGradient>
                </defs>
              </svg>
            )}
          </div>
          <div>
            <h3 className="modal-title">{tab === 'self' ? '挂上我的名字' : '为 TA 点一颗星'}</h3>
            <p className="modal-sub">
              {tab === 'self'
                ? '输入你的 TRAE 社区昵称，在树上挂一颗属于你的头像球'
                : `把一句说不出口的谢谢或祝福，挂成树上的一颗圣诞星愿（最多 ${maxGifts} 颗）`}
            </p>
          </div>
        </div>

        <div className="modal-tabs" role="tablist" aria-label="挂饰类型">
          <button
            role="tab"
            aria-selected={tab === 'self'}
            className={tab === 'self' ? 'modal-tab active' : 'modal-tab'}
            onClick={() => setTab('self')}
          >
            <OrnamentIcon />
            挂上我自己
          </button>
          <button
            role="tab"
            aria-selected={tab === 'gift'}
            className={tab === 'gift' ? 'modal-tab active' : 'modal-tab'}
            onClick={() => setTab('gift')}
          >
            <StarIcon />
            为 TA 点一颗星
            {gifts.length > 0 && <span className="modal-tab-count">{gifts.length}/{maxGifts}</span>}
          </button>
        </div>

        {/* ------------------------------ 挂上我自己 ------------------------------ */}
        {tab === 'self' && step === 'input' && (
          <form className="modal-body" onSubmit={handleLookup}>
            <label className="field-label" htmlFor="nick-input">
              社区昵称
            </label>
            <div className="input-row">
              <input
                id="nick-input"
                className="text-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="例如：TRAE-小阳"
                autoFocus
                autoComplete="off"
                spellCheck={false}
                maxLength={40}
              />
              <button className="btn btn-primary" type="submit" disabled={busy}>
                {busy ? '查找中…' : '找找我的挂饰'}
              </button>
            </div>
            {error && <p className="form-error">{error}</p>}
            {suggestions.length > 0 && (
              <div className="suggest-row">
                <span className="suggest-label">或者试试这些社区伙伴：</span>
                {suggestions.slice(0, 3).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    className="chip-btn"
                    onClick={() => {
                      setUsername(u.username);
                      setError(null);
                    }}
                  >
                    {u.name}
                  </button>
                ))}
              </div>
            )}
            <p className="modal-note">
              只读取社区公开资料，不会登录你的账号；挂饰、外框和祝福只保存在本机浏览器里，随时可以更换。
            </p>
          </form>
        )}

        {tab === 'self' && step === 'preview' && profile && (
          <div className="modal-body">
            <div className="preview-card">
              <FramedAvatar avatar={profile.avatar} alt={profile.name} frame={frame} size="avatar-lg" />
              <div className="person-info">
                <h4 className="card-title">{profile.name}</h4>
                <p className="person-handle">@{profile.username}</p>
                {profile.title && <span className="title-chip">{profile.title}</span>}
              </div>
            </div>

            {selfPersona && (
              <div className="persona persona-compact">
                <span className="persona-pill">「{selfPersona.title}」</span>
                <p className="persona-line">{selfPersona.line}</p>
              </div>
            )}

            <div className="meta-grid meta-grid-4">
              <div>
                <b>{profile.joinedDays ?? '—'}</b>
                <span>加入天数</span>
              </div>
              <div>
                <b>{profile.readHours}</b>
                <span>阅读小时</span>
              </div>
              <div>
                <b>{profile.badgeCount}</b>
                <span>徽章</span>
              </div>
              <div>
                <b>{profile.score ?? '—'}</b>
                <span>社区积分</span>
              </div>
            </div>

            <div className="field-label">
              选一个挂饰外框
              <span className="field-counter">{frameInfo.label} · {frameInfo.hint}</span>
            </div>
            <div className="frame-grid" role="radiogroup" aria-label="挂饰外框">
              {ORNAMENT_FRAMES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={frame === f.id}
                  className={frame === f.id ? 'frame-chip active' : 'frame-chip'}
                  style={{ ['--frame-glow' as string]: f.glow, ['--frame-bg' as string]: f.badgeBg }}
                  onClick={() => setFrame(f.id)}
                  title={f.hint}
                >
                  <span className="frame-chip-icon" aria-hidden="true">
                    <FrameGlyph frame={f.id} size={18} />
                  </span>
                  <span className="frame-chip-text">
                    <b>{f.label}</b>
                    <i>{f.hint}</i>
                  </span>
                </button>
              ))}
            </div>

            <label className="field-label" htmlFor="bless-input">
              写一句圣诞祝福 <span className="field-counter">{blessing.length}/40</span>
            </label>
            <textarea
              id="bless-input"
              className="text-area"
              value={blessing}
              onChange={(e) => setBlessing(e.target.value.slice(0, 40))}
              rows={2}
              placeholder={DEFAULT_BLESSING}
            />
            <div className="preset-row">
              {SELF_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={blessing === p ? 'preset-chip active' : 'preset-chip'}
                  onClick={() => setBlessing(p.slice(0, 40))}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setStep('input');
                  setError(null);
                }}
              >
                重新查找
              </button>
              <button type="button" className="btn btn-primary" onClick={handleConfirm}>
                挂上圣诞树
              </button>
            </div>
            <p className="modal-note">挂上后可以在树上点击你的头像球，生成专属的社区圣诞纪念卡；外框也会一起出现在树与卡片上。</p>
          </div>
        )}

        {/* ------------------------------ 为 TA 点一颗星 ------------------------------ */}
        {tab === 'gift' && giftStep === 'input' && (
          <form className="modal-body" onSubmit={handleGiftLookup}>
            <label className="field-label" htmlFor="gift-nick-input">
              TA 的社区昵称
            </label>
            <div className="input-row">
              <input
                id="gift-nick-input"
                className="text-input"
                value={giftName}
                onChange={(e) => setGiftName(e.target.value)}
                placeholder="例如：TRAE-小阳"
                autoFocus={initialTab === 'gift' && !prefillGiftUsername}
                autoComplete="off"
                spellCheck={false}
                maxLength={40}
              />
              <button className="btn btn-primary" type="submit" disabled={giftBusy}>
                {giftBusy ? '查找中…' : '找到 TA'}
              </button>
            </div>
            {giftError && <p className="form-error">{giftError}</p>}
            {suggestions.length > 0 && (
              <div className="suggest-row">
                <span className="suggest-label">或者从这些社区伙伴开始：</span>
                {suggestions.slice(0, 3).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    className="chip-btn"
                    onClick={() => {
                      setGiftName(u.username);
                      setGiftError(null);
                    }}
                  >
                    {u.name}
                  </button>
                ))}
              </div>
            )}

            {gifts.length > 0 && (
              <div className="gift-shelf" aria-label="已点亮的星愿">
                <div className="gift-shelf-head">
                  <span>已点亮的星愿</span>
                  <b>{gifts.length} / {maxGifts}</b>
                </div>
                <ul className="gift-shelf-list">
                  {gifts.map((g) => {
                    const gm = moodDef(g.mood);
                    return (
                      <li key={g.id} className="gift-shelf-item" style={{ ['--mood' as string]: gm.color }}>
                        <span className="mood-dot" aria-hidden="true" />
                        <span className="gift-shelf-name">致 {g.profile.name}</span>
                        <span className="gift-shelf-mood">{gm.label}</span>
                        {onRemoveGift && (
                          <button
                            type="button"
                            className="modal-remove gift-remove-btn"
                            onClick={() => onRemoveGift(g.id)}
                            aria-label={`取下给 ${g.profile.name} 的星愿`}
                            title={`取下给 ${g.profile.name} 的星愿`}
                          >
                            取下
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {shelfFull && (
                  <p className="gift-shelf-note">星愿架已经挂满 {maxGifts} 颗：先取下一颗才能送给新的伙伴；同一位伙伴可以直接更新。</p>
                )}
              </div>
            )}

            <p className="modal-note">
              只读取公开资料，不会通知对方；星愿和祝福只保存在你的浏览器里，最多同时点亮 {maxGifts} 颗。你也可以在社区里找到想感谢的人，点 Ta 的头像球来送星。
            </p>
          </form>
        )}

        {tab === 'gift' && giftStep === 'preview' && giftProfile && (
          <div className="modal-body">
            <div className="preview-card">
              <img className="avatar avatar-lg ring-gold" src={giftProfile.avatar} alt={giftProfile.name} draggable={false} />
              <div className="person-info">
                <h4 className="card-title">{giftProfile.name}</h4>
                <p className="person-handle">@{giftProfile.username}</p>
                {giftProfile.title && <span className="title-chip">{giftProfile.title}</span>}
              </div>
            </div>

            {giftPersona && (
              <div className="persona persona-compact">
                <span className="persona-pill">「{giftPersona.title}」</span>
                <p className="persona-line">{giftPersona.line}</p>
              </div>
            )}

            {existingGift && (
              <p className="gift-update-hint">你已经为 Ta 点亮过一颗星，挂上后会更新那一颗的心意与祝福。</p>
            )}

            <div className="field-label">选一种心意</div>
            <div className="mood-grid">
              {GIFT_MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={mood === m.id ? 'mood-chip active' : 'mood-chip'}
                  style={{ ['--mood' as string]: m.color }}
                  onClick={() => chooseMood(m.id)}
                  title={m.hint}
                >
                  <span className="mood-dot" aria-hidden="true" />
                  <span className="mood-text">
                    <b>{m.label}</b>
                    <i>{m.hint}</i>
                  </span>
                </button>
              ))}
            </div>

            <label className="field-label" htmlFor="gift-bless-input">
              写一句想对 TA 说的话 <span className="field-counter">{giftBlessing.length}/60</span>
            </label>
            <textarea
              id="gift-bless-input"
              className="text-area"
              value={giftBlessing}
              onChange={(e) => setGiftBlessing(e.target.value.slice(0, 60))}
              rows={2}
              placeholder={moodDef(mood).defaultBlessing}
            />

            {giftError && <p className="form-error">{giftError}</p>}
            {shelfFull && !existingGift && (
              <p className="form-error">星愿架已经挂满 {maxGifts} 颗啦，先取下一颗才能送给新的伙伴。</p>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setGiftStep('input');
                  setGiftError(null);
                }}
              >
                重新查找
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleGiftConfirm}
                disabled={shelfFull && !existingGift}
              >
                {existingGift ? '更新这颗星愿' : '挂上这颗星'}
              </button>
            </div>
            <p className="modal-note">
              {existingGift
                ? '更新后，树上那颗星会换成新的心意颜色与祝福。'
                : `挂上后，这颗星会亮在树梢；最多点亮 ${maxGifts} 颗，每颗都能单独生成送星卡 PNG。`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function OrnamentIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M12 3v3M9.5 4.5h5" />
      <circle cx="12" cy="14" r="6.5" />
    </svg>
  );
}
function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l2.6 5.8 6.4.6-4.8 4.2 1.4 6.2L12 16.6 6.4 19.8 7.8 13.6 3 9.4l6.4-.6L12 3z" />
    </svg>
  );
}