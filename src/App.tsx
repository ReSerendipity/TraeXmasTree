import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import TreeCanvas from './components/TreeCanvas';
import Legend from './components/Legend';
import WorksPanel from './components/WorksPanel';
import OrnamentCard from './components/OrnamentCard';
import MyOrnamentModal from './components/MyOrnamentModal';
import StoryOverlay from './components/StoryOverlay';
import CommunityReport from './components/CommunityReport';
import type { ReportTab, YearExportExtra, YearReportKind } from './components/CommunityReport';
import Onboarding from './components/Onboarding';
import EntryQuiz from './components/EntryQuiz';
import BootTerminal from './components/BootTerminal';
import CoBuildPanel from './components/CoBuildPanel';
import LightDanmaku, { type DanmakuHandle } from './components/LightDanmaku';
import MyArchive from './components/MyArchive';
import WishTagModal from './components/WishTagModal';
import WishTagSign from './components/WishTagSign';
import ReturnToTreeCard from './components/ReturnToTreeCard';
import SnowMailboxModal from './components/SnowMailboxModal';
import ChristmasCountdown from './components/ChristmasCountdown';
import GiftBlessing from './components/GiftBlessing';
import { GIFT_ALL_BLESSING, GIFT_BOX_COUNT, GIFT_BOX_TONES, pickGiftBlessing, type GiftBoxTone } from './lib/giftbox';
import type {
  ArchiveHistoryItem,
  GiftMood,
  GiftStarState,
  MeOrnament,
  OrnamentFrame,
  Overview,
  PickData,
  Selected,
  TaggedResult,
  TaggedTopic,
  UserProfile,
  ViewMode,
  YearJournal,
} from './types';
import type { TreeScene } from './scene/TreeScene';
import type { YearReportTheme } from './lib/shareCard';
import { fetchOverview, fetchTagged, lookupUser } from './lib/api';
import { computeScale, fmt, fmtTime, truncate } from './lib/format';
import { playChime, playGiftOpen, playTwinkle } from './lib/audio';
import { isGiftMood, moodDef } from './lib/gifts';
import { DEFAULT_FRAME, frameDef, isOrnamentFrame } from './lib/frames';
import { buildStory } from './lib/story';
import { buildPersonalYear, buildYearClock } from './lib/yearbook';
import { profilePersona } from './lib/persona';
import {
  downloadBlob,
  generateActCardBlob,
  generateCompareCardBlob,
  generateGiftCardBlob,
  generateKeywordCardBlob,
  generateShareCardBlob,
  generateThanksCardBlob,
  generateYearReportBlob,
  generateYearSummaryBlob,
  safeFilename,
  shareOrDownloadBlob,
} from './lib/shareCard';
import {
  pushJournalEvent,
  readJournal,
  recordVisit,
  writeJournal,
  yearColorDef,
} from './lib/journal';
import {
  quizJournalPrefill,
  quizPersonaFor,
  readQuizDismissed,
  readQuizResult,
  writeQuizDismissed,
  writeQuizResult,
  type QuizResult,
} from './lib/quiz';
import {
  addCoBuildDeed,
  joinCoBuild,
  readCoBuild,
  GUEST_NAME,
  type CoBuildState,
} from './lib/cobuild';
import {
  MAX_WISH_LEN,
  clearWishTag,
  readWishTag,
  writeWishTag,
  type TreeWishTag,
  type WishMood,
} from './lib/wishTag';

const STORAGE_KEY = 'trae-xmas-ornament-v2';
const PROFILE_CACHE_KEY = 'trae-xmas-profile-cache-v1';
const GIFT_KEY = 'trae-xmas-giftstar-v1';
const LEGEND_KEY = 'trae-xmas-legend-v1';
const ONBOARD_KEY = 'trae-xmas-onboarding-v1';
const HISTORY_KEY = 'trae-xmas-history-v1';
const FALLBACK_BLESSING = '圣诞快乐，愿社区的光一直亮着。';
const MAX_GIFTS = 6;
const FORUM_POST_URL = 'https://forum.trae.cn/c/10-category/10';

interface ModalState {
  tab: 'self' | 'gift';
  giftUser: string;
}

interface InitialLink {
  story: boolean;
  report: ReportTab | null;
  modal: ModalState | null;
  archive: boolean;
  user: string | null;
  me: boolean;
  topicId: number | null;
  giftId: string | null;
}

type SavedOrnament = { username?: unknown; blessing?: unknown; frame?: unknown };
type SavedGift = { id?: unknown; username?: unknown; blessing?: unknown; mood?: unknown };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function readRaw(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 隐私模式或容量不足时静默失败，不影响页面使用 */
  }
}

function removeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeFlag(key: string, on: boolean): void {
  try {
    localStorage.setItem(key, on ? '1' : '0');
  } catch {
    /* ignore */
  }
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function writeGiftList(list: GiftStarState[]): void {
  if (!list.length) {
    removeKey(GIFT_KEY);
    return;
  }
  writeJson(
    GIFT_KEY,
    list.map((g) => ({
      id: g.id,
      username: g.profile.username,
      blessing: g.blessing,
      mood: g.mood,
    }))
  );
}

function siteUrl(params?: Record<string, string>): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  if (params) for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  return url.toString();
}

function parseInitialLink(): InitialLink {
  if (typeof window === 'undefined') {
    return { story: false, report: null, modal: null, archive: false, user: null, me: false, topicId: null, giftId: null };
  }
  const sp = new URLSearchParams(window.location.search);
  const reportRaw = sp.get('report');
  const report: ReportTab | null = reportRaw === 'me' || reportRaw === 'community' ? reportRaw : null;
  const modalRaw = sp.get('modal');
  const modal: ModalState | null =
    modalRaw === 'self' || modalRaw === 'gift'
      ? { tab: modalRaw, giftUser: modalRaw === 'gift' ? sp.get('giftUser')?.trim() ?? '' : '' }
      : null;
  const topicRaw = sp.get('topic');
  const topicId = topicRaw && /^\d+$/.test(topicRaw) ? Number(topicRaw) : null;
  return {
    story: sp.get('story') === '1',
    report,
    modal,
    archive: sp.get('archive') === '1',
    user: sp.get('user')?.trim() || null,
    me: sp.get('me') === '1',
    topicId,
    giftId: sp.get('gift')?.trim() || null,
  };
}

function readInitialLegend(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = localStorage.getItem(LEGEND_KEY);
    if (saved === '1') return true;
    if (saved === '0') return false;
  } catch {
    /* ignore */
  }
  return window.innerWidth >= 920;
}

function readInitialHistory(): ArchiveHistoryItem[] {
  const raw = readRaw(HISTORY_KEY);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x): x is ArchiveHistoryItem => isRecord(x) && typeof x.label === 'string' && typeof x.at === 'string')
    .slice(0, 8);
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 继续尝试兜底方案 */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const bootRef = useRef<InitialLink | null>(null);
  if (!bootRef.current) bootRef.current = parseInitialLink();
  const boot = bootRef.current;
  const bootLinkActive =
    boot.story ||
    !!boot.report ||
    !!boot.modal ||
    boot.archive ||
    !!boot.user ||
    boot.me ||
    boot.topicId != null ||
    !!boot.giftId;

  // V13：首次入馆先答问卷（深链直达任意面板时不打断）
  const initialQuizRef = useRef<{ result: QuizResult | null; open: boolean; mode: 'first' | 'replay' } | null>(null);
  if (!initialQuizRef.current) {
    const existing = readQuizResult();
    const needs = !bootLinkActive && !existing && !readQuizDismissed();
    initialQuizRef.current = { result: existing, open: needs, mode: needs ? 'first' : 'replay' };
  }

  const sceneRef = useRef<TreeScene | null>(null);
  const toastTimer = useRef<number | null>(null);
  const freshTimer = useRef<number | null>(null);
  // V19：拆礼盒祝福气泡的定时器与「不与上一句重复」记忆
  const blessingTimer = useRef<number | null>(null);
  const lastBlessingRef = useRef('');
  const taggedRef = useRef<TaggedResult | null>(null);

  const [overview, setOverview] = useState<Overview | null>(null);
  const [tagged, setTagged] = useState<TaggedResult | null>(null);
  const [freshTopicIds, setFreshTopicIds] = useState<number[]>([]);
  const [selected, setSelected] = useState<Selected>(null);
  const [hover, setHover] = useState<{ data: PickData; x: number; y: number } | null>(null);
  const [mode, setMode] = useState<ViewMode>('data');
  const [legendOpen, setLegendOpen] = useState<boolean>(readInitialLegend);
  const [onboardOpen, setOnboardOpen] = useState<boolean>(
    () => !bootLinkActive && !initialQuizRef.current!.open && !readFlag(ONBOARD_KEY)
  );
  const [quizResult, setQuizResult] = useState<QuizResult | null>(initialQuizRef.current.result);
  const [quizOpen, setQuizOpen] = useState<boolean>(initialQuizRef.current.open);
  const [quizMode, setQuizMode] = useState<'first' | 'replay'>(initialQuizRef.current.mode);
  const [quizFromBoot, setQuizFromBoot] = useState(false);
  const [modalState, setModalState] = useState<ModalState | null>(boot.modal);
  const [ornament, setOrnament] = useState<MeOrnament | null>(null);
  const [ornamentLoaded, setOrnamentLoaded] = useState(false);
  const [gifts, setGifts] = useState<GiftStarState[]>([]);
  const [giftsLoaded, setGiftsLoaded] = useState(false);
  const [history, setHistory] = useState<ArchiveHistoryItem[]>(readInitialHistory);
  const [archiveOpen, setArchiveOpen] = useState(boot.archive);
  const [storyOpen, setStoryOpen] = useState(boot.story);
  const [storyIndex, setStoryIndex] = useState(0);
  const [reportTab, setReportTab] = useState<ReportTab | null>(boot.report);
  const [reportLookup, setReportLookup] = useState<string | null>(null);
  const [returnToReport, setReturnToReport] = useState<ReportTab | null>(null);
  const [journal, setJournal] = useState<YearJournal>(() => readJournal());
  const [yearBusy, setYearBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [shareBusy, setShareBusy] = useState(false);
  const [giftBusy, setGiftBusy] = useState(false);
  const [sceneError, setSceneError] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  // V16：树下许愿木牌（仅本机）与年报后的归树行动卡
  const [wishTag, setWishTag] = useState<TreeWishTag | null>(() => readWishTag());
  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [returnCardOpen, setReturnCardOpen] = useState(false);
  // V17 P1：雪地信箱（公共留言板，本地 mock 存储验收）
  const [mailboxOpen, setMailboxOpen] = useState(false);
  // V19：树下礼盒（每次进入页面复位）与拆盒祝福气泡
  const [openedBoxes, setOpenedBoxes] = useState<Set<number>>(() => new Set());
  const [blessing, setBlessing] = useState<{
    id: number;
    boxId: number;
    text: string;
    anchor: { x: number; y: number } | null;
    tone: GiftBoxTone;
    final: boolean;
  } | null>(null);

  // 深链解析留下的待办；解析完成后清空，并同步回地址栏
  const [pendingUser, setPendingUser] = useState<string | null>(boot.user);
  const [pendingTopicId, setPendingTopicId] = useState<number | null>(boot.topicId);
  const [pendingGiftId, setPendingGiftId] = useState<string | null>(boot.giftId);
  const [pendingMe, setPendingMe] = useState(boot.me);

  // V14：终端启动入口 + 社区共建（替代旧加载遮罩）
  const [coBuild, setCoBuild] = useState<CoBuildState | null>(() => readCoBuild());
  const [coBuildOpen, setCoBuildOpen] = useState(false);
  const danmakuRef = useRef<DanmakuHandle>(null);
  const [terminalVisible, setTerminalVisible] = useState(!bootLinkActive);
  const [terminalLeaving, setTerminalLeaving] = useState(false);
  const [terminalDone, setTerminalDone] = useState(bootLinkActive);
  const [uiEntered, setUiEntered] = useState(bootLinkActive);
  const [growthPhase, setGrowthPhase] = useState<'idle' | 'growing' | 'done'>('idle');
  const growthPlayedRef = useRef(false);
  const growthDoneTimer = useRef<number | null>(null);
  const terminalDrawTimer = useRef<number | null>(null);
  const terminalTimers = useRef<number[]>([]);

  const showToast = useCallback((text: string) => {
    setToast(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (blessingTimer.current) window.clearTimeout(blessingTimer.current);
    };
  }, []);

  const updateJournal = useCallback((fn: (prev: YearJournal) => YearJournal) => {
    setJournal((prev) => {
      const next = fn(prev);
      if (next !== prev) writeJournal(next);
      return next;
    });
  }, []);

  // 每次进入页面记一笔「到访」，同一天只算一天
  useEffect(() => {
    updateJournal((prev) => recordVisit(prev));
  }, [updateJournal]);

  
  /* --------------------------- 首次加载：两路数据 --------------------------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      const [ov, tg] = await Promise.all([fetchOverview(), fetchTagged()]);
      if (!alive) return;
      setOverview(ov);
      setTagged(tg);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    taggedRef.current = tagged;
  }, [tagged]);

  /* --------------------- 恢复本机保存的挂饰与星愿（并行查询） --------------------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      const rawMe = readRaw(STORAGE_KEY);
      const savedMe: SavedOrnament | null = isRecord(rawMe) ? (rawMe as SavedOrnament) : null;
      const savedMeName = typeof savedMe?.username === 'string' ? savedMe.username.trim() : '';
      const savedMeBlessing = typeof savedMe?.blessing === 'string' ? savedMe.blessing : '';
      const savedMeFrame: OrnamentFrame = isOrnamentFrame(savedMe?.frame) ? savedMe.frame : DEFAULT_FRAME;

      const rawGift = readRaw(GIFT_KEY);
      let rawList: SavedGift[] = [];
      if (Array.isArray(rawGift)) rawList = rawGift.filter(isRecord) as SavedGift[];
      else if (isRecord(rawGift) && typeof rawGift.username === 'string') rawList = [rawGift as SavedGift];
      rawList = rawList
        .filter((g) => typeof g.username === 'string' && g.username.trim())
        .slice(0, MAX_GIFTS);

      // 上次成功解析的本人资料缓存：上游偶发 502 或慢响应时，年报先用已知资料即时呈现，再后台刷新
      const rawCache = readRaw(PROFILE_CACHE_KEY);
      const cachedMe =
        isRecord(rawCache) && typeof rawCache.username === 'string' && rawCache.username === savedMeName
          ? (rawCache as unknown as UserProfile)
          : null;
      if (savedMeName && cachedMe) {
        setOrnament({
          profile: cachedMe,
          blessing: savedMeBlessing.trim() || FALLBACK_BLESSING,
          frame: savedMeFrame,
        });
        setOrnamentLoaded(true);
      }

      const [meRes, giftResults] = await Promise.all([
        savedMeName ? lookupUser(savedMeName) : Promise.resolve(null),
        Promise.all(rawList.map((g) => lookupUser(String(g.username)))),
      ]);
      if (!alive) return;

      if (savedMeName && meRes) {
        if (meRes.ok) {
          const blessing = savedMeBlessing.trim() || FALLBACK_BLESSING;
          setOrnament({ profile: meRes.profile, blessing, frame: savedMeFrame });
          writeJson(STORAGE_KEY, { username: meRes.profile.username, blessing, frame: savedMeFrame });
          writeJson(PROFILE_CACHE_KEY, meRes.profile);
        } else if (meRes.error === 'not_found') {
          removeKey(STORAGE_KEY);
          removeKey(PROFILE_CACHE_KEY);
          if (!cachedMe) setOrnament(null);
        }
      }
      setOrnamentLoaded(true);

      const restored: GiftStarState[] = [];
      giftResults.forEach((res, i) => {
        const raw = rawList[i];
        if (!res?.ok) return;
        const mood: GiftMood = isGiftMood(raw.mood) ? raw.mood : 'thanks';
        const blessing =
          typeof raw.blessing === 'string' && raw.blessing.trim() ? raw.blessing : moodDef(mood).defaultBlessing;
        restored.push({
          id: typeof raw.id === 'string' && raw.id ? raw.id : newId('star'),
          profile: res.profile,
          blessing,
          mood,
        });
      });
      if (restored.length) {
        setGifts((prev) => {
          const merged = [...prev];
          for (const g of restored) {
            const exists = merged.some(
              (x) =>
                x.id === g.id ||
                x.profile.username.toLowerCase() === g.profile.username.toLowerCase()
            );
            if (!exists && merged.length < MAX_GIFTS) merged.push(g);
          }
          return merged.length === prev.length
            ? prev
            : merged;
        });
      }
      setGiftsLoaded(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // 星愿数组是唯一真相：加载完成后任何变化（包括旧单条数据迁移）都写回 localStorage
  useEffect(() => {
    if (!giftsLoaded) return;
    writeGiftList(gifts);
  }, [gifts, giftsLoaded]);

  // 图例开合状态跨刷新记住
  useEffect(() => {
    writeFlag(LEGEND_KEY, legendOpen);
  }, [legendOpen]);

  /* ------------------------- 作品挂球：后台静默轮询 ------------------------- */
  useEffect(() => {
    const poll = async () => {
      if (document.hidden) return;
      const tg = await fetchTagged();
      if (tg.source === 'snapshot') return;
      const prev = taggedRef.current;
      const prevIds = new Set(prev?.topics.map((t) => t.id) ?? []);
      const fresh = prev && prevIds.size > 0 ? tg.topics.filter((t) => !prevIds.has(t.id)) : [];
      const same =
        !!prev &&
        prev.topics.length === tg.topics.length &&
        prev.topics[0]?.id === tg.topics[0]?.id &&
        prev.topics[prev.topics.length - 1]?.id === tg.topics[tg.topics.length - 1]?.id;
      if (same && fresh.length === 0) return;
      setTagged(tg);
      taggedRef.current = tg;
      if (fresh.length > 0) {
        const ids = fresh.map((t) => t.id);
        setFreshTopicIds((old) => [...new Set([...old, ...ids])]);
        if (freshTimer.current) window.clearTimeout(freshTimer.current);
        freshTimer.current = window.setTimeout(() => setFreshTopicIds([]), 12000);
        playChime();
        showToast(`作品树上新挂了 ${fresh.length} 颗红 / 黄苹果，点开看看`);
      }
    };
    const timer = window.setInterval(poll, 75_000);
    const onVisible = () => {
      if (!document.hidden) void poll();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      if (freshTimer.current) window.clearTimeout(freshTimer.current);
    };
  }, [showToast]);

  /* --------------------------- 深链：?user / ?topic / ?me / ?gift --------------------------- */
  useEffect(() => {
    if (!pendingUser) return;
    let alive = true;
    const wanted = pendingUser;
    (async () => {
      const res = await lookupUser(wanted);
      if (!alive) return;
      if (res.ok) {
        setSelected({
          kind: 'avatar',
          user: {
            id: 0,
            username: res.profile.username,
            name: res.profile.name,
            title: res.profile.title,
            avatar: res.profile.avatar,
          },
        });
      } else {
        showToast(
          res.error === 'not_found'
            ? `没有找到「${wanted}」这位社区伙伴`
            : '分享链接里的昵称查询失败，请稍后再试'
        );
      }
      setPendingUser(null);
    })();
    return () => {
      alive = false;
    };
  }, [pendingUser, showToast]);

  useEffect(() => {
    if (!pendingTopicId || !tagged) return;
    const t = tagged.topics.find((x) => x.id === pendingTopicId);
    if (t) {
      setSelected({ kind: 'topic', topic: t });
      sceneRef.current?.focusTopic(t.id);
    } else {
      showToast('这颗作品苹果已经不在树上了');
    }
    setPendingTopicId(null);
  }, [pendingTopicId, tagged, showToast]);

  useEffect(() => {
    if (!pendingGiftId || !giftsLoaded) return;
    const g = gifts.find((x) => x.id === pendingGiftId);
    if (g) setSelected({ kind: 'gift', id: g.id });
    else showToast('这颗星愿可能已经被取下了');
    setPendingGiftId(null);
  }, [pendingGiftId, giftsLoaded, gifts, showToast]);

  useEffect(() => {
    if (!pendingMe || !ornamentLoaded) return;
    if (ornament) setSelected({ kind: 'me' });
    else showToast('这台设备还没有挂饰，先挂上你的名字吧');
    setPendingMe(false);
  }, [pendingMe, ornamentLoaded, ornament, showToast]);

  /* --------------------------- 状态 → 地址栏同步 --------------------------- */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const known = new Set(['story', 'report', 'modal', 'giftUser', 'archive', 'user', 'me', 'topic', 'gift']);
    const next = new URLSearchParams();
    for (const [k, v] of url.searchParams.entries()) {
      if (!known.has(k)) next.append(k, v);
    }
    if (storyOpen) {
      next.set('story', '1');
    } else if (reportTab) {
      next.set('report', reportTab);
    } else if (modalState) {
      next.set('modal', modalState.tab);
      if (modalState.tab === 'gift' && modalState.giftUser) next.set('giftUser', modalState.giftUser);
    } else if (archiveOpen) {
      next.set('archive', '1');
    } else if (pendingUser) {
      next.set('user', pendingUser);
    } else if (selected?.kind === 'avatar') {
      next.set('user', selected.user.username);
    } else if (selected?.kind === 'me' || pendingMe) {
      next.set('me', '1');
    } else if (selected?.kind === 'topic') {
      next.set('topic', String(selected.topic.id));
    } else if (pendingTopicId != null) {
      next.set('topic', String(pendingTopicId));
    } else if (selected?.kind === 'gift') {
      next.set('gift', selected.id);
    } else if (pendingGiftId) {
      next.set('gift', pendingGiftId);
    }
    const qs = next.toString();
    const target = `${url.pathname}${qs ? `?${qs}` : ''}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (target !== current) window.history.replaceState(null, '', target);
  }, [storyOpen, reportTab, modalState, archiveOpen, pendingUser, selected, pendingMe, pendingTopicId, pendingGiftId]);

  /* --------------------------- V14：终端启动 + 从 0 生长 --------------------------- */
  const handleTerminalStart = useCallback(
    (rawName: string) => {
      const next = joinCoBuild(rawName);
      setCoBuild(next);
      // 回车后一定进入问卷：答过/跳过过则以重答模式打开，未答过则以首次入馆模式打开
      setQuizMode(quizResult ? 'replay' : 'first');
      setQuizFromBoot(true);
      setQuizOpen(true);
      // 先在启动页用代码逐行绘制精致圣诞树（约 1.3s），再亮灯退场交给问卷
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      const drawDelay = reduce ? 120 : 1420;
      if (terminalDrawTimer.current) window.clearTimeout(terminalDrawTimer.current);
      terminalTimers.current.forEach((id) => window.clearTimeout(id));
      terminalTimers.current = [];
      terminalDrawTimer.current = window.setTimeout(() => {
        setTerminalLeaving(true);
        terminalTimers.current.push(
          window.setTimeout(() => {
            setTerminalVisible(false);
            setTerminalDone(true);
            setUiEntered(true);
          }, 620),
          window.setTimeout(() => setTerminalLeaving(false), 1700)
        );
      }, drawDelay);
    },
    [quizResult]
  );

  useLayoutEffect(() => {
    if (growthPlayedRef.current) return;
    if (!terminalDone || terminalVisible) return;
    if (!overview || !tagged) return;
    if (!sceneReady && !sceneError) return;
    // 深链直达报告/挂饰等面板时不再演一遍从 0 生长，直接呈现完整树
    if (bootLinkActive) {
      growthPlayedRef.current = true;
      return;
    }
    // 首访问卷未结束前先在后台等一等：等用户答完/跳过，再从 0 把树长出来
    if (quizOpen) return;
    growthPlayedRef.current = true;
    if (sceneError) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) {
      sceneRef.current?.startGrowth(0);
      return;
    }
    setGrowthPhase('growing');
    sceneRef.current?.startGrowth(3.4, () => {
      setGrowthPhase('done');
      playChime();
      if (growthDoneTimer.current) window.clearTimeout(growthDoneTimer.current);
      growthDoneTimer.current = window.setTimeout(() => setGrowthPhase('idle'), 3800);
    });
  }, [terminalDone, terminalVisible, quizOpen, overview, tagged, sceneReady, sceneError]);

  useEffect(() => {
    return () => {
      if (growthDoneTimer.current) window.clearTimeout(growthDoneTimer.current);
      if (terminalDrawTimer.current) window.clearTimeout(terminalDrawTimer.current);
      terminalTimers.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  /* --------------------------- 动态描述与 Esc 关闭 --------------------------- */
  useEffect(() => {
    if (!overview) return;
    const s = overview.stats;
    const el = document.querySelector('meta[name="description"]');
    if (el) {
      el.setAttribute(
        'content',
        `一棵由 TRAE 社区真实数据长出来的圣诞树：${fmt(s.users)} 位社区伙伴、${fmt(s.topics)} 个主题帖、${fmt(s.likes)} 次点赞，一起点亮 2026 圣诞。`
      );
    }
  }, [overview]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || quizOpen) return;
      if (mailboxOpen) setMailboxOpen(false);
      else if (wishModalOpen) setWishModalOpen(false);
      else if (returnCardOpen) setReturnCardOpen(false);
      else if (coBuildOpen) setCoBuildOpen(false);
      else if (reportTab) setReportTab(null);
      else if (archiveOpen) setArchiveOpen(false);
      else if (selected) setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [coBuildOpen, reportTab, archiveOpen, selected, quizOpen, wishModalOpen, returnCardOpen, mailboxOpen]);

  /* ------------------------------- 故事章节 ------------------------------- */
  const storyChapters = useMemo(
    () => (overview ? buildStory(overview, tagged) : []),
    [overview, tagged]
  );

  useEffect(() => {
    if (!storyOpen || !storyChapters.length) return;
    const idx = Math.min(storyIndex, storyChapters.length - 1);
    sceneRef.current?.setStoryPose(storyChapters[idx].pose);
  }, [storyOpen, storyIndex, storyChapters]);

  // 故事导览：记录听过哪些章节、是否听完过整棵树的故事
  useEffect(() => {
    if (!storyOpen || !storyChapters.length) return;
    const idx = Math.min(storyIndex, storyChapters.length - 1);
    updateJournal((prev) => {
      if (prev.storyChapters.includes(idx)) return prev;
      const chapters = [...prev.storyChapters, idx].sort((a, b) => a - b);
      const isLast = idx === storyChapters.length - 1;
      const next: YearJournal = {
        ...prev,
        storyChapters: chapters,
        storyCompleted: isLast ? prev.storyCompleted + 1 : prev.storyCompleted,
      };
      return pushJournalEvent(
        next,
        'story',
        isLast ? '听完了整棵树的故事' : `听见第 ${idx + 1} 章故事`
      );
    });
  }, [storyOpen, storyIndex, storyChapters.length, updateJournal]);

  /* ------------------------------- 交互回调 ------------------------------- */
  const handleSelect = useCallback(
    (d: PickData) => {
      if (d.kind === 'giftbox') {
        const sc = sceneRef.current;
        const res = sc?.openGiftBox(d.id);
        if (!res) return;
        setSelected(null);
        // 拆盒瞬间收起 hover tooltip，避免和祝福气泡叠在一起；鼠标再次移动时会自然恢复
        setHover(null);
        const wasOpen = openedBoxes.has(d.id);
        const next = new Set(openedBoxes);
        next.add(d.id);
        setOpenedBoxes(next);
        const final = !wasOpen && next.size >= GIFT_BOX_COUNT;
        const text = final ? GIFT_ALL_BLESSING : pickGiftBlessing(lastBlessingRef.current);
        lastBlessingRef.current = text;
        const anchor = sc?.projectGiftBox(d.id) ?? null;
        setBlessing({
          id: Date.now(),
          boxId: d.id,
          text,
          anchor,
          tone: GIFT_BOX_TONES[d.id] ?? 'gold',
          final,
        });
        if (blessingTimer.current) window.clearTimeout(blessingTimer.current);
        blessingTimer.current = window.setTimeout(() => setBlessing(null), 4600);
        if (final) playChime();
        else playGiftOpen();
        return;
      }
      setSelected(d);
    },
    [openedBoxes]
  );

  const handleHover = useCallback((data: PickData | null, x: number, y: number) => {
    setHover(data ? { data, x, y } : null);
  }, []);

  const handleBackgroundClick = useCallback(() => {
    setSelected(null);
  }, []);

  const handleScene = useCallback((scene: TreeScene | null) => {
    sceneRef.current = scene;
    setSceneReady(!!scene);
  }, []);

  const handleSceneError = useCallback((message: string) => {
    setSceneError(message);
    setSceneReady(true);
  }, []);

  const handleLightsUp = useCallback(() => {
    const nextCount = journal.litTreeCount + 1;
    const builder = coBuild?.name ?? GUEST_NAME;
    sceneRef.current?.triggerLightsUp();
    playChime();
    // V15：共建第二条路 —— 页面点亮；每次点亮都会飘过弹幕
    setCoBuild((prev) =>
      addCoBuildDeed(prev, 'lights', `点亮了第 ${nextCount} 束光，让光传给所有共建者`)
    );
    updateJournal((prev) =>
      pushJournalEvent(
        { ...prev, litTreeCount: prev.litTreeCount + 1 },
        'lights',
        `点亮了第 ${nextCount} 束光`
      )
    );
    danmakuRef.current?.fire({ name: builder, count: nextCount });
    showToast(`圣诞快乐，你已点亮第 ${nextCount} 束光！`);
  }, [coBuild?.name, journal.litTreeCount, showToast, updateJournal]);

  const closeStory = useCallback(() => {
    setStoryOpen(false);
    setMode('data');
    sceneRef.current?.setStoryActive(false);
  }, []);

  const openStory = useCallback(() => {
    setMode('data');
    setSelected(null);
    setReportTab(null);
    setModalState(null);
    setArchiveOpen(false);
    setStoryIndex(0);
    setStoryOpen(true);
    setCoBuild((prev) => addCoBuildDeed(prev, 'story', '听完了社区圣诞故事，把 2026 又走了一遍'));
  }, []);

  const enterWorks = useCallback(() => {
    if (storyOpen) {
      setStoryOpen(false);
      sceneRef.current?.setStoryActive(false);
    }
    setReportTab(null);
    setArchiveOpen(false);
    setMode('works');
    setSelected(null);
    if (tagged && tagged.topics.length > 0) sceneRef.current?.focusTopic(tagged.topics[0].id);
    else sceneRef.current?.resetView();
  }, [tagged, storyOpen]);

  const enterData = useCallback(() => {
    setMode('data');
    setSelected(null);
    sceneRef.current?.resetView();
  }, []);

  const pickTopic = useCallback(
    (t: TaggedTopic) => {
      setSelected({ kind: 'topic', topic: t });
      sceneRef.current?.focusTopic(t.id);
      updateJournal((prev) => {
        if (prev.worksViewed.includes(t.id)) return prev;
        const next: YearJournal = { ...prev, worksViewed: [...prev.worksViewed, t.id].slice(-120) };
        return pushJournalEvent(next, 'work', `打开了作品《${truncate(t.title, 16)}》`);
      });
    },
    [updateJournal]
  );

  const openCoBuildPanel = useCallback(() => {
    setSelected(null);
    setOnboardOpen(false);
    setCoBuildOpen(true);
  }, []);

  const handlePickFromCoBuild = useCallback(
    (t: TaggedTopic) => {
      setCoBuildOpen(false);
      setMode('data');
      pickTopic(t);
    },
    [pickTopic]
  );

  const openModal = useCallback((tab: 'self' | 'gift' = 'self', giftUser = '') => {
    setSelected(null);
    setArchiveOpen(false);
    setModalState({ tab, giftUser });
  }, []);

  const finishModal = useCallback(
    (fallbackSelected: Selected = null) => {
      setModalState(null);
      if (returnToReport) {
        setReportTab(returnToReport);
        setReturnToReport(null);
        setSelected(null);
      } else {
        setSelected(fallbackSelected);
      }
    },
    [returnToReport]
  );

  const closeModal = useCallback(() => finishModal(null), [finishModal]);

  const openReport = useCallback(
    (tab: ReportTab = 'community') => {
      if (storyOpen) closeStory();
      setSelected(null);
      setArchiveOpen(false);
      setReturnToReport(null);
      setReportLookup(null);
      setReportTab(tab);
      setCoBuild((prev) => addCoBuildDeed(prev, 'report', '翻开了 2026 年度报告，看看自己的观展足迹'));
    },
    [storyOpen, closeStory]
  );

  const handlePickUserFromReport = useCallback(
    (username: string) => {
      setReturnToReport('community');
      setReportLookup(null);
      setReportTab(null);
      openModal('gift', username);
    },
    [openModal]
  );

  /* --------------------------- V13：首次入馆问卷 --------------------------- */
  const applyQuizResult = useCallback(
    (result: QuizResult, silent = false) => {
      writeQuizResult(result);
      setQuizResult(result);
      setQuizOpen(false);
      setQuizFromBoot(false);
      // 问卷已经承担了「新朋友请进」的引导，完成/跳过都不再叠一层旧的玩法引导卡片
      writeFlag(ONBOARD_KEY, true);
      setOnboardOpen(false);
      const persona = quizPersonaFor(result);
      setCoBuild((prev) =>
        addCoBuildDeed(prev, 'quiz', `完成入馆问卷 · 观展身份「${persona?.title ?? '还在赶路的人'}」`)
      );
      updateJournal((prev) => {
        const prefill = quizJournalPrefill(result, prev);
        const next: YearJournal = { ...prev, ...prefill };
        return pushJournalEvent(next, 'quiz', `入馆问卷 · ${persona?.title ?? '还在赶路的人'}`);
      });
      playTwinkle();
      if (!silent) showToast(`专属年报已解锁 · 观展身份「${persona?.title ?? '还在赶路的人'}」`);
    },
    [showToast, updateJournal]
  );

  const handleQuizEnterTree = useCallback(
    (result: QuizResult) => {
      applyQuizResult(result);
      // 归树行动卡：树长成后再出现（由下方渲染条件等待 growthPhase 回到 idle）
      if (!wishTag) setReturnCardOpen(true);
    },
    [applyQuizResult, wishTag]
  );

  const handleQuizViewReport = useCallback(
    (result: QuizResult) => {
      // 年报里已有醒目的「已解锁」判词卡，不再叠 Toast 遮住年报标题
      applyQuizResult(result, true);
      openReport('me');
    },
    [applyQuizResult, openReport]
  );

  const handleQuizSkipAll = useCallback(() => {
    if (quizMode === 'first') {
      writeQuizDismissed();
      // V14：跳过问卷直接进入「从 0 生长」的共建过程，不再叠旧版玩法引导卡，也不弹 Toast 挡住生长横幅
      writeFlag(ONBOARD_KEY, true);
      setQuizOpen(false);
      setQuizFromBoot(false);
      setOnboardOpen(false);
    } else {
      setQuizOpen(false);
      setQuizFromBoot(false);
    }
  }, [quizMode]);

  const openQuizReplay = useCallback(() => {
    setSelected(null);
    setReportTab(null);
    setReportLookup(null);
    setArchiveOpen(false);
    setModalState(null);
    if (storyOpen) closeStory();
    setQuizMode('replay');
    setQuizFromBoot(false);
    setQuizOpen(true);
  }, [closeStory, storyOpen]);

  // 从年报里打开送星/编辑挂饰弹窗：保留 reportLookup，关闭后回到原来正在看的「我的年报 / TA 的只读足迹」
  const handleOpenGiftFromReport = useCallback(
    (username = '') => {
      setReturnToReport('me');
      setReportTab(null);
      openModal('gift', username);
    },
    [openModal]
  );

  const handleOpenHangFromReport = useCallback(() => {
    setReturnToReport('me');
    setReportLookup(null);
    setReportTab(null);
    openModal('self');
  }, [openModal]);

  const dismissOnboard = useCallback(() => {
    setOnboardOpen(false);
    writeFlag(ONBOARD_KEY, true);
  }, []);

  const reopenOnboard = useCallback(() => setOnboardOpen(true), []);

  const onboardStory = useCallback(() => {
    dismissOnboard();
    openStory();
  }, [dismissOnboard, openStory]);

  const onboardReport = useCallback(() => {
    dismissOnboard();
    openReport('me');
  }, [dismissOnboard, openReport]);

  const pushHistory = useCallback((label: string) => {
    setHistory((prev) => {
      const next = [{ id: newId('gen'), label, at: new Date().toISOString() }, ...prev].slice(0, 8);
      writeJson(HISTORY_KEY, next);
      return next;
    });
  }, []);

  /* ------------------------------- 我的挂饰 ------------------------------- */
  const handleHang = useCallback(
    (profile: UserProfile, blessing: string, frame: OrnamentFrame) => {
      const isUpdate = !!ornament;
      setOrnament({ profile, blessing, frame });
      writeJson(STORAGE_KEY, { username: profile.username, blessing, frame });
      setCoBuild((prev) =>
        addCoBuildDeed(
          prev,
          'ornament',
          isUpdate ? '更换了自己的挂饰外框' : `挂上了自己的社区挂饰「${profile.name}」`
        )
      );
      finishModal({ kind: 'me' });
      updateJournal((prev) => {
        const next: YearJournal = isUpdate
          ? { ...prev, ornamentEdits: prev.ornamentEdits + 1 }
          : { ...prev, ornamentHangs: prev.ornamentHangs + 1 };
        return pushJournalEvent(
          next,
          isUpdate ? 'ornament-edit' : 'ornament-hang',
          isUpdate ? '更换了自己的挂饰' : '把自己的挂饰挂上了树'
        );
      });
      playTwinkle();
      showToast(`已把「${profile.name}」挂上圣诞树（${frameDef(frame).label}外框）`);
    },
    [ornament, finishModal, updateJournal, showToast]
  );

  /** 参与式年报第 2 幕：不离开报告，就地改挂饰外框或祝福，并同步树 / 存储 / 痕迹 */
  const handleUpdateOrnament = useCallback(
    (patch: { blessing?: string; frame?: OrnamentFrame }) => {
      if (!ornament) return;
      const nextFrame = patch.frame && isOrnamentFrame(patch.frame) ? patch.frame : ornament.frame;
      const nextBlessing =
        patch.blessing !== undefined
          ? patch.blessing.trim().slice(0, 48) || FALLBACK_BLESSING
          : ornament.blessing;
      if (nextFrame === ornament.frame && nextBlessing === ornament.blessing) return;
      const frameChanged = nextFrame !== ornament.frame;
      setOrnament({ ...ornament, frame: nextFrame, blessing: nextBlessing });
      writeJson(STORAGE_KEY, {
        username: ornament.profile.username,
        blessing: nextBlessing,
        frame: nextFrame,
      });
      setCoBuild((prev) =>
        addCoBuildDeed(
          prev,
          'ornament',
          frameChanged ? `把自己的挂饰换成了「${frameDef(nextFrame).label}」外框` : '改写了挂饰上的祝福'
        )
      );
      updateJournal((prev) =>
        pushJournalEvent(
          { ...prev, ornamentEdits: prev.ornamentEdits + 1 },
          'ornament-edit',
          frameChanged ? `给挂饰换了「${frameDef(nextFrame).label}」外框` : '改了挂饰上的一句祝福'
        )
      );
      showToast(frameChanged ? `外框已换成「${frameDef(nextFrame).label}」` : '挂饰祝福已更新');
    },
    [ornament, updateJournal, showToast]
  );

  const handleShare = useCallback(async () => {
    if (!ornament || !sceneRef.current || !overview || shareBusy) return;
    setShareBusy(true);
    try {
      const treeDataUrl = sceneRef.current.capture();
      const blob = await generateShareCardBlob({
        treeDataUrl,
        profile: ornament.profile,
        blessing: ornament.blessing,
        stats: overview.stats,
        fetchedAt: overview.fetchedAt,
        frame: ornament.frame,
      });
      downloadBlob(blob, `TRAE社区圣诞树-${safeFilename(ornament.profile.username)}.png`);
      pushHistory(`分享卡 · ${ornament.profile.name}（${frameDef(ornament.frame).label}外框）`);
      setCoBuild((prev) => addCoBuildDeed(prev, 'share', '生成了一张挂饰分享卡，把社区的光递给朋友'));
      updateJournal((prev) =>
        pushJournalEvent({ ...prev, shareCards: prev.shareCards + 1 }, 'share-card', '生成了一张挂饰分享卡')
      );
      showToast('分享卡已生成，正在下载 PNG');
    } catch (e) {
      showToast('分享卡生成失败：' + String((e as Error)?.message || e));
    } finally {
      setShareBusy(false);
    }
  }, [ornament, overview, shareBusy, showToast, pushHistory, updateJournal]);

  /* ------------------------------- 为 TA 点星 ------------------------------- */
  const handleGift = useCallback(
    (profile: UserProfile, mood: GiftMood, blessing: string): boolean => {
      const username = profile.username.toLowerCase();
      const existing = gifts.find((g) => g.profile.username.toLowerCase() === username);
      if (!existing && gifts.length >= MAX_GIFTS) {
        showToast(`星愿架已经挂满 ${MAX_GIFTS} 颗啦，先取下一颗再送新的伙伴`);
        return false;
      }
      const id = existing?.id ?? newId('star');
      const now = new Date().toISOString();
      const item: GiftStarState = { id, profile, blessing, mood };
      const next = existing ? gifts.map((g) => (g.id === id ? item : g)) : [...gifts, item];
      setGifts(next);
      writeGiftList(next);
      setCoBuild((prev) =>
        addCoBuildDeed(prev, `gift:${id}`, `为 @${profile.username} 点亮了一颗星愿`)
      );
      finishModal({ kind: 'gift', id });
      updateJournal((prev) => {
        const giftLog = existing
          ? prev.giftLog
          : { ...prev.giftLog, [id]: now };
        const nextJournal: YearJournal = { ...prev, giftLog };
        return pushJournalEvent(
          nextJournal,
          existing ? 'gift-edit' : 'gift',
          existing ? `更新了给 @${profile.username} 的星愿` : `为 @${profile.username} 点亮一颗星愿`
        );
      });
      playTwinkle();
      showToast(
        existing
          ? `已更新给「${profile.name}」的星愿`
          : `已为「${profile.name}」挂上第 ${next.length} 颗星愿`
      );
      return true;
    },
    [gifts, finishModal, updateJournal, showToast]
  );

  /** 参与式年报第 3 幕：就地修改某颗星愿的祝福，不改 mood / 送出时间 */
  const handleUpdateGift = useCallback(
    (giftId: string, blessing: string) => {
      const target = gifts.find((g) => g.id === giftId);
      if (!target) return;
      const text = blessing.trim().slice(0, 48) || target.blessing;
      if (text === target.blessing) return;
      const next = gifts.map((g) => (g.id === giftId ? { ...g, blessing: text } : g));
      setGifts(next);
      writeGiftList(next);
      updateJournal((prev) =>
        pushJournalEvent(prev, 'gift-edit', `改了给 @${target.profile.username} 的星愿祝福`)
      );
      showToast(`已更新给「${target.profile.name}」的星愿祝福`);
    },
    [gifts, updateJournal, showToast]
  );

  const handleRemoveGift = useCallback(
    (giftId?: string) => {
      let target = giftId ? gifts.find((g) => g.id === giftId) : undefined;
      if (!target && selected?.kind === 'gift') target = gifts.find((g) => g.id === selected.id);
      if (!target && !giftId) target = gifts[0];
      if (!target) return;
      const next = gifts.filter((g) => g.id !== target!.id);
      setGifts(next);
      writeGiftList(next);
      if (selected?.kind === 'gift' && (giftId === undefined || selected.id === target.id)) {
        setSelected(null);
      }
      updateJournal((prev) => {
        const giftLog = { ...prev.giftLog };
        delete giftLog[target!.id];
        const cleaned: YearJournal = {
          ...prev,
          giftLog,
          thankedUsername:
            prev.thankedUsername.toLowerCase() === target!.profile.username.toLowerCase()
              ? ''
              : prev.thankedUsername,
        };
        return pushJournalEvent(cleaned, 'gift-remove', `取下了给 @${target!.profile.username} 的星愿`);
      });
      showToast(`已取下给「${target.profile.name}」的那颗星`);
    },
    [gifts, selected, updateJournal, showToast]
  );

  /* --------------------------- V16：树下许愿木牌（仅本机） --------------------------- */
  const wishPrefill = useMemo(() => {
    if (wishTag) return wishTag.text;
    const yearWish = journal.yearWish.trim();
    if (yearWish) return yearWish.slice(0, MAX_WISH_LEN);
    const keyword = journal.keyword.trim();
    if (keyword) return `愿 2027，继续做一个${keyword}的人。`.slice(0, MAX_WISH_LEN);
    const persona = quizResult ? quizPersonaFor(quizResult) : null;
    if (persona?.title) return `愿 2027，带着「${persona.title}」的劲继续发光。`.slice(0, MAX_WISH_LEN);
    return '';
  }, [wishTag, journal.yearWish, journal.keyword, quizResult]);

  const openWishModal = useCallback(() => {
    setReturnCardOpen(false);
    setWishModalOpen(true);
    setSelected(null);
  }, []);

  const handleSaveWish = useCallback(
    (text: string, mood: WishMood, name: string) => {
      const now = new Date().toISOString();
      const isFirstWish = !wishTag;
      const next: TreeWishTag = {
        version: 1,
        text,
        mood,
        name,
        createdAt: wishTag?.createdAt ?? now,
        updatedAt: now,
      };
      setWishTag(next);
      writeWishTag(next);
      setWishModalOpen(false);
      setReturnCardOpen(false);
      if (isFirstWish) sceneRef.current?.triggerLightsUp();
      setCoBuild((prev) =>
        addCoBuildDeed(
          prev,
          'wish',
          isFirstWish ? `在树下挂了一块许愿木牌：「${truncate(text, 16)}」` : '改了改树下的许愿木牌'
        )
      );
      updateJournal((prev) =>
        pushJournalEvent(
          prev,
          isFirstWish ? 'wish' : 'wish-edit',
          isFirstWish ? `在树下挂上许愿木牌：「${truncate(text, 16)}」` : '改了改树下的许愿木牌'
        )
      );
      playTwinkle();
      showToast(isFirstWish ? '许愿木牌已挂好，它会一直留在这棵树下' : '许愿木牌已更新');
    },
    [showToast, updateJournal, wishTag]
  );

  const handleRemoveWish = useCallback(() => {
    setWishTag(null);
    clearWishTag();
    setWishModalOpen(false);
    updateJournal((prev) => pushJournalEvent(prev, 'wish-remove', '取下了自己的许愿木牌'));
    showToast('已取下许愿木牌，想写的时候随时可以再挂一块');
  }, [showToast, updateJournal]);

  const handleGiftCard = useCallback(
    async (giftId?: string) => {
      if (!sceneRef.current || !overview || giftBusy) return;
      let target = giftId ? gifts.find((g) => g.id === giftId) : undefined;
      if (!target && !giftId && selected?.kind === 'gift') target = gifts.find((g) => g.id === selected.id);
      if (!target && !giftId) target = gifts[gifts.length - 1];
      if (!target) return;
      setGiftBusy(true);
      try {
        const treeDataUrl = sceneRef.current.capture();
        const blob = await generateGiftCardBlob({
          treeDataUrl,
          sender: ornament?.profile ?? null,
          recipient: target.profile,
          mood: target.mood,
          blessing: target.blessing,
          fetchedAt: overview.fetchedAt,
        });
        downloadBlob(blob, `TRAE社区圣诞星愿卡-${safeFilename(target.profile.username)}.png`);
        pushHistory(`送星卡 · 致 ${target.profile.name}（${moodDef(target.mood).label}）`);
        updateJournal((prev) =>
          pushJournalEvent(
            { ...prev, giftCards: prev.giftCards + 1 },
            'gift-card',
            `为 @${target.profile.username} 制作了星愿卡`
          )
        );
        showToast('星愿卡已生成，正在下载 PNG');
      } catch (e) {
        showToast('星愿卡生成失败：' + String((e as Error)?.message || e));
      } finally {
        setGiftBusy(false);
      }
    },
    [gifts, selected, ornament, overview, giftBusy, showToast, pushHistory, updateJournal]
  );

  const handleCopyInvite = useCallback(
    async (kind: 'me' | 'gift', giftId?: string) => {
      const url = siteUrl();
      const usersLabel = overview ? `${fmt(overview.stats.users)} 位社区伙伴` : '许多社区伙伴';
      let target = giftId ? gifts.find((g) => g.id === giftId) : undefined;
      if (!target && kind === 'gift') {
        if (selected?.kind === 'gift') target = gifts.find((g) => g.id === selected.id);
        if (!target) target = gifts[gifts.length - 1];
      }
      let text: string;
      if (kind === 'gift' && target) {
        text = `我为 @${target.profile.username} 在「TRAE 社区圣诞树」上点了一颗星，祝圣诞快乐。你也可以来为想感谢的人点一颗星：${url}`;
      } else if (ornament) {
        text = `我在「TRAE 社区圣诞树」上挂了一颗自己的挂饰。这棵树由 ${usersLabel}的真实数据长成，输入社区昵称也能挂一颗：${url}`;
      } else {
        text = `来看看这棵由 TRAE 社区真实数据长成的圣诞树：${url}`;
      }
      const ok = await copyText(text);
      showToast(ok ? '邀请文案已复制，去社区帖评论区分享吧' : '复制失败，请手动复制地址栏链接');
    },
    [gifts, selected, ornament, overview, showToast]
  );

  const handleJournalPatch = useCallback(
    (patch: Partial<YearJournal>, eventLabel?: string) => {
      updateJournal((prev) => {
        const next = { ...prev, ...patch };
        return eventLabel ? pushJournalEvent(next, 'yearbook', eventLabel) : next;
      });
    },
    [updateJournal]
  );

  const handleCopyYearText = useCallback(
    async (profile: UserProfile) => {
      const isOwn = !!ornament && ornament.profile.username.toLowerCase() === profile.username.toLowerCase();
      if (!isOwn) {
        showToast('只能复制自己的年报文案，先挂上你的挂饰再来');
        return;
      }
      const persona = profilePersona(profile);
      const year = overview ? buildPersonalYear(profile, overview.stats, overview.fetchedAt) : null;
      const bits: string[] = [];
      if (year) {
        bits.push(`加入 ${fmt(year.joinedDays)} 天`, `读了 ${fmt(year.readHours)} 小时`);
        bits.push(`收藏 ${fmt(year.badgeCount)} 枚徽章`);
        if (year.score != null) bits.push(`${fmt(year.score)} 社区积分`);
      }
      const keyword = journal.keyword.trim() || persona.title;
      const quizPersona = quizPersonaFor(quizResult);
      const quizLine = quizPersona ? `，2026 观展身份是「${quizPersona.title}」` : '';
      const stat = journal.selectedStat;
      const line = bits.length ? `：${bits.join('、')}，人格是「${persona.title}」` : `，人格是「${persona.title}」`;
      const keywordLine = `2026 年度关键词是「${keyword}」${stat ? `，年度代表数字是「${stat.label} ${stat.value} ${stat.unit}」` : ''}。`;
      const pickBits: string[] = [];
      if (journal.selectedCategory) pickBits.push(`年度板块是「${journal.selectedCategory}」`);
      if (journal.yearColor) pickBits.push(`年度颜色是「${yearColorDef(journal.yearColor).label}」`);
      if (journal.thankedUsername) pickBits.push(`年度最想感谢的是 @${journal.thankedUsername}`);
      const picksLine = pickBits.length ? `\n${pickBits.join('，')}。` : '';
      const wishLine = journal.yearWish.trim() ? `\n写给 2027：${journal.yearWish.trim()}` : '';
      const invite = siteUrl({ report: 'me' });
      const text = `我的 2026 TRAE 社区年报出炉了${line}${quizLine}。\n${keywordLine}${picksLine}${wishLine}\n来「TRAE 社区圣诞树」输入昵称，也能领一份自己的年度报告：${invite}\n#圣诞VibeCoding #TRAE社区`;
      const ok = await copyText(text);
      showToast(
        ok ? '晒年报文案已复制（已带关键词与 #圣诞VibeCoding），去社区发帖吧' : '复制失败，请手动复制地址栏链接'
      );
    },
    [overview, ornament, journal, quizResult, showToast]
  );

  /** V6：把「邀 TA 也生成年报」的邀请文案复制给第三幕选中的感谢对象 */
  const handleCopyInviteUser = useCallback(
    async (username: string) => {
      const url = siteUrl({ report: 'me' });
      const text = `我在「TRAE 社区圣诞树」生成了一份 2026 参与式年报。你也来输入社区昵称 ${username}，点亮自己的五幕年报，生成带二维码的年度海报：${url}\n#圣诞VibeCoding #TRAE社区`;
      const ok = await copyText(text);
      showToast(
        ok
          ? `已复制给 @${username} 的邀请文案，去 TA 的帖子或评论区发一条吧`
          : '复制失败，请手动复制地址栏链接'
      );
    },
    [showToast]
  );

  /**
   * 导出年度物料（V6）：
   * long（1080×1920 长图）/ summary（1080×1440 摘要海报）/
   * act（1080×1350 每幕微卡片）/ keyword1·keyword45（1:1·4:5 年度关键词卡）/
   * thanks（感谢卡）/ compare（双人公开足迹对照卡）
   * 只允许导出本人报告；移动端优先系统原生分享，桌面端下载 PNG。
   */
  const handleYearReport = useCallback(
    async (
      profile: UserProfile,
      blessing: string,
      theme: YearReportTheme = 'aurora',
      kind: YearReportKind = 'long',
      extra?: YearExportExtra
    ) => {
      if (!overview || yearBusy) return;
      const sameAsOwn =
        !!ornament && ornament.profile.username.toLowerCase() === profile.username.toLowerCase();
      if (!sameAsOwn) {
        showToast('这是 TA 的公开足迹，只能查看；生成你自己的年报需要先挂上挂饰');
        return;
      }
      setYearBusy(true);
      try {
        const persona = profilePersona(profile);
        const year = buildPersonalYear(profile, overview.stats, overview.fetchedAt);
        const clock = buildYearClock(overview.fetchedAt);
        const keyword = journal.keyword.trim() || persona.title;
        const cdef = yearColorDef(journal.yearColor || (theme === 'gold' ? 'gold' : 'aurora'));
        const category =
          extra?.category || journal.selectedCategory || extra?.summary?.topCategories[0]?.name || '';
        const colorLabel = extra?.colorLabel || cdef.label;
        const stat = journal.selectedStat ?? {
          label: '加入社区',
          value: fmt(year.joinedDays),
          unit: '天',
        };
        const site = siteUrl({ report: 'me' });
        const sealVariant = journal.sealVariant;
        const themeLabel = theme === 'gold' ? '暖金' : '极光蓝';
        let blob: Blob;
        let filename: string;
        let kindLabel: string;
        let historyLabel: string;
        let shareText: string;
        let eventType = 'year-report';
        let eventLabel = '';
        let isYearReport = false;

        if (kind === 'long' || kind === 'summary') {
          const input = {
            profile,
            blessing,
            gifts: gifts.map((g) => ({ name: g.profile.name, blessing: g.blessing })),
            stats: overview.stats,
            fetchedAt: overview.fetchedAt,
            frame: ornament?.frame,
            theme,
            isOwn: true,
            keyword,
            selectedStat: journal.selectedStat,
            selectedCategory: journal.selectedCategory || category,
            yearColor: journal.yearColor,
            sealVariant,
            yearWish: journal.yearWish.trim(),
            siteUrl: site,
            // V8：盖章后带上年度称号（PersonalReport 只在 sealVariant 存在时传入）
            yearTitle: extra?.yearTitle?.label,
          };
          blob =
            kind === 'summary'
              ? await generateYearSummaryBlob(input)
              : await generateYearReportBlob(input);
          kindLabel = kind === 'summary' ? '摘要海报' : '年度长图';
          filename = `TRAE社区年度${kind === 'summary' ? '摘要' : '报告'}-${safeFilename(profile.username)}.png`;
          historyLabel = `${kindLabel} · ${profile.name}（${themeLabel}）`;
          shareText = `我的 2026 社区关键词是「${keyword}」，来 TRAE 社区圣诞树领你的年度报告：${site}`;
          eventType = 'year-report';
          eventLabel = `生成了我的 2026 ${kindLabel}`;
          isYearReport = true;
        } else if (kind === 'act') {
          const a = extra?.act;
          if (!a) {
            showToast('这一幕的微卡片数据还没准备好，稍后再试');
            return;
          }
          blob = await generateActCardBlob({
            variant: 'act',
            ratio: '4:5',
            profile,
            frame: ornament?.frame,
            theme,
            yearColor: journal.yearColor,
            year: clock.year,
            kicker: a.kicker,
            title: a.title,
            subtitle: a.subtitle,
            actNo: a.actNo,
            lines: a.lines,
            quote: a.quote,
            quoteBy: a.quoteBy,
            chips: a.chips,
            siteUrl: site,
            sealVariant,
          });
          kindLabel = `第 ${a.actNo + 1} 幕微卡片`;
          filename = `TRAE社区年度微卡-${safeFilename(profile.username)}-第${a.actNo + 1}幕.png`;
          historyLabel = `微卡片 · ${profile.name}（第 ${a.actNo + 1} 幕）`;
          shareText = `我的 2026 社区年报 · 第 ${a.actNo + 1} 幕微卡片，来 TRAE 社区圣诞树领你的年度报告：${site}`;
          eventType = 'micro-card';
          eventLabel = `生成了第 ${a.actNo + 1} 幕微卡片`;
        } else if (kind === 'keyword1' || kind === 'keyword45') {
          const ratio = kind === 'keyword1' ? '1:1' : '4:5';
          blob = await generateKeywordCardBlob(
            {
              variant: 'keyword',
              ratio,
              profile,
              frame: ornament?.frame,
              theme,
              yearColor: journal.yearColor,
              year: clock.year,
              kicker: '2026 年度关键词',
              title: keyword,
              subtitle: `「${persona.title}」`,
              lines: [
                {
                  label: '年度代表数字',
                  value: `${stat.label} ${stat.value}`,
                  unit: stat.unit,
                },
              ],
              chips: [
                category ? `年度板块 · ${category}` : '',
                `年度颜色 · ${colorLabel}`,
              ].filter(Boolean),
              quote: journal.yearWish.trim() || blessing,
              siteUrl: site,
              sealVariant,
            },
            ratio
          );
          kindLabel = `年度关键词卡 ${ratio}`;
          filename = `TRAE社区年度关键词卡-${safeFilename(profile.username)}-${kind === 'keyword1' ? '1x1' : '4x5'}.png`;
          historyLabel = `关键词卡 ${ratio} · ${profile.name}「${keyword}」`;
          shareText = `我的 2026 年度关键词是「${keyword}」，来 TRAE 社区圣诞树领你的年度报告：${site}`;
          eventType = 'micro-card';
          eventLabel = `生成了 ${ratio} 年度关键词卡`;
        } else if (kind === 'thanks') {
          const recipient = extra?.thanksRecipient;
          if (!recipient) {
            showToast('先在第三幕选一位年度最想感谢的人，再生成感谢卡');
            return;
          }
          const gift = gifts.find(
            (g) => g.profile.username.toLowerCase() === recipient.username.toLowerCase()
          );
          const quote =
            gift?.blessing ||
            `谢谢你，${recipient.name}，谢谢你今年在 TRAE 社区里留下的光。`;
          blob = await generateThanksCardBlob({
            variant: 'thanks',
            ratio: '4:5',
            profile,
            recipient,
            sender: profile,
            frame: ornament?.frame,
            theme,
            yearColor: journal.yearColor,
            year: clock.year,
            kicker: '2026 · 年度感谢卡',
            title: `谢谢你，${recipient.name}`,
            quote,
            quoteBy: `—— ${profile.name} 写给 ${recipient.name}`,
            moodLabel: gift ? moodDef(gift.mood).label : '年度最想感谢',
            chips: [
              `年度关键词 · ${keyword}`,
              category ? `常逛 · ${category}` : '',
            ].filter(Boolean),
            siteUrl: site,
            sealVariant,
          });
          kindLabel = '年度感谢卡';
          filename = `TRAE社区年度感谢卡-${safeFilename(profile.username)}-致${safeFilename(recipient.username)}.png`;
          historyLabel = `感谢卡 · 致 ${recipient.name}`;
          shareText = `谢谢你，@${recipient.username}。我在 TRAE 社区圣诞树给你做了一张 2026 年度感谢卡，你也来领自己的年报：${site}`;
          eventType = 'micro-card';
          eventLabel = `为 @${recipient.username} 生成了年度感谢卡`;
        } else {
          const comp = extra?.compare;
          if (!comp?.otherProfile) {
            showToast('先完成一次双人对照，再生成对照卡');
            return;
          }
          const rows = comp.rows;
          blob = await generateCompareCardBlob({
            variant: 'compare',
            ratio: '4:5',
            profile,
            theme,
            yearColor: journal.yearColor,
            year: clock.year,
            kicker: '2026 · 双人公开足迹对照',
            title: '我们的 2026 足迹对照',
            left: {
              profile,
              rows: rows.map((r) => ({ label: r.label, value: r.left })),
            },
            right: {
              profile: comp.otherProfile,
              rows: rows.map((r) => ({ label: r.label, value: r.right })),
            },
            siteUrl: site,
          });
          kindLabel = '双人足迹对照卡';
          filename = `TRAE社区年度双人对照卡-${safeFilename(profile.username)}-${safeFilename(comp.otherProfile.username)}.png`;
          historyLabel = `双人对照卡 · ${profile.name} × ${comp.otherProfile.name}`;
          shareText = `我和 @${comp.otherProfile.username} 的 2026 TRAE 社区公开足迹对照（只对照公开累计数据），来领你的年度报告：${site}`;
          eventType = 'micro-card';
          eventLabel = `生成了与 @${comp.otherProfile.username} 的双人对照卡`;
        }

        const result = await shareOrDownloadBlob(blob, filename, shareText);
        if (result === 'cancelled') return;
        pushHistory(historyLabel);
        updateJournal((prev) =>
          pushJournalEvent(
            isYearReport
              ? { ...prev, yearReports: prev.yearReports + 1 }
              : { ...prev, microCards: prev.microCards + 1 },
            eventType,
            eventLabel
          )
        );
        showToast(
          result === 'shared'
            ? `${kindLabel}已调起系统分享`
            : isYearReport
              ? `${kindLabel}已生成（${themeLabel}主题），正在下载 PNG`
              : `${kindLabel}已生成，正在下载 PNG`
        );
      } catch (e) {
        showToast('年度报告生成失败：' + String((e as Error)?.message || e));
      } finally {
        setYearBusy(false);
      }
    },
    [overview, ornament, gifts, journal, yearBusy, showToast, pushHistory, updateJournal]
  );

  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const [ov, tg] = await Promise.all([fetchOverview(), fetchTagged()]);
      setOverview(ov);
      setTagged(tg);
      taggedRef.current = tg;
      setSelected(null);
      showToast(ov.source === 'live' ? '数据已刷新' : '实时接口不可用，当前为离线快照');
    } finally {
      setRefreshing(false);
    }
  }, [refreshing, showToast]);

  /* ------------------------------- 档案入口 ------------------------------- */
  const openArchive = useCallback(() => {
    setSelected(null);
    setArchiveOpen(true);
  }, []);

  const handleArchiveViewGift = useCallback((id: string) => {
    setArchiveOpen(false);
    setSelected({ kind: 'gift', id });
  }, []);

  const handleArchiveOpenMe = useCallback(() => {
    setArchiveOpen(false);
    setSelected({ kind: 'me' });
  }, []);

  const handleArchiveHang = useCallback(() => {
    setArchiveOpen(false);
    openModal('self');
  }, [openModal]);

  const handleArchiveGiftModal = useCallback(() => {
    setArchiveOpen(false);
    openModal('gift');
  }, [openModal]);

  const handleArchiveOpenYear = useCallback(() => {
    setArchiveOpen(false);
    openReport('me');
  }, [openReport]);

  /* ------------------------------- 派生数据 ------------------------------- */
  const selectedGift = useMemo(() => {
    if (selected?.kind !== 'gift') return null;
    return gifts.find((g) => g.id === selected.id) ?? null;
  }, [selected, gifts]);
  const selectedGiftIndex = selectedGift ? gifts.findIndex((g) => g.id === selectedGift.id) : -1;

  const hoverLabel = useMemo(() => {
    if (!hover) return null;
    const d = hover.data;
    if (d.kind === 'avatar') return `${d.user.name}${d.user.title ? ' · ' + d.user.title : ''}`;
    if (d.kind === 'topic') return truncate(d.topic.title, 26);
    if (d.kind === 'star') return '树顶星 · 点亮 2026';
    if (d.kind === 'gift') {
      const g = gifts.find((x) => x.id === d.id) ?? selectedGift;
      return g ? `为 ${g.profile.name} 点亮的星愿（${moodDef(g.mood).label}）` : '一颗圣诞星愿';
    }
    if (d.kind === 'giftbox') {
      return openedBoxes.has(d.id) ? '礼盒已拆开 · 再点换一句祝福' : '树下的礼盒 · 点一下拆开';
    }
    return ornament ? `${ornament.profile.name} 的社区挂饰` : '我的社区挂饰';
  }, [hover, ornament, gifts, selectedGift, openedBoxes]);

  const topicsCount = tagged?.topics.length ?? 0;
  const postsCount = Math.max(topicsCount, tagged?.tag.topicCount ?? 0);
  const topicIndex =
    selected?.kind === 'topic' && tagged
      ? tagged.topics.findIndex((t) => t.id === selected.topic.id)
      : null;

  const sourceLabel =
    overview?.source === 'live' ? '实时数据' : overview?.source === 'stale-cache' ? '缓存数据' : '离线快照';
  const sourceClass =
    overview?.source === 'live' ? 'live' : overview?.source === 'stale-cache' ? 'cache' : 'snapshot';

  const localCount = gifts.length + (ornament ? 1 : 0);
  const archiveHasOrnament = !!ornament;
  const quietScene =
    uiEntered &&
    !terminalVisible &&
    growthPhase === 'idle' &&
    !quizOpen &&
    !reportTab &&
    !modalState &&
    !archiveOpen &&
    !storyOpen &&
    !coBuildOpen &&
    !onboardOpen &&
    !wishModalOpen &&
    !mailboxOpen;
  const showReturnCard = returnCardOpen && !wishTag && quietScene && !selected;
  const showWishSign = !!wishTag && quietScene && mode === 'data' && !selected;

  const terminalScale = useMemo(
    () => (overview ? computeScale(overview.stats) : null),
    [overview]
  );
  const terminalReady = !!overview && !!tagged && !!(sceneReady || sceneError);
  const terminalRevealsQuiz = terminalLeaving && quizOpen;
  const terminalRevealScene = terminalLeaving && !quizOpen;
  // V18：只要有一层全屏 / 居中弹层盖住树，就暂停 WebGL 渲染；故事模式需要镜头动效，保持渲染
  const sceneSuspended =
    !uiEntered ||
    (terminalVisible && !terminalRevealScene) ||
    quizOpen ||
    !!reportTab ||
    !!modalState ||
    archiveOpen ||
    coBuildOpen ||
    onboardOpen ||
    wishModalOpen ||
    mailboxOpen;
  const appClass = [
    'app',
    storyOpen && 'story-open',
    // 终端仍在屏幕/正在退场时隐藏底下的树与 HUD；若首访问卷接棒则等终端淡出后再露出问卷
    terminalVisible && !terminalRevealScene && 'booting',
    terminalRevealsQuiz && 'booting',
    terminalRevealScene && 'boot-reveal',
    uiEntered && 'ui-in',
    growthPhase === 'growing' && 'is-growing',
    growthPhase === 'done' && 'is-grown',
    showWishSign && 'has-wish-sign',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={appClass}>
      <TreeCanvas
        overview={overview}
        tagged={tagged}
        mode={mode}
        ornament={ornament}
        gifts={gifts}
        onSelect={handleSelect}
        onHover={handleHover}
        onBackgroundClick={handleBackgroundClick}
        onScene={handleScene}
        onError={handleSceneError}
        suspended={sceneSuspended}
      />
      <div className="vignette" aria-hidden="true" />

      {/* 顶栏 */}
      <header className="topbar">
        <div className="brand glass">
          <div className="brand-mark" aria-hidden="true">
            <BrandCrest size={34} />
          </div>
          <div className="brand-text">
            <h1>TRAE 社区圣诞树</h1>
            <p className="brand-caption">A Community Christmas Tree · 2026</p>
          </div>
        </div>

        {/* V18：圣诞树页面倒计时（圣诞节前 / 当天 / 节后三种状态） */}
        {uiEntered && !terminalVisible && !quizOpen && <ChristmasCountdown />}

        <div className="top-right">
          {coBuild && (
            <button
              type="button"
              className="cobuild-pill glass"
              onClick={openCoBuildPanel}
              aria-label="打开社区共建面板：查看社区发帖与页面点亮"
              title={`共建方式：\n· 社区发帖 ${postsCount} 篇（自动挂成树上的苹果）\n· 页面点亮 ${journal.litTreeCount} 次（每次点亮都有弹幕飘过）\n\n共建足迹：\n${coBuild.deeds.map((d) => `· ${d.label}`).join('\n')}`}
            >
              <i className="cobuild-pill-dot" aria-hidden="true" />
              <span className="cobuild-pill-name">{coBuild.name}</span>
              <span className="cobuild-pill-stat">
                <span>发帖 {postsCount}</span>
                <i aria-hidden="true">·</i>
                <span>点亮 {journal.litTreeCount}</span>
              </span>
            </button>
          )}
          {overview && (
            <button
              className="top-link glass"
              onClick={() => openReport(ornament ? 'me' : 'community')}
              aria-label="打开年度报告（我的 / 社区）"
              title={ornament ? '打开我的 2026 年度报告' : '年度报告：我的 / 社区'}
            >
              <BookIcon />
              <span>年度报告</span>
              {ornament && <i className="top-link-dot" aria-hidden="true" />}
            </button>
          )}
          {overview && (
            <div className="top-meta glass">
              <span className={`source-pill ${sourceClass}`}>
                <i />
                {sourceLabel}
              </span>
              <span className="meta-time">更新于 {fmtTime(overview.fetchedAt)}</span>
              <button
                className="icon-btn"
                onClick={handleRefresh}
                disabled={refreshing}
                aria-label="刷新数据"
                title="刷新数据"
              >
                <svg
                  className={refreshing ? 'spin' : ''}
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 11a8 8 0 10-2.3 5.7M20 5v6h-6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* 图例 */}
      {overview && legendOpen && <Legend stats={overview.stats} onClose={() => setLegendOpen(false)} />}
      {overview && !legendOpen && (
        <button className="legend-fab glass" onClick={() => setLegendOpen(true)}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 7.5v.5" />
          </svg>
          数据怎么变成树？
        </button>
      )}

      {/* V16：我的许愿木牌（本机私人，挂在树旁；点一下可改） */}
      {showWishSign && wishTag && <WishTagSign tag={wishTag} onEdit={openWishModal} />}

      {/* 右侧快捷入口：星愿架 / 重答入馆问卷 / 重看玩法 / 我的圣诞档案 */}
      <div className="side-tools" aria-label="快捷入口">
        <button
          type="button"
          className="side-tool glass side-tool-wish"
          onClick={() => openModal('gift')}
          aria-label={`打开星愿架，为社区伙伴点一颗星（已有 ${gifts.length}/${MAX_GIFTS} 颗）`}
          title={`星愿架：已有 ${gifts.length}/${MAX_GIFTS} 颗 · 点击为社区伙伴点一颗星`}
        >
          <StarIcon />
          <span className="side-tool-label">星愿</span>
          <i className="side-tool-wish-count">
            {gifts.length}/{MAX_GIFTS}
          </i>
        </button>
        <button
          type="button"
          className="side-tool glass side-tool-mailbox"
          onClick={() => {
            setMailboxOpen(true);
            setSelected(null);
          }}
          aria-label="打开雪地信箱，写一句公开留言"
          title="雪地信箱：写下今年留在树下的一句话"
        >
          <MailIcon />
          <span className="side-tool-label">信箱</span>
          <i className="side-tool-mail-dot" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="side-tool glass"
          onClick={openQuizReplay}
          aria-label="重答入馆问卷"
          title="入馆问卷：看看你的 2026 观展身份"
        >
          <QuizIcon />
          <span className="side-tool-label">问卷</span>
          {quizResult && <i className="side-tool-dot" aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="side-tool glass"
          onClick={reopenOnboard}
          aria-label="重看玩法引导"
          title="重看玩法引导（?）"
        >
          <span className="side-tool-q" aria-hidden="true">?</span>
          <span className="side-tool-label">玩法</span>
        </button>
        <button
          type="button"
          className="side-tool glass"
          onClick={openArchive}
          aria-label="打开我的圣诞档案"
          title="我的圣诞档案"
        >
          <ArchiveIcon />
          <span className="side-tool-label">档案</span>
          {localCount > 0 && <i className="side-tool-badge">{localCount}</i>}
        </button>
      </div>

      {/* 首次访问玩法引导（深链或已答过问卷时才出现；问卷期间不遮挡） */}
      {onboardOpen && overview && !quizOpen && (
        <Onboarding
          overview={overview}
          worksCount={tagged?.topics.length ?? 0}
          onDismiss={dismissOnboard}
          onStory={onboardStory}
          onReport={onboardReport}
        />
      )}

      {/* 作品树面板 */}
      {mode === 'works' && tagged && (
        <WorksPanel
          tagged={tagged}
          selectedTopicId={selected?.kind === 'topic' ? selected.topic.id : null}
          freshIds={freshTopicIds}
          onPick={pickTopic}
          onClose={enterData}
        />
      )}

      {/* 挂饰详情卡 */}
      {selected && overview && (
        <OrnamentCard
          selected={selected}
          ornament={ornament}
          gift={selectedGift}
          giftIndex={selectedGiftIndex >= 0 ? selectedGiftIndex : undefined}
          giftTotal={gifts.length}
          stats={overview.stats}
          topicIndex={topicIndex}
          onClose={() => setSelected(null)}
          onLightsUp={handleLightsUp}
          onEditMe={() => openModal('self')}
          onGenerateShare={handleShare}
          shareBusy={shareBusy}
          onGiftUser={(username) => openModal('gift', username)}
          onGenerateGiftCard={handleGiftCard}
          giftBusy={giftBusy}
          onEditGift={() => openModal('gift', selectedGift?.profile.username ?? '')}
          onRemoveGift={handleRemoveGift}
          onOpenStory={openStory}
          onCopyInvite={handleCopyInvite}
          onOpenYearReport={() => openReport('me')}
        />
      )}

      {/* 底部操作区 */}
      <div className="dock-wrap">
        <p className="canvas-hint">拖动旋转 · 滚轮缩放 · 点击树上的挂饰 · 拆开树下的礼盒 · 让这棵树给你讲个故事</p>
        <div className="dock glass">
          <button className="btn btn-primary dock-primary" onClick={handleLightsUp}>
            <SparkIcon />
            点亮全树
          </button>
          <div className="segmented dock-seg" role="tablist" aria-label="视图切换">
            <button
              role="tab"
              aria-selected={mode === 'data'}
              className={mode === 'data' ? 'seg-btn active' : 'seg-btn'}
              onClick={enterData}
            >
              年度数据树
            </button>
            <button
              role="tab"
              aria-selected={mode === 'works'}
              className={mode === 'works' ? 'seg-btn active' : 'seg-btn'}
              onClick={enterWorks}
            >
              作品树{topicsCount > 0 ? ` · ${topicsCount}` : ''}
            </button>
          </div>
          <button className="btn dock-btn dock-story" onClick={openStory}>
            <BookIcon />
            听故事
          </button>
          <button className="btn dock-btn dock-self" onClick={() => openModal('self')}>
            {ornament ? '我的挂饰' : '挂上我的名字'}
          </button>
        </div>
      </div>

      {/* V16：年报后的归树行动卡（树长成后出现，给用户一件可以留下的事） */}
      {showReturnCard && (
        <ReturnToTreeCard
          prefill={wishPrefill}
          giftsCount={gifts.length}
          maxGifts={MAX_GIFTS}
          onWriteWish={openWishModal}
          onGiveStar={() => {
            setReturnCardOpen(false);
            openModal('gift');
          }}
          onDismiss={() => setReturnCardOpen(false)}
        />
      )}

      {/* 悬停提示（贴边时向内收，避免溢出视口） */}
      {/* 祝福气泡显示期间，不再给同一个礼盒叠 hover tooltip；鼠标移开或气泡消失后自然恢复 */}
      {hover && hoverLabel && !(hover.data.kind === 'giftbox' && blessing?.boxId === hover.data.id) && (
        <div
          className="tooltip"
          style={{
            left: Math.max(8, Math.min(hover.x + 16, window.innerWidth - 312)),
            top: Math.max(8, Math.min(hover.y + 16, window.innerHeight - 48)),
          }}
        >
          {hoverLabel}
        </div>
      )}

      {/* 挂饰 / 星愿弹窗 */}
      {modalState && (
        <MyOrnamentModal
          initialTab={modalState.tab}
          initialProfile={modalState.tab === 'self' ? ornament?.profile ?? null : null}
          initialUsername={ornament?.profile.username ?? ''}
          initialBlessing={ornament?.blessing ?? ''}
          initialFrame={ornament?.frame ?? DEFAULT_FRAME}
          prefillGiftUsername={modalState.giftUser}
          gifts={gifts}
          maxGifts={MAX_GIFTS}
          suggestions={overview?.users ?? []}
          onClose={closeModal}
          onHang={handleHang}
          onGift={handleGift}
          onRemoveGift={handleRemoveGift}
        />
      )}

      {/* V16：许愿木牌编辑弹层 */}
      {wishModalOpen && (
        <WishTagModal
          existing={wishTag}
          defaultName={coBuild?.name ?? GUEST_NAME}
          prefillText={wishPrefill}
          onClose={() => setWishModalOpen(false)}
          onSave={handleSaveWish}
          onRemove={handleRemoveWish}
        />
      )}

      {/* V17 P1：雪地信箱（公共留言板） */}
      {mailboxOpen && (
        <SnowMailboxModal
          defaultName={coBuild?.name ?? GUEST_NAME}
          onClose={() => setMailboxOpen(false)}
          onPosted={(text) => {
            updateJournal((prev) =>
              pushJournalEvent(prev, 'wall', `在雪地信箱留下一句话：「${truncate(text, 16)}」`)
            );
          }}
        />
      )}

      {/* 我的圣诞档案 */}
      {archiveOpen && (
        <MyArchive
          ornament={ornament}
          gifts={gifts}
          journal={journal}
          history={history}
          maxGifts={MAX_GIFTS}
          shareBusy={shareBusy}
          giftBusy={giftBusy}
          yearBusy={yearBusy}
          onClose={() => setArchiveOpen(false)}
          onOpenMe={handleArchiveOpenMe}
          onOpenHang={handleArchiveHang}
          onOpenGiftModal={handleArchiveGiftModal}
          onShare={handleShare}
          onOpenYear={handleArchiveOpenYear}
          onViewGift={handleArchiveViewGift}
          onGiftCard={handleGiftCard}
          onRemoveGift={handleRemoveGift}
          onCopyInvite={() => handleCopyInvite(archiveHasOrnament ? 'me' : 'gift')}
        />
      )}

      {/* 故事导览 */}
      {storyOpen && overview && storyChapters.length > 0 && (
        <StoryOverlay
          chapters={storyChapters}
          index={Math.min(storyIndex, storyChapters.length - 1)}
          hasOrnament={!!ornament}
          hasGift={gifts.length > 0}
          onIndex={setStoryIndex}
          onClose={closeStory}
          onLightsUp={handleLightsUp}
          onOpenWorks={enterWorks}
          onOpenModal={(tab) => {
            closeStory();
            openModal(tab);
          }}
          onAutoStart={() =>
            updateJournal((prev) =>
              pushJournalEvent(
                { ...prev, storyAutoUsed: prev.storyAutoUsed + 1 },
                'story-auto',
                '让故事自动播放'
              )
            )
          }
        />
      )}

      {/* 社区年报 / 我的年报 */}
      {reportTab && overview && (
        <CommunityReport
          overview={overview}
          tagged={tagged}
          initialTab={reportTab}
          ornament={ornament}
          ornamentLoaded={ornamentLoaded}
          gifts={gifts}
          journal={journal}
          quiz={quizResult}
          initialLookupName={reportLookup}
          yearBusy={yearBusy}
          onClose={() => {
            const wasMe = reportTab === 'me';
            setReportTab(null);
            setReportLookup(null);
            // 看完「我的年报」回到树下时，给一件可以留下的事：挂许愿木牌或为伙伴点星
            if (wasMe && !wishTag) setReturnCardOpen(true);
          }}
          onOpenStory={openStory}
          onPickUser={handlePickUserFromReport}
          onLookupChange={setReportLookup}
          onOpenHang={handleOpenHangFromReport}
          onOpenGiftModal={handleOpenGiftFromReport}
          onTabChange={setReportTab}
          onGenerateYearReport={handleYearReport}
          onCopyYearText={handleCopyYearText}
          onCopyInviteUser={handleCopyInviteUser}
          onJournalPatch={handleJournalPatch}
          onOpenQuiz={openQuizReplay}
          onUpdateOrnament={handleUpdateOrnament}
          onUpdateGift={handleUpdateGift}
        />
      )}

      {/* V13：首次入馆问卷 / 重答问卷（全屏覆盖，位于终端之下、其他弹层之上）；V15.5 等终端完全退场后再挂载，让入场转场可见 */}
      {quizOpen && terminalDone && !terminalVisible && (
        <EntryQuiz
          mode={quizMode}
          entering={quizFromBoot}
          onEnterTree={handleQuizEnterTree}
          onViewReport={handleQuizViewReport}
          onSkipAll={handleQuizSkipAll}
        />
      )}

      {/* V14：社区共建生长横幅 —— 树从 0 长成时显示 */}
      {growthPhase !== 'idle' && !terminalVisible && (
        <div className={`grow-hud glass${growthPhase === 'done' ? ' is-done' : ''}`} role="status" aria-live="polite">
          <div className="grow-hud-head">
            <span className="grow-hud-dot" aria-hidden="true" />
            <b>{growthPhase === 'done' ? '树已长成' : '社区共建中'}</b>
            <em>{growthPhase === 'done' ? '每一片针叶都有名字' : '从 0 开始 · 发帖 + 点亮'}</em>
          </div>
          <div className="grow-hud-bar" aria-hidden="true">
            <i />
          </div>
          <div className="grow-hud-meta">
            {growthPhase === 'done' ? (
              <span>
                社区发帖 <b>{postsCount}</b> 篇 · 页面点亮 <b>{journal.litTreeCount}</b> 次
                {coBuild ? ` · 共建者「${coBuild.name}」` : ''} · 与
                {overview ? ` ${fmt(overview.stats.users)} ` : '社区 '}位伙伴一起点亮 2026
              </span>
            ) : (
              <span>
                第 <b>1</b> 束光来自
                {coBuild ? `「${coBuild.name}」` : '你'}；之后每一条社区发帖、每一次页面点亮，都会让树再长一点…
              </span>
            )}
          </div>
        </div>
      )}

      {/* V14：终端启动入口（替代旧加载遮罩）；输入社区名称回车后淡出 */}
      {terminalVisible && (
        <BootTerminal
          ready={terminalReady}
          stats={overview?.stats ?? null}
          scale={terminalScale}
          postsCount={postsCount}
          initialName={coBuild?.name ?? ''}
          leaving={terminalLeaving}
          onStart={handleTerminalStart}
        />
      )}

      {/* V15：社区共建面板（社区发帖 + 页面点亮） */}
      {coBuildOpen && (
        <CoBuildPanel
          onClose={() => setCoBuildOpen(false)}
          tagged={tagged}
          coBuild={coBuild}
          lightsCount={journal.litTreeCount}
          onLight={handleLightsUp}
          onPickTopic={handlePickFromCoBuild}
        />
      )}

      {/* V15：页面点亮时飘过的弹幕层（位于弹层之上、启动终端之下） */}
      <LightDanmaku ref={danmakuRef} />

      {/* V19：拆开树下礼盒的祝福气泡 */}
      {blessing && (
        <GiftBlessing
          key={blessing.id}
          text={blessing.text}
          anchor={blessing.anchor}
          tone={blessing.tone}
          final={blessing.final}
        />
      )}

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}

      {/* 3D 初始化失败提示 */}
      {sceneError && (
        <div className="scene-error glass">
          <b>3D 场景启动失败</b>
          <span>{sceneError}</span>
        </div>
      )}
    </div>
  );
}

/* -------------------------------- 品牌徽章 -------------------------------- */

function BrandCrest({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="crestTree" x1="14" y1="12" x2="34" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9af0c1" />
          <stop offset="0.55" stopColor="#3fc98a" />
          <stop offset="1" stopColor="#1f8f5b" />
        </linearGradient>
        <linearGradient id="crestGold" x1="19" y1="3" x2="29" y2="13" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff6cf" />
          <stop offset="1" stopColor="#ffb347" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" stroke="rgba(255, 210, 122, 0.5)" strokeWidth="1.2" strokeDasharray="1.5 3.2" />
      <circle cx="24" cy="24" r="18.5" stroke="rgba(255, 210, 122, 0.22)" strokeWidth="1" />
      <path
        d="M24 12.5l5.2 6h-2.8l4 5.4h-2.6l2.6 4.2h-3.8v3.2h-5.2v-3.2h-3.8l2.6-4.2h-2.6l4-5.4h-2.8L24 12.5z"
        fill="url(#crestTree)"
      />
      <rect x="22.9" y="33.4" width="2.2" height="4.8" rx="0.9" fill="#9a6a3a" />
      <path d="M24 3.4l1.4 3.4 3.4 1.4-3.4 1.4L24 13l-1.4-3.4L19.2 8.2l3.4-1.4L24 3.4z" fill="url(#crestGold)" />
      <circle cx="12.6" cy="16.2" r="1" fill="#ffe2a6" />
      <circle cx="35.6" cy="19.4" r="0.8" fill="#ffe2a6" />
      <circle cx="34.6" cy="34.2" r="0.9" fill="#ffe2a6" />
    </svg>
  );
}

/* -------------------------------- 图标 -------------------------------- */

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
      <path d="M4 7l8 6 8-6" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.4l2.6 5.5 6 .8-4.4 4.3 1.1 6L12 17.2 6.7 20l1.1-6L3.4 9.7l6-.8L12 3.4z" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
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

function ArchiveIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 4.5h11a3 3 0 013 3V20H8a3 3 0 01-3-3V4.5z" />
      <path d="M5 17a3 3 0 013-3h11M9 8.5h6" />
    </svg>
  );
}

function QuizIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="5" width="16" height="12.5" rx="3" />
      <path d="M8.5 17.5L7 21l4-3.5M9.5 9.5a2.3 2.3 0 114 1.6c-.8.6-1.4 1.1-1.4 2.1" />
      <circle cx="12.1" cy="15.2" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}