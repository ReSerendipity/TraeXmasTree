import type { OverviewStats, UserProfile, UserSummary, YearColorId, YearJournal, YearStatOption } from '../types';
import { fmt } from './format';

/** 本机参与痕迹：只存在浏览器里，不上传、不跨设备同步 */
export const JOURNAL_KEY = 'trae-xmas-journal-v1';
const MAX_EVENTS = 40;

export function journalDayKey(iso: string | number | Date = new Date()): string {
  const date = iso instanceof Date ? iso : new Date(iso);
  if (!Number.isFinite(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function emptyJournal(now = new Date().toISOString()): YearJournal {
  return {
    version: 1,
    firstVisitAt: now,
    lastVisitAt: now,
    visitDays: [],
    litTreeCount: 0,
    storyChapters: [],
    storyCompleted: 0,
    storyAutoUsed: 0,
    worksViewed: [],
    ornamentHangs: 0,
    ornamentEdits: 0,
    giftLog: {},
    shareCards: 0,
    giftCards: 0,
    yearReports: 0,
    keyword: '',
    keywordCustom: false,
    yearWish: '',
    selectedStatKey: '',
    selectedStat: null,
    thankedUsername: '',
    reportTheme: '',
    selectedCategory: '',
    yearColor: '',
    sealAt: '',
    sealVariant: '',
    visitedActs: [],
    microCards: 0,
    lastJourneyAct: 0,
    events: [],
  };
}

/** V6 年度颜色：由数据给出推荐，用户可在第五幕改选 */
export interface YearColorDef {
  id: YearColorId;
  label: string;
  color: string;
  soft: string;
  hint: string;
}

export const YEAR_COLORS: YearColorDef[] = [
  { id: 'aurora', label: '极光蓝', color: '#7cc4ff', soft: 'rgba(124,196,255,0.18)', hint: '像极光一样，安静地亮着' },
  { id: 'gold', label: '炉火金', color: '#ffcf6e', soft: 'rgba(255,207,110,0.18)', hint: '把暖意分给别人的颜色' },
  { id: 'pine', label: '松针绿', color: '#87e0b0', soft: 'rgba(135,224,176,0.18)', hint: '慢慢扎根，常回来看看' },
  { id: 'dusk', label: '暮霞紫', color: '#c7a6ff', soft: 'rgba(199,166,255,0.18)', hint: '把问题接住，被伙伴看见' },
];

export function yearColorDef(id: YearColorId | '' | string | null | undefined): YearColorDef {
  return YEAR_COLORS.find((c) => c.id === id) ?? YEAR_COLORS[0];
}

/** 默认推荐色：只依赖本机数据，保证文案/海报/卡片口径一致 */
export function recommendYearColor(
  profile: UserProfile | null | undefined,
  journal: YearJournal,
  giftsCount: number,
  hasOrnament: boolean
): YearColorId {
  if (giftsCount >= 1 || hasOrnament) return 'gold';
  if ((profile?.joinedDays ?? 0) >= 180) return 'pine';
  if (journal.storyChapters.length >= 3 || journal.litTreeCount >= 2) return 'aurora';
  if (journal.visitDays.length >= 3) return 'pine';
  return 'dusk';
}

function num(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
}
function str(v: unknown): string {
  return typeof v === 'string' ? v : '';
}
function strList(v: unknown): string[] {
  return Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && !!x))] : [];
}
function numList(v: unknown): number[] {
  return Array.isArray(v) ? [...new Set(v.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)))] : [];
}

export function normalizeJournal(raw: unknown): YearJournal {
  const base = emptyJournal();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  const theme = r.reportTheme === 'gold' ? 'gold' : r.reportTheme === 'aurora' ? 'aurora' : '';
  const yearColor: '' | YearColorId =
    r.yearColor === 'aurora' || r.yearColor === 'gold' || r.yearColor === 'pine' || r.yearColor === 'dusk'
      ? r.yearColor
      : '';
  const sealVariant =
    r.sealVariant === 'standard' || r.sealVariant === 'all-lit' ? r.sealVariant : '';
  const giftLog: Record<string, string> = {};
  if (r.giftLog && typeof r.giftLog === 'object') {
    for (const [k, v] of Object.entries(r.giftLog as Record<string, unknown>)) {
      if (k && typeof v === 'string' && v) giftLog[k] = v;
    }
  }
  const events = Array.isArray(r.events)
    ? (r.events as unknown[])
        .filter((e): e is Record<string, unknown> => !!e && typeof e === 'object')
        .map((e) => ({ type: str(e.type), label: str(e.label), at: str(e.at) }))
        .filter((e) => e.type && e.label && e.at)
        .slice(0, MAX_EVENTS)
    : [];
  let selectedStat: YearStatOption | null = null;
  if (r.selectedStat && typeof r.selectedStat === 'object') {
    const s = r.selectedStat as Record<string, unknown>;
    if (str(s.key) && str(s.label) && str(s.value)) {
      selectedStat = {
        key: str(s.key),
        label: str(s.label),
        value: str(s.value),
        unit: str(s.unit),
        hint: str(s.hint),
        source: s.source === 'public' ? 'public' : 'local',
      };
    }
  }
  return {
    version: 1,
    firstVisitAt: str(r.firstVisitAt) || base.firstVisitAt,
    lastVisitAt: str(r.lastVisitAt) || base.lastVisitAt,
    visitDays: strList(r.visitDays),
    litTreeCount: num(r.litTreeCount),
    storyChapters: numList(r.storyChapters),
    storyCompleted: num(r.storyCompleted),
    storyAutoUsed: num(r.storyAutoUsed),
    worksViewed: numList(r.worksViewed),
    ornamentHangs: num(r.ornamentHangs),
    ornamentEdits: num(r.ornamentEdits),
    giftLog,
    shareCards: num(r.shareCards),
    giftCards: num(r.giftCards),
    yearReports: num(r.yearReports),
    keyword: str(r.keyword).slice(0, 16),
    keywordCustom: r.keywordCustom === true,
    yearWish: str(r.yearWish).slice(0, 120),
    selectedStatKey: str(r.selectedStatKey),
    selectedStat,
    thankedUsername: str(r.thankedUsername),
    reportTheme: theme,
    selectedCategory: str(r.selectedCategory).slice(0, 40),
    yearColor,
    sealAt: str(r.sealAt),
    sealVariant: sealVariant,
    visitedActs: numList(r.visitedActs).filter((n) => n >= 0 && n <= 4),
    microCards: num(r.microCards),
    lastJourneyAct: Math.max(0, Math.min(4, num(r.lastJourneyAct))),
    events,
  };
}

export function readJournal(): YearJournal {
  try {
    const raw = localStorage.getItem(JOURNAL_KEY);
    return normalizeJournal(raw ? JSON.parse(raw) : null);
  } catch {
    return emptyJournal();
  }
}

export function writeJournal(j: YearJournal): void {
  try {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(j));
  } catch {
    /* 隐私模式/配额满时忽略 */
  }
}

export function pushJournalEvent(j: YearJournal, type: string, label: string, at = new Date().toISOString()): YearJournal {
  const event = { type, label, at };
  return { ...j, events: [event, ...j.events.filter((e) => !(e.type === type && e.label === label && e.at === at))].slice(0, MAX_EVENTS) };
}

/** 每次打开页面记一笔「到访」（同一天只算一天，并更新最后到访时间） */
export function recordVisit(j: YearJournal, now = new Date().toISOString()): YearJournal {
  const day = journalDayKey(now);
  const isNewDay = !!day && !j.visitDays.includes(day);
  const next: YearJournal = {
    ...j,
    firstVisitAt: j.visitDays.length > 0 ? j.firstVisitAt : now,
    lastVisitAt: now,
    visitDays: isNewDay ? [...j.visitDays, day].slice(-366) : j.visitDays,
  };
  if (isNewDay) {
    return pushJournalEvent(
      next,
      'visit',
      next.visitDays.length === 1 ? '第一次推开这扇门' : `第 ${next.visitDays.length} 天回到树下`,
      now
    );
  }
  return next;
}

export function shortJournalDate(iso: string | null | undefined): string {
  if (!iso) return '更早之前';
  const day = journalDayKey(iso);
  if (!day) return '更早之前';
  const [, m, d] = day.split('-');
  return `${Number(m)} 月 ${Number(d)} 日`;
}

export function journalTraceCount(j: YearJournal, ornamentPresent: boolean, giftsCount: number): number {
  const cards = j.shareCards + j.giftCards + j.yearReports;
  return (
    (ornamentPresent ? 1 : 0) +
    giftsCount +
    j.visitDays.length +
    (j.litTreeCount > 0 ? 1 : 0) +
    j.storyChapters.length +
    j.worksViewed.length +
    (cards > 0 ? 1 : 0)
  );
}

/** 候选年度关键词：从真实动作与公开资料里长出来，用户自己选一个或自己写 */
export function buildKeywordCandidates(
  profile: UserProfile,
  journal: YearJournal,
  giftsCount: number,
  hasOrnament: boolean,
  summary: UserSummary | null
): string[] {
  const pool: string[] = [];
  const joined = profile.joinedDays ?? 0;
  if (joined >= 180) pool.push('长情的常青松枝');
  else if (joined >= 30) pool.push('正在扎根的松枝');
  else pool.push('刚发芽的新松枝');

  if (giftsCount >= 2) pool.push('温暖的点灯人');
  else if (giftsCount === 1) pool.push('把星愿送给朋友的人');

  if (journal.storyCompleted > 0 || journal.storyAutoUsed > 0) pool.push('听完整棵树故事的人');
  else if (journal.storyChapters.length >= 3) pool.push('故事收藏家');

  if (journal.litTreeCount >= 3) pool.push('点亮全树的造光者');
  else if (journal.litTreeCount > 0) pool.push('给树点过灯的人');

  if (journal.worksViewed.length >= 3) pool.push('苹果探险家');

  if ((summary?.postsReadCount ?? 0) >= 10000) pool.push('认真读帖的夜读者');
  if ((summary?.likesReceived ?? 0) >= 500) pool.push('被伙伴看见的人');
  if ((summary?.likesGiven ?? 0) >= 100) pool.push('不吝鼓掌的人');
  if ((summary?.solvedCount ?? 0) >= 5) pool.push('把问题接住的人');

  if (hasOrnament) pool.push('把祝福挂上树的人');
  if (journal.visitDays.length >= 3) pool.push('常回来看看的人');

  const unique = [...new Set(pool)];
  if (unique.length < 3) {
    unique.push('认真走过 2026 的人', '在树下许愿的人', '赶在圣诞前出发的人');
  }
  return unique.slice(0, 3);
}

/** 今年已经过去多少天（至少 1）：用于「日均 / 每几天 / 占比」类换算的分母 */
function dayOfYearNow(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  return Math.max(1, Math.floor((now.getTime() - start.getTime()) / 86_400_000) + 1);
}

const oneDecimal = (n: number) => (Math.round(n * 10) / 10).toFixed(1);

/**
 * V9：把一个年度代表数字换算成更好懂的比喻（只用真实字段 + 今年已过天数 / 社区统计推导，算不出就返回 undefined）：
 *  - 到访天数 → 平均每几天里来 1 天
 *  - 读帖     → 日均读帖 / 相当于社区全部帖子（含回复）被读过几 %
 *  - 逛主题   → 占社区全部主题帖的几 %
 *  - 送出赞   → 平均每几天送出 1 个赞 / 日均送出
 *  - 收获赞   → 平均每条回复收获几个赞
 *  - 写回复   → 日均写下几条
 */
function buildStatConvert(
  key: string,
  value: number,
  dayOfYear: number,
  summary: UserSummary | null,
  stats: OverviewStats | null
): string | undefined {
  if (!Number.isFinite(value) || value <= 0) return undefined;
  switch (key) {
    case 'days': {
      if (value >= dayOfYear) return `今年已过的 ${dayOfYear} 天里几乎天天都来`;
      const gap = dayOfYear / value;
      return gap >= 1.5 ? `平均每 ${oneDecimal(gap)} 天里来 1 天` : `今年已过的 ${dayOfYear} 天里来过 ${Math.round((value / dayOfYear) * 100)}%`;
    }
    case 'postsRead': {
      const perDay = value / dayOfYear;
      const daily = perDay >= 1 ? `日均读 ${fmt(Math.round(perDay))} 帖` : `日均读 ${oneDecimal(perDay)} 帖`;
      if (stats && stats.posts > 0) {
        const share = (value / stats.posts) * 100;
        if (share >= 1) return `${daily}，约等于社区全部帖子的 ${share >= 10 ? Math.round(share) : oneDecimal(share)}%`;
        if (share > 0) return `${daily}，约每 ${Math.round(1 / (share / 100))} 篇社区帖子读过 1 篇`;
      }
      return daily;
    }
    case 'topicsEntered': {
      if (stats && stats.topics > 0) {
        const share = (value / stats.topics) * 100;
        if (share >= 0.1) return `约等于社区 ${fmt(stats.topics)} 个主题帖的 ${share >= 10 ? Math.round(share) : oneDecimal(share)}%`;
      }
      const perDay = value / dayOfYear;
      return perDay >= 1 ? `日均逛 ${fmt(Math.round(perDay))} 个主题` : `日均逛 ${oneDecimal(perDay)} 个主题`;
    }
    case 'likesGiven': {
      const perDay = value / dayOfYear;
      if (perDay >= 1) return `日均送出 ${oneDecimal(perDay)} 个赞`;
      return `平均每 ${oneDecimal(1 / perDay)} 天送出 1 个赞`;
    }
    case 'likesReceived': {
      if (summary && summary.postCount != null && summary.postCount > 0) {
        return `平均每条回复收获 ${oneDecimal(value / summary.postCount)} 个赞`;
      }
      const perDay = value / dayOfYear;
      return perDay >= 1 ? `日均收获 ${oneDecimal(perDay)} 个赞` : `平均每 ${oneDecimal(1 / perDay)} 天收获 1 个赞`;
    }
    case 'postsCount': {
      const perDay = value / dayOfYear;
      return perDay >= 1 ? `日均写下 ${oneDecimal(perDay)} 条回复` : `平均每 ${oneDecimal(1 / perDay)} 天写下 1 条`;
    }
    default:
      return undefined;
  }
}

/** 给年报第 4 幕用：本机足迹 + 社区公开足迹，用户可以选一项当「年度代表数字」 */
export function buildYearStatOptions(
  journal: YearJournal,
  giftsCount: number,
  hasOrnament: boolean,
  summary: UserSummary | null,
  stats?: OverviewStats | null
): YearStatOption[] {
  const dayOfYear = dayOfYearNow();
  const local: YearStatOption[] = [];
  const visits = Math.max(1, journal.visitDays.length);
  local.push({
    key: 'local:visits',
    label: '回到树下',
    value: fmt(visits),
    unit: '天',
    hint: '本机记录的真实到访',
    source: 'local',
    convert: visits < dayOfYear ? `占今年已过 ${dayOfYear} 天的 ${Math.min(100, Math.round((visits / dayOfYear) * 100))}%` : `今年已过的 ${dayOfYear} 天里天天都来`,
  });
  if (journal.litTreeCount > 0) {
    local.push({
      key: 'local:lights',
      label: '点亮全树',
      value: fmt(journal.litTreeCount),
      unit: '次',
      hint: '每一次都让整棵树亮起来',
      source: 'local',
      convert: journal.litTreeCount < dayOfYear ? `平均每 ${oneDecimal(dayOfYear / journal.litTreeCount)} 天点亮一次` : '几乎天天都在点亮',
    });
  }
  if (giftsCount > 0) {
    local.push({
      key: 'local:gifts',
      label: '点亮星愿',
      value: fmt(giftsCount),
      unit: '颗',
      hint: '为想感谢的伙伴挂上的星',
      source: 'local',
    });
  }
  if (journal.storyChapters.length > 0) {
    local.push({
      key: 'local:story',
      label: '听见故事',
      value: fmt(journal.storyChapters.length),
      unit: '章',
      hint: '这棵树亲口讲给你听的',
      source: 'local',
    });
  }
  if (journal.worksViewed.length > 0) {
    local.push({
      key: 'local:works',
      label: '探索作品',
      value: fmt(journal.worksViewed.length),
      unit: '件',
      hint: '挂在树上的金色作品',
      source: 'local',
    });
  }
  if (hasOrnament) {
    local.push({
      key: 'local:ornament',
      label: '祝福挂上树',
      value: '1',
      unit: '份',
      hint: '被 3D 圣诞树记住的祝福',
      source: 'local',
    });
  }

  const pub: YearStatOption[] = [];
  if (summary) {
    const add = (key: string, label: string, value: number | null, unit: string, hint: string) => {
      if (value != null && value > 0) {
        pub.push({
          key: `public:${key}`,
          label,
          value: fmt(value),
          unit,
          hint,
          source: 'public',
          convert: buildStatConvert(key, value, dayOfYear, summary, stats ?? null),
        });
      }
    };
    add('days', '在社区出现过', summary.daysVisited, '天', '公开资料：到访天数');
    add('postsRead', '读过帖子', summary.postsReadCount, '帖', '公开资料：累计阅读');
    add('topicsEntered', '逛过主题', summary.topicsEntered, '个', '公开资料：进入过的主题');
    add('likesGiven', '送出过赞', summary.likesGiven, '次', '公开资料：为别人鼓掌');
    add('likesReceived', '收获过赞', summary.likesReceived, '次', '公开资料：被伙伴看见');
    add('postsCount', '写下回复', summary.postCount, '条', '公开资料：发帖与回复');
  }
  // 公开资料优先作为主选，本机足迹补位；总共最多 6 个选项，避免选择过载
  return [...pub, ...local].slice(0, 6);
}