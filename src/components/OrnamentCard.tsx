import { useEffect, useState } from 'react';
import type {
  CommunityUser,
  GiftStarState,
  MeOrnament,
  OverviewStats,
  PickData,
  TaggedTopic,
  TopicDetail,
  UserProfile,
} from '../types';
import { fetchTopicDetail } from '../lib/api';
import { fmt, fmtTime } from '../lib/format';
import { moodDef } from '../lib/gifts';
import { profilePersona } from '../lib/persona';
import { frameDef } from '../lib/frames';
import { FramedAvatar } from './FrameGlyph';

interface Props {
  selected: PickData;
  ornament: MeOrnament | null;
  gift: GiftStarState | null;
  giftIndex?: number;
  giftTotal?: number;
  stats: OverviewStats;
  topicIndex: number | null;
  onClose: () => void;
  onLightsUp: () => void;
  onEditMe: () => void;
  onGenerateShare: () => void;
  shareBusy: boolean;
  onGiftUser: (username: string) => void;
  onGenerateGiftCard: (giftId?: string) => void;
  giftBusy: boolean;
  onEditGift: () => void;
  onRemoveGift: (giftId?: string) => void;
  onOpenStory: () => void;
  onCopyInvite: (kind: 'me' | 'gift', giftId?: string) => void;
  onOpenYearReport: () => void;
}

export default function OrnamentCard(props: Props) {
  const { selected, onClose } = props;

  return (
    <section className="card glass" role="dialog" aria-label="挂饰详情">
      <i className="card-flourish tl" aria-hidden="true" />
      <i className="card-flourish tr" aria-hidden="true" />
      <i className="card-flourish bl" aria-hidden="true" />
      <i className="card-flourish br" aria-hidden="true" />
      <div className="card-glow" aria-hidden="true" />
      <button className="icon-btn card-close" onClick={onClose} aria-label="关闭" title="关闭">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      {selected.kind === 'avatar' && <AvatarBody user={selected.user} onGiftUser={props.onGiftUser} />}
      {selected.kind === 'star' && (
        <StarBody stats={props.stats} onLightsUp={props.onLightsUp} onOpenStory={props.onOpenStory} />
      )}
      {selected.kind === 'topic' && <TopicBody topic={selected.topic} index={props.topicIndex} />}
      {selected.kind === 'me' && props.ornament && (
        <MeBody
          profile={props.ornament.profile}
          blessing={props.ornament.blessing}
          frame={props.ornament.frame}
          shareBusy={props.shareBusy}
          onEditMe={props.onEditMe}
          onGenerateShare={props.onGenerateShare}
          onOpenYearReport={props.onOpenYearReport}
          onCopyInvite={() => props.onCopyInvite('me')}
        />
      )}
      {selected.kind === 'gift' && props.gift && (
        <GiftBody
          gift={props.gift}
          giftIndex={props.giftIndex}
          giftTotal={props.giftTotal}
          sender={props.ornament?.profile ?? null}
          giftBusy={props.giftBusy}
          onGenerateGiftCard={props.onGenerateGiftCard}
          onEditGift={props.onEditGift}
          onRemoveGift={props.onRemoveGift}
          onCopyInvite={props.onCopyInvite}
        />
      )}
    </section>
  );
}

/* ------------------------------- 头像球 ------------------------------- */

function AvatarBody({ user, onGiftUser }: { user: CommunityUser; onGiftUser: (username: string) => void }) {
  return (
    <div className="card-body">
      <div className="card-kicker">
        <KickerStar />
        社区伙伴 · 头像挂球
      </div>
      <div className="person-row">
        <img className="avatar avatar-lg ring-gold" src={user.avatar} alt={user.name} draggable={false} />
        <div className="person-info">
          <h3 className="card-title">{user.name}</h3>
          <p className="person-handle">@{user.username}</p>
          {user.title && <span className="title-chip">{user.title}</span>}
        </div>
      </div>
      <p className="card-text">
        Ta 的发帖、回复和点赞，都在这棵树上化作了光。每一个亮着的头像，都是 TRAE 社区里真实存在过的热闹。
      </p>
      <div className="card-actions">
        <button className="btn btn-gift" onClick={() => onGiftUser(user.username)}>
          <StarIcon />
          为 TA 点一颗星
        </button>
      </div>
      <p className="card-foot">
        如果你曾被 Ta 的某篇帖子照亮过，就把一句谢谢挂成树上的星愿——只保存在你的浏览器里。
      </p>
    </div>
  );
}

/* ------------------------------- 树顶星 ------------------------------- */

function StarBody({
  stats,
  onLightsUp,
  onOpenStory,
}: {
  stats: OverviewStats;
  onLightsUp: () => void;
  onOpenStory: () => void;
}) {
  return (
    <div className="card-body">
      <div className="card-kicker">
        <KickerStar />
        树顶星 · 2026 圣诞快乐
      </div>
      <h3 className="card-title card-title-serif">Merry Christmas，Vibe Coder</h3>
      <p className="card-text">
        这棵树由 <b>{fmt(stats.users)}</b> 位社区伙伴、<b>{fmt(stats.topics)}</b> 个主题帖、
        <b>{fmt(stats.likes)}</b> 次点赞共同点亮。它不是图表，是很多人一起熬过的夜、写下的字。
      </p>
      {(stats.usersToday > 0 || stats.postsToday > 0 || stats.likesToday > 0) && (
        <div className="stat-inline">
          <span className="stat-inline-label">今日社区心跳</span>
          <b>+{fmt(stats.usersToday)} 伙伴</b>
          <b>+{fmt(stats.postsToday)} 帖子</b>
          <b>+{fmt(stats.likesToday)} 赞</b>
        </div>
      )}
      <div className="card-actions">
        <button className="btn btn-primary" onClick={onLightsUp}>
          <SparkIcon />
          点亮全树
        </button>
        <button className="btn btn-ghost" onClick={onOpenStory}>
          <BookIcon />
          听这棵树讲故事
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ 作品挂球 ------------------------------ */

function TopicBody({ topic, index }: { topic: TaggedTopic; index: number | null }) {
  const [detail, setDetail] = useState<TopicDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setDetail(null);
    fetchTopicDetail(topic.id).then((d) => {
      if (!alive) return;
      setDetail(d);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [topic.id]);

  const poster = detail?.poster ?? null;
  const category = detail?.category ?? topic.category;

  return (
    <div className="card-body">
      <div className="card-kicker">
        <KickerStar />
        作品苹果{typeof index === 'number' && index >= 0 ? ` · 第 ${index + 1} 颗` : ''}
      </div>
      <h3 className="card-title">{topic.title}</h3>
      {topic.excerpt && <p className="card-text">{topic.excerpt}</p>}

      <div className="topic-poster">
        {poster ? (
          <>
            <img className="avatar avatar-sm" src={poster.avatar} alt={poster.name} draggable={false} />
            <span>
              {poster.name}
              <i>@{poster.username}</i>
            </span>
          </>
        ) : loading ? (
          <span className="muted">正在读取发帖人…</span>
        ) : (
          <span className="muted">{topic.lastPoster ? `@${topic.lastPoster}` : '社区投稿作品'}</span>
        )}
        {category && <span className="cat-chip">{category}</span>}
      </div>

      <div className="meta-grid">
        <div>
          <b>{topic.replyCount}</b>
          <span>回复</span>
        </div>
        <div>
          <b>{topic.views ?? '—'}</b>
          <span>浏览</span>
        </div>
        <div>
          <b>{topic.likeCount ?? '—'}</b>
          <span>点赞</span>
        </div>
        <div>
          <b>{fmtTime(topic.createdAt)}</b>
          <span>发布</span>
        </div>
      </div>

      <div className="card-actions">
        <a className="btn btn-primary" href={topic.url} target="_blank" rel="noreferrer">
          打开社区原帖
          <ArrowIcon />
        </a>
      </div>
      <p className="card-foot">带 #圣诞VibeCoding 标签的每篇投稿，都会自动成为树上的一颗红 / 黄作品苹果。</p>
    </div>
  );
}

/* ------------------------------ 我的挂饰 ------------------------------ */

function MeBody({
  profile,
  blessing,
  frame,
  shareBusy,
  onEditMe,
  onGenerateShare,
  onOpenYearReport,
  onCopyInvite,
}: {
  profile: UserProfile;
  blessing: string;
  frame: MeOrnament['frame'];
  shareBusy: boolean;
  onEditMe: () => void;
  onGenerateShare: () => void;
  onOpenYearReport: () => void;
  onCopyInvite: () => void;
}) {
  const persona = profilePersona(profile);
  const fdef = frameDef(frame);

  return (
    <div className="card-body">
      <div className="card-kicker">
        <KickerStar />
        我的社区挂饰 · {fdef.label}外框 · 只保存在本机浏览器
      </div>
      <div className="person-row">
        <FramedAvatar avatar={profile.avatar} alt={profile.name} frame={frame} size="avatar-lg" />
        <div className="person-info">
          <h3 className="card-title">{profile.name}</h3>
          <p className="person-handle">@{profile.username}</p>
          {profile.title && <span className="title-chip">{profile.title}</span>}
        </div>
      </div>

      <div className="persona">
        <span className="persona-pill">「{persona.title}」</span>
        <p className="persona-line">{persona.line}</p>
      </div>

      <div className="meta-grid meta-grid-4">
        <div>
          <b>{profile.joinedDays ?? '—'}</b>
          <span>加入天数</span>
        </div>
        <div>
          <b>{profile.readHours}</b>
          <span>阅读小时</span>
        </div>
        <div>
          <b>{profile.badgeCount}</b>
          <span>徽章</span>
        </div>
        <div>
          <b>{fmt(profile.score)}</b>
          <span>社区积分</span>
        </div>
      </div>

      <div className="blessing-wrap">
        <blockquote className="blessing">“{blessing}”</blockquote>
        <span className="blessing-sign">—— {profile.name} 的圣诞祝福</span>
      </div>

      <div className="card-actions">
        <button className="btn btn-primary" onClick={onGenerateShare} disabled={shareBusy}>
          {shareBusy ? (
            '正在冲印…'
          ) : (
            <>
              <DownloadIcon />
              生成分享卡 PNG
            </>
          )}
        </button>
        <button className="btn btn-ghost" onClick={onOpenYearReport}>
          <BookIcon />
          我的年度报告
        </button>
        <button className="btn btn-ghost" onClick={onEditMe}>
          更换挂饰
        </button>
        <button className="btn btn-ghost btn-xs" onClick={onCopyInvite}>
          <CopyIcon />
          复制邀请文案
        </button>
      </div>
      <p className="card-foot">把这张卡发给朋友，或在社区帖评论区贴上邀请文案，喊大家一起来挂一颗。</p>
    </div>
  );
}

/* ------------------------------ 圣诞星愿 ------------------------------ */

function GiftBody({
  gift,
  giftIndex,
  giftTotal,
  sender,
  giftBusy,
  onGenerateGiftCard,
  onEditGift,
  onRemoveGift,
  onCopyInvite,
}: {
  gift: GiftStarState;
  giftIndex?: number;
  giftTotal?: number;
  sender: UserProfile | null;
  giftBusy: boolean;
  onGenerateGiftCard: (giftId?: string) => void;
  onEditGift: () => void;
  onRemoveGift: (giftId?: string) => void;
  onCopyInvite: (kind: 'me' | 'gift', giftId?: string) => void;
}) {
  const md = moodDef(gift.mood);
  return (
    <div
      className="card-body gift-body"
      style={{ ['--mood' as string]: md.color, ['--mood-glow' as string]: md.glow }}
    >
      <div className="card-kicker">
        <KickerStar />
        圣诞星愿 · {md.label}
        {typeof giftIndex === 'number' && giftTotal && giftTotal > 1
          ? ` · 第 ${giftIndex + 1} / ${giftTotal} 颗`
          : ''}
      </div>
      <div className="person-row">
        <div className="gift-avatar">
          <img className="avatar avatar-lg" src={gift.profile.avatar} alt={gift.profile.name} draggable={false} />
          <span className="gift-star-badge" aria-hidden="true">
            <StarIcon />
          </span>
        </div>
        <div className="person-info">
          <h3 className="card-title">致 {gift.profile.name}</h3>
          <p className="person-handle">@{gift.profile.username}</p>
          {gift.profile.title && <span className="title-chip">{gift.profile.title}</span>}
        </div>
      </div>

      <div className="gift-wish">
        <p>“{gift.blessing}”</p>
        <footer>—— 来自 {sender?.name ?? '一位社区伙伴'} 的圣诞星愿</footer>
      </div>

      <div className="card-actions">
        <button className="btn btn-primary" onClick={() => onGenerateGiftCard(gift.id)} disabled={giftBusy}>
          {giftBusy ? (
            '正在冲印…'
          ) : (
            <>
              <DownloadIcon />
              生成送星卡 PNG
            </>
          )}
        </button>
        <button className="btn btn-ghost" onClick={onEditGift}>
          重新写一张
        </button>
        <button className="btn btn-ghost btn-xs" onClick={() => onCopyInvite('gift', gift.id)}>
          <CopyIcon />
          复制邀请文案
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-xs gift-remove-btn"
          onClick={() => onRemoveGift(gift.id)}
          title="把这颗星从树上取下（只影响本机浏览器）"
        >
          取下这颗星
        </button>
      </div>
      <p className="card-foot">
        把送星卡发给 TA，或在社区帖评论区 @{gift.profile.username} 说一声圣诞快乐。这颗星只保存在你的浏览器里。
      </p>
    </div>
  );
}

/* -------------------------------- 图标 -------------------------------- */

function KickerStar() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2z" />
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}
function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />
    </svg>
  );
}
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    </svg>
  );
}
function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l2.6 5.8 6.4.6-4.8 4.2 1.4 6.2L12 16.6 6.4 19.8 7.8 13.6 3 9.4l6.4-.6L12 3z" />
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
function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="8" width="12" height="12" rx="2.5" />
      <path d="M16 8V6.5A2.5 2.5 0 0013.5 4h-7A2.5 2.5 0 004 6.5v7A2.5 2.5 0 006.5 16H8" />
    </svg>
  );
}