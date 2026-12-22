import type { OverviewStats } from '../types';
import { computeScale, fmt } from '../lib/format';

interface Props {
  stats: OverviewStats;
  onClose: () => void;
}

export default function Legend({ stats, onClose }: Props) {
  const sc = computeScale(stats);
  const rows = [
    {
      key: 'needles',
      color: '#3cc492',
      name: '针叶 · 社区伙伴',
      value: fmt(stats.users),
      unit: '位',
      ratio: `≈ ${sc.ratios.users}`,
      icon: <NeedleIcon />,
    },
    {
      key: 'lights',
      color: '#ffc857',
      name: '灯串 · 点赞',
      value: fmt(stats.likes),
      unit: '次',
      ratio: `≈ ${sc.ratios.likes}`,
      icon: <BulbIcon />,
    },
    {
      key: 'balls',
      color: '#e0565b',
      name: '圣诞挂饰 · 主题帖',
      value: fmt(stats.topics),
      unit: '个',
      ratio: `≈ ${sc.ratios.topics}`,
      icon: <GiftIcon />,
    },
    {
      key: 'flakes',
      color: '#d7e8ff',
      name: '雪花 · 帖子与回复',
      value: fmt(stats.posts),
      unit: '篇',
      ratio: `≈ ${sc.ratios.posts}`,
      icon: <SnowIcon />,
    },
    {
      key: 'stars',
      color: '#a9bdff',
      name: '星点 · 近 30 天活跃',
      value: fmt(stats.active30),
      unit: '位',
      ratio: `≈ ${sc.ratios.active}`,
      icon: <StarIcon />,
    },
  ];

  return (
    <section className="legend glass" aria-label="数据映射说明">
      <div className="panel-head">
        <div className="legend-head">
          <span className="legend-head-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
              <path d="M12 2.5l2.4 7.1 7.1 2.4-7.1 2.4L12 21.5l-2.4-7.1-7.1-2.4 7.1-2.4L12 2.5z" />
            </svg>
          </span>
          <div>
            <h2 className="panel-title">数据如何变成树</h2>
            <p className="panel-sub">每一束光，都是社区里真实发生过的热闹</p>
          </div>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="收起图例" title="收起">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <ul className="legend-list">
        {rows.map((r) => (
          <li key={r.key} style={{ ['--c' as string]: r.color }}>
            <span className="legend-icon" aria-hidden="true">
              {r.icon}
            </span>
            <div className="legend-text">
              <span className="legend-name">{r.name}</span>
              <span className="legend-value">
                <b>{r.value}</b> {r.unit}
              </span>
            </div>
            <span className="legend-ratio" title="粒子数 : 社区真实数量（为性能按比例缩放）">
              {r.ratio}
            </span>
          </li>
        ))}
      </ul>
      <p className="legend-note">
        头像球来自社区公开活跃用户；<b>礼盒 / 苹果 / 圣诞帽</b> = 主题帖；<b>红 / 黄作品苹果</b> = #圣诞VibeCoding 投稿作品，点开就是原帖；<b>星愿星</b> = 你为某位伙伴点亮的祝福。
      </p>
    </section>
  );
}

/* 用 ✦ 做标题装饰比 emoji 更克制；下面全部是手绘内联 SVG 小图标 */

function NeedleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l4 7h-2.5l3.5 6h-3l3 5H7l3-5H7l3.5-6H8l4-7z" />
    </svg>
  );
}
function BulbIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.6 10.8c.6.5 1.1 1.2 1.1 2.2h5c0-1 .5-1.7 1.1-2.2A6 6 0 0012 3z" />
    </svg>
  );
}
function GiftIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="9.5" width="16" height="10.5" rx="1.6" />
      <path d="M12 9.5V20M4 13.6h16M9 6.4c-1.1 0-1.9-.6-1.9-1.5S7.9 3.5 9 3.5c1.3 0 2.3 1.4 3 2.9.7-1.5 1.7-2.9 3-2.9 1.1 0 1.9.6 1.9 1.4S16.1 6.4 15 6.4" />
    </svg>
  );
}
function SnowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9 4l3 2 3-2M9 20l3-2 3 2" />
    </svg>
  );
}
function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l2.5 5.6 6.1.6-4.6 4.1 1.3 6-5.3-3.2L6.7 19.3l1.3-6L3.4 9.2l6.1-.6L12 3z" />
    </svg>
  );
}