import { useState } from 'react';
import {
  HOST_IMAGES,
  QUIZ_QUESTIONS,
  quizPersonaFor,
  type QuizResult,
} from '../lib/quiz';

interface Props {
  quiz: QuizResult | null;
  onOpenQuiz: () => void;
}

/**
 * V13：「我的年报」里的 TRAE宝 入馆判词卡。
 * 已完成问卷 → 展示 2026 观展身份 + 判词 + 回答统计 + 重答入口；
 * 尚未完成（跳过整份问卷）→ 以「？？？」锁定态引导去答 5 道题解锁。
 */
export default function QuizVerdictCard({ quiz, onOpenQuiz }: Props) {
  const [imgFailed, setImgFailed] = useState(false);
  const persona = quizPersonaFor(quiz);

  if (!quiz || !persona) {
    return (
      <section className="year-quiz-card is-locked" aria-label="TRAE宝 的入馆判词（尚未解锁）">
        <div className="year-quiz-host is-locked">
          {!imgFailed ? (
            <img
              src={HOST_IMAGES.think}
              alt=""
              aria-hidden="true"
              draggable={false}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <span className="year-quiz-fallback" aria-hidden="true">TRAE宝</span>
          )}
          <span className="year-quiz-mask" aria-hidden="true">？？？</span>
        </div>
        <div className="year-quiz-copy">
          <p className="year-quiz-kicker">TRAE宝 的入馆判词 · 尚未解锁</p>
          <h4 className="year-quiz-title">你的 2026 观展身份，还在展柜里</h4>
          <p className="year-quiz-tagline">「走完五站，每站收一枚展签，也都可以留空白」</p>
          <p className="year-quiz-verdict">
            走完五站入馆展签，TRAE宝 会写下一句只属于你的年度判词，并把观展身份、年度关键词、年度颜色与 2027 寄语一起写进这份年报。
          </p>
          <div className="year-quiz-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenQuiz}>
              去集齐 5 枚展签，解锁专属年报
            </button>
            <span className="year-quiz-actions-note">只需一分钟 · 每题可跳过</span>
          </div>
        </div>
      </section>
    );
  }

  const skipped = QUIZ_QUESTIONS.length - quiz.answeredCount;

  return (
    <section className="year-quiz-card" aria-label="TRAE宝 的入馆判词">
      <div className="year-quiz-host">
        {!imgFailed ? (
          <img
            src={HOST_IMAGES.cheer}
            alt="讲解员 TRAE宝"
            draggable={false}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="year-quiz-fallback" aria-hidden="true">TRAE宝</span>
        )}
        <span className="year-quiz-badge">
          <i aria-hidden="true" />
          已解锁
        </span>
      </div>
      <div className="year-quiz-copy">
        <p className="year-quiz-kicker">TRAE宝 的入馆判词 · 2026 观展身份</p>
        <p className="year-quiz-en">{persona.english}</p>
        <h4 className="year-quiz-title">
          {persona.title}
          <em>「{persona.tagline}」</em>
        </h4>
        <p className="year-quiz-verdict">
          {quiz.skippedAll ? persona.quietVerdict : persona.verdict}
        </p>
        <div className="year-quiz-meta">
          <span>
            有效展签 <b>{quiz.answeredCount}</b> / {QUIZ_QUESTIONS.length}
          </span>
          <span>
            空白展签 <b>{skipped}</b>
          </span>
          <span>
            年度关键词 <b>「{persona.keyword}」</b>
          </span>
          <button type="button" className="year-quiz-redo" onClick={onOpenQuiz}>
            重答问卷
          </button>
        </div>
      </div>
    </section>
  );
}
