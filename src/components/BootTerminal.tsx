import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Overview } from '../types';
import type { ScaleCounts } from '../lib/format';
import { fmt } from '../lib/format';
import { GUEST_NAME, MAX_NAME_LEN, guestNameOf } from '../lib/cobuild';
import { CodeSantaHat, CodeTree, PosterTraeLogo } from './PosterCodeArt';

interface Props {
  ready: boolean;
  stats: Overview['stats'] | null;
  scale: ScaleCounts | null;
  /** V15：社区 #圣诞VibeCoding 发帖数（真实公开数据） */
  postsCount: number;
  initialName: string;
  leaving: boolean;
  onStart: (name: string) => void;
}

/** 复刻官方海报里的 tree.js 三行代码；逐字敲出作为加载动画 */
const CODE_LINES = ['const tree = new PixelTree();', 'tree.decorate();', 'tree.lights.on();'];

interface BootLine {
  tone: 'ok' | 'out';
  text: string;
}

export default function BootTerminal({ ready, stats, scale, postsCount, initialName, leaving, onStart }: Props) {
  const [lineIdx, setLineIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [name, setName] = useState(initialName);
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const touchedRef = useRef(false);
  touchedRef.current = touched || submitted;
  const codeDone = lineIdx >= CODE_LINES.length;

  // 逐字敲 tree.js：01 → 02 → 03
  useEffect(() => {
    if (leaving || codeDone) return;
    const current = CODE_LINES[lineIdx];
    const t = window.setTimeout(
      () => {
        if (charCount < current.length) {
          setCharCount((n) => n + 1);
        } else {
          setLineIdx((n) => n + 1);
          setCharCount(0);
        }
      },
      charCount === 0 ? 190 : 23
    );
    return () => window.clearTimeout(t);
  }, [lineIdx, charCount, codeDone, leaving]);

  useEffect(() => {
    if (!touched && initialName) setName(initialName);
  }, [initialName, touched]);

  const logLines = useMemo<BootLine[]>(() => {
    if (!ready || !stats) return [];
    const out: BootLine[] = [
      {
        tone: 'ok',
        text: `[ok]  forum.trae.cn · ${fmt(stats.users)} 位伙伴 / ${fmt(stats.topics)} 个主题帖 / ${fmt(stats.likes)} 次点赞`,
      },
      {
        tone: 'ok',
        text: `[ok]  #圣诞VibeCoding · ${fmt(postsCount)} 篇社区发帖已挂成树上的苹果`,
      },
    ];
    if (scale) {
      out.push({
        tone: 'out',
        text: `[out] 空地已清空 · 准备 ${fmt(scale.needles)} 片针叶 / ${fmt(scale.lights)} 盏灯 / ${fmt(scale.balls)} 件挂饰`,
      });
    }
    return out;
  }, [ready, stats, scale, postsCount]);

  // 代码敲完后，逐行吐出真实社区数据
  useEffect(() => {
    if (!codeDone || !ready) return;
    if (revealed >= logLines.length) return;
    const t = window.setTimeout(() => setRevealed((n) => Math.min(logLines.length, n + 1)), revealed === 0 ? 130 : 190);
    return () => window.clearTimeout(t);
  }, [codeDone, ready, revealed, logLines.length]);

  const logsShown = ready && revealed >= logLines.length && logLines.length > 0;
  const canStart = ready && codeDone && logsShown && !leaving && !submitted;
  const lightsOn = (codeDone && logsShown) || submitted;

  useEffect(() => {
    if (!canStart) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(t);
  }, [canStart]);

  const submit = useCallback(
    (ev?: FormEvent) => {
      ev?.preventDefault();
      if (!canStart) return;
      setSubmitted(true);
      onStart(guestNameOf(name));
    },
    [canStart, name, onStart]
  );

  return (
    <section
      className={`boot-terminal poster-boot${leaving ? ' is-leaving' : ''}${submitted ? ' is-submitted' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="TRAE 社区圣诞树 · 圣诞限定 Vibe Coding 启动"
    >
      <div className="boot-dots-bg" aria-hidden="true" />
      <div className="boot-poster">
        <header className="boot-poster-top">
          <PosterTraeLogo />
          <span className="boot-official">TRAE 官方社区</span>
        </header>

        <div className="boot-poster-main">
          <div className="boot-poster-left">
            <div className="boot-headline">
              <p className="boot-kicker">圣诞限定</p>
              <h1 className="boot-title">
                <span>Vibe</span> <span className="boot-title-coding">Coding</span>
                <CodeSantaHat className="boot-santa" />
              </h1>
            </div>

            <div className="boot-hr" aria-hidden="true" />

            {/* 复刻官方海报代码编辑器；逐字敲完后第 03 行保持点亮 */}
            <div className={`boot-code${lightsOn ? ' is-lit' : ''}`} aria-hidden="true">
              <div className="boot-code-file">
                <span className="boot-code-glyph">&lt;/&gt;</span>
                <span>tree.js</span>
              </div>
              <div className="boot-code-lines">
                {CODE_LINES.map((line, i) => {
                  const done = i < lineIdx;
                  const active = i === lineIdx && !codeDone;
                  const text = done ? line : active ? line.slice(0, charCount) : '';
                  return (
                    <div key={i} className={`boot-code-row${i === 2 ? ' is-last' : ''}${i === 2 && lightsOn ? ' is-on' : ''}`}>
                      <span className="boot-code-no">{String(i + 1).padStart(2, '0')}</span>
                      <span className="boot-code-text">
                        {text}
                        {i === 2 && codeDone && <i className="boot-caret" aria-hidden="true" />}
                      </span>
                      {i === 2 && (
                        <span className="boot-code-progress" aria-hidden="true">
                          <i style={{ width: lightsOn ? '100%' : `${Math.min(100, (charCount / CODE_LINES[2].length) * 100)}%` }} />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="boot-log" aria-live="polite">
              {codeDone && !ready && (
                <p className="boot-line boot-line-wait boot-line-live">
                  <i className="boot-spinner" aria-hidden="true" />
                  正在连接 forum.trae.cn，读取 2026 社区公开数据…
                </p>
              )}
              {codeDone &&
                ready &&
                logLines.slice(0, revealed).map((line, i) => (
                  <p key={`${line.tone}-${i}`} className={`boot-line boot-line-${line.tone}`}>
                    {line.text}
                  </p>
                ))}
            </div>

            <form className="boot-prompt" onSubmit={submit}>
              {!submitted ? (
                <>
                  <label className="boot-prompt-label" htmlFor="boot-name">
                    <span className="boot-prompt-arrow" aria-hidden="true">
                      ›
                    </span>
                    输入你的社区名称，按 Enter 开始共建
                    <em>
                      社区发帖变成树上的苹果
                      <i aria-hidden="true">·</i>
                      页面点亮会飘过弹幕
                    </em>
                  </label>
                  <div className={`boot-input-row${canStart ? ' is-ready' : ''}`}>
                    <span className="boot-input-prefix" aria-hidden="true">
                      co-builder@trae:
                    </span>
                    <input
                      ref={inputRef}
                      id="boot-name"
                      className="boot-input"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setTouched(true);
                        setName(e.target.value);
                      }}
                      maxLength={MAX_NAME_LEN}
                      placeholder={GUEST_NAME}
                      autoComplete="off"
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      disabled={!canStart}
                      enterKeyHint="go"
                      aria-label="输入你的社区名称，回车开始共建"
                    />
                    <button type="submit" className="boot-enter" disabled={!canStart}>
                      {canStart ? '回车开始' : ready ? '准备空地中…' : '读取社区数据中…'}
                      <kbd aria-hidden="true">↵</kbd>
                    </button>
                  </div>
                </>
              ) : (
                <div className="boot-submitted" role="status">
                  <p>
                    <span className="boot-prompt-arrow" aria-hidden="true">
                      ›
                    </span>
                    <b>共建者「{guestNameOf(name)}」已入列</b>
                  </p>
                  <p className="boot-submitted-sub">正在用代码一行行绘制圣诞树，随后进入入馆问卷…</p>
                  <div className="boot-progress" aria-hidden="true">
                    <i />
                  </div>
                </div>
              )}

              <div className="boot-foot">
                <span>
                  <b>{stats ? fmt(stats.users) : '··'}</b> 位社区伙伴
                </span>
                <span>
                  <b>{fmt(postsCount)}</b> 篇社区发帖
                </span>
                <span>
                  <b>{scale ? fmt(scale.needles) : '··'}</b> 片针叶待长出
                </span>
                <em className="boot-foot-hint">TRAE 社区 · 2026 圣诞限定 Vibe Coding</em>
              </div>
            </form>
          </div>

          <div className={`boot-poster-art${submitted ? ' is-armed' : ''}`}>
            <div className="code-tree-wrap">
              <svg className="boot-wire" viewBox="0 0 180 80" fill="none" aria-hidden="true">
                <path d="M0 18h96l22 22h62" stroke="rgba(244,244,240,0.42)" strokeWidth="1" strokeDasharray="1.5 5" strokeLinecap="round" />
                <circle cx="96" cy="18" r="2" fill="#f4f4f0" />
                <circle cx="118" cy="40" r="2" fill="#f4f4f0" />
                <circle cx="178" cy="40" r="2.2" fill="#f4f4f0" />
              </svg>
              <CodeTree lightsOn={lightsOn} drawing={submitted} pending={!submitted} />
              {!submitted && (
                <span className="code-tree-pending" aria-hidden="true">
                  <span className="code-tree-pending-cmd">
                    <b>$</b> tree.js --waiting
                    <i className="code-tree-pending-caret" />
                  </span>
                  <em>按下回车，用代码把圣诞树画出来</em>
                </span>
              )}
            </div>
            <div className="poster-mascot">
              <span className="poster-mascot-tag" aria-hidden="true">
                TRAE宝 已就位
              </span>
              <span className="poster-mascot-stage">
                <img
                  className="poster-mascot-img"
                  src="/trae-ba/host-cheer.png"
                  alt="TRAE宝"
                  draggable={false}
                />
              </span>
            </div>
          </div>
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {submitted
          ? `已记录共建者 ${guestNameOf(name)}，正在把圣诞树从 0 种出来`
          : canStart
            ? '社区数据已读取完成，请输入你的社区名称并回车开始'
            : '正在敲下 tree.js 并读取 TRAE 社区公开数据'}
      </span>
    </section>
  );
}