/* V15.1：启动页「代码化」视觉素材。
   - CodeTree：用等宽 ASCII / 代码字符（/ \ _ * o + |）拼出的圣诞树，按语法高亮着色，
     不再使用 SVG 方格树；
   - CodeSantaHat：用 # / \ W O 等代码字符拼出的像素圣诞帽，搭在「Coding」右上；
   - PosterTraeLogo：官方海报左上 TRAE 标识。
   全部为纯文本字符渲染，无位图、无外部字体或图片。 */

import type { CSSProperties } from 'react';

interface CodeTok {
  ch: string;
  cls: string;
  delay?: number;
}

const TREE_COLS = 24;
const TREE_CENTER = 12;

function blankLine(): CodeTok[] {
  return Array.from({ length: TREE_COLS }, () => ({ ch: ' ', cls: 'ct-space' }));
}

/** 代码树内部的挂饰 / 灯串循环：+ 金灯，o 红苹果，* 奶油星；其间由 ^ 针叶填满树身 */
const ORNAMENT_CYCLE: { ch: string; cls: string }[] = [
  { ch: '+', cls: 'ct-light' },
  { ch: 'o', cls: 'ct-orn-red' },
  { ch: '*', cls: 'ct-orn-cream' },
  { ch: '+', cls: 'ct-light' },
  { ch: 'o', cls: 'ct-orn-red' },
  { ch: '+', cls: 'ct-light' },
  { ch: '*', cls: 'ct-orn-cream' },
  { ch: '+', cls: 'ct-light' },
  { ch: 'o', cls: 'ct-orn-red' },
];

/** 生成 20 行 × 24 列的字符圣诞树：星 → 6 层冷杉（/ \ _ + ^ 针叶填满树身）→ 树干（||||） */
function buildCodeTree(): CodeTok[][] {
  const lines: CodeTok[][] = [];

  // 树顶星与两侧星屑
  const starLine = blankLine();
  starLine[TREE_CENTER] = { ch: '*', cls: 'ct-star' };
  starLine[TREE_CENTER + 5] = { ch: '+', cls: 'ct-spark', delay: 0.6 };
  starLine[TREE_CENTER - 6] = { ch: '+', cls: 'ct-spark', delay: 1.3 };
  lines.push(starLine);

  let tokenCursor = 0;
  let lightSeq = 0;

  for (let t = 0; t < 6; t++) {
    const baseHalf = 2 * (t + 1);
    for (let r = 0; r < 3; r++) {
      if (r === 1 && t === 0) continue; // 第一层收尖，避免两行完全相同的 /\
      const line = blankLine();
      const half = r === 2 ? baseHalf : baseHalf - 1;
      const left = TREE_CENTER - half;
      const right = TREE_CENTER + half - 1;
      const tone = `ct-t${t % 2}`;

      line[left] = { ch: '/', cls: `ct-green ${tone}` };
      line[right] = { ch: '\\', cls: `ct-green ${tone}` };

      if (r === 2) {
        // 层底：斜杠之间铺满下划线，隔几格嵌一颗金色灯珠
        for (let c = left + 1; c < right; c++) {
          const rel = c - left;
          if (rel % 6 === 3 && baseHalf >= 6) {
            const tok: CodeTok = { ch: '+', cls: 'ct-light' };
            tok.delay = (lightSeq++ * 0.37) % 2.6;
            line[c] = tok;
          } else {
            line[c] = { ch: '_', cls: `ct-underscore ${tone}` };
          }
        }
      } else if (r === 1) {
        // 树身：^ 针叶铺底，每 3 格挂一颗灯 / 红苹果 / 奶油星
        for (let c = left + 1; c < right; c++) {
          const rel = c - left;
          if (rel % 3 === 2) {
            const pick = ORNAMENT_CYCLE[tokenCursor++ % ORNAMENT_CYCLE.length];
            const tok: CodeTok = { ch: pick.ch, cls: pick.cls };
            if (pick.cls === 'ct-light') {
              tok.delay = (lightSeq++ * 0.37) % 2.6;
            }
            line[c] = tok;
          } else {
            line[c] = { ch: '^', cls: `ct-needle ${tone}` };
          }
        }
      } else {
        // 层顶：针叶填满收尖的一层
        for (let c = left + 1; c < right; c++) {
          line[c] = { ch: '^', cls: `ct-needle ${tone}` };
        }
      }
      lines.push(line);
    }
  }

  // 棕色树干
  for (let r = 0; r < 2; r++) {
    const line = blankLine();
    for (let c = TREE_CENTER - 2; c <= TREE_CENTER + 1; c++) {
      line[c] = { ch: '|', cls: 'ct-trunk' };
    }
    lines.push(line);
  }

  return lines;
}

const TREE_LINES = buildCodeTree();

export function CodeTree({
  lightsOn = false,
  drawing = false,
  pending = false,
  className = '',
}: {
  lightsOn?: boolean;
  drawing?: boolean;
  pending?: boolean;
  className?: string;
}) {
  return (
    <pre
      className={`code-tree${lightsOn ? ' is-lit' : ''}${drawing ? ' is-drawing' : ''}${pending ? ' is-pending' : ''}${className ? ` ${className}` : ''}`}
      role="img"
      aria-label="代码字符拼成的圣诞树：斜杠、下划线与 ^ 针叶做冷杉，加号是灯串，o 与星号是挂饰，星号树顶星"
    >
      {TREE_LINES.map((line, li) => (
        <span
          key={li}
          className="code-tree-line"
          style={{ '--li': li } as CSSProperties}
        >
          {line.map((tok, ci) =>
            tok.ch === ' ' ? (
              ' '
            ) : (
              <span
                key={ci}
                className={tok.cls}
                style={tok.delay !== undefined ? { animationDelay: `${tok.delay}s` } : undefined}
              >
                {tok.ch}
              </span>
            )
          )}
        </span>
      ))}
    </pre>
  );
}

/** 代码字符圣诞帽：帽身 # 红、绒边与绒球 W / O 白，/ \ ( ) 做轮廓 */
const HAT_ROWS: { text: string; tone: 'red' | 'white' | 'edge' }[][] = [
  [
    { text: '          ', tone: 'edge' },
    { text: '.', tone: 'red' },
    { text: '####', tone: 'red' },
    { text: 'O', tone: 'white' },
    { text: '  ', tone: 'edge' },
  ],
  [
    { text: '         ', tone: 'edge' },
    { text: '/', tone: 'red' },
    { text: '#####', tone: 'red' },
    { text: '\\', tone: 'red' },
    { text: '  ', tone: 'edge' },
  ],
  [
    { text: '        ', tone: 'edge' },
    { text: '/', tone: 'red' },
    { text: '#######', tone: 'red' },
    { text: '\\', tone: 'red' },
    { text: ' ', tone: 'edge' },
  ],
  [
    { text: '       ', tone: 'edge' },
    { text: '/', tone: 'red' },
    { text: '#########', tone: 'red' },
    { text: '\\', tone: 'red' },
  ],
  [
    { text: '      ', tone: 'edge' },
    { text: '/', tone: 'red' },
    { text: '########', tone: 'red' },
    { text: 'WWW', tone: 'white' },
  ],
  [
    { text: '    ', tone: 'edge' },
    { text: '(', tone: 'white' },
    { text: 'WWWWWWWWWWWW', tone: 'white' },
    { text: ')', tone: 'white' },
  ],
];

export function CodeSantaHat({ className = '' }: { className?: string }) {
  return (
    <pre
      className={`code-santa${className ? ` ${className}` : ''}`}
      aria-hidden="true"
    >
      {HAT_ROWS.map((row, i) => (
        <span key={i} className="code-santa-line">
          {row.map((seg, j) => (
            <span key={j} className={`ct-santa-${seg.tone}`}>
              {seg.text}
            </span>
          ))}
        </span>
      ))}
    </pre>
  );
}

/** 官方海报左上角的 TRAE 标识（简化的像素描边版本） */
export function PosterTraeLogo() {
  return (
    <div className="poster-trae-logo" aria-label="TRAE">
      <svg viewBox="0 0 26 22" width="26" height="22" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="23" height="19" rx="3" stroke="#f4f4f0" strokeWidth="2.4" />
        <path d="M7.5 7.2v7.6l5.5-3.8-5.5-3.8z" fill="#f4f4f0" />
        <path d="M15.6 8h3.2M15.6 11h3.2M15.6 14h3.2" stroke="#f4f4f0" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span>TRAE</span>
    </div>
  );
}