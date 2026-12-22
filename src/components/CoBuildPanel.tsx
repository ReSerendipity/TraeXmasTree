import type { TaggedResult, TaggedTopic } from '../types';
import type { CoBuildState } from '../lib/cobuild';
import { fmt, fmtClock, timeAgo, truncate } from '../lib/format';

interface Props {
  onClose: () => void;
  tagged: TaggedResult | null;
  coBuild: CoBuildState | null;
  lightsCount: number;
  onLight: () => void;
  onPickTopic: (topic: TaggedTopic) => void;
}

/* V15：社区共建面板 —— 把共建拆成两条看得见的路：
   01 社区发帖（真实 #圣诞VibeCoding 投稿 → 苹果）
   02 页面点亮（本机点亮次数 → 每次触发弹幕） */

export default function CoBuildPanel({ onClose, tagged, coBuild, lightsCount, onLight, onPickTopic }: Props) {
  const topics = tagged?.topics ?? [];
  const postsCount = tagged?.tag.topicCount ?? topics.length;
  const latest = topics.slice(0, 6);

  return (
    <div
      className="cobuild-mask"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="cobuild-panel glass" role="dialog" aria-modal="true" aria-label="社区共建">
        <div className="cobuild-ribbon" aria-hidden="true" />
        <header className="cobuild-head">
          <div>
            <p className="cobuild-kicker">CO-BUILD · 2026</p>
            <h2 className="cobuild-title">一起把这棵圣诞树共建起来</h2>
            <p className="cobuild-sub">
              两种方式都算数：在社区里发帖，把作品挂成苹果；在页面里点亮，让灯串和弹幕一起亮起来。
            </p>
          </div>
          <button type="button" className="icon-btn cobuild-close" onClick={onClose} aria-label="关闭共建面板" title="关闭">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="cobuild-ways">
          <article className="cobuild-way cobuild-way-post">
            <div className="cobuild-way-top">
              <span className="cobuild-way-no">01</span>
              <span className="cobuild-way-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
                  <path d="M12 7.4c-1.7-1.8-5.6-1.4-5.6 2.1 0 2.6 3 4.4 5.6 5.1 2.6-.7 5.6-2.5 5.6-5.1 0-3.5-3.9-3.9-5.6-2.1z" fill="#e2564a" />
                  <path d="M12 7.2c0-1.4.8-2.4 2-2.8M12.2 7.4c.5-1 1.4-1.6 2.4-1.8" stroke="#83f6b9" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
              <span className="cobuild-way-tag">社区发帖</span>
              <span className="cobuild-way-chip">自动挂成苹果</span>
            </div>
            <p className="cobuild-way-num">
              <b>{fmt(postsCount)}</b>
              <span>篇</span>
            </p>
            <p className="cobuild-way-label">
              <span className="tag-chip">#圣诞VibeCoding</span> 投稿正在树上结果
            </p>
            <p className="cobuild-way-desc">
              在 TRAE 社区带着 <b>#圣诞VibeCoding</b> 发帖，每篇投稿会自动变成树上的红 / 黄苹果，点开就是原帖；不用改代码，树会自己长出新作品。
            </p>
            <div className="cobuild-way-actions">
              <a
                className="btn btn-primary btn-sm"
                href={tagged?.categoryUrl ?? 'https://forum.trae.cn/c/10-category/10'}
                target="_blank"
                rel="noreferrer"
              >
                去社区发帖
                <ArrowIcon />
              </a>
              <a
                className="btn btn-ghost btn-sm"
                href={tagged?.activityUrl ?? 'https://forum.trae.cn/t/topic/615886'}
                target="_blank"
                rel="noreferrer"
              >
                看活动规则
                <ArrowIcon />
              </a>
            </div>
            <p className="cobuild-way-foot">
              {tagged ? `数据更新于 ${fmtClock(tagged.fetchedAt)} · 每 75 秒自动发现新投稿` : '等待社区公开数据刷新'}
            </p>
          </article>

          <article className="cobuild-way cobuild-way-light">
            <div className="cobuild-way-top">
              <span className="cobuild-way-no">02</span>
              <span className="cobuild-way-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
                  <path d="M12 2.6l1.7 5 5 1.7-5 1.7-1.7 5-1.7-5-5-1.7 5-1.7 1.7-5z" fill="#ffd37a" />
                </svg>
              </span>
              <span className="cobuild-way-tag">页面点亮</span>
              <span className="cobuild-way-chip">每次都有弹幕</span>
            </div>
            <p className="cobuild-way-num">
              <b>{fmt(lightsCount)}</b>
              <span>次</span>
            </p>
            <p className="cobuild-way-label">你已为这棵树点亮 {fmt(lightsCount)} 次</p>
            <p className="cobuild-way-desc">
              每点一次「点亮全树」，灯光会传遍整棵树，三条弹幕会从屏幕上飘过——你的社区名称也会跟着弹幕，把 2026 的祝福留给下一位来访者。
            </p>
            <div className="cobuild-way-actions">
              <button type="button" className="btn btn-primary btn-sm cobuild-light-btn" onClick={onLight}>
                <SparkIcon />
                点亮一次（弹幕飘过）
              </button>
            </div>
            <p className="cobuild-way-foot">本机点亮次数保存在浏览器里 · 每次点亮都会计入这棵树</p>
          </article>
        </div>

        <section className="cobuild-latest" aria-label="最新发帖共建">
          <div className="cobuild-section-head">
            <h3>最新发帖共建</h3>
            <span>
              共 {fmt(postsCount)} 篇 · 点开任意一篇，会在树上聚焦到对应的苹果
            </span>
          </div>
          {latest.length === 0 ? (
            <div className="cobuild-empty">
              <p>还没有带 #圣诞VibeCoding 的投稿，第一篇作品可以是你。</p>
              <a
                className="btn btn-primary btn-sm"
                href={tagged?.categoryUrl ?? 'https://forum.trae.cn/c/10-category/10'}
                target="_blank"
                rel="noreferrer"
              >
                去发第一帖
                <ArrowIcon />
              </a>
            </div>
          ) : (
            <ol className="cobuild-feed">
              {latest.map((t, i) => (
                <li key={t.id}>
                  <button type="button" className="cobuild-feed-item" onClick={() => onPickTopic(t)}>
                    <span className={`cobuild-feed-apple ${i % 2 === 0 ? 'is-red' : 'is-yellow'}`} aria-hidden="true" />
                    <span className="cobuild-feed-body">
                      <b>{truncate(t.title.trim(), 34)}</b>
                      <em>
                        @{t.lastPoster || '社区伙伴'}
                        <i>·</i>
                        {timeAgo(t.createdAt)}
                        <i>·</i>
                        {t.replyCount} 回复 / {t.likeCount ?? 0} 赞
                      </em>
                    </span>
                    <span className="cobuild-feed-go" aria-hidden="true">
                      看树上的苹果
                      <ArrowIcon />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>

        <footer className="cobuild-foot">
          <span>
            共建者 {coBuild ? `「${coBuild.name}」` : '（还未在首页入列）'} · 本机共建足迹 {coBuild?.deeds.length ?? 0} 条
          </span>
          <em>共建不是解锁，是这棵树真的需要你。</em>
        </footer>
      </section>
    </div>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    </svg>
  );
}