import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { createPortal } from 'react-dom';
import type {
  CohortDimStat,
  GiftStarState,
  MeOrnament,
  OrnamentFrame,
  Overview,
  UserProfile,
  UserSummary,
  UserSummaryCohort,
  YearJournal,
} from '../types';
import { fetchUserSummary, lookupUser } from '../lib/api';
import { fmt, fmtDate, fmtTime } from '../lib/format';
import { profilePersona } from '../lib/persona';
import { moodDef } from '../lib/gifts';
import { buildPersonalYear, buildYearClock, buildYearMoments, buildYearTitle, cohortStatForStatKey, fmtPercentile } from '../lib/yearbook';
import { ORNAMENT_FRAMES, frameDef } from '../lib/frames';
import {
  YEAR_COLORS,
  buildKeywordCandidates,
  buildYearStatOptions,
  recommendYearColor,
  shortJournalDate,
  yearColorDef,
} from '../lib/journal';
import type { YearReportTheme } from '../lib/shareCard';
import { quizPersonaFor, type QuizResult } from '../lib/quiz';
import type { YearExportExtra, YearReportKind } from './CommunityReport';
import { FrameGlyph, FramedAvatar } from './FrameGlyph';
import SealBadge from './SealBadge';
import QuizVerdictCard from './QuizVerdictCard';
import YearCinema from './YearCinema';
import type { CinemaSlide } from './YearCinema';

interface Props {
  overview: Overview;
  ornament: MeOrnament | null;
  ornamentLoaded: boolean;
  gifts: GiftStarState[];
  journal: YearJournal;
  /** V13：首次入馆问卷结果（已答 / 跳过整份为 null） */
  quiz: QuizResult | null;
  initialLookupName?: string | null;
  yearBusy: boolean;
  onLookupChange?: (username: string | null) => void;
  onGenerateYearReport: (
    profile: UserProfile,
    blessing: string,
    theme: YearReportTheme,
    kind?: YearReportKind,
    extra?: YearExportExtra
  ) => void;
  onCopyYearText: (profile: UserProfile) => void;
  onCopyInviteUser: (username: string) => void;
  onOpenHang: () => void;
  onOpenGiftModal: (username?: string) => void;
  onJournalPatch: (patch: Partial<YearJournal>, eventLabel?: string) => void;
  /** V13：重新打开入馆问卷 */
  onOpenQuiz: () => void;
  onUpdateOrnament: (patch: { blessing?: string; frame?: OrnamentFrame }) => void;
  onUpdateGift: (giftId: string, blessing: string) => void;
  postUrl: string;
}

interface SummaryState {
  loading: boolean;
  summary: UserSummary | null;
  /** V8：公开样本内百分位 / 排名（没有样本或被隐藏时为 null） */
  cohort: UserSummaryCohort | null;
  restricted: boolean;
  unavailable: boolean;
}

const sameUser = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

const ACTS = [
  { id: 0, key: 'traces', label: '痕迹', kicker: '第一幕 · 你的痕迹' },
  { id: 1, key: 'ornament', label: '挂球', kicker: '第二幕 · 你的挂球' },
  { id: 2, key: 'stars', label: '星愿', kicker: '第三幕 · 你为谁点过星' },
  { id: 3, key: 'footprint', label: '足迹', kicker: '第四幕 · 你的社区足迹' },
  { id: 4, key: 'define', label: '定义', kicker: '第五幕 · 你来定义 2026' },
];

/**
 * 「我的年报」Tab：
 * 不是把数据直接甩给用户，而是五幕参与式年报——先看本机痕迹，再改挂球/星愿，
 * 用公开足迹作证据，最后亲手定义关键词、代表数字与 2027 寄语，再解锁海报。
 */
export default function PersonalReport({
  overview,
  ornament,
  ornamentLoaded,
  gifts,
  journal,
  quiz,
  initialLookupName,
  yearBusy,
  onLookupChange,
  onGenerateYearReport,
  onCopyYearText,
  onCopyInviteUser,
  onOpenHang,
  onOpenGiftModal,
  onJournalPatch,
  onOpenQuiz,
  onUpdateOrnament,
  onUpdateGift,
  postUrl,
}: Props) {
  const initialLookup = (initialLookupName || '').trim() || null;
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    initialLookup ? null : ornament?.profile ?? null
  );
  const [manual, setManual] = useState(!!initialLookup);
  const [nameInput, setNameInput] = useState(initialLookup ?? '');
  const [resuming, setResuming] = useState(!!initialLookup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [act, setAct] = useState(() => Math.max(0, Math.min(4, journal.lastJourneyAct || 0)));
  const [litTraces, setLitTraces] = useState<string[]>([]);
  const [blessingDraft, setBlessingDraft] = useState(ornament?.blessing ?? '');
  const [editingGiftId, setEditingGiftId] = useState<string | null>(null);
  const [giftDraft, setGiftDraft] = useState('');
  const [keywordDraft, setKeywordDraft] = useState(journal.keyword);
  const [yearWishDraft, setYearWishDraft] = useState(journal.yearWish);
  // V17：问卷五枚展签已经写好关键词 / 寄语 / 颜色时，第五幕默认收起编辑区，只留一个「改一改」
  const [defineExpanded, setDefineExpanded] = useState(false);
  const defineAutoCollapsedRef = useRef(false);
  const [summaryState, setSummaryState] = useState<SummaryState>({
    loading: false,
    summary: null,
    cohort: null,
    restricted: false,
    unavailable: false,
  });
  // V6：放映模式
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [cinemaIndex, setCinemaIndex] = useState(0);
  // V9：年度藏品预览弹层（先看整份藏品，再决定下载哪张海报）
  const [certOpen, setCertOpen] = useState(false);
  // V6：双人公开足迹对照
  const [compareName, setCompareName] = useState('');
  const [compareBusy, setCompareBusy] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);
  const [compareResult, setCompareResult] = useState<{
    profile: UserProfile;
    summary: UserSummary | null;
    restricted: boolean;
    unavailable: boolean;
  } | null>(null);

  const clock = buildYearClock(overview.fetchedAt);
  const isOwnNow = !!profile && !!ornament && sameUser(ornament.profile.username, profile.username);
  const recommendedColor = useMemo(
    () => recommendYearColor(profile, journal, gifts.length, !!ornament),
    [profile, journal, gifts.length, ornament]
  );
  const categoryHint = summaryState.summary?.topCategories[0]?.name ?? '';

  // V6：年度颜色默认采用数据推荐，用户可随时在第五幕改选
  useEffect(() => {
    if (!isOwnNow || journal.yearColor) return;
    onJournalPatch({ yearColor: recommendedColor });
  }, [isOwnNow, journal.yearColor, recommendedColor, onJournalPatch]);

  // V6：年度板块默认取公开足迹里常逛板块第一名（summary 到达后补齐）
  useEffect(() => {
    if (!isOwnNow || journal.selectedCategory || !categoryHint) return;
    onJournalPatch({ selectedCategory: categoryHint });
  }, [isOwnNow, journal.selectedCategory, categoryHint, onJournalPatch]);

  // V6：本人报告一旦打开就记录已走过的幕（用于第五幕盖章判断与档案徽章）
  useEffect(() => {
    if (!isOwnNow) return;
    if (journal.visitedActs.includes(act)) return;
    onJournalPatch({
      visitedActs: [...new Set([...journal.visitedActs, act])].sort((a, b) => a - b),
    });
  }, [isOwnNow, journal.visitedActs, act, onJournalPatch]);

  // 深链 ?report=me 时挂饰可能异步恢复：恢复后自动补上 profile；手动查别人时不覆盖
  useEffect(() => {
    if (manual) return;
    if (ornament) {
      setProfile((prev) =>
        prev && sameUser(prev.username, ornament.profile.username) ? prev : ornament.profile
      );
    } else if (ornamentLoaded) {
      setProfile(null);
    }
  }, [ornament, ornamentLoaded, manual]);

  useEffect(() => {
    setBlessingDraft(ornament?.blessing ?? '');
  }, [ornament?.blessing]);

  useEffect(() => {
    setKeywordDraft(journal.keyword);
  }, [journal.keyword]);

  useEffect(() => {
    setYearWishDraft(journal.yearWish);
  }, [journal.yearWish]);

  // 社区公开足迹：只在打开报告时按需拉取；隐藏/失败都优雅降级
  useEffect(() => {
    const username = profile?.username;
    if (!username) {
      setSummaryState({ loading: false, summary: null, cohort: null, restricted: false, unavailable: false });
      return;
    }
    let alive = true;
    setSummaryState({ loading: true, summary: null, cohort: null, restricted: false, unavailable: false });
    fetchUserSummary(username).then((res) => {
      if (!alive) return;
      setSummaryState({ loading: false, ...res });
    });
    return () => {
      alive = false;
    };
  }, [profile?.username]);

  const runLookup = async (raw: string) => {
    const name = raw.trim();
    if (!name) {
      setError('先输入一个社区昵称，例如 TRAE-小阳。');
      return;
    }
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await lookupUser(name);
    setBusy(false);
    if (res.ok) {
      setManual(true);
      setProfile(res.profile);
      setError(null);
      setAct(0);
      setEditingGiftId(null);
      onLookupChange?.(res.profile.username);
      return;
    }
    onLookupChange?.(null);
    setError(
      res.error === 'not_found'
        ? `没有在 TRAE 社区找到「${name}」，检查一下昵称（区分大小写）再试试。`
        : res.error === 'bad_name'
          ? '昵称格式不对，请填写完整的社区昵称。'
          : '暂时连不上社区接口，稍等片刻再试。'
    );
  };

  // 从只读足迹点「为 TA 点一颗星」再关闭弹窗：恢复刚才查的昵称与只读页
  useEffect(() => {
    if (!initialLookup) return;
    setResuming(true);
    void runLookup(initialLookup).finally(() => setResuming(false));
    // 仅在挂载时恢复一次，避免重复请求
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // V9：年度藏品弹层打开时，Esc 只关闭弹层（捕获阶段拦截，避免 App 把整个年报抽屉关掉）
  useEffect(() => {
    if (!certOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setCertOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [certOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runLookup(nameInput);
  };

  const reset = () => {
    setManual(true);
    setProfile(null);
    setResuming(false);
    setNameInput('');
    setError(null);
    setAct(0);
    setEditingGiftId(null);
    onLookupChange?.(null);
  };

  const backToOwn = () => {
    setManual(false);
    setResuming(false);
    setNameInput('');
    setError(null);
    setAct(0);
    setEditingGiftId(null);
    setProfile(ornament?.profile ?? null);
    onLookupChange?.(null);
  };

  const goAct = (next: number) => {
    const safe = Math.max(0, Math.min(4, next));
    setAct(safe);
    setEditingGiftId(null);
    const visitedActs = [...new Set([...journal.visitedActs, act, safe])].sort((a, b) => a - b);
    onJournalPatch({ lastJourneyAct: safe, visitedActs });
  };

  // 载入挂饰 / 从弹窗回到只读足迹中：先显示占位，避免 ?report=me 深链先闪一下空表单
  if (!profile) {
    if (resuming) {
      return (
        <div className="year-empty year-empty-loading" role="status" aria-live="polite">
          <p className="year-kicker">COMMUNITY FOOTPRINT · {clock.year}</p>
          <h3 className="year-empty-title">正在回到 @{initialLookup} 的社区足迹…</h3>
          <p className="year-empty-text">读取刚看过的公开资料，马上回到只读足迹页。</p>
          <div className="year-loading-bar" aria-hidden="true">
            <i />
          </div>
        </div>
      );
    }
    if (!ornamentLoaded && !ornament && !manual) {
      return (
        <div className="year-empty year-empty-loading" role="status" aria-live="polite">
          <p className="year-kicker">MY {clock.year} COMMUNITY YEARBOOK</p>
          <h3 className="year-empty-title">正在找回你的挂饰…</h3>
          <p className="year-empty-text">读取本机保存的挂饰与参与痕迹，马上回到你的五幕年报。</p>
          <div className="year-loading-bar" aria-hidden="true">
            <i />
          </div>
        </div>
      );
    }
    return (
      <div className="year-empty">
        <p className="year-kicker">MY {clock.year} COMMUNITY YEARBOOK</p>
        <h3 className="year-empty-title">你的 {clock.year}，也值得被认真数一遍</h3>
        <p className="year-empty-text">
          {ornament
            ? '输入一个社区昵称，看看 TA 的公开足迹；也可以随时回到你自己的五幕年报。'
            : '这不是一份只给你看数字的报告：挂上你的名字后，点亮本机痕迹、换挂球外框、改一句祝福、选年度关键词，最后生成带二维码的年度海报。'}
        </p>
        <QuizVerdictCard quiz={quiz} onOpenQuiz={onOpenQuiz} />
        {!ornament && (
          <div className="year-empty-cta">
            <button className="btn btn-primary" type="button" onClick={onOpenHang}>
              <StarIcon />
              挂上我的挂饰，开始我的五幕年报
            </button>
            <span>挂好后关闭弹窗，会自动回到这里继续。</span>
          </div>
        )}
        {ornament && (
          <div className="year-empty-back">
            <button className="chip-btn" type="button" onClick={backToOwn}>
              <StarIcon />
              回到我的年报（{ornament.profile.name}）
            </button>
          </div>
        )}
        <form className="year-form" onSubmit={handleSubmit}>
          <div className="input-row">
            <input
              id="year-nick-input"
              className="text-input"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="输入社区昵称，例如 TRAE-小阳"
              autoComplete="off"
              spellCheck={false}
            />
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? '正在寻找…' : '生成我的年报'}
            </button>
          </div>
        </form>
        {error && <p className="form-error">{error}</p>}
        {overview.users.length > 0 && (
          <div className="suggest-row">
            <span className="suggest-label">或者先看看这些社区伙伴：</span>
            {overview.users.slice(0, 4).map((u) => (
              <button
                key={u.username}
                type="button"
                className="chip-btn"
                onClick={() => {
                  setNameInput(u.username);
                  void runLookup(u.username);
                }}
              >
                {u.name}
              </button>
            ))}
          </div>
        )}
        <p className="year-empty-foot">
          只读取 forum.trae.cn 公开资料，不会修改社区里的任何东西；本机痕迹只保存在你的浏览器里。
        </p>
      </div>
    );
  }

  const persona = profilePersona(profile);
  const year = buildPersonalYear(profile, overview.stats, overview.fetchedAt);
  const isOwn = !!ornament && sameUser(ornament.profile.username, profile.username);
  const ownBlessing = isOwn ? (ornament?.blessing || '') : '';
  const ownFrame = isOwn && ornament ? ornament.frame : null;
  const ownGifts = isOwn ? gifts : [];
  const theme: YearReportTheme = journal.reportTheme === 'gold' ? 'gold' : 'aurora';
  const dateLabel = fmtDate(overview.fetchedAt).replace(/\//g, '.');

  const tiles = [
    {
      label: '加入天数',
      value: fmt(year.joinedDays),
      unit: '天',
      sub: year.joinDate !== '—' ? `${year.joinDate} 初见` : '与社区相遇',
    },
    {
      label: '阅读时光',
      value: fmt(year.readHours),
      unit: '小时',
      sub: `日均 ${year.dailyReadMinutes} 分钟`,
    },
    {
      label: '收藏的徽章',
      value: fmt(year.badgeCount),
      unit: '枚',
      sub: year.trustLevel ? `信任等级 Lv.${year.trustLevel}` : '收藏的荣誉',
    },
    {
      label: '社区积分',
      value: fmt(year.score),
      unit: year.score != null ? '分' : '',
      sub:
        year.profileViews != null
          ? `主页被看过 ${fmt(year.profileViews)} 次`
          : '认真留下的足迹',
    },
  ];

  const facts: { k: string; v: string }[] = [];
  if (year.trustLevel != null) facts.push({ k: '信任等级', v: `Lv.${year.trustLevel}` });
  if (year.profileViews != null) facts.push({ k: '主页浏览', v: `${fmt(year.profileViews)} 次` });
  if (year.lastSeenLabel) facts.push({ k: '最近活跃', v: year.lastSeenLabel });

  /* ------------------------------ 只读：TA 的足迹 ------------------------------ */
  if (!isOwn) {
    const summary = summaryState.summary;
    return (
      <div className="year-report year-report-readonly">
        <div className="year-cover">
          <p className="year-kicker">COMMUNITY FOOTPRINT · {clock.year}</p>
          <h3 className="year-title">{profile.name} 的 {clock.year} 社区足迹</h3>
          <p className="year-sub">
            只读 · {dateLabel} · {clock.year} 年第 {fmt(clock.dayOfYear)} 天 · {clock.xmasLabel}
          </p>
          <span className="year-readonly-badge">公开资料足迹 · 不能导出或改写</span>
        </div>

        <div className="year-id">
          <img className="avatar avatar-lg ring-gold" src={profile.avatar} alt={profile.name} draggable={false} />
          <div className="person-info">
            <h3 className="card-title">{profile.name}</h3>
            <p className="person-handle">@{profile.username}</p>
            {profile.title && <span className="title-chip">{profile.title}</span>}
          </div>
        </div>

        <div className="persona">
          <span className="persona-pill">「{persona.title}」</span>
          <p className="persona-line">{persona.line}</p>
        </div>

        <p className="year-data-note">
          以下为截至 {dateLabel} 的账号累计公开足迹（不是单年增量）。{profile.name} 的挂球、星愿与年度关键词属于 TA 自己的本机记录，这里看不到。
        </p>

        <div className="year-stats">
          {tiles.map((t) => (
            <div className="year-stat" key={t.label}>
              <span className="year-stat-label">{t.label}</span>
              <b>
                {t.value}
                {t.unit && <em>{t.unit}</em>}
              </b>
              <i>{t.sub}</i>
            </div>
          ))}
        </div>

        {facts.length > 0 && (
          <div className="year-facts">
            {facts.map((f) => (
              <span className="year-fact" key={f.k}>
                {f.k}
                <b>{f.v}</b>
              </span>
            ))}
          </div>
        )}

        <section className="year-block">
          <h4 className="year-h">
            <i aria-hidden="true" />
            与社区同行
          </h4>
          <p className="year-line">
            社区已走过 <b>{fmt(year.communityDays)}</b> 天，{profile.name} 陪它走了 <b>{fmt(year.joinedDays)}</b> 天。
          </p>
          <div className="year-bar" aria-hidden="true">
            <i style={{ width: `${Math.max(2, year.journeyShare)}%` }} />
          </div>
          <div className="year-bar-meta">
            <span>
              占社区历史的 <b>{year.journeyShare}%</b>
            </span>
            <span>今天是树的第 {fmt(year.communityDays)} 天</span>
          </div>
        </section>

        <section className="year-block">
          <h4 className="year-h">
            <i aria-hidden="true" />
            TA 的公开足迹证据
          </h4>
          {summaryState.loading ? (
            <p className="year-hint">正在翻阅社区公开足迹…</p>
          ) : summary ? (
            <>
              <div className="readonly-evidence">
                {summary.daysVisited != null && (
                  <span><b>{fmt(summary.daysVisited)}</b> 天在社区出现</span>
                )}
                {summary.postsReadCount != null && (
                  <span>读过 <b>{fmt(summary.postsReadCount)}</b> 帖</span>
                )}
                {summary.topicsEntered != null && (
                  <span>逛过 <b>{fmt(summary.topicsEntered)}</b> 个主题</span>
                )}
                {summary.likesGiven != null && (
                  <span>送出 <b>{fmt(summary.likesGiven)}</b> 次赞</span>
                )}
                {summary.likesReceived != null && (
                  <span>收获 <b>{fmt(summary.likesReceived)}</b> 次赞</span>
                )}
                {summary.postCount != null && (
                  <span>写下 <b>{fmt(summary.postCount)}</b> 条回复</span>
                )}
              </div>
              {summary.topCategories.length > 0 && (
                <p className="readonly-line">
                  常逛板块：{summary.topCategories.map((c) => c.name).join(' · ')}
                </p>
              )}
            </>
          ) : (
            <p className="year-hint">
              {summaryState.restricted
                ? '这位伙伴在社区隐私设置里隐藏了部分公开统计，只能看到上面的基础资料。'
                : '暂时没取到公开足迹补充数据，稍后再试试。'}
            </p>
          )}
        </section>

        <div className="year-actions">
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => onOpenGiftModal(profile.username)}
          >
            <StarIcon />
            为 {profile.name} 点一颗星
          </button>
          {ornament && (
            <button className="btn btn-ghost" type="button" onClick={backToOwn}>
              回到我的年报
            </button>
          )}
          {!ornament && (
            <button className="btn btn-ghost" type="button" onClick={onOpenHang}>
              挂上我的挂饰，写我的年报
            </button>
          )}
          <button className="btn btn-ghost btn-xs" type="button" onClick={reset}>
            <SearchIcon />
            换个人看看
          </button>
        </div>
        <p className="year-foot">
          这是公开资料汇总的只读足迹，不会替 TA 生成年度报告；点「为 TA 点一颗星」后关闭弹窗会回到这里。
        </p>
      </div>
    );
  }

  /* ------------------------------ 本人：参与式五幕年报 ------------------------------ */
  const summary = summaryState.summary;
  // V8：年度公开样本（百分位 / 排名）与由它推导的「2026 年度称号」；样本缺失时为 null
  const cohort = summaryState.cohort;
  const yearTitle = buildYearTitle(cohort);
  const statOptions = buildYearStatOptions(journal, ownGifts.length, !!ornament, summary, overview.stats);
  // V9：「2026 的时刻」闪回（只用本机日志里真实存在的时间戳）
  const moments = buildYearMoments(journal);
  const selectedStat = journal.selectedStat;
  const candidates = buildKeywordCandidates(profile, journal, ownGifts.length, !!ornament, summary);
  const activeKeyword = journal.keyword.trim();
  const quizPersona = quizPersonaFor(quiz);
  const quizDerivedDefine =
    !!quizPersona &&
    activeKeyword === quizPersona.keyword &&
    journal.yearWish.trim() === quizPersona.yearWish;
  const showDerivedDefine = !!quizPersona && quizDerivedDefine && !defineExpanded;
  const derivedColorDef = yearColorDef(journal.yearColor || quizPersona?.colorId || recommendedColor);

  // 问卷结果刚写入时，等 journal 预填落盘后自动收起一次第五幕编辑区；用户手动展开后不再抢回
  useEffect(() => {
    if (quizDerivedDefine && !defineAutoCollapsedRef.current) {
      defineAutoCollapsedRef.current = true;
      setDefineExpanded(false);
    }
  }, [quizDerivedDefine]);

  // 手动展开后点「收起，用回展签写好的」：恢复问卷展签推导的关键词 / 寄语 / 颜色，再收起编辑区
  const restoreQuizDefine = () => {
    if (!quizPersona) return;
    onJournalPatch(
      {
        keyword: quizPersona.keyword,
        keywordCustom: false,
        yearWish: quizPersona.yearWish,
        yearColor: quizPersona.colorId,
      },
      `用回五站展签写好的年度定义「${quizPersona.keyword}」`
    );
    setKeywordDraft(quizPersona.keyword);
    setYearWishDraft(quizPersona.yearWish);
    setDefineExpanded(false);
  };
  const totalTraces = Math.max(1, journal.visitDays.length) + (ornament ? 1 : 0) + ownGifts.length +
    journal.litTreeCount + journal.storyChapters.length + journal.worksViewed.length +
    (journal.shareCards + journal.giftCards + journal.yearReports);
  const traces = [
    {
      id: 'visit',
      label: '回到树下',
      value: Math.max(1, journal.visitDays.length),
      unit: '天',
      hint: journal.events.find((e) => e.type === 'visit')?.label || '第一次推开这扇门',
    },
    {
      id: 'ornament',
      label: '祝福挂球',
      value: ornament ? 1 : 0,
      unit: '颗',
      hint: '3D 树上那个属于你的挂球',
    },
    {
      id: 'gifts',
      label: '点亮星愿',
      value: ownGifts.length,
      unit: '颗',
      hint: '为想感谢的伙伴挂上的星',
    },
    {
      id: 'lights',
      label: '点亮全树',
      value: journal.litTreeCount,
      unit: '次',
      hint: '每一次都让整棵树亮起来',
    },
    {
      id: 'story',
      label: '听见故事',
      value: journal.storyChapters.length,
      unit: '章',
      hint: journal.storyAutoUsed > 0 ? '还让故事自动播放过' : '这棵树亲口讲给你听的',
    },
    {
      id: 'works',
      label: '探索作品',
      value: journal.worksViewed.length,
      unit: '件',
      hint: '挂在树上的金色作品',
    },
    {
      id: 'cards',
      label: '留存卡片',
      value: journal.shareCards + journal.giftCards + journal.yearReports,
      unit: '张',
      hint: '挂饰卡 / 星愿卡 / 年度海报',
    },
  ].filter((t) => t.value > 0);
  const litCount = traces.filter((t) => litTraces.includes(t.id)).length;
  const allLit = traces.length > 0 && litCount === traces.length;
  const blessingSaved = !!ornament && blessingDraft.trim() === ornament.blessing;
  const keywordSaved = keywordDraft.trim() !== '' && keywordDraft.trim() === activeKeyword;
  const wishSaved = yearWishDraft.trim() === journal.yearWish.trim();
  const hangEvent = journal.events.find((e) => e.type === 'ornament-hang');
  const currentAct = ACTS[act] ?? ACTS[0];

  /* ------------------------------ V6 派生状态与操作 ------------------------------ */
  const activeColorId = journal.yearColor || recommendedColor;
  const activeColorDef = yearColorDef(activeColorId);
  const categoryOptions = summary?.topCategories.slice(0, 3) ?? [];
  const activeCategory = journal.selectedCategory || categoryOptions[0]?.name || '';
  const allActsVisited = [0, 1, 2, 3, 4].every((n) => journal.visitedActs.includes(n));
  const sealVariant = journal.sealVariant;
  // V8：盖章后，年度长图 / 摘要海报会带上「年度称号」胶囊
  const titleExtra: YearExportExtra | undefined =
    sealVariant && yearTitle
      ? { yearTitle: { label: yearTitle.label, tierLabel: yearTitle.tierLabel } }
      : undefined;
  const thankedGift = journal.thankedUsername
    ? ownGifts.find((g) => sameUser(g.profile.username, journal.thankedUsername)) ?? null
    : null;
  const effectiveKeyword = activeKeyword || persona.title;
  const effectiveStat = selectedStat ?? {
    key: 'default:joined',
    label: '加入社区',
    value: fmt(year.joinedDays),
    unit: '天',
    hint: '与社区相遇',
    source: 'local' as const,
  };
  // V9：数值拟物换算——公开/本机选项取 statOptions 里的 convert；默认的「加入社区 N 天」换算成年月
  const defaultConvert = (() => {
    const d = year.joinedDays ?? 0;
    if (!d) return undefined;
    const y = Math.floor(d / 365);
    const m = Math.round((d % 365) / 30.4);
    if (y > 0) return m > 0 ? `约 ${y} 年 ${m} 个月` : `约 ${y} 年`;
    return `约 ${Math.max(1, Math.round(d / 30.4))} 个月`;
  })();
  const effectiveConvert = selectedStat
    ? statOptions.find((o) => o.key === effectiveStat.key)?.convert
    : defaultConvert;
  const effectiveCohortStat = cohortStatForStatKey(effectiveStat.key, cohort);

  const stampSeal = () => {
    const variant: 'standard' | 'all-lit' = allLit ? 'all-lit' : 'standard';
    onJournalPatch(
      { sealAt: new Date().toISOString(), sealVariant: variant },
      variant === 'all-lit'
        ? '盖下了 2026 年报隐藏款印章（七类痕迹全亮）'
        : '盖下了 2026 年报印章'
    );
  };

  const openCinema = () => {
    setCinemaIndex(act);
    setCinemaOpen(true);
  };

  const exportActCard = (actIndex: number) => {
    let data: NonNullable<YearExportExtra['act']>;
    if (actIndex === 0) {
      data = {
        actNo: 0,
        kicker: '第一幕 · 你的痕迹',
        title: '先看看你留下的光',
        subtitle: `${fmt(totalTraces)} 个痕迹 · 来自 ${traces.length} 类真实动作`,
        lines: traces.slice(0, 3).map((t) => ({
          label: t.label,
          value: fmt(t.value),
          unit: t.unit,
        })),
        quote: allLit
          ? '每一道痕迹都亮起来了。它们拼成了你 2026 的一部分。'
          : `已点亮 ${litCount} / ${traces.length} 类痕迹，每一道都是真实发生过的动作。`,
        quoteBy: `—— ${profile.name} · 本机参与记录`,
        chips: [`五幕参与式年报`, `本机痕迹 ${fmt(totalTraces)} 个`],
      };
    } else if (actIndex === 1) {
      if (ornament) {
        const fLabel = frameDef(ornament.frame).label;
        data = {
          actNo: 1,
          kicker: '第二幕 · 你的挂球',
          title: '你的挂球，挂在树上',
          subtitle: `@${profile.username} 的 2026 挂饰`,
          lines: [
            { label: '挂球外框', value: fLabel },
            { label: '挂上日期', value: shortJournalDate(hangEvent?.at) },
            { label: '挂饰编辑', value: fmt(journal.ornamentEdits), unit: '次' },
          ],
          quote: ornament.blessing,
          quoteBy: '挂在树上的祝福',
          chips: [`外框 · ${fLabel}`],
        };
      } else {
        data = {
          actNo: 1,
          kicker: '第二幕 · 你的挂球',
          title: '等一颗写着你的名字的挂球',
          subtitle: '还没有挂上挂饰',
          lines: [
            { label: '当前状态', value: '还没有挂上挂球' },
            { label: '可以去', value: '第二幕 · 你的挂球' },
          ],
          quote: '挂上之后，这里会放大你的挂球，还能换外框、改祝福。',
          quoteBy: `—— ${profile.name} · 2026`,
          chips: [],
        };
      }
    } else if (actIndex === 2) {
      const tg = thankedGift ?? ownGifts[0] ?? null;
      data = {
        actNo: 2,
        kicker: '第三幕 · 你为谁点过星',
        title: '你为谁点过星',
        subtitle: `2026 年，你为 ${ownGifts.length} 位伙伴点亮了星愿`,
        lines: [
          { label: '点亮星愿', value: fmt(ownGifts.length), unit: '颗' },
          {
            label: '年度最想感谢',
            value: journal.thankedUsername ? `@${journal.thankedUsername}` : '还没有选择',
          },
        ],
        quote: tg?.blessing || '星愿架还是空的，第一颗星送给今年最想感谢的那个人。',
        quoteBy: tg ? `写给 ${tg.profile.name}` : `—— ${profile.name} · 2026`,
        chips: tg ? [`星愿 · ${moodDef(tg.mood).label}`] : [],
      };
    } else if (actIndex === 3) {
      const lines: NonNullable<YearExportExtra['act']>['lines'] = [
        {
          label: `年度代表数字 · ${effectiveStat.label}`,
          value: effectiveStat.value,
          unit: effectiveStat.unit,
        },
      ];
      if (summary?.postsReadCount != null) {
        lines.push({ label: '读过帖子', value: fmt(summary.postsReadCount), unit: '帖' });
      }
      if (summary?.likesGiven != null) {
        lines.push({ label: '送出赞', value: fmt(summary.likesGiven), unit: '次' });
      }
      data = {
        actNo: 3,
        kicker: '第四幕 · 你的社区足迹',
        title: '数字不是结论，只是证据',
        subtitle: `公开足迹截至 ${dateLabel}`,
        lines,
        quote: `累计口径：公开资料记录的是 ${profile.name} 与社区同行的证据，不是单年增量。`,
        quoteBy: '—— TRAE 社区公开资料',
        chips: categoryOptions[0] ? [`常逛 · ${categoryOptions[0].name}`] : [],
      };
    } else {
      data = {
        actNo: 4,
        kicker: '第五幕 · 你来定义 2026',
        title: `「${effectiveKeyword}」`,
        subtitle: `「${persona.title}」 · 你来定义 2026`,
        lines: [
          {
            label: '年度代表数字',
            value: `${effectiveStat.label} ${effectiveStat.value}`,
            unit: effectiveStat.unit,
          },
          { label: '年度板块', value: activeCategory || '还没有选择' },
          { label: '年度颜色', value: activeColorDef.label },
        ],
        quote: journal.yearWish.trim() || '2026 是什么样的一年，由我来写。',
        quoteBy: journal.yearWish.trim() ? '写给 2027' : `—— ${profile.name} · 2026`,
      };
    }
    onGenerateYearReport(profile, ownBlessing, theme, 'act', { act: data, summary });
  };

  const exportKeywordCard = (ratio: '1:1' | '4:5') => {
    onGenerateYearReport(profile, ownBlessing, theme, ratio === '1:1' ? 'keyword1' : 'keyword45', {
      summary,
      category: activeCategory,
      colorLabel: activeColorDef.label,
    });
  };

  const runCompare = async (raw: string) => {
    const name = raw.trim();
    if (!name) {
      setCompareError('先输入一位社区伙伴的昵称，例如 TRAE-小阳。');
      return;
    }
    if (sameUser(name, profile.username)) {
      setCompareError('不用和自己对照，换一位社区伙伴试试。');
      return;
    }
    if (compareBusy) return;
    setCompareBusy(true);
    setCompareError(null);
    const res = await lookupUser(name);
    if (!res.ok) {
      setCompareBusy(false);
      setCompareResult(null);
      setCompareError(
        res.error === 'not_found'
          ? `没有在 TRAE 社区找到「${name}」，检查一下昵称再试试。`
          : res.error === 'bad_name'
            ? '昵称格式不对，请填写完整的社区昵称。'
            : '暂时连不上社区接口，稍等片刻再试。'
      );
      return;
    }
    if (sameUser(res.profile.username, profile.username)) {
      setCompareBusy(false);
      setCompareResult(null);
      setCompareError('这是你自己的账号，换一位社区伙伴来对照吧。');
      return;
    }
    const sum = await fetchUserSummary(res.profile.username);
    setCompareBusy(false);
    setCompareResult({
      profile: res.profile,
      summary: sum.summary,
      restricted: sum.restricted,
      unavailable: sum.unavailable,
    });
    setCompareName(res.profile.username);
  };

  const compareSuggestions = [
    ...new Set(
      [
        ...(summary?.mostRepliedUsers ?? []).map((u) => u.name),
        ...(summary?.mostLikedByUsers ?? []).map((u) => u.name),
        journal.thankedUsername,
      ].filter((x): x is string => !!x && !sameUser(x, profile.username))
    ),
  ].slice(0, 4);
  const otherYear = compareResult
    ? buildPersonalYear(compareResult.profile, overview.stats, overview.fetchedAt)
    : null;
  const fmtCell = (v: number | null | undefined, unit = '') =>
    v == null ? '—' : `${fmt(v)}${unit ? ` ${unit}` : ''}`;
  const compareDefs =
    compareResult && otherYear
      ? [
          {
            key: 'joined',
            label: '加入天数',
            left: year.joinedDays as number | null,
            right: otherYear.joinedDays as number | null,
            unit: '天',
          },
          {
            key: 'days',
            label: '公开到访',
            left: summary?.daysVisited ?? null,
            right: compareResult.summary?.daysVisited ?? null,
            unit: '天',
          },
          {
            key: 'read',
            label: '读过帖子',
            left: summary?.postsReadCount ?? null,
            right: compareResult.summary?.postsReadCount ?? null,
            unit: '',
          },
          {
            key: 'topics',
            label: '逛过主题',
            left: summary?.topicsEntered ?? null,
            right: compareResult.summary?.topicsEntered ?? null,
            unit: '',
          },
          {
            key: 'likesGiven',
            label: '送出赞',
            left: summary?.likesGiven ?? null,
            right: compareResult.summary?.likesGiven ?? null,
            unit: '',
          },
          {
            key: 'likesReceived',
            label: '收获赞',
            left: summary?.likesReceived ?? null,
            right: compareResult.summary?.likesReceived ?? null,
            unit: '',
          },
          {
            key: 'replies',
            label: '回复数',
            left: summary?.postCount ?? null,
            right: compareResult.summary?.postCount ?? null,
            unit: '',
          },
          {
            key: 'solved',
            label: '被采纳',
            left: summary?.solvedCount ?? null,
            right: compareResult.summary?.solvedCount ?? null,
            unit: '',
          },
        ]
      : [];
  const compareRowsForCard = compareDefs.map((d) => ({
    label: d.label,
    left: fmtCell(d.left, d.unit),
    right: fmtCell(d.right, d.unit),
  }));

  const exportCompareCard = () => {
    if (!compareResult) return;
    onGenerateYearReport(profile, ownBlessing, theme, 'compare', {
      compare: { otherProfile: compareResult.profile, rows: compareRowsForCard },
      summary,
    });
  };

  const cinemaSlides: CinemaSlide[] = [
    {
      key: 'act-0',
      label: '痕迹',
      title: '第一幕 · 你的痕迹',
      content: (
        <div className="cinema-scene">
          <div className="cinema-big">
            <b>{fmt(totalTraces)}</b>
            <span>个痕迹 · 来自 {traces.length} 类真实动作</span>
          </div>
          <ul className="cinema-list">
            {traces.slice(0, 4).map((t) => (
              <li key={t.id}>
                <span>{t.label}</span>
                <b>
                  {fmt(t.value)} {t.unit}
                </b>
              </li>
            ))}
          </ul>
          <p className="cinema-quote">
            {allLit
              ? '每一道痕迹都亮起来了。它们拼成了你 2026 的一部分。'
              : `已点亮 ${litCount} / ${traces.length} 类痕迹——回到第一幕可以把它们逐个点亮。`}
          </p>
          {allLit && (
            <p className="cinema-easter">✦ 隐藏彩蛋已触发：七类痕迹全亮，盖印章可解锁「全亮隐藏款」</p>
          )}
        </div>
      ),
    },
    {
      key: 'act-1',
      label: '挂球',
      title: '第二幕 · 你的挂球',
      content: (
        <div className="cinema-scene">
          {ornament ? (
            <div className="cinema-ornament">
              <div className="cinema-avatar-wrap">
                <FramedAvatar
                  avatar={ornament.profile.avatar}
                  alt={ornament.profile.name}
                  frame={ornament.frame}
                  size="avatar-lg"
                  badgeSize={22}
                />
              </div>
              <div className="cinema-ornament-main">
                <b>{ornament.profile.name}</b>
                <span>
                  @{ornament.profile.username} · {frameDef(ornament.frame).label}外框
                </span>
                <p className="cinema-quote">“{ornament.blessing}”</p>
                <p className="cinema-note">挂上日期 · {shortJournalDate(hangEvent?.at)}</p>
              </div>
            </div>
          ) : (
            <p className="cinema-empty">
              你还没有把自己的挂饰挂上树。回到第二幕挂上之后，这里会放大你的挂球与祝福。
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'act-2',
      label: '星愿',
      title: '第三幕 · 你为谁点过星',
      content: (
        <div className="cinema-scene">
          <div className="cinema-big small">
            <b>{fmt(ownGifts.length)}</b>
            <span>颗星愿挂在树上</span>
          </div>
          {thankedGift ? (
            <div className="cinema-thanks-card">
              <img
                className="avatar avatar-md ring-gold"
                src={thankedGift.profile.avatar}
                alt={thankedGift.profile.name}
                draggable={false}
              />
              <div>
                <b>谢谢你，{thankedGift.profile.name}</b>
                <span>
                  @{thankedGift.profile.username} · 「{moodDef(thankedGift.mood).label}」
                </span>
                <blockquote>“{thankedGift.blessing}”</blockquote>
              </div>
            </div>
          ) : (
            <p className="cinema-empty">
              今年还没有选定最想感谢的人。回到第三幕选一位伙伴，这里会留下属于 TA 的感谢时刻。
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'act-3',
      label: '足迹',
      title: '第四幕 · 你的社区足迹',
      content: (
        <div className="cinema-scene">
          <div className="cinema-big">
            <b>
              {effectiveStat.value}
              <em>{effectiveStat.unit}</em>
            </b>
            <span>{effectiveStat.label} · 年度代表数字</span>
          </div>
          <ul className="cinema-list">
            {summary?.daysVisited != null && (
              <li>
                <span>公开到访</span>
                <b>{fmt(summary.daysVisited)} 天</b>
              </li>
            )}
            {summary?.postsReadCount != null && (
              <li>
                <span>读过帖子</span>
                <b>{fmt(summary.postsReadCount)} 帖</b>
              </li>
            )}
            {categoryOptions[0] && (
              <li>
                <span>常逛板块</span>
                <b>{categoryOptions[0].name}</b>
              </li>
            )}
            {summary?.mostRepliedUsers?.[0] && (
              <li>
                <span>最常回复的人</span>
                <b>
                  {summary.mostRepliedUsers[0].name}（{fmt(summary.mostRepliedUsers[0].count)} 次）
                </b>
              </li>
            )}
          </ul>
          <p className="cinema-note">
            {effectiveConvert ? `换算 · ${effectiveConvert}。` : ''}
            {summaryState.loading
              ? '公开足迹还在读取中，稍后回到第四幕可以补充。'
              : '累计口径：这些数字是证据，不是结论；你随时可以回到第四幕换一个年度代表数字。'}
          </p>
        </div>
      ),
    },
    {
      key: 'act-4',
      label: '定义',
      title: '第五幕 · 你来定义 2026',
      content: (
        <div className="cinema-scene cinema-def">
          <span className="cinema-kicker">MY 2026 KEYWORD</span>
          <b className="cinema-keyword">「{effectiveKeyword}」</b>
          <p className="cinema-persona">「{persona.title}」</p>
          <div className="cinema-chips">
            <span>年度板块 · {activeCategory || '待选择'}</span>
            <span style={{ ['--chip-color' as string]: activeColorDef.color }}>
              年度颜色 · {activeColorDef.label}
            </span>
          </div>
          <p className="cinema-quote">
            {journal.yearWish.trim()
              ? `写给 2027：“${journal.yearWish.trim()}”`
              : `圣诞愿望：“${ownBlessing}”`}
          </p>
        </div>
      ),
    },
    {
      key: 'finale',
      label: '终章',
      title: '终章 · 把 2026 带走',
      content: (
        <div className="cinema-scene cinema-finale">
          <p className="cinema-finale-kicker">TRAE COMMUNITY · 2026 YEARBOOK</p>
          <h4>「{effectiveKeyword}」</h4>
          <p className="cinema-finale-line">
            {effectiveStat.label} {effectiveStat.value} {effectiveStat.unit}
            {activeCategory ? ` · 年度板块 ${activeCategory}` : ''}
            {` · 年度颜色 ${activeColorDef.label}`}
          </p>
          {journal.thankedUsername && (
            <p className="cinema-finale-line">年度最想感谢 · @{journal.thankedUsername}</p>
          )}
          {sealVariant ? (
            <div className="cinema-seal-row">
              <SealBadge variant={sealVariant} size={78} />
              <span>
                {sealVariant === 'all-lit'
                  ? '已解锁 2026 年报印章 · 全亮隐藏款'
                  : '已盖下 2026 年报印章 · 五幕完成'}
              </span>
            </div>
          ) : (
            <p className="cinema-note">走完五幕并在第五幕盖下印章，就能把 2026 年报徽章收进你的档案。</p>
          )}
          {sealVariant && yearTitle && (
            <p className="cinema-finale-line cinema-finale-title">
              年度称号 · {yearTitle.label}（{yearTitle.tierLabel} · 样本第 {fmt(yearTitle.rank)} / {fmt(yearTitle.sampleSize)} 名）
            </p>
          )}
          <p className="cinema-quote">
            {journal.yearWish.trim() ? `“${journal.yearWish.trim()}”` : `“${ownBlessing}”`}
          </p>
          <div className="cinema-export-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onGenerateYearReport(profile, ownBlessing, theme, 'long', titleExtra)}
              disabled={yearBusy}
            >
              {yearBusy ? '正在冲印…' : '生成年度长图 9:16'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onGenerateYearReport(profile, ownBlessing, theme, 'summary', titleExtra)}
              disabled={yearBusy}
            >
              生成摘要海报 3:4
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setCinemaOpen(false)}>
              回到编辑
            </button>
          </div>
          <p className="cinema-note">放映不会改动你已保存的选择；随时可以回到任意一幕修改。</p>
        </div>
      ),
    },
  ];

  return (
    <>
    <div
      className="year-report year-report-own"
      style={{
        ['--year-accent' as string]: activeColorDef.color,
        ['--year-accent-soft' as string]: activeColorDef.soft,
      }}
    >
      <div className="year-rail">
      <div className="year-cover album-cover">
        <span className="album-tape" aria-hidden="true">
          2026 · MY YEARBOOK
        </span>
        <p className="year-kicker">MY {clock.year} COMMUNITY YEARBOOK</p>
        <h3 className="year-title">
          {profile.name} 的 {clock.year} 社区年报
        </h3>
        <p className="year-sub">
          {dateLabel} · {clock.year} 年第 {fmt(clock.dayOfYear)} 天 · {clock.xmasLabel}
        </p>
        <div className="year-cover-tags">
          <span className="year-participate-badge">五幕参与式年报 · 你才是这页的共同作者</span>
          {quizPersona && (
            <span className="year-quiz-cover-tag">
              <i aria-hidden="true" />
              2026 观展身份 · {quizPersona.title}
            </span>
          )}
          <span className="year-color-chip">
            <i aria-hidden="true" />
            年度颜色 · {activeColorDef.label}
          </span>
        </div>
        {sealVariant && (
          <div className="year-seal year-seal-cover">
            <SealBadge variant={sealVariant} size={82} />
            <span>NO.2026 · 已盖章</span>
          </div>
        )}
      </div>

      <div className="year-id">
        {ownFrame ? (
          <FramedAvatar avatar={profile.avatar} alt={profile.name} frame={ownFrame} size="avatar-lg" />
        ) : (
          <img className="avatar avatar-lg ring-gold" src={profile.avatar} alt={profile.name} draggable={false} />
        )}
        <div className="person-info">
          <h3 className="card-title">{profile.name}</h3>
          <p className="person-handle">@{profile.username}</p>
          {profile.title && <span className="title-chip">{profile.title}</span>}
        </div>
      </div>

      <div className="persona">
        <span className="persona-pill">「{persona.title}」</span>
        <p className="persona-line">{persona.line}</p>
      </div>
      </div>

      {/* --------------------------- 参与式五幕 --------------------------- */}
      <section className="year-journey" aria-label="参与式年报五幕">
        {/* V13：TRAE宝 的入馆判词（由首次入馆问卷解锁） */}
        <QuizVerdictCard quiz={quiz} onOpenQuiz={onOpenQuiz} />
        <div className="journey-head">
          <div>
            <p className="year-kicker">INTERACTIVE YEARBOOK · 5 ACTS</p>
            <h4 className="journey-title">这不是一份读完就算的报告</h4>
          </div>
          <div className="journey-head-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm year-cinema-open"
              onClick={openCinema}
            >
              <PlayIcon />
              放映模式
            </button>
            <span className="journey-progress">第 {act + 1} / 5 幕</span>
          </div>
        </div>

        <div className="journey-steps" role="tablist" aria-label="年报五幕">
          {ACTS.map((a) => (
            <button
              key={a.key}
              type="button"
              role="tab"
              aria-selected={act === a.id}
              className={act === a.id ? 'journey-step active' : act > a.id ? 'journey-step done' : 'journey-step'}
              onClick={() => goAct(a.id)}
            >
              <i>{a.id + 1}</i>
              <span>{a.label}</span>
            </button>
          ))}
        </div>

        <div
          key={act}
          className={`journey-card album-page act-panel act-${act}`}
          role="tabpanel"
          aria-label={currentAct.kicker}
        >
          <span className="album-page-mark" aria-hidden="true">
            {String(act + 1).padStart(2, '0')}
          </span>
          <div className="journey-kicker-row">
            <p className="journey-kicker">{currentAct.kicker}</p>
            <span className="album-page-no">
              PAGE {String(act + 1).padStart(2, '0')} / 05
            </span>
          </div>

          {act === 0 && (
            <>
              <h5 className="journey-h">先看看你留下的光</h5>
              <p className="journey-lead">
                你在树上留下了 <b>{fmt(totalTraces)}</b> 个痕迹，来自 {traces.length} 类真实发生过的动作。
                点一下卡片，把它们逐个点亮——这些是本机日志，只属于你。
              </p>
              <div className="trace-grid">
                {traces.map((t) => {
                  const lit = litTraces.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={lit ? 'trace-chip lit' : 'trace-chip'}
                      aria-pressed={lit}
                      title={t.hint}
                      onClick={() =>
                        setLitTraces((prev) =>
                          prev.includes(t.id) ? prev.filter((x) => x !== t.id) : [...prev, t.id]
                        )
                      }
                    >
                      <span className="trace-dot" aria-hidden="true" />
                      <span className="trace-label">{t.label}</span>
                      <b>
                        {fmt(t.value)}
                        <em>{t.unit}</em>
                      </b>
                      <i>{t.hint}</i>
                    </button>
                  );
                })}
              </div>
              <div
                className={`trace-progress${allLit ? ' is-complete' : ''}`}
                role="progressbar"
                aria-label="痕迹点亮进度"
                aria-valuenow={litCount}
                aria-valuemin={0}
                aria-valuemax={traces.length}
              >
                <i style={{ width: `${traces.length ? Math.round((litCount / traces.length) * 100) : 0}%` }} />
              </div>
              <div className="trace-foot">
                <span>
                  {allLit
                    ? '每一道痕迹都亮起来了。它们拼成了你 2026 的一部分。'
                    : `已点亮 ${litCount} / ${traces.length} 类痕迹`}
                </span>
                {!allLit && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setLitTraces(traces.map((t) => t.id))}
                  >
                    全部点亮
                  </button>
                )}
              </div>
              {allLit && (
                <div className="trace-easter" role="status">
                  <span aria-hidden="true">✦</span>
                  <div>
                    <b>隐藏彩蛋 · 七类痕迹全亮</b>
                    <p>
                      去第五幕盖下 2026 年报印章，会得到限定隐藏款「全亮隐藏款」，并收进你的圣诞档案。
                    </p>
                  </div>
                </div>
              )}
              {moments.length > 0 && (
                <div className="moment-block" aria-label="2026 的时刻">
                  <span className="moment-title">2026 的时刻 · 本机日志记住的瞬间</span>
                  <div className="moment-grid">
                    {moments.map((m) => (
                      <div className="moment-card" key={m.key}>
                        <span className="moment-dot" aria-hidden="true" />
                        <div>
                          <b>{m.label}</b>
                          <time>{m.time}</time>
                          <i>{m.note}</i>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {traces.length < 4 && (
                <div className="trace-suggest">
                  <span>痕迹还不多？现在就可以添上：</span>
                  {!ornament && (
                    <button type="button" className="chip-btn" onClick={() => goAct(1)}>
                      去挂上我的挂球
                    </button>
                  )}
                  {ownGifts.length === 0 && (
                    <button type="button" className="chip-btn" onClick={() => onOpenGiftModal('')}>
                      去送一颗星愿
                    </button>
                  )}
                  <button type="button" className="chip-btn" onClick={() => goAct(4)}>
                    直接去定义 2026
                  </button>
                </div>
              )}
              {journal.events.length > 0 && (
                <ul className="trace-timeline" aria-label="最近的痕迹">
                  {journal.events.slice(0, 3).map((e, i) => (
                    <li key={`${e.type}-${e.at}-${i}`}>
                      <span>{shortJournalDate(e.at)}</span>
                      <b>{e.label}</b>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {act === 1 && (
            <>
              <h5 className="journey-h">放大你的挂球，再亲手改一改</h5>
              {!ornament ? (
                <div className="journey-empty">
                  <p>你还没有把自己的挂饰挂上树。挂上之后，这里会放大你的挂球，还能就地换外框、改祝福。</p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={onOpenHang}>
                    <StarIcon />
                    挂上我的挂饰
                  </button>
                  <p className="journey-hint">挂好并关闭弹窗后，会自动回到这一页，不用重新找入口。</p>
                </div>
              ) : (
                <div className="act-ornament">
                  <div className="act-ornament-visual">
                    <FramedAvatar
                      avatar={ornament.profile.avatar}
                      alt={ornament.profile.name}
                      frame={ornament.frame}
                      size="avatar-lg"
                      badgeSize={20}
                    />
                    <div className="act-ornament-meta">
                      <b>{ornament.profile.name}</b>
                      <span>@{ornament.profile.username}</span>
                      <em>挂上日期 · {shortJournalDate(hangEvent?.at)}</em>
                    </div>
                  </div>
                  <blockquote className="act-quote">“{ornament.blessing}”</blockquote>

                  <div className="act-field">
                    <span className="act-label">换一个挂球外框（3D 树与海报会同步）</span>
                    <div className="frame-options" role="radiogroup" aria-label="挂球外框">
                      {ORNAMENT_FRAMES.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          role="radio"
                          aria-checked={ornament.frame === f.id}
                          className={ornament.frame === f.id ? 'frame-option active' : 'frame-option'}
                          title={f.hint}
                          onClick={() => onUpdateOrnament({ frame: f.id })}
                        >
                          <FrameGlyph frame={f.id} size={17} />
                          <span>{f.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="act-field">
                    <label className="act-label" htmlFor="act-blessing-input">
                      改一句挂在树上的祝福
                    </label>
                    <textarea
                      id="act-blessing-input"
                      className="act-textarea"
                      rows={2}
                      maxLength={48}
                      value={blessingDraft}
                      onChange={(e) => setBlessingDraft(e.target.value)}
                      placeholder="写一句会被 3D 树记住的祝福"
                    />
                    <div className="act-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={!blessingDraft.trim() || blessingSaved}
                        onClick={() => onUpdateOrnament({ blessing: blessingDraft })}
                      >
                        {blessingSaved ? '祝福已同步' : '保存祝福'}
                      </button>
                      <button type="button" className="link-btn" onClick={onOpenHang}>
                        打开完整挂饰编辑器
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {act === 2 && (
            <>
              <h5 className="journey-h">你为谁点过星，又最想感谢谁</h5>
              <p className="journey-lead">
                你为 <b>{ownGifts.length}</b> 位伙伴点亮了星愿。祝福可以在这里就地改，也可以再送一颗；
                选一个人，作为你 2026 最想感谢的伙伴。
              </p>
              {ownGifts.length === 0 ? (
                <div className="journey-empty">
                  <p>星愿架还是空的。第一颗星，送给今年最想感谢的那个人吧。</p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenGiftModal('')}>
                    <StarIcon />
                    去点亮第一颗星
                  </button>
                  <p className="journey-hint">送完后关闭弹窗，会自动回到第三幕。</p>
                </div>
              ) : (
                <ul className="act-gift-list">
                  {ownGifts.map((g) => {
                    const gm = moodDef(g.mood);
                    const thanked = !!journal.thankedUsername && sameUser(journal.thankedUsername, g.profile.username);
                    const sentAt = journal.giftLog[g.id];
                    const editing = editingGiftId === g.id;
                    return (
                      <li
                        key={g.id}
                        className={thanked ? 'act-gift-card thanked' : 'act-gift-card'}
                        style={{ ['--mood' as string]: gm.color }}
                      >
                        <div className="act-gift-head">
                          <i className="mood-dot" aria-hidden="true" />
                          <div className="act-gift-who">
                            <b>{g.profile.name}</b>
                            <span>
                              @{g.profile.username} · 「{gm.label}」 · 送出时间 {shortJournalDate(sentAt)}
                            </span>
                          </div>
                          {thanked && <em className="thanked-badge">年度最想感谢</em>}
                        </div>
                        {editing ? (
                          <div className="act-inline-edit">
                            <textarea
                              className="act-textarea"
                              rows={2}
                              maxLength={48}
                              value={giftDraft}
                              aria-label={`给 ${g.profile.name} 的星愿祝福`}
                              onChange={(e) => setGiftDraft(e.target.value)}
                            />
                            <div className="act-actions">
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={!giftDraft.trim()}
                                onClick={() => {
                                  onUpdateGift(g.id, giftDraft);
                                  setEditingGiftId(null);
                                }}
                              >
                                保存祝福
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => setEditingGiftId(null)}
                              >
                                取消
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="act-quote small">“{g.blessing}”</p>
                        )}
                        <div className="act-gift-actions">
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => {
                              setEditingGiftId(g.id);
                              setGiftDraft(g.blessing);
                            }}
                          >
                            改一句祝福
                          </button>
                          <button
                            type="button"
                            className={thanked ? 'link-btn active' : 'link-btn'}
                            onClick={() =>
                              onJournalPatch(
                                { thankedUsername: thanked ? '' : g.profile.username },
                                thanked
                                  ? '取消选为年度最想感谢的人'
                                  : `把 @${g.profile.username} 选为年度最想感谢的人`
                              )
                            }
                          >
                            {thanked ? '取消年度感谢' : '选为年度最想感谢的人'}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="act-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => onOpenGiftModal('')}
                >
                  <StarIcon />
                  再送一颗星愿
                </button>
                {journal.thankedUsername && (
                  <span className="act-selected-note">
                    年度最想感谢的人：@{journal.thankedUsername}
                  </span>
                )}
              </div>
              {thankedGift && (
                <div className="thanks-actions" aria-label="感谢卡与 TA 的公开足迹">
                  <div className="thanks-actions-head">
                    <b>把谢谢真正送给 @{thankedGift.profile.username}</b>
                    <span>
                      感谢卡、再点一颗星、查看 TA 的公开足迹，或者邀 TA 也来领一份自己的年报。
                    </span>
                  </div>
                  <div className="thanks-actions-btns">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm thanks-card-btn"
                      disabled={yearBusy}
                      onClick={() =>
                        onGenerateYearReport(profile, ownBlessing, theme, 'thanks', {
                          thanksRecipient: thankedGift.profile,
                          summary,
                          category: activeCategory,
                          colorLabel: activeColorDef.label,
                        })
                      }
                    >
                      生成感谢卡 4:5
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onOpenGiftModal(thankedGift.profile.username)}
                    >
                      为 TA 再点一颗星
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void runLookup(thankedGift.profile.username)}
                    >
                      查看 TA 的公开足迹
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onCopyInviteUser(thankedGift.profile.username)}
                    >
                      邀 TA 也生成年报
                    </button>
                  </div>
                </div>
              )}
              <p className="journey-hint">
                旧星愿没有记录送出时间时会显示「更早之前」，不会替你编造日期。
              </p>
            </>
          )}

          {act === 3 && (
            <>
              <h5 className="journey-h">数字不是结论，只是证据</h5>
              <p className="journey-lead">
                从下面选一个最像你的数字，它会成为你的「年度代表数字」，出现在年度长图与摘要海报上。
              </p>
              {summaryState.loading && <p className="footprint-loading">正在翻阅社区公开足迹，补充证据…</p>}
              {!summaryState.loading && summaryState.restricted && (
                <p className="year-hint">这位伙伴在社区隐私设置里隐藏了部分统计，先选用本机留下的真实痕迹。</p>
              )}
              {!summaryState.loading && summaryState.unavailable && (
                <p className="year-hint">暂时没取到社区公开足迹补充数据，先选用本机留下的真实痕迹。</p>
              )}
              <div className="evidence-grid" role="radiogroup" aria-label="年度代表数字">
                {statOptions.map((o) => {
                  const picked = journal.selectedStatKey === o.key;
                  // V8：公开足迹类选项附带「样本内百分位 / 排名」（来自公开用户目录年度样本）
                  const rankStat: CohortDimStat | null =
                    o.source === 'public' ? cohortStatForStatKey(o.key, cohort) : null;
                  return (
                    <button
                      key={o.key}
                      type="button"
                      role="radio"
                      aria-checked={picked}
                      className={picked ? 'evidence-card active' : 'evidence-card'}
                      onClick={() =>
                        onJournalPatch(
                          { selectedStatKey: o.key, selectedStat: o },
                          `把「${o.label} ${o.value} ${o.unit}」选为年度代表数字`
                        )
                      }
                    >
                      <span className={o.source === 'public' ? 'evidence-source public' : 'evidence-source'}>
                        {o.source === 'public' ? '公开足迹' : '本机痕迹'}
                      </span>
                      <span className="evidence-label">{o.label}</span>
                      <b>
                        {o.value}
                        <em>{o.unit}</em>
                      </b>
                      <i>{o.hint}</i>
                      {o.convert && <span className="evidence-convert">换算 · {o.convert}</span>}
                      {rankStat && (
                        <span className="evidence-rank" aria-label={`样本内超过 ${fmtPercentile(rankStat.percentile)}%，第 ${rankStat.rank} 名`}>
                          <b>超过样本 {fmtPercentile(rankStat.percentile)}%</b>
                          <em>
                            第 {fmt(rankStat.rank)} / {fmt(rankStat.sampleSize)} 名
                          </em>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {cohort && summary && (
                <p className="cohort-note">
                  样本口径：和 forum.trae.cn 公开用户目录「{cohort.periodLabel || '年度'}」可查到的{' '}
                  {fmt(cohort.sampleSize)} 位伙伴做样本内比较（采集于{' '}
                  {cohort.collectedAt ? fmtDate(cohort.collectedAt).replace(/\//g, '.') : '—'}，只读取公开资料）。
                  样本偏向活跃伙伴，百分位与排名只代表这份公开样本，不代表全站。
                </p>
              )}
              {selectedStat && (
                <p className="evidence-chosen">
                  已选定：<b>{selectedStat.label} {selectedStat.value} {selectedStat.unit}</b>
                  {effectiveConvert ? <em className="evidence-chosen-convert"> 换算 · {effectiveConvert}</em> : null}
                  <span> —— 只属于你的年度代表数字，会写进海报。</span>
                </p>
              )}
              {summary && (
                <div className="footprint-extra">
                  {summary.topCategories.length > 0 && (
                    <div>
                      <span>常逛板块</span>
                      <p>
                        {summary.topCategories
                          .map((c) => `${c.name}${c.topicCount ? `（${fmt(c.topicCount)} 个主题）` : ''}`)
                          .join(' · ')}
                      </p>
                    </div>
                  )}
                  {summary.mostRepliedUsers.length > 0 && (
                    <div>
                      <span>最常回复的人</span>
                      <p>
                        {summary.mostRepliedUsers
                          .map((u) => `${u.name}（${fmt(u.count)} 次）`)
                          .join(' · ')}
                      </p>
                    </div>
                  )}
                  {summary.mostLikedByUsers.length > 0 && (
                    <div>
                      <span>最常给你点赞的人</span>
                      <p>
                        {summary.mostLikedByUsers
                          .map((u) => `${u.name}（${fmt(u.count)} 次）`)
                          .join(' · ')}
                      </p>
                    </div>
                  )}
                  {summary.solvedCount != null && summary.solvedCount > 0 && (
                    <div>
                      <span>被采纳的解答</span>
                      <p>{fmt(summary.solvedCount)} 次把问题接住</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {act === 4 && (
            <>
              <h5 className="journey-h">
                {quizPersona ? '五枚展签，已经替你写好这一页' : '2026 是什么样的一年，由你来写'}
              </h5>
              <p className="journey-lead">
                {quizPersona
                  ? '关键词、给 2027 的话和年度颜色，都来自你刚集齐的入馆展签。想调整时再展开「改一改」，不用重新选一遍。'
                  : '最后一步：选一个关键词、写一句给 2027 的话、挑一套配色。下面的实时预览会跟着你变化。'}
              </p>

              {showDerivedDefine && quizPersona && (
                <div className="define-derived" aria-label="由五站展签写好的年度定义">
                  <div className="define-derived-head">
                    <span className="define-derived-badge">
                      <i aria-hidden="true" />
                      五站展签已写好 · 无需重填
                    </span>
                    <span className="define-derived-source">来自 2026 观展身份「{quizPersona.title}」</span>
                  </div>
                  <div className="define-derived-grid">
                    <div className="define-derived-card">
                      <span>年度关键词</span>
                      <b>「{journal.keyword}」</b>
                      <em>来自观展身份的判词</em>
                    </div>
                    <div className="define-derived-card">
                      <span>写给 2027</span>
                      <b>“{journal.yearWish}”</b>
                      <em>来自第五站「寄给 2027」的展签</em>
                    </div>
                    <div className="define-derived-card">
                      <span>年度颜色</span>
                      <b style={{ color: derivedColorDef.color }}>
                        <i style={{ background: derivedColorDef.color }} aria-hidden="true" />
                        {derivedColorDef.label}
                      </b>
                      <em>来自你这一年的展签主色</em>
                    </div>
                    <div className="define-derived-card">
                      <span>年度板块</span>
                      <b>{activeCategory || '来自公开足迹'}</b>
                      <em>{activeCategory ? '来自常逛板块' : '读取公开足迹后会自动补上'}</em>
                    </div>
                  </div>
                  <div className="define-derived-actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm define-expand-btn"
                      onClick={() => setDefineExpanded(true)}
                    >
                      改一改
                    </button>
                    <span className="define-derived-hint">只有想换关键词、配色或寄语时才需要展开</span>
                  </div>
                </div>
              )}

              {!showDerivedDefine && (
                <div className="define-editor">
                  {quizPersona && (
                    <div className="define-editor-head">
                      <span>正在手动调整年报定义 · 不会改动已收集的五枚展签</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={restoreQuizDefine}
                      >
                        收起，用回展签写好的
                      </button>
                    </div>
                  )}
              <div className="define-block">
                <span className="act-label">① 选一枚年度关键词，或自己写</span>
                <div className="keyword-chips">
                  {candidates.map((k) => {
                    const chosen = !journal.keywordCustom && activeKeyword === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={chosen}
                        className={chosen ? 'keyword-chip active' : 'keyword-chip'}
                        onClick={() =>
                          onJournalPatch(
                            { keyword: k, keywordCustom: false },
                            `把 2026 年度关键词选成「${k}」`
                          )
                        }
                      >
                        {k}
                      </button>
                    );
                  })}
                </div>
                <div className="keyword-custom">
                  <input
                    className="text-input"
                    value={keywordDraft}
                    maxLength={12}
                    placeholder="也可以自己写一个（最多 12 字）"
                    aria-label="自定义年度关键词"
                    onChange={(e) => setKeywordDraft(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={!keywordDraft.trim() || keywordSaved}
                    onClick={() =>
                      onJournalPatch(
                        { keyword: keywordDraft.trim().slice(0, 12), keywordCustom: true },
                        `亲手写下 2026 年度关键词「${keywordDraft.trim().slice(0, 12)}」`
                      )
                    }
                  >
                    {keywordSaved && journal.keywordCustom ? '已选用' : '用这句'}
                  </button>
                </div>
              </div>

              <div className="define-block">
                <label className="act-label" htmlFor="year-wish-input">
                  ② 写一句给 2027 的话
                </label>
                <textarea
                  id="year-wish-input"
                  className="act-textarea"
                  rows={2}
                  maxLength={100}
                  value={yearWishDraft}
                  onChange={(e) => setYearWishDraft(e.target.value)}
                  placeholder="比如：明年也要把喜欢的事，认真做完。"
                />
                <div className="act-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={wishSaved}
                    onClick={() =>
                      onJournalPatch(
                        { yearWish: yearWishDraft.trim().slice(0, 100) },
                        yearWishDraft.trim() ? '写下了给 2027 的话' : '清空了给 2027 的话'
                      )
                    }
                  >
                    {wishSaved ? '寄语已保存' : '保存给 2027 的话'}
                  </button>
                </div>
              </div>

              <div className="define-block">
                <span className="act-label">③ 选一套海报配色（下方实时预览）</span>
                <div className="year-theme-chips" role="radiogroup" aria-label="年度海报配色">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={theme === 'aurora'}
                    className={theme === 'aurora' ? 'theme-chip active' : 'theme-chip'}
                    onClick={() =>
                      onJournalPatch({ reportTheme: 'aurora' }, '把年度海报配色换成「极光蓝」')
                    }
                  >
                    <i className="theme-dot aurora" aria-hidden="true" />
                    极光蓝
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={theme === 'gold'}
                    className={theme === 'gold' ? 'theme-chip active' : 'theme-chip'}
                    onClick={() =>
                      onJournalPatch({ reportTheme: 'gold' }, '把年度海报配色换成「暖金」')
                    }
                  >
                    <i className="theme-dot gold" aria-hidden="true" />
                    暖金
                  </button>
                </div>
              </div>

              <div className="define-block">
                <span className="act-label">④ 选一个年度板块（来自公开足迹的常逛板块）</span>
                {categoryOptions.length > 0 ? (
                  <div className="category-chips" role="radiogroup" aria-label="年度板块">
                    {categoryOptions.map((c) => {
                      const picked = activeCategory === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          role="radio"
                          aria-checked={picked}
                          className={picked ? 'category-chip active' : 'category-chip'}
                          onClick={() =>
                            onJournalPatch(
                              { selectedCategory: c.name },
                              `把「${c.name}」选为年度板块`
                            )
                          }
                        >
                          <span>{c.name}</span>
                          <em>{c.topicCount ? `${fmt(c.topicCount)} 个主题` : '常逛板块'}</em>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="act-hint">
                    {summaryState.loading
                      ? '公开足迹还在读取中，稍后会给出可选的年度板块。'
                      : '公开足迹里还没有可用的常逛板块；先保留默认，等社区公开统计返回后再来选。'}
                  </p>
                )}
              </div>

              <div className="define-block">
                <span className="act-label">⑤ 选一种年度颜色（海报、微卡片与档案徽章同步）</span>
                <div className="color-chips" role="radiogroup" aria-label="年度颜色">
                  {YEAR_COLORS.map((c) => {
                    const picked = activeColorId === c.id;
                    const rec = recommendedColor === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={picked}
                        className={picked ? 'color-chip active' : 'color-chip'}
                        style={{ ['--chip-color' as string]: c.color }}
                        title={c.hint}
                        onClick={() =>
                          onJournalPatch(
                            { yearColor: c.id },
                            `把年度颜色换成「${c.label}」`
                          )
                        }
                      >
                        <i aria-hidden="true" />
                        <span>{c.label}</span>
                        {rec && <em>数据推荐</em>}
                      </button>
                    );
                  })}
                </div>
              </div>
                </div>
              )}

              <div className="annual-picks" aria-label="我的年度之最">
                <span className="annual-picks-title">我的年度之最 · 五项都已写进你的年报</span>
                <ul>
                  <li>
                    <span>年度关键词</span>
                    <b>「{effectiveKeyword}」</b>
                  </li>
                  <li>
                    <span>年度代表数字</span>
                    <b>
                      {effectiveStat.label} {effectiveStat.value} {effectiveStat.unit}
                    </b>
                  </li>
                  <li>
                    <span>年度板块</span>
                    <b>{activeCategory || '还没有选择'}</b>
                  </li>
                  <li>
                    <span>年度最想感谢的人</span>
                    <b>
                      {journal.thankedUsername ? `@${journal.thankedUsername}` : '还没有选择'}
                    </b>
                  </li>
                  <li>
                    <span>年度颜色</span>
                    <b style={{ color: activeColorDef.color }}>
                      <i style={{ background: activeColorDef.color }} aria-hidden="true" />
                      {activeColorDef.label}
                    </b>
                  </li>
                </ul>
              </div>

              <div
                className={`year-live-preview ${theme}${sealVariant ? ' has-seal' : ''}`}
                aria-label="年度海报实时预览"
              >
                <span className="preview-year-band" aria-hidden="true" />
                <span className="preview-tag">
                  实时预览 · {theme === 'gold' ? '暖金' : '极光蓝'} · {clock.year}
                </span>
                <p className="preview-kicker">MY {clock.year} COMMUNITY YEARBOOK</p>
                <b className="preview-keyword">「{effectiveKeyword}」</b>
                <p className="preview-stat">
                  年度代表数字 · {effectiveStat.label} {effectiveStat.value} {effectiveStat.unit}
                  {selectedStat ? '' : '（默认）'}
                </p>
                {effectiveConvert && <p className="preview-convert">换算 · {effectiveConvert}</p>}
                <p className="preview-picks">
                  年度板块 · {activeCategory || '待选择'} ｜ 年度颜色 · {activeColorDef.label}
                </p>
                {sealVariant && yearTitle && (
                  <p className="preview-title">年度称号 · {yearTitle.label}</p>
                )}
                <p className="preview-wish">
                  {journal.yearWish.trim()
                    ? `写给 2027：“${journal.yearWish.trim()}”`
                    : `圣诞愿望：“${ornament?.blessing ?? ownBlessing}”`}
                </p>
                <div className="preview-foot">
                  <span>{profile.name}</span>
                  <span>
                    {fmt(year.joinedDays)} 天 · {fmt(year.readHours)} 小时
                  </span>
                </div>
                {sealVariant && (
                  <SealBadge variant={sealVariant} size={58} className="preview-seal" />
                )}
              </div>

              <div className="year-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onGenerateYearReport(profile, ownBlessing, theme, 'long', titleExtra)}
                  disabled={yearBusy}
                >
                  {yearBusy ? (
                    '正在冲印…'
                  ) : (
                    <>
                      <DownloadIcon />
                      生成年度长图 9:16
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => onGenerateYearReport(profile, ownBlessing, theme, 'summary', titleExtra)}
                  disabled={yearBusy}
                >
                  生成摘要海报 3:4
                </button>
                <button
                  type="button"
                  className="btn btn-ghost year-cert-btn"
                  onClick={() => setCertOpen(true)}
                >
                  预览年度藏品
                </button>
              </div>
              {certOpen &&
                typeof document !== 'undefined' &&
                createPortal(
                  <div className="cert-mask" role="presentation" onClick={() => setCertOpen(false)}>
                    <div
                      className="cert-modal"
                      role="dialog"
                      aria-modal="true"
                      aria-label="2026 年度藏品预览"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="cert-close"
                        aria-label="关闭年度藏品预览"
                        onClick={() => setCertOpen(false)}
                      >
                        ×
                      </button>
                      <span className="cert-kicker">MY 2026 COLLECTION · 年度藏品预览</span>
                      <b className="cert-title">「{effectiveKeyword}」</b>
                      <p className="cert-sub">
                        {profile.name} 的 2026 年度藏品 · {fmt(totalTraces)} 道痕迹 · {moments.length} 个时刻
                      </p>
                      <div className="cert-grid">
                        <div className="cert-tile cert-tile-wide">
                          <span>年度代表数字</span>
                          <b>
                            {effectiveStat.value}
                            <em>{effectiveStat.unit}</em>
                          </b>
                          <i>{effectiveStat.label}</i>
                          {effectiveConvert && <small>换算 · {effectiveConvert}</small>}
                          {effectiveCohortStat && (
                            <small>
                              超过公开样本 {fmtPercentile(effectiveCohortStat.percentile)}% · 第 {fmt(effectiveCohortStat.rank)} / {fmt(effectiveCohortStat.sampleSize)} 名
                            </small>
                          )}
                        </div>
                        <div className="cert-tile">
                          <span>年度板块</span>
                          <b>{activeCategory || '待选择'}</b>
                        </div>
                        <div className="cert-tile">
                          <span>年度颜色</span>
                          <b style={{ color: activeColorDef.color }}>
                            <i style={{ background: activeColorDef.color }} aria-hidden="true" />
                            {activeColorDef.label}
                          </b>
                        </div>
                        <div className="cert-tile">
                          <span>年度最想感谢的人</span>
                          <b>{journal.thankedUsername ? `@${journal.thankedUsername}` : '还没有选择'}</b>
                        </div>
                        <div className="cert-tile">
                          <span>年度称号</span>
                          <b>{sealVariant && yearTitle ? yearTitle.label : '？？？'}</b>
                          <small>
                            {sealVariant && yearTitle
                              ? `${yearTitle.tierLabel} · 样本第 ${fmt(yearTitle.rank)} 名`
                              : '盖下 2026 年报印章后揭晓'}
                          </small>
                        </div>
                        <div className="cert-tile">
                          <span>2026 年报印章</span>
                          <b>
                            {sealVariant
                              ? sealVariant === 'all-lit'
                                ? '全亮隐藏款'
                                : '五幕完成'
                              : '待盖章'}
                          </b>
                          <small>
                            {sealVariant
                              ? '已收进「我的圣诞档案 · 年报徽章」'
                              : '走完五幕并在第五幕盖章'}
                          </small>
                        </div>
                      </div>
                      <p className="cert-wish">
                        {journal.yearWish.trim()
                          ? `写给 2027：“${journal.yearWish.trim()}”`
                          : `圣诞愿望：“${ornament?.blessing ?? ownBlessing}”`}
                      </p>
                      <div className="cert-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={yearBusy}
                          onClick={() => onGenerateYearReport(profile, ownBlessing, theme, 'long', titleExtra)}
                        >
                          {yearBusy ? '正在冲印…' : '下载年度长图 9:16'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={yearBusy}
                          onClick={() => onGenerateYearReport(profile, ownBlessing, theme, 'summary', titleExtra)}
                        >
                          下载摘要海报 3:4
                        </button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCertOpen(false)}>
                          返回继续编辑
                        </button>
                      </div>
                      <p className="cert-note">
                        这里只是藏品清单预览；完整版式、二维码与头像由海报生成器输出，下载会随当前年度颜色与印章一起带上。
                      </p>
                    </div>
                  </div>,
                  document.body
                )}
              <div className="seal-panel" aria-label="2026 年报印章">
                {sealVariant ? (
                  <div className="seal-earned">
                    <SealBadge variant={sealVariant} size={86} />
                    <div className="seal-earned-main">
                      <b>
                        {sealVariant === 'all-lit'
                          ? '2026 年报印章 · 全亮隐藏款'
                          : '2026 年报印章 · 五幕完成'}
                      </b>
                      <p>
                        已收进「我的圣诞档案 · 年报徽章」。
                        {sealVariant === 'standard' && allLit
                          ? '你点亮了七类痕迹，现在可以升级为隐藏款。'
                          : sealVariant === 'standard'
                            ? '七类痕迹全部点亮并重新盖章，可以解锁隐藏款。'
                            : '七类痕迹全亮——这是只在今年出现的隐藏款。'}
                      </p>
                    </div>
                    {sealVariant === 'standard' && allLit && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm seal-upgrade-btn"
                        onClick={stampSeal}
                      >
                        升级为全亮隐藏款
                      </button>
                    )}
                  </div>
                ) : allActsVisited ? (
                  <div className="seal-ready">
                    <div>
                      <b>五幕已走完，盖下属于你的 2026 年报印章</b>
                      <p>
                        {allLit
                          ? '七类痕迹全部点亮——将会得到限定隐藏款「全亮隐藏款」！'
                          : '走完五幕即可盖章；如果先在第一幕点亮全部七类痕迹，会解锁隐藏款。'}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm seal-stamp-btn"
                      onClick={stampSeal}
                    >
                      盖下 2026 年报印章
                    </button>
                  </div>
                ) : (
                  <div className="seal-locked">
                    <span>
                      年报印章待解锁 · 已走过 {journal.visitedActs.length} / 5 幕
                    </span>
                    <button type="button" className="link-btn" onClick={() => goAct(0)}>
                      回第一幕把五幕走完
                    </button>
                  </div>
                )}
              </div>
              {yearTitle && (
                <div
                  className={sealVariant ? 'year-title-card revealed' : 'year-title-card locked'}
                  aria-live="polite"
                  aria-label="2026 年度称号"
                >
                  {sealVariant ? (
                    <>
                      <span className="year-title-kicker">
                        2026 年度称号 · 来自 {fmt(yearTitle.sampleSize)} 位公开样本伙伴
                      </span>
                      <b className="year-title-label">{yearTitle.label}</b>
                      <p className="year-title-verdict">{yearTitle.verdict}</p>
                      <span className="year-title-tier">
                        {yearTitle.tierLabel} · 第 {fmt(yearTitle.rank)} / {fmt(yearTitle.sampleSize)} 名
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="year-title-kicker">2026 年度称号 · 尚未揭晓</span>
                      <b className="year-title-label locked">？？？</b>
                      <p className="year-title-verdict">
                        盖下 2026 年报印章，揭晓你在公开样本里最像你的那个称号。
                      </p>
                    </>
                  )}
                </div>
              )}
              <p className="journey-hint">
                两张海报都会带上你选的关键词、代表数字、年度板块与年度颜色、给 2027 的话与二维码（盖章后还会带上年度称号）；手机端优先调起系统分享，桌面端下载 PNG。
              </p>
            </>
          )}

          <div className="micro-export" aria-label="年度微卡片与关键词卡">
            <div className="micro-export-copy">
              <b>{act === 4 ? '把这一幕或年度关键词带走' : '把这一幕收进纪念册'}</b>
              <span>
                {act === 4
                  ? '微卡片只带第五幕；关键词卡 1:1 / 4:5 只带年度关键词与一枚代表数字。'
                  : '每幕一张 4:5 微卡片，只带这一幕的数据与一句话。'}
              </span>
            </div>
            <div className="micro-export-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm act-micro-btn"
                disabled={yearBusy}
                onClick={() => exportActCard(act)}
              >
                生成这一幕微卡片 4:5
              </button>
              {act === 4 && (
                <>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm keyword-card-btn"
                    disabled={yearBusy}
                    onClick={() => exportKeywordCard('1:1')}
                  >
                    生成关键词卡 1:1
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm keyword-card-btn"
                    disabled={yearBusy}
                    onClick={() => exportKeywordCard('4:5')}
                  >
                    生成关键词卡 4:5
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="journey-nav">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={act === 0}
            onClick={() => goAct(act - 1)}
          >
            上一幕
          </button>
          {act < 4 ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => goAct(act + 1)}>
              下一幕：{ACTS[act + 1].label}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                const el = document.getElementById('year-full-data');
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              看完整数据 ↓
            </button>
          )}
        </div>
      </section>

      {/* --------------------------- 完整数据（累计口径） --------------------------- */}
      <div id="year-full-data" className="year-full-data">
        <p className="year-data-note">
          以下为截至 {dateLabel} 的账号累计公开足迹（不是单年增量），作为五幕年报的背景资料。
        </p>

        <div className="year-stats">
          {tiles.map((t) => (
            <div className="year-stat" key={t.label}>
              <span className="year-stat-label">{t.label}</span>
              <b>
                {t.value}
                {t.unit && <em>{t.unit}</em>}
              </b>
              <i>{t.sub}</i>
            </div>
          ))}
        </div>

        {facts.length > 0 && (
          <div className="year-facts">
            {facts.map((f) => (
              <span className="year-fact" key={f.k}>
                {f.k}
                <b>{f.v}</b>
              </span>
            ))}
          </div>
        )}

        <section className="year-block">
          <h4 className="year-h">
            <i aria-hidden="true" />
            与社区同行
          </h4>
          <p className="year-line">
            社区已走过 <b>{fmt(year.communityDays)}</b> 天，你陪它走了 <b>{fmt(year.joinedDays)}</b> 天。
          </p>
          <div className="year-bar" aria-hidden="true">
            <i style={{ width: `${Math.max(2, year.journeyShare)}%` }} />
          </div>
          <div className="year-bar-meta">
            <span>
              占社区历史的 <b>{year.journeyShare}%</b>
            </span>
            <span>今天是树的第 {fmt(year.communityDays)} 天</span>
          </div>
          <div className="year-minis">
            <div>
              <span>社区伙伴</span>
              <b>{fmt(overview.stats.users)}</b>
            </div>
            <div>
              <span>主题帖</span>
              <b>{fmt(overview.stats.topics)}</b>
            </div>
            <div>
              <span>累计点赞</span>
              <b>{fmt(overview.stats.likes)}</b>
            </div>
          </div>
        </section>

        <section id="year-compare" className="year-compare" aria-label="双人公开足迹对照">
          <h4 className="year-h">
            <i aria-hidden="true" />
            双人公开足迹对照
          </h4>
          <p className="compare-lead">
            输入一位社区伙伴的昵称，只对照公开累计足迹（加入天数、公开到访、读帖、逛主题、送出与收获赞、回复、被采纳）。
            不读取 TA 的本机参与记录——这是公开足迹对照，<b>不是联合年报</b>。
          </p>
          <form
            className="compare-form"
            onSubmit={(e) => {
              e.preventDefault();
              void runCompare(compareName);
            }}
          >
            <input
              id="compare-nick-input"
              className="text-input"
              value={compareName}
              onChange={(e) => setCompareName(e.target.value)}
              placeholder="输入社区伙伴昵称，例如 TRAE-小阳"
              autoComplete="off"
              spellCheck={false}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={compareBusy}>
              {compareBusy ? '正在对照…' : '开始对照'}
            </button>
          </form>
          {compareSuggestions.length > 0 && (
            <div className="suggest-row compare-suggest">
              <span className="suggest-label">公开足迹里出现过的伙伴：</span>
              {compareSuggestions.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    setCompareName(name);
                    void runCompare(name);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {compareError && <p className="form-error">{compareError}</p>}
          {compareResult && otherYear && (
            <div className="compare-board">
              <div className="compare-pair">
                <div className="compare-person">
                  <img
                    className="avatar avatar-md ring-gold"
                    src={profile.avatar}
                    alt={profile.name}
                    draggable={false}
                  />
                  <b>{profile.name}</b>
                  <span>@{profile.username}</span>
                  <em>我</em>
                </div>
                <span className="compare-vs" aria-hidden="true">
                  VS
                </span>
                <div className="compare-person">
                  <img
                    className="avatar avatar-md"
                    src={compareResult.profile.avatar}
                    alt={compareResult.profile.name}
                    draggable={false}
                  />
                  <b>{compareResult.profile.name}</b>
                  <span>@{compareResult.profile.username}</span>
                  <em>社区伙伴</em>
                </div>
              </div>
              {(compareResult.restricted || compareResult.unavailable) && (
                <p className="year-hint">
                  {compareResult.restricted
                    ? 'TA 在社区隐私设置里隐藏了部分公开统计，缺失项以「—」表示。'
                    : '暂时没取到 TA 的公开足迹补充数据，缺失项以「—」表示。'}
                </p>
              )}
              <div className="compare-rows" role="table" aria-label="公开足迹对照">
                {compareDefs.map((d) => {
                  const max = Math.max(d.left ?? 0, d.right ?? 0);
                  const lp =
                    max > 0 && d.left != null ? Math.max(4, Math.round((d.left / max) * 100)) : 0;
                  const rp =
                    max > 0 && d.right != null ? Math.max(4, Math.round((d.right / max) * 100)) : 0;
                  return (
                    <div className="compare-row" role="row" key={d.key}>
                      <div className="compare-row-vals">
                        <b>{fmtCell(d.left, d.unit)}</b>
                        <span>{d.label}</span>
                        <b>{fmtCell(d.right, d.unit)}</b>
                      </div>
                      <div className="compare-bars" aria-hidden="true">
                        <div className="compare-bar left">
                          <i style={{ width: `${lp}%` }} />
                        </div>
                        <div className="compare-bar right">
                          <i style={{ width: `${rp}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="compare-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm compare-card-btn"
                  disabled={yearBusy}
                  onClick={exportCompareCard}
                >
                  {yearBusy ? '正在冲印…' : '生成双人对照卡 4:5'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setCompareResult(null);
                    setCompareError(null);
                    setCompareName('');
                  }}
                >
                  清除对照
                </button>
              </div>
              <p className="compare-note">
                双人对照卡只含上面的公开累计足迹，不是联合年报；{compareResult.profile.name} 的挂球、星愿与关键词属于 TA 自己的本机记录，这里看不到。
              </p>
            </div>
          )}
          <p className="journey-hint compare-hint">
            建议先给 TA 点一颗星或生成感谢卡，再邀 TA 来领自己的年报。
          </p>
        </section>

        <div className="year-share">
          <div className="year-share-text">
            <b>把这份年报晒给社区</b>
            <span>
              复制带 {clock.year} 年关键词与 #圣诞VibeCoding 的文案，去社区发帖，让更多伙伴来领自己的五幕年报。
            </span>
          </div>
          <div className="year-share-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onCopyYearText(profile)}
            >
              <CopyIcon />
              复制晒年报文案
            </button>
            <a className="btn btn-ghost btn-sm" href={postUrl} target="_blank" rel="noreferrer">
              去社区发帖
              <ArrowIcon />
            </a>
          </div>
        </div>

        <div className="year-actions">
          <button type="button" className="btn btn-ghost btn-xs" onClick={reset}>
            <SearchIcon />
            换个人看看
          </button>
          <button type="button" className="btn btn-ghost btn-xs" onClick={onOpenHang}>
            打开挂饰编辑器
          </button>
        </div>

        <p className="year-foot">
          社区数据来自 forum.trae.cn 公开资料，截至 {fmtTime(overview.fetchedAt)}；本机痕迹只保存在你的浏览器里。
        </p>
      </div>
    </div>
    {cinemaOpen && (
      <YearCinema
        slides={cinemaSlides}
        index={cinemaIndex}
        onIndex={setCinemaIndex}
        onClose={() => setCinemaOpen(false)}
        theme={theme}
        accent="#32f08c"
      />
    )}
    </>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5l2.5 6.2 6.7.5-5.1 4.3 1.6 6.5L12 16.6 6.3 20l1.6-6.5L2.8 9.2l6.7-.5L12 2.5z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="8" width="12" height="12" rx="2.5" />
      <path d="M16 8V6.5A2.5 2.5 0 0013.5 4h-7A2.5 2.5 0 004 6.5v7A2.5 2.5 0 006.5 16H8" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5-11-6.5z" />
    </svg>
  );
}