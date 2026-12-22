interface Props {
  variant: 'standard' | 'all-lit';
  /** 圆形印章直径（px） */
  size?: number;
  className?: string;
}

/** V6：走完五幕解锁的 2026 年报印章（all-lit 为七类痕迹全亮的隐藏款） */
export default function SealBadge({ variant, size = 88, className = '' }: Props) {
  const hidden = variant === 'all-lit';
  return (
    <span
      className={`seal-badge ${hidden ? 'seal-all-lit' : 'seal-standard'} ${className}`.trim()}
      style={{ ['--seal-size' as string]: `${size}px` }}
      role="img"
      aria-label={hidden ? '2026 年报印章 · 七类痕迹全亮的隐藏款' : '2026 年报印章 · 五幕完成'}
    >
      <i aria-hidden="true">★</i>
      <b>2026</b>
      <em>{hidden ? '全亮隐藏款' : '年报印章'}</em>
      <small>{hidden ? '七类痕迹全亮' : '五幕完成'}</small>
    </span>
  );
}