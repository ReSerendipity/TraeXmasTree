# V19 · 常驻飘雪 + 树下礼盒可拆 — 设计 Spec

- 日期：2026-12-22
- 状态：设计已确认（待实现）
- 范围：`traeXmasTree`（TRAE 社区圣诞树）前端 3D 场景与少量 UI / 音频
- 接续：V18（自适应画质 / 弹层暂停渲染 / 圣诞倒计时）

## 1. 背景与现状

用户希望为项目增加氛围感：**飘雪氛围常驻**，**拆礼盒作为独立功能**，入口为**直接点击树下的 3D 礼盒**，拆开后得到**纯氛围惊喜**（盒盖弹开 + 彩带 + 暖金光柱 + 一句随机祝福气泡，不引入收集 / 存档等复杂系统）。

基线代码里的相关现状：

- **雪**：`TreeScene.buildWeather(sc)` 创建数据雪花 `Points`（`sc.flakes = clamp(round(posts / 250), 800, 9000)`，当前约 3,300 片），属于 `weatherGroup`。`SNOW_VERT / SNOW_FRAG`：`p.y` 循环下落、x/z 正弦摆动；`vA = (0.34 + 0.28·sin) * smoothstep(3.5, 9.0, -mv.z)`（靠近镜头淡出到 0）；`uSpeed = (reducedMotion ? 0.25 : 1) + burst * 2.2`；`uTime` 在 `animate()` 更新；`clearWeather()` 清空并从 `snowMat` 置空；`updatePointPixelRatio()` 更新各点材质 `uPR`。
- **树下雨礼盒**：`buildBase()` 按数组摆放 6 个 `makeGiftBox(w, h, d, color, ribbon)`（盒体 + 十字丝带 + 盒盖 + 双环蝴蝶结），挂在 `baseGroup` 下，**当前不可拾取**；不参与 V14 生长 `uGrow`，开场即在雪地上。
- **拾取**：`pickables: THREE.Object3D[]` + `getPick(ev)`（非递归 `intersectObjects(pickables, false)`，读 `userData.pick`）；`onPointerUp` 命中调 `cb.onSelect(data)`，否则 `onBackgroundClick`；`onPointerMove` 命中调 `setHover(obj)`（放大 `userData.baseScale`）并 `cb.onHover(data, x, y)`、光标改 pointer。
- **App**：`handleSelect(d)` 直接 `setSelected(d)`；`hoverLabel` 由 `hover.data.kind` 派生；底部提示 `.canvas-hint`；已有 `showToast`。
- **音频**：`src/lib/audio.ts` 全 Web Audio 实时合成（`bellNote` / `playChime` / `playTwinkle`）。
- **画质**：`QUALITY_PRESETS` 三档（high / medium / low）；`setQuality(tier)` 运行时降档（只降不升）；`detectQuality()` 按 GPU 预判。

## 2. 目标与非目标

### 目标
1. **常驻飘雪**：在现有 3D 雪景上升级为三层景深 + 风，让「一直在下雪」在默认机位下就清晰可感，不依赖按钮或数据状态。
2. **树下礼盒可拆**：6 个树下 3D 礼盒可悬停、可点击，拆开得到纯氛围惊喜（开盖、彩带、暖金光柱、盒口暖光、祝福气泡），6/6 触发小彩蛋。
3. 不改社区数据口径、年报、既有玩法与存储；尊重 V18 三档画质、弹层暂停、`prefers-reduced-motion`。

### 非目标
- 不做礼盒状态持久化（每次进入页面复位），不做收集 / 图鉴 / 分享卡。
- 不新增居中大弹窗卡片，不影响既有点击挂饰逻辑。
- 不新增第三方依赖，不引入音效 / 图片资源文件（贴图仍在运行时用 Canvas 生成）。

## 3. 详细设计

### 3.1 常驻飘雪（TreeScene）

#### A. 中景 · 数据雪花（现有 `SNOW_VERT / SNOW_FRAG` 升级）
- 数量与数据映射不变（帖子与回复 → 雪花，`sc.flakes`）。
- 尺寸：`aSize` 由 `0.075 + rng() * 0.115` 提高到 `0.105 + rng() * 0.16`。
- 亮度与近景：`vA = (0.46 + 0.26·sin(...)) * mix(0.55, 1.0, smoothstep(1.2, 7.0, -mv.z))`——靠近镜头改为柔焦减淡，不再直接消失。
- 横风：`p.x += sin(uTime * 0.45 + aSeed * 37.0) * 1.0 + uGust * sin(uTime * 0.22 + aSeed * 13.0) * 1.25;`（`p.z` 摆动保留）。
- 新增 uniform `uGust`（float，约 [-1, 1]）。

#### B. 远景 · 环境雪（新增，独立于数据）
- 在 `buildWeather()` 末尾追加一份 `Points`（放 `weatherGroup`，随刷新重建、随 `clearWeather()` 释放）。
- 固定 `n = 1400` 粒子，运行时用 `uDensity` 裁剪而不重建：`x ∈ [-18, 18]`、`y ∈ [0, 19]`、`z ∈ [-12, 10]`；属性 `aSeed`、`aSize`（0.055–0.13）。
- Shader `AMBIENT_SNOW_VERT / FRAG`：与数据雪花同构的循环下落（速度 `0.4 + aSeed * 0.85`，乘 `uSpeed`）、横风摆动；密度裁剪：`aSeed > uDensity` 的粒子点径置 0 并移出裁剪空间；`vA = (0.24 + 0.20 * sin(...))`；色 `vec3(0.82, 0.90, 1.0)`。
- 材质记录为 `ambientSnowMat`。

#### C. 近景 · 相机柔焦雪（新增）
- 构造时创建 `nearSnowGroup` 挂到 `this.camera` 下，并 `this.scene.add(this.camera)`（相机未进场景时子物体不渲染）。
- 固定 `n = 36`（`uDensity` 裁剪：high 1 / medium 0.55 / low 0.3 → 约 36 / 20 / 11–13 片）。
- 相机局部坐标：`x ∈ [-7, 7]`、`y ∈ [-4.2, 4.2]`、`z ∈ [-2.4, -8.5]`；属性 `aSeed`、`aSize`（0.38–0.78）。
- Shader：`p.y = mod(p.y - uTime * (0.22 + aSeed * 0.32) * uSpeed + 4.2, 8.4) - 4.2;`，`p.x += sin(uTime * 0.19 + aSeed * 31.0) * 0.55;`；`gl_PointSize = aSize * uPR * (150.0 / max(1.0, -mv.z))`（约 8–48 px）；`vA` 低透明度（约 0.12–0.28），Fragment 用 `pow(smoothstep(0.5, 0.0, d), 1.5)` 的柔边大光斑，色 `vec3(0.86, 0.92, 1.0)`，NormalBlending、`depthWrite: false`。
- 材质记录为 `nearSnowMat`。

#### D. 风、联动与降级
- `animate()` 中：
  - `gust = reducedMotion ? 0 : sin(t * 0.24) * 0.55 + sin(t * 0.11 + 1.3) * 0.35`（约 26s + 57s 叠加周期），写入三份雪材质的 `uGust`。
  - `uSpeed = (reducedMotion ? 0.25 : 1) + burst * 2.2` 推广到三份雪材质（点亮全树 / 拆礼盒复用 `burst`）。
  - `uDensity` 取自 `QUALITY_PRESETS[quality].snowDensity`（high 1 / medium 0.6 / low 0.35），在构造、`setQuality()`、`buildWeather()` 时同步写入 `ambientSnowMat` 与 `nearSnowMat`。
- `QUALITY_PRESETS` 增加字段 `snowDensity`。
- `updatePointPixelRatio(pr)` 的数组加入 `ambientSnowMat`、`nearSnowMat`。
- `dispose()`：从 camera 移除并释放 `nearSnowGroup`；两个材质引用置空；`clearWeather()` 置空 `ambientSnowMat`。
- `capture()`：保持现状（若近景雪影响导出画面，可在 capture 期间临时隐藏 `nearSnowGroup`）。

### 3.2 树下礼盒可拆（TreeScene）

#### A. 数据模型
```ts
interface GiftBoxState {
  id: number;            // 0..5，与 boxes 数组顺序一致
  group: THREE.Group;    // 根节点（位置 / 旋转保持现状，位置按 3.2.B 微调）
  body: THREE.Group;     // 盒体 + 十字丝带
  lid: THREE.Group;      // 盒盖 + 双环蝴蝶结（拆开时动画）
  hit: THREE.Mesh;       // 透明拾取热区
  glow: THREE.Sprite;    // 盒口暖光（hover / 拆开后）
  w: number; h: number; d: number;
  open: boolean;
  openedAt: number;      // 首次拆开时刻（elapsed），-1 未开
  againAt: number;       // 最近一次点已拆开礼盒的时刻（轻量反馈）
  hoverT: number;        // 0..1 hover 高亮平滑值
  phase: number;         // 呼吸相位
}
```
`private giftBoxes: GiftBoxState[] = []`。

#### B. `makeGiftBox` 重构与位置微调
- `makeGiftBox` 返回 `{ group, body, lid, hit, w, h, d }`，材质照旧且每盒独立实例：
  - `body`：盒体 `BoxGeometry(w, h, d)` + 两条丝带（现状不变）；顶面加 `glowPlane`（`PlaneGeometry(w * 0.9, d * 0.9)`，平放在 `y = h + 0.004`，`MeshBasicMaterial({ map: glowTex, color: 0xffd28a, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 })`），拆开后显形为盒口发光。
  - `lid`：原盒盖 `BoxGeometry(w * 1.08, h * 0.16, d * 1.08)` + 双环蝴蝶结（`TorusGeometry`）；`lid.position.y = h`；组内局部坐标沿用原布局（盖 y=0、蝴蝶结 y = `h * 0.16 + w * 0.09`）。
  - `glow`：`Sprite`（`glowTex`，暖金 `0xffd9a0`，additive），位置 `y = h + 0.12`，初始 `opacity = 0`。
  - `hit`：`BoxGeometry(w * 1.32, h * 1.5 + 0.28, d * 1.32)` + `MeshBasicMaterial({ colorWrite: false, depthWrite: false })`，位置 `y = (h * 1.5 + 0.28) / 2`；`hit.userData.pick = { kind: 'giftbox', id }`、`hit.userData.boxId = id`、`renderOrder = -1`；`group.add(hit)` 并把 `hit` 推入 `pickables`（不设 `scope`，不会被既有过滤逻辑清掉）。
    - 说明：`Mesh.raycast` 只依赖几何与相机矩阵，`colorWrite: false` 保证零像素输出又可命中。
- `boxes` 位置与默认机位（实现中按用户确认的方案调整）：**纯挪礼盒无法同时避开桌面底部 Dock（x 433–1008、y ≥ 821）与手机右侧工具栏（x ≥ 338）**，因此桌面端默认机位略拉远——`VIEW_TARGET_Y 4.55 → 4.3`、`VIEW_CAM_Y 6.08 → 6.8`、`baseDistance()` 下限 `14.2 → 17.5`（桌面 15.56 → 18.5，手机 25.38 不变），整树缩小约 20%，天空与飘雪留白更多；6 个礼盒改沿树前弧线排布：
  - `#0 [-2.75, 2.25]`（酒红 1.12）
  - `#1 [2.25, 2.15]`（深林绿 0.95）
  - `#2 [1.5, 2.55]`（古金 0.72）
  - `#3 [-1.72, 2.62]`（午夜蓝 0.64）
  - `#4 [-0.42, 2.7]`（酒红 0.56）
  - `#5 [0.52, 2.82]`（青绿 0.52）
  - 目标达成：桌面 1440×900 默认机位 6 个礼盒全部可见、互不重叠、位于 Dock 上方；手机 390×844 全部可见且在右侧工具栏左侧、底部按钮上方。

#### C. 悬停与待拆提示
- `setHover(obj)`：对带 `userData.boxId` 的对象不做 baseScale 缩放（hit 本身无 baseScale，保险判断）。
- `animate()` 中逐盒更新：
  - `hoveredBox = this.hovered?.userData.boxId === b.id`；`b.hoverT` 以 `min(1, dt * 10)` 向目标（0/1）平滑。
  - 未拆开：`group.position.y = 0.04 * hoverT`、`group.scale = 1 + 0.035 * hoverT`；`glow.opacity = 0.55 * hoverT`、`glow.scale = 2.2 + 0.2 * sin(t * 3 + phase)`。
  - 待拆提示：未拆开时蝴蝶结材质 `emissiveIntensity = 0.05 + 0.28 * (0.5 + 0.5 * sin(t * 1.5 + phase))^3`（很轻的暖光呼吸）。
  - 已拆开：`glow.opacity = 0.38 + 0.08 * sin(t * 1.6 + phase) + 0.25 * hoverT`；`glowPlane.opacity = 0.65 + 0.12 * sin(t * 1.8 + phase)`。

#### D. 拆开接口与动画
```ts
/** 返回 'opened'（首次拆开）/ 'again'（已拆开再点）/ null（无效 id） */
openGiftBox(id: number): 'opened' | 'again' | null
```
- 未拆开：`open = true; openedAt = this.elapsed; burst = max(burst, 0.55);` 触发彩带爆发 + 光柱；若此刻 6 个盒子全部 `open` → `burst = 1`（复用既有 burst：灯串 / 针叶 / 天空星 / 树顶星增强 + 雪速 ×3.2，持续约 3s；纯视觉，不写任何存储 / 日志 / 共建计数）。
- 已拆开：`againAt = this.elapsed; burst = max(burst, 0.22);` → 盒口暖光脉冲 + 少量彩带（约 1/3 量）+ 雪势轻抬。
- 动画时间线（`τ = t - openedAt`，在 `animate()` 中驱动；`reducedMotion` 下直接呈现终态、跳过彩带 / 光柱 / 跳动）：
  - **盒盖 lid**（0–1.15s，结束保持终态）：先竖直上弹（τ 0–0.55 用 `sin` 起落约 +0.9），同时 / 随后沿盒局部 +z（朝镜头一侧）落到雪地：局部 `y: h → 0.06`、`z: 0 → d * 0.62`、`rot.x: 0 → -1.2`、`rot.z: 0 → 0.22`（均以 `sstep` 缓动，落点带一次轻微回弹）。
  - **光柱 beam**（0–1.8s，共享 1 个网格，每次打开移到该盒盒口）：`CylinderGeometry(0.28, 0.5, 2.6, 16, 1, true)`（或双面 Plane + 运行时 Canvas 渐变贴图），additive、`depthWrite: false`、`DoubleSide`；`opacity = sin(π * clamp(τ / 1.8, 0, 1))`，`scale.y: 0.4 → 1.3`；放置于盒口 `y = h + 1.3`。
  - **盒口 glowPlane**：0–0.35s `opacity: 0 → 0.85`，之后进入 C 的呼吸公式。
  - **彩带 confetti**：共享一个 `THREE.Points`（容量 320，顶点色 `aColor` + `aSize` + `aSeed`，柔边圆片）。`spawnConfetti(box, count)`，`count` 按画质 high 46 / medium 32 / low 20（`again` 取约 1/3）。CPU 数组维护 `[x, y, z, vx, vy, vz, age, life, colorIndex, seed]`：初始位置盒口上方随机半径约 `w * 0.35`；初速水平 0.8–2.4、竖直 2.2–4.6；重力 -4.2；阻力 0.985 / 帧（按 dt 归一）；`x += sin(age * 8 + seed * 20) * dt * 0.5` 飘动；寿命 1.4–2.1s，末段淡出。色板：香槟金 `#e7c078`、暖白 `#fff3d6`、酒红 `#b3303f`、林绿 `#2f7d57` 与该盒丝带色。
  - **雪势**：由 D 开头的 `burst` 驱动，无额外逻辑。
  - **音效**：由 App 侧调用 `playGiftOpen()`（见 3.3）。

#### E. 屏幕投影
```ts
/** 礼盒上方锚点的视口坐标（client px）；无效 id 返回 null */
projectGiftBox(id: number): { x: number; y: number } | null
```
- 取 `group.position + (0, h * 1.45 + 0.15, 0)` → `project(camera)` → NDC 换算为 client 坐标（用 `renderer.domElement.getBoundingClientRect()`）；clamp 与避让由 App 负责。

### 3.3 DOM 层（App / 新组件 / 样式）

- `src/types.ts`：`PickData` 增加 `| { kind: 'giftbox'; id: number }`；审计所有 `PickData` / `selected.kind` 分支，确保 `giftbox` 不会传入 `OrnamentCard`（`handleSelect` 拦截且不 `setSelected`）。
- `src/lib/giftbox.ts`：
  - `GIFT_BOX_COUNT = 6`
  - `GIFT_BLESSINGS: string[]`（16 句，≤ 26 字，圣诞 + TRAE 社区 + Vibe 风格，不承诺真实奖品 / 数据）
  - `GIFT_ALL_BLESSING = '六个礼盒都拆开啦——愿 2027 的每一份期待，都如约而至。'`
  - `pickGiftBlessing(prev?: string): string`（随机且避免与上一句相同）
- `src/components/GiftBlessing.tsx`：
  - Props：`{ text: string; anchor: { x: number; y: number } | null; tone: 'gold' | 'red' | 'green' | 'blue'; final?: boolean }`
  - `position: fixed`，以 anchor 为礼盒上方锚点（`translate(-50%, -100%)` 浮在锚点上方 14px），左右 clamp 保留 12px 边距、顶部不小于 12px、底部不压住 Dock（不小于 `innerHeight - dock 高度 - 16px`）；anchor 为 null 时回落到 Dock 上方居中；宽度上限 320px。
  - 内容：内联 SVG 礼盒线稿（随 tone 变色）+ 祝福文本；`role="status" aria-live="polite"`；`pointer-events: none`。
  - 入场动画 0.36s（下方 8px 上浮 + scale 0.96→1 + 淡入）；`prefers-reduced-motion: reduce` 只做 opacity。
  - 自动消失由 App 4.6s 定时器卸载；同一时刻只保留最新一条（新点击直接替换并重置计时）。
- `src/App.tsx`：
  - 新增状态：`openedBoxes: Set<number>`、`blessing: { id: number; text: string; anchor: { x; y } | null; tone; final: boolean } | null`，`blessingTimer` 与 `lastBlessingRef` 管理 4.6s 定时器与「不与上一句重复」。
  - `handleSelect`：遇到 `giftbox` 时调 `sceneRef.current.openGiftBox(d.id)`，成功则 `setSelected(null)`、`setHover(null)`（收起 tooltip）、音效（普通 `playGiftOpen()`，6/6 时 `playChime()`；仅首次拆开第 6 个盒子才用 `GIFT_ALL_BLESSING` + `playChime()`，已拆开再点走普通随机祝福）、更新 `openedBoxes`、取祝福文案、用 `projectGiftBox(d.id)` 取锚点并 `setBlessing({ id, boxId, text, anchor, tone, final })`、启动 4.6s 定时器，然后 `return`（不进入 `setSelected`）；`blessing` 显示期间对同一个 `boxId` 的礼盒隐藏 hover tooltip，避免气泡与 tooltip 叠在一起。
  - `hoverLabel` 增加：`giftbox` → 已拆开「礼盒已拆开 · 再点换一句祝福」，未拆开「树下的礼盒 · 点一下拆开」（依赖 `openedBoxes`）。
  - `.canvas-hint` 文案更新为：`拖动旋转 · 滚轮缩放 · 点击树上的挂饰 · 拆开树下的礼盒 · 让这棵树给你讲个故事`。
  - 渲染 `<GiftBlessing />`（`.app` 内、canvas 之上、不拦截鼠标）。
  - 礼盒色调映射：`['red', 'green', 'gold', 'blue', 'red', 'blue']`（对应 6 个盒体主色）。
  - `sceneSuspended` 不因礼盒改变（无弹层遮挡）。
- `src/lib/audio.ts`：新增 `playGiftOpen()`（复用 `bellNote` 的短促上升琶音，如 587.33 → 783.99 → 987.77 → 1318.51，间隔约 0.06s，vol 0.075，dur 0.75；失败静默）。
- `src/styles.css`：末尾追加 V19 区块（气泡样式、入场动画、reduced-motion 降级；遵循 V10 设计变量与 hairline 风格，不用 `backdrop-filter`）。

## 4. 边界与兼容

- **画质**：新雪材质纳入 `updatePointPixelRatio`；`QUALITY_PRESETS.snowDensity` 运行时生效；彩带数量按档位；保持 V18「只降不升」。
- **暂停**：`setSuspended` 停 rAF 且 `elapsed` 不前进；礼盒动画以 `elapsed` 为基准，恢复后从暂停处继续，无跳变。
- **刷新数据**：`setOverview` 重建 tree / weather，不影响 `giftBoxes`（位于 `baseGroup`）；`pickables` 过滤只清掉带 scope 的 tree / topic / me / gift 对象，hit 保留。
- **works 模式**：礼盒不受 `modeMix` 影响（与现状一致），可继续拆。
- **V14 生长**：礼盒开场即可见可点（在 `baseGroup`，不参与 `uGrow`）；生长中点击动画正常。
- **reduced-motion**：拆盒直接到终态（lid 在落点、glow 亮起），跳过彩带 / 光柱；雪放慢（uSpeed 0.25），无阵风（uGust = 0）。
- **音频**：静默失败不影响视觉。
- **dispose**：彩带（geometry / material）、光柱、glowPlane、hit 随 `baseGroup` 遍历释放；`nearSnowGroup` 单独从 camera 移除并释放。
- **capture()**：保持现状；若近景雪影响导出，临时隐藏 `nearSnowGroup`。

## 5. 文件清单

| 文件 | 变更 |
| --- | --- |
| `src/scene/TreeScene.ts` | 三层雪（升级数据雪 / 环境雪 / 相机柔焦雪）、`uGust` / `uDensity` / `snowDensity`、礼盒模型重构与热区、hover 提示、`openGiftBox` / `projectGiftBox`、盒盖 / 光柱 / 彩带 / 盒口光动画、dispose |
| `src/types.ts` | `PickData` 增加 `{ kind: 'giftbox'; id: number }` |
| `src/App.tsx` | 礼盒点击拦截、`openedBoxes` / `blessing` 状态与定时器、`hoverLabel`、`.canvas-hint`、渲染 `GiftBlessing` |
| `src/lib/giftbox.ts`（新增） | `GIFT_BOX_COUNT`、祝福语池、`pickGiftBlessing` |
| `src/components/GiftBlessing.tsx`（新增） | 祝福气泡组件 |
| `src/lib/audio.ts` | `playGiftOpen()` |
| `src/styles.css` | 气泡样式 / 动画 / reduced-motion |
| `README.md` | 追加 V19 记录与验收 |
| `screenshots/` | 新增 `NNN-v19-*.png` 递增命名截图（不覆盖旧文件） |

## 6. 验收标准

1. `npm run check`（`tsc --noEmit && vite build`）通过。
2. 桌面 1440×900 默认机位（`?quality=high` 与自动档各一次）：可见三层雪（近景大柔焦雪片、中景雪花、远景细雪）；6 个礼盒全部在视口内、互不重叠、不被 Dock 遮挡。
3. 手机 390×844：雪景可见、6 个礼盒可见、无横向溢出。
4. 桌面交互：
   - 悬停礼盒：暖光晕 + 轻微上浮 + 光标 pointer + tooltip「树下的礼盒 · 点一下拆开」。
   - 点击：约 1.8s 内盒盖弹起翻落、彩带四散、暖金光柱，之后盒口常亮暖光；礼盒上方出现祝福气泡约 4.6s；雪势短暂变大；无控制台报错。
   - 再点已拆开礼盒：轻闪 + 新一句祝福（与上一句不同）。
   - 第 6 个礼盒打开：整树闪亮 + 更大雪势 + 专属祝福 + 铃音。
   - 刷新页面后 6 个礼盒全部复位。
5. `prefers-reduced-motion` 模拟：拆盒直接终态、无彩带 / 光柱、气泡仅淡入、雪缓慢无阵风。
6. `npm run test:flow` 与 `npm run test:visual` 回归 `ERRORS []`。
7. README 追加 V19 记录；新截图按仓库既有 `NNN-v19-*.png` 递增命名。

## 7. 风险与对策

- **机位微调后礼盒与 UI 冲突** → 以桌面 / 手机双端截图为准微调 x/z（±0.15 内）。
- **近景相机雪在 capture / 缩放时遮挡** → 透明度上限 0.3；必要时 capture 期间临时隐藏 `nearSnowGroup`。
- **`scene.add(camera)` 的副作用** → 仅用于让相机子层参与渲染，不影响 OrbitControls 与 RenderPass；实现后跑回归确认。
- **draw call 增量** → 6 个 hit 不产生像素、glowPlane / glow 共 +12 个透明对象、彩带 1 个 Points、光柱 1 个 Mesh、雪 +2 个 Points，代价可忽略。
- **`PickData` 新变体影响穷举处** → 实现时审计所有 `kind` 分支与 `selected` 用法。
