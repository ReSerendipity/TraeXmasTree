export interface CommunityUser {
  id: number;
  username: string;
  name: string;
  title: string;
  avatar: string;
}

export interface OverviewStats {
  users: number;
  posts: number;
  topics: number;
  likes: number;
  active30: number;
  usersToday: number;
  postsToday: number;
  likesToday: number;
  users7d: number;
  posts7d: number;
  likes7d: number;
  siteCreatedAt: string | null;
  title: string;
}

export interface Overview {
  fetchedAt: string;
  source: string;
  cached?: boolean;
  stats: OverviewStats;
  users: CommunityUser[];
}

export interface TaggedTopic {
  id: number;
  title: string;
  slug: string;
  postsCount: number;
  replyCount: number;
  createdAt: string;
  excerpt: string;
  views: number | null;
  likeCount: number | null;
  lastPoster: string | null;
  category: string | null;
  url: string;
}

export interface TaggedResult {
  fetchedAt: string;
  source: string;
  cached?: boolean;
  tag: {
    id: number;
    name: string;
    slug: string;
    path: string;
    url: string;
    topicCount: number;
  };
  topics: TaggedTopic[];
  activityUrl: string;
  categoryUrl: string;
}

export interface TopicDetail {
  id: number;
  title: string;
  postsCount: number;
  replyCount: number;
  views: number | null;
  likeCount: number | null;
  createdAt: string;
  category: string | null;
  excerpt: string;
  url: string;
  poster: { username: string; name: string; avatar: string } | null;
}

export interface UserProfile {
  username: string;
  name: string;
  title: string;
  avatar: string;
  joinedAt?: string | null;
  lastSeenAt?: string | null;
  joinedDays: number | null;
  trustLevel: number | null;
  badgeCount: number;
  readHours: number;
  score: number | null;
  profileViews: number | null;
  source?: string;
}

export type OrnamentFrame = 'halo' | 'snow' | 'bell' | 'bow';

export interface MeOrnament {
  profile: UserProfile;
  blessing: string;
  frame: OrnamentFrame;
}

export type GiftMood = 'thanks' | 'xmas' | 'cheer' | 'miss';

export interface GiftStarState {
  id: string;
  profile: UserProfile;
  blessing: string;
  mood: GiftMood;
}

export type PickData =
  | { kind: 'avatar'; user: CommunityUser }
  | { kind: 'topic'; topic: TaggedTopic }
  | { kind: 'me' }
  | { kind: 'gift'; id: string }
  | { kind: 'star' }
  | { kind: 'giftbox'; id: number };

export type Selected = PickData | null;

export type ViewMode = 'data' | 'works';

/** 本机生成记录（我的圣诞档案 → 最近生成） */
export interface ArchiveHistoryItem {
  id: string;
  label: string;
  at: string;
}

/** 社区公开足迹（来自 /u/{name}/summary.json，用于年报第 4 幕作佐证） */
export interface UserSummary {
  daysVisited: number | null;
  postsReadCount: number | null;
  topicsEntered: number | null;
  likesGiven: number | null;
  likesReceived: number | null;
  topicCount: number | null;
  postCount: number | null;
  solvedCount: number | null;
  topCategories: Array<{ name: string; topicCount: number; postCount: number }>;
  mostLikedUsers: Array<{ username: string; name: string; count: number }>;
  mostRepliedUsers: Array<{ username: string; name: string; count: number }>;
  mostLikedByUsers: Array<{ username: string; name: string; count: number }>;
}

/** 本机参与痕迹（只存在浏览器 localStorage，不上传） */
export interface YearJournalEvent {
  type: string;
  label: string;
  at: string;
}

export interface YearJournal {
  version: 1;
  firstVisitAt: string;
  lastVisitAt: string;
  visitDays: string[];
  litTreeCount: number;
  storyChapters: number[];
  storyCompleted: number;
  storyAutoUsed: number;
  worksViewed: number[];
  ornamentHangs: number;
  ornamentEdits: number;
  giftLog: Record<string, string>;
  shareCards: number;
  giftCards: number;
  yearReports: number;
  keyword: string;
  keywordCustom: boolean;
  yearWish: string;
  selectedStatKey: string;
  selectedStat: YearStatOption | null;
  thankedUsername: string;
  reportTheme: YearReportThemeValue;
  /** V6：年度板块 / 年度颜色（年度之最） */
  selectedCategory: string;
  yearColor: '' | YearColorId;
  /** V6：走完五幕解锁的 2026 年报印章；all-lit 为七类痕迹全亮的隐藏款 */
  sealAt: string;
  sealVariant: '' | 'standard' | 'all-lit';
  visitedActs: number[];
  /** V6：微卡片 / 关键词卡 / 感谢卡 / 双人对照卡生成次数 */
  microCards: number;
  lastJourneyAct: number;
  events: YearJournalEvent[];
}

export type YearReportThemeValue = '' | 'aurora' | 'gold';

/** V6：年度颜色（年度之最之一，不改变海报底色的极光蓝/暖金，只作为身份色与色带） */
export type YearColorId = 'aurora' | 'gold' | 'pine' | 'dusk';

/** 年报里可被用户选为「年度代表数字」的一项 */
export interface YearStatOption {
  key: string;
  label: string;
  value: string;
  unit: string;
  hint: string;
  source: 'local' | 'public';
  /** V9：数值拟物换算（日均 / 占比 / 每几天等，只用真实字段推导；算不出时省略） */
  convert?: string;
}

/* ---------------------- V8：年度公开样本内百分位与排名 ---------------------- */

/** 可与论坛公开用户目录年度样本（server/data/cohort.json）对照的 8 个摘要字段 */
export type CohortDimKey =
  | 'daysVisited'
  | 'postsReadCount'
  | 'topicsEntered'
  | 'likesGiven'
  | 'likesReceived'
  | 'postCount'
  | 'topicCount'
  | 'solvedCount';

export interface CohortDimStat {
  value: number;
  /** 0–100（一位小数）：样本中「严格低于」该值的伙伴占比 */
  percentile: number;
  /** 1 + 样本中「严格高于」该值的人数 */
  rank: number;
  sampleSize: number;
}

export interface UserSummaryCohort {
  /** 去重后的样本人数 */
  sampleSize: number;
  /** 采集时间（ISO） */
  collectedAt: string;
  /** 统计周期说明，如「2026 年度」 */
  periodLabel: string;
  dims: Partial<Record<CohortDimKey, CohortDimStat>>;
}