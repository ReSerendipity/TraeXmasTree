import { useMemo, useState } from 'react';
import type { TaggedResult, TaggedTopic } from '../types';
import { fmtClock, timeAgo, truncate } from '../lib/format';

interface Props {
  tagged: TaggedResult;
  selectedTopicId?: number | null;
  freshIds?: number[];
  onPick: (topic: TaggedTopic) => void;
  onClose: () => void;
}

type SortMode = 'new' | 'hot';

function hotScore(t: TaggedTopic): number {
  return (t.likeCount ?? 0) * 4 + t.replyCount * 2 + (t.views ?? 0) / 200;
}

export default function WorksPanel({ tagged, selectedTopicId = null, freshIds = [], onPick, onClose }: Props) {
  const topics = tagged.topics;
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('new');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = topics.filter((t) => {
      if (!q) return true;
      const hay = `${t.title} ${t.lastPoster ?? ''} ${t.category ?? ''} ${t.excerpt ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
    const sorted = [...list];
    if (sort === 'hot') {
      sorted.sort((a, b) => {
        const diff = hotScore(b) - hotScore(a);
        if (diff !== 0) return diff;
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      });
    } else {
      sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }
    return sorted;
  }, [topics, query, sort]);

  const searching = query.trim().length > 0;

  return (
    <aside className="works glass" aria-label="圣诞 VibeCoding 作品树">
      <div className="panel-head">
        <div>
          <p className="works-kicker">WORKS ON THE TREE</p>
          <h2 className="panel-title panel-title-lg">圣诞 VibeCoding · 作品树</h2>
          <p className="panel-sub">
            每篇投稿自动挂成一颗红 / 黄苹果 · 更新于 {fmtClock(tagged.fetchedAt)}
          </p>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="返回数据树" title="返回年度数据树">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {topics.length === 0 ? (
        <div className="works-empty">
          <div className="empty-ornament" aria-hidden="true">
            <svg viewBox="0 0 88 88" width="82" height="82" fill="none">
              <circle cx="44" cy="44" r="32" fill="url(#emptyHalo)" opacity="0.55" />
              <path d="M44 12v8M38 16h12" stroke="#ffd98a" strokeWidth="3" strokeLinecap="round" />
              <circle cx="44" cy="46" r="21" fill="url(#ornGrad)" />
              <ellipse cx="36" cy="38" rx="7" ry="4.4" fill="rgba(255, 255, 255, 0.5)" transform="rotate(-28 36 38)" />
              <path d="M70 22l1.8 4.2L76 28l-4.2 1.8L70 34l-1.8-4.2L64 28l4.2-1.8L70 22zM17 62l1.4 3.2 3.2 1.4-3.2 1.4L17 71.2l-1.4-3.2-3.2-1.4 3.2-1.4L17 62z" fill="#ffe2a6" />
              <defs>
                <radialGradient id="ornGrad" cx="0.35" cy="0.3" r="0.85">
                  <stop offset="0" stopColor="#fff3c4" />
                  <stop offset="0.5" stopColor="#ffc857" />
                  <stop offset="1" stopColor="#ff8f3c" />
                </radialGradient>
                <radialGradient id="emptyHalo" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0" stopColor="rgba(255, 200, 100, 0.55)" />
                  <stop offset="1" stopColor="rgba(255, 200, 100, 0)" />
                </radialGradient>
              </defs>
            </svg>
          </div>
          <h3>这棵树还在等第一颗作品苹果</h3>
          <p>
            带着 <span className="tag-chip">#圣诞VibeCoding</span> 标签发帖后，你的作品会自动挂到这里，
            变成一颗点开就能看到原帖的红 / 黄苹果。
          </p>
          <div className="empty-actions">
            <a className="btn btn-primary btn-sm" href={tagged.activityUrl} target="_blank" rel="noreferrer">
              看活动规则
              <ArrowIcon />
            </a>
            <a className="btn btn-ghost btn-sm" href={tagged.categoryUrl} target="_blank" rel="noreferrer">
              去「案例与作品」发帖
              <ArrowIcon />
            </a>
          </div>
          <p className="works-tip">作品苹果每 75 秒自动刷新（切回页面会立即补一次）；发帖后不用改代码，树会自己长出来。</p>
        </div>
      ) : (
        <>
          <div className="works-tools">
            <label className="works-search">
              <SearchIcon />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索作品标题或作者"
                aria-label="搜索作品标题或作者"
                autoComplete="off"
                spellCheck={false}
              />
              {searching && (
                <button
                  type="button"
                  className="works-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="清空搜索"
                  title="清空搜索"
                >
                  <CloseIcon size={11} />
                </button>
              )}
            </label>
            <div className="works-sort" role="group" aria-label="作品排序">
              <button
                type="button"
                className={sort === 'new' ? 'works-sort-btn active' : 'works-sort-btn'}
                aria-pressed={sort === 'new'}
                onClick={() => setSort('new')}
              >
                最新
              </button>
              <button
                type="button"
                className={sort === 'hot' ? 'works-sort-btn active' : 'works-sort-btn'}
                aria-pressed={sort === 'hot'}
                onClick={() => setSort('hot')}
              >
                最热
              </button>
            </div>
          </div>

          <div className="works-count">
            <span className="count-pill">
              {searching ? `${visible.length} / ${topics.length} 颗作品苹果` : `${topics.length} 颗作品苹果`}
            </span>
            <span className="works-tip">点击任意一条，镜头会飞过去</span>
          </div>

          {visible.length === 0 ? (
            <div className="works-no-match">
              <p>没有找到包含「{query.trim()}」的作品。</p>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuery('')}>
                清空搜索
              </button>
            </div>
          ) : (
            <ol className="works-list">
              {visible.map((t, i) => {
                const active = selectedTopicId === t.id;
                const fresh = freshIds.includes(t.id);
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      className={`works-item${active ? ' active' : ''}${fresh ? ' fresh' : ''}`}
                      aria-current={active ? 'true' : undefined}
                      onClick={() => onPick(t)}
                    >
                      <span className="works-index">{String(i + 1).padStart(2, '0')}</span>
                      <span className="works-body">
                        <span className="works-title">
                          {fresh && <span className="works-new">NEW</span>}
                          {truncate(t.title, 40)}
                        </span>
                        <span className="works-meta">
                          {t.lastPoster ? `@${t.lastPoster} · ` : ''}
                          {t.category ? `${t.category} · ` : ''}
                          {timeAgo(t.createdAt)}
                          {t.replyCount > 0 ? ` · ${t.replyCount} 回复` : ''}
                          {typeof t.likeCount === 'number' && t.likeCount > 0 ? ` · ${t.likeCount} 赞` : ''}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
    </aside>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  );
}

function CloseIcon({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}