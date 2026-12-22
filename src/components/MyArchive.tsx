import type { ArchiveHistoryItem, GiftStarState, MeOrnament, YearJournal } from '../types';
import { moodDef } from '../lib/gifts';
import { frameDef } from '../lib/frames';
import { profilePersona } from '../lib/persona';
import { fmtTime } from '../lib/format';
import { shortJournalDate, yearColorDef } from '../lib/journal';
import { FramedAvatar } from './FrameGlyph';
import SealBadge from './SealBadge';

interface Props {
  ornament: MeOrnament | null;
  gifts: GiftStarState[];
  journal: YearJournal;
  history: ArchiveHistoryItem[];
  maxGifts?: number;
  shareBusy: boolean;
  giftBusy: boolean;
  yearBusy: boolean;
  onClose: () => void;
  onOpenMe: () => void;
  onOpenHang: () => void;
  onOpenGiftModal: () => void;
  onShare: () => void;
  onOpenYear: () => void;
  onViewGift: (id: string) => void;
  onGiftCard: (id: string) => void;
  onRemoveGift: (id: string) => void;
  onCopyInvite: () => void;
}

/** 「我的圣诞档案」：汇总本机挂饰、多颗星愿与最近生成记录，提供回看和重新生成入口 */
export default function MyArchive({
  ornament,
  gifts,
  journal,
  history,
  maxGifts = 6,
  shareBusy,
  giftBusy,
  yearBusy,
  onClose,
  onOpenMe,
  onOpenHang,
  onOpenGiftModal,
  onShare,
  onOpenYear,
  onViewGift,
  onGiftCard,
  onRemoveGift,
  onCopyInvite,
}: Props) {
  const persona = ornament ? profilePersona(ornament.profile) : null;
  const fdef = ornament ? frameDef(ornament.frame) : null;
  const empty = !ornament && gifts.length === 0;

  return (
    <div
      className="modal-mask"
      role="dialog"
      aria-modal="true"
      aria-label="我的圣诞档案"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal archive glass">
        <div className="modal-ribbon" aria-hidden="true" />
        <button className="icon-btn modal-close" onClick={onClose} aria-label="关闭我的圣诞档案" title="关闭">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="modal-head">
          <div className="modal-badge archive-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#92f7c1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 4.5h11a3 3 0 013 3V20H8a3 3 0 01-3-3V4.5z" />
              <path d="M5 17a3 3 0 013-3h11M9 8.5h6" />
            </svg>
          </div>
          <div>
            <h3 className="modal-title">我的圣诞档案</h3>
            <p className="modal-sub">把本机的挂饰、点亮的星愿和最近生成，收进同一本小册子</p>
          </div>
        </div>

        <div className="modal-body archive-body">
          <p className="archive-local-note">
            只保存在这台设备的浏览器里，换设备或清缓存不会同步；每张卡片都可以随时重新生成。
          </p>

          {empty && (
            <div className="archive-empty">
              <p>这本档案还是空的。先挂上你的名字，或者为一位社区伙伴点一颗星吧。</p>
              <div className="archive-empty-actions">
                <button type="button" className="btn btn-primary btn-sm" onClick={onOpenHang}>
                  挂上我的名字
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenGiftModal}>
                  为 TA 点一颗星
                </button>
              </div>
            </div>
          )}

          {ornament && (
            <section className="archive-section" aria-label="我的挂饰">
              <h4 className="archive-h">
                <span>我的挂饰</span>
                <i>{fdef?.label}外框</i>
              </h4>
              <div className="archive-id">
                <FramedAvatar avatar={ornament.profile.avatar} alt={ornament.profile.name} frame={ornament.frame} size="avatar-lg" />
                <div className="archive-id-main">
                  <h5>{ornament.profile.name}</h5>
                  <p>
                    @{ornament.profile.username}
                    {ornament.profile.title ? ` · ${ornament.profile.title}` : ''}
                  </p>
                  {persona && <span className="persona-pill">「{persona.title}」</span>}
                  <blockquote className="archive-blessing">“{ornament.blessing}”</blockquote>
                </div>
              </div>
              <div className="archive-actions">
                <button type="button" className="btn btn-primary btn-sm" onClick={onShare} disabled={shareBusy}>
                  {shareBusy ? '正在冲印…' : '重新生成分享卡'}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenMe}>
                  看我的挂饰
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenYear} disabled={yearBusy}>
                  打开我的年报
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenHang}>
                  更换挂饰 / 外框
                </button>
              </div>
            </section>
          )}

          {ornament && (
            <section className="archive-section archive-badges" aria-label="我的年报徽章">
              <h4 className="archive-h">
                <span>年报徽章</span>
                <i>
                  {journal.sealVariant === 'all-lit'
                    ? '隐藏款 · 七类痕迹全亮'
                    : journal.sealVariant === 'standard'
                      ? '标准款 · 五幕完成'
                      : '尚未盖章'}
                </i>
              </h4>
              {journal.sealVariant ? (
                <div className="archive-seal-row">
                  <SealBadge variant={journal.sealVariant} size={96} />
                  <div className="archive-seal-main">
                    <b>
                      {journal.sealVariant === 'all-lit'
                        ? '2026 年报印章 · 全亮隐藏款'
                        : '2026 年报印章 · 五幕完成'}
                    </b>
                    <p>
                      {journal.sealAt ? `${shortJournalDate(journal.sealAt)} 盖下` : '已在第五幕盖下'}
                      {journal.visitedActs.length > 0
                        ? ` · 走过 ${journal.visitedActs.length} / 5 幕`
                        : ''}
                      {journal.microCards > 0 ? ` · 留存微卡片 ${journal.microCards} 张` : ''}
                    </p>
                    <div className="archive-seal-tags">
                      {journal.yearColor && (
                        <span
                          className="archive-seal-tag"
                          style={{ ['--tag-color' as string]: yearColorDef(journal.yearColor).color }}
                        >
                          年度颜色 · {yearColorDef(journal.yearColor).label}
                        </span>
                      )}
                      {journal.selectedCategory && (
                        <span className="archive-seal-tag">年度板块 · {journal.selectedCategory}</span>
                      )}
                      {journal.keyword && (
                        <span className="archive-seal-tag">年度关键词 · {journal.keyword}</span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="archive-line-empty">
                  走完五幕参与式年报，就能在第五幕盖下 2026 年报印章；七类痕迹全部点亮还会解锁隐藏款。
                </p>
              )}
            </section>
          )}

          {!empty && (
            <section className="archive-section" aria-label="我点亮的星愿">
              <h4 className="archive-h">
                <span>我点亮的星愿</span>
                <i>
                  {gifts.length} / {maxGifts}
                </i>
              </h4>
              {gifts.length === 0 ? (
                <div className="archive-line-empty">
                  <p>还没有点亮星愿。选一位照亮过你的伙伴，把谢谢挂成树上的星。</p>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenGiftModal}>
                    为 TA 点一颗星
                  </button>
                </div>
              ) : (
                <ul className="archive-gift-list">
                  {gifts.map((g) => {
                    const md = moodDef(g.mood);
                    return (
                      <li key={g.id} className="archive-gift-item" style={{ ['--mood' as string]: md.color }}>
                        <img className="avatar avatar-sm" src={g.profile.avatar} alt={g.profile.name} draggable={false} />
                        <div className="archive-gift-main">
                          <div className="archive-gift-head">
                            <b>致 {g.profile.name}</b>
                            <span className="archive-mood">
                              <i className="mood-dot" aria-hidden="true" />
                              {md.label}
                            </span>
                          </div>
                          <p className="archive-gift-wish">“{g.blessing}”</p>
                          <div className="archive-gift-actions">
                            <button type="button" className="link-btn" onClick={() => onViewGift(g.id)}>
                              查看那颗星
                            </button>
                            <button
                              type="button"
                              className="link-btn"
                              onClick={() => onGiftCard(g.id)}
                              disabled={giftBusy}
                            >
                              {giftBusy ? '冲印中…' : '重新生成送星卡'}
                            </button>
                            <button
                              type="button"
                              className="link-btn danger"
                              onClick={() => onRemoveGift(g.id)}
                            >
                              取下
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          {!empty && (
            <section className="archive-section" aria-label="最近生成">
              <h4 className="archive-h">
                <span>最近生成</span>
                <i>{history.length} 条</i>
              </h4>
              {history.length === 0 ? (
                <p className="archive-line-empty">还没有生成过卡片——从上面的按钮开始冲印第一张吧。</p>
              ) : (
                <ol className="archive-history">
                  {history.map((h) => (
                    <li key={h.id}>
                      <span>{h.label}</span>
                      <i>{fmtTime(h.at)}</i>
                    </li>
                  ))}
                </ol>
              )}
              <p className="archive-note">图片已下载到浏览器的下载目录；这里保留生成记录，随时可以再次冲印。</p>
            </section>
          )}
        </div>

        <div className="archive-foot">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCopyInvite}>
            复制邀请文案
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            关闭档案
          </button>
        </div>
      </div>
    </div>
  );
}