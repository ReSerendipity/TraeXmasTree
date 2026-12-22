import type { YearColorId } from '../types';

/**
 * V13：首次入馆问卷（TRAE宝 主持）
 * 参考 B 站 2026 年度报告《宝藏博物馆》的实机结论：
 *  - 叙事骨架是「入馆参观」：一屏一题（一屏一展品），不堆图表；
 *  - 每屏只做一件事：TRAE宝 提问 → 选一件「展品」→ 得到一句判词；
 *  - 结尾先打码「？？？」再揭晓「观展身份」（对应 B 站称号悬念揭晓）；
 *  - 全部题目与 TRAE 社区 / TRAE 程序相关，每题都可以跳过；
 *  - 答完（即使跳过若干题）即解锁「我的年报」里的专属判词与预填关键词 / 寄语。
 */

export const QUIZ_KEY = 'trae-xmas-quiz-v1';
export const QUIZ_DISMISSED_KEY = 'trae-xmas-quiz-skipped-v1';

export type QuizPersonaId =
  | 'builder'
  | 'debugger'
  | 'maker'
  | 'community'
  | 'reader'
  | 'wanderer';

export type QuizHostPose = 'ask' | 'listen' | 'think' | 'cheer';

export interface QuizOption {
  id: string;
  /** 选中后盖到展签册上的短标签 */
  stamp: string;
  /** 选项主文案（展品铭牌） */
  label: string;
  /** 一行补充说明 */
  detail?: string;
  /** 选中后 TRAE宝 的一句判词 */
  reply: string;
  /** 计入观展身份的分值 */
  weights: Partial<Record<QuizPersonaId, number>>;
}

export interface QuizStationMeta {
  key: 'moment' | 'tool' | 'echo' | 'exhibit' | 'letter';
  short: string;
  color: string;
  soft: string;
  caption: string;
}

export interface QuizQuestion {
  id: string;
  /** 展馆站点名，如「入馆第一站 · 初见」 */
  station: string;
  /** 问题（TRAE宝 的气泡提问） */
  prompt: string;
  /** 问题下的小提示 */
  hint?: string;
  host: QuizHostPose;
  /** 跳过这题时 TRAE宝 的回应 */
  skipReply: string;
  options: QuizOption[];
}

export interface QuizAnswer {
  questionId: string;
  optionId: string | null;
  skipped: boolean;
}

export interface QuizResult {
  version: 1;
  completedAt: string;
  answers: QuizAnswer[];
  answeredCount: number;
  personaId: QuizPersonaId;
  skippedAll: boolean;
}

export interface QuizPersona {
  id: QuizPersonaId;
  title: string;
  english: string;
  /** 展签上的一句副题 */
  tagline: string;
  /** TRAE宝 的完整判词 */
  verdict: string;
  /** 若一题都没答（全部跳过）时的判词 */
  quietVerdict: string;
  /** 预填到年报的年度关键词 */
  keyword: string;
  /** 预填到年报的 2027 寄语 */
  yearWish: string;
  colorId: YearColorId;
}

/** TRAE宝 主持人立绘（由本机 ComfyUI Qwen-Image-2.1 编辑工作流生成，放在 public/trae-ba） */
export const HOST_IMAGES: Record<QuizHostPose, string> = {
  ask: '/trae-ba/host-ask.png',
  listen: '/trae-ba/host-listen.png',
  think: '/trae-ba/host-think.png',
  cheer: '/trae-ba/host-cheer.png',
};

/** V17：五站展签收集制的站点视觉元数据（与 QUIZ_QUESTIONS 一一对应） */
export const QUIZ_STATION_META: QuizStationMeta[] = [
  { key: 'moment', short: '初见', color: '#ffcf6e', soft: 'rgba(255, 207, 110, 0.16)', caption: '时刻展品' },
  { key: 'tool', short: '工具间', color: '#32f08c', soft: 'rgba(50, 240, 140, 0.15)', caption: '协作工具' },
  { key: 'echo', short: '回声', color: '#7cc4ff', soft: 'rgba(124, 196, 255, 0.16)', caption: '社区回声' },
  { key: 'exhibit', short: '展馆', color: '#c7a6ff', soft: 'rgba(199, 166, 255, 0.16)', caption: '年度展品' },
  { key: 'letter', short: '2027', color: '#ff9aac', soft: 'rgba(255, 154, 172, 0.16)', caption: '未来来信' },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-first-meet',
    station: '入馆第一站 · 初见',
    prompt: '今年，你和 TRAE 最先熟起来的是哪一种时刻？',
    hint: '选最像你的那一件「展品」，没有标准答案。',
    host: 'ask',
    skipReply: '跳过也没关系，往前走，展厅里还有很多东西。',
    options: [
      {
        id: 'q1-a',
        stamp: '第一次点亮',
        label: '第一次打开 TRAE，看它替我把项目跑起来',
        detail: '那一刻只有一个念头：原来还能这样写。',
        reply: '第一次见面，它就先替你把一小块世界点亮了。',
        weights: { wanderer: 2, builder: 1 },
      },
      {
        id: 'q1-b',
        stamp: '聊成现实',
        label: '在对话框里一句一句，把想法聊成能用的东西',
        detail: '从「我想要」到「它居然真的能用」。',
        reply: '你负责想，它负责陪你把想法变成真的。',
        weights: { builder: 3 },
      },
      {
        id: 'q1-c',
        stamp: '红灯变绿',
        label: '为了一个红灯，和 TRAE 一起改到它变绿',
        detail: '报错、重试、再试一次。',
        reply: '红灯亮着的时候，你没有走开。记住这份耐心。',
        weights: { debugger: 3 },
      },
      {
        id: 'q1-d',
        stamp: '留下掌声',
        label: '在社区里翻别人的经验帖，顺手留了个赞',
        detail: '先看看别人怎么走，再决定自己往哪走。',
        reply: '你从别人的脚步里认路，也把自己的掌声留在了那儿。',
        weights: { community: 2, reader: 1 },
      },
    ],
  },
  {
    id: 'q2-work-style',
    station: '入馆第二站 · 工具间',
    prompt: '打开 TRAE 的时候，你最常做的事是？',
    hint: '这是你 2026 年和 AI 协作的方式。',
    host: 'ask',
    skipReply: '好，那我们不急着给习惯下定义。下一站见。',
    options: [
      {
        id: 'q2-a',
        stamp: '稳指挥官',
        label: '先让 Agent 读一遍项目，再列计划动手',
        detail: '把方向盘握稳，把琐事交出去。',
        reply: '你先看全局，再让它出发——这是很稳的指挥官节奏。',
        weights: { builder: 2, wanderer: 1 },
      },
      {
        id: 'q2-b',
        stamp: '自己拍板',
        label: '关键代码自己写，重复的活交给 AI',
        detail: '该我拍板的地方，我一个字都不省。',
        reply: '你把 AI 当搭档，而不是替身。手上的功夫还在。',
        weights: { maker: 2, debugger: 1 },
      },
      {
        id: 'q2-c',
        stamp: '贴报错的人',
        label: '边调试边问，把报错原样贴给 TRAE 看',
        detail: '「它说这几行有问题，你怎么看？」',
        reply: '报错贴过去，问题就被人接住了——这是你今年的常用招式。',
        weights: { debugger: 3 },
      },
      {
        id: 'q2-d',
        stamp: '先逛再试',
        label: '先逛模板、看别人怎么用，再回来试自己的',
        detail: '多读一遍别人的做法，少走一点弯路。',
        reply: '你总先看一圈，把别人的好办法悄悄装进自己口袋。',
        weights: { reader: 2, community: 1 },
      },
    ],
  },
  {
    id: 'q3-community-role',
    station: '入馆第三站 · 社区回声',
    prompt: '今年在 TRAE 社区，你最像哪一种人？',
    hint: '社区是由发帖、回复、阅读和一起玩的人组成的。',
    host: 'listen',
    skipReply: '好，这一站先安静路过，也算来过。',
    options: [
      {
        id: 'q3-a',
        stamp: '写下踩坑',
        label: '会发主题帖，把踩过的坑和做成的东西记下来',
        detail: '哪怕只有一个人用得上，也值得写。',
        reply: '你把走过的路留在帖子里，后来的人会看见。',
        weights: { community: 2, maker: 2 },
      },
      {
        id: 'q3-b',
        stamp: '认真回帖',
        label: '常在别人的帖子下面认真回复、答疑',
        detail: '「我也遇到过，我是这样解决的。」',
        reply: '有人提问的时候，你愿意认真接住——这很难得。',
        weights: { community: 3 },
      },
      {
        id: 'q3-c',
        stamp: '安静看帖',
        label: '安静看帖、收藏，偶尔点一个赞',
        detail: '不常出声，但好内容都被你记住了。',
        reply: '不常出声的人，也在认真看每一件展品。',
        weights: { reader: 3 },
      },
      {
        id: 'q3-d',
        stamp: '挂出作品',
        label: '参加 #圣诞VibeCoding 这类活动，把作品挂出来',
        detail: '把做出来的东西，真的摆到大家面前。',
        reply: '你不只来逛展，还把作品挂上了墙。树上会记住它。',
        weights: { maker: 3 },
      },
    ],
  },
  {
    id: 'q4-exhibit-choice',
    station: '入馆第四站 · 特别展馆',
    prompt: '如果 2026 是一间展厅，你最想放进哪一件展品？',
    hint: '只能选一件的话，你希望 2026 被记住的是——',
    host: 'think',
    skipReply: '没关系，有些展品还在路上，不急着定。',
    options: [
      {
        id: 'q4-a',
        stamp: '跑通的项目',
        label: '一个终于跑通、能拿得出手的项目',
        detail: '它不一定完美，但它真的能用了。',
        reply: '你相信做出来的东西自己会说话。它已经站在展台上了。',
        weights: { maker: 2, builder: 2 },
      },
      {
        id: 'q4-b',
        stamp: '被看见的话',
        label: '一句被伙伴点亮、认真回复过的话',
        detail: '原来我写的东西，真的有人看到。',
        reply: '被人看见的那一刻，你记了很久。这就是社区的意义。',
        weights: { community: 3 },
      },
      {
        id: 'q4-c',
        stamp: '没做完的想法',
        label: '一个还没做完、但舍不得放弃的想法',
        detail: '它还在路上，明年接着做。',
        reply: '没做完不代表没发生。你的展厅里，永远有下一件作品。',
        weights: { builder: 2, wanderer: 2, debugger: 1 },
      },
      {
        id: 'q4-d',
        stamp: '2026 的记录',
        label: '一张写着 2026 的记录，一次和社区的相遇',
        detail: '证明这一年，我真的来过。',
        reply: '有些年份不需要作品来证明，你来过就是意义。',
        weights: { wanderer: 2, reader: 1 },
      },
    ],
  },
  {
    id: 'q5-next-year',
    station: '入馆第五站 · 寄给 2027',
    prompt: '2027 年，你想对 TRAE 说的一句是？',
    hint: '这句话会被留在你的专属年报里，当作写给明年的注脚。',
    host: 'think',
    skipReply: '那就把这句话留给明年的你，慢慢想。',
    options: [
      {
        id: 'q5-a',
        stamp: '继续造物',
        label: '「今年辛苦了，继续陪我造点真东西吧。」',
        detail: '少一点空想，多一点能跑起来的东西。',
        reply: '那就约好：明年也一起把想法落到地上。',
        weights: { builder: 2, maker: 2 },
      },
      {
        id: 'q5-b',
        stamp: '用得更野',
        label: '「明年想从‘会用’，变成‘用得更野’。」',
        detail: '想知道自己还能把它用到多远。',
        reply: '野一点好。会用它的人，明年会走得更远。',
        weights: { wanderer: 2, builder: 1 },
      },
      {
        id: 'q5-c',
        stamp: '写给别人',
        label: '「希望明年的我，也能把踩过的坑写给别人。」',
        detail: '自己淋过雨，也替别人撑一下伞。',
        reply: '写下来，你的经验就会成为别人的地图。',
        weights: { community: 2, maker: 1 },
      },
      {
        id: 'q5-d',
        stamp: '喜欢的事',
        label: '「愿我们都在树下，还在做喜欢的事。」',
        detail: '慢一点也没关系，喜欢就够了。',
        reply: '那就慢慢走。树一直都在，你也一直都在。',
        weights: { community: 1, reader: 1, wanderer: 1 },
      },
    ],
  },
];

export const QUIZ_PERSONAS: Record<QuizPersonaId, QuizPersona> = {
  builder: {
    id: 'builder',
    title: '灵感造物家',
    english: 'THE IDEA BUILDER',
    tagline: '把脑子里的念头，一句一句变成真的',
    verdict:
      '你像一个带着图纸进馆的人：想到什么，就想把它做出来。2026 年，你在 TRAE 里说的那些「如果能这样就好了」，后来都悄悄变成了能跑的东西。',
    quietVerdict:
      '你这次只是路过展台，但别急着把想法收起来。那些还没做完的念头，明年还在等你把它做出来。',
    keyword: '把想法聊成现实',
    yearWish: '明年也把脑子里的想法，一页页做成真的。',
    colorId: 'aurora',
  },
  debugger: {
    id: 'debugger',
    title: '深夜守灯人',
    english: 'THE NIGHT WATCHER',
    tagline: '红灯不灭，你不走',
    verdict:
      '你和一行行报错对视过，也耐着性子把「明明没错」的地方重看了一遍又一遍。别人看到的是终于跑通，你记得的，是灯下每一次重试。',
    quietVerdict:
      '你这次只是路过，但你的耐心还在。那些让你停下来想办法的问题，早晚会被你亲手解决。',
    keyword: '把红灯调成绿灯',
    yearWish: '愿明年的每一个 bug，都有被解决的那一刻。',
    colorId: 'dusk',
  },
  maker: {
    id: 'maker',
    title: '参展造物者',
    english: 'THE EXHIBITOR',
    tagline: '做出来，还要把它挂出来',
    verdict:
      '你相信做出来的东西比说出来的更响亮。2026 年，你把认真做完的作品摆到了大家面前，树上的每一颗红 / 黄苹果，都是一个可以被点击的「我真的做出来了」。',
    quietVerdict:
      '你这次只是来看看展。没关系，展厅里永远给下一个作品留着位置。',
    keyword: '把作品挂上树',
    yearWish: '明年继续把认真做完的东西，挂到更多人面前。',
    colorId: 'gold',
  },
  community: {
    id: 'community',
    title: '社区回声',
    english: 'THE ECHO',
    tagline: '有人提问，也有人认真回答',
    verdict:
      '你不是只把社区当作资料库：你发过帖、回过问题，或者认真给过别人一个赞。你留下的声音不大，却总能在某个人需要的时候传回去。',
    quietVerdict:
      '你这次只是进来转了转。下次想问什么、想说什么，都可以留一句——这里有人会接住。',
    keyword: '认真接住彼此',
    yearWish: '愿明年的社区，依然有人提问，也有人认真回答。',
    colorId: 'pine',
  },
  reader: {
    id: 'reader',
    title: '常驻看馆人',
    english: 'THE REGULAR',
    tagline: '看过的每一帖，都算数',
    verdict:
      '你安静地看过很多帖子，把别人的经验一点点收进自己的口袋。你不一定每次都出声，但你知道自己是从哪一页开始学会的。',
    quietVerdict:
      '你这次只是路过门口。没关系，展厅一直开着，什么时候想进来看都行。',
    keyword: '在别人的经验里取经',
    yearWish: '明年也要慢慢看，把看过的都变成自己的。',
    colorId: 'pine',
  },
  wanderer: {
    id: 'wanderer',
    title: '还在赶路的人',
    english: 'THE WAYFARER',
    tagline: '对没做过的事，还愿意说「试试看」',
    verdict:
      '你没有把自己钉在某一种身份上：好奇来了就多逛两站，想法来了就动手试试。2026 对你来说不是一张成绩单，而是一段还在继续的路。',
    quietVerdict:
      '你这次只是路过展厅，一题都没答也没关系。2026 的展签上，依然留着你的名字——明年再来看看。',
    keyword: '把好奇留在路上',
    yearWish: '愿明年的我，还愿意对没做过的事说「试试看」。',
    colorId: 'aurora',
  },
};

const PERSONA_PRIORITY: QuizPersonaId[] = ['builder', 'debugger', 'maker', 'community', 'reader', 'wanderer'];

/** 按回答计算观展身份：取总分最高的一项；平分时按固定顺序优先，全部跳过则落在「还在赶路的人」 */
export function computeQuizPersona(answers: QuizAnswer[]): QuizPersonaId {
  const scores: Record<QuizPersonaId, number> = {
    builder: 0,
    debugger: 0,
    maker: 0,
    community: 0,
    reader: 0,
    wanderer: 0,
  };
  let any = false;
  for (const ans of answers) {
    if (ans.skipped || !ans.optionId) continue;
    const q = QUIZ_QUESTIONS.find((x) => x.id === ans.questionId);
    const o = q?.options.find((x) => x.id === ans.optionId);
    if (!o) continue;
    any = true;
    for (const [key, val] of Object.entries(o.weights)) {
      scores[key as QuizPersonaId] += val ?? 0;
    }
  }
  if (!any) return 'wanderer';
  let best: QuizPersonaId = PERSONA_PRIORITY[0];
  let bestScore = -1;
  for (const id of PERSONA_PRIORITY) {
    if (scores[id] > bestScore) {
      best = id;
      bestScore = scores[id];
    }
  }
  return best;
}

export function buildQuizResult(answers: QuizAnswer[], now = new Date().toISOString()): QuizResult {
  const answeredCount = answers.filter((a) => !a.skipped && a.optionId).length;
  return {
    version: 1,
    completedAt: now,
    answers,
    answeredCount,
    personaId: computeQuizPersona(answers),
    skippedAll: answeredCount === 0,
  };
}

export function quizPersonaFor(result: QuizResult | null | undefined): QuizPersona | null {
  if (!result) return null;
  return QUIZ_PERSONAS[result.personaId] ?? QUIZ_PERSONAS.wanderer;
}

function isAnswer(raw: unknown, qid: string): raw is QuizAnswer {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  return r.questionId === qid && typeof r.skipped === 'boolean' && (r.optionId === null || typeof r.optionId === 'string');
}

export function normalizeQuizResult(raw: unknown): QuizResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.version !== 1 || !Array.isArray(r.answers)) return null;
  const answers: QuizAnswer[] = [];
  for (const q of QUIZ_QUESTIONS) {
    const found = (r.answers as unknown[]).find((a) => isAnswer(a, q.id));
    if (!found) return null;
    const validOption = found.skipped ? null : found.optionId && q.options.some((o) => o.id === found.optionId) ? found.optionId : null;
    answers.push({
      questionId: q.id,
      optionId: validOption,
      skipped: found.skipped || !validOption,
    });
  }
  return buildQuizResult(answers, typeof r.completedAt === 'string' && r.completedAt ? r.completedAt : new Date().toISOString());
}

export function readQuizResult(): QuizResult | null {
  try {
    const raw = localStorage.getItem(QUIZ_KEY);
    return raw ? normalizeQuizResult(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function writeQuizResult(result: QuizResult): void {
  try {
    localStorage.setItem(QUIZ_KEY, JSON.stringify(result));
  } catch {
    /* 隐私模式或容量不足时静默失败 */
  }
}

export function clearQuizResult(): void {
  try {
    localStorage.removeItem(QUIZ_KEY);
    localStorage.removeItem(QUIZ_DISMISSED_KEY);
  } catch {
    /* ignore */
  }
}

export function readQuizDismissed(): boolean {
  try {
    return localStorage.getItem(QUIZ_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeQuizDismissed(): void {
  try {
    localStorage.setItem(QUIZ_DISMISSED_KEY, '1');
  } catch {
    /* ignore */
  }
}

/** 根据问卷结果给年报预填字段的补丁（只填空字段，不覆盖用户已经写过的内容） */
export function quizJournalPrefill(
  result: QuizResult,
  journal: { keyword: string; yearWish: string; yearColor?: string }
): {
  keyword?: string;
  keywordCustom?: boolean;
  yearWish?: string;
  yearColor?: YearColorId;
} {
  const persona = QUIZ_PERSONAS[result.personaId] ?? QUIZ_PERSONAS.wanderer;
  const patch: { keyword?: string; keywordCustom?: boolean; yearWish?: string; yearColor?: YearColorId } = {};
  if (!journal.keyword.trim()) {
    patch.keyword = persona.keyword;
    patch.keywordCustom = false;
  }
  if (!journal.yearWish.trim()) {
    patch.yearWish = persona.yearWish;
  }
  if (!journal.yearColor) {
    patch.yearColor = persona.colorId;
  }
  return patch;
}

/** 一道题里某个选项的短编号，用于复盘（A/B/C/D） */
export function optionLetter(index: number): string {
  return ['A', 'B', 'C', 'D', 'E', 'F'][index] ?? String(index + 1);
}