import type { UserProfile } from '../types';

export interface Persona {
  /** 社区人格称号，如「守夜的点灯人」 */
  title: string;
  /** 一句有温度的解释 */
  line: string;
  /** 分享卡 / 小标签用的短称号 */
  short: string;
}

/**
 * 把公开资料里的数字，翻译成一个有温度的「社区人格」。
 * 只使用 /u/{name}.json 里真实存在的字段：joinedDays / readHours / badgeCount / score。
 */
export function profilePersona(p: UserProfile): Persona {
  const days = p.joinedDays ?? 0;
  const hours = p.readHours ?? 0;
  const badges = p.badgeCount ?? 0;
  const score = p.score ?? 0;

  if (days >= 300) {
    return {
      title: '开荒的松枝',
      line: '社区点亮的最初那些日子，就有你的名字。',
      short: '社区开荒者',
    };
  }
  if (hours >= 120) {
    return {
      title: '守夜的点灯人',
      line: `你在社区读过的 ${hours} 小时，后来都成了别人的光。`,
      short: '守夜点灯人',
    };
  }
  if (badges >= 10) {
    return {
      title: '拾光收藏家',
      line: `${badges} 枚徽章，是你和社区一起走过的刻度。`,
      short: '拾光收藏家',
    };
  }
  if (score >= 3000) {
    return {
      title: '社区常青树',
      line: `${score.toLocaleString('zh-CN')} 分社区积分，是时间给你的年轮。`,
      short: '社区常青树',
    };
  }
  if (days >= 30) {
    return {
      title: '追光的同行者',
      line: `与社区同行的第 ${days} 天，树上有你的一片针叶。`,
      short: '追光同行者',
    };
  }
  if (days > 0) {
    return {
      title: '圣诞新旅人',
      line: `来到这棵树下的第 ${days} 天，你是今年最好的礼物。`,
      short: '圣诞新旅人',
    };
  }
  return {
    title: '圣诞旅人',
    line: '每一个来到树下的人，都会让这棵树更亮一点。',
    short: '圣诞旅人',
  };
}