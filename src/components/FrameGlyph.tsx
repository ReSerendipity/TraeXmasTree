import type { OrnamentFrame } from '../types';
import { frameDef } from '../lib/frames';

export function FrameGlyph({ frame, size = 14 }: { frame: OrnamentFrame; size?: number }) {
  const common = {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  if (frame === 'snow') {
    return (
      <svg {...common}>
        <path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8" />
        <path d="M9 4.4l3 2 3-2M9 19.6l3-2 3 2M4.4 10.4l.8-3.2 3.1.4M19.6 13.6l-.8 3.2-3.1-.4M4.4 13.6l.8 3.2 3.1-.4M19.6 10.4l-.8-3.2-3.1.4" />
      </svg>
    );
  }
  if (frame === 'bell') {
    return (
      <svg {...common}>
        <path d="M12 3.2c-3.2 0-5.2 2.4-5.2 5.4 0 2.6-.9 4-2.1 5.2h14.6c-1.2-1.2-2.1-2.6-2.1-5.2 0-3-2-5.4-5.2-5.4z" />
        <path d="M12 3.2V1.8M9.4 17.6a2.7 2.7 0 005.2 0" />
      </svg>
    );
  }
  if (frame === 'bow') {
    return (
      <svg {...common}>
        <path d="M12 11c-2.2-3-6.8-5-8-2.3-1.1 2.5 1.8 5.6 8 2.3zM12 11c2.2-3 6.8-5 8-2.3 1.1 2.5-1.8 5.6-8 2.3z" />
        <circle cx="12" cy="11" r="1.9" fill="currentColor" stroke="none" />
        <path d="M11 13l-2 7M13 13l2 7" />
      </svg>
    );
  }
  // halo：星环
  return (
    <svg {...common}>
      <path d="M12 2.8l2.5 5.7 6.2.6-4.7 4.2 1.4 6.1L12 16.3 6.6 19.4l1.4-6.1L3.3 9.1l6.2-.6L12 2.8z" />
      <circle cx="12" cy="11.8" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** 头像 + 右下角外框徽章（U 层通用展示） */
export function FramedAvatar({
  avatar,
  alt,
  frame,
  size = 'avatar-lg',
  badgeSize = 13,
}: {
  avatar: string;
  alt: string;
  frame: OrnamentFrame;
  size?: string;
  badgeSize?: number;
}) {
  const def = frameDef(frame);
  return (
    <span className="avatar-wrap" title={`挂饰外框 · ${def.label}`}>
      <img className={`avatar ${size} ring-gold`} src={avatar} alt={alt} draggable={false} />
      <span
        className={`avatar-frame-badge frame-${frame}`}
        style={{ color: def.glow, background: def.badgeBg }}
        aria-hidden="true"
      >
        <FrameGlyph frame={frame} size={badgeSize} />
      </span>
    </span>
  );
}