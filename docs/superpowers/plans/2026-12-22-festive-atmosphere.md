# V19 常驻飘雪 + 树下礼盒可拆 · 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为 TraeXmasTree 增加常驻的三层 3D 飘雪氛围，并把树下 6 个 3D 礼盒做成可悬停、可点击拆开的纯氛围交互（开盖 / 彩带 / 光柱 / 祝福气泡 / 6-6 彩蛋）。

**Architecture:** 雪与礼盒动画全部在 `TreeScene`（Three.js，shader 驱动 + 少量 CPU 粒子）内完成，复用现有 `burst` / `QUALITY_PRESETS` / 暂停机制；`PickData` 新增 `giftbox` 变体，`App.tsx` 拦截点击并渲染 DOM 祝福气泡；祝福语池与音效分别放 `src/lib/giftbox.ts` 与 `src/lib/audio.ts`。

**Tech Stack:** React 19 + TypeScript + Three.js 0.180 + Vite 7；验证用 `npm run check` 与 puppeteer-core（Edge headless）脚本。

**Spec:** `docs/superpowers/specs/2026-12-22-festive-atmosphere-design.md`

---

### Task 1: 类型、祝福语池与开盒音效

**Files:**
- Modify: `src/types.ts:112-117`
- Create: `src/lib/giftbox.ts`
- Modify: `src/lib/audio.ts`（`playTwinkle` 之后追加 `playGiftOpen`）

- [ ] **Step 1: `PickData` 增加礼盒变体**

`src/types.ts`：
```ts
export type PickData =
  | { kind: 'avatar'; user: CommunityUser }
  | { kind: 'topic'; topic: TaggedTopic }
  | { kind: 'me' }
  | { kind: 'gift'; id: string }
  | { kind: 'star' }
  | { kind: 'giftbox'; id: number };
```

- [ ] **Step 2: 新增 `src/lib/giftbox.ts`**

```ts
export const GIFT_BOX_COUNT = 6;

export type GiftBoxTone = 'gold' | 'red' | 'green' | 'blue';

/** 6 个树下礼盒的主色调（与 TreeScene 盒体配色顺序一致） */
export const GIFT_BOX_TONES: GiftBoxTone[] = ['red', 'green', 'gold', 'blue', 'red', 'blue'];

/** 拆开礼盒时的随机圣诞祝福（≤ 26 字，不承诺奖品或数据） */
export const GIFT_BLESSINGS: string[] = [
  '圣诞快乐，愿你的 2027 也亮着灯。',
  '雪落在树下，愿望落在心里，都会发芽。',
  '愿你写下的每一行代码，最后都长成礼物。',
  '今夜没有 bug，只有雪和好消息。',
  '你点亮的每一束光，都在替未来照路。',
  '愿你在社区的每一次相遇，都算数。',
  '把 2026 的辛苦折好，装进 2027 的口袋。',
  '树下的礼盒会空，许下的心愿不会。',
  '愿你的灵感像雪一样，安静地落满整夜。',
  '代码会跑通，愿望会兑现，人会再见。',
  '敬这一年的认真，也敬下一年的好奇。',
  '愿你的每次「再试一次」，都换来「终于成了」。',
  '圣诞树下没有陌生人，只有还没打招呼的伙伴。',
  '今夜雪很轻，愿你的烦恼也一样。',
  '2027 的第一束光，会从你按下回车的地方亮起。',
  '愿有人陪你看雪，也有人等你回信。',
];

export const GIFT_ALL_BLESSING = '六个礼盒都拆开啦——愿 2027 的每一份期待，都如约而至。';

export function pickGiftBlessing(prev?: string): string {
  const pool = prev ? GIFT_BLESSINGS.filter((s) => s !== prev) : GIFT_BLESSINGS;
  return pool[Math.floor(Math.random() * pool.length)] ?? GIFT_BLESSINGS[0];
}
```

- [ ] **Step 3: `src/lib/audio.ts` 追加 `playGiftOpen()`**

```ts
/** 拆开礼盒：短促清亮的上升琶音 */
export function playGiftOpen(): void {
  try {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + 0.02;
    const notes = [587.33, 783.99, 987.77, 1318.51];
    notes.forEach((freq, i) => bellNote(ac, ac.destination, freq, now + i * 0.06, 0.075, 0.75));
  } catch {
    /* 静默失败 */
  }
}
```

- [ ] **Step 4: 类型检查**

Run: `npx tsc --noEmit`
Expected: 通过（`PickData` 新变体不破坏既有分支；`OrnamentCard` 按 kind 条件渲染，无穷举报错）。

- [ ] **Step 5: Commit**

```bash
git add src/types.ts src/lib/giftbox.ts src/lib/audio.ts
git commit -m "feat: V19 基础类型、礼盒祝福语池与开盒音效"
```

---

### Task 2: TreeScene 三层常驻飘雪

**Files:**
- Modify: `src/scene/TreeScene.ts`（`QUALITY_PRESETS`、shader 常量、字段、构造函数、`buildWeather`、`updatePointPixelRatio`、`setQuality`、`clearWeather`、`animate`、`capture`、`dispose`）

- [ ] **Step 1: `QUALITY_PRESETS` 增加 `snowDensity`**

```ts
const QUALITY_PRESETS: Record<
  SceneQuality,
  { prCap: number; coarsePrCap: number; samples: number; composerRatio: number; snowDensity: number }
> = {
  high: { prCap: 2, coarsePrCap: 1.5, samples: 4, composerRatio: 1, snowDensity: 1 },
  medium: { prCap: 1.25, coarsePrCap: 1.15, samples: 0, composerRatio: 0.9, snowDensity: 0.6 },
  low: { prCap: 1, coarsePrCap: 1, samples: 0, composerRatio: 0.72, snowDensity: 0.35 },
};
```

- [ ] **Step 2: 升级 `SNOW_VERT` 并新增 `AMBIENT_SNOW_VERT/FRAG`、`NEAR_SNOW_VERT/FRAG`**

`SNOW_VERT`：加 `uGust`、尺寸/亮度基线提高、近景改柔焦减淡：
```glsl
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
}
```
`AMBIENT_SNOW_VERT`（远景环境雪，`uDensity` 裁剪）：
```glsl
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
}
```
`AMBIENT_SNOW_FRAG`：
```glsl
varying float vA;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = smoothstep(0.5, 0.05, d);
  if (a <= 0.001) discard;
  gl_FragColor = vec4(0.82, 0.90, 1.0, a * vA);
}
```
`NEAR_SNOW_VERT`（相机空间柔焦大雪片；`position.x/y` 为 NDC 比例，`position.z = -dist`）：
```glsl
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
}
```
`NEAR_SNOW_FRAG`：
```glsl
varying float vA;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = pow(smoothstep(0.5, 0.0, d), 1.5);
  if (a <= 0.001) discard;
  gl_FragColor = vec4(0.86, 0.92, 1.0, a * vA);
}
```

- [ ] **Step 3: 字段声明**

在 `snowMat` 字段附近追加：
```ts
private ambientSnowMat: THREE.ShaderMaterial | null = null;
private nearSnowMat: THREE.ShaderMaterial | null = null;
private nearSnowGroup = new THREE.Group();
```

- [ ] **Step 4: 构造函数挂载相机雪**

`this.buildBokeh();` 之后追加：
```ts
// V19：近景柔焦雪（挂在相机上，随镜头移动）—— 相机需加入场景，子层才会被渲染
this.scene.add(this.camera);
this.buildNearSnow();
```

- [ ] **Step 5: `buildWeather` 升级数据雪并追加环境雪**

- 数据雪 loop 内 `size[i] = 0.105 + rng() * 0.16;`，uniforms 增加 `uGust: { value: 0 }`。
- 在 `buildWeather` 末尾追加环境雪块（`n = 1400`，`mulberry32(1919)`，位置 `x ∈ [-18,18]`、`y ∈ [0,19]`、`z = (rng()-0.5)*22 - 1`，`size = 0.055 + rng()*0.075`，uniforms `uTime/uPR/uSpeed/uHeight/uGust/uDensity = QUALITY_PRESETS[this.quality].snowDensity`，`this.ambientSnowMat = mat`，`this.weatherGroup.add(pts)`）。

- [ ] **Step 6: 新增 `buildNearSnow()` 与 `applySnowDensity()`**

```ts
/** V19：近景柔焦雪 —— 固定在相机前的一组大而虚的雪片 */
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
```

- [ ] **Step 7: 联动与清理**

- `updatePointPixelRatio` 数组改为 `[this.needleMat, this.lightMat, this.skyStarMat, this.snowMat, this.ambientSnowMat, this.nearSnowMat]`。
- `setQuality(tier)` 末尾追加 `this.applySnowDensity();`。
- `clearWeather()` 追加 `this.ambientSnowMat = null;`。
- `animate()` 中用统一循环替换原 `snowMat` 的 uTime/uSpeed 两行：
```ts
const gust = this.reducedMotion ? 0 : Math.sin(t * 0.24) * 0.55 + Math.sin(t * 0.11 + 1.3) * 0.35;
const snowSpeed = (this.reducedMotion ? 0.25 : 1) + this.burst * 2.2;
for (const m of [this.snowMat, this.ambientSnowMat, this.nearSnowMat]) {
  if (!m) continue;
  m.uniforms.uTime.value = t;
  m.uniforms.uSpeed.value = snowSpeed;
  if (m.uniforms.uGust) m.uniforms.uGust.value = gust;
}
```
- `capture()`：`mats` 加入 `this.ambientSnowMat, this.nearSnowMat`；try 内 `const prevNear = this.nearSnowGroup.visible; this.nearSnowGroup.visible = false;`，finally 内在第二次 `composer.render()` 之前恢复 `this.nearSnowGroup.visible = prevNear;`。
- `dispose()`：追加
```ts
if (this.nearSnowGroup.parent) this.nearSnowGroup.parent.remove(this.nearSnowGroup);
disposeObject(this.nearSnowGroup, false);
this.nearSnowMat = null;
this.ambientSnowMat = null;
```

- [ ] **Step 8: 类型检查**

Run: `npx tsc --noEmit` → 通过。

- [ ] **Step 9: Commit**

```bash
git add src/scene/TreeScene.ts
git commit -m "feat: V19 三层常驻飘雪（数据雪升级 + 环境雪 + 相机柔焦雪）"
```

---

### Task 3: 礼盒重构、拾取热区、悬停与待拆提示

**Files:**
- Modify: `src/scene/TreeScene.ts`（`GiftBoxState`、字段、`buildBase` 礼盒段、`makeGiftBox`、`animate` 礼盒悬停段）

- [ ] **Step 1: 新增 `GiftBoxState` 接口（文件顶部接口区）**

```ts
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
```

- [ ] **Step 2: 字段**

```ts
private giftBoxes: GiftBoxState[] = [];
```

- [ ] **Step 3: `makeGiftBox` 重构**（拆 `body` / `lid`、加 `glowPlane` / `glow` / `hit`，见 spec 3.2.B 的完整实现：`hit` 用 `colorWrite:false` 材质、`userData.pick = { kind: 'giftbox', id } satisfies PickData`、`userData.boxId = id`，`lid.position.y = h`，蝴蝶结局部 `y = h*0.16 + w*0.09`）

- [ ] **Step 4: `buildBase` 礼盒段改造**

新位置数组与注册：
```ts
const boxes: Array<[number, number, number, number, number, number, number, number]> = [
  [-3.45, 2.05, 1.12, 0.7, 0.92, 0x7e1e2b, 0xe7c078, 0.35],
  [3.35, 2.1, 0.95, 0.58, 0.82, 0x12402f, 0xe7c078, -0.3],
  [2.35, 2.62, 0.72, 0.45, 0.62, 0x9a7433, 0x7e1e2b, 0.15],
  [-2.2, 2.68, 0.64, 0.4, 0.58, 0x1a2a4d, 0xe7c078, -0.2],
  [0.5, 2.95, 0.56, 0.34, 0.5, 0x6b1f3a, 0xe7c078, 0.5],
  [-4.2, 2.72, 0.52, 0.32, 0.46, 0x1c3b46, 0xe7c078, 0.6],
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
```

- [ ] **Step 5: `animate()` 礼盒悬停与待拆提示**（在 `if (this.burst > 0)` 之前）

```ts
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
    const gs = 2.2 + 0.2 * Math.sin(t * 3 + b.phase);
    b.glow.scale.set(gs, gs, 1);
    b.glowPlane.material.opacity = 0;
  }
  // 已拆开状态在 Task 4 补齐
}
```

- [ ] **Step 6: 类型检查 + Commit**

Run: `npx tsc --noEmit` → 通过。
```bash
git add src/scene/TreeScene.ts
git commit -m "feat: V19 树下礼盒拆分盒盖/热区，支持悬停高亮与待拆提示"
```

---

### Task 4: 拆盒动画（盒盖 / 光柱 / 彩带 / 盒口暖光 / 6-6 / 投影）

**Files:**
- Modify: `src/scene/TreeScene.ts`（`CONFETTI_VERT/FRAG`、`makeBeamTexture`、字段、`buildGiftEffects`、`openGiftBox`、`projectGiftBox`、`spawnConfetti`、`updateConfetti`、`animate`、`updatePointPixelRatio`、`dispose`）

- [ ] **Step 1: 新增 shader 常量与 `makeBeamTexture()`**

```glsl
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
```

```ts
/** V19：礼盒光柱贴图（底亮顶透的垂直渐变；CylinderGeometry 底部 uv.y=0） */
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
```

- [ ] **Step 2: 字段 + `buildGiftEffects()`**

字段：
```ts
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
  parts: Array<{ alive: boolean; x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; seed: number }>;
  cursor: number;
} | null = null;
```
`buildGiftEffects()`（构造时 `buildBase()` 之后调用）：
- beam：`CylinderGeometry(0.26, 0.46, 2.6, 18, 1, true)` + `translate(0, 1.3, 0)`，`MeshBasicMaterial({ map: beamTex, color: 0xffe0a8, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide })`，`visible = false`，加入 `baseGroup`。
- confetti：容量 320 的 `Points`（属性 `position/aColor/aAlpha/aSize`，`ShaderMaterial(CONFETTI_VERT, CONFETTI_FRAG, { uPR })`），初始 `visible = false`，`y = -50`，加入 `baseGroup`；`parts` 长度 320。

- [ ] **Step 3: `openGiftBox` / `projectGiftBox` / `spawnConfetti` / `updateConfetti`**

```ts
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
```
`spawnConfetti(box, count)` 与 `updateConfetti(dt)` 按 spec 3.2.D（重力 `-4.2`、阻力 `Math.max(0, 1 - dt * 1.1)`、`age * 8` 摆动、寿命 1.4–2.1s、0.72 后淡出、`y < 0.04` 落在雪面；色板 `[0xe7c078, 0xfff3d6, 0xb3303f, 0x2f7d57, box.ribbon]`；尺寸 0.22–0.38）。

- [ ] **Step 4: `animate()` 补齐已拆开分支 + 光柱 + 彩带**

在礼盒循环内补 else 分支：
```ts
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
```
循环后调用 `this.updateConfetti(dt);` 并驱动光柱（`beamStart >= 0` 时 `opacity = sin(π * k) * 0.85`、`scale.y = 0.4 + 0.9 * sstep(0, 0.45, k)`，1.8s 后隐藏）。

- [ ] **Step 5: 清理与像素比**

- `updatePointPixelRatio` 数组追加 `this.confetti?.mat ?? null`（过滤空值）。
- `dispose()` 追加：`this.confetti = null; this.beamMesh = null; this.beamMat = null; this.beamTex?.dispose(); this.beamTex = null; this.giftBoxes = [];`（几何 / 材质随 `baseGroup` 遍历释放）。

- [ ] **Step 6: 类型检查 + Commit**

Run: `npx tsc --noEmit` → 通过。
```bash
git add src/scene/TreeScene.ts
git commit -m "feat: V19 礼盒拆开动画（盒盖弹落 / 彩带 / 暖金光柱 / 盒口暖光 / 6-6 彩蛋）"
```

---

### Task 5: App 接入、祝福气泡组件与样式

**Files:**
- Create: `src/components/GiftBlessing.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`（末尾追加 V19 区块）

- [ ] **Step 1: 新增 `GiftBlessing.tsx`**（按 spec 3.3：`anchor` clamp、Dock 安全区、tone 颜色、`is-final`、`role="status"`、`pointer-events: none`）

- [ ] **Step 2: `App.tsx` 接入**

- import `GiftBlessing`、`GIFT_ALL_BLESSING / GIFT_BOX_COUNT / GIFT_BOX_TONES / pickGiftBlessing / GiftBoxTone`、`playGiftOpen`。
- 状态：`openedBoxes: Set<number>`、`blessing: { id, text, anchor, tone, final } | null`；refs：`blessingTimer`、`lastBlessingRef`；卸载清理 effect。
- `handleSelect` 拦截 `giftbox`（见 spec 3.3 逻辑：`openGiftBox` → `setSelected(null)` → 更新 `openedBoxes` → 首次全开才用 `GIFT_ALL_BLESSING` + `playChime()`，否则 `pickGiftBlessing(last)` + `playGiftOpen()` → `projectGiftBox` 取锚点 → `setBlessing` → 4.6s 定时器）。
- `hoverLabel` 增加 `giftbox` 分支（依赖 `openedBoxes`）。
- `.canvas-hint` 文案更新。
- 在 Toast 之前渲染 `<GiftBlessing key={blessing.id} ... />`。

- [ ] **Step 3: `styles.css` 末尾追加 V19 区块**（`.gift-blessing`、`::after` 小三角、`.is-final`、`-icon`、`-text`、`@keyframes giftBlessingIn`、`giftBlessingFade`、reduced-motion 降级；使用 `--gb-accent` 变量；不用 `backdrop-filter`）

- [ ] **Step 4: 类型检查 + 构建**

Run: `npm run check`
Expected: `tsc --noEmit` 无错；`vite build` 成功。

- [ ] **Step 5: Commit**

```bash
git add src/components/GiftBlessing.tsx src/App.tsx src/styles.css
git commit -m "feat: V19 礼盒点击接入、祝福气泡组件与样式"
```

---

### Task 6: 构建验收、截图、回归与 README

**Files:**
- Modify: `README.md`（顶部追加 V19 段）
- Create: `screenshots/157-v19-*.png` 起递增命名

- [ ] **Step 1: 启动预览服务并截图**

Run: `npm run build` → `PORT=5188 node server.mjs`（后台）→ 用 puppeteer-core（Edge headless，`--enable-unsafe-swiftshader`）访问 `http://127.0.0.1:5188/`（清 localStorage、走完启动页/问卷或跳过），截：
- 桌面 1440×900 默认机位（`?quality=high` 与自动档）：雪景三层、6 个礼盒全可见不被 Dock 遮挡；
- 手机 390×844：雪景、礼盒可见、无横向溢出；
- 悬停礼盒 tooltip、点击后 0.5s / 1.2s / 3s（祝福气泡出现、盒盖翻落、光柱、盒口暖光）；
- 再点已拆开礼盒（新祝福）；6/6 彩蛋（整树闪亮 + 专属祝福）；
- reduced-motion 模拟（`page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])`）。

- [ ] **Step 2: 回归**

Run: `BASE_URL=http://127.0.0.1:5188/ node scripts/checkV14Flow.mjs`、`BASE_URL=http://127.0.0.1:5188/ node scripts/shootV15.mjs`
Expected: 两脚本 `ERRORS []`，关键断言与 V18 基线一致。

- [ ] **Step 3: README 追加 V19 记录 + 截图编号归档**

- [ ] **Step 4: Commit**

```bash
git add README.md screenshots docs/superpowers/plans
git commit -m "docs: V19 常驻飘雪与树下礼盒可拆验收记录与截图"
```
