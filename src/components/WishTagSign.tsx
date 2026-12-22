import { wishMoodDef, type TreeWishTag } from '../lib/wishTag';

interface Props {
  tag: TreeWishTag;
  onEdit: () => void;
}

function shortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

export default function WishTagSign({ tag, onEdit }: Props) {
  const mood = wishMoodDef(tag.mood);
  return (
    <aside
      className={`wish-tag-sign mood-${tag.mood}`}
      aria-label="我的 2027 许愿木牌，只保存在本机"
      style={{ ['--wish-accent' as string]: mood.color, ['--wish-glow' as string]: mood.glow }}
    >
      <span className="wish-tag-string" aria-hidden="true" />
      <button
        type="button"
        className="wish-tag-board"
        onClick={onEdit}
        title="点击修改我的许愿木牌"
        aria-label={`编辑我的许愿木牌：${tag.text}`}
      >
        <span className="wish-tag-kicker">
          <i aria-hidden="true" />
          我的许愿木牌 · 仅本机
        </span>
        <span className="wish-tag-text">“{tag.text}”</span>
        <span className="wish-tag-meta">
          —— {tag.name}
          {shortDate(tag.createdAt) ? ` · ${shortDate(tag.createdAt)}` : ''}
          <em>{mood.label}</em>
        </span>
        <span className="wish-tag-edit">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 20h4l10.5-10.5a2.1 2.1 0 00-3-3L5 17v3zM13.5 6.5l4 4" />
          </svg>
          点一下改一改
        </span>
      </button>
    </aside>
  );
}