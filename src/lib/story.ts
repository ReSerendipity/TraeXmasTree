import type { Overview, TaggedResult } from '../types';
import { computeScale, daysSince, fmt, fmtDate } from './format';
import { buildYearClock } from './yearbook';

export type StoryPose = 'wide' | 'needles' | 'lights' | 'works' | 'star' | 'finale';

export interface StoryStat {
  label: string;
  value: string;
}

export type StoryAction = 'works' | 'lights' | 'hang' | 'gift';

export interface StoryChapter {
  id: string;
  pose: StoryPose;
  kicker: string;
  title: string;
  lines: string[];
  quote: string;
  stats: StoryStat[];
  actions?: StoryAction[];
}

/**
 * 把社区真实数据编成一篇有温度的「圣诞夜故事」。
 * 所有数字都来自 overview / tagged，不写死；空态（0 投稿）也有专门的叙述。
 */
export function buildStory(overview: Overview, tagged: TaggedResult | null): StoryChapter[] {
  const s = overview.stats;
  const sc = computeScale(s);
  const days = daysSince(s.siteCreatedAt, overview.fetchedAt);
  const startLabel = s.siteCreatedAt ? fmtDate(s.siteCreatedAt).replace(/\//g, '.') : '2026.01.27';
  const worksCount = tagged?.topics.length ?? 0;
  const clock = buildYearClock(overview.fetchedAt);
  // 与图例保持同一口径：比例被性能上限截断时（例如 1:11），文案也随之变化
  const perUser = sc.ratios.users.replace(/^1:/, '');
  const perLike = sc.ratios.likes.replace(/^1:/, '');
  const momentLabel =
    clock.daysToXmas > 0
      ? `${clock.daysToXmas} 天后圣诞`
      : clock.daysToXmas === 0
        ? '圣诞夜'
        : '圣诞已过，新年将至';

  return [
    {
      id: 'seed',
      pose: 'wide',
      kicker: '序章 · 一颗种子',
      title: '一切，从一颗种子开始',
      lines: [
        `${startLabel}，TRAE 中文社区点亮了第一盏灯。`,
        `没有人想到，${days > 0 ? `第 ${days} 天` : '不久之后'}，这里会站起一棵由 ${fmt(s.users)} 位伙伴共同点亮的圣诞树。`,
      ],
      quote: '每一棵大树，都曾是一粒不起眼的种子。',
      stats: [
        { label: '建站日', value: startLabel },
        { label: '已同行', value: days > 0 ? `第 ${days} 天` : '刚刚启程' },
      ],
    },
    {
      id: 'needles',
      pose: 'needles',
      kicker: '第一章 · 针叶',
      title: `${fmt(s.users)} 位伙伴，长成 ${fmt(sc.needles)} 片针叶`,
      lines: [
        `每 ${perUser} 位注册伙伴，化作树上的一片针叶——你现在看到的每一簇绿，背后都是真实的人。`,
        s.usersToday > 0
          ? `今天，又有 ${fmt(s.usersToday)} 位新伙伴推门进来，树上悄悄多了一点新绿。`
          : '每一天，都有人带着问题与好奇推开这扇门。',
      ],
      quote: '写代码的路上，你从来不是一个人。',
      stats: [
        { label: '注册伙伴', value: fmt(s.users) },
        { label: '今日新伙伴', value: `+${fmt(s.usersToday)}` },
        { label: '折算比例', value: `≈ ${sc.ratios.users}` },
      ],
    },
    {
      id: 'lights',
      pose: 'lights',
      kicker: '第二章 · 灯火',
      title: `${fmt(s.likes)} 次点赞，把整棵树点亮`,
      lines: [
        `每 ${perLike} 次点赞是一盏暖灯；${fmt(s.posts)} 篇帖子与回复，化作 ${fmt(sc.flakes)} 片落雪。`,
        s.posts7d > 0 || s.likes7d > 0
          ? `过去 7 天，这里又多了 ${fmt(s.posts7d)} 篇帖子、${fmt(s.likes7d)} 次点赞。`
          : '每一次认真写下的回复，都会让某个人少走一点弯路。',
      ],
      quote: '有人认真写下的每一句话，都值得被看见。',
      stats: [
        { label: '累计点赞', value: fmt(s.likes) },
        { label: '帖子与回复', value: fmt(s.posts) },
        { label: '近 7 日新帖', value: `+${fmt(s.posts7d)}` },
      ],
    },
    {
      id: 'works',
      pose: 'works',
      kicker: '第三章 · 挂球',
      title:
        worksCount > 0
          ? `${worksCount} 件作品，挂成了金色的星`
          : `${fmt(s.topics)} 个主题帖，静静挂在枝头`,
      lines:
        worksCount > 0
          ? [
              `已经有 ${worksCount} 位创作者把作品挂上这棵树，每一颗作品苹果点开，都是一篇认真做完的作品。`,
              '把想法做出来、发到社区，它就会在这棵树上发光。',
            ]
          : [
              `近 30 天里，有 ${fmt(s.active30)} 位伙伴回来过。而 #圣诞VibeCoding 的第一颗作品苹果，还在等一个像你一样的创作者。`,
              '把想法做出来、发到社区，它就会在这棵树上发光。',
            ],
      quote: '把想法做出来，它就会发光。',
      stats: [
        { label: '主题帖', value: fmt(s.topics) },
        { label: '近 30 天活跃', value: fmt(s.active30) },
        { label: '作品苹果', value: `${worksCount} 颗` },
      ],
      actions: ['works'],
    },
    {
      id: 'star',
      pose: 'star',
      kicker: '第四章 · 树顶星',
      title: '树顶那颗星，留给 2026 的我们',
      lines: [
        '它不是一串数字，而是一句祝福：Merry Christmas, Vibe Coder.',
        '愿这一年你熬过的夜、改过的 bug、认真发出的每一篇帖子，都在今夜变成光。',
      ],
      quote: '圣诞快乐，愿社区的光一直亮着。',
      stats: [
        { label: '树上光点', value: `${fmt(sc.needles + sc.lights + sc.balls + sc.stars)} 颗` },
        { label: '此刻', value: momentLabel },
      ],
      actions: ['lights'],
    },
    {
      id: 'finale',
      pose: 'finale',
      kicker: '尾声 · 你的位置',
      title: '这棵树上，还留着一颗给你的挂球',
      lines: [
        '输入你的社区昵称，挂上自己的头像球；或者，为那个帮过你的人点一颗星。',
        '树会长大，数字会变，但 2026 年的这个圣诞，会一直挂在这里。',
      ],
      quote: 'Merry Christmas & Happy Vibe Coding.',
      stats: [
        { label: '我的挂饰', value: '留了一个位置' },
        { label: '给 TA 的星', value: '等你说出口' },
      ],
      actions: ['hang', 'gift'],
    },
  ];
}