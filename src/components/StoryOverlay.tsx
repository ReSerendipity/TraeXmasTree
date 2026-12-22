import { useEffect, useState } from 'react';
import type { StoryAction, StoryChapter } from '../lib/story';
import { startAmbientMusic, stopAmbientMusic } from '../lib/audio';

/** 自动播放时每一章停留的秒数 */
const AUTO_STEP_MS = 6000;

interface Props {
  chapters: StoryChapter[];
  index: number;
  hasOrnament: boolean;
  hasGift: boolean;
  onIndex: (index: number) => void;
  onClose: () => void;
  onLightsUp: () => void;
  onOpenWorks: () => void;
  onOpenModal: (tab: 'self' | 'gift') => void;
  /** 用户首次开启自动播放时记入本机年报痕迹 */
  onAutoStart?: () => void;
}

/**
 * 「听这棵树讲个故事」——用真实社区数据串起的 6 章圣诞夜叙事导览。
 * 每切换一章，App 会让 3D 镜头飞到对应机位；这里只负责字幕、进度与八音盒。
 */
export default function StoryOverlay({
  chapters,
  index,
  hasOrnament,
  hasGift,
  onIndex,
  onClose,
  onLightsUp,
  onOpenWorks,
  onOpenModal,
  onAutoStart,
}: Props) {
  const safeIndex = Math.max(0, Math.min(index, chapters.length - 1));
  const chapter = chapters[safeIndex];
  const [muted, setMuted] = useState(false);
  const [auto, setAuto] = useState(false);
  const last = safeIndex >= chapters.length - 1;

  const toggleAuto = () => {
    if (auto) {
      setAuto(false);
      return;
    }
    // 在最后一章按「自动播放」时，从第一章重新播一遍
    if (last) onIndex(0);
    setAuto(true);
    onAutoStart?.();
  };

  // 自动播放：每 6 秒推进一章；手动切章/暂停/切到最后一章都会重置计时
  useEffect(() => {
    if (!auto) return;
    if (last) {
      setAuto(false);
      return;
    }
    const timer = window.setTimeout(() => onIndex(safeIndex + 1), AUTO_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [auto, last, safeIndex, onIndex]);

  // 八音盒：进入开始，静音/离开停止
  useEffect(() => {
    if (muted) return;
    startAmbientMusic();
    return () => stopAmbientMusic();
  }, [muted]);

  useEffect(() => () => stopAmbientMusic(), []);

  // 键盘：← → 切章，空格 自动播放/暂停，Esc 退出
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (safeIndex < chapters.length - 1) onIndex(safeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        if (safeIndex > 0) onIndex(safeIndex - 1);
      } else if (e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        if (!e.repeat) toggleAuto();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeIndex, chapters.length, onIndex, onClose, auto, last]);

  if (!chapter) return null;

  const go = (dir: number) => {
    const next = safeIndex + dir;
    if (next >= 0 && next < chapters.length) onIndex(next);
  };

  const runAction = (a: StoryAction) => {
    if (a === 'works') onOpenWorks();
    else if (a === 'lights') onLightsUp();
    else if (a === 'hang') onOpenModal('self');
    else if (a === 'gift') onOpenModal('gift');
  };

  const actionLabel = (a: StoryAction): string => {
    if (a === 'works') return '去作品树看看';
    if (a === 'lights') return '点亮全树';
    if (a === 'hang') return hasOrnament ? '更换我的挂饰' : '挂上我的名字';
    return hasGift ? '换一颗星愿' : '为 TA 点一颗星';
  };

  return (
    <div className="story" role="dialog" aria-label="听这棵树讲个故事">
      <div className="story-shade" aria-hidden="true" />

      <div className="story-top">
        <span className="story-brand">
          <i aria-hidden="true" />
          TRAE 社区圣诞树 · 2026 圣诞故事
        </span>
        <div className="story-top-actions">
          <button
            className="story-icon-btn"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? '打开八音盒' : '静音八音盒'}
            title={muted ? '打开八音盒' : '静音八音盒'}
          >
            {muted ? <MuteIcon /> : <MusicIcon />}
            <span>{muted ? '八音盒已静音' : '八音盒播放中'}</span>
          </button>
          <button
            type="button"
            className={auto ? 'story-icon-btn story-auto active' : 'story-icon-btn story-auto'}
            onClick={toggleAuto}
            aria-pressed={auto}
            aria-label={auto ? '暂停自动播放' : last ? '从第一章自动重播' : '自动播放故事'}
            title={auto ? '暂停自动播放（空格）' : last ? '从第一章自动重播（空格）' : '每 6 秒自动进入下一章（空格）'}
          >
            {auto ? <PauseIcon /> : <PlayIcon />}
            <span>{auto ? '暂停自动播放' : last ? '自动重播' : '自动播放'}</span>
          </button>
          <button className="story-exit" onClick={onClose}>
            跳过故事
            <CloseIcon />
          </button>
        </div>
      </div>

      <div
        className={auto ? 'story-progress auto' : 'story-progress'}
        data-auto={auto ? '1' : '0'}
        aria-hidden="true"
      >
        {chapters.map((c, i) => (
          <i key={c.id} className={i < safeIndex ? 'done' : i === safeIndex ? 'active' : ''} />
        ))}
      </div>
      {auto && (
        <p className="story-auto-badge" role="status">
          <i aria-hidden="true" />
          自动播放中 · 每章停留 6 秒
        </p>
      )}

      <div className="story-panel" key={chapter.id}>
        <div className="story-count">
          <b>{String(safeIndex + 1).padStart(2, '0')}</b>
          <span>/ {String(chapters.length).padStart(2, '0')}</span>
        </div>
        <p className="story-kicker">{chapter.kicker}</p>
        <h2 className="story-title">{chapter.title}</h2>
        <div className="story-lines">
          {chapter.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <blockquote className="story-quote">{chapter.quote}</blockquote>

        {chapter.stats.length > 0 && (
          <div className="story-stats">
            {chapter.stats.map((st) => (
              <div className="story-stat" key={st.label}>
                <b>{st.value}</b>
                <span>{st.label}</span>
              </div>
            ))}
          </div>
        )}

        {chapter.actions && chapter.actions.length > 0 && (
          <div className="story-actions">
            {chapter.actions.map((a, i) => (
              <button
                key={a}
                className={i === 0 ? 'btn btn-primary' : 'btn btn-ghost'}
                onClick={() => runAction(a)}
              >
                {a === 'lights' && <SparkIcon />}
                {a === 'gift' && <StarIcon />}
                {a === 'hang' && <OrnamentIcon />}
                {actionLabel(a)}
              </button>
            ))}
          </div>
        )}

        <div className="story-nav">
          <button className="story-prev" onClick={() => go(-1)} disabled={safeIndex === 0}>
            <ArrowLeftIcon />
            上一章
          </button>
          <div className="story-dots">
            {chapters.map((c, i) => (
              <button
                key={c.id}
                className={i === safeIndex ? 'active' : i < safeIndex ? 'done' : ''}
                onClick={() => onIndex(i)}
                aria-label={`第 ${i + 1} 章：${c.kicker}`}
                title={c.kicker}
              />
            ))}
          </div>
          <button
            className={last ? 'story-next ghost' : 'story-next'}
            onClick={() => (last ? onClose() : go(1))}
          >
            {last ? '回到树下' : '继续听'}
            <ArrowRightIcon />
          </button>
        </div>
      </div>

      <p className="story-hint">← → 切换章节 · 空格 自动播放/暂停 · Esc 退出故事 · 拖动画面可以换个角度看树</p>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 5.5l11 6.5-11 6.5v-13z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8.5 5.5v13M15.5 5.5v13" />
    </svg>
  );
}
function MusicIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V6l11-2v12M9 18a3 3 0 11-3-3h3M20 16a3 3 0 11-3-3h3" />
    </svg>
  );
}
function MuteIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V6l11-2v12M9 18a3 3 0 11-3-3h3M20 16a3 3 0 11-3-3h3M3 3l18 18" />
    </svg>
  );
}
function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 6l-6 6 6 6" />
    </svg>
  );
}
function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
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
function OrnamentIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M12 3v3M9.5 4.5h5" />
      <circle cx="12" cy="14" r="6.5" />
    </svg>
  );
}