import { useEffect, useRef, useState } from 'react';
import type {
  GiftStarState,
  MeOrnament,
  OrnamentFrame,
  Overview,
  TaggedResult,
  UserProfile,
  UserSummary,
  YearJournal,
} from '../types';
import { computeScale, fmt, fmtTime } from '../lib/format';
import { buildCommunityYear, buildYearClock, oneDecimal } from '../lib/yearbook';
import type { MicroCardLine, YearReportTheme } from '../lib/shareCard';
import type { QuizResult } from '../lib/quiz';
import PersonalReport from './PersonalReport';

export type ReportTab = 'community' | 'me';
export type YearReportKind =
  | 'long'
  | 'summary'
  | 'act'
  | 'keyword1'
  | 'keyword45'
  | 'thanks'
  | 'compare';

/** V6：微卡片 / 感谢卡 / 双人对照额外携带的数据（由 PersonalReport 现场计算） */
export interface YearExportExtra {
  summary?: UserSummary | null;
  act?: {
    actNo: number;
    kicker?: string;
    title: string;
    subtitle?: string;
    lines: MicroCardLine[];
    quote?: string;
    quoteBy?: string;
    chips?: string[];
  };
  category?: string;
  colorLabel?: string;
  /** V8：盖章后的年度称号（写进年度长图 / 摘要海报） */
  yearTitle?: { label: string; tierLabel?: string };
  thanksRecipient?: UserProfile;
  compare?: {
    otherProfile: UserProfile;
    rows: Array<{ label: string; left: string; right: string }>;
  };
}

interface Props {
  overview: Overview;
  tagged: TaggedResult | null;
  initialTab: ReportTab;
  ornament: MeOrnament | null;
  ornamentLoaded: boolean;
  gifts: GiftStarState[];
  journal: YearJournal;
  /** V13：首次入馆问卷结果（解锁「我的年报」里的观展身份与判词） */
  quiz: QuizResult | null;
  /** 从只读 TA 足迹打开送星弹窗再回来时，自动恢复查看的昵称 */
  initialLookupName?: string | null;
  yearBusy: boolean;
  onClose: () => void;
  onOpenStory: () => void;
  onPickUser: (username: string) => void;
  onLookupChange?: (username: string | null) => void;
  onOpenHang: () => void;
  onOpenGiftModal: (username?: string) => void;
  onTabChange?: (tab: ReportTab) => void;
  onGenerateYearReport: (
    profile: UserProfile,
    blessing: string,
    theme: YearReportTheme,
    kind?: YearReportKind,
    extra?: YearExportExtra
  ) => void;
  onCopyYearText: (profile: UserProfile) => void;
  onCopyInviteUser: (username: string) => void;
  onJournalPatch: (patch: Partial<YearJournal>, eventLabel?: string) => void;
  onOpenQuiz: () => void;
  onUpdateOrnament: (patch: { blessing?: string; frame?: OrnamentFrame }) => void;
  onUpdateGift: (giftId: string, blessing: string) => void;
}

interface PulseRowData {
  label: string;
  desc: string;
  value: number;
  unit: string;
  color: string;
}

/** 「社区年报 / 我的年报」抽屉：把论坛公开统计翻译成看得懂、有触感的数字 */
export default function CommunityReport({
  overview,
  tagged,
  initialTab,
  ornament,
  ornamentLoaded,
  gifts,
  journal,
  quiz,
  initialLookupName,
  yearBusy,
  onClose,
  onOpenStory,
  onPickUser,
  onLookupChange,
  onOpenHang,
  onOpenGiftModal,
  onTabChange,
  onGenerateYearReport,
  onCopyYearText,
  onCopyInviteUser,
  onJournalPatch,
  onOpenQuiz,
  onUpdateOrnament,
  onUpdateGift,
}: Props) {
  const [tab, setTab] = useState<ReportTab>(initialTab);
  const communityTabRef = useRef<HTMLButtonElement>(null);
  const meTabRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const switchTab = (next: ReportTab) => {
    setTab(next);
    onTabChange?.(next);
  };

  const onTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const next: ReportTab =
      e.key === 'Home' ? 'community' : e.key === 'End' ? 'me' : tab === 'community' ? 'me' : 'community';
    switchTab(next);
    (next === 'community' ? communityTabRef : meTabRef).current?.focus();
  };

  const isCommunity = tab === 'community';
  const clock = buildYearClock(overview.fetchedAt);

  return (
    <div
      className={isCommunity ? 'report-mask mask-community' : 'report-mask mask-me'}
      role="dialog"
      aria-modal="true"
      aria-label="社区年报与我的年报"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className={isCommunity ? 'report glass report-community' : 'report glass report-me'}>
        <div className="panel-head report-head">
          <div>
            <p className="report-kicker">
              {isCommunity ? 'COMMUNITY PULSE · 2026' : 'MY YEARBOOK · 2026'}
            </p>
            <h2 className="report-title">{isCommunity ? '社区年报' : '我的年报'}</h2>
            <p className="panel-sub">
              {isCommunity
                ? `${clock.year} 年已走过 ${clock.yearPercent}% · ${clock.xmasLabel} · 一棵由真实数字长成的树`
                : `五幕参与式年报 + TRAE宝 的入馆判词：你的痕迹、挂球、星愿、足迹与 2026 的定义`}
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="关闭年报" title="关闭">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="report-tabs" role="tablist" aria-label="年报切换">
          <button
            ref={communityTabRef}
            id="report-tab-community"
            role="tab"
            aria-selected={isCommunity}
            aria-controls="report-tabpanel"
            tabIndex={isCommunity ? 0 : -1}
            className={isCommunity ? 'report-tab active' : 'report-tab'}
            onClick={() => switchTab('community')}
            onKeyDown={onTabKeyDown}
          >
            <PulseIcon />
            社区年报
          </button>
          <button
            ref={meTabRef}
            id="report-tab-me"
            role="tab"
            aria-selected={!isCommunity}
            aria-controls="report-tabpanel"
            tabIndex={!isCommunity ? 0 : -1}
            className={!isCommunity ? 'report-tab active' : 'report-tab'}
            onClick={() => switchTab('me')}
            onKeyDown={onTabKeyDown}
          >
            <StarIcon />
            我的年报
          </button>
        </div>

        <div
          className="report-body"
          id="report-tabpanel"
          role="tabpanel"
          aria-labelledby={isCommunity ? 'report-tab-community' : 'report-tab-me'}
        >
          {isCommunity ? (
            <CommunityTab
              overview={overview}
              tagged={tagged}
              onOpenStory={onOpenStory}
              onPickUser={onPickUser}
              onOpenMe={() => switchTab('me')}
            />
          ) : (
            <PersonalReport
              overview={overview}
              ornament={ornament}
              ornamentLoaded={ornamentLoaded}
              gifts={gifts}
              journal={journal}
              quiz={quiz}
              initialLookupName={initialLookupName}
              yearBusy={yearBusy}
              onLookupChange={onLookupChange}
              onGenerateYearReport={onGenerateYearReport}
              onCopyYearText={onCopyYearText}
              onCopyInviteUser={onCopyInviteUser}
              onOpenHang={onOpenHang}
              onOpenGiftModal={onOpenGiftModal}
              onJournalPatch={onJournalPatch}
              onOpenQuiz={onOpenQuiz}
              onUpdateOrnament={onUpdateOrnament}
              onUpdateGift={onUpdateGift}
              postUrl={tagged?.categoryUrl ?? 'https://forum.trae.cn/c/10-category/10'}
            />
          )}
        </div>
      </aside>
    </div>
  );
}

/* ------------------------------- 社区年报 ------------------------------- */

function CommunityTab({
  overview,
  tagged,
  onOpenStory,
  onPickUser,
  onOpenMe,
}: {
  overview: Overview;
  tagged: TaggedResult | null;
  onOpenStory: () => void;
  onPickUser: (username: string) => void;
  onOpenMe: () => void;
}) {
  const s = overview.stats;
  const sc = computeScale(s);
  const clock = buildYearClock(overview.fetchedAt);
  const cy = buildCommunityYear(s, overview.fetchedAt);
  const worksCount = tagged?.topics.length ?? 0;

  const tiles = [
    { label: '社区伙伴', value: s.users, sub: `→ 树上 ${fmt(sc.needles)} 片针叶`, color: '#4ad489' },
    { label: '主题帖', value: s.topics, sub: `→ 树上 ${fmt(sc.balls)} 件圣诞挂饰`, color: '#ff7b7b' },
    { label: '帖子与回复', value: s.posts, sub: `→ 树上 ${fmt(sc.flakes)} 片雪花`, color: '#d7e8ff' },
    { label: '累计点赞', value: s.likes, sub: `→ 树上 ${fmt(sc.lights)} 盏暖灯`, color: '#ffc857' },
    { label: '近 30 天活跃', value: s.active30, sub: `→ 天空 ${fmt(sc.stars)} 颗亮星`, color: '#a9bdff' },
  ];

  const ratios = [
    { label: '每个主题帖平均', value: oneDecimal(cy.perTopicPosts), unit: '篇回复', sub: '讨论在认真继续' },
    { label: '每个主题帖平均', value: oneDecimal(cy.perTopicLikes), unit: '次点赞', sub: '认真被看见' },
    { label: '人均送出点赞', value: oneDecimal(cy.likesPerUser), unit: '次', sub: '总有人在为你鼓掌' },
  ];

  const todayRows: PulseRowData[] = [
    { label: '新伙伴', desc: '今天推门走进 TRAE 社区', value: s.usersToday, unit: '位', color: '#6fe3c8' },
    { label: '新帖子', desc: '今天被认真写下并发布', value: s.postsToday, unit: '篇', color: '#ffd27a' },
    { label: '新点赞', desc: '今天被送出，让某个人开心了一下', value: s.likesToday, unit: '次', color: '#ff8fb0' },
  ];
  const weekRows: PulseRowData[] = [
    { label: '新伙伴', desc: '过去 7 天加入', value: s.users7d, unit: '位', color: '#6fe3c8' },
    { label: '新帖子', desc: '过去 7 天发布', value: s.posts7d, unit: '篇', color: '#ffd27a' },
    { label: '新点赞', desc: '过去 7 天送出', value: s.likes7d, unit: '次', color: '#ff8fb0' },
  ];
  const todayQuiet = todayRows.every((r) => !r.value);
  const weekQuiet = weekRows.every((r) => !r.value);
  const activeUsers = overview.users.slice(0, 12);

  return (
    <>
      <section className="report-hero">
        <div className="hero-cell">
          <span className="hero-k">{clock.year} 年进度</span>
          <b className="hero-v">
            第 {fmt(clock.dayOfYear)} <em>/ {clock.daysInYear} 天</em>
          </b>
          <div className="hero-bar" aria-hidden="true">
            <i style={{ width: `${Math.max(2, clock.yearPercent)}%` }} />
          </div>
          <span className="hero-sub">这一年已走过 {clock.yearPercent}%</span>
        </div>
        <div className="hero-cell hero-xmas">
          <span className="hero-k">圣诞倒计时</span>
          {clock.daysToXmas > 0 ? (
            <b className="hero-v">
              {clock.daysToXmas} <em>天</em>
            </b>
          ) : (
            <b className="hero-v hero-word">{clock.daysToXmas === 0 ? '圣诞快乐' : '新年将至'}</b>
          )}
          <span className="hero-sub">
            {clock.daysToXmas > 0 ? '12 月 25 日 · 一起点亮这棵树' : clock.xmasLabel}
          </span>
        </div>
      </section>

      <section className="report-section">
        <h3 className="report-h">
          <i aria-hidden="true" />
          此刻的社区
        </h3>
        <div className="pulse-grid">
          {tiles.map((t) => (
            <div className="pulse-tile" key={t.label} style={{ ['--c' as string]: t.color }}>
              <span className="pulse-tile-label">{t.label}</span>
              <b>{fmt(t.value)}</b>
              <i className="pulse-tile-bar" aria-hidden="true" />
              <span className="pulse-tile-sub">{t.sub}</span>
            </div>
          ))}
        </div>
        <p className="report-cap">
          建站到今天共 {fmt(cy.siteDays)} 天（自 {cy.startLabel}）。近 30 天有 {fmt(s.active30)} 位伙伴回来过，占全体伙伴的{' '}
          {oneDecimal(cy.activeRate)}%。
        </p>
      </section>

      <section className="report-section">
        <h3 className="report-h">
          <i aria-hidden="true" />
          社区换算
        </h3>
        <div className="ratio-grid">
          {ratios.map((r) => (
            <div className="ratio-card" key={r.label + r.unit}>
              <span className="ratio-label">{r.label}</span>
              <b className="ratio-num">
                {r.value}
                <em>{r.unit}</em>
              </b>
              <i className="ratio-sub">{r.sub}</i>
            </div>
          ))}
        </div>
      </section>

      <section className="report-section">
        <h3 className="report-h">
          <i aria-hidden="true" />
          今日心跳
        </h3>
        <div className="pulse-rows">
          {todayRows.map((r) => (
            <PulseRow key={r.label} row={r} max={Math.max(1, ...todayRows.map((x) => x.value))} />
          ))}
        </div>
        {todayQuiet && <p className="report-quiet">今天社区很安静——也许大家都去写圣诞作品了。</p>}
      </section>

      <section className="report-section">
        <h3 className="report-h">
          <i aria-hidden="true" />
          过去 7 天
        </h3>
        <div className="pulse-rows">
          {weekRows.map((r) => (
            <PulseRow key={r.label} row={r} max={Math.max(1, ...weekRows.map((x) => x.value))} />
          ))}
        </div>
        <div className="pulse-avg">
          <span>7 日日均</span>
          <b>+{fmt(cy.weekAvgUsers)} 伙伴</b>
          <b>+{fmt(cy.weekAvgPosts)} 帖子</b>
          <b>+{fmt(cy.weekAvgLikes)} 赞</b>
        </div>
        {weekQuiet && <p className="report-quiet">这一周的数据还没被社区接口更新，稍后刷新看看。</p>}
      </section>

      <section className="report-section">
        <h3 className="report-h">
          <i aria-hidden="true" />
          这一年的节奏
        </h3>
        <div className="report-avg">
          <div>
            <b>{fmt(cy.avgUsers)}</b>
            <span>每天新伙伴</span>
          </div>
          <div>
            <b>{fmt(cy.avgPosts)}</b>
            <span>每天新帖子</span>
          </div>
          <div>
            <b>{fmt(cy.avgLikes)}</b>
            <span>每天新点赞</span>
          </div>
        </div>
        {cy.secPerPost != null && cy.secPerLike != null && (
          <div className="report-insight">
            <div>
              <b>约 {Math.max(1, Math.round(cy.secPerPost))} 秒</b>
              <span>就有一篇新帖子被写下</span>
            </div>
            <div>
              <b>约 {Math.max(1, Math.round(cy.secPerLike))} 秒</b>
              <span>就有一次新的点赞送出</span>
            </div>
          </div>
        )}
        <p className="report-text">
          按建站以来的 {fmt(cy.siteDays)} 天平均：每天有 {fmt(cy.avgUsers)} 位新伙伴到来，写下 {fmt(cy.avgPosts)} 篇帖子，送出{' '}
          {fmt(cy.avgLikes)} 次点赞。它们落在树上，就是此刻你看到的光。
        </p>
      </section>

      {activeUsers.length > 0 && (
        <section className="report-section">
          <h3 className="report-h">
            <i aria-hidden="true" />
            此刻活跃的伙伴
          </h3>
          <div className="active-wall">
            {activeUsers.map((u) => (
              <button
                key={u.username}
                type="button"
                className="active-person"
                onClick={() => onPickUser(u.username)}
                title={`为 ${u.name} 点一颗星`}
              >
                <span className="active-avatar">
                  <img src={u.avatar} alt={u.name} loading="lazy" draggable={false} />
                </span>
                <span className="active-name">{u.name}</span>
              </button>
            ))}
          </div>
          <p className="wall-hint">来自社区公开活跃用户列表 · 点任意头像，为 TA 点一颗星</p>
        </section>
      )}

      <section className="report-section report-cta">
        <div>
          <h3 className="report-h">
            <i aria-hidden="true" />
            2026 圣诞 VibeCoding
          </h3>
          <p className="report-text">
            {worksCount > 0
              ? `已经有 ${worksCount} 件作品挂上了这棵树，每一颗作品苹果都是一份认真做完的礼物。`
              : '活动才刚刚开始，第一颗作品苹果还在等它的主人。'}
          </p>
        </div>
        <div className="report-cta-actions">
          <button className="btn btn-primary btn-sm" onClick={onOpenStory}>
            <BookIcon />
            听这棵树讲故事
          </button>
          <button className="btn btn-ghost btn-sm" onClick={onOpenMe}>
            <StarIcon />
            看看我的年报
          </button>
        </div>
      </section>

      <p className="report-foot">
        数据截至 {fmtTime(overview.fetchedAt)} · 来自 forum.trae.cn 公开统计，随刷新实时更新
      </p>
    </>
  );
}

function PulseRow({ row, max }: { row: PulseRowData; max: number }) {
  const pct = row.value > 0 ? Math.max(4, Math.min(100, (row.value / max) * 100)) : 0;
  return (
    <div className="pulse-row" style={{ ['--c' as string]: row.color }}>
      <div className="pulse-row-head">
        <span className="pulse-row-label">
          {row.label}
          <i>{row.desc}</i>
        </span>
        <b>
          {fmt(row.value)} <em>{row.unit}</em>
        </b>
      </div>
      <div className="pulse-row-bar" aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* -------------------------------- 图标 -------------------------------- */

function PulseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12h4l2.5-7 5 14 2.5-7h4" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l2.6 5.8 6.4.6-4.8 4.2 1.4 6.2L12 16.6 6.4 19.8 7.8 13.6 3 9.4l6.4-.6L12 3z" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 004 21.5v-16zM4 19a2.5 2.5 0 012.5-2.5H20M8 7.5h8M8 11h5" />
    </svg>
  );
}