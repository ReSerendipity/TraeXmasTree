import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  HOST_IMAGES,
  QUIZ_QUESTIONS,
  QUIZ_PERSONAS,
  QUIZ_STATION_META,
  buildQuizResult,
  optionLetter,
  type QuizAnswer,
  type QuizHostPose,
  type QuizOption,
  type QuizResult,
  type QuizStationMeta,
} from '../lib/quiz';

interface Props {
  /** first = 首次入馆（先问卷后进树）；replay = 从侧栏重答，可随时返回 */
  mode: 'first' | 'replay';
  /** V15.5：是否由启动页回车接棒进入，用于播放「光圈展开 + 内容错峰」入场转场 */
  entering?: boolean;
  onEnterTree: (result: QuizResult) => void;
  onViewReport: (result: QuizResult) => void;
  /** 首次入馆时「先跳过问卷，直接进树」 */
  onSkipAll: () => void;
}

type Phase = 'questions' | 'reveal' | 'final';

const TOTAL = QUIZ_QUESTIONS.length;
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

function HostPortrait({ pose, name }: { pose: QuizHostPose; name?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [pose]);
  if (failed) {
    return (
      <div className="quiz-host-fallback" role="img" aria-label="讲解员 TRAE宝">
        <span className="qhf-box">
          <i />
          <i />
        </span>
        <b> TRAE宝</b>
      </div>
    );
  }
  return (
    <img
      className="quiz-host-img"
      src={HOST_IMAGES[pose]}
      alt={name ? `讲解员 TRAE宝 · ${name}` : '讲解员 TRAE宝'}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

/** 五站各自的展品/工具图形，避免五屏变成同一种文字列表 */
function StationGlyph({ kind, size = 22 }: { kind: QuizStationMeta['key']; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  if (kind === 'moment') {
    return (
      <svg {...common}>
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
        <circle cx="12" cy="12" r="4" />
      </svg>
    );
  }
  if (kind === 'tool') {
    return (
      <svg {...common}>
        <path d="M8.5 8L4 12l4.5 4M15.5 8L20 12l-4.5 4M13.5 6l-3 12" />
      </svg>
    );
  }
  if (kind === 'echo') {
    return (
      <svg {...common}>
        <path d="M4 5.5h11a2 2 0 012 2v6a2 2 0 01-2 2H9l-4 3v-3a2 2 0 01-1-1.7V7.5a2 2 0 012-2z" />
        <path d="M8 10h5M8 13h3" />
      </svg>
    );
  }
  if (kind === 'exhibit') {
    return (
      <svg {...common}>
        <rect x="4" y="5" width="16" height="14" rx="2" />
        <path d="M7 15l3-3 2.5 2 2-1.5L19 16M9.5 9.5h.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      <path d="M4 7l8 6 8-6" />
    </svg>
  );
}

interface StampView {
  questionId: string;
  state: 'empty' | 'chosen' | 'skipped';
  label: string;
  meta: QuizStationMeta;
}

function StampTicket({
  stamp,
  index,
  current = false,
  fresh = false,
  large = false,
}: {
  stamp: StampView;
  index: number;
  current?: boolean;
  fresh?: boolean;
  large?: boolean;
}) {
  const { state, label, meta } = stamp;
  return (
    <div
      className={`stamp-ticket is-${state}${current ? ' is-current' : ''}${fresh ? ' is-fresh' : ''}${large ? ' is-large' : ''}`}
      style={{ ['--stamp-color' as string]: meta.color, ['--stamp-soft' as string]: meta.soft }}
    >
      <span className="stamp-ticket-no" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="stamp-ticket-glyph" aria-hidden="true">
        <StationGlyph kind={meta.key} size={large ? 22 : 18} />
      </span>
      <span className="stamp-ticket-copy">
        <b>{state === 'chosen' ? label : state === 'skipped' ? '空白展签' : '待集章'}</b>
        <em>{meta.short}</em>
      </span>
      {state !== 'empty' && (
        <span className="stamp-ticket-ink" aria-hidden="true">
          {state === 'chosen' ? '已盖' : '跳过'}
        </span>
      )}
    </div>
  );
}

export default function EntryQuiz({ mode, entering = false, onEnterTree, onViewReport, onSkipAll }: Props) {
  const [phase, setPhase] = useState<Phase>('questions');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({});
  const [freshId, setFreshId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const q = QUIZ_QUESTIONS[index];
  const meta = QUIZ_STATION_META[index] ?? QUIZ_STATION_META[0];
  const ans = answers[q.id];
  const selectedOption = ans && !ans.skipped ? q.options.find((o) => o.id === ans.optionId) ?? null : null;
  const reply = !ans ? null : ans.skipped ? q.skipReply : selectedOption?.reply ?? null;
  const locked = !!ans;
  const skipped = !!ans?.skipped;

  const result = useMemo<QuizResult | null>(() => {
    const ordered: QuizAnswer[] = QUIZ_QUESTIONS.map(
      (qq) => answers[qq.id] ?? { questionId: qq.id, optionId: null, skipped: true }
    );
    return buildQuizResult(ordered);
  }, [answers]);

  const stamps = useMemo<StampView[]>(
    () =>
      QUIZ_QUESTIONS.map((qq, i) => {
        const a = answers[qq.id];
        const opt = a && !a.skipped ? qq.options.find((o) => o.id === a.optionId) ?? null : null;
        return {
          questionId: qq.id,
          state: opt ? 'chosen' : a ? 'skipped' : 'empty',
          label: opt?.stamp ?? '',
          meta: QUIZ_STATION_META[i] ?? QUIZ_STATION_META[0],
        };
      }),
    [answers]
  );
  const collectedCount = stamps.filter((s) => s.state === 'chosen').length;
  const stampedCount = stamps.filter((s) => s.state !== 'empty').length;
  const blankCount = stamps.filter((s) => s.state === 'skipped').length;
  const persona = result ? QUIZ_PERSONAS[result.personaId] : QUIZ_PERSONAS.wanderer;

  useEffect(() => {
    stageRef.current?.scrollTo({ top: 0 });
  }, [index, phase]);

  useEffect(() => {
    if (!freshId) return;
    const timer = window.setTimeout(() => setFreshId(null), 760);
    return () => window.clearTimeout(timer);
  }, [freshId]);

  // 无障碍：打开时记住触发元素，关闭后把焦点还回去
  useEffect(() => {
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      const prev = restoreFocusRef.current;
      if (prev && prev.isConnected) prev.focus({ preventScroll: true });
    };
  }, []);

  // 每一题 / 每个阶段切换后，把焦点落到当前主要操作上
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const root = dialogRef.current;
      if (!root) return;
      const selector =
        phase === 'questions'
          ? '.quiz-q .quiz-option'
          : phase === 'reveal'
            ? '.quiz-reveal-btn'
            : '.quiz-result-actions .btn-primary';
      const target = root.querySelector<HTMLElement>(selector);
      (target ?? root).focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [index, phase]);

  // Tab / Shift+Tab 焦点陷阱：键盘焦点始终留在问卷弹层内
  const handleDialogKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const root = dialogRef.current;
    if (!root) return;
    const focusables = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (el) => el.getAttribute('aria-hidden') !== 'true' && (el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0)
    );
    if (!focusables.length) {
      e.preventDefault();
      root.focus({ preventScroll: true });
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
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

  const choose = (opt: QuizOption) => {
    setAnswers((prev) => ({
      ...prev,
      [q.id]: { questionId: q.id, optionId: opt.id, skipped: false },
    }));
    setFreshId(q.id);
  };

  const skipCurrent = () => {
    setAnswers((prev) => ({
      ...prev,
      [q.id]: { questionId: q.id, optionId: null, skipped: true },
    }));
    setFreshId(q.id);
  };

  const goPrev = () => {
    if (index > 0) setIndex((i) => i - 1);
  };

  const goNext = () => {
    if (!locked) return;
    if (index < TOTAL - 1) {
      setIndex((i) => i + 1);
    } else {
      setPhase('reveal');
    }
  };

  const finishToReport = () => {
    if (result) onViewReport(result);
  };
  const finishToTree = () => {
    if (result) onEnterTree(result);
  };
  const topAction =
    phase === 'reveal' || phase === 'final'
      ? { label: '进入圣诞树', run: finishToTree }
      : mode === 'first'
        ? { label: '先跳过问卷，直接进树', run: onSkipAll }
        : { label: '返回圣诞树', run: onSkipAll };

  return (
    <div
      ref={dialogRef}
      className={`quiz-mask quiz-${phase}${entering ? ' is-entering' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="TRAE 社区 2026 年度观展展签收集"
      tabIndex={-1}
      onKeyDown={handleDialogKeyDown}
    >
      <div className="quiz-backdrop" aria-hidden="true">
        <i className="quiz-orb quiz-orb-a" />
        <i className="quiz-orb quiz-orb-b" />
        <i className="quiz-arch" />
      </div>

      <header className="quiz-top">
        <div className="quiz-brand">
          <span className="quiz-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l5 6.4h-3l4.4 5.6h-3.2L20 20H4l4.8-5H5.6L10 9.4H7L12 3z" />
              <path d="M12 20v1.6" />
            </svg>
          </span>
          <div className="quiz-brand-text">
            <b>TRAE 社区圣诞树</b>
            <span>2026 年度观展展签 · FIVE STAMP TRAIL</span>
          </div>
        </div>
        <div className="quiz-top-right">
          {phase === 'questions' ? (
            <span className="quiz-counter" aria-label={`已收集 ${stampedCount} 枚展签，共 5 枚`}>
              <b>{String(stampedCount).padStart(2, '0')}</b>
              <em>/ {String(TOTAL).padStart(2, '0')} 枚</em>
            </span>
          ) : (
            <span className="quiz-counter quiz-counter-done">
              <b>5</b>
              <em>/ 5 枚已收齐</em>
            </span>
          )}
          <button type="button" className="quiz-exit" onClick={topAction.run}>
            {topAction.label}
          </button>
        </div>
      </header>

      <main className="quiz-stage" ref={stageRef}>
        <div className="quiz-stage-inner">
          {phase === 'questions' && (
            <section className="stamp-rail" aria-label="我的五站展签册">
              <div className="stamp-rail-head">
                <span className="stamp-rail-title">
                  <StationGlyph kind="echo" size={15} />
                  我的展签册
                </span>
                <span className="stamp-rail-progress">
                  <b>{collectedCount}</b> / {TOTAL} 枚有效展签
                </span>
              </div>
              <ol className="stamp-row">
                {stamps.map((s, i) => (
                  <li key={s.questionId} className={i === index ? 'stamp-cell current' : i < index ? 'stamp-cell past' : 'stamp-cell'}>
                    <StampTicket stamp={s} index={i} current={i === index} fresh={freshId === s.questionId} />
                  </li>
                ))}
              </ol>
            </section>
          )}

          {phase === 'questions' && (
            <div
              className={`quiz-panel station-${index}`}
              key={q.id}
              style={{
                ['--stamp-color' as string]: meta.color,
                ['--stamp-soft' as string]: meta.soft,
              }}
            >
              <aside className="quiz-host" aria-label="讲解员 TRAE宝">
                <div className="quiz-host-frame">
                  <span className="quiz-host-tag">
                    <i aria-hidden="true" />
                    讲解员 · TRAE宝
                  </span>
                  <HostPortrait pose={q.host} name={q.station} />
                  <span className="quiz-host-floor" aria-hidden="true" />
                </div>
                <div className="quiz-bubble" aria-live="polite">
                  <span className="quiz-bubble-who">TRAE宝</span>
                  <h2 className="quiz-bubble-prompt">{q.prompt}</h2>
                  {reply && (
                    <p className="quiz-bubble-reply">
                      <i aria-hidden="true">“</i>
                      {reply}
                    </p>
                  )}
                </div>
              </aside>

              <section className="quiz-q" aria-label={`第 ${index + 1} 站，共 ${TOTAL} 站`}>
                <div className="quiz-q-head">
                  <p className="quiz-station">
                    <i aria-hidden="true" />
                    {q.station}
                  </p>
                  <span className="quiz-q-badge">{meta.caption} · 可跳过</span>
                </div>
                <h2 className="sr-only">{q.prompt}</h2>
                {q.hint && <p className="quiz-hint">{q.hint}</p>}

                <div className="quiz-exhibit-placard" aria-hidden="true">
                  <span className="quiz-exhibit-no">STAMP {String(index + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}</span>
                  <span className="quiz-exhibit-glyph">
                    <StationGlyph kind={meta.key} size={28} />
                  </span>
                  <span className="quiz-exhibit-copy">
                    <b>{meta.caption}</b>
                    <em>从下面挑一件展品，把它的展签盖进你的册子</em>
                  </span>
                </div>

                <div className="quiz-options" role="radiogroup" aria-label={q.prompt}>
                  {q.options.map((opt, i) => {
                    const active = !skipped && ans?.optionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={active ? 'quiz-option active' : 'quiz-option'}
                        onClick={() => choose(opt)}
                      >
                        <span className="quiz-option-art" aria-hidden="true">
                          <StationGlyph kind={meta.key} size={22} />
                          <span className="quiz-option-key">{optionLetter(i)}</span>
                        </span>
                        <span className="quiz-option-text">
                          <b>{opt.label}</b>
                          {opt.detail && <em>{opt.detail}</em>}
                          <span className="quiz-option-stamptag">{active ? '已盖展签' : '展签'} · {opt.stamp}</span>
                        </span>
                        <span className="quiz-option-mark" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </svg>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="quiz-q-foot">
                  {skipped ? (
                    <span className="quiz-skipped-note">这一站留了一张空白展签 · 集齐五枚仍可合成观展身份</span>
                  ) : (
                    <span className="quiz-q-tip">
                      {selectedOption
                        ? `「${selectedOption.stamp}」已盖进册子，可以继续下一站`
                        : '选一件最像你的展品，或留一张空白展签'}
                    </span>
                  )}
                  <span className="quiz-privacy">仅保存在本机浏览器</span>
                </div>
              </section>
            </div>
          )}

          {phase === 'reveal' && (
            <div className="quiz-result-card quiz-reveal-card" role="region" aria-label="观展身份待揭晓">
              <div className="quiz-result-host">
                <HostPortrait pose="cheer" name="观展身份揭晓" />
              </div>
              <div className="quiz-result-main">
                <p className="quiz-result-kicker">{stampedCount === TOTAL ? '五站展签已收齐 · TRAE宝 正在翻面' : 'TRAE宝 正在翻开你的 2026 展签册'}</p>
                <p className="quiz-result-en">2026 VISITOR STAMP BOOK</p>
                <h2 className="quiz-result-mask" aria-label="观展身份尚未揭晓">
                  ？？？
                </h2>
                <p className="quiz-result-tagline">五枚展签已经拼在一起，只差最后一下翻面。</p>
                <div className="final-stamp-wall" aria-label="五站展签一览">
                  {stamps.map((s, i) => (
                    <StampTicket key={s.questionId} stamp={s} index={i} large />
                  ))}
                </div>
                <div className="quiz-reveal-stats">
                  <span>
                    <b>{collectedCount}</b> / {TOTAL} 枚有效展签
                  </span>
                  <span>
                    <b>{blankCount}</b> 张空白展签
                  </span>
                  <span>专属年报 · 已就绪</span>
                </div>
                <button type="button" className="btn btn-primary quiz-reveal-btn" onClick={() => setPhase('final')}>
                  揭晓我的观展身份
                </button>
                <p className="quiz-result-note">每站都可以跳过；愿意盖下的展签，会被认真写进你的专属年报。</p>
              </div>
            </div>
          )}

          {phase === 'final' && result && (
            <div className="quiz-result-card quiz-final-card" role="region" aria-label="我的 2026 观展身份">
              <div className="quiz-result-host">
                <HostPortrait pose="cheer" name={persona.title} />
              </div>
              <div className="quiz-result-main">
                <p className="quiz-result-kicker">五枚展签合成 · 2026 年度观展身份</p>
                <p className="quiz-result-en">{persona.english}</p>
                <h2 className="quiz-result-title">{persona.title}</h2>
                <p className="quiz-result-tagline">「{persona.tagline}」</p>
                <blockquote className="quiz-verdict">
                  {result.skippedAll ? persona.quietVerdict : persona.verdict}
                </blockquote>

                <div className="final-stamp-wall final-stamp-wall-lg" aria-label="我的五站展签">
                  {stamps.map((s, i) => (
                    <StampTicket key={s.questionId} stamp={s} index={i} large />
                  ))}
                </div>

                <details className="quiz-recap">
                  <summary>
                    <span>看看我的 {TOTAL} 枚展签</span>
                    <em>
                      {result.answeredCount} 枚有效 · {TOTAL - result.answeredCount} 枚空白
                    </em>
                  </summary>
                  <ol>
                    {QUIZ_QUESTIONS.map((qq, i) => {
                      const a = result.answers.find((x) => x.questionId === qq.id);
                      const o = a && !a.skipped ? qq.options.find((x) => x.id === a.optionId) : null;
                      return (
                        <li key={qq.id}>
                          <span>{QUIZ_STATION_META[i]?.short ?? qq.station.split(' · ')[0]}</span>
                          <b className={o ? '' : 'skipped'}>{o ? `${o.stamp} · ${o.label}` : '空白展签'}</b>
                        </li>
                      );
                    })}
                  </ol>
                </details>

                <div className="quiz-unlock-strip">
                  <span className="quiz-unlock-badge">
                    <i aria-hidden="true" />
                    专属年报已解锁
                  </span>
                  <span>
                    五枚展签已合成年度关键词「{persona.keyword}」与 2027 寄语，并写进「我的年报」，不用再填一遍。
                  </span>
                </div>

                <div className="quiz-result-actions">
                  <button type="button" className="btn btn-primary" onClick={finishToReport}>
                    查看我的专属年报
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={finishToTree}>
                    进入圣诞树
                  </button>
                </div>
                <p className="quiz-result-note">
                  本问卷与展签册只保存在你的浏览器里，不会上传服务器。之后可以随时从右侧「问卷」重新走一遍。
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {phase === 'questions' && (
        <footer className="quiz-foot">
          <div className="quiz-progress" aria-hidden="true">
            {QUIZ_QUESTIONS.map((qq, i) => {
              const done = !!answers[qq.id];
              return (
                <i
                  key={qq.id}
                  className={i === index ? 'quiz-seg active' : done ? 'quiz-seg done' : 'quiz-seg'}
                />
              );
            })}
          </div>
          <div className="quiz-foot-row">
            <div className="quiz-foot-nav">
              <button type="button" className="btn btn-ghost btn-sm" onClick={goPrev} disabled={index === 0}>
                上一站
              </button>
              <button
                type="button"
                className={skipped ? 'quiz-skip-btn is-skipped' : 'quiz-skip-btn'}
                onClick={skipCurrent}
                disabled={skipped}
              >
                {skipped ? '已留空白展签' : '留空白展签'}
              </button>
            </div>
            <button
              type="button"
              className="btn btn-primary quiz-next-btn"
              onClick={goNext}
              disabled={!locked}
            >
              {index === TOTAL - 1 ? '集齐 5 枚，合成观展身份' : '收好展签，下一站'}
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}