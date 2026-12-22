import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type {
  CommunityUser,
  GiftStarState,
  OrnamentFrame,
  Overview,
  PickData,
  TaggedResult,
  TaggedTopic,
  UserProfile,
} from '../types';
import type { StoryPose } from '../lib/story';
import { moodDef } from '../lib/gifts';
import { computeScale, type ScaleCounts } from '../lib/format';
import { DEFAULT_FRAME, drawFrameBadge, frameDef } from '../lib/frames';

export interface SceneCallbacks {
  onSelect: (data: PickData) => void;
  onHover: (data: PickData | null, clientX: number, clientY: number) => void;
  onBackgroundClick?: () => void;
}

/* ------------------------------ 树形几何参数 ------------------------------ */
/* V11：午夜深林 · 香槟金 —— 参考 GitHub Timo8848/gesture-Christmas_tree-3d_with_photo（★538）
   的「午夜蓝 + 香槟金 + InstancedMesh + Bloom」与 Roisten/Romantic-Christmas-Tree 的
   UnrealBloomPass 后期思路，把整棵树重写为：分层冷杉针叶 + 香槟金灯串 + 圣诞挂饰 + 3D 金星。
   V12：主题帖对应的装饰球换成 3D 礼盒 / 苹果 / 圣诞帽三种造型（全部 InstancedMesh，保持 60fps）。 */

const TREE_BASE_Y = 0.6;
const TREE_H = 7.5;
const TREE_R = 3.15;
const TIERS = 7;
const TREE_TOP_Y = TREE_BASE_Y + TREE_H;
const STAR_Y = TREE_TOP_Y + 0.66;
const VIEW_TARGET_Y = 4.3;
const VIEW_CAM_Y = 6.8;
const GOLDEN = 2.399963229728653;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const sstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const mediaMatches = (q: string): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(q).matches;

export type SceneQuality = 'high' | 'medium' | 'low';

export interface SceneQualityInfo {
  tier: SceneQuality;
  gpu: string;
  forced: boolean;
  pixelRatio: number;
  composerRatio: number;
  samples: number;
}

/** V18 画质档位：低档针对核显 / 软件渲染，降低像素比与后期渲染分辨率，避免 Bloom 把帧率拖到 30 以下 */
const QUALITY_PRESETS: Record<
  SceneQuality,
  { prCap: number; coarsePrCap: number; samples: number; composerRatio: number; snowDensity: number }
> = {
  high: { prCap: 2, coarsePrCap: 1.5, samples: 4, composerRatio: 1, snowDensity: 1 },
  medium: { prCap: 1.25, coarsePrCap: 1.15, samples: 0, composerRatio: 0.9, snowDensity: 0.6 },
  low: { prCap: 1, coarsePrCap: 1, samples: 0, composerRatio: 0.72, snowDensity: 0.35 },
};

function readForcedQuality(): SceneQuality | null {
  try {
    const q = new URLSearchParams(window.location.search).get('quality');
    if (q === 'high' || q === 'medium' || q === 'low') return q;
    const saved = window.localStorage.getItem('trae-xmas-quality');
    if (saved === 'high' || saved === 'medium' || saved === 'low') return saved;
  } catch {
    /* ignore */
  }
  return null;
}

function readGpuLabel(renderer: THREE.WebGLRenderer): string {
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || '');
  } catch {
    return '';
  }
}

/** 先按 GPU 字符串预判档位（Intel 核显 / 软件渲染直接低档）；运行时再按实测帧率逐级下调 */
function detectQuality(renderer: THREE.WebGLRenderer, coarse: boolean): { tier: SceneQuality; gpu: string; forced: boolean } {
  const gpu = readGpuLabel(renderer);
  const forced = readForcedQuality();
  if (forced) return { tier: forced, gpu, forced: true };
  if (/swiftshader|llvmpipe|software/i.test(gpu)) return { tier: 'low', gpu, forced: false };
  if (/intel.*\b(uhd|hd graphics|iris|graphics)\b/i.test(gpu) || /mali|adreno|powervr/i.test(gpu)) {
    return { tier: 'low', gpu, forced: false };
  }
  if (/intel.*arc/i.test(gpu)) return { tier: 'medium', gpu, forced: false };
  if (coarse) return { tier: 'medium', gpu, forced: false };
  return { tier: 'high', gpu, forced: false };
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** t: 0 树底 → 1 树顶。带层叠裙边的冷杉轮廓（裙边落差比旧版更深，层次更清楚） */
function treeRadius(t: number): number {
  const tt = clamp(t, 0, 1);
  const cone = TREE_R * Math.pow(1 - tt, 1.08);
  const local = (tt * TIERS) % 1;
  const skirt = 1 - 0.5 * local;
  return cone * skirt * 0.96 + 0.055;
}
function treeY(t: number): number {
  return TREE_BASE_Y + t * TREE_H;
}

/** 苹果几何：旋转体果身（顶部凹窝）+ 果柄 + 叶片；scale > 1 时放大成树上的「作品苹果」 */
function makeAppleGeometries(scale = 1): {
  body: THREE.BufferGeometry;
  stem: THREE.BufferGeometry;
  leaf: THREE.BufferGeometry;
} {
  const profile = [
    new THREE.Vector2(0.0, -0.105),
    new THREE.Vector2(0.045, -0.102),
    new THREE.Vector2(0.082, -0.078),
    new THREE.Vector2(0.108, -0.038),
    new THREE.Vector2(0.118, 0.008),
    new THREE.Vector2(0.112, 0.05),
    new THREE.Vector2(0.092, 0.082),
    new THREE.Vector2(0.062, 0.096),
    new THREE.Vector2(0.034, 0.088),
    new THREE.Vector2(0.016, 0.07),
    new THREE.Vector2(0.0, 0.062),
  ];
  const body = new THREE.LatheGeometry(profile, 20);
  const stem = new THREE.CylinderGeometry(0.011, 0.016, 0.065, 6);
  stem.rotateZ(0.18);
  stem.translate(0.004, 0.108, 0);
  const leaf = new THREE.SphereGeometry(0.036, 10, 6);
  leaf.scale(1.4, 0.24, 0.7);
  leaf.rotateZ(0.5);
  leaf.rotateY(0.35);
  leaf.translate(0.05, 0.126, 0.006);
  if (scale !== 1) {
    body.scale(scale, scale, scale);
    stem.scale(scale, scale, scale);
    leaf.scale(scale, scale, scale);
  }
  return { body, stem, leaf };
}

/* --------------------------------- 着色器 --------------------------------- */

const NEEDLE_VERT = /* glsl */ `
uniform float uTime; uniform float uPR; uniform float uDim; uniform float uBurst; uniform float uGrow;
attribute float aPhase; attribute float aSize; attribute vec3 aColor;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float tw = 0.86 + 0.22 * sin(uTime * 1.25 + aPhase * 6.28318 + position.y * 0.6);
  // V14：从 0 生长 —— 按树高自下而上揭示针叶，并把新长出的芽先压小再舒展开
  float h = clamp((position.y - 0.5) / 8.6, 0.0, 1.0);
  float grow = smoothstep(0.0, 0.13, uGrow * 1.2 - h);
  float sprout = 0.55 + 0.45 * grow;
  gl_PointSize = aSize * uPR * (500.0 / max(1.0, -mv.z)) * (0.88 + 0.16 * tw) * (1.0 + 0.12 * uBurst) * grow * sprout;
  gl_Position = projectionMatrix * mv;
  vColor = aColor * (0.94 + 0.36 * tw + 0.6 * uBurst + 0.35 * (1.0 - grow) * grow);
  vAlpha = uDim * grow;
}`;

const NEEDLE_FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = smoothstep(0.5, 0.16, d);
  if (a <= 0.001) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** 灯串 / 金尘 / 挂球微光共用：高亮核 + 柔和光晕，峰值进入 HDR 交给 Bloom 泛光 */
const GLOW_VERT = /* glsl */ `
uniform float uTime; uniform float uPR; uniform float uDim; uniform float uBurst; uniform float uScale; uniform float uGrow;
attribute float aPhase; attribute float aSize; attribute vec3 aColor;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float tw = 0.5 + 0.5 * sin(uTime * 1.9 + aPhase * 6.28318 + position.y * 0.45);
  float spark = tw * tw * tw;
  // V14：灯串 / 金尘随树高逐层亮起，顶部高一点的光点留给树长成之后再闪
  float h = clamp((position.y - 0.5) / 9.6, 0.0, 1.12);
  float grow = smoothstep(0.0, 0.13, uGrow * 1.2 - h);
  gl_PointSize = aSize * uScale * uPR * (330.0 / max(1.0, -mv.z)) * (0.9 + 0.32 * spark + 0.85 * uBurst) * grow;
  gl_Position = projectionMatrix * mv;
  vColor = aColor * (0.86 + 1.05 * spark + 1.4 * uBurst);
  vAlpha = uDim * grow;
}`;

const GLOW_FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float halo = pow(smoothstep(0.5, 0.0, d), 2.6);
  float core = smoothstep(0.17, 0.0, d);
  float a = clamp(halo + core * 0.55, 0.0, 1.0);
  if (a <= 0.001) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/* V19：中景 · 数据雪花（帖子与回复）—— 更大更亮、加横风、靠近镜头改为柔焦减淡 */
const SNOW_VERT = /* glsl */ `
uniform float uTime; uniform float uPR; uniform float uSpeed; uniform float uHeight; uniform float uGust;
attribute float aSeed; attribute float aSize;
varying float vA;
void main() {
  vec3 p = position;
  float fall = mod(p.y - uTime * (0.55 + aSeed * 0.95) * uSpeed, uHeight);
  p.y = 0.15 + fall;
  p.x += sin(uTime * 0.45 + aSeed * 37.0) * 1.0 + uGust * sin(uTime * 0.22 + aSeed * 13.0) * 1.25;
  p.z += cos(uTime * 0.32 + aSeed * 23.0) * 0.55;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = aSize * uPR * (280.0 / max(1.0, -mv.z));
  gl_Position = projectionMatrix * mv;
  float nearSoft = mix(0.55, 1.0, smoothstep(1.2, 7.0, -mv.z));
  vA = (0.46 + 0.26 * sin(uTime * 1.2 + aSeed * 40.0)) * nearSoft;
}`;

const SNOW_FRAG = /* glsl */ `
varying float vA;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = smoothstep(0.5, 0.05, d);
  if (a <= 0.001) discard;
  gl_FragColor = vec4(0.84, 0.91, 1.0, a * vA);
}`;

/* V19：远景 · 环境雪（独立于数据的常驻细雪，固定粒子数由 uDensity 裁剪） */
const AMBIENT_SNOW_VERT = /* glsl */ `
uniform float uTime; uniform float uPR; uniform float uSpeed; uniform float uHeight; uniform float uGust; uniform float uDensity;
attribute float aSeed; attribute float aSize;
varying float vA;
void main() {
  if (aSeed > uDensity) {
    gl_PointSize = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vA = 0.0;
    return;
  }
  vec3 p = position;
  float fall = mod(p.y - uTime * (0.40 + aSeed * 0.85) * uSpeed, uHeight);
  p.y = 0.15 + fall;
  p.x += sin(uTime * 0.30 + aSeed * 29.0) * 1.3 + uGust * sin(uTime * 0.19 + aSeed * 17.0) * 1.6;
  p.z += cos(uTime * 0.24 + aSeed * 21.0) * 0.7;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = aSize * uPR * (300.0 / max(1.0, -mv.z));
  gl_Position = projectionMatrix * mv;
  vA = (0.24 + 0.20 * sin(uTime * 1.1 + aSeed * 33.0)) * smoothstep(2.0, 6.0, -mv.z);
}`;

const AMBIENT_SNOW_FRAG = /* glsl */ `
varying float vA;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = smoothstep(0.5, 0.05, d);
  if (a <= 0.001) discard;
  gl_FragColor = vec4(0.82, 0.90, 1.0, a * vA);
}`;

/* V19：近景 · 相机柔焦雪（position.x/y 为 NDC 比例，position.z = -dist），挂在相机前 */
const NEAR_SNOW_VERT = /* glsl */ `
uniform float uTime; uniform float uPR; uniform float uSpeed; uniform float uGust; uniform float uDensity;
attribute float aSeed; attribute float aSize;
varying float vA;
void main() {
  if (aSeed > uDensity) {
    gl_PointSize = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vA = 0.0;
    return;
  }
  vec3 p = position;
  float dist = max(0.5, -p.z);
  float py = mod(p.y - uTime * (0.22 + aSeed * 0.32) * uSpeed + 1.12, 2.24) - 1.12;
  float px = p.x + sin(uTime * 0.19 + aSeed * 31.0) * 0.06 + uGust * sin(uTime * 0.16 + aSeed * 11.0) * 0.05;
  float halfH = dist / projectionMatrix[1][1];
  float halfW = dist / projectionMatrix[0][0];
  vec4 mv = modelViewMatrix * vec4(px * halfW, py * halfH, -dist, 1.0);
  gl_PointSize = aSize * uPR * (150.0 / dist);
  gl_Position = projectionMatrix * mv;
  vA = 0.10 + 0.16 * (0.5 + 0.5 * sin(uTime * 0.9 + aSeed * 40.0));
}`;

const NEAR_SNOW_FRAG = /* glsl */ `
varying float vA;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = pow(smoothstep(0.5, 0.0, d), 1.5);
  if (a <= 0.001) discard;
  gl_FragColor = vec4(0.86, 0.92, 1.0, a * vA);
}`;

/* V19：拆礼盒彩带（CPU 粒子，方片柔边） */
const CONFETTI_VERT = /* glsl */ `
uniform float uPR;
attribute float aAlpha; attribute float aSize; attribute vec3 aColor;
varying float vAlpha; varying vec3 vColor;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * uPR * (300.0 / max(1.0, -mv.z));
  gl_Position = projectionMatrix * mv;
  vAlpha = aAlpha;
  vColor = aColor;
}`;

const CONFETTI_FRAG = /* glsl */ `
varying float vAlpha; varying vec3 vColor;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = max(abs(uv.x), abs(uv.y));
  float a = smoothstep(0.5, 0.22, d);
  if (a * vAlpha <= 0.001) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const AURORA_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const AURORA_FRAG = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
void main() {
  float x = vUv.x;
  float y = vUv.y;
  float envX = smoothstep(0.0, 0.26, x) * (1.0 - smoothstep(0.74, 1.0, x));
  float envY = smoothstep(0.0, 0.34, y) * (1.0 - smoothstep(0.42, 1.0, y));
  float env = envX * envY;
  float w1 = 0.5 + 0.5 * sin(x * 8.0 + uTime * 0.17 + sin(x * 3.3 + uTime * 0.09) * 1.4);
  float w2 = 0.5 + 0.5 * sin(x * 5.5 - uTime * 0.13 + y * 2.4);
  float streak = pow(0.5 + 0.5 * sin(x * 36.0 + uTime * 0.22 + w1 * 2.0), 3.0);
  vec3 emerald = vec3(0.10, 0.62, 0.48);
  vec3 indigo = vec3(0.22, 0.30, 0.74);
  vec3 teal = vec3(0.12, 0.52, 0.64);
  vec3 col = mix(emerald, indigo, smoothstep(0.15, 0.85, w1));
  col = mix(col, teal, smoothstep(0.55, 1.0, w2) * 0.45);
  float a = env * (0.28 + 0.55 * w1) * (0.55 + 0.45 * streak) * 0.24;
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/* -------------------------------- 贴图工具 -------------------------------- */

function makeRadialTexture(stops: Array<[number, string]>, size = 128): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) g.addColorStop(o, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 金色描边光环：新投稿金球刚挂上树时闪几秒，帮用户第一眼找到它 */
function makeRingTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, S, S);
  ctx.save();
  ctx.shadowColor = 'rgba(255,214,120,0.95)';
  ctx.shadowBlur = 26;
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#fff6d8');
  g.addColorStop(0.5, '#ffd27a');
  g.addColorStop(1, '#ff9f43');
  ctx.strokeStyle = g;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(128, 128, 94, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = 'rgba(255,238,190,0.72)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 14]);
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 6 颗星愿在树上的错落位置（t: 0 树底 → 1 树顶，theta: 正面半球角度） */
const GIFT_SLOTS: Array<{ t: number; theta: number }> = [
  { t: 0.52, theta: -0.92 },
  { t: 0.67, theta: -0.3 },
  { t: 0.43, theta: 0.55 },
  { t: 0.75, theta: -1.25 },
  { t: 0.35, theta: -0.36 },
  { t: 0.6, theta: 0.98 },
];

function makeWishStarTexture(name: string, color: string, glowColor: string): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d')!;

  const halo = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  halo.addColorStop(0, glowColor + 'cc');
  halo.addColorStop(0.4, glowColor + '44');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, S, S);

  ctx.save();
  ctx.translate(128, 128);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 88 : 38;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  const lg = ctx.createLinearGradient(0, -88, 0, 88);
  lg.addColorStop(0, '#fffbe9');
  lg.addColorStop(0.5, color);
  lg.addColorStop(1, glowColor);
  ctx.fillStyle = lg;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 24;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(128, 130, 30, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8,14,28,0.88)';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#ffd98a';
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 34px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((name || '?').trim().charAt(0), 128, 132);

  for (const [px, py, pr] of [
    [48, 70, 5],
    [212, 84, 4],
    [200, 196, 4],
    [58, 190, 3],
  ] as Array<[number, number, number]>) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3d0';
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 雪地冷光光晕 */
function makeGroundTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(256, 256, 8, 256, 256, 256);
  g.addColorStop(0, 'rgba(138,168,236,0.34)');
  g.addColorStop(0.34, 'rgba(72,100,178,0.15)');
  g.addColorStop(1, 'rgba(6,10,26,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 树下香槟金暖光池：给冷蓝雪地一点「有人在等你回家」的温度 */
function makeWarmPoolTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(256, 256, 4, 256, 256, 256);
  g.addColorStop(0, 'rgba(255,206,130,0.46)');
  g.addColorStop(0.3, 'rgba(255,172,92,0.16)');
  g.addColorStop(0.62, 'rgba(255,150,70,0.04)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** V19：礼盒光柱贴图（底亮顶透的垂直渐变；CylinderGeometry 底部 uv.y = 0 对应画布底部） */
function makeBeamTexture(): THREE.CanvasTexture {
  const W = 32;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, H, 0, 0);
  g.addColorStop(0, 'rgba(255,236,190,0.95)');
  g.addColorStop(0.25, 'rgba(255,214,140,0.55)');
  g.addColorStop(0.65, 'rgba(255,190,110,0.16)');
  g.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeObject(obj: THREE.Object3D, disposeTextures = false): void {
  obj.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose?.();
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const m of mats) {
      if (disposeTextures) {
        for (const key of Object.keys(m)) {
          const v = (m as unknown as Record<string, unknown>)[key];
          if (v && (v as THREE.Texture).isTexture) (v as THREE.Texture).dispose();
        }
      }
      m.dispose?.();
    }
  });
}

/* ------------------------------- 主场景类 ------------------------------- */

/* V19：树下可拆礼盒 */
interface GiftBoxState {
  id: number;
  group: THREE.Group;
  lid: THREE.Group;
  glow: THREE.Sprite;
  glowPlane: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  hit: THREE.Mesh;
  bowMat: THREE.MeshStandardMaterial;
  w: number;
  h: number;
  d: number;
  ribbon: number;
  open: boolean;
  openedAt: number;
  againAt: number;
  hoverT: number;
  phase: number;
}

export class TreeScene {
  readonly renderer: THREE.WebGLRenderer;

  private container: HTMLElement;
  private cb: SceneCallbacks;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private composer!: EffectComposer;
  private bloomPass!: UnrealBloomPass;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private clock = new THREE.Clock();
  private raf = 0;
  private resizeObs: ResizeObserver;
  private disposed = false;
  private elapsed = 0;
  private reducedMotion = false;
  private hoverRaf = 0;
  private lastHoverEvt: PointerEvent | null = null;

  // V18：自适应画质与离屏 / 弹层遮挡暂停
  private quality: SceneQuality = 'high';
  private qualityGpu = '';
  private qualityForced = false;
  private composerScale = 1;
  private suspended = false;
  private docHidden = false;
  private perfFrames = 0;
  private perfTime = 0;
  private perfWarmup = 1.8;

  // groups
  private baseGroup = new THREE.Group();
  private treeGroup = new THREE.Group();
  private weatherGroup = new THREE.Group();
  private topicsGroup = new THREE.Group();
  private meGroup = new THREE.Group();
  private giftGroup = new THREE.Group();

  // shared textures
  private glowTex: THREE.CanvasTexture;
  private ringTex: THREE.CanvasTexture;

  // materials / uniforms
  private needleMat: THREE.ShaderMaterial | null = null;
  private lightMat: THREE.ShaderMaterial | null = null;
  private skyStarMat: THREE.ShaderMaterial | null = null;
  private snowMat: THREE.ShaderMaterial | null = null;
  // V19：常驻飘雪的三层补充材质（远景环境雪 / 近景相机柔焦雪）
  private ambientSnowMat: THREE.ShaderMaterial | null = null;
  private nearSnowMat: THREE.ShaderMaterial | null = null;
  private nearSnowGroup = new THREE.Group();
  private auroraMat: THREE.ShaderMaterial | null = null;
  private ornamentMats: THREE.MeshStandardMaterial[] = [];
  private canopyMats: THREE.MeshStandardMaterial[] = [];
  private starMat: THREE.MeshStandardMaterial | null = null;
  private starMesh: THREE.Mesh | null = null;
  private starHalo: THREE.Sprite | null = null;
  private starLight: THREE.PointLight | null = null;
  private bokeh: Array<{
    sprite: THREE.Sprite;
    base: THREE.Vector3;
    phase: number;
    speed: number;
    baseOpacity: number;
  }> = [];

  // data state
  private overviewReady = false;
  private pendingTopics: TaggedResult | null = null;
  private scaleCounts: ScaleCounts | null = null;

  // V14 从 0 生长：0 = 只有空地，1 = 整棵树长成
  private growProgress = 1;
  private growing = false;
  private growStart = 0;
  private growDuration = 3.2;
  private growSettleStarted = false;
  private growthCb: (() => void) | null = null;

  // interactive objects
  private pickables: THREE.Object3D[] = [];
  private avatarSprites: Array<{ sprite: THREE.Sprite; base: number }> = [];
  private topicObjs: Array<{
    ball: THREE.Mesh;
    glow: THREE.Sprite;
    baseY: number;
    topic: TaggedTopic;
    /** 新挂上的金球在此时刻前保持描边闪烁（elapsed 秒） */
    freshUntil: number;
    halo: THREE.Sprite | null;
  }> = [];
  // V19：树下可拆礼盒 / 彩带粒子池 / 光柱
  private giftBoxes: GiftBoxState[] = [];
  private beamMesh: THREE.Mesh | null = null;
  private beamMat: THREE.MeshBasicMaterial | null = null;
  private beamTex: THREE.CanvasTexture | null = null;
  private beamStart = -1;
  private confetti: {
    points: THREE.Points;
    geo: THREE.BufferGeometry;
    mat: THREE.ShaderMaterial;
    pos: Float32Array;
    col: Float32Array;
    alpha: Float32Array;
    size: Float32Array;
    parts: Array<{
      alive: boolean;
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      age: number;
      life: number;
      seed: number;
    }>;
    cursor: number;
  } | null = null;
  private meOrnament: THREE.Group | null = null;
  private meBaseY = 0;
  private giftObjs: Array<{
    id: string;
    group: THREE.Group;
    star: THREE.Sprite;
    glow: THREE.Sprite;
    baseY: number;
    phase: number;
  }> = [];

  // pointer / hover
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private hovered: THREE.Object3D | null = null;
  private pointerDown = { x: 0, y: 0, t: 0 };

  // animation state
  private worksMode = false;
  private modeMix = 0;
  private burst = 0;
  private storyActive = false;
  private fly: { camPos: THREE.Vector3; target: THREE.Vector3; time: number } | null = null;

  constructor(container: HTMLElement, cb: SceneCallbacks) {
    this.container = container;
    this.cb = cb;

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const coarse = mediaMatches('(pointer: coarse)');

    this.reducedMotion = mediaMatches('(prefers-reduced-motion: reduce)');
    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });
    const detected = detectQuality(this.renderer, coarse);
    this.quality = detected.tier;
    this.qualityGpu = detected.gpu;
    this.qualityForced = detected.forced;
    this.composerScale = QUALITY_PRESETS[this.quality].composerRatio;
    this.renderer.setPixelRatio(this.tierPixelRatio());
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    this.glowTex = makeRadialTexture([
      [0, 'rgba(255,255,255,1)'],
      [0.25, 'rgba(255,255,255,0.72)'],
      [0.55, 'rgba(255,255,255,0.2)'],
      [1, 'rgba(255,255,255,0)'],
    ]);
    this.ringTex = makeRingTexture();

    this.scene.background = new THREE.Color(0x040812);
    this.scene.fog = new THREE.FogExp2(0x040812, 0.016);

    // 室内环境光照贴图：给金属挂球 / 礼盒丝带一点真实的反射，不然金属会发黑
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envScene = new RoomEnvironment();
      this.envRT = pmrem.fromScene(envScene, 0.04);
      this.scene.environment = this.envRT.texture;
      this.scene.environmentIntensity = 0.26;
      envScene.dispose?.();
      pmrem.dispose();
    } catch {
      this.envRT = null;
    }

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 260);
    this.camera.position.set(0, VIEW_CAM_Y, 16);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, VIEW_TARGET_Y, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 7.5;
    this.controls.maxDistance = 36;
    this.controls.minPolarAngle = 0.9;
    this.controls.maxPolarAngle = 1.58;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.7;
    this.controls.autoRotate = !this.reducedMotion;
    this.controls.autoRotateSpeed = 0.42;
    this.controls.addEventListener('start', () => {
      this.fly = null;
      this.controls.autoRotate = false;
    });
    this.controls.addEventListener('end', () => {
      if (!this.reducedMotion && !this.worksMode && !this.storyActive) this.controls.autoRotate = true;
    });

    // 按整棵树 + 树顶星的最优取景放置初始机位
    const dist = this.baseDistance();
    this.camera.position.set(0, VIEW_CAM_Y, dist);
    this.controls.target.set(0, VIEW_TARGET_Y, 0);
    this.controls.update();

    /* 后期：UnrealBloom 泛光 + OutputPass（ACES 色调映射 + sRGB 输出）；按 V18 画质档位决定 MSAA / 渲染分辨率 */
    this.buildComposer(w, h, coarse);

    // lights —— 冷蓝环境 + 暖白主光 + 树顶星暖光
    this.scene.add(new THREE.HemisphereLight(0x9db9ff, 0x070b18, 0.42));
    const dir = new THREE.DirectionalLight(0xffe9c4, 1.0);
    dir.position.set(6, 13, 8);
    this.scene.add(dir);
    const fill = new THREE.DirectionalLight(0x6f95ff, 0.45);
    fill.position.set(-8, 4, -6);
    this.scene.add(fill);
    this.starLight = new THREE.PointLight(0xffd18a, 11, 22, 1.8);
    this.starLight.position.set(0, STAR_Y, 1.2);
    this.scene.add(this.starLight);

    this.scene.add(
      this.baseGroup,
      this.treeGroup,
      this.weatherGroup,
      this.topicsGroup,
      this.meGroup,
      this.giftGroup
    );
    this.buildBase();
    this.buildAurora();
    this.buildBokeh();
    // V19：近景柔焦雪（挂在相机上，随镜头移动）—— 相机需加入场景，子层才会被渲染
    this.scene.add(this.camera);
    this.buildNearSnow();
    // V19：礼盒光柱与彩带粒子
    this.buildGiftEffects();

    // events
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerleave', this.onPointerLeave);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.qualityGpu = this.qualityGpu || 'unknown';
    dom.dataset.quality = this.quality;
    dom.dataset.composerRatio = String(this.composerScale);
    dom.dataset.gpu = this.qualityGpu.slice(0, 80);
    dom.dataset.paused = '0';

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);
    this.resize();
    this.animate();
  }

  /* ------------------------------ V18 画质与调度 ------------------------------ */

  private tierPixelRatio(): number {
    const coarse = mediaMatches('(pointer: coarse)');
    const preset = QUALITY_PRESETS[this.quality];
    const cap = coarse ? preset.coarsePrCap : preset.prCap;
    return Math.min(window.devicePixelRatio || 1, cap);
  }

  private composerPixelRatio(): number {
    return this.tierPixelRatio() * this.composerScale;
  }

  private updatePointPixelRatio(pr: number): void {
    for (const m of [
      this.needleMat,
      this.lightMat,
      this.skyStarMat,
      this.snowMat,
      this.ambientSnowMat,
      this.nearSnowMat,
      this.confetti?.mat ?? null,
    ]) {
      if (m) m.uniforms.uPR.value = pr;
    }
  }

  private buildComposer(w: number, h: number, coarse = mediaMatches('(pointer: coarse)')): void {
    (this.composer as EffectComposer | undefined)?.dispose?.();
    const preset = QUALITY_PRESETS[this.quality];
    const pr = this.tierPixelRatio();
    const renderPR = pr * this.composerScale;
    const rt = new THREE.WebGLRenderTarget(
      Math.max(1, Math.round(w * renderPR)),
      Math.max(1, Math.round(h * renderPR)),
      {
        type: THREE.HalfFloatType,
        samples: coarse ? 0 : preset.samples,
      }
    );
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.setPixelRatio(renderPR);
    this.composer.setSize(w, h);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), coarse ? 0.22 : 0.28, 0.3, 0.95);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
    this.composer.setPixelRatio(renderPR);
    this.composer.setSize(w, h);
    this.updatePointPixelRatio(renderPR);
    const dom = this.renderer.domElement;
    if (dom) {
      dom.dataset.quality = this.quality;
      dom.dataset.composerRatio = String(this.composerScale);
      dom.dataset.gpu = (this.qualityGpu || '').slice(0, 80);
    }
  }

  private setQuality(tier: SceneQuality): void {
    if (this.quality === tier) return;
    this.quality = tier;
    this.composerScale = QUALITY_PRESETS[tier].composerRatio;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.renderer.setPixelRatio(this.tierPixelRatio());
    this.renderer.setSize(w, h);
    this.buildComposer(w, h);
    this.resize();
    this.applySnowDensity();
    this.perfFrames = 0;
    this.perfTime = 0;
    this.perfWarmup = 2.2;
  }

  /** 弹层 / 启动页遮住画布或标签页切到后台时暂停渲染；恢复时重置时钟避免时间跳变 */
  setSuspended(suspended: boolean): void {
    if (this.disposed) return;
    this.suspended = suspended;
    this.renderer.domElement.dataset.paused = suspended || this.docHidden ? '1' : '0';
    if (suspended) {
      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }
      return;
    }
    if (!this.docHidden && !this.raf) {
      this.clock.getDelta();
      this.perfFrames = 0;
      this.perfTime = 0;
      this.perfWarmup = 1.4;
      this.animate();
    }
  }

  getQualityInfo(): SceneQualityInfo {
    return {
      tier: this.quality,
      gpu: this.qualityGpu,
      forced: this.qualityForced,
      pixelRatio: this.tierPixelRatio(),
      composerRatio: this.composerScale,
      samples: mediaMatches('(pointer: coarse)') ? 0 : QUALITY_PRESETS[this.quality].samples,
    };
  }

  private onVisibilityChange = (): void => {
    this.docHidden = document.hidden;
    this.renderer.domElement.dataset.paused = this.suspended || this.docHidden ? '1' : '0';
    if (this.docHidden) {
      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }
    } else if (!this.suspended && !this.raf && !this.disposed) {
      this.clock.getDelta();
      this.perfFrames = 0;
      this.perfTime = 0;
      this.perfWarmup = 1.2;
      this.animate();
    }
  };

  /* ------------------------------ 静态底景 ------------------------------ */

  private buildBase(): void {
    // 雪地
    const mound = new THREE.Mesh(
      new THREE.CircleGeometry(12.5, 64),
      new THREE.MeshStandardMaterial({ color: 0x050d1b, roughness: 0.94, metalness: 0.04, envMapIntensity: 0.1 })
    );
    mound.rotation.x = -Math.PI / 2;
    mound.position.y = 0.005;
    this.baseGroup.add(mound);

    // 雪地冷光晕
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 46),
      new THREE.MeshBasicMaterial({
        map: makeGroundTexture(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.02;
    this.baseGroup.add(ground);

    // 树下香槟金暖光池
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(21, 21),
      new THREE.MeshBasicMaterial({
        map: makeWarmPoolTexture(),
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.025;
    this.baseGroup.add(pool);

    // 雪面碎钻：一圈散落在树下的细碎反光
    {
      const rng = mulberry32(1209);
      const n = 180;
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const a = rng() * Math.PI * 2;
        const r = 3.5 + rng() * 7.5;
        pos[i * 3] = Math.cos(a) * r;
        pos[i * 3 + 1] = 0.04 + rng() * 0.05;
        pos[i * 3 + 2] = Math.sin(a) * r;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const glints = new THREE.Points(
        g,
        new THREE.PointsMaterial({
          color: 0xdfe9ff,
          size: 0.07,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false,
        })
      );
      glints.frustumCulled = false;
      this.baseGroup.add(glints);
    }

    // V19：树下的圣诞礼盒（可拆）—— 沿树前弧线收拢在桌面 Dock 上方、手机两侧工具栏之间
    const boxes: Array<[number, number, number, number, number, number, number, number]> = [
      [-2.75, 2.25, 1.12, 0.7, 0.92, 0x7e1e2b, 0xe7c078, 0.35],
      [2.25, 2.15, 0.95, 0.58, 0.82, 0x12402f, 0xe7c078, -0.3],
      [1.5, 2.55, 0.72, 0.45, 0.62, 0x9a7433, 0x7e1e2b, 0.15],
      [-1.72, 2.62, 0.64, 0.4, 0.58, 0x1a2a4d, 0xe7c078, -0.2],
      [-0.42, 2.7, 0.56, 0.34, 0.5, 0x6b1f3a, 0xe7c078, 0.5],
      [0.52, 2.82, 0.52, 0.32, 0.46, 0x1c3b46, 0xe7c078, 0.6],
    ];
    boxes.forEach(([x, z, w, h, d, c, rb, ry], id) => {
      const built = this.makeGiftBox(id, w, h, d, c, rb);
      built.group.position.set(x, 0, z);
      built.group.rotation.y = ry;
      this.baseGroup.add(built.group);
      this.pickables.push(built.hit);
      this.giftBoxes.push({
        id,
        group: built.group,
        lid: built.lid,
        glow: built.glow,
        glowPlane: built.glowPlane,
        hit: built.hit,
        bowMat: built.bowMat,
        w,
        h,
        d,
        ribbon: rb,
        open: false,
        openedAt: -10,
        againAt: -10,
        hoverT: 0,
        phase: id * 1.7,
      });
    });

    // 远景暗星
    const count = 620;
    const rng = mulberry32(42);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(0.08 + rng() * 0.9);
      const r = 64 + rng() * 28;
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r * 0.72 + 4;
      pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(
      g,
      new THREE.PointsMaterial({
        color: 0x9fb6e0,
        size: 0.22,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        fog: false,
      })
    );
    stars.frustumCulled = false;
    this.baseGroup.add(stars);
  }

  /** V19：礼盒拆成「盒体 + 盒盖（含蝴蝶结）」两组，加盒口暖光与透明拾取热区 */
  private makeGiftBox(
    id: number,
    w: number,
    h: number,
    d: number,
    color: number,
    ribbon: number
  ): {
    group: THREE.Group;
    lid: THREE.Group;
    glow: THREE.Sprite;
    glowPlane: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    bowMat: THREE.MeshStandardMaterial;
    hit: THREE.Mesh;
  } {
    const group = new THREE.Group();

    // 盒体 + 十字丝带
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.52, metalness: 0.18, envMapIntensity: 0.7 })
    );
    body.position.y = h / 2;
    group.add(body);

    const rMat = new THREE.MeshStandardMaterial({
      color: ribbon,
      roughness: 0.26,
      metalness: 0.72,
      emissive: ribbon,
      emissiveIntensity: 0.05,
      envMapIntensity: 1.0,
    });
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.16, h + 0.02, d + 0.04), rMat);
    r1.position.y = h / 2;
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.02, d * 0.16), rMat);
    r2.position.y = h / 2;
    group.add(r1, r2);

    // 盒盖 + 双环蝴蝶结（拆开时整组动画）
    const lid = new THREE.Group();
    lid.position.y = h;
    const lidMesh = new THREE.Mesh(
      new THREE.BoxGeometry(w * 1.08, h * 0.16, d * 1.08),
      new THREE.MeshStandardMaterial({ color, roughness: 0.46, metalness: 0.24, envMapIntensity: 0.8 })
    );
    lid.add(lidMesh);
    const bowMat = new THREE.MeshStandardMaterial({
      color: ribbon,
      roughness: 0.26,
      metalness: 0.7,
      emissive: ribbon,
      emissiveIntensity: 0.05,
      envMapIntensity: 1.0,
    });
    for (const s of [-1, 1]) {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(w * 0.13, w * 0.035, 8, 18), bowMat);
      bow.position.set(s * w * 0.12, h * 0.16 + w * 0.09, 0);
      bow.rotation.y = s * 0.55;
      lid.add(bow);
    }
    group.add(lid);

    // 盒口暖光面：拆开后显形
    const glowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.9, d * 0.9),
      new THREE.MeshBasicMaterial({
        map: this.glowTex,
        color: 0xffd28a,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
      })
    );
    glowPlane.rotation.x = -Math.PI / 2;
    glowPlane.position.y = h + 0.004;
    group.add(glowPlane);

    // 盒口暖光（hover / 拆开后的呼吸光晕）
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xffd9a0,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
      })
    );
    glow.position.y = h + 0.12;
    glow.scale.set(2.2, 2.2, 1);
    group.add(glow);

    // 透明拾取热区（比盒子大 30%，覆盖到蝴蝶结顶部；colorWrite:false 零像素输出）
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(w * 1.32, h * 1.5 + 0.28, d * 1.32),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
    );
    hit.position.y = (h * 1.5 + 0.28) / 2;
    hit.userData.pick = { kind: 'giftbox', id } satisfies PickData;
    hit.userData.boxId = id;
    hit.renderOrder = -1;
    group.add(hit);

    return { group, lid, glow, glowPlane, bowMat, hit };
  }

  /** 远处的极光光带：让夜空像冬夜的北欧一样有呼吸感 */
  private buildAurora(): void {
    const mat = new THREE.ShaderMaterial({
      vertexShader: AURORA_VERT,
      fragmentShader: AURORA_FRAG,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const aurora = new THREE.Mesh(new THREE.PlaneGeometry(86, 26, 48, 1), mat);
    aurora.position.set(0, 15.2, -36);
    aurora.renderOrder = -2;
    this.baseGroup.add(aurora);
    this.auroraMat = mat;
  }

  /** 在树四周慢慢漂浮的暖色光斑（少而淡，只做氛围，不抢树的层次） */
  private buildBokeh(): void {
    const rng = mulberry32(909);
    const palette = [0xffcf80, 0xffe3a8, 0x7fe3d4];
    for (let i = 0; i < 14; i++) {
      const baseOpacity = 0.05 + rng() * 0.08;
      const mat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: palette[i % palette.length],
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(mat);
      const base = new THREE.Vector3((rng() - 0.5) * 24, 1.8 + rng() * 10.5, -8 + rng() * 14);
      sprite.position.copy(base);
      const s = 0.55 + rng() * 1.0;
      sprite.scale.set(s, s, 1);
      this.baseGroup.add(sprite);
      this.bokeh.push({
        sprite,
        base,
        phase: rng() * Math.PI * 2,
        speed: 0.22 + rng() * 0.4,
        baseOpacity,
      });
    }
  }

  /* ------------------------------ 数据入口 ------------------------------ */

  /** 传入 /api/overview 数据：按映射规则重建整棵树与天气系统（幂等，可刷新） */
  setOverview(overview: Overview): void {
    if (this.disposed) return;
    this.scaleCounts = computeScale(overview.stats);
    this.clearTree();
    this.clearWeather();
    this.buildTree(overview.users, this.scaleCounts);
    this.buildWeather(this.scaleCounts);
    this.overviewReady = true;
    if (this.pendingTopics) {
      const p = this.pendingTopics;
      this.pendingTopics = null;
      this.setTopics(p);
    }
  }

  private clearTree(): void {
    for (const child of [...this.treeGroup.children]) {
      this.treeGroup.remove(child);
      disposeObject(child, false);
    }
    this.pickables = this.pickables.filter((o) => o.userData.scope !== 'tree');
    this.avatarSprites = [];
    this.needleMat = null;
    this.lightMat = null;
    this.ornamentMats = [];
    this.canopyMats = [];
    this.starMat = null;
    this.starMesh = null;
    this.starHalo = null;
  }

  private clearWeather(): void {
    for (const child of [...this.weatherGroup.children]) {
      this.weatherGroup.remove(child);
      disposeObject(child, false);
    }
    this.snowMat = null;
    this.skyStarMat = null;
    this.ambientSnowMat = null;
  }

  /* ------------------------------- 构建树 ------------------------------- */

  private buildTree(users: CommunityUser[], sc: ScaleCounts): void {
    const rng = mulberry32(20261225);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    /* 0) 深色树体底衬：7 层冷杉裙摆的暗绿锥面 —— 给针叶粒子一层实体轮廓与明暗纵深，
       不然 2.6 万个发光点只会像浮在空中的彩色噪点 */
    for (let k = 0; k < TIERS; k++) {
        const t0 = k / TIERS;
        const t1 = (k + 1) / TIERS;
        const rBottom = treeRadius(t0) * 0.78;
        const rTop = treeRadius(Math.min(0.995, t1 - 0.004)) * 0.78;
        const h = (t1 - t0) * TREE_H;
        const geo = new THREE.CylinderGeometry(rTop, rBottom, h, 40, 1, true);
        // 每层独立材质，生长时按树高逐层显形，避免整棵黑锥提前暴露
        const canopyMat = new THREE.MeshStandardMaterial({
          color: 0x08271e,
          roughness: 0.96,
          metalness: 0.0,
          envMapIntensity: 0.08,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 1,
        });
        canopyMat.userData.growT = (t0 + t1) / 2;
        this.canopyMats.push(canopyMat);
        const cone = new THREE.Mesh(geo, canopyMat);
        cone.position.y = treeY(t0) + h / 2 + 0.03;
        cone.userData.scope = 'tree';
        this.treeGroup.add(cone);
    }

    /* 1) 针叶粒子 —— 注册用户：外层裙边 + 深林绿渐变 + 少量霜白/暖金闪点 */
    {
      const n = sc.needles;
      const pos = new Float32Array(n * 3);
      const colArr = new Float32Array(n * 3);
      const phase = new Float32Array(n);
      const size = new Float32Array(n);
      const pine = [0x0a3026, 0x0f4031, 0x15523d, 0x1b6349, 0x0c3a2d];
      const tips = [0x2c8a66, 0x3fa07a, 0x6cc39c];
      const tmp = new THREE.Color();
      for (let i = 0; i < n; i++) {
        // 下密上疏：按圆锥表面积分配，视觉密度均匀
        const t = clamp(1 - Math.sqrt(rng()) * 0.992, 0.01, 0.985);
        const theta = rng() * Math.PI * 2;
        const tierR = treeRadius(t);
        const rr = tierR * Math.pow(rng(), 0.36);
        const edge = clamp((rr / Math.max(0.05, tierR) - 0.45) / 0.55, 0, 1);
        const droop = edge * edge * 0.14;
        pos[i * 3] = Math.cos(theta) * rr;
        pos[i * 3 + 1] = treeY(t) - droop + (rng() - 0.5) * 0.09;
        pos[i * 3 + 2] = Math.sin(theta) * rr;

        let bright: number;
        if (rng() < 0.013) {
          // 霜点 / 金尘点缀
          tmp.setHex(rng() < 0.35 ? 0xffe6b0 : 0xd6f0e4);
          bright = 0.95 + 0.35 * rng();
        } else {
          tmp.setHex(pine[Math.floor(rng() * pine.length)]);
          if (edge > 0.55 && rng() < 0.4) {
            tmp.lerp(col.setHex(tips[Math.floor(rng() * tips.length)]), (edge - 0.55) * 1.3 + rng() * 0.2);
          }
          bright = 0.92 + 0.46 * rng() + 0.32 * edge;
        }
        colArr[i * 3] = tmp.r * bright;
        colArr[i * 3 + 1] = tmp.g * bright;
        colArr[i * 3 + 2] = tmp.b * bright;
        phase[i] = rng();
        size[i] = (0.085 + rng() * 0.07) * (0.78 + 0.5 * edge);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colArr, 3));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
      geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: NEEDLE_VERT,
        fragmentShader: NEEDLE_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: this.renderer.getPixelRatio() },
          uDim: { value: 1 },
          uBurst: { value: 0 },
          uGrow: { value: this.growProgress * 1.2 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      points.userData.scope = 'tree';
      this.needleMat = mat;
      this.treeGroup.add(points);
    }

    /* 2) 圣诞挂饰（InstancedMesh）：主题帖 → 礼盒 / 苹果 / 圣诞帽 三种造型 */
    const giftPalette: Array<[number, number]> = [
      [0xd41f2c, 0.3],
      [0x146b4f, 0.2],
      [0xf5c76f, 0.16],
      [0x2c4384, 0.12],
      [0x8a2144, 0.12],
      [0xf4ead6, 0.1],
    ];
    const applePalette: Array<[number, number]> = [
      [0xd02828, 0.7],
      [0xa1141c, 0.12],
      [0x6fae3a, 0.1],
      [0xf0c14f, 0.08],
    ];

    /* 3) 灯串 + 金尘 + 挂球微光统一收进一份高光缓冲（共享 GLOW 着色器） */
    const gPos: number[] = [];
    const gCol: number[] = [];
    const gPhase: number[] = [];
    const gSize: number[] = [];
    const pushGlow = (x: number, y: number, z: number, c: THREE.Color, bright: number, s: number, ph: number) => {
      gPos.push(x, y, z);
      gCol.push(c.r * bright, c.g * bright, c.b * bright);
      gPhase.push(ph);
      gSize.push(s);
    };

    {
      const n = sc.balls;
      const nGift = Math.max(1, Math.round(n * 0.34));
      const nApple = Math.max(1, Math.round(n * 0.33));
      const nHat = Math.max(1, n - nGift - nApple);

      /* 2a) 礼盒：盒体（实例色）+ 金色十字丝带与蝴蝶结 */
      const giftBodyGeo = new THREE.BoxGeometry(0.19, 0.17, 0.19);
      const ribbonA = new THREE.BoxGeometry(0.05, 0.186, 0.204);
      const ribbonB = new THREE.BoxGeometry(0.204, 0.186, 0.05);
      const bowL = new THREE.TorusGeometry(0.032, 0.012, 6, 12);
      bowL.scale(1, 0.72, 1);
      bowL.rotateZ(0.55);
      bowL.translate(-0.036, 0.118, 0);
      const bowR = new THREE.TorusGeometry(0.032, 0.012, 6, 12);
      bowR.scale(1, 0.72, 1);
      bowR.rotateZ(-0.55);
      bowR.translate(0.036, 0.118, 0);
      const giftRibbonGeo = mergeGeometries([ribbonA, ribbonB, bowL, bowR], false) ?? ribbonA;

      /* 2b) 苹果：旋转体果身（顶部带凹窝，实例色）+ 果柄 + 叶片 */
      const appleGeos = makeAppleGeometries(1);
      const appleBodyGeo = appleGeos.body;
      const appleStemGeo = appleGeos.stem;
      const appleLeafGeo = appleGeos.leaf;

      /* 2c) 圣诞帽：弯尖红色帽身 + 白色绒边 + 绒球 */
      const hatBodyGeo = new THREE.ConeGeometry(0.115, 0.27, 18, 6, false);
      {
        const posAttr = hatBodyGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          const k = (posAttr.getY(i) + 0.135) / 0.27;
          posAttr.setX(i, posAttr.getX(i) + k * k * 0.115);
        }
        posAttr.needsUpdate = true;
        hatBodyGeo.translate(0, 0.02, 0);
        hatBodyGeo.computeVertexNormals();
      }
      const hatBrimGeo = new THREE.TorusGeometry(0.108, 0.034, 8, 22);
      hatBrimGeo.rotateX(Math.PI / 2);
      hatBrimGeo.translate(0, -0.11, 0);
      const hatPomGeo = new THREE.SphereGeometry(0.043, 12, 10);
      hatPomGeo.translate(0.118, 0.152, 0);
      const hatTrimGeo = mergeGeometries([hatBrimGeo, hatPomGeo], false) ?? hatBrimGeo;

      const mkOrnMat = (opt: THREE.MeshStandardMaterialParameters) =>
        new THREE.MeshStandardMaterial({ transparent: true, opacity: 1, ...opt });
      const giftBodyMat = mkOrnMat({
        color: 0xffffff,
        roughness: 0.48,
        metalness: 0.18,
        envMapIntensity: 0.8,
        emissive: 0x140a04,
        emissiveIntensity: 0.3,
      });
      const ribbonMat = mkOrnMat({
        color: 0xe9c47c,
        roughness: 0.26,
        metalness: 0.82,
        envMapIntensity: 1.05,
        emissive: 0x6b4a1a,
        emissiveIntensity: 0.32,
      });
      const appleBodyMat = mkOrnMat({
        color: 0xffffff,
        roughness: 0.28,
        metalness: 0.14,
        envMapIntensity: 0.9,
        emissive: 0x140604,
        emissiveIntensity: 0.3,
      });
      const stemMat = mkOrnMat({ color: 0x5a3a1e, roughness: 0.8, metalness: 0.02, envMapIntensity: 0.3 });
      const leafMat = mkOrnMat({
        color: 0x3c8a3c,
        roughness: 0.55,
        metalness: 0.05,
        envMapIntensity: 0.45,
        emissive: 0x0d2a10,
        emissiveIntensity: 0.35,
      });
      const hatBodyMat = mkOrnMat({
        color: 0xd1202c,
        roughness: 0.7,
        metalness: 0.03,
        envMapIntensity: 0.4,
        emissive: 0x4a070c,
        emissiveIntensity: 0.42,
      });
      const hatTrimMat = mkOrnMat({
        color: 0xf3ecdd,
        roughness: 0.88,
        metalness: 0.0,
        envMapIntensity: 0.35,
        emissive: 0x2a241c,
        emissiveIntensity: 0.22,
      });

      const mkInst = (geo: THREE.BufferGeometry, mat: THREE.Material, count: number) => {
        const m = new THREE.InstancedMesh(geo, mat, count);
        m.frustumCulled = false;
        m.userData.scope = 'tree';
        return m;
      };
      const giftBody = mkInst(giftBodyGeo, giftBodyMat, nGift);
      const giftRibbon = mkInst(giftRibbonGeo, ribbonMat, nGift);
      const appleBody = mkInst(appleBodyGeo, appleBodyMat, nApple);
      const appleStem = mkInst(appleStemGeo, stemMat, nApple);
      const appleLeaf = mkInst(appleLeafGeo, leafMat, nApple);
      const hatBody = mkInst(hatBodyGeo, hatBodyMat, nHat);
      const hatTrim = mkInst(hatTrimGeo, hatTrimMat, nHat);

      const pickPalette = (palette: Array<[number, number]>): number => {
        const p = rng();
        let acc = 0;
        for (const [hex, w] of palette) {
          acc += w;
          if (p <= acc) return hex;
        }
        return palette[0][0];
      };

      type Kind = 'gift' | 'apple' | 'hat';
      const kinds: Kind[] = [
        ...new Array<Kind>(nGift).fill('gift'),
        ...new Array<Kind>(nApple).fill('apple'),
        ...new Array<Kind>(nHat).fill('hat'),
      ];
      for (let i = kinds.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
      }

      const axis = new THREE.Vector3();
      const yAxis = new THREE.Vector3(0, 1, 0);
      const qYaw = new THREE.Quaternion();
      const qTilt = new THREE.Quaternion();
      const white = new THREE.Color(0xffffff);
      let gi = 0;
      let ai = 0;
      let hi = 0;

      for (let i = 0; i < n; i++) {
        const kind = kinds[i] ?? 'gift';
        const t = 0.055 + rng() * 0.85;
        const theta = rng() * Math.PI * 2;
        const r = treeRadius(t) * 0.99 + 0.17;
        const x = Math.cos(theta) * r;
        const y = treeY(t) + (rng() - 0.5) * 0.08;
        const z = Math.sin(theta) * r;
        const ux = Math.cos(theta);
        const uz = Math.sin(theta);
        // 朝树外侧微微倾斜：礼盒最收敛、苹果次之、圣诞帽更向外探出
        const tilt =
          kind === 'hat' ? 0.42 + rng() * 0.18 : kind === 'apple' ? 0.2 + rng() * 0.14 : 0.14 + rng() * 0.12;
        qTilt.setFromAxisAngle(axis.set(uz, 0, -ux), tilt);
        qYaw.setFromAxisAngle(yAxis, rng() * Math.PI * 2);
        dummy.position.set(x, y, z);
        dummy.quaternion.copy(qTilt).multiply(qYaw);
        dummy.scale.setScalar((0.8 + rng() * 0.5) * (kind === 'gift' ? 1.14 : 1));
        dummy.updateMatrix();

        let glowHex = 0xffc46a;
        if (kind === 'gift') {
          giftBody.setMatrixAt(gi, dummy.matrix);
          giftRibbon.setMatrixAt(gi, dummy.matrix);
          const hex = pickPalette(giftPalette);
          col.setHex(hex).lerp(white, 0.08);
          giftBody.setColorAt(gi, col);
          glowHex = hex;
          gi++;
        } else if (kind === 'apple') {
          appleBody.setMatrixAt(ai, dummy.matrix);
          appleStem.setMatrixAt(ai, dummy.matrix);
          appleLeaf.setMatrixAt(ai, dummy.matrix);
          const hex = pickPalette(applePalette);
          col.setHex(hex).lerp(white, 0.05);
          appleBody.setColorAt(ai, col);
          glowHex = hex;
          ai++;
        } else {
          hatBody.setMatrixAt(hi, dummy.matrix);
          hatTrim.setMatrixAt(hi, dummy.matrix);
          glowHex = 0xff6a5a;
          hi++;
        }

        // 挂饰周围一点极淡的光晕
        col.setHex(glowHex);
        pushGlow(x, y, z, col, 0.2 + 0.14 * rng(), 0.11 + rng() * 0.05, rng());
      }

      for (const m of [giftBody, giftRibbon, appleBody, appleStem, appleLeaf, hatBody, hatTrim]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        this.treeGroup.add(m);
      }
      this.ornamentMats = [giftBodyMat, ribbonMat, appleBodyMat, stemMat, leafMat, hatBodyMat, hatTrimMat];
    }

    /* 4) 灯串光点 —— 点赞：三股香槟金螺旋灯带（主灯带 + 两条细支线） */
    {
      const total = sc.lights;
      const n0 = Math.round(total * 0.68);
      const n1 = Math.round(total * 0.16);
      const strands = [
        { count: n0, turns: 9.2, phase: 0.55, radial: 0.0 },
        { count: n1, turns: 7.4, phase: 2.75, radial: 0.05 },
        { count: Math.max(0, total - n0 - n1), turns: 10.6, phase: 4.4, radial: 0.03 },
      ];
      const champagne = new THREE.Color(0xffd38a);
      const warmWhite = new THREE.Color(0xfff0cf);
      const ruby = new THREE.Color(0xff7566);
      const ice = new THREE.Color(0xcfe2ff);

      for (const st of strands) {
        for (let j = 0; j < st.count; j++) {
          const f = st.count > 1 ? j / (st.count - 1) : 0;
          const t = 0.035 + f * 0.885;
          const theta = st.phase + f * st.turns * Math.PI * 2;
          const r = treeRadius(t) + 0.1 + st.radial + (rng() - 0.5) * 0.07;
          const x = Math.cos(theta) * r;
          const y = treeY(t) + (rng() - 0.5) * 0.07;
          const z = Math.sin(theta) * r;
          const p = rng();
          const c = p < 0.88 ? champagne : p < 0.94 ? warmWhite : p < 0.985 ? ruby : ice;
          const hero = rng() < 0.06 ? 1.5 : 1;
          pushGlow(x, y, z, c, 0.46 + 0.2 * rng(), (0.03 + rng() * 0.036) * hero, rng());
        }
      }
    }

    /* 5) 香槟金尘（非数据，纯氛围）：贴树星尘 + 林间浮尘 */
    {
      for (let i = 0; i < 460; i++) {
        const t = 0.03 + rng() * 0.9;
        const theta = rng() * Math.PI * 2;
        const r = treeRadius(t) * (0.9 + rng() * 0.24);
        const p = rng();
        col.setHex(p < 0.72 ? 0xffe2a6 : p < 0.92 ? 0xfff5dc : 0x9fe8cf);
        pushGlow(
          Math.cos(theta) * r,
          treeY(t) + (rng() - 0.5) * 0.22,
          Math.sin(theta) * r,
          col,
          0.4 + rng() * 0.3,
          0.018 + rng() * 0.026,
          rng()
        );
      }
      for (let i = 0; i < 170; i++) {
        const theta = rng() * Math.PI * 2;
        const rad = 2.2 + rng() * 6.4;
        col.setHex(rng() < 0.55 ? 0xffe3b0 : 0xfff1d6);
        pushGlow(
          Math.cos(theta) * rad,
          0.3 + rng() * 10.6,
          Math.sin(theta) * rad,
          col,
          0.32 + rng() * 0.26,
          0.02 + rng() * 0.026,
          rng()
        );
      }
    }

    {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(gPos), 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(gCol), 3));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(new Float32Array(gPhase), 1));
      geo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(gSize), 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: GLOW_VERT,
        fragmentShader: GLOW_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: this.renderer.getPixelRatio() },
          uDim: { value: 1 },
          uBurst: { value: 0 },
          uScale: { value: 1 },
          uGrow: { value: this.growProgress * 1.2 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const glow = new THREE.Points(geo, mat);
      glow.frustumCulled = false;
      glow.userData.scope = 'tree';
      this.lightMat = mat;
      this.treeGroup.add(glow);
    }

    /* 6) 社区活跃用户头像球 */
    users.slice(0, 9).forEach((user, i) => {
      const t = 0.18 + 0.62 * (users.length > 1 ? i / (Math.min(users.length, 9) - 1) : 0.5);
      const theta = i * 2.399963229728653 + 0.7;
      const r = treeRadius(t) + 0.26;
      const sprite = this.makeAvatarSprite(user.avatar, user.name, 0.46);
      sprite.position.set(Math.sin(theta) * r, treeY(t), Math.cos(theta) * r);
      const pick: PickData = { kind: 'avatar', user };
      sprite.userData.pick = pick;
      sprite.userData.scope = 'tree';
      sprite.userData.baseScale = 0.46;
      this.treeGroup.add(sprite);
      this.pickables.push(sprite);
      this.avatarSprites.push({ sprite, base: 0.46 });
    });

    /* 7) 树顶星：立体五角金星（billboard 始终面向镜头）+ 柔和光晕 */
    {
      const shape = new THREE.Shape();
      const points = 5;
      const outerR = 0.64;
      const innerR = 0.29;
      for (let i = 0; i < points * 2; i++) {
        const angle = (i * Math.PI) / points + Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.045,
        bevelSegments: 2,
        curveSegments: 1,
      });
      geo.center();
      const mat = new THREE.MeshStandardMaterial({
        color: 0xf0bd60,
        emissive: 0xffa43a,
        emissiveIntensity: 0.42,
        metalness: 0.92,
        roughness: 0.3,
        envMapIntensity: 0.85,
        transparent: true,
        opacity: 1,
      });
      this.starMat = mat;
      const star = new THREE.Mesh(geo, mat);
      star.position.set(0, STAR_Y, 0);
      star.userData.pick = { kind: 'star' } satisfies PickData;
      star.userData.scope = 'tree';
      star.userData.baseScale = 1;
      star.renderOrder = 5;
      this.treeGroup.add(star);
      this.pickables.push(star);
      this.starMesh = star;

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: 0xffd58a,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
          depthTest: false,
          blending: THREE.AdditiveBlending,
        })
      );
      halo.position.set(0, STAR_Y, -0.08);
      halo.scale.set(2.35, 2.35, 1);
      halo.renderOrder = 4;
      halo.userData.pick = { kind: 'star' } satisfies PickData;
      halo.userData.scope = 'tree';
      halo.userData.baseScale = 2.35;
      this.treeGroup.add(halo);
      this.pickables.push(halo);
      this.starHalo = halo;
    }
  }

  /* ------------------------------ 天气 / 星空 ------------------------------ */

  private buildWeather(sc: ScaleCounts): void {
    const rng = mulberry32(777);

    /* 亮星 —— 近 30 天活跃用户 */
    {
      const n = sc.stars;
      const pos = new Float32Array(n * 3);
      const colArr = new Float32Array(n * 3);
      const phase = new Float32Array(n);
      const size = new Float32Array(n);
      const col = new THREE.Color();
      for (let i = 0; i < n; i++) {
        const theta = rng() * Math.PI * 2;
        const phi = Math.acos(0.12 + rng() * 0.82);
        const r = 42 + rng() * 28;
        pos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
        pos[i * 3 + 1] = Math.cos(phi) * r * 0.74 + 6;
        pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r - 8;
        const p = rng();
        col.setHex(p < 0.58 ? 0xffe2b0 : p < 0.85 ? 0xcfe0ff : 0xfff4dc);
        const bright = 0.8 + 0.45 * rng();
        colArr[i * 3] = col.r * bright;
        colArr[i * 3 + 1] = col.g * bright;
        colArr[i * 3 + 2] = col.b * bright;
        phase[i] = rng();
        size[i] = 0.42 + rng() * 0.72;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colArr, 3));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
      geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: GLOW_VERT,
        fragmentShader: GLOW_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: this.renderer.getPixelRatio() },
          uDim: { value: 1 },
          uBurst: { value: 0 },
          uScale: { value: 2.2 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.userData.scope = 'weather';
      this.skyStarMat = mat;
      this.weatherGroup.add(pts);
    }

    /* 雪花 —— 帖子与回复（V19：更大更亮 + 横风 + 近处柔焦减淡） */
    {
      const n = sc.flakes;
      const pos = new Float32Array(n * 3);
      const seed = new Float32Array(n);
      const size = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (rng() - 0.5) * 30;
        pos[i * 3 + 1] = rng() * 19;
        pos[i * 3 + 2] = (rng() - 0.5) * 20 - 2;
        seed[i] = rng();
        size[i] = 0.105 + rng() * 0.16;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
      geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: SNOW_VERT,
        fragmentShader: SNOW_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: this.renderer.getPixelRatio() },
          uSpeed: { value: 1 },
          uHeight: { value: 19 },
          uGust: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.userData.scope = 'weather';
      this.snowMat = mat;
      this.weatherGroup.add(pts);
    }

    /* V19：常驻氛围雪 —— 远景细雪（独立于数据，固定数量用 uDensity 按画质裁剪） */
    {
      const n = 1400;
      const rngA = mulberry32(1919);
      const pos = new Float32Array(n * 3);
      const seed = new Float32Array(n);
      const size = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (rngA() - 0.5) * 36;
        pos[i * 3 + 1] = rngA() * 19;
        pos[i * 3 + 2] = (rngA() - 0.5) * 22 - 1;
        seed[i] = rngA();
        size[i] = 0.055 + rngA() * 0.075;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
      geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: AMBIENT_SNOW_VERT,
        fragmentShader: AMBIENT_SNOW_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: this.renderer.getPixelRatio() },
          uSpeed: { value: 1 },
          uHeight: { value: 19 },
          uGust: { value: 0 },
          uDensity: { value: QUALITY_PRESETS[this.quality].snowDensity },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.userData.scope = 'weather';
      this.ambientSnowMat = mat;
      this.weatherGroup.add(pts);
    }
  }

  /** V19：近景柔焦雪 —— 固定在相机前的一组大而虚的雪片（NDC 比例坐标 + 深度） */
  private buildNearSnow(): void {
    const n = 36;
    const rng = mulberry32(4242);
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    const size = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (rng() * 2 - 1) * 1.12;
      pos[i * 3 + 1] = (rng() * 2 - 1) * 1.12;
      pos[i * 3 + 2] = -(2.4 + rng() * 6.1);
      seed[i] = rng();
      size[i] = 0.38 + rng() * 0.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: NEAR_SNOW_VERT,
      fragmentShader: NEAR_SNOW_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPR: { value: this.renderer.getPixelRatio() },
        uSpeed: { value: 1 },
        uGust: { value: 0 },
        uDensity: { value: QUALITY_PRESETS[this.quality].snowDensity },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    this.nearSnowMat = mat;
    this.nearSnowGroup.add(pts);
    this.camera.add(this.nearSnowGroup);
  }

  private applySnowDensity(): void {
    const d = QUALITY_PRESETS[this.quality].snowDensity;
    if (this.ambientSnowMat) this.ambientSnowMat.uniforms.uDensity.value = d;
    if (this.nearSnowMat) this.nearSnowMat.uniforms.uDensity.value = d;
  }

  /** V19：礼盒光柱与彩带粒子池（共享一份） */
  private buildGiftEffects(): void {
    // 暖金光柱：底端锚定在盒口，向上延伸
    this.beamTex = makeBeamTexture();
    const beamGeo = new THREE.CylinderGeometry(0.26, 0.46, 2.6, 18, 1, true);
    beamGeo.translate(0, 1.3, 0);
    this.beamMat = new THREE.MeshBasicMaterial({
      map: this.beamTex,
      color: 0xffe0a8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.beamMesh = new THREE.Mesh(beamGeo, this.beamMat);
    this.beamMesh.visible = false;
    this.beamMesh.renderOrder = 3;
    this.baseGroup.add(this.beamMesh);

    // 彩带粒子
    const cap = 320;
    const pos = new Float32Array(cap * 3);
    const col = new Float32Array(cap * 3);
    const alpha = new Float32Array(cap);
    const size = new Float32Array(cap);
    for (let i = 0; i < cap; i++) pos[i * 3 + 1] = -50;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: CONFETTI_VERT,
      fragmentShader: CONFETTI_FRAG,
      uniforms: { uPR: { value: this.renderer.getPixelRatio() } },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.visible = false;
    this.baseGroup.add(points);
    const parts = Array.from({ length: cap }, () => ({
      alive: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      age: 0,
      life: 0,
      seed: 0,
    }));
    this.confetti = { points, geo, mat, pos, col, alpha, size, parts, cursor: 0 };
  }

  /* ---------------------------- 头像贴图与精灵 ---------------------------- */

  private makeAvatarSprite(
    url: string,
    fallbackName: string,
    scale: number,
    frame: OrnamentFrame = DEFAULT_FRAME
  ): THREE.Sprite {
    const S = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = S;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const fdef = frameDef(frame);

    const paint = (img: HTMLImageElement | null) => {
      ctx.clearRect(0, 0, S, S);
      const cx = S / 2;
      const cy = S / 2;

      ctx.save();
      ctx.shadowColor = fdef.glow;
      ctx.shadowBlur = 22;
      const ring = ctx.createLinearGradient(0, 0, S, S);
      ring.addColorStop(0, fdef.ring[0]);
      ring.addColorStop(0.5, fdef.ring[1]);
      ring.addColorStop(1, fdef.ring[2]);
      ctx.strokeStyle = ring;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(cx, cy, 108, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 99, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#16233f';
      ctx.fillRect(0, 0, S, S);
      if (img) {
        const ratio = Math.max(198 / img.width, 198 / img.height);
        const dw = img.width * ratio;
        const dh = img.height * ratio;
        ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      } else {
        const g = ctx.createLinearGradient(0, 0, S, S);
        g.addColorStop(0, '#2c8f6c');
        g.addColorStop(1, '#153a63');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.font = 'bold 108px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText((fallbackName || '?').trim().charAt(0).toUpperCase(), cx, cy + 6);
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(6,12,26,0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, 99, 0, Math.PI * 2);
      ctx.stroke();

      drawFrameBadge(ctx, frame, 204, 204, 34);
    };

    paint(null);
    if (url) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        paint(img);
        tex.needsUpdate = true;
      };
      img.src = url;
    }

    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scale, scale, 1);
    sprite.renderOrder = 2;
    return sprite;
  }

  /* ------------------------------ 作品树挂饰 ------------------------------ */

  /** 传入 /api/tagged 结果：每篇 #圣诞VibeCoding 投稿 → 一颗红 / 黄苹果；新挂上的会描边闪烁 */
  setTopics(result: TaggedResult): void {
    if (this.disposed) return;
    if (!this.overviewReady) {
      this.pendingTopics = result;
      return;
    }
    const prevIds = new Set(this.topicObjs.map((o) => o.topic.id));
    const hadTopics = prevIds.size > 0;
    for (const child of [...this.topicsGroup.children]) {
      this.topicsGroup.remove(child);
      disposeObject(child, false);
    }
    this.pickables = this.pickables.filter((o) => o.userData.scope !== 'topic');
    this.topicObjs = [];

    const topics = result.topics.slice(0, 30);
    topics.forEach((topic, i) => {
      const t = 0.14 + 0.7 * ((i * 0.6180339887 + 0.33) % 1);
      const theta = i * GOLDEN + 0.55;
      const r = treeRadius(t) * 1.0 + 0.26;
      const pos = new THREE.Vector3(Math.sin(theta) * r, treeY(t), Math.cos(theta) * r);
      const fresh = hadTopics && !prevIds.has(topic.id);

      // 作品苹果：红 / 黄交替，比主题帖苹果更大更亮，点开就是原帖
      const isRed = i % 2 === 0;
      const ballMat = new THREE.MeshStandardMaterial({
        color: isRed ? 0xd82828 : 0xf0c14f,
        emissive: isRed ? 0xff3a22 : 0xffb030,
        emissiveIntensity: 0.45,
        roughness: 0.26,
        metalness: 0.1,
        envMapIntensity: 1.0,
      });
      const appleGeos = makeAppleGeometries(1.55);
      const ball = new THREE.Mesh(appleGeos.body, ballMat);
      const appleStem = new THREE.Mesh(
        appleGeos.stem,
        new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.8, metalness: 0.02, envMapIntensity: 0.3 })
      );
      const appleLeaf = new THREE.Mesh(
        appleGeos.leaf,
        new THREE.MeshStandardMaterial({
          color: 0x3c8a3c,
          roughness: 0.55,
          metalness: 0.05,
          envMapIntensity: 0.45,
          emissive: 0x0d2a10,
          emissiveIntensity: 0.35,
        })
      );
      ball.add(appleStem, appleLeaf);
      ball.position.copy(pos);
      ball.userData.scope = 'topic';
      ball.userData.pick = { kind: 'topic', topic } satisfies PickData;
      ball.userData.baseScale = 1;

      const glowMat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: isRed ? 0xff7a5a : 0xffcf66,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const glow = new THREE.Sprite(glowMat);
      glow.position.copy(pos);
      glow.scale.setScalar(1.15);
      glow.userData.scope = 'topic';
      glow.userData.pick = { kind: 'topic', topic } satisfies PickData;
      glow.userData.baseScale = 1.15;

      let halo: THREE.Sprite | null = null;
      if (fresh) {
        const haloMat = new THREE.SpriteMaterial({
          map: this.ringTex,
          color: 0xffe6a0,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          toneMapped: false,
        });
        halo = new THREE.Sprite(haloMat);
        halo.position.copy(pos);
        halo.scale.setScalar(1.95);
        halo.renderOrder = 3;
        halo.userData.scope = 'topic';
      }

      this.topicsGroup.add(ball, glow);
      if (halo) this.topicsGroup.add(halo);
      this.pickables.push(ball, glow);
      this.topicObjs.push({
        ball,
        glow,
        baseY: pos.y,
        topic,
        freshUntil: fresh ? this.elapsed + 12 : 0,
        halo,
      });
    });
  }

  /* ------------------------------ 我的挂饰 ------------------------------ */

  setUserOrnament(profile: UserProfile, _blessing: string, frame: OrnamentFrame = DEFAULT_FRAME): void {
    if (this.disposed) return;
    if (this.meOrnament) {
      this.meGroup.remove(this.meOrnament);
      disposeObject(this.meOrnament, false);
      this.meOrnament = null;
      this.pickables = this.pickables.filter((o) => o.userData.scope !== 'me');
    }
    const t = 0.3;
    const theta = 0.62;
    const r = treeRadius(t) * 0.98 + 0.48;
    const pos = new THREE.Vector3(Math.sin(theta) * r, treeY(t), Math.cos(theta) * r);
    const fdef = frameDef(frame);

    const group = new THREE.Group();
    group.position.copy(pos);

    const glowMat = new THREE.SpriteMaterial({
      map: this.glowTex,
      color: fdef.glow,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(3.0, 3.0, 1);
    glow.position.set(0, 0, -0.02);
    glow.userData.scope = 'me';
    glow.userData.pick = { kind: 'me' } satisfies PickData;
    glow.userData.baseScale = 3.0;

    const avatar = this.makeAvatarSprite(profile.avatar, profile.name, 0.94, frame);
    avatar.userData.scope = 'me';
    avatar.userData.pick = { kind: 'me' } satisfies PickData;
    avatar.userData.baseScale = 0.94;
    avatar.renderOrder = 4;

    group.add(glow, avatar);
    this.meGroup.add(group);
    this.pickables.push(avatar, glow);
    this.meOrnament = group;
    this.meBaseY = pos.y;

    this.startFly(this.cameraPosFor(pos, this.focusDist(7.2, 0.85)), pos.clone());
  }

  /* ---------------------------- 为 TA 点的星愿 ---------------------------- */

  /** 在树上挂最多 6 颗「星愿星」：每颗颜色代表心意类型，点击可定位到对应的那一颗 */
  setGiftStars(gifts: GiftStarState[]): void {
    if (this.disposed) return;
    const prevCount = this.giftObjs.length;
    for (const o of this.giftObjs) {
      const sm = o.star.material as THREE.SpriteMaterial;
      sm.map?.dispose();
    }
    for (const child of [...this.giftGroup.children]) {
      this.giftGroup.remove(child);
      disposeObject(child, false);
    }
    this.giftObjs = [];
    this.pickables = this.pickables.filter((o) => o.userData.scope !== 'gift');

    const list = gifts.slice(0, GIFT_SLOTS.length);
    if (!list.length) return;

    list.forEach((gift, i) => {
      const md = moodDef(gift.mood);
      const slot = GIFT_SLOTS[i];
      const t = slot.t;
      const theta = slot.theta;
      const r = treeRadius(t) * 0.98 + 0.68;
      const pos = new THREE.Vector3(Math.sin(theta) * r, treeY(t), Math.cos(theta) * r);

      const group = new THREE.Group();
      group.position.copy(pos);

      const glowMat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: md.color,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      glowMat.userData.baseOpacity = 0.42;
      const glow = new THREE.Sprite(glowMat);
      glow.scale.set(3.0, 3.0, 1);
      glow.position.set(0, 0, -0.02);
      glow.userData.scope = 'gift';
      glow.userData.pick = { kind: 'gift', id: gift.id } satisfies PickData;
      glow.userData.baseScale = 3.0;

      const starTex = makeWishStarTexture(gift.profile.name, md.color, md.glow);
      const starMat = new THREE.SpriteMaterial({
        map: starTex,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        toneMapped: false,
      });
      starMat.userData.baseOpacity = 1;
      const star = new THREE.Sprite(starMat);
      star.scale.set(1.25, 1.25, 1);
      star.renderOrder = 5;
      star.userData.scope = 'gift';
      star.userData.pick = { kind: 'gift', id: gift.id } satisfies PickData;
      star.userData.baseScale = 1.25;

      group.add(glow, star);
      this.giftGroup.add(group);
      this.pickables.push(star, glow);
      this.giftObjs.push({
        id: gift.id,
        group,
        star,
        glow,
        baseY: pos.y,
        phase: i * 1.37 + 0.8,
      });
    });

    if (list.length > prevCount) {
      const lastObj = this.giftObjs[this.giftObjs.length - 1];
      if (lastObj) {
        const p = lastObj.group.position.clone();
        p.y = lastObj.baseY;
        this.startFly(this.cameraPosFor(p, this.focusDist(7.0, 0.8)), p);
      }
    }
  }

  /* ------------------------------ 视角与模式 ------------------------------ */

  setWorksMode(on: boolean): void {
    this.worksMode = on;
    if (!this.fly) this.controls.autoRotate = !on && !this.storyActive;
  }

  /* ---------------------------- 故事导览机位 ---------------------------- */

  setStoryPose(pose: StoryPose): void {
    if (this.disposed) return;
    this.storyActive = true;
    this.controls.autoRotate = false;
    const d = this.baseDistance();
    switch (pose) {
      case 'needles':
        this.startFly(new THREE.Vector3(-5.2, 3.6, 9.0), new THREE.Vector3(-0.4, 2.6, 0));
        break;
      case 'lights':
        this.startFly(new THREE.Vector3(6.4, 5.8, 8.2), new THREE.Vector3(0.3, 4.5, 0));
        break;
      case 'works':
        this.startFly(new THREE.Vector3(0, 5.4, Math.min(d * 0.72, 14.8)), new THREE.Vector3(0, 4.5, 0));
        break;
      case 'star':
        this.startFly(new THREE.Vector3(0, 9.4, 9.0), new THREE.Vector3(0, 8.5, 0));
        break;
      case 'finale':
      case 'wide':
      default:
        this.startFly(new THREE.Vector3(0, VIEW_CAM_Y, d * 0.96), new THREE.Vector3(0, VIEW_TARGET_Y, 0));
    }
  }

  setStoryActive(active: boolean): void {
    if (this.disposed) return;
    this.storyActive = active;
    if (active) {
      this.controls.autoRotate = false;
    } else {
      this.resetView();
    }
  }

  focusGiftStar(giftId?: string): void {
    const target = giftId ? this.giftObjs.find((g) => g.id === giftId) : this.giftObjs[this.giftObjs.length - 1];
    if (!target) return;
    const p = target.group.position.clone();
    p.y = target.baseY;
    this.startFly(this.cameraPosFor(p, this.focusDist(7.0, 0.8)), p);
  }

  /** 整棵树（含树顶星与底部礼盒）完整入画所需距离；V19 桌面端略拉远，让树下 6 个礼盒全部落在 Dock 上方 */
  private baseDistance(): number {
    const vHalf = Math.tan(((this.camera.fov * Math.PI) / 180) / 2);
    const needH = 5.3 / vHalf;
    const needW = 4.1 / (vHalf * Math.max(0.3, this.camera.aspect));
    return Math.max(needH, needW, 17.5) + 1.0;
  }

  /** 聚焦某个挂饰时的镜头距离：手机竖屏视野窄，必须退远一些才看得见整棵树 */
  private focusDist(close: number, narrowRatio: number): number {
    const fit = this.baseDistance();
    if (this.camera.aspect < 0.8) return Math.max(close, fit * narrowRatio);
    return Math.max(close, fit * 0.5);
  }

  private cameraPosFor(point: THREE.Vector3, dist: number): THREE.Vector3 {
    const horiz = new THREE.Vector3(point.x, 0, point.z);
    if (horiz.lengthSq() < 0.02) horiz.set(0, 0, 1);
    horiz.normalize();
    return point
      .clone()
      .add(horiz.multiplyScalar(dist * 0.9))
      .add(new THREE.Vector3(0, dist * 0.24, dist * 0.18));
  }

  private startFly(camPos: THREE.Vector3, target: THREE.Vector3): void {
    this.fly = { camPos, target, time: 0 };
    this.controls.autoRotate = false;
  }

  resetView(): void {
    const dist = this.baseDistance();
    this.startFly(new THREE.Vector3(0, VIEW_CAM_Y, dist), new THREE.Vector3(0, VIEW_TARGET_Y, 0));
  }

  focusTopic(id: number): void {
    const found = this.topicObjs.find((o) => o.topic.id === id);
    if (!found) return;
    const p = found.ball.position.clone();
    this.startFly(this.cameraPosFor(p, this.focusDist(6.6, 0.68)), p);
  }

  focusMyOrnament(): void {
    if (!this.meOrnament) return;
    const p = this.meOrnament.position.clone();
    this.startFly(this.cameraPosFor(p, this.focusDist(7.2, 0.85)), p);
  }

  triggerLightsUp(): void {
    this.burst = 1;
  }

  /** V19：拆开树下的礼盒；'opened' 首次拆开 / 'again' 已拆开再点 / null 无效 id */
  openGiftBox(id: number): 'opened' | 'again' | null {
    const b = this.giftBoxes[id];
    if (!b || this.disposed) return null;
    const t = this.elapsed;
    if (!b.open) {
      b.open = true;
      b.openedAt = this.reducedMotion ? t - 2 : t;
      if (!this.reducedMotion) {
        this.burst = Math.max(this.burst, 0.55);
        this.spawnConfetti(b, Math.round(46 * this.confettiFactor()));
        this.beamStart = t;
        if (this.beamMesh) this.beamMesh.position.set(b.group.position.x, b.h - 0.04, b.group.position.z);
      }
      if (this.giftBoxes.length > 0 && this.giftBoxes.every((g) => g.open)) {
        // 6/6 彩蛋：整树闪亮 + 大雪势（复用既有 burst，纯视觉）
        this.burst = 1;
      }
      return 'opened';
    }
    b.againAt = t;
    if (!this.reducedMotion) {
      this.burst = Math.max(this.burst, 0.22);
      this.spawnConfetti(b, Math.round(12 * this.confettiFactor()));
    }
    return 'again';
  }

  /** V19：礼盒上方锚点的视口坐标（client px），供 DOM 祝福气泡定位 */
  projectGiftBox(id: number): { x: number; y: number } | null {
    const b = this.giftBoxes[id];
    if (!b) return null;
    const v = new THREE.Vector3(b.group.position.x, b.h * 1.45 + 0.15, b.group.position.z);
    v.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: rect.left + (v.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-v.y * 0.5 + 0.5) * rect.height,
    };
  }

  private confettiFactor(): number {
    return this.quality === 'high' ? 1 : this.quality === 'medium' ? 0.7 : 0.45;
  }

  /** V19：从盒口喷出一批彩带（红 / 金 / 绿 / 暖白 + 该盒丝带色） */
  private spawnConfetti(box: GiftBoxState, count: number): void {
    const c = this.confetti;
    if (!c || count <= 0) return;
    const palette = [0xe7c078, 0xfff3d6, 0xb3303f, 0x2f7d57, box.ribbon];
    const col = new THREE.Color();
    const ox = box.group.position.x;
    const oz = box.group.position.z;
    for (let n = 0; n < count; n++) {
      let idx = -1;
      for (let k = 0; k < c.parts.length; k++) {
        const j = (c.cursor + k) % c.parts.length;
        if (!c.parts[j].alive) {
          idx = j;
          c.cursor = (j + 1) % c.parts.length;
          break;
        }
      }
      if (idx < 0) break;
      const p = c.parts[idx];
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.random() * box.w * 0.35;
      p.alive = true;
      p.x = ox + Math.cos(ang) * rad;
      p.y = box.h + 0.08 + Math.random() * 0.15;
      p.z = oz + Math.sin(ang) * rad;
      const dir = Math.random() * Math.PI * 2;
      const sp = 0.8 + Math.random() * 1.6;
      p.vx = Math.cos(dir) * sp;
      p.vz = Math.sin(dir) * sp;
      p.vy = 2.2 + Math.random() * 2.4;
      p.age = 0;
      p.life = 1.4 + Math.random() * 0.7;
      p.seed = Math.random();
      col.setHex(palette[Math.floor(Math.random() * palette.length)]);
      c.col[idx * 3] = col.r;
      c.col[idx * 3 + 1] = col.g;
      c.col[idx * 3 + 2] = col.b;
      c.size[idx] = 0.22 + Math.random() * 0.16;
      c.alpha[idx] = 1;
      c.pos[idx * 3] = p.x;
      c.pos[idx * 3 + 1] = p.y;
      c.pos[idx * 3 + 2] = p.z;
    }
    for (const key of ['position', 'aColor', 'aAlpha', 'aSize']) {
      (c.geo.getAttribute(key) as THREE.BufferAttribute).needsUpdate = true;
    }
    c.points.visible = true;
  }

  private updateConfetti(dt: number): void {
    const c = this.confetti;
    if (!c) return;
    let anyAlive = false;
    const drag = Math.max(0, 1 - dt * 1.1);
    for (let i = 0; i < c.parts.length; i++) {
      const p = c.parts[i];
      if (!p.alive) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.alive = false;
        c.alpha[i] = 0;
        c.pos[i * 3 + 1] = -50;
        continue;
      }
      anyAlive = true;
      p.vy -= 4.2 * dt;
      p.vx *= drag;
      p.vz *= drag;
      p.x += (p.vx + Math.sin(p.age * 8 + p.seed * 20) * 0.5) * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.04) {
        p.y = 0.04;
        p.vy = 0;
        p.vx *= 0.8;
        p.vz *= 0.8;
      }
      const k = p.age / p.life;
      c.pos[i * 3] = p.x;
      c.pos[i * 3 + 1] = p.y;
      c.pos[i * 3 + 2] = p.z;
      c.alpha[i] = k > 0.72 ? (1 - (k - 0.72) / 0.28) : 1;
    }
    if (anyAlive) {
      (c.geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      (c.geo.getAttribute('aAlpha') as THREE.BufferAttribute).needsUpdate = true;
    }
    c.points.visible = anyAlive;
  }

  /** V14：从一块空地开始，树自下而上长出来；长成后回调（用于关闭共建横幅） */
  startGrowth(duration = 3.3, onDone?: () => void): void {
    this.growthCb = onDone ?? null;
    if (this.reducedMotion || duration <= 0) {
      this.growing = false;
      this.growProgress = 1;
      this.setGrowthUniforms(1);
      const cb = this.growthCb;
      this.growthCb = null;
      if (cb) window.setTimeout(cb, 80);
      return;
    }
    this.growProgress = 0;
    this.growing = true;
    this.growStart = this.elapsed;
    this.growDuration = Math.max(0.9, duration);
    this.growSettleStarted = false;
    this.setGrowthUniforms(0);
    this.ornamentMats.forEach((m) => {
      m.opacity = 0.001;
      m.visible = false;
    });
    this.avatarSprites.forEach((a) => {
      const sm = a.sprite.material as THREE.SpriteMaterial;
      sm.opacity = 0.001;
      a.sprite.visible = false;
    });
    if (this.starMesh) this.starMesh.visible = false;
    if (this.starHalo) this.starHalo.visible = false;
    if (this.starLight) this.starLight.intensity = 0;
    const dist = this.baseDistance();
    this.startFly(
      new THREE.Vector3(0, VIEW_CAM_Y, dist * 1.1),
      new THREE.Vector3(0, VIEW_TARGET_Y, 0)
    );
  }

  private setGrowthUniforms(p: number): void {
    const grow = clamp(p, 0, 1);
    const front = grow * 1.2;
    if (this.needleMat) this.needleMat.uniforms.uGrow.value = front;
    if (this.lightMat) this.lightMat.uniforms.uGrow.value = front;
    // 着色器里还会再乘一次 1.2，这里用同样的有效树高前沿来逐层显形
    const revealFront = grow * 1.44;
    this.canopyMats.forEach((m) => {
      const growT = (m.userData.growT as number | undefined) ?? 0;
      const k = sstep(0, 0.13, revealFront - growT);
      m.opacity = k;
      m.visible = k > 0.005;
    });
  }

  /** 导出当前 WebGL 画面（用于分享卡合成）：临时切到 1080×900 的宽幅标准机位，保证整棵树完整入画 */
  capture(): string {
    const W = 1080;
    const H = 900;
    const prevPR = this.renderer.getPixelRatio();
    const prevComposerPR = this.composerPixelRatio();
    const prevPos = this.camera.position.clone();
    const prevQuat = this.camera.quaternion.clone();
    const prevTarget = this.controls.target.clone();
    const prevAspect = this.camera.aspect;
    const cw = Math.max(1, this.container.clientWidth);
    const ch = Math.max(1, this.container.clientHeight);
    const mats = [
      this.needleMat,
      this.lightMat,
      this.skyStarMat,
      this.snowMat,
      this.ambientSnowMat,
      this.nearSnowMat,
    ];
    const prevGrow = this.growProgress;
    const mix = this.modeMix;
    try {
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(W, H, false);
      this.composer.setPixelRatio(1);
      this.composer.setSize(W, H);
      this.camera.aspect = W / H;
      this.camera.updateProjectionMatrix();
      // 与 900px 高的窗口里相同比例的点大小
      const capPR = 1;
      for (const m of mats) if (m) m.uniforms.uPR.value = capPR;
      const vHalf = Math.tan(((this.camera.fov * Math.PI) / 180) / 2);
      const needH = 5.45 / vHalf;
      const needW = 4.25 / (vHalf * (W / H));
      const dist = Math.max(needH, needW, 14.4) + 0.8;
      this.camera.position.set(0, VIEW_CAM_Y - 0.05, dist);
      this.controls.target.set(0, VIEW_TARGET_Y, 0);
      this.camera.lookAt(0, VIEW_TARGET_Y, 0);
      // 分享卡永远导出长成后的整树，哪怕此刻还在共建生长中
      this.setGrowthUniforms(1);
      this.ornamentMats.forEach((m) => {
        m.opacity = 1;
        m.depthWrite = true;
        m.visible = true;
      });
      this.avatarSprites.forEach((a) => {
        (a.sprite.material as THREE.SpriteMaterial).opacity = 1;
        a.sprite.visible = true;
      });
      if (this.starMesh) {
        this.starMesh.visible = true;
        this.starMesh.scale.setScalar(1);
      }
      if (this.starMat) this.starMat.opacity = 1;
      if (this.starHalo) {
        this.starHalo.visible = true;
        this.starHalo.scale.set(2.35, 2.35, 1);
        (this.starHalo.material as THREE.SpriteMaterial).opacity = 0.24;
      }
      if (this.starLight) this.starLight.intensity = 11;
      // 导出时隐藏近景柔焦雪，避免大光斑遮住整树
      this.nearSnowGroup.visible = false;
      this.composer.render();
      return this.renderer.domElement.toDataURL('image/png');
    } finally {
      this.renderer.setPixelRatio(prevPR);
      this.renderer.setSize(cw, ch, false);
      this.composer.setPixelRatio(prevComposerPR);
      this.composer.setSize(cw, ch);
      this.camera.aspect = prevAspect;
      this.camera.updateProjectionMatrix();
      this.camera.position.copy(prevPos);
      this.camera.quaternion.copy(prevQuat);
      this.controls.target.copy(prevTarget);
      for (const m of mats) if (m) m.uniforms.uPR.value = prevComposerPR;
      this.setGrowthUniforms(prevGrow);
      const ornK = sstep(0.5, 0.94, prevGrow);
      const avatarK = sstep(0.58, 1, prevGrow);
      this.ornamentMats.forEach((m) => {
        m.opacity = lerp(ornK, 0.2, mix);
        m.depthWrite = m.opacity > 0.95;
        m.visible = m.opacity > 0.01;
      });
      this.avatarSprites.forEach((a) => {
        (a.sprite.material as THREE.SpriteMaterial).opacity = lerp(avatarK, 0.26, mix);
        a.sprite.visible = avatarK > 0.015 || mix > 0.5;
      });
      if (this.starMesh) {
        this.starMesh.visible = prevGrow > 0.8;
        this.starMesh.scale.setScalar(Math.max(0.0001, sstep(0.8, 1, prevGrow)));
      }
      if (this.starMat) this.starMat.opacity = sstep(0.8, 1, prevGrow);
      if (this.starHalo) {
        const sk = Math.max(0.0001, sstep(0.8, 1, prevGrow));
        this.starHalo.visible = prevGrow > 0.8;
        this.starHalo.scale.set(2.35 * sk, 2.35 * sk, 1);
        (this.starHalo.material as THREE.SpriteMaterial).opacity = 0.24 * sk;
      }
      if (this.starLight) this.starLight.intensity = 11 * sstep(0.8, 1, prevGrow);
      this.nearSnowGroup.visible = true;
      this.composer.render();
    }
  }

  /* ------------------------------- 事件处理 ------------------------------- */

  private getPick(ev: PointerEvent): { obj: THREE.Object3D; data: PickData } | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    this.ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, false);
    for (const h of hits) {
      const data = h.object.userData?.pick as PickData | undefined;
      if (data) return { obj: h.object, data };
    }
    return null;
  }

  private setHover(obj: THREE.Object3D | null): void {
    if (this.hovered === obj) return;
    if (this.hovered) {
      const base = this.hovered.userData.baseScale as number | undefined;
      if (base) this.hovered.scale.setScalar(base);
    }
    this.hovered = obj;
    if (obj) {
      const base = obj.userData.baseScale as number | undefined;
      if (base) obj.scale.setScalar(base * 1.18);
    }
  }

  private onPointerDown = (ev: PointerEvent): void => {
    this.pointerDown = { x: ev.clientX, y: ev.clientY, t: performance.now() };
  };

  private onPointerUp = (ev: PointerEvent): void => {
    const dx = ev.clientX - this.pointerDown.x;
    const dy = ev.clientY - this.pointerDown.y;
    if (Math.hypot(dx, dy) > 6 || performance.now() - this.pointerDown.t > 550) return;
    const hit = this.getPick(ev);
    if (hit) this.cb.onSelect(hit.data);
    else this.cb.onBackgroundClick?.();
  };

  private onPointerMove = (ev: PointerEvent): void => {
    if (ev.buttons) {
      if (this.hoverRaf) {
        cancelAnimationFrame(this.hoverRaf);
        this.hoverRaf = 0;
      }
      this.lastHoverEvt = null;
      this.setHover(null);
      this.cb.onHover(null, 0, 0);
      return;
    }
    this.lastHoverEvt = ev;
    if (this.hoverRaf) return;
    this.hoverRaf = requestAnimationFrame(() => {
      this.hoverRaf = 0;
      const e = this.lastHoverEvt;
      this.lastHoverEvt = null;
      if (!e || this.disposed) return;
      const hit = this.getPick(e);
      this.setHover(hit?.obj ?? null);
      this.renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      this.cb.onHover(hit?.data ?? null, e.clientX, e.clientY);
    });
  };

  private onPointerLeave = (): void => {
    if (this.hoverRaf) {
      cancelAnimationFrame(this.hoverRaf);
      this.hoverRaf = 0;
    }
    this.lastHoverEvt = null;
    this.setHover(null);
    this.cb.onHover(null, 0, 0);
  };

  /* -------------------------------- 尺寸 -------------------------------- */

  private resize = (): void => {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const pr = this.tierPixelRatio();
    const composerPR = this.composerPixelRatio();
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h);
    this.composer.setPixelRatio(composerPR);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.updatePointPixelRatio(composerPR);
    if (!this.fly) {
      const req = this.baseDistance();
      const dir = this.camera.position.clone().sub(this.controls.target);
      if (dir.length() < req) {
        this.camera.position.copy(this.controls.target).add(dir.normalize().multiplyScalar(req));
      }
    }
  };

  /* ------------------------------- 动画循环 ------------------------------- */

  private animate = (): void => {
    if (this.disposed || this.suspended || this.docHidden) return;
    this.raf = requestAnimationFrame(this.animate);
    const rawDt = this.clock.getDelta();
    const dt = Math.min(0.05, rawDt);
    const t = (this.elapsed += dt);

    // V18 自适应降档：实测帧率不够时逐级降低后期分辨率，只降不升，避免来回抖动
    if (!this.qualityForced) {
      if (this.perfWarmup > 0) {
        this.perfWarmup -= rawDt;
      } else {
        this.perfFrames += 1;
        this.perfTime += Math.min(0.25, rawDt);
        if (this.perfFrames >= 48) {
          const avg = this.perfTime / this.perfFrames;
          const fps = avg > 0 ? 1 / avg : 60;
          this.perfFrames = 0;
          this.perfTime = 0;
          if (fps < 55 && this.quality === 'high') {
            this.setQuality('medium');
          } else if (fps < 48 && this.quality === 'medium') {
            this.setQuality('low');
          } else if (fps < 40 && this.quality === 'low' && this.composerScale > 0.62) {
            this.composerScale = 0.6;
            this.resize();
            this.perfWarmup = 2;
          }
        }
      }
    }

    if (this.needleMat) this.needleMat.uniforms.uTime.value = t;
    if (this.lightMat) this.lightMat.uniforms.uTime.value = t;
    if (this.skyStarMat) this.skyStarMat.uniforms.uTime.value = t;
    // V19：三层雪统一时间 / 速度 / 阵风（数据雪花、远景环境雪、近景柔焦雪）
    const gust = this.reducedMotion ? 0 : Math.sin(t * 0.24) * 0.55 + Math.sin(t * 0.11 + 1.3) * 0.35;
    const snowSpeed = (this.reducedMotion ? 0.25 : 1) + this.burst * 2.2;
    for (const m of [this.snowMat, this.ambientSnowMat, this.nearSnowMat]) {
      if (!m) continue;
      m.uniforms.uTime.value = t;
      m.uniforms.uSpeed.value = snowSpeed;
      if (m.uniforms.uGust) m.uniforms.uGust.value = gust;
    }
    if (this.auroraMat) this.auroraMat.uniforms.uTime.value = t;

    const targetMix = this.worksMode ? 1 : 0;
    this.modeMix += (targetMix - this.modeMix) * Math.min(1, dt * 4.5);
    const mix = this.modeMix;

    // V14 生长进度：3.3s 内从 0 → 1，末段带一点缓出
    if (this.growing) {
      const raw = clamp((t - this.growStart) / this.growDuration, 0, 1);
      this.growProgress = sstep(0, 1, raw);
      // 树冠快长成前先缓慢回到标准机位，等星亮起时画面已经稳定
      if (raw >= 0.78 && !this.growSettleStarted) {
        this.growSettleStarted = true;
        this.resetView();
      }
      if (raw >= 1) {
        this.growing = false;
        this.growProgress = 1;
        const cb = this.growthCb;
        this.growthCb = null;
        if (cb) window.setTimeout(cb, 0);
      }
    }
    const gp = this.growProgress;
    this.setGrowthUniforms(gp);
    const ornK = sstep(0.5, 0.94, gp);
    const avatarK = sstep(0.58, 1, gp);
    const extraK = sstep(0.66, 1, gp);

    if (this.needleMat) {
      this.needleMat.uniforms.uDim.value = lerp(1, 0.18, mix);
      this.needleMat.uniforms.uBurst.value = this.burst;
    }
    if (this.lightMat) {
      this.lightMat.uniforms.uDim.value = lerp(1, 0.16, mix);
      this.lightMat.uniforms.uBurst.value = this.burst;
    }
    if (this.skyStarMat) {
      this.skyStarMat.uniforms.uDim.value = lerp(1, 0.35, mix);
      this.skyStarMat.uniforms.uBurst.value = this.burst * 0.6;
    }
    for (const om of this.ornamentMats) {
      om.opacity = lerp(ornK, 0.2, mix);
      om.depthWrite = om.opacity > 0.95;
      om.visible = om.opacity > 0.01;
    }
    for (const a of this.avatarSprites) {
      const sm = a.sprite.material as THREE.SpriteMaterial;
      sm.opacity = lerp(avatarK, 0.26, mix);
      a.sprite.visible = avatarK > 0.015 || mix > 0.5;
    }

    // 树顶星：billboard 面向镜头 + 轻微呼吸；长到顶时才出现
    const starK = sstep(0.8, 1, gp);
    if (this.starMesh) {
      this.starMesh.visible = starK > 0.01;
      this.starMesh.lookAt(this.camera.position);
      this.starMesh.rotateZ(Math.sin(t * 0.45) * 0.07);
      const hoveredStar = this.hovered === this.starMesh || this.hovered === this.starHalo;
      if (!hoveredStar) {
        const s = starK * (1 + 0.05 * Math.sin(t * 2.1) + 0.2 * this.burst);
        this.starMesh.scale.setScalar(s);
      }
    }
    if (this.starMat) this.starMat.opacity = starK;
    if (this.starHalo) {
      this.starHalo.visible = starK > 0.01;
      const hoveredHalo = this.hovered === this.starHalo || this.hovered === this.starMesh;
      if (!hoveredHalo) {
        const hs = 2.35 * starK * (1 + 0.06 * Math.sin(t * 1.8) + 0.24 * this.burst);
        this.starHalo.scale.set(hs, hs, 1);
      }
      (this.starHalo.material as THREE.SpriteMaterial).opacity =
        starK * (0.22 + 0.05 * Math.sin(t * 1.9) + 0.2 * this.burst);
    }
    if (this.starLight) {
      this.starLight.intensity = 11 * starK * (1 + 0.12 * Math.sin(t * 2.6) + 1.6 * this.burst);
    }

    this.topicObjs.forEach((o, i) => {
      const dy = Math.sin(t * 1.5 + i * 1.3) * 0.05;
      const show = extraK > 0.012;
      o.ball.visible = show;
      o.glow.visible = show;
      o.ball.position.y = o.baseY + dy;
      o.glow.position.y = o.baseY + dy;
      const hoveredThis = this.hovered === o.ball || this.hovered === o.glow;
      if (!hoveredThis) {
        const k = extraK * (1 + 0.16 * mix + 0.04 * Math.sin(t * 2.4 + i));
        o.ball.scale.setScalar(Math.max(0.001, k));
        o.glow.scale.setScalar(Math.max(0.001, 1.15 * k));
      }
      (o.ball.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.55 + 0.55 * mix;
      (o.glow.material as THREE.SpriteMaterial).opacity = (0.45 + 0.32 * mix) * extraK;
      if (o.halo) {
        const left = o.freshUntil - t;
        if (left > 0 && show) {
          const fade = left < 2 ? left / 2 : 1;
          o.halo.visible = true;
          o.halo.position.y = o.baseY + dy;
          o.halo.scale.setScalar(1.98 * extraK * (1 + 0.08 * Math.sin(t * 5.2 + i)));
          (o.halo.material as THREE.SpriteMaterial).opacity = extraK * fade * (0.72 + 0.28 * Math.sin(t * 6.5));
        } else if (o.halo.visible) {
          o.halo.visible = false;
        }
      }
    });

    if (this.meOrnament) {
      this.meOrnament.visible = extraK > 0.012;
      this.meOrnament.scale.setScalar(Math.max(0.001, extraK));
      this.meOrnament.position.y = this.meBaseY + Math.sin(t * 1.6) * 0.06;
    }

    for (const b of this.bokeh) {
      const k = t * b.speed + b.phase;
      b.sprite.position.set(
        b.base.x + Math.sin(k * 0.7) * 0.7,
        b.base.y + Math.sin(k) * 0.55,
        b.base.z + Math.cos(k * 0.6) * 0.4
      );
      const bm = b.sprite.material as THREE.SpriteMaterial;
      bm.opacity = b.baseOpacity * (0.75 + 0.25 * Math.sin(k * 1.3)) * (1 - mix * 0.7);
    }

    if (this.giftObjs.length) {
      const vis = 1 - mix * 0.55;
      for (const g of this.giftObjs) {
        g.group.visible = extraK > 0.012;
        g.group.scale.setScalar(Math.max(0.001, extraK));
        g.group.position.y = g.baseY + Math.sin(t * 1.45 + g.phase) * 0.07;
        for (const c of g.group.children) {
          const sp = c as THREE.Sprite;
          if (!sp.isSprite) continue;
          const sm = sp.material as THREE.SpriteMaterial;
          const base = (sm.userData.baseOpacity as number | undefined) ?? sm.opacity;
          sm.userData.baseOpacity = base;
          sm.opacity = base * vis * extraK;
        }
        const hoveredThis = this.hovered === g.star || this.hovered === g.glow;
        if (!hoveredThis) {
          const s = 1.25 * (1 + 0.05 * Math.sin(t * 2.1 + g.phase));
          g.star.scale.set(s, s, 1);
          g.star.material.rotation = Math.sin(t * 0.8 + g.phase) * 0.1;
        }
      }
    }

    // V19：树下礼盒 —— 悬停高亮、待拆提示、拆开动画（盒盖弹落 / 盒口暖光）
    for (const b of this.giftBoxes) {
      const hoveredBox = this.hovered?.userData.boxId === b.id;
      b.hoverT += ((hoveredBox ? 1 : 0) - b.hoverT) * Math.min(1, dt * 10);
      if (!b.open) {
        b.group.position.y = 0.04 * b.hoverT;
        b.group.scale.setScalar(1 + 0.035 * b.hoverT);
        const idle = 0.5 + 0.5 * Math.sin(t * 1.5 + b.phase);
        b.bowMat.emissiveIntensity = 0.05 + 0.28 * idle * idle * idle + 0.45 * b.hoverT;
        const gm = b.glow.material as THREE.SpriteMaterial;
        gm.opacity = 0.55 * b.hoverT;
        const gs0 = 2.2 + 0.2 * Math.sin(t * 3 + b.phase);
        b.glow.scale.set(gs0, gs0, 1);
        b.glowPlane.material.opacity = 0;
      } else {
        b.group.position.y = 0.03 * b.hoverT;
        b.group.scale.setScalar(1 + 0.02 * b.hoverT);
        b.bowMat.emissiveIntensity = 0.06;
        const tau = t - b.openedAt;
        const land = sstep(0.35, 1.15, tau);
        const pop = Math.sin(Math.min(1, tau / 0.55) * Math.PI) * 0.9;
        b.lid.position.y = b.h + pop - (b.h - 0.06) * land;
        b.lid.position.z = b.d * 0.62 * land;
        b.lid.rotation.x = -1.2 * land;
        b.lid.rotation.z = 0.22 * land;
        if (tau > 1.15) {
          const bt = clamp((tau - 1.15) / 0.3, 0, 1);
          if (bt < 1) b.lid.position.y = 0.06 + Math.sin(bt * Math.PI) * 0.05 * (1 - bt);
        }
        const gk = sstep(0, 0.35, tau);
        b.glowPlane.material.opacity = gk * (0.65 + 0.12 * Math.sin(t * 1.8 + b.phase));
        const pulse = Math.max(0, 1 - Math.max(0, t - b.againAt) / 0.5);
        const gm = b.glow.material as THREE.SpriteMaterial;
        gm.opacity = 0.38 + 0.08 * Math.sin(t * 1.6 + b.phase) + 0.25 * b.hoverT + 0.35 * pulse;
        const gs = 2.4 + 0.2 * Math.sin(t * 1.6 + b.phase) + 0.6 * pulse;
        b.glow.scale.set(gs, gs, 1);
      }
    }

    // V19：彩带粒子与暖金光柱
    this.updateConfetti(dt);
    if (this.beamMesh && this.beamMat) {
      if (this.beamStart >= 0) {
        const bt = t - this.beamStart;
        if (bt >= 1.8) {
          this.beamStart = -1;
          this.beamMesh.visible = false;
          this.beamMat.opacity = 0;
        } else {
          const k = bt / 1.8;
          this.beamMesh.visible = true;
          this.beamMat.opacity = Math.sin(Math.PI * k) * 0.85;
          const sy = 0.4 + 0.9 * sstep(0, 0.45, k);
          this.beamMesh.scale.set(1 + 0.25 * k, sy, 1 + 0.25 * k);
        }
      }
    }

    if (this.burst > 0) this.burst = Math.max(0, this.burst - dt * 0.33);

    if (this.fly) {
      const k = Math.min(1, dt * 3.8);
      this.camera.position.lerp(this.fly.camPos, k);
      this.controls.target.lerp(this.fly.target, k);
      this.fly.time += dt;
      if (this.fly.time > 1.6 || this.camera.position.distanceTo(this.fly.camPos) < 0.1) {
        this.fly = null;
        this.controls.autoRotate = !this.reducedMotion && !this.worksMode && !this.storyActive;
      }
    }

    this.controls.update();
    this.composer.render();
  };

  /* -------------------------------- 销毁 -------------------------------- */

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    if (this.hoverRaf) cancelAnimationFrame(this.hoverRaf);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.resizeObs.disconnect();
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerleave', this.onPointerLeave);
    this.controls.dispose();
    for (const g of [
      this.baseGroup,
      this.treeGroup,
      this.weatherGroup,
      this.topicsGroup,
      this.meGroup,
      this.giftGroup,
    ]) {
      disposeObject(g, false);
      this.scene.remove(g);
    }
    this.bokeh = [];
    for (const o of this.giftObjs) {
      (o.star.material as THREE.SpriteMaterial).map?.dispose();
    }
    this.giftObjs = [];
    // V19：近景相机雪 / 礼盒特效清理
    if (this.nearSnowGroup.parent) this.nearSnowGroup.parent.remove(this.nearSnowGroup);
    disposeObject(this.nearSnowGroup, false);
    if (this.camera.parent) this.camera.parent.remove(this.camera);
    this.nearSnowMat = null;
    this.ambientSnowMat = null;
    this.confetti = null;
    this.beamMesh = null;
    this.beamMat = null;
    this.beamTex?.dispose();
    this.beamTex = null;
    this.giftBoxes = [];
    this.glowTex.dispose();
    this.ringTex.dispose();
    this.bloomPass?.dispose?.();
    this.composer.dispose();
    this.envRT?.dispose();
    this.scene.environment = null;
    this.renderer.dispose();
    if (dom.parentElement === this.container) this.container.removeChild(dom);
  }
}