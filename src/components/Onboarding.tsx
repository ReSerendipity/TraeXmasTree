import { useState } from 'react';
import { computeScale, fmt } from '../lib/format';
import type { Overview } from '../types';

interface Props {
  overview: Overview;
  worksCount: number;
  onDismiss: () => void;
  onStory: () => void;
  onReport: () => void;
}

const STEP_KICKERS = ['01 · 这棵树是什么', '02 · 你可以做什么', '03 · 想从哪儿开始'];

export default function Onboarding({ overview, worksCount, onDismiss, onStory, onReport }: Props) {
  const [step, setStep] = useState(0);
  const s = overview.stats;
  const sc = computeScale(s);

  return (
    <aside className="onboard glass" role="region" aria-label="新朋友玩法引导">
      <div className="onboard-head">
        <span className="onboard-kicker">
          <i aria-hidden="true" />
          新朋友请进 · 30 秒逛完
        </span>
        <button
          type="button"
          className="icon-btn onboard-close"
          onClick={onDismiss}
          aria-label="关闭玩法引导"
          title="关闭引导"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <p className="onboard-step-kicker">{STEP_KICKERS[step]}</p>

      {step === 0 && (
        <div className="onboard-pane" key="onboard-0">
          <h3 className="onboard-title">这不是一张图表，是 TRAE 社区的 2026 圣诞树</h3>
          <p className="onboard-text">
            每一位真实伙伴、每一个主题帖、每一次点赞，都被换算成了这棵树上的光：
          </p>
          <div className="onboard-stats">
            <div>
              <b>{fmt(sc.needles)}</b>
              <span>片针叶 = {fmt(s.users)} 位伙伴</span>
            </div>
            <div>
              <b>{fmt(sc.balls)}</b>
              <span>件圣诞挂饰 = {fmt(s.topics)} 个主题帖</span>
            </div>
            <div>
              <b>{fmt(sc.lights)}</b>
              <span>盏暖灯 = {fmt(s.likes)} 次点赞</span>
            </div>
          </div>
          {worksCount > 0 && (
            <p className="onboard-text">
              树上还挂着 <b>{worksCount}</b> 颗红 / 黄作品苹果，都是 <span className="tag-chip">#圣诞VibeCoding</span> 的真实投稿。
            </p>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="onboard-pane" key="onboard-1">
          <h3 className="onboard-title">不用登录，留三样带得走的东西</h3>
          <ul className="onboard-list">
            <li>
              <b>挂上我的名字</b>
              <span>查公开资料，选一枚挂饰外框（星环 / 雪花 / 铃铛 / 蝴蝶结），把头像球和祝福挂上树，还能生成分享卡。</span>
            </li>
            <li>
              <b>为 TA 点一颗星</b>
              <span>最多点亮 6 颗不同颜色的星愿星，每颗都能单独查看、取下、生成送星卡 PNG。</span>
            </li>
            <li>
              <b>年度报告</b>
              <span>把加入天数、阅读时光、徽章积分汇成一页年报，支持极光蓝 / 暖金两套长图配色与晒年报文案。</span>
            </li>
          </ul>
          <p className="onboard-text onboard-dim">所有挂饰、星愿、外框和生成记录都只保存在你的浏览器里，不上传服务器。</p>
        </div>
      )}

      {step === 2 && (
        <div className="onboard-pane" key="onboard-2">
          <h3 className="onboard-title">想从哪儿开始？</h3>
          <p className="onboard-text">三个入口随时都能在底部 Dock 或顶栏找到；之后点右侧「?」可以重看这份引导。</p>
          <div className="onboard-actions">
            <button type="button" className="btn btn-primary onboard-go" onClick={onDismiss}>
              开始探索
            </button>
            <button type="button" className="btn btn-ghost onboard-go" onClick={onStory}>
              直接听故事
            </button>
            <button type="button" className="btn btn-ghost onboard-go" onClick={onReport}>
              生成我的年报
            </button>
          </div>
        </div>
      )}

      <div className="onboard-foot">
        <div className="onboard-dots" role="tablist" aria-label="引导步骤">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={step === i}
              aria-label={`第 ${i + 1} 步`}
              className={step === i ? 'onboard-dot active' : 'onboard-dot'}
              onClick={() => setStep(i)}
            />
          ))}
        </div>
        <div className="onboard-nav">
          {step > 0 && (
            <button type="button" className="btn btn-ghost btn-xs" onClick={() => setStep((v) => v - 1)}>
              上一步
            </button>
          )}
          {step < 2 && (
            <button type="button" className="btn btn-primary btn-xs" onClick={() => setStep((v) => v + 1)}>
              下一步
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}