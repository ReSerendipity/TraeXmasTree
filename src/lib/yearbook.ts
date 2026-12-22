import type { CohortDimKey, CohortDimStat, OverviewStats, UserProfile, UserSummaryCohort, YearJournal } from '../types';
import { daysSince, fmtDate } from './format';

const TZ = 'Asia/Shanghai';

interface CalParts {
  y: number;
  m: number;
  d: number;
}

/** 把 ISO 时间换算到北京时间（Asia/Shanghai）的日历日 */
function calendarParts(iso: string | null | undefined): CalParts | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return null;
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    const y = get('year');
    const m = get('month');
    const d = get('day');
    if (!y || !m || !d) return null;
    return { y, m, d };
  } catch {
    return null;
  }
}

function isLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

/** 年报页眉用：今年走到了第几天 / 圣诞倒计时 */
export interface YearClock {
  year: number;
  dayOfYear: number;
  daysInYear: number;
  yearPercent: number;
  daysToXmas: number;
  xmasLabel: string;
}

export function buildYearClock(refIso: string): YearClock {
  const cal = calendarParts(refIso) ?? calendarParts(new Date().toISOString())!;
  const { y, m, d } = cal;
  const start = Date.UTC(y, 0, 1);
  const today = Date.UTC(y, m - 1, d);
  const dayOfYear = Math.round((today - start) / 86_400_000) + 1;
  const daysInYear = isLeap(y) ? 366 : 365;
  const yearPercent = Math.max(0, Math.min(100, Math.round((dayOfYear / daysInYear) * 1000) / 10));
  const xmas = Date.UTC(y, 11, 25);
  const daysToXmas = Math.round((xmas - today) / 86_400_000);
  let xmasLabel: string;
  if (daysToXmas > 0) xmasLabel = `距圣诞还有 ${daysToXmas} 天`;
  else if (daysToXmas === 0) xmasLabel = '今天就是圣诞节';
  else xmasLabel = '圣诞已过，新年将至';
  return { year: y, dayOfYear, daysInYear, yearPercent, daysToXmas, xmasLabel };
}

/** 社区年报的派生换算（全部来自公开统计，不写死） */
export interface CommunityYear {
  siteDays: number;
  startLabel: string;
  avgUsers: number;
  avgPosts: number;
  avgLikes: number;
  weekAvgUsers: number;
  weekAvgPosts: number;
  weekAvgLikes: number;
  /** 每个主题帖平均有多少篇帖子与回复 */
  perTopicPosts: number;
  /** 每个主题帖平均收到多少次点赞 */
  perTopicLikes: number;
  /** 近 30 天活跃用户占全体注册用户的比例（%） */
  activeRate: number;
  /** 人均累计点赞次数 */
  likesPerUser: number;
  /** 按建站日均节奏，平均每隔多少秒出现一篇新帖子（数据不足时为 null） */
  secPerPost: number | null;
  /** 按建站日均节奏，平均每隔多少秒送出一次点赞 */
  secPerLike: number | null;
}

export function buildCommunityYear(stats: OverviewStats, fetchedAt: string): CommunityYear {
  const siteDays = daysSince(stats.siteCreatedAt, fetchedAt);
  const days = Math.max(1, siteDays);
  const startLabel = stats.siteCreatedAt ? fmtDate(stats.siteCreatedAt).replace(/\//g, '.') : '—';
  const avgUsers = Math.round(stats.users / days);
  const avgPosts = Math.round(stats.posts / days);
  const avgLikes = Math.round(stats.likes / days);
  const perTopicPosts = stats.topics > 0 ? stats.posts / stats.topics : 0;
  const perTopicLikes = stats.topics > 0 ? stats.likes / stats.topics : 0;
  const activeRate = stats.users > 0 ? (stats.active30 / stats.users) * 100 : 0;
  const likesPerUser = stats.users > 0 ? stats.likes / stats.users : 0;
  const secPerPost = stats.posts > 0 && siteDays > 0 ? (86_400 * siteDays) / stats.posts : null;
  const secPerLike = stats.likes > 0 && siteDays > 0 ? (86_400 * siteDays) / stats.likes : null;
  return {
    siteDays,
    startLabel,
    avgUsers,
    avgPosts,
    avgLikes,
    weekAvgUsers: Math.round(stats.users7d / 7),
    weekAvgPosts: Math.round(stats.posts7d / 7),
    weekAvgLikes: Math.round(stats.likes7d / 7),
    perTopicPosts,
    perTopicLikes,
    activeRate,
    likesPerUser,
    secPerPost,
    secPerLike,
  };
}

/** 「我的年度报告」的派生数字（全部可追溯到 /api/user 返回的公开字段） */
export interface PersonalYear {
  joinedDays: number;
  joinDate: string;
  readHours: number;
  /** 加入以来平均每天阅读多少分钟 */
  dailyReadMinutes: number;
  badgeCount: number;
  score: number | null;
  trustLevel: number | null;
  profileViews: number | null;
  lastSeenLabel: string;
  /** 社区从建站到今天走过了多少天 */
  communityDays: number;
  /** 你的天数占社区历史的百分比（0–100，保留 1 位小数） */
  journeyShare: number;
}

export function buildPersonalYear(
  profile: UserProfile,
  stats: OverviewStats,
  fetchedAt: string
): PersonalYear {
  const joinedDays = profile.joinedDays ?? daysSince(profile.joinedAt, fetchedAt);
  const communityDays = daysSince(stats.siteCreatedAt, fetchedAt);
  const shareRaw = communityDays > 0 ? (joinedDays / communityDays) * 100 : 0;
  const journeyShare = Math.max(0, Math.min(100, Math.round(shareRaw * 10) / 10));
  const dailyReadMinutes = joinedDays > 0 ? Math.round((profile.readHours * 60) / joinedDays) : 0;
  const joinDate = profile.joinedAt ? fmtDate(profile.joinedAt).replace(/\//g, '.') : '—';
  const lastSeenLabel = profile.lastSeenAt ? fmtDate(profile.lastSeenAt).replace(/\//g, '.') : '';
  return {
    joinedDays,
    joinDate,
    readHours: profile.readHours,
    dailyReadMinutes,
    badgeCount: profile.badgeCount,
    score: profile.score,
    trustLevel: profile.trustLevel,
    profileViews: profile.profileViews,
    lastSeenLabel,
    communityDays,
    journeyShare,
  };
}

/** 一位数保留一位小数，用于“每个主题帖平均 xx”等文案 */
export function oneDecimal(n: number): string {
  if (!Number.isFinite(n)) return '—';
  return (Math.round(n * 10) / 10).toLocaleString('zh-CN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

/* ------------------------------ V8：年度公开样本 ------------------------------ */
/*
 * 数据来源：scripts/collectCohort.mjs 采集的 forum.trae.cn 公开用户目录「年度」统计（server/data/cohort.json）。
 * 口径：样本是 9 个年度榜单（每维度可翻页范围）按用户名去重合并的结果，偏向活跃伙伴；
 * 所有百分位 / 排名都只代表「这份公开样本内」，不冒称全站。
 */

/** 年度代表数字（公开足迹类）→ cohort 维度字段 */
const COHORT_DIM_BY_STAT_KEY: Record<string, CohortDimKey> = {
  'public:days': 'daysVisited',
  'public:postsRead': 'postsReadCount',
  'public:topicsEntered': 'topicsEntered',
  'public:likesGiven': 'likesGiven',
  'public:likesReceived': 'likesReceived',
  'public:postsCount': 'postCount',
};

/** 百分位展示：整数不带小数，其余保留一位（如 99.7） */
export function fmtPercentile(p: number): string {
  if (!Number.isFinite(p)) return '—';
  return Number.isInteger(p) ? String(p) : (Math.round(p * 10) / 10).toFixed(1);
}

/** 某个「年度代表数字」选项在样本里的百分位 / 排名；本机类选项或没有样本时返回 null */
export function cohortStatForStatKey(
  statKey: string,
  cohort: UserSummaryCohort | null | undefined
): CohortDimStat | null {
  if (!cohort?.dims) return null;
  const dim = COHORT_DIM_BY_STAT_KEY[statKey];
  if (!dim) return null;
  return cohort.dims[dim] ?? null;
}

export type YearTitleTier = 'top5' | 'top20' | 'above' | 'steady';

/** V8：年度称号——由样本内百分位最高的那一项公开足迹推导，不写死、不编造 */
export interface YearTitle {
  /** 称号，如「夜读淘金者」 */
  label: string;
  dim: CohortDimKey;
  /** 这一维度的说法，如「读过的帖子」 */
  dimLabel: string;
  percentile: number;
  rank: number;
  sampleSize: number;
  tier: YearTitleTier;
  tierLabel: string;
  verdict: string;
}

const YEAR_TITLE_DEFS: Record<CohortDimKey, { label: string; dimLabel: string }> = {
  postsReadCount: { label: '夜读淘金者', dimLabel: '读帖数' },
  daysVisited: { label: '常驻看馆人', dimLabel: '到访天数' },
  likesGiven: { label: '不吝鼓掌的人', dimLabel: '送出的赞' },
  likesReceived: { label: '被看见的发光体', dimLabel: '收获的赞' },
  postCount: { label: '认真回信的人', dimLabel: '回复数' },
  topicsEntered: { label: '展馆漫游家', dimLabel: '逛过的主题数' },
  topicCount: { label: '话题点灯人', dimLabel: '发起的主题数' },
  solvedCount: { label: '把问题接住的人', dimLabel: '被采纳的解答数' },
};

function tierOf(percentile: number): { tier: YearTitleTier; tierLabel: string } {
  if (percentile >= 95) return { tier: 'top5', tierLabel: '样本前 5%' };
  if (percentile >= 80) return { tier: 'top20', tierLabel: '样本前 20%' };
  if (percentile >= 50) return { tier: 'above', tierLabel: '样本前一半' };
  return { tier: 'steady', tierLabel: '从容同路' };
}

/**
 * 由年度样本（cohort）推导「2026 年度称号」：
 * - 取样本内百分位最高的公开足迹维度；并列时取样本内排名更靠前的
 * - 没有样本 / 隐藏统计 → 返回 null（前端不显示称号，绝不编造）
 */
export function buildYearTitle(cohort: UserSummaryCohort | null | undefined): YearTitle | null {
  if (!cohort?.dims) return null;
  const entries = (Object.entries(cohort.dims) as Array<[CohortDimKey, CohortDimStat | undefined]>)
    .filter((e): e is [CohortDimKey, CohortDimStat] =>
      !!e[1] && Number.isFinite(e[1].percentile) && e[1].sampleSize > 0
    )
    .sort((a, b) => b[1].percentile - a[1].percentile || a[1].rank - b[1].rank);
  if (!entries.length) return null;
  const [dim, stat] = entries[0];
  const def = YEAR_TITLE_DEFS[dim] ?? { label: '认真走过 2026 的人', dimLabel: '公开足迹' };
  const { tier, tierLabel } = tierOf(stat.percentile);
  const n = stat.sampleSize.toLocaleString('zh-CN');
  const verdictByTier: Record<YearTitleTier, string> = {
    top5: `在 ${n} 位公开样本伙伴里，你的「${def.dimLabel}」排第 ${stat.rank} 名——「${def.label}」。`,
    top20: `在 ${n} 位公开样本伙伴里，你的「${def.dimLabel}」排第 ${stat.rank} 名，稳居前 20%——「${def.label}」。`,
    above: `在 ${n} 位公开样本伙伴里，你的「${def.dimLabel}」排第 ${stat.rank} 名，超过 ${fmtPercentile(stat.percentile)}% 的伙伴——「${def.label}」。`,
    steady: `在 ${n} 位公开样本伙伴里，你的「${def.dimLabel}」不在前排，但你依然在场——「${def.label}」。`,
  };
  return {
    label: def.label,
    dim,
    dimLabel: def.dimLabel,
    percentile: stat.percentile,
    rank: stat.rank,
    sampleSize: stat.sampleSize,
    tier,
    tierLabel,
    verdict: verdictByTier[tier],
  };
}

/* ------------------------------ V9：2026 的时刻 ------------------------------ */

export interface YearMoment {
  key: 'first' | 'last' | 'gift' | 'seal';
  label: string;
  /** 形如「12月21日 21:00」 */
  time: string;
  note: string;
}

const MOMENT_TZ = 'Asia/Shanghai';

function fmtMomentTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return null;
  try {
    const parts = new Intl.DateTimeFormat('zh-CN', {
      timeZone: MOMENT_TZ,
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
    const month = get('month');
    const day = get('day');
    const hour = get('hour');
    const minute = get('minute');
    if (!month || !day || !hour || !minute) return null;
    return `${month}月${day}日 ${hour}:${minute}`;
  } catch {
    return null;
  }
}

/**
 * V9：「2026 的时刻」——只用本机日志里真实存在的时间戳（首次到访 / 最近到访 / 第一颗星愿 / 盖章时刻），
 * 没有的时间戳直接不出，不补造。
 */
export function buildYearMoments(journal: YearJournal): YearMoment[] {
  const out: YearMoment[] = [];
  const first = fmtMomentTime(journal.firstVisitAt);
  if (first) out.push({ key: 'first', label: '第一次来到树下', time: first, note: '故事从这里开始' });
  const last = fmtMomentTime(journal.lastVisitAt);
  if (last && journal.lastVisitAt !== journal.firstVisitAt) {
    out.push({ key: 'last', label: '最近一次回来', time: last, note: '树还亮着，等你再来' });
  }
  const giftTimes = Object.values(journal.giftLog)
    .map((t) => new Date(t).getTime())
    .filter((t) => Number.isFinite(t));
  if (giftTimes.length) {
    const earliest = fmtMomentTime(new Date(Math.min(...giftTimes)).toISOString());
    if (earliest) out.push({ key: 'gift', label: '第一颗星愿亮起', time: earliest, note: '把心意挂上树的那一刻' });
  }
  const seal = fmtMomentTime(journal.sealAt);
  if (seal) {
    out.push({
      key: 'seal',
      label: '盖下 2026 年报印章',
      time: seal,
      note: journal.sealVariant === 'all-lit' ? '七类痕迹全亮 · 限定隐藏款' : '五幕完成 · 已收进档案',
    });
  }
  return out.slice(0, 4);
}