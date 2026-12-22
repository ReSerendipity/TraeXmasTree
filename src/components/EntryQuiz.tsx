import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  HOST_IMAGES,
  QUIZ_QUESTIONS,
  QUIZ_PERSONAS,
  buildQuizResult,
  optionLetter,
  type QuizAnswer,
  type QuizHostPose,
  type QuizOption,
  type QuizResult,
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

export default function EntryQuiz({ mode, entering = false, onEnterTree, onViewReport, onSkipAll }: Props) {
  const [phase, setPhase] = useState<Phase>('questions');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({});
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const q = QUIZ_QUESTIONS[index];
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

  const persona = result ? QUIZ_PERSONAS[result.personaId] : QUIZ_PERSONAS.wanderer;

  useEffect(() => {
    stageRef.current?.scrollTo({ top: 0 });
  }, [index, phase]);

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
  };

  const skipCurrent = () => {
    setAnswers((prev) => ({
      ...prev,
      [q.id]: { questionId: q.id, optionId: null, skipped: true },
    }));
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
    phase === 'reveal'
      ? { label: '进入圣诞树', run: finishToTree }
      : phase === 'final'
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
      aria-label="TRAE 社区 2026 年度观展登记问卷"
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
            <span>2026 年度观展登记 · ENTRY QUIZ</span>
          </div>
        </div>
        <div className="quiz-top-right">
          {phase === 'questions' && (
            <span className="quiz-counter">
              <b>{String(index + 1).padStart(2, '0')}</b>
              <em>/ {String(TOTAL).padStart(2, '0')}</em>
            </span>
          )}
          {phase !== 'questions' && (
            <span className="quiz-counter quiz-counter-done">
              <b>5</b>
              <em>/ 5 已参观</em>
            </span>
          )}
          <button type="button" className="quiz-exit" onClick={topAction.run}>
            {topAction.label}
          </button>
        </div>
      </header>

      <main className="quiz-stage" ref={stageRef}>
        {phase === 'questions' && (
          <div className="quiz-panel" key={q.id}>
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

            <section className="quiz-q" aria-label={`第 ${index + 1} 题，共 ${TOTAL} 题`}>
              <div className="quiz-q-head">
                <p className="quiz-station">
                  <i aria-hidden="true" />
                  {q.station}
                </p>
                <span className="quiz-q-badge">可跳过</span>
              </div>
              <h2 className="sr-only">{q.prompt}</h2>
              {q.hint && <p className="quiz-hint">{q.hint}</p>}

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
                      <span className="quiz-option-key" aria-hidden="true">
                        {optionLetter(i)}
                      </span>
                      <span className="quiz-option-text">
                        <b>{opt.label}</b>
                        {opt.detail && <em>{opt.detail}</em>}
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
                  <span className="quiz-skipped-note">这一题已跳过 · TRAE宝 会把它记成一张空白展签</span>
                ) : (
                  <span className="quiz-q-tip">{locked ? '选择已记下，可以继续下一站' : '选一件最像你的展品，或者跳过这题'}</span>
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
              <p className="quiz-result-kicker">TRAE宝 正在翻开你的 2026 展签</p>
              <p className="quiz-result-en">2026 VISITOR IDENTITY</p>
              <h2 className="quiz-result-mask" aria-label="观展身份尚未揭晓">
                ？？？
              </h2>
              <p className="quiz-result-tagline">观展身份已经写好，只差最后一下翻面。</p>
              <div className="quiz-reveal-stats">
                <span>
                  <b>{result?.answeredCount ?? 0}</b> / {TOTAL} 题认真回答
                </span>
                <span>
                  <b>{TOTAL - (result?.answeredCount ?? 0)}</b> 题跳过
                </span>
                <span>专属年报 · 已就绪</span>
              </div>
              <button type="button" className="btn btn-primary quiz-reveal-btn" onClick={() => setPhase('final')}>
                揭晓我的观展身份
              </button>
              <p className="quiz-result-note">每道题都可以跳过；愿意回答的部分，会被认真写进你的专属年报。</p>
            </div>
          </div>
        )}

        {phase === 'final' && result && (
          <div className="quiz-result-card quiz-final-card" role="region" aria-label="我的 2026 观展身份">
            <div className="quiz-result-host">
              <HostPortrait pose="cheer" name={persona.title} />
            </div>
            <div className="quiz-result-main">
              <p className="quiz-result-kicker">2026 年度观展身份 · TRAE宝 的判词</p>
              <p className="quiz-result-en">{persona.english}</p>
              <h2 className="quiz-result-title">{persona.title}</h2>
              <p className="quiz-result-tagline">「{persona.tagline}」</p>
              <blockquote className="quiz-verdict">
                {result.skippedAll ? persona.quietVerdict : persona.verdict}
              </blockquote>

              <details className="quiz-recap">
                <summary>
                  <span>看看我的 {TOTAL} 个回答</span>
                  <em>
                    {result.answeredCount} 答 · {TOTAL - result.answeredCount} 跳过
                  </em>
                </summary>
                <ol>
                  {QUIZ_QUESTIONS.map((qq) => {
                    const a = result.answers.find((x) => x.questionId === qq.id);
                    const o = a && !a.skipped ? qq.options.find((x) => x.id === a.optionId) : null;
                    return (
                      <li key={qq.id}>
                        <span>{qq.station.split(' · ')[0]}</span>
                        <b className={o ? '' : 'skipped'}>{o ? o.label : '跳过'}</b>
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
                <span>年度关键词「{persona.keyword}」与 2027 寄语，已为你预填进「我的年报」。</span>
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
                本问卷只保存在你的浏览器里，不会上传服务器。之后可以随时从右侧「问卷」重新走一遍。
              </p>
            </div>
          </div>
        )}
      </main>

      {phase === 'questions' && (
        <footer className="quiz-foot">
          <div className="quiz-progress" aria-hidden="true">
            {QUIZ_QUESTIONS.map((qq, i) => {
              const done = i < index || !!answers[qq.id];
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
                上一题
              </button>
              <button
                type="button"
                className={skipped ? 'quiz-skip-btn is-skipped' : 'quiz-skip-btn'}
                onClick={skipCurrent}
                disabled={skipped}
              >
                {skipped ? '已跳过这题' : '跳过这题'}
              </button>
            </div>
            <button
              type="button"
              className="btn btn-primary quiz-next-btn"
              onClick={goNext}
              disabled={!locked}
            >
              {index === TOTAL - 1 ? '揭晓我的观展身份' : '下一站'}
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