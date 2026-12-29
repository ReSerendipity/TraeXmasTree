# TRAE 社区圣诞树 · 从 0 到跑通的完整复刻流程

> 用途：本对话里已经把《TRAE 社区圣诞树》完整跑通并验证过了（V1 基础版 + V2「冬夜极光 UI · 有温度的功能」+ V3「年报丰富版」+ V3.1「上线前质量优化」+ V4「前端 / 功能 / UI 体验升级」+ V5「参与式年报 2.0 & 分享传播」+ V6「纪念册年报」+ V7/V8/V9「跨页纪念册 / 公开样本称号 / 换算与藏品预览」+ V10「trae.cn UI 风格」+ V11「午夜深林 · 香槟金圣诞树」+ V12「礼盒 / 苹果 / 圣诞帽挂饰」+ V13「TRAE宝 主持的入馆问卷与观展身份年报」+ V14「终端启动 · 从 0 由社区共建 · 过渡转场」+ V15「官方 Vibe Coding 海报启动页 · 社区发帖 / 页面点亮双路径与弹幕」+ V15.1–V15.5「启动页去日期 / 去奖品，圣诞树与圣诞帽代码字符化，右侧 TRAE宝，回车后逐行绘制圣诞树并转场到问卷」+ V16「归树行动卡 · 私人许愿木牌 · 星愿快捷入口」+ V17「五站展签问卷 · 年报第五幕去重 · 雪地信箱本地 mock 版」）。这份文档把「规格、分阶段提示词、验收点、踩坑结论」以及历史活动投稿物料归档整理好，你只要在 TRAE 里按阶段重新生成一遍即可（既满足活动要求的「TRAE 制作截图/录屏」，又能复刻出一致的结果）。
>
> 成品位置：`TraeXmasTree/`（本机预览进程正在 `http://localhost:5178` 运行）
> 适配活动：TRAE 官方中文社区「🎅 圣诞一起 VibeCoding!」活动一（社区晒作品）+ 活动二（抖音视频）
> 实测日期：2026-12-21（活动第 1 天；V1 跑通 → V2 视觉与情感升级 → V3 年报丰富版 → V3.1 上线质量审查 → V4 逐项执行 14 项优化 → V5 参与式年报 2.0 → V6 对照 B 站 / QQ / 网易云 / Spotify / 小红书 / 支付宝年度报告差距逐项补齐纪念册体验，并完成全量回归）
>
> **在 TRAE 里怎么用这份文档**：阶段 0→7 是 V1 主线；**阶段 5.5 是 V2 升级**（视觉翻新 + 极光场景 + 故事导览 / 为 TA 点星 / 社区年报 / 社区人格）；**阶段 5.6 是 V3 年报丰富版**；**阶段 5.7 是 V3.1 上线质量优化**；**阶段 5.8 是 V4 体验升级**；**阶段 5.9 是 V5 参与式年报 2.0**（把用户从「读者」变成「共同作者」）；**阶段 5.10 是 V6 纪念册年报**（放映模式、每幕微卡片与关键词卡、年报印章与隐藏款、年度之最五项、感谢卡与双人公开足迹对照、纪念册视觉）；**阶段 5.11 是 V8 公开样本比对与年度称号**；**阶段 5.12 是 V7→V9 前端打磨**（纪念册跨页、B 站实机体验 7 条逐项落地：换算 / 时刻闪回 / 藏品弹层 / 放映数字滚动）；**阶段 5.13 是 V10 UI 风格对齐 trae.cn**（近黑 + 荧光绿）；**阶段 5.14 是 V11 圣诞树重构**（午夜深林 · 香槟金）；**阶段 5.15 是 V12 挂饰改版**（礼盒 / 苹果 / 圣诞帽）；**阶段 5.16 是 V13 入馆问卷**（TRAE宝 主持 + 5 题 + 「？？？」观展身份 + 专属年报解锁）；**阶段 5.17 是 V14 终端启动与社区共建**（代码风格终端输入社区名称回车、圣诞树从 0 自下而上长出、共建横幅与顶栏徽章、全套转场动效）；**阶段 5.18 是 V15–V15.5 官方代码海报启动页与共建双路径**（V15 以 HTML/CSS 复刻 TRAE 圣诞限定 Vibe Coding 海报并拆分社区发帖与页面点亮弹幕；V15.1–V15.5 删掉日期与奖品，圣诞树与圣诞帽改为代码字符画，右侧加入 TRAE宝，回车后逐行绘制精致代码树、亮光退场并光圈展开进入问卷）；**V16–V17 见下方「V16 / V17 用户反馈落地」小节**（V16 归树行动卡 / 私人许愿木牌 / 星愿快捷入口；V17 保留 5 题改五站展签收集制、年报第五幕默认摘要去重、雪地信箱本地 mock 与外部存储代理契约）。第 6–12 节为历史活动投稿归档。建议按 0→5→5.5→5.6→5.7→5.8→5.9→5.10→5.11→5.12→5.13→5.14→5.15→5.16→5.17→5.18→6→7 发 Prompt，每轮 Prompt 本身也是很好的「TRAE 修改过程」录屏素材。

---

## 0. 先看结果：成品长什么样

![桌面端总览](screenshots/01-desktop-overview.png)

**一句话**：这不是一棵贴了 TRAE 贴纸的圣诞树，而是用 TRAE 社区（forum.trae.cn）的**真实公开数据**长出来的 3D 粒子圣诞树——16 万社区伙伴是针叶，62 万次点赞是灯串，9.8 万个主题帖是装饰球，83 万篇帖子是雪花，2 万近 30 天活跃用户是天空的星；每篇带 `#圣诞VibeCoding` 的投稿自动变成树上的一颗金色挂球，点开就是原帖。它还会**给你讲一个 6 章、可自动播放的圣诞故事**、让你**为最多 6 位社区伙伴点亮星愿**、打开**社区年报 / 五幕参与式年度报告**（先点亮本机痕迹、就地改挂球与星愿、用公开足迹作证据，再亲手定义关键词/代表数字/2027 寄语，导出带二维码的 1080×1920 长图或 1080×1440 摘要海报）。**V6 把这本报告做成可放映、可盖章、可拆页的纪念册**：全屏放映一屏一幕（慢 8s / 标准 5.5s / 快 2.5s，可暂停、回看、键盘控制）；每幕可拆 4:5 微卡片，第五幕可生成 1:1 / 4:5 年度关键词卡；走完五幕盖「2026 年报印章」，七类痕迹全亮解锁限定隐藏款并收进档案；第三幕选定年度感谢人后生成感谢卡、回看 TA 的公开足迹或复制邀请；「双人公开足迹对照」并列 8 项公开累计数据并生成对照卡（明确不是联合年报）。输入自己的昵称就能选一枚**挂饰外框**挂上专属挂球与「社区人格」、导出分享卡 / 送星卡 PNG，并把所有本机足迹收进**「我的圣诞档案」**；首次来的人有**三步引导与三步加载进度**，每个状态都能通过**深链**直接分享。

### 已实现并实测通过的功能清单（V6 完整版）

| # | 功能 | 说明 | 实测结果 |
| --- | --- | --- | --- |
| 1 | 年度数据树 | 针叶 16,482 粒子 / 灯串 6,229 光点 / 装饰球 99 颗 / 雪花 3,322 片 / 亮星 209 颗 / 12 个真实头像球 / 树顶星（数量全部由 `computeScale` 动态算） | ✅ 渲染正常 |
| 2 | 冬夜极光 3D 氛围 | 极光 ShaderMaterial 光带（四边淡出）、26 个漂浮暖色光斑、6 个树下礼盒、雪地 mound、按心情配色的星愿星 | ✅ 桌面/手机均自然 |
| 3 | 3D 交互 | 拖动旋转、滚轮缩放、自动慢转、射线拾取、悬停提示与放大、镜头飞行 | ✅ |
| 4 | 五类挂饰详情卡 | 头像球（社区伙伴 +「为 TA 点一颗星」）、树顶星（总览 + 今日心跳 +「听这棵树讲故事」）、作品挂球（发帖人/数据/跳原帖）、我的挂饰（社区人格 + 祝福 + 分享卡）、圣诞星愿（心情色 + 祈祷词 + 送星卡） | ✅ 五类全验证 |
| 5 | 作品树模式 | 切到「作品树」全树变暗、金球高亮；右侧列表面板；无投稿时展示空态引导；每 75 秒后台刷新（切回标签页立即补一次）；每篇 `#圣诞VibeCoding` 投稿自动挂金球 | ✅ 空态 + 模拟 3 投稿全链路 + 真实 7 篇投稿列表（活动已开始收稿） |
| 6 | 挂上我的名字 | 昵称 → `/u/{name}.json` → 资料预览 + **社区人格**（如 TRAE-小阳 =「开荒的松枝」）→ 3 条预设祝福 / 自定义 → 挂上头像球（`localStorage` 记忆） | ✅ `TRAE-小阳` 实测，刷新可恢复 |
| 7 | 为 TA 点一颗星 | 在头像球卡片点「为 TA 点一颗星」（自动预填昵称并查询），或弹窗第二个 Tab：4 种心意（谢谢有你 / 圣诞快乐 / 为你加油 / 好久不见，各有配色、提示与默认祝福）+ 60 字祝福 → 树上挂一颗带首字圆章的星愿星 | ✅ 从头像球进入 + 手动进入都通过 |
| 8 | 送星卡 PNG | 1080×1440：大星星 + 头像 +「致 xxx」+ 星愿引用 + 树画面（含星愿星）+ mood 配色 + 落款 | ✅ 约 1.5 MB PNG |
| 9 | 分享卡 PNG（V2） | 1080×1440：整树宽幅机位 + 小标 caps + 标题 + 社区人格 pill + 头像/头衔/足迹 + 落款祝福 + 角花金框 | ✅ 约 1.4 MB PNG |
| 10 | 故事导览 | 「听这棵树讲个故事」：6 章（种子/针叶/灯火/作品/星愿/终章），文案由真实 `stats` 与建站天数 `daysSince` 生成；每章飞一个 3D 机位；键盘 ←→/Esc；八音盒（Web Audio 原创 24 拍 C 大调旋律，可静音）+ 章节动作按钮 | ✅ 6 章、八音盒、退出回树全过 |
| 11 | 社区年报（V3 丰富版） | 右侧抽屉「社区年报 / 我的年报」双 Tab。社区 Tab：2026 年进度条 + 圣诞倒计时、此刻社区 5 格（映射树上元素）+ 近 30 天活跃率、社区换算（每帖平均回复/点赞、人均点赞）、今日心跳、过去 7 天 + 7 日日均、建站日均 + 秒级节奏（约每 34 秒一帖 / 45 秒一赞）、此刻活跃的 12 位伙伴头像墙（点任意头像 → 直接进入「为 TA 点一颗星」并自动预填）、VibeCoding 区 + 听故事 / 看看我的年报 CTA | ✅ 桌面/手机，全部数字动态计算 |
| 12 | 社区人格 | `lib/persona.ts` 按加入天数/阅读时长/徽章/积分/头衔给出 7 种人格（开荒的松枝 / 守夜的点灯人 / 拾光收藏家 / 社区常青树 / 追光的同行者 / 圣诞新旅人 / 圣诞旅人）与一句判词，用于挂饰卡、弹窗预览、分享卡、我的年报 | ✅ |
| 13 | 视觉系统 | 「冬夜极光 · 鎏金玻璃」：品牌徽章 BrandCrest（SVG 树+星+虚线金环）、serif 标题、胶片颗粒、流动光边、玻璃描边、卡片四角金花、图标全部 inline SVG（无 emoji） | ✅ 75 张截图复核（V6 当前构建） |
| 14 | 点亮全树 + 音效 | 全树灯串爆发 + 星星脉冲 + 雪加速 + `playChime()` 铃铛琶音；挂饰/星愿上树时 `playTwinkle()` 轻响 | ✅ |
| 15 | 复制邀请文案 | 生成「我在 TRAE 社区圣诞树挂了一颗挂饰 / 为 @xxx 点了一颗星…」文案，`navigator.clipboard` + `execCommand` 兜底 | ✅ toast 确认 |
| 16 | 数据降级 | `/api` 不可用时自动用打包进前端的离线快照，顶栏标注「实时数据 / 缓存数据 / 离线快照」 | ✅ |
| 17 | 响应式 | 桌面 1440×900 + 手机 390×844；移动端图例默认收起为 FAB、故事变底部字幕、年报全屏（双 Tab / 我的年报 / 伙伴墙 4 列）、Dock 自动换行 | ✅ |
| 18 | 端到端自测 | Puppeteer + Edge 无头：V2 全量脚本 + V3 年报脚本 + V3.1 交付核查 / 审查回归，Console 0 error | ✅ V2 / V3 / V3.1 全过（见下方记录） |
| 19 | 我的年度报告（V3 初版 → V5 五幕参与式） | V3 初版：抽屉切「我的年报」Tab 或挂饰卡点「我的年度报告」展示人格/4 格年度数字/与社区同行/圣诞愿望；**V5 已升级为五幕参与式年报**（本机痕迹 → 就地改挂球 → 星愿与年度感谢 → 公开足迹证据选代表数字 → 关键词/2027 寄语/实时预览/海报导出），详见功能 39–45 与阶段 5.9 | ✅ V5 E2E 39/39 |
| 20 | 年度报告长图 PNG（V3） | 1080×1920：页眉 caps + 大标题 + 头像/昵称/头衔 + 人格 pill 与判词 + 2×2 年度数字 + 与社区同行进度条 + 3 个社区小格 + 圣诞愿望引用 + 星愿小注 + 页脚 | ✅ 约 1.66 MB PNG，实测可打开 |
| 21 | 传输与缓存（V3.1） | 生产服务器 Brotli（quality 5）/ gzip（level 7）压缩，按 `Accept-Encoding` 协商并带 `Vary`，压缩结果按 mtime/size 缓存；首屏 HTML+JS+CSS 原始约 898 KB → 实际传输约 227 KB（约 −75%）；`/assets/*` 带 hash 资源 `immutable` 一年缓存、`index.html` no-cache；Vite 把 `three` / `react` / 业务拆成独立 chunk（入口 JS 仅约 137 KB、Brotli 36.9 KB） | ✅ 实测 `content-encoding: br`、传输 226.7 KB |
| 22 | 静态与 API 安全（V3.1） | 静态路径边界检查（前缀穿越 → 403）、畸形 URL → 400、非 GET/HEAD → 405、缺失资源 → 404、无扩展名 SPA 回退、`nosniff` / `Referrer-Policy` / `X-Frame-Options`；API 同 key 并发请求合并去重、缓存条目上限、tag/id/昵称长度校验、topic 上游 404/400/502 映射；头像代理只允许 `*.trae.com.cn` 的 HTTPS 最终地址且响应 ≤3 MB | ✅ `check-delivery.mjs` 全过 |
| 23 | 渲染与性能（V3.1） | 去掉常驻 `preserveDrawingBuffer`（分享卡/星愿卡/年度长图导出均实测正常）；手机（粗指针）像素比上限 1.5；悬停拾取用 rAF 合并；支持 `prefers-reduced-motion`（停自动旋转、飘雪 ×0.25、关闭 CSS 装饰动画） | ✅ 分享卡 1080×1440 / 1.38 MB 正常导出 |
| 24 | 健壮性与可访问性（V3.1） | `lookupUser` 9 秒超时；切回标签页立即刷新投稿；本地挂饰与星愿并行恢复；Esc 关闭详情卡 / 年报 / 弹窗 / 故事；tooltip 贴边自动内收；Canvas 加 `role="img"` 与说明 | ✅ 审查回归 `errors=[]` |
| 25 | 内容准确与分享（V3.1） | 故事第 5 章「此刻」由写死的「平安夜前夕」改为按 `fetchedAt` 计算倒计时（「4 天后圣诞」）；针叶/灯火章比例从 `computeScale` 比例解析；`meta description` 随实时 `stats` 更新；补 OG/Twitter 元信息与 1200×630 分享封面 `public/og-cover.jpg` | ✅ 故事第 5 章显示「4 天后圣诞」、动态描述与实时统计一致 |
| 26 | 首次访问引导（V4） | `Onboarding.tsx`：三步「新朋友请进 · 30 秒逛完」——① 这棵树是什么（实时统计换算）② 你可以做什么（挂饰 / 星愿 / 年报）③ 想从哪儿开始（开始探索 / 直接听故事 / 生成我的年报）；点 `? 玩法` 可重开，`localStorage` 记已读；深链进入不弹 | ✅ 三步切换、按钮、关闭写标记、重开与关闭全过 |
| 27 | 加载三步进度（V4） | 加载遮罩按真实阶段推进：读取社区数据 → 换算树的形状（挂上 N 片针叶）→ 点亮暖灯与落雪；完成后 `.is-leaving` 淡出并从 DOM 卸载；`role=status`、`aria-live`、`.sr-only` 朗读进度 | ✅ 拦截延迟接口观测到 step0/1/2 三阶段且最终从 DOM 移除 |
| 28 | 移动端 Dock 与触控/可读性（V4） | 390×844 下 `.dock` 改三列网格：第一行「点亮全树 / 挂上我的名字」，第二行「数据树 ↔ 作品树」分段开关 +「听故事」；通用图标按钮 38px、面板/弹窗关闭与关键操作 40×40、侧边工具 42×42；故事顶栏收紧；引导卡移动端宽度自适应可滚动；`--dim` 提亮到 `#8497c0`（对比度 ≥4.5:1）；图例开关持久化 `trae-xmas-legend-v1` | ✅ 移动端布局测量无溢出、同行对齐、关闭按钮 40×40、对比度通过 |
| 29 | 多颗星愿 · 星愿架（V4） | 最多 6 颗星愿：第二 Tab 顶部 `n / 6` 计数与星愿架列表，可查看 / 取下 / 重新生成送星卡；同一伙伴重复点星变为「更新这颗星愿」（提示文案 + 数量不变）；满 6 颗中文提示；星愿详情卡显示「第 N / M 颗」；`localStorage` 改存数组并兼容旧单对象 | ✅ 新建→更新→取下→重挂→3/6→id 唯一→满额提示逻辑覆盖 |
| 30 | 作品树增强（V4） | 搜索标题/作者 + 清空按钮 + 无结果空态；排序「最新 / 最热」；点击列表项高亮当前挂球（`.works-item.active`）；75 秒轮询发现新投稿时 toast「作品树上新挂了 N 颗金球，点开看看」+ `NEW` 徽标 + 脉冲动画；切回标签页仍立即补刷 | ✅ 30 条真实投稿、搜索 / 清空 / 无结果、最新最热切换、模拟新投稿提醒全过 |
| 31 | 分享深链 + URL 同步（V4） | 支持 `?user=昵称`、`?report=me|community`、`?modal=self|gift&giftUser=昵称`、`?archive=1`、`?story=1`、`?me=1`、`?topic=ID`、`?gift=ID`；打开卡片/年报/弹窗/档案/故事时写回地址栏，关闭时只清理自己认识的参数，保留 `utm_*` 等外部参数；`MyOrnamentModal` 修复 `?modal=self` 时挂饰尚未恢复导致停在输入页的问题 | ✅ 8 类深链直达、关闭清理、utm 保留、self 深链直达外框预览 |
| 32 | 我的圣诞档案（V4） | `MyArchive.tsx` + 侧边「档案」入口（本机内容计数角标）：展示挂饰与外框、全部星愿（查看 / 取下 / 重生成送星卡）、最近生成记录（最多 8 条）；空态给「挂上我的名字 / 为 TA 点一颗星」；全部只存本机 | ✅ 3 条星愿 + 挂饰 + 最近生成 2 条以上、空态与移动端均通过 |
| 33 | 故事自动播放（V4） | 每章 `AUTO_STEP_MS=6000` 自动推进；按钮切换自动播放 / 暂停，章节进度条改 6 秒填充动画并显示「自动播放中 · 6 秒」徽标；空格键切换；末章按钮变「自动重播」，点后回到序章继续自动播放；手动切换章节或退出会停止 | ✅ 6.5s 后 01→02、暂停不动、空格恢复、末章自动重播全过 |
| 34 | 挂饰个性化外框（V4） | `lib/frames.ts` + `FrameGlyph.tsx`：星环（默认）/ 雪花 / 铃铛 / 蝴蝶结 4 款；在弹窗预览页 `.frame-grid` 选择，写入 `ornament.frame`；外框徽章同步到 3D 头像球纹理、详情卡、弹窗、档案、我的年报与分享卡 | ✅ 选雪花后 3D/卡片/年报/档案徽章与 Storage 均一致 |
| 35 | 年报传播闭环 + 长图主题（V4） | 我的年报展示全部星愿（`.year-gift-list`）；「年度长图配色」可选极光蓝 / 暖金，生成 1080×1920 PNG 并 toast 注明主题；新增「把这份年报晒给社区」：一键复制带 `#圣诞VibeCoding` 与链接的晒年报文案、直达活动帖；每次生成写入最近记录 | ✅ 3 条星愿、两套主题 PNG 字节不同且 >10 万字节、复制文案、活动帖链接全过 |
| 36 | 头像代理修复（V4） | 字母头像 `letter_avatar_proxy` 最终地址仍停留在 `forum.trae.cn`，原 `AVATAR_HOST` 只匹配 `*.trae.com.cn` 导致 404；扩为 `/(^|\.)trae(?:\.com)?\.cn$/i`，路径与大小白名单不变 | ✅ 字母头像与普通头像均 200，V4 Console 0 error |
| 37 | 全量回归与截图（V4） | 新增 `e2e/run-v4.mjs` 覆盖 V4 全部功能与移动端测量（92 项检查）；V2 / V3 / V3.1 回归与 `check-delivery` 在最终构建上全部重跑通过；46 张截图全部按当前构建重拍（补拍脚本 `e2e/shots-final.mjs` / `shots-final2.mjs`） | ✅ V4 92/92、旧回归全部 `errors=[]`、46 张截图已更新 |
| 38 | 文档同步（V4） | `README.md` 与本文件同步至 V4：功能表、目录结构、localStorage 表、接口安全说明、数据映射实测、验证记录、阶段 5.8 Prompt / 验收 / 踩坑、文件地图与投稿复核 | ✅ 本轮已交付 |
| 39 | 本机行为日志（V5） | 新增 `src/lib/journal.ts` 与 `trae-xmas-journal-v1`：按 `Asia/Shanghai` 日期记录到访天数、点亮全树次数、故事章节/自动播放、看过作品、挂球挂上/修改次数、星愿送出日期 `giftLog`、分享卡/星愿卡/年报次数、年度关键词、代表数字、2027 寄语、最想感谢的人、海报主题、`lastJourneyAct` 与最近 40 条事件；旧星愿无日期显示「更早之前」，不补造日期 | ✅ 第一幕 7 类痕迹、各幕写入与持久化实测 |
| 40 | 五幕参与式年报（V5） | `PersonalReport.tsx` 重写：①痕迹逐个点亮 ②挂球就地换外框/改祝福（3D 树 + 存储 + 日志同步）③星愿就地改祝福、选「年度最想感谢的人」、再送一颗后回第三幕 ④用 `/api/user-summary` 公开足迹（到访/读帖/逛主题/点赞/板块/最常回复与点赞/被采纳解答）与本机痕迹作证据选年度代表数字 ⑤选/写关键词、写 2027 寄语、极光蓝/暖金配色实时预览并导出；`styles-yearbook.css` 独立样式 | ✅ V5 E2E 39/39 |
| 41 | 公开足迹代理（V5） | `server/api.mjs` 新增 `assertUsername` / `buildUserSummary` 与 `GET /api/user-summary?name=`：只读 `/u/{name}/summary.json`，白名单映射 12 个字段，300s 缓存；`can_see_summary_stats === false` 返回 `{restricted:true,summary:null}`；前端 `fetchUserSummary` 9s 超时，隐私/失败均不阻塞年报并退回本机证据 | ✅ 实测 `TRAE-小阳` 281 天 / 37,766 帖，白名单与参数校验通过 |
| 42 | 年度海报 2.0 + 二维码（V5） | 新增依赖 `qrcode-generator@^2.0.4`；1080×1920 长图与 1080×1440 摘要海报都带入关键词、代表数字、2027 寄语、累计口径页脚与真二维码（4 模块静区，编码 `?report=me`）；`shareOrDownloadBlob` 在 `pointer: coarse` 且支持 `navigator.share` 时调起原生分享，否则/失败/取消回落下载 PNG；复制晒年报文案带入关键词/代表数字/寄语 | ✅ 摘要 1080×1440、长图 1080×1920、移动端原生分享均实测 |
| 43 | 非本人只读与入口修复（V5） | 非本人报告为只读「TA 的社区足迹」，不提供导出/复制/改写，只给「为 TA 点一颗星」（预填并记住回位）与「回到我的年报」；无挂饰时主 CTA 引导挂饰，输入任何昵称（含自己）都先只读；顶栏改「年度报告」，有挂饰时带圆点并默认打开「我的年报」；`?report=me` 挂饰恢复期间显示占位不闪空表单；完整数据明确「账号累计公开足迹（不是单年增量）」 | ✅ 只读回位、空态、竞态 `audit-report-race` 全过 |
| 44 | 全量回归与截图（V5） | 新增 `e2e/run-v5.mjs`（39 项）覆盖五幕交互、导出尺寸、原生分享、只读/空态/隐私降级、移动端溢出；更新 `run-v4` / `run-v3` 适配新 UI 后重跑通过；`audit-report-race`、`run-v2`、`run-audit`、`check-delivery` 全部通过；截图更新/新增为 55 张 | ✅ V5 39/39、V4 92/92、其余全部退出码 0、Console 0 error |
| 45 | 文档同步（V5） | `README.md` 与本文件同步至 V5：功能表、五幕流程、目录结构、localStorage、`/api/user-summary`、验证数据、阶段 5.9 Prompt / 验收 / 踩坑、文件地图与投稿复核 | ✅ V5 交付 |
| 46 | 年报放映模式（V6） | 新建 `YearCinema.tsx`：body portal 全屏 `role="dialog"`，一屏一幕共 6 屏（痕迹 / 挂球 / 星愿 / 足迹 / 定义 / 终章）；打开定位当前幕；自动推进「慢 8s / 标准 5.5s / 快 2.5s」，暂停 / 继续，6 个 `.cinema-dot` 回看，数字键 1–6、←→、Space；`Esc` 捕获阶段拦截只关放映不关年报；终章可导出长图 / 摘要 / 回到编辑；放映不改已保存选择 | ✅ V6 E2E（定位、暂停、提速到终章、键盘/点、Esc 仅关放映） |
| 47 | 每幕微卡片与关键词卡（V6） | `shareCard.ts` 新增微卡片体系 `MicroCardVariant = act / keyword / thanks / compare`：每幕 4:5（1080×1350）只带本幕数据与一句话；第五幕 1:1（1080×1080）与 4:5（1080×1350）关键词卡；带头像/外框、年度颜色、印章、二维码；导出计入 `journal.microCards`，不增 `yearReports` | ✅ 第 1/5 幕微卡、1:1、4:5 尺寸与计数全过；7 字关键词完整显示 |
| 48 | 年度之最五项（V6） | `types.ts` / `journal.ts`：新增 `YearColorId = aurora/gold/pine/dusk`、`YEAR_COLORS`（极光蓝/炉火金/松针绿/暮霞紫）、`recommendYearColor`（只由本机数据推导）；`YearJournal` 新增 `selectedCategory / yearColor / sealAt / sealVariant / visitedActs / microCards` 并兼容旧日志；第五幕新增 ④ 年度板块（summary 常逛 Top3）⑤ 年度颜色（推荐标「数据推荐」可改选）与 `.annual-picks` 五项汇总；实时预览、长图、摘要、微卡、档案同步 | ✅ 选板块/松针绿、持久化、推荐标记与默认值口径通过 |
| 49 | 年报印章与限定隐藏款（V6） | 新建 `SealBadge.tsx`（`standard / all-lit`）；记录 `visitedActs`，五幕走完解锁盖章；盖章写 `sealAt` + `sealVariant`（本次七类痕迹全亮 → `all-lit`，否则 `standard`）；第一幕全亮出 `.trace-easter` 彩蛋；第五幕标准款在全亮后可「升级为全亮隐藏款」；同步到封面、第五幕、实时预览、放映终章与档案 `.archive-badges`（含年度颜色/板块/关键词/微卡片数） | ✅ 隐藏款、标准款+升级、封面/档案展示全过 |
| 50 | 感谢卡与双人公开足迹对照（V6） | 第三幕选定年度感谢人后出现 4 个动作：生成感谢卡 4:5、为 TA 再点一颗星（自动预填）、查看 TA 公开足迹（只读，返回仍保留感谢对象）、邀 TA 生成年报（复制含 `?report=me` 文案）；完整数据区 `#year-compare` 双人对照 8 项公开累计（加入天数/公开到访/读过帖子/逛过主题/送出赞/收获赞/回复数/被采纳），处理空值/自己/查无/restricted/unavailable，生成 4:5 对照卡；明确不是联合年报、不读他人本机记录 | ✅ 感谢 4 动作、邀请复制、返回保留、对照 8 行 + 16 bar、错误与降级、对照卡全过 |
| 51 | 纪念册视觉升级（V6） | `styles-yearbook.css` 追加封面和纸胶带、叠影页码、拍立得/票根/明信片、缝线金边、印章、放映舞台、微卡导出、双人对照、档案徽章等全套样式及移动端 / `prefers-reduced-motion` 覆盖；长图与摘要同步年度板块/颜色/印章 | ✅ 桌面 + 390×844 视觉检查与截图复核 |
| 52 | 全量回归、截图与文档（V6） | 新增 `e2e/run-v6.mjs`（37 项）；在最终构建上复跑 V6 37/37、V5 39/39、V4 92/92、V3/V2/审查/竞态/交付检查；归档 V6 截图 56–75（共 75 张）；同步 README 与本文档 | ✅ 37/37、0 runtime error；其余回归全部通过；截图/文档已交付 |

**V6 成品截图**（都在 `screenshots/`，新增 `56`–`75`，共 75 张；V6 当前构建重拍）：

| 封面 · 隐藏款印章 | 第五幕 · 年度之最与实时预览 | 年报放映模式 · 第五幕 |
| --- | --- | --- |
| `56-v6-cover-seal.png` | `57-v6-annual-picks.png` | `59-v6-cinema.png` |

| 放映终章 · 导出与回编辑 | 第一幕 · 七类痕迹全亮彩蛋 | 第三幕 · 感谢对象的四个动作 |
| --- | --- | --- |
| `60-v6-cinema-finale.png` | `61-v6-trace-easter.png` | `62-v6-thanks-actions.png` |

| 双人公开足迹对照（8 项） | 我的圣诞档案 · 年报徽章 | 手机端 · 放映模式 |
| --- | --- | --- |
| `63-v6-compare.png` | `64-v6-archive-badge.png` | `65-v6-mobile-cinema.png` |

| 手机端 · 第五幕与印章预览 | 手机端 · 双人对照 | 第一幕微卡片 4:5 |
| --- | --- | --- |
| `66-v6-mobile-act5.png` | `67-v6-mobile-compare.png` | `68-v6-micro-act1.png` |

| 第五幕微卡片 4:5 | 关键词卡 1:1（1080×1080） | 关键词卡 4:5（1080×1350） |
| --- | --- | --- |
| `69-v6-micro-act5.png` | `70-v6-keyword-1x1.png` | `71-v6-keyword-4x5.png` |

| 年度感谢卡 4:5 | 双人公开足迹对照卡 4:5 | 带隐藏款印章年度长图 9:16 |
| --- | --- | --- |
| `72-v6-thanks-card.png` | `73-v6-compare-card.png` | `74-v6-long-poster-seal.png` |

| 带隐藏款印章摘要海报 3:4 | 第五幕实时预览（桌面） |
| --- | --- |
| `75-v6-summary-poster-seal.png` | `58-v6-preview.png` |

**V5 成品截图**（共 55 张中的 24–29、40、47–55；V6 保留并追加 56–75，总计 75 张）：

| 第一幕 · 痕迹点亮 | 第二幕 · 就地改挂球 | 第三幕 · 星愿与年度感谢 |
| --- | --- | --- |
| `24-my-year-report.png` | `47-act-ornament.png` | `48-act-stars.png` |

| 第四幕 · 公开足迹证据 | 第五幕 · 定义与实时预览 | 摘要海报 3:4 |
| --- | --- | --- |
| `49-act-footprint.png` | `50-act-define.png` | `51-year-summary-poster.png` |

| 暖金年度长图（含二维码） | 只读 TA 的社区足迹 | 无挂饰空态 + 昵称查询 |
| --- | --- | --- |
| `25-year-report-card.png` | `27-year-lookup.png` | `26-year-form.png` |

| 完整累计数据 + 晒年报 | 手机端第一幕 | 手机端第二/四/五幕 |
| --- | --- | --- |
| `52-full-data-share.png` | `29-mobile-year-report.png` | `53-mobile-act2.png` / `54-mobile-act4.png` / `55-mobile-act5.png` |

**V4 成品截图**（都在 `screenshots/`，共 46 张，V5 保留并更新其中 24–29/40，总数 55）：

| 首次访问引导 · 第 1 步 | 挂饰外框选择 | 加载三步进度 |
| --- | --- | --- |
| `30-onboarding-step1.png` | `33-frame-picker.png` | `34-loading-steps.png` |

| 多颗星愿 · 星愿架 | 我的圣诞档案 | 年报 · 暖金长图 |
| --- | --- | --- |
| `44-gift-shelf-multi.png` | `35-my-archive.png` | `25-year-report-card.png` |

| 年报 · 极光蓝长图 | 作品树搜索 / 排序 | 新投稿提醒 |
| --- | --- | --- |
| `40-year-aurora.png` | `16-works-list.png` | `38-new-work-reminder.png` |

| 故事自动播放 | 手机端引导 | 手机端档案空态 |
| --- | --- | --- |
| `39-story-autoplay.png` | `41-mobile-onboarding.png` | `42-mobile-archive-empty.png` |

### 经典场景截图（01–55；V5 已更新 `24–29`、`40`、`47–55`；V6 新增 `56–75` 见上方）

| 桌面端总览 | 故事导览 · 种子章 | 故事导览 · 树顶星章 |
| --- | --- | --- |
| `01-desktop-overview.png` | `09-story-seed.png` | `11-story-star.png` |

| 我的挂饰（人格 + 祝福） | 为 TA 点一颗星 | 圣诞星愿详情卡 |
| --- | --- | --- |
| `02-my-ornament.png` | `22-gift-modal-auto.png` | `13-gift-card-ui.png` |

| 分享卡 PNG | 送星卡 PNG | 社区年报（V3 丰富版） |
| --- | --- | --- |
| `04-share-card.png` | `14-gift-card.png` | `15-community-report.png` |

| 我的年报 | 我的年度报告长图 PNG（1080×1920） | 此刻活跃的伙伴墙 |
| --- | --- | --- |
| `24-my-year-report.png` | `25-year-report-card.png` | `23-community-wall.png` |

| 手机端总览 | 手机端故事 | 手机端社区年报 |
| --- | --- | --- |
| `06-mobile.png` | `18-mobile-story.png` | `20-mobile-report.png` |

| 手机端我的年报 | 无挂饰 → 昵称查询年报 | 头像墙 → 自动预填送星 |
| --- | --- | --- |
| `29-mobile-year-report.png` | `27-year-lookup.png` | `28-wall-gift-modal.png` |

完整 75 张（V6 当前构建）：`01`–`55` 见上文说明（V4 的 `01`–`46` 保留，其中 `24-my-year-report`、`25-year-report-card`、`26-year-form`、`27-year-lookup`、`29-mobile-year-report`、`40-year-aurora` 已替换为 V5 画面；`47-act-ornament` 第二幕挂球、`48-act-stars` 第三幕星愿与年度感谢、`49-act-footprint` 第四幕公开足迹证据、`50-act-define` 第五幕关键词/寄语/实时预览、`51-year-summary-poster` 摘要海报 3:4、`52-full-data-share` 完整累计数据 + 晒年报、`53-mobile-act2`、`54-mobile-act4`、`55-mobile-act5`）。V6 新增 `56`–`75`：`56` 带隐藏款印章封面、`57` 第五幕年度之最与年度颜色、`58` 第五幕实时预览、`59` 放映第五幕、`60` 放映终章、`61` 第一幕七类痕迹彩蛋、`62` 第三幕感谢对象四个动作、`63` 双人公开足迹对照、`64` 档案年报徽章、`65`–`67` 手机端放映/第五幕/双人对照、`68`–`69` 第 1/5 幕微卡片、`70`–`71` 关键词卡 1:1/4:5、`72` 年度感谢卡、`73` 双人对照卡、`74`–`75` 带隐藏款印章的年度长图与摘要海报。

### 本次实测记录（复刻后请对齐这些验收项）

- `npx tsc --noEmit`：0 错误
- `npm run check`（= `tsc --noEmit && vite build`）：成功（Vite 7.3.8；V4 最终产物：`index-o309S17V.js` 171.22 KB / gzip 53.07 / br 42.54 KB、`react-CrowJ5J7.js` 216.50 KB、`three-DLET5p1I.js` 499.43 KB、`index-jD0s1-GM.css` 64.47 KB / gzip 12.89 / br 11.19 KB；服务端 Brotli 后首屏 HTML+JS+CSS 合计约 215 KB）
- 后端 6 个接口全部 200：`/api/overview`、`/api/tagged`、`/api/user`、`/api/avatar`、`/api/topic`、`/api/health`；错误昵称返回 404
- 上游实测值（2026-12-21 20:30 左右 V4 回归抓取）：注册用户 165,037、主题帖 98,873、帖子与回复 831,108、点赞 624,152、近 30 天活跃 21,068；建站 2026-01-27 至今第 329 天；2026 年第 355 天、距圣诞 4 天；`#圣诞VibeCoding`（tag id 138）已收到 30 篇真实投稿（作品树列表正常；空态另用空响应拦截回归）
- 社区人格实测：`TRAE-小阳` → 「开荒的松枝」；故事 6 章标题随数据动态变化（如第 3 章「623,133 次点赞，把整棵树点亮」）
- 社区年报派生实测：每主题帖平均 8.4 篇回复 / 6.3 次点赞；人均送出点赞 3.8 次；近 30 天活跃率 12.7%；7 日日均 +426 伙伴 / +1,217 帖子 / +5,334 赞；节奏洞察约 34 秒一条新帖、约 45 秒一次点赞；活跃伙伴墙 12 人
- 我的年报实测（`TRAE-小阳`）：加入 324 天（2026.01.30 初见）｜阅读 212 小时（日均 39 分钟）｜徽章 13 枚（信任等级 Lv.4）｜社区积分 10,262 分（主页被看过 10,238 次）｜社区已走过 328 天、你陪它走了 324 天，占社区历史 98.8%｜祝福「圣诞快乐，愿社区的光一直亮着。」+ 星愿小注（为你加油）
- PNG 实测：分享卡约 1.40 MB、送星卡约 1.50 MB（均 1080×1440）；年度报告长图 `TRAE社区年度报告-TRAE-小阳.png` 1,655,495 bytes（1080×1920）；送星默认祝福随心意切换（「为你加油」→「圣诞快乐，新一年继续一起 Vibe Coding，作品大卖！」）
- E2E 结果（V3，Console 0 error）：`reportTabs=[社区年报, 我的年报]`、`reportHero=[2026 年进度 第 355 / 365 天, 圣诞倒计时 4 天]`、`reportTiles=[164,863 / 98,708 / 830,690 / 623,133 / 20,934]`、`reportRatios=[8.4 篇回复 / 6.3 次点赞 / 3.8 次]`、`reportPulseAvg=7 日日均+426 伙伴+1,217 帖子+5,334 赞`、`reportInsight=[约 34 秒, 约 45 秒]`、`reportWallCount=12`、`cardToYearReport=我的年报`、`yearTitle=TRAE-小阳 的 2026 社区年报`、`yearJourney=社区已走过 328 天，你陪它走了 324 天。`、`yearBarMeta=占社区历史的 98.8%`、`yearToast=年度报告已生成，正在下载 PNG`、`yearReport=TRAE社区年度报告-TRAE-小阳.png 1655495 bytes`、`wallGiftActiveTab=为 TA 点一颗星`、`wallGiftPrefill=谢谢你今年在社区里的每一次回复和分享，圣诞快乐。`、`yearLookupError=没有在 TRAE 社区找到「definitely-not-a-user-zzz」…`、`yearLookupTitle=TRAE-小阳 的 2026 社区年报`、`yearResetToForm=true`、`worksPanelShown=true`、`worksCount=7`、`mobileYearTitle=TRAE-小阳 的 2026 社区年报`、`errors=[]`
- 上线审查结果（V3.1，Console 0 error）：首屏原始 898.4 KB → Brotli 226.7 KB（gzip 243.2 KB）；`index` br 36.9 KB / CSS br 9.9 KB / `react` br 63.9 KB / `three` br 115.2 KB；`/..%2fdist-evil/x` → 403、`/%E0%A4%A` → 400、`/assets/not-exist.js` → 404、`POST /` → 405、SPA `/some/route` → 200 html；`/api/user?name=` 与 61 字昵称 → 400、`/api/topic?id=abc` → 400、`/api/avatar?p=//evil.com/x.png` → 400、合法头像仍 200；拆出 `three-*.js` / `react-*.js`；`metaUpdated=true`；分享卡 `TRAE社区圣诞树-TRAE-小阳.png` 1,377,961 bytes（1080×1440）；故事第 5 章统计 `4 天后圣诞`；Esc 分别关闭详情卡 / 故事 / 年报；`errors=[]`
- V4 新功能 E2E（`e2e/run-v4.mjs`）：**92 / 92 项检查通过**，Console 0 error、pageerror 0。覆盖：三步引导与「玩法」重开；挂饰 4 款外框（选雪花 → `.avatar-frame-badge.frame-snow` → Storage `frame:'snow'` → 分享卡外框）；星愿架 6 颗上限链路（新建 / 同人更新 / 取下 / 重挂 / 3/6 计数 / id 唯一 / 满额提示）；我的圣诞档案（挂饰 + 3 条星愿 + 最近生成）；我的年报 3 条 `.year-gift-item`、2 个主题 chip、`.year-share a` 指向活动帖、极光蓝与暖金长图下载且字节不同、晒年报文案复制；故事自动播放 6 秒推进（01/06→02/06）、暂停、空格恢复、末章「自动重播」；作品树 30 条 + 搜索 / 清空 / 无结果 + 最新/最热 + 当前项高亮 + `.works-item.fresh` / `NEW` 新投稿提醒；8 类深链直达与参数保留（`?user=`、`?report=me`、`?archive=1`、`?modal=self`、`?modal=gift&giftUser=`、`?gift=`、`?topic=`、`?story=1` + `utm_source`）；加载遮罩三步 `active` 阶段与淡出后从 DOM 卸载；移动端 390×844 Dock 三列网格、关键按钮 40×40、作品树搜索排序不重叠、故事顶栏不溢出、年报全屏、档案空态
- V4 头像代理修复：`/api/avatar` 的 `AVATAR_HOST` 原为 `/(^|\.)trae\.com\.cn$/i`，而 `letter_avatar_proxy` 字母头像 200 后 URL 仍是 `forum.trae.cn`（不在 `trae.com.cn` 下）→ 被误判 404；改为 `/(^|\.)trae(?:\.com)?\.cn$/i` 后字母头像 200（`image/png` 1,273 bytes），普通头像仍 200，V4 `errors=[]`
- V4 回归复测（最终构建 + 重启服务后）：`run-v2.mjs` 退出码 0、`errors=[]`；`run-v3.mjs` 退出码 0、`errors=[]`；`run-audit.mjs` 退出码 0、`errors=[]`；`check-delivery.mjs` 输出 `ALL DELIVERY CHECKS PASSED`（br/gzip、缓存头、安全头、SPA fallback、400/403/404/405、30 篇投稿 live）
- V4 截图：46 张全部为当前构建重拍（`screenshots/01`–`46`）；`public/og-cover.jpg` 同步由新 `01-desktop-overview.png` 裁切
- **V5 构建**：`npm run check` 通过；`index-DwWMuphT.js` 238.14 KB（gzip 74.19 KB）、`react-CrowJ5J7.js` 221.70 KB（gzip 68.96 KB）、`three-DLET5p1I.js` 511.42 KB（gzip 127.70 KB）、`index-DWivEgsV.css` 79.40 KB（gzip 15.49 KB，含 `styles-yearbook.css`）
- **V5 参与式年报 E2E（`e2e/run-v5.mjs`）**：**39 / 39 通过**，Console 0 error、pageerror 0。覆盖：`?report=me` 五幕初始化；第一幕 7 类痕迹逐个点亮；第二幕换「铃铛」外框（Storage + 徽章 + 日志 `ornamentEdits` 3）与改祝福（「愿代码无 bug，圣诞有光」）；第三幕改 Fire 星愿祝福、标记「年度最想感谢」、打开/关闭送星弹窗后回到第 3/5 幕且状态不丢（无日期星愿显示「更早之前」）；第四幕 summary 证据（281 天 / 37,766 帖 / 福利活动 / Fire 82 次 / 被采纳 10 次）并选 `public:days`；第五幕关键词候选 → 自定义「雪夜赶路人」→ 2027 寄语「明年也要把喜欢的事，认真做完。」→ 暖金实时预览；摘要海报 1080×1440（>300KB）与年度长图 1080×1920（>300KB）下载，`yearReports=2`；复制晒年报文案含关键词/代表数字/寄语/`#圣诞VibeCoding`/`?report=me`；只读 `Fire 的 2026 社区足迹` 无导出/分享区、点星自动预填并展示「已经为 Ta 点亮过一颗星」、关闭后恢复同一只读页；无挂饰空态主 CTA、输入自己昵称仍只读、关闭挂饰弹窗回空态；summary `restricted` 与 503 两种降级均显示提示且只用本机证据；移动端 390×844 五幕逐幕无横向溢出、coarse pointer + `navigator.share` 调起原生分享（PNG File 名/体积/文案校验）
- **V5 回归与交付检查**：`run-v4.mjs` 适配新入口/五幕选择器后 **92/92** 通过；`run-v3.mjs` 适配默认打开「我的年报」与 V5 选择器后退出码 0；`run-v2.mjs`、`run-audit.mjs` 退出码 0、`errors=[]`；`audit-report-race.mjs` 确认 `?report=me` 延迟 2200ms 时 1.2s 不闪空表单、4.7s 正确进入 `TRAE-小阳 的 2026 社区年报`；`check-delivery.mjs` 输出 `ALL DELIVERY CHECKS PASSED`（新增 `/api/user-summary` 空名/非法字符 400、白名单字段、实测 `daysVisited=281` / `postsReadCount=37766` / `source=live`）；`/api/user-summary?name=TRAE-小阳` 实测 `restricted=false`
- **V5 截图与文档**：`screenshots/` 更新为 55 张（替换 `24-my-year-report`、`25-year-report-card`、`26-year-form`、`27-year-lookup`、`29-mobile-year-report`、`40-year-aurora`；新增 `47-act-ornament`、`48-act-stars`、`49-act-footprint`、`50-act-define`、`51-year-summary-poster`、`52-full-data-share`、`53-mobile-act2`、`54-mobile-act4`、`55-mobile-act5`）；`README.md` 与本文档已同步 V5；修复海报长图二维码/页脚越出底框（二维码缩为 92px、说明移至二维码左侧、页脚行上移）、二维码静区按 4 模块计算、第五幕文案「右边的预览」改为「下面的实时预览」、只读足迹点星返回时通过 `reportLookup` 恢复原只读对象
- **V6 构建**：`npm run check` 通过；`index-BAtmexJe.js` 278.02 KB（gzip 84.89 / br 67.48 KB）、`react-iatO0Ots.js` 216.52 KB（gzip 67.21 / br 58.06 KB）、`three-DLET5p1I.js` 499.43 KB（gzip 124.32 / br 102.35 KB）、`index-rWyXEB11.css` 100.85 KB（gzip 18.96 / br 16.29 KB）；服务端实测入口 JS br 传输 74.6 KB、CSS br 18.5 KB
- **V6 纪念册年报 E2E（`e2e/run-v6.mjs`）**：**37 / 37 通过**，0 failed、0 runtime errors（`v6-results.json`）。覆盖：旧日志迁移默认值；纪念册封面；第一幕七类痕迹全亮 `.trace-easter` 彩蛋；`visitedActs` 记录第 2 幕；第三幕 `.thanks-actions` 四动作（生成感谢卡、再点星、查看公开足迹、邀请文案复制含 `?report=me`）、查看足迹后返回仍保留感谢对象；第五幕年度板块/年度颜色 chips（推荐「炉火金 数据推荐」、可切「松针绿」）与 `.annual-picks`；关键词自定义「长情的常青松枝」待久/持久化；第 1/5 幕微卡、关键词卡 1:1 / 4:5 导出与尺寸校验；`microCards=6`、`yearReports=2` 计数分离；第一幕全亮后盖章得到 `all-lit` 隐藏款；带印章的长图 1080×1920 / 摘要 1080×1440 与板块/颜色/页脚/印章布局；放映模式打开定位当前幕、暂停保持、切「快 2.5s」自动到终章、数字键/圆点/←→/Space、`Esc` 仅关放映不关年报；双人对照 intro、空值/自己/查无、8 行 `.compare-row` + 16 条 bar、对照卡、restricted 降级；封面/档案印章徽章；标准款盖章后全亮可升级隐藏款；390×844 第五幕/放映/双人对照三屏无溢出
- **V6 全量回归复跑（最终构建）**：`run-v6.mjs` **37/37**、`run-v5.mjs` **39/39**、`run-v4.mjs` **92/92**（`failures: []`、`errors: []`）、`run-v3.mjs` 输出 JSON `errors: []`（`yearLookupError` 正常）、`run-v2.mjs` 无 FAIL（尾部 2 条为 mock 500 预期资源日志）、`run-audit.mjs` 各检查 true / `errors: []`、`audit-report-race.mjs` early 1.2s 与 late 4.7s 均恢复「我的年报」不闪表单、`check-delivery.mjs` `ALL DELIVERY CHECKS PASSED`（`/api/user-summary?name=TRAE-小阳` → `restricted=false`、`daysVisited=281`、`postsReadCount=37767`、`source=live`；入口 br 传输 74.6 KB）
- **V6 视觉修瑕（均已重拍目检）**：关键词卡按实际 `measureText` 宽度把 7 字自定义关键词从 104px 逐档缩到 ≤48px，不再截成省略号；双人对照卡改成三栏（标签居中最大宽 196、左值右对齐右边界 390 最大宽 246、右值左对齐 690 最大宽 246、VS 居中），数字不再压标签；年度长图「年度板块 · 年度颜色」按剩余宽度 `extraMax` 动态排字并两行同基线，印章中心避让到 `(W-secLeft-44,1440)`，底部页脚上移到 `fy+36/+64/+94` 不压装饰线；摘要海报页脚分隔线与两行文字上移到 1298/1332/1368，留在内框线 1392 之内；实时预览无 `selectedStat` 时 `.preview-stat` 改为显示默认 `effectiveStat` 并标「（默认）」，移动端 `.year-live-preview.has-seal` 给 `.preview-wish` / `.preview-foot` 右侧留出印章安全区（68/72px）
- **V6 截图与文档**：`screenshots/` 归档为 75 张（`56-v6-cover-seal` … `75-v6-summary-poster-seal`，20 张 V6 新增）；`README.md` 与本文档同步至 V6（功能表、目录结构、localStorage、验证记录、阶段 5.10 Prompt / 验收 / 踩坑、文件地图与投稿复核）
- 提醒：**这些数字每天都会涨**，页面上所有数字都由 `stats` / `fetchedAt` / `yearbook.ts` 动态计算，禁止写死。

---

## 1. 复刻前准备

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 工具 | TRAE（SOLO / Builder 均可，能读写文件 + 跑终端 + 内置浏览器预览） | 建议在一个**全新空目录** `TraeXmasTree` 里做，保证制作记录干净 |
| Node | 22+（本次 v22.23.2 / npm 10.9.8） | `node -v` 确认；npm 源 npmmirror 可用 |
| 网络 | 能访问 `forum.trae.cn` | 用于实时接口与离线快照生成 |
| 开发者工具 | 浏览器 + 终端 | 用来 curl 验收、无痕窗口复核 |
| 录屏/截图 | Win+Shift+S、Xbox Game Bar 或 OBS | **从阶段 0 开始就开启**：活动要求每份投稿附 TRAE 制作截图或录屏；这些就是你的活动素材 |
| 时间预算 | 2.5–4 小时（熟练）/ 1 天（首次） | 阶段 0–6 今天可完成，阶段 7 部署 + 投稿 |

> ⚠️ 三个硬约束（写进每轮 Prompt）：
> 1. 不引入 Express/Koa 等后端框架：生产服务器和 Vite 中间件都用 Node 内置 `http`/`fetch`（Node 22 自带）。
> 2. 不生成/不下载任何图片素材：头像来自社区公开头像（走同源代理），其余贴图（光晕、星星、雪地、头像金环）全部 Canvas 2D 程序化绘制。
> 3. forum.trae.cn 只读公开 JSON；控制频率、必须带缓存；不要碰需要登录的接口。

---

## 2. 全流程总览（在 TRAE 里按阶段走）

| 阶段 | 你要让 TRAE 产出什么 | 关键验收 | 预计轮次 |
| --- | --- | --- | --- |
| 0 | 确认总需求、输出实施计划 | 计划覆盖 6 个模块 | 1 轮 |
| 1 | 工程骨架 + `server/api.mjs` 薄代理 + `server.mjs` | `npm run build` 过；`/api/overview`、`/api/tagged`、`/api/user`、`/api/avatar` 200 | 2–3 轮 |
| 2 | 离线快照脚本 + 前端数据层 `lib/api.ts` | `npm run snapshot` 产出 `snapshot.json`；断网仍能显示 | 1 轮 |
| 3 | `scene/TreeScene.ts` 3D 粒子树 + 相机控制 + 雪花星空 | 浏览器看到完整圣诞树（绿树、金灯、彩球、头像、树顶星） | 3–5 轮（重点打磨） |
| 4 | 交互：射线拾取/详情卡、作品树、我的挂饰弹窗、分享卡、音效 | 点树顶星弹卡、`TRAE-小阳` 挂上树、分享卡下载、作品树空态 | 3–5 轮 |
| 5 | 玻璃拟态 UI、图例、Dock、Toast、响应式 | 1440 宽 + 390 宽截图都好看 | 2 轮 |
| 5.5 | **V2 升级**：5.5A 冬夜极光视觉系统 → 5.5B 极光/光斑/礼盒/星愿星/故事机位 → 5.5C 故事导览、为 TA 点一颗星 + 送星卡、社区年报、社区人格、分享卡 V2 | 见「阶段 5.5 的 V2 验收清单」；这是回应「前端太简陋、功能要有价值有感情」的升级轮 | 3–5 轮（重点打磨） |
| 5.6 | **V3 升级（年报丰富版）**：社区年报增强（年进度/圣诞倒计时/社区换算/7 日日均/秒级节奏/活跃伙伴头像墙）→ 我的年度报告（双 Tab + 昵称查询）→ 1080×1920 长图导出 → 挂饰卡入口 | 见「阶段 5.6 的 V3 验收清单」；这是回应「这个圣诞树有类似年度报告的功能吗 → 再丰富点」的升级轮 | 2–3 轮 |
| 5.7 | **V3.1 上线质量优化**：Brotli/gzip + immutable 缓存 + 拆包 → 静态/API 安全与参数校验、头像域名与大小白名单 → 去常驻 `preserveDrawingBuffer`、手机 PR≤1.5、rAF 悬停节流、`prefers-reduced-motion` → 超时/并行恢复/可见性刷新/Esc/tooltip 防溢出 → 故事文案与动态 meta/OG | 见「阶段 5.7 的验收清单」；这是回应「再审查一遍项目，还有什么可以优化的」的一轮 | 1 轮 |
| 5.8 | **V4 前端 / 功能 / UI 体验升级**：A 首次访问引导 + 加载三步 → B 移动端三列 Dock + 触控热区 + 小字对比度 + 图例持久化 → C 最多 6 颗星愿与星愿架 → D 作品树高亮 / 搜索 / 排序 / 新投稿提醒 → E 分享深链 + URL 同步 + 我的圣诞档案 → F 故事自动播放 + 4 款挂饰外框 → G 年报传播闭环 + 极光蓝/暖金长图主题 → H 全量回归 + 重拍 46 张截图 + 文档同步 | 见「阶段 5.8 的验收清单」；这是回应「前端太简陋 / 功能要有价值有感情 / 再审查一遍项目，前端功能 UI 逐个执行」的一轮 | 3–4 轮（建议 A+B → C+D+E → F+G → H） |
| 5.9 | **V5 参与式年报 2.0 + 年度报告审查修复**：本机行为日志 `journal.ts` → `/api/user-summary` 公开足迹 → 五幕参与式年报（痕迹 → 就地改挂球 → 星愿与年度感谢 → 公开足迹证据选代表数字 → 自定义关键词/2027 寄语/实时预览）→ 带二维码的长图 + 3:4 摘要海报 + 原生分享 → 只读 TA 足迹/空态/竞态/累计口径修复 → V5 39 项 E2E + 全量回归 + 55 张截图 + 文档同步 | 见「阶段 5.9 的验收清单」；这是合并「年度报告流程审查（对标 B 站/QQ/网易云/Spotify/小红书/支付宝）」与「用户要参与、有交互有感情，不要直接甩数据」的一轮 | 2–4 轮（建议 日志+summary → 五幕 → 海报/只读/回位 → 回归与文档） |
| 5.10 | **V6 纪念册年报（对照主流年度报告逐项补差距）**：`YearCinema` 全屏放映（6 屏/自动推进/暂停/三档速度/进度点键盘）→ 每幕 4:5 微卡片 + 第五幕 1:1 / 4:5 关键词卡 → `SealBadge` 2026 年报印章（标准款 + 七类痕迹全亮隐藏款 + 彩蛋 + 档案徽章）→ 第五幕年度之最五项（年度板块 / 年度颜色 / 五项汇总）→ 第三幕感谢四动作 + 感谢卡 + `#year-compare` 双人公开足迹对照（8 项/对照卡，明确不是联合年报）→ 纪念册视觉升级 → V6 37 项 E2E + 全量回归 + 新增 56–75 共 20 张截图 + 文档同步 | 见「阶段 5.10 的 V6 验收清单」；这是回应「对比 B 站 / QQ / 网易云 / Spotify / 小红书 / 支付宝年度报告，还有哪些差距 → 同意，逐个执行」的一轮；数据诚实边界见 5.10 表格 | 3–5 轮（建议 数据结构+印章 → 微卡/海报 → 放映与对照 → 视觉与回归文档） |
| 5.11 | **V8 公开样本比对与年度称号**：采集 forum.trae.cn 公开用户目录 1,986 位年度活跃样本 → `/api/user-summary` 返回样本内百分位/排名 → 第四幕证据卡百分位行 → 8 个年度称号 + 「？？？」盖章揭晓 | 见阶段 5.11；样本口径与隐私边界必须写清 | 2–3 轮 |
| 5.12 | **V7→V9 前端打磨**：宽屏纪念册跨页 → B 站实机体验落地（数值拟物换算 / 「2026 的时刻」闪回 / 年度藏品预览弹层 / 放映数字滚动） | 见阶段 5.12 与 `docs/Bilibili2026FieldNotes.md` | 2–3 轮 |
| 5.13 | **V10 UI 风格对齐 trae.cn**：全站近黑 + 荧光绿设计系统，圣诞树本体保持原样 | 见阶段 5.13；桌面对照 trae.cn 首页/下载页截图 | 1–2 轮 |
| 5.14 | **V11 圣诞树重构**：调研 GitHub 高星 3D 圣诞树后整体重写 `TreeScene.ts` 为「午夜深林 · 香槟金」 | 见阶段 5.14；树体/灯带/Bloom/3D 树顶星/机位全面验收 | 2–3 轮 |
| 5.15 | **V12 挂饰改版**：主题帖装饰球全部换成礼盒 / 苹果 / 圣诞帽（`InstancedMesh`，7 个 draw call） | 见阶段 5.15；三类造型清晰可辨且作品树模式同步变淡 | 1–2 轮 |
| 5.16 | **V13 入馆问卷与 TRAE宝**：首次进入全屏 5 题问卷（每题可跳过、判词、6 种观展身份、「？？？」揭晓）→ 答完解锁「我的年报」判词卡 / 封面观展身份 / 预填关键词与 2027 寄语；TRAE宝 4 张立绘用本机 ComfyUI Qwen-Image-2.1 生成；附上游 502 时本人资料缓存兜底 | 见阶段 5.16；桌面/手机全流程 + 跳过刷新 + 年报锁定/解锁 + Console 0 error | 2–3 轮 |
| 5.17 | **V14 终端启动 · 从 0 共建 · 转场动效**：`BootTerminal` 代码风格逐行启动 + 输入社区名称回车入列，CRT 断电退场接首访问卷；`TreeScene.startGrowth()` 用 `uGrow` 让树自下而上长出（针叶 / 灯串 / 7 层底衬 / 挂饰 / 树顶星），`lib/cobuild.ts` 记录本机共建足迹并在顶栏与生长横幅展示；补齐终端 / 画布苏醒 / HUD / 选项 stagger / 按钮回弹与 reduced-motion 降级；深链不阻塞、跳过问卷不再叠旧引导 | 见阶段 5.17；桌面 + 手机两套回归 `ERRORS []`，截图 126–138 | 2–3 轮 |
| 5.18 | **V15 官方海报启动页 · 共建双路径与点亮弹幕**：BootTerminal 重写为 TRAE 官方「圣诞限定 Vibe Coding 12.21–12.25」主视觉（黑底点阵 + 标题 + 像素圣诞帽 + `tree.js` 逐字高亮 + SVG 像素树 + 活动奖品）；顶栏徽章改为共建面板入口，拆出 01 社区发帖（真实投稿挂苹果）与 02 页面点亮（每次点亮 3 条弹幕飘过 + 累计束光）；发帖数统一取 `tag.topicCount`；**V15.1 再删日期与奖品、改用 `PosterCodeArt.tsx` 代码字符树 / 帽** | 见阶段 5.18；桌面 / 手机回归 `ERRORS []`，截图 139–154 | 1–2 轮 |
| 6 | 端到端验证（curl + 手工清单 + Puppeteer） | 见 §6 验收清单 | 1–2 轮 |
| 7 | 部署拿到公开体验地址 + 社区发帖 + 抖音视频 + 表单 | 见 §7–§9 | — |

**使用提示**：每个阶段把下面代码块里的 Prompt 粘贴给 TRAE，把它当作「一个独立小任务」；等它改完，先跑该阶段的验收命令/页面，再进入下一阶段。不要一次性把所有阶段丢给 TRAE（容易漂移、返工）。

---

## 3. 分阶段 Prompt（直接复制粘贴）

### 阶段 0｜总需求（第一轮先发这个）

```text
我要参加 TRAE 社区「圣诞 VibeCoding」活动，做一个可以公开展示的 Web 互动作品《TRAE 社区圣诞树》——一棵由 TRAE 社区（forum.trae.cn）真实公开数据长出来的 3D 粒子圣诞树。请先阅读需求、输出实施计划（按模块拆任务、列出文件清单和验收方式），我确认后再分步实现。

【技术栈（硬约束）】
- Vite 7 + React 19 + TypeScript + three（OrbitControls 用 three/examples/jsm/controls/OrbitControls.js）
- 后端只用 Node 22 内置模块（http / fetch），不引入 Express/Koa/axios
- 图标用内联 SVG，不使用 emoji 或图标库；不引入 UI 框架，手写 CSS
- 不生成/下载任何图片素材：头像来自社区公开头像（走同源代理），其余贴图（光晕、星星、雪地、头像金环）全部用 Canvas 2D 程序化绘制

【数据源（只读 forum.trae.cn 公开 JSON，无 CORS 头，必须由同源 /api 代理转发）】
1) GET https://forum.trae.cn/about.json
   - about.stats: users_count / posts_count / topics_count / likes_count / active_users_30_days / users_last_day / posts_last_day / likes_last_day / users_7_days / posts_7_days / likes_7_days / site_creation_date
   - users[]: 活跃用户列表，每项含 id/username/name/title/avatar_template（形如 /user_avatar/forum.trae.cn/xxx/{size}/5101_2.png）
2) GET https://forum.trae.cn/tag/138-tag/138.json  ← 注意路径格式是 /tag/{slug}/{id}.json，#圣诞VibeCoding 的 slug=138-tag、id=138
   - topic_list.topics[]: id/title/slug/posts_count/reply_count/created_at/excerpt/views/like_count/last_poster_username/category_id
   - topic_list.tags[0]: name/topic_count（活动刚开始可能为 0 帖，需做空态）
3) GET https://forum.trae.cn/u/{encodeURIComponent(昵称)}.json
   - user: username/name/title/avatar_template/trust_level/badge_count/time_read（秒）/created_at/last_seen_at/gamification_score/profile_view_count
   - 注意：没有 post_count/likes_received 等字段，不要编造；加入天数用 created_at 计算
4) GET https://forum.trae.cn/t/{id}.json
   - post_stream.posts[0]: username/name/avatar_template（发帖人）；另含 title/posts_count/reply_count/views/like_count/created_at/category_id
5) 头像 URL 会 302 重定向到 trae-forum-cdn.trae.com.cn；代理必须跟随重定向，且限制只允许 /user_avatar/、/letter_avatar_proxy/、/user_avatar_proxy/、/avatars/ 前缀，防目录穿越
6) GET https://forum.trae.cn/categories.json → 递归收集 category_list.categories 的 id→name，用于给帖子显示板块名

【后端 API 规格（同源 /api，带内存缓存与 stale 兜底）】
- GET /api/overview：统计 + users 前 12 位（avatar 改写成 /api/avatar?p=<encodeURIComponent(path)>&size=96），缓存 120s
- GET /api/tagged（可带 ?tag=138-tag/138）：投稿列表按 created_at 倒序，映射成 camelCase（id/title/slug/postsCount/replyCount/createdAt/excerpt/views/likeCount/lastPoster/category/url），附带 tag 对象与 activityUrl=https://forum.trae.cn/t/topic/615886、categoryUrl=https://forum.trae.cn/c/10-category/10，缓存 45s
- GET /api/topic?id=123：单帖详情 + 发帖人 poster{username,name,avatar} + 板块名，缓存 180s
- GET /api/user?name=xxx：公开资料整形（username/name/title/avatar/joinedAt/joinedDays/trustLevel/badgeCount/readHours/score/profileViews），校验非法字符返回 400，上游 404 返回 404；缓存 300s
- GET /api/avatar?p=/user_avatar/...：代理图片，校验前缀白名单，跟随重定向，返回原 content-type，Cache-Control 24h
- GET /api/health：{ok:true,time}
- 上游失败：优先返回过期内存缓存（source:"stale-cache"），再不行读 src/data/snapshot.json 对应字段；都没有返回 502 JSON
- JSON 响应带 fetchedAt（ISO）、source（live / stale-cache / snapshot）

【数据 → 视觉映射（全站唯一口径，放在 src/lib/format.ts 的 computeScale(stats)）】
- 注册用户 users → 针叶粒子：needles = clamp(round(users/10), 2000, 26000)
- 点赞 likes → 灯串光点：lights = clamp(round(likes/100), 1000, 14000)
- 主题帖 topics → 装饰球：balls = clamp(round(topics/1000), 30, 160)
- 帖子+回复 posts → 雪花：flakes = clamp(round(posts/250), 800, 9000)
- 近 30 天活跃 active30 → 天空亮星：stars = clamp(round(active30/100), 40, 400)
- about.users 前 12 位 → 头像挂球（真实头像 + 金色圆环）
- #圣诞VibeCoding 每篇投稿 → 1 颗金色作品挂球（最多 30 颗）
- 粉丝昵称查询成功 → 树上 1 颗「我的头像挂饰」
- 树顶星 → 点击弹社区总览卡
- 返回对象还要带 ratios（如 "1:10"）供图例显示，图例和 3D 场景必须共用同一个 computeScale

【功能需求】
A. 3D 场景（src/scene/TreeScene.ts，纯 three，不用 react-three-fiber）
   - 冷杉轮廓 6 层裙边：radius(t)=3.35*(1-t)^1.04*(1-0.44*fract(t*6))*0.98+0.06，t∈[0,1]，y=0.55+8.2t
   - 针叶 Points 自定义 ShaderMaterial（aColor/aPhase/aSize，随时间微闪，顶点色绿色系 hsl(hue 0.30-0.345, sat 0.78-0.98, light 0.11-0.37)，约 2% 霜白尖端），NormalBlending、depthWrite false、含 tonemapping/colorspace chunk
   - 灯串沿螺旋线（10.5 圈）分布 + 装饰球微光，合并为一个加色混合 AdditiveBlending 的 Points（暖金 80%、红/冰蓝/白各约 5-7%），闪烁效果；装饰球用 InstancedMesh（半径 0.14，scale 0.74-1.24，6 色：金/红/冰蓝/粉/奶油/紫）
   - 12 个头像精灵：Canvas 2D 画 256×256 金色渐变圆环 + 圆形裁剪头像（带首字兜底），/api/avatar 同源加载；放在树面前半弧、半径 treeRadius(t)+0.3，scale 0.56
   - 树顶星：Sprite 5 角星 Canvas 贴图（toneMapped:false，NormalBlending）+ 大光晕 Sprite（Additive）+ PointLight
   - 雪花 ShaderMaterial Points（数量=flakes，mod 循环下落 + 左右漂移 + 闪烁，范围约 x±14 y 0-18 z±10）
   - 远景暗星 560 颗 + 亮星 stars 颗（加色混合 shader 闪烁）
   - 雪地光晕 Plane + 雾 FogExp2(0x050a16, 0.026) + HemisphereLight/DirectionalLight/PointLight
   - 相机 PerspectiveCamera(42°)，位置约 (0,6.6,18)，target (0,4.95,0)；OrbitControls 开 damping、enablePan=false、minDistance 7.5、maxDistance 34、minPolarAngle 0.62、maxPolarAngle 1.62、autoRotate speed 0.5；按视口宽高比自动算最小距离保证手机竖屏也能看到整棵树
   - 提供方法：setOverview(overview)（可重复调用重建树与天气，幂等）、setTopics(tagged)、setUserOrnament(profile, blessing)、setWorksMode(on)、focusTopic(id)、focusMyOrnament()、resetView()、triggerLightsUp()、capture()（renderer.render 后立刻 toDataURL；阶段 5.7 会把常驻 preserveDrawingBuffer 改为 false）、dispose()
   - 状态：worksMode 切换时用 modeMix 平滑过渡（0.5s 左右）：针叶/灯串/装饰球/头像变暗到 0.2 左右，作品金球放大脉冲高亮
   - 粒子全开时控制性能：frustumCulled=false、DPR=min(devicePixelRatio,2)、InstancedMesh 渲染装饰球

B. 交互
   - Raycaster 拾取：头像精灵、作品金球（球体+光晕都可点）、我的挂饰、树顶星；拖动超过 6px 不算点击；悬停光标变 pointer + DOM tooltip + 目标放大 1.18 倍
   - 点击空白处关闭详情卡
   - 点击挂饰：底部中央弹出玻璃拟态详情卡（类型：卡片 kicker / 标题 / 内容 / 按钮）
   - 作品详情卡：懒加载 /api/topic?id= 显示发帖人头像+昵称、板块 chip、回复/浏览/点赞/发布时间四宫格、「打开社区原帖」按钮（新标签页）

C. 页面 UI（用中文，深色夜空 + 金色点缀 + 玻璃拟态，字体 system-ui/PingFang SC/Microsoft YaHei）
   - 顶栏左：内联 SVG 小圣诞树徽标 + 标题「TRAE 社区圣诞树」+ 副标题「一棵由 TRAE 社区真实数据长出来的树」；顶栏右：数据源 pill（实时数据/缓存数据/离线快照）+ 更新于 HH:mm + 刷新按钮（刷新时图标旋转、调两路接口并 toast）
   - 左下「数据如何变成树」图例（5 行：色点 + 元素名 + 社区数值 + 比例胶囊 + 底部说明）；可关闭，关闭后左下显示「数据怎么变成树？」按钮打开
   - 底部 Dock：金色主按钮「点亮全树」+ 分段切换「年度数据树 / 作品树 · N」+「挂上我的名字 / 我的挂饰」；Dock 上方一行小提示「拖动旋转 · 滚轮缩放 · 点击树上的头像球、金色挂球和树顶星」
   - 作品树面板（仅作品树模式显示，右侧 332px 玻璃面板）：标题「圣诞 VibeCoding · 作品树」+ 副标题（每 75 秒刷新）+ 关闭按钮；无投稿时展示空态：金色挂球 SVG + 标题「这棵树还在等第一颗作品挂球」+ 说明 + 两个按钮「看活动规则 ↗」「去『案例与作品』发帖 ↗」+ 小字「挂球每 75 秒自动刷新（切回页面会立即补一次）；发帖后不用改代码，树会自己长出来」；有投稿时显示数量胶囊 + 编号列表（标题、板块·时间·回复·赞），点击列表项让镜头飞到对应金球并打开详情卡
   - 我的挂饰弹窗：输入社区昵称（可给 3 个活跃用户快捷 chip）→ 查询 → 预览卡（头像/昵称/@handle/头衔/四宫格：加入天数、阅读小时、徽章、社区积分）→ 祝福输入（上限 40 字、计数、默认「圣诞快乐，愿社区的光一直亮着。」）→「挂上圣诞树」→ 树上生成头像挂球 + 镜头飞过去 + 打开「我的挂饰」详情卡 + localStorage 记忆（key: trae-xmas-ornament-v2，存 {username,blessing}；刷新后自动重新查询恢复）；查不到/格式错/网络错分别给中文提示
   - 我的挂饰详情卡：头像（金环）、昵称、@handle、头衔、足迹行、「生成分享卡 PNG」+「更换挂饰」按钮；祝福以金色左边框引用块显示
   - 分享卡（1080×1440 PNG，src/lib/shareCard.ts）：深夜渐变+星点+柔光；上方 968×830 圆角框展示 capture() 的树画面（横屏截图 cover 裁切、竖屏 contain）；下方金色大标题「TRAE 社区圣诞树」+ 副标题「2026 圣诞 VibeCoding · 我的社区挂饰」；头像（同源 /api/avatar，加载失败画首字）+ 昵称 + 「@handle · 头衔」+「加入社区 N 天 · 阅读 N 小时 · 徽章 N 枚」；祝福引用（最多两行、金色竖条）；页脚「数据截至 YYYY/MM/DD · 来自 forum.trae.cn 公开统计」+「TRAE 社区 · 2026 圣诞」；用 canvas.toBlob 下载文件 `TRAE社区圣诞树-{安全昵称}.png`
   - 点亮全树：触发 burst（灯串亮度/尺寸爆发 + 树顶星放大 + 雪花加速，约 3 秒衰减）+ 一段 Web Audio 合成的 5 音铃铛琶音（不加载音频文件）+ toast「圣诞快乐，全树点亮！」
   - 首次加载全屏遮罩：「正在把 TRAE 社区的数据挂上圣诞树…」+ 数据摘要；数据加载完淡出
   - 数据来源降级：前端 fetch /api/* 失败时回退 import 打包进 bundle 的 src/data/snapshot.json
   - 后台轮询：每 75 秒静默刷新 /api/tagged（页面隐藏时跳过；帖子数量/首尾 id 不变就不 setState）

【目录结构约定】
TraeXmasTree/
  index.html / package.json / tsconfig.json / vite.config.ts / server.mjs / README.md
  server/api.mjs
  scripts/fetch-snapshot.mjs
  src/main.tsx / App.tsx / styles.css / types.ts
  src/scene/TreeScene.ts
  src/components/{TreeCanvas,Legend,WorksPanel,OrnamentCard,MyOrnamentModal}.tsx
  src/lib/{api,format,shareCard,audio}.ts
  src/data/snapshot.json

【验收标准】
1. npx tsc --noEmit 0 错误；npm run build 成功
2. npm start 后访问 http://localhost:5178 能看到完整圣诞树（不是黑屏/报错），顶栏显示「实时数据」
3. /api/overview、/api/tagged、/api/user?name=TRAE-小阳、/api/avatar 全部 200；不存在的昵称 404
4. 点击树顶星/头像球/作品球有详情卡；「挂上我的名字」用真实昵称能挂上树并生成分享卡
5. 手机 390×844 打开布局正常

请先给我实施计划（模块顺序、每步涉及文件、每步如何验证），不要写代码；我确认后再按阶段推进。
```

**验收**：TRAE 给出的计划应覆盖「代理 → 快照 → 场景 → 交互 → UI → 验证」且顺序合理。若它想上 react-three-fiber、写死数字、用 emoji 做图标或加 Express——直接指出按上面的硬约束改。

---

### 阶段 1｜工程骨架 + 薄代理

```text
按计划开始阶段 1：
1) 初始化 Vite 7 + React 19 + TS 工程（package.json 脚本：dev / build / typecheck / preview / start / snapshot；devDependencies：vite、@vitejs/plugin-react、typescript、@types/react、@types/react-dom、@types/three；dependencies：react、react-dom、three）。tsconfig 用 strict、moduleResolution bundler、resolveJsonModule true、jsx react-jsx、noEmit true。
2) 写 server/api.mjs（ESM，导出 handleApi(req,res)、buildOverview、buildTagged、buildTopic、buildUser、buildSnapshot、avatarUrl、DEFAULT_TAG_PATH='138-tag/138'、ACTIVITY_TOPIC_URL、ACTIVITY_CATEGORY_URL）：
   - 用 fetch + AbortController（9 秒超时），带 User-Agent；
   - 内存缓存：Map<key,{at,data}> + TTL（overview 120s / tagged 45s / topic 180s / user 300s / categories 3600s）；请求失败时回退 stale 缓存并标记 source:'stale-cache'；
   - /api/avatar 只允许前缀 /user_avatar/、/letter_avatar_proxy/、/user_avatar_proxy/、/avatars/，禁止 '..'、禁止 '//' 开头，跟随重定向，检查 content-type 以 image/ 开头，缓存头 24h；
   - 所有 JSON 响应带 cache-control: no-store；
   - 所有字段按阶段 0 的规格做 camelCase 整形，注意 about.json 的 users[].name 可能为空要回退 username；头像 avatarUrl 统一写成 /api/avatar?p=<encodeURIComponent(path)>。
3) 写 vite.config.ts：react 插件 + 自定义插件在 configureServer 和 configurePreviewServer 里把 /api/* 交给 handleApi（其他请求 next()）。
4) 写 server.mjs：Node 内置 http 服务器，托管 dist/ 静态资源（正确 MIME、SPA 回退到 index.html、路径穿越返回 403），/api/* 交给 handleApi，端口 process.env.PORT || 5178，监听 0.0.0.0。

完成后请自己运行：npx tsc --noEmit；并用 node 直接调 buildOverview()/buildUser('TRAE-小阳')/buildTagged('101-tag/101') 验证字段。
```

**验收命令**（起服务后）：

```powershell
curl.exe -s http://localhost:5178/api/health
curl.exe -s http://localhost:5178/api/overview          # source=live，stats 数字非 0，users 12 位
curl.exe -s http://localhost:5178/api/tagged            # tag.name=圣诞VibeCoding，topics 可能是空数组
curl.exe -s "http://localhost:5178/api/user?name=TRAE-%E5%B0%8F%E9%98%B3"
curl.exe -s -o NUL -w "%{http_code} %{content_type}`n" "http://localhost:5178/api/avatar?p=%2Fuser_avatar%2Fforum.trae.cn%2Ftrae-%E5%B0%8F%E9%98%B3%2F96%2F5101_2.png"
curl.exe -s -o NUL -w "%{http_code}`n" "http://localhost:5178/api/user?name=definitely_not_a_user_xyz_123"   # 404
```

**期望**：`TRAE-小阳` 返回 title=TRAE官方运营、joinedDays≈324、badgeCount=13、readHours≈212、score≈10254（数值随时间变化属正常）。

**本阶段实测踩坑**：
- `/tag/138-tag.json` 是 404，必须用 `/tag/138-tag/138.json`（slug/id 两段式）。
- 头像 URL 直接请求是 302，`curl -s -o NUL` 不跟随时是空文件——代码里 `redirect:'follow'` 才行；浏览器里 `<img>` 能自动跟随，但**画进 Canvas** 必须走同源 `/api/avatar`，否则 canvas 被跨域污染，`toBlob` 抛 SecurityError。
- about.json 的 `users[]` 里部分用户没填 `name`，显示时要回退 `username`。

---

### 阶段 2｜离线快照 + 前端数据层

```text
阶段 2：
1) scripts/fetch-snapshot.mjs：import buildSnapshot，把 {overview:{fetchedAt,source:'snapshot',stats,users}, tagged:{fetchedAt,source:'snapshot',tag,topics,activityUrl,categoryUrl}} 写入 src/data/snapshot.json（pretty 2 空格）；buildTagged 失败时 tagged 用 tag={id:138,name:'圣诞VibeCoding',path:'138-tag/138',topicCount:0}、topics=[] 兜底，不能让脚本崩溃。
2) 在 package.json 加 "snapshot": "node scripts/fetch-snapshot.mjs"，立即执行生成 snapshot.json 并打印 users / topics / taggedTopics 数量。
3) src/types.ts 定义全部接口（OverviewStats、CommunityUser、Overview、TaggedTopic、TaggedResult、TopicDetail、UserProfile、PickData（kind: 'avatar'|'topic'|'me'|'star' 的联合类型）、ViewMode）。
4) src/lib/api.ts：getJson（AbortController 9s）；fetchOverview/fetchTagged 先请求同源 /api/*，HTTP 非 2xx 或字段缺失就回退 import 进来的 SNAPSHOT；fetchTopicDetail(id) 失败返回 null；lookupUser(name) 返回 {ok:true,profile} | {ok:false,error:'not_found'|'bad_name'|'network'}（404→not_found，400→bad_name）。
完成后运行 npm run snapshot 与 npx tsc --noEmit。
```

**验收**：`src/data/snapshot.json` 存在且 overview.stats.users 是合理的大数字；`tagged.topics` 为 `[]` 不报错。

---

### 阶段 3｜3D 粒子圣诞树场景

```text
阶段 3：实现 src/scene/TreeScene.ts（单文件类，构造参数 container:HTMLElement, callbacks:{onSelect(data):void; onHover(data|null,x,y):void; onBackgroundClick?():void}）。所有数值按阶段 0 的映射口径，并通过 computeScale(stats) 取数量。

关键实现细节：
- 渲染器：antialias、alpha:false、preserveDrawingBuffer:true（阶段 5.7 改为 false）、powerPreference:'high-performance'、setPixelRatio(min(dpr,2))（阶段 5.7 对粗指针设备降为 1.5）、outputColorSpace=SRGBColorSpace、toneMapping=ACESFilmicToneMapping、exposure 1.06；背景色 0x050a16，FogExp2(0x050a16, 0.026)；容器填满，domElement 宽高 100%、touchAction:'none'；用 ResizeObserver 自适应并在视口过窄时自动把相机推远到能看见整棵树（baseDistance = max(6.3/tan(fov/2), 4.6/(tan(fov/2)*aspect), 15.8)+1.2）
- 树的几何：TREE_BASE_Y=0.55、TREE_H=8.2、TREE_R=3.35、TIERS=6；treeRadius(t) 见阶段 0
- 针叶：自定义 ShaderMaterial（顶点属性 aColor/aPhase/aSize；uniforms uTime/uPR/uDim/uBurst）；gl_PointSize=aSize*uPR*(380.0/max(1.0,-mv.z))*(1+0.14*uBurst)；颜色乘 (0.96+0.22*tw+0.28*uBurst)；片元 smoothstep 圆形柔边 + alpha*uDim，最后加 #include <tonemapping_fragment> 与 #include <colorspace_fragment>；NormalBlending、transparent、depthWrite false
- 灯串：沿螺旋线 theta=f*10.5*2π+0.6，t=0.04+f*0.91，半径 treeRadius(t)+0.11±0.05 采样 lights 个点；颜色调色板 [{#ffc65a,0.80},{#ff5d5d,0.07},{#66d9ff,0.07},{#fff4d6,0.06}]；尺寸 0.085+rand*0.085；把装饰球位置的微光点追加进同一组（尺寸 0.2+rand*0.1）
- 加色光点 ShaderMaterial：gl_PointSize=aSize*uScale*uPR*(300.0/max(1.0,-mv.z))*(0.9+0.25*tw+0.9*uBurst)；vColor=aColor*(0.5+0.72*tw+1.5*uBurst)；片元 pow(smoothstep(0.5,0.0,d),1.9)；AdditiveBlending、depthWrite false、含 tonemapping/colorspace chunk
- 装饰球：InstancedMesh(SphereGeometry(0.14,18,14), MeshStandardMaterial({color:0xffffff, roughness:0.3, metalness:0.25}))，balls 个，颜色用 InstancedMesh.setColorAt 从 [#ffc14d,#e94b4b,#3fc6f5,#f07ac2,#ffe9b8,#9a7bff] 里挑；位置 t=0.07+rand*0.84、半径 treeRadius(t)*0.97+0.16、scale 0.74+rand*0.5；frustumCulled=false
- 头像球：overview.users 前 12 位，沿树面前半弧 theta=-1.25+2.5*((i*0.6180339887+0.17)%1)，t=0.2+0.6*i/(n-1)，半径 treeRadius(t)+0.3；makeAvatarSprite(url,fallbackName,scale)：256×256 Canvas 2D 画金色渐变外发光圆环(lineWidth 13、shadowBlur 22) + 圆形裁剪头像（新 Image 加载 /api/avatar 成功后重绘；失败/加载前画渐变底 + 名字首字）；CanvasTexture 的 colorSpace=SRGBColorSpace；Sprite scale 0.56
- 树顶星：位置 y=treeY(1)+0.55；大光晕 Sprite（glow 径向纹理、颜色 0xffcf6e、opacity 0.75、Additive、depthTest false、scale 5.2、renderOrder 4）+ 五角星 Canvas 贴图 Sprite（toneMapped:false、NormalBlending、depthTest false、scale 2.0、renderOrder 5）；另加 PointLight(0xffd27a, 26, 28, 1.8) 在 (0,9.0,1.6)
- 雪花：数量 flakes，ShaderMaterial：fall=mod(p.y - uTime*(0.55+aSeed*0.95)*uSpeed, 18.0)；p.y=0.15+fall；x+=sin(uTime*0.45+aSeed*37)*1.0；z+=cos(uTime*0.32+aSeed*23)*0.55；区域 x±14、y0-18、z≈-9..11；NormalBlending、depthWrite false
- 亮星：数量 stars，半球分布半径 40-68，加色光点 shader（uScale 2.4），暖金 55% / 冰蓝 45%；另加 560 颗暗淡远景星 PointsMaterial(size 0.34, opacity 0.6)
- 雪地：46×46 平面旋转 -90°，Canvas 径向渐变纹理（中心 rgba(155,186,255,0.46) → 透明），AdditiveBlending、depthWrite false
- 拾取对象（userData.pick 存 PickData，userData.scope 区分 'tree'/'topic'/'me'，userData.baseScale 存基准缩放）：头像 sprite、树顶星 sprite 与光晕、作品金球与光晕、我的挂饰头像与光晕
- setTopics(result)：先清空 topicsGroup 并释放，再为 result.topics.slice(0,30) 各建一颗金球：t=0.14+0.7*((i*0.6180339887+0.33)%1)、theta=i*2.399963+0.55、半径 treeRadius(t)*1.03+0.34；Mesh(SphereGeometry(0.23,24,18), MeshStandardMaterial({color:0xffb347,emissive:0xff9d2e,emissiveIntensity:0.85,roughness:0.22,metalness:0.55})) + 金色光晕 Sprite(scale 1.45, opacity 0.8, Additive)；若 overview 还没到就暂存 pendingTopics
- setUserOrnament(profile,blessing)：清掉旧挂饰；位置 t=0.30、theta=0.62、半径 treeRadius(t)*0.98+0.52；Group 里放光晕(scale 3.4,opacity 0.55)+头像 Sprite(scale 0.96)，金色圆环；镜头飞到它
- 镜头飞行：startFly(camPos,target) 后每帧 lerp（k≈dt*3.8，1.6 秒内完成），飞完恢复 autoRotate=!worksMode；controls 的 start 事件取消飞行
- 动画循环：uniforms.uTime 更新；modeMix 向 worksMode 目标做指数趋近（dt*4.5）；变暗系数：针叶 uDim→0.2、灯串→0.18、装饰球 material.opacity→0.2、头像 material.opacity→0.26、亮星 uDim→0.35；burst 每帧减少 dt*0.33；星星缩放/光强随 sin 脉动和 burst；作品金球 y 轴上下浮动 0.05、scale 1+0.18*mix+0.04*sin；装饰球 emissiveIntensity=0.72+0.48*mix；光晕 opacity=0.7+0.3*mix
- 事件：pointerdown 记录位置时间；pointerup 若位移≤6px 且≤550ms 则 getPick(ev) → onSelect 否则 onBackgroundClick；pointermove 且 ev.buttons 为 0 时 getPick → setHover（目标 scale=baseScale*1.18，光标 pointer/grab）→ onHover；pointerleave 清空
- capture()：renderer.render(scene,camera) 后返回 renderer.domElement.toDataURL('image/png')
- dispose()：取消 raf、断 ResizeObserver、移除监听、controls.dispose、遍历释放几何/材质、释放共享纹理、renderer.dispose、移除 canvas

注意：setOverview 必须幂等（刷新数据时清空 treeGroup/weatherGroup 重建，保留 topicsGroup/meGroup）；重建时 pickables 里只清 scope==='tree' 的。

先只实现并接入最小 React 壳（TreeCanvas.tsx + main.tsx + 空 App），能 npm run build && npm start 在浏览器看到完整圣诞树即可；交互下一阶段做。
```

**验收**：打开 `http://localhost:5178` 应看到：深蓝星空背景、中央绿色粒子冷杉（6 层裙边轮廓）、暖金色螺旋灯串、彩色装饰球、12 个金环真实头像、发光金色五角星树顶、飘雪、雪地光晕、底部 Dock/左下图例占位。手机宽度 390 下整棵树不被裁切。

**调色小贴士**（本次实跑总结）：如果树看起来「发白、像圣诞树形状的棉花糖」——降低针叶 HSL 亮度上限（light ≤ 0.37）、把灯串尺寸降到 0.085–0.17、把灯串颜色乘数从约 1.3 降到约 0.7；如果树顶星发灰——`toneMapped:false` 并改用 NormalBlending；如果装饰球像塑料大球——把球半径从 0.185 降到 0.14、metalness 0.38→0.25、环境主光强度 1.55→1.15。

---

### 阶段 4｜交互：详情卡、作品树、我的挂饰、分享卡

```text
阶段 4（在已有 App.tsx 壳上补全，可拆成 4A/4B 两轮）：

4A）App 状态机 + 详情卡 + 图例 + Dock + 顶栏
- App 状态：overview、tagged、selected:PickData|null、hover:{data,x,y}|null、mode:'data'|'works'、legendOpen（初始 window.innerWidth>=920）、modalOpen、ornament:{profile,blessing}|null、toast、refreshing、shareBusy、sceneError
- 首屏 Promise.all([fetchOverview(),fetchTagged()])；加载中显示全屏遮罩（旋转圆环 + 「正在把 TRAE 社区的数据挂上圣诞树…」+ 数据摘要）
- TreeCanvas：挂载时 new TreeScene(container, callbacks)（用 ref 持有最新 props 防闭包过期），卸载 dispose；props 变化时分别调 setOverview / setTopics / setWorksMode / setUserOrnament；初始化 WebGL 失败 catch 后显示 scene-error 提示
- 详情卡 OrnamentCard（底部居中，宽 min(440px, calc(100vw-24px))，玻璃深色 + 金边 + 弹出动画 + 关闭按钮）：
  · avatar：头像 + 昵称 + @username + 头衔胶囊 + 文案「Ta 的发帖、回复和点赞，都在这棵树上化作了光…」
  · star：kicker「树顶星 · 2026 圣诞快乐」+「Merry Christmas，Vibe Coder」+ 三个总览数字 + 今日心跳条（+N 伙伴 / +N 帖子 / +N 赞，为 0 时隐藏）+ 「点亮全树」按钮
  · topic：kicker「作品挂球 · 第 N 颗」+ 标题 + 摘要 + 发帖人（useEffect 调 fetchTopicDetail(topic.id)，loading 时显示「正在读取发帖人…」）+ 板块 chip + 四宫格（回复/浏览/点赞/发布时间 fmtTime）+「打开社区原帖 ↗」新标签打开 + 脚注
  · me：头像金环 + 昵称/@handle/头衔 + 足迹行 + 祝福引用块 + 「生成分享卡 PNG」（busy 时「正在冲印…」）+「更换挂饰」
- Legend：标题「数据如何变成树」+ 收起按钮；5 行（针叶/灯串/装饰球/雪花/星点：色点、社区数值、≈比例胶囊，比例来自 computeScale）；底部说明「头像球来自社区公开活跃用户；金色挂球 = #圣诞VibeCoding 投稿作品，点开就是原帖。」；关闭后左下显示「数据怎么变成树？」FAB
- 顶栏：品牌卡（内联 SVG 小树 + 标题渐变金文字 + 副标题）；右侧 meta 卡：数据源 pill（live→绿「实时数据」呼吸点、stale-cache→金「缓存数据」、snapshot→蓝「离线快照」）、「更新于 fmtTime(fetchedAt)」、刷新按钮（调两路接口，成功 toast「数据已刷新」/失败「实时接口不可用，当前为离线快照」）
- 底部 Dock（玻璃胶囊）：金色主按钮「点亮全树」+ segmented「年度数据树 / 作品树 · N」+「挂上我的名字 / 我的挂饰」；Dock 上方小字提示（移动端隐藏）
- 切换模式：作品树→setMode('works')、关闭详情卡、有投稿则 focusTopic(第一条) 否则 resetView()；年度数据树→setMode('data')、resetView()
- 悬停 tooltip（fixed 跟随光标 +16px）：头像显示 昵称·头衔；作品显示标题截断 26 字；树顶星「树顶星 · 点亮 2026」；me 显示「xxx 的社区挂饰」
- 点亮全树：scene.triggerLightsUp() + playChime()（Web Audio 合成：用 [523.25, 659.25, 783.99, 1046.5, 1318.51] Hz 的 5 个 sine 振荡器 + 2 倍频泛音，间隔 0.085s，指数包络衰减约 1.15s，不加载任何音频文件）+ toast「圣诞快乐，全树点亮！」
- 后台每 75 秒轮询 fetchTagged（source==='snapshot' 跳过；document.hidden 跳过；topics 数量与首尾 id 没变则保持原引用不触发重绘）

4B）作品树面板 + 我的挂饰 + 分享卡 + 挂饰记忆
- WorksPanel.tsx：见阶段 0 规格（空态与列表两种形态）；列表项点击 → setSelected({kind:'topic',topic}) + scene.focusTopic(topic.id)
- MyOrnamentModal.tsx：见阶段 0 规格；打开时 backdrop 点击关闭、Esc 关闭；查询中按钮「查找中…」；预览显示四宫格（加入天数/阅读小时/徽章/社区积分）；祝福 40 字上限 + 计数；「重新查找」返回输入步；「挂上圣诞树」触发 onHang(profile, blessing || 默认祝福)
- App handleHang：setOrnament → localStorage.setItem('trae-xmas-ornament-v2', JSON.stringify({username,blessing})) → 关弹窗 → setSelected({kind:'me'}) → toast「已把「昵称」挂上圣诞树」
- 恢复：mount 时读 localStorage → lookupUser(username) → 成功 setOrnament；error==='not_found' 清除存储；网络错误保留不动
- shareCard.ts：generateShareCardBlob({treeDataUrl, profile, blessing, stats, fetchedAt}) 按阶段 0 规格绘制 1080×1440；头像与树截图都是同源/同页数据；导出 downloadBlob(blob, `TRAE社区圣诞树-${safeFilename(username)}.png`) 与 safeFilename（替换 \/:*?"<>| 与空白为 _，截 32 字）
- 分享卡触发：handleShare 里 scene.capture() → generateShareCardBlob → downloadBlob → toast「分享卡已生成，正在下载 PNG」

完成后运行 npx tsc --noEmit && npm run build，并用浏览器手动验证：点树顶星→弹卡；点「挂上我的名字」→ 输入 TRAE-小阳 → 预览 → 挂上 → 卡片出现 → 生成分享卡下载成功；切「作品树」看到空态。
```

**验收清单**：
- 点击 3D 树顶星（约屏幕坐标 720,160 @1440×900）能弹出「树顶星」卡
- 「挂上我的名字」→ `TRAE-小阳` → 预览显示 324 / 212 / 13 / 10254 → 挂上树后 `localStorage['trae-xmas-ornament-v2']` 有值，刷新后头像球还在
- 下载的 PNG 打开是完整的 1080×1440 分享卡（见 `screenshots/04-share-card.png`）
- 作品树空态文案 = 「这棵树还在等第一颗作品挂球」，两个外链按钮指向活动帖与「案例与作品」板块

---

### 阶段 5｜视觉打磨与响应式

```text
阶段 5：统一样式与响应式（src/styles.css 重写/整理）：
- 设计变量：--bg:#050a16; --text:#eaf1ff; --muted:#93a6cc; --dim:#6f82a8; --gold:#ffcf6e; --gold-deep:#ffb347; --panel:rgba(8,15,31,.72); --panel-strong:rgba(8,14,29,.92); --border:rgba(160,190,255,.16); --font:"PingFang SC","Microsoft YaHei",system-ui,sans-serif
- .glass：backdrop-filter blur(15px) saturate(1.25) + 半透明深色底 + 1px 冷色描边 + 大阴影
- 主按钮：金色渐变 linear-gradient(135deg,#ffe6a8,#ffc857 55%,#ffb347)、深棕文字 #22160a、圆角 999px、hover 上浮 1px + 金色外发光；分段控件 active 为金色半透明底 + 内描边
- 顶栏、图例、作品树面板、详情卡、弹窗、Toast、Tooltip、Loading 遮罩、场景错误提示的层级（z-index：canvas 1 / vignette 2 / legend 15 / works 18 / topbar 20 / dock 25 / card 30 / tooltip 50 / modal 60 / toast 70 / loading 90）
- 动画：卡片 cardIn（translate(-50%,16px) scale(.97) → 1）、弹窗 modalIn、面板 slideUp/slideIn、toastIn、呼吸点 pulse、空态挂球 floaty、刷新图标 spin
- 响应式 @media (max-width:920px)：顶栏收紧（标题 16px、隐藏更新于时间）；图例改为左右各 10px 的底部抽屉、可滚动；作品树面板改为底部抽屉（bottom:128px、max-height:36vh）；详情卡 bottom:132px、max-height:46vh；隐藏 Dock 上方提示；Dock 占满宽度自动换行；图例 FAB 移到左上（top:70px，避免被 Dock 挡住）；toast 顶部 72px；@media (max-width:560px)：隐藏副标题，modal 输入行纵向排列
- 给 index.html 加内联 SVG data-URI favicon（避免 favicon 404 报错）
- prefers-reduced-motion 不强制；保持滚动条细样式
完成后分别截 1440×900 与 390×844 两张图自查。
```

**本次实测坑**：移动端把图例 FAB 放在 `bottom:10px; left:10px` 会被底部 Dock 盖住——必须改到 `top:70px`。

---

### 阶段 5.5｜V2 升级：把「能用」变成「好看、有价值、有感情」

> 背景：V1 跑通后，用户反馈「前端太简陋（UI 外观）」+「功能要有价值并且有感情」。V2 做了三件事：**① 整套视觉系统重写（冬夜极光 · 鎏金玻璃）**、**② 3D 场景氛围升级（极光 / 光斑 / 礼盒 / 星愿星 / 故事机位）**、**③ 四个有温度的功能（故事导览、为 TA 点一颗星、社区年报、社区人格）**。
> 在 TRAE 里可以按 5.5A → 5.5B → 5.5C 三轮发 Prompt，每轮结束跑 `npx tsc --noEmit && npm run build` + 截图自查。这三轮本身也是最好的「TRAE 修改过程」录屏素材。

#### 5.5A｜视觉系统：冬夜极光 · 鎏金玻璃

```text
阶段 5.5A：整体重写 src/styles.css，做「冬夜极光 · 鎏金玻璃」视觉升级，并补齐新组件的新 class。要求不引入任何 UI 库/字体文件/图片，全部 CSS + inline SVG 实现。

设计 token：
--bg:#040915; --text:#eef3ff; --muted:#9aabd0; --dim:#6d80a8; --gold:#ffd27a; --gold-soft:#ffe6b0; --gold-deep:#ffb347; --teal:#6fe3c8; --rose:#ff8fb0;
--panel:rgba(9,17,36,.66); --panel-strong:rgba(8,14,31,.93); --border:rgba(165,195,255,.14); --border-gold:rgba(255,210,122,.4);
--shadow:0 18px 50px rgba(0,0,0,.5), 0 2px 8px rgba(0,0,0,.35);
--font:"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",system-ui,sans-serif;
--serif:"Noto Serif SC","Source Han Serif SC","Songti SC","STZhongsong","SimSun",Georgia,serif;
--display:Georgia,"Times New Roman","Songti SC","SimSun",serif;

1) 氛围与层级
- .app 背景叠三层径向渐变（底部深青蓝 #0b2a47 → 深蓝黑 #030812）；.app::after 顶部极光色晕（右上紫、左上青、右侧玫瑰）；.app::before 用 data-uri SVG feTurbulence 做胶片颗粒（opacity .055, mix-blend-mode overlay, z-index 3, pointer-events none）
- z-index：canvas 1 / vignette 2 / grain 3 / legend 15 / works 18 / topbar 20 / dock 25 / card 30 / report 55 / story 45 / tooltip 50 / modal 60 / toast 70 / loading 90
- .vignette：径向暗角 + 底部渐变压暗保证 Dock 可读

2) 品牌与顶栏
- .brand 改胶囊玻璃（圆角 999px，金边 rgba(255,210,122,.26)），.brand-mark 44px 圆形金环微光，.brand-text h1 21px 渐变金文字（#fffaf0→#ffe3a4→#ffc65c，background-clip:text），.brand-caption 10.5px 大写英文副标 «A Community Christmas Tree · 2026»（display 字体，字距 1.8px）
- .brand::after 一条斜向高光扫过（background-size 260%，8s ease-in-out 无限 sheen）
- 新增 App 内 BrandCrest 组件：inline SVG 48 viewBox（虚线金环 + 内金环 + 三层渐变绿树 + 树干 + 顶部金四芒星 + 3 颗金色散点），用于 brand（34px）、loading（58px）
- 顶栏右侧新增 .top-link 胶囊按钮「社区年报」（BookIcon + 文字），悬停金边发光
- .top-meta 改 999px 胶囊；.source-pill live/cache/snapshot 沿用配色并加描边 + 呼吸点

3) 图例 Legend（全部 inline SVG 图标，不用 emoji）
- 宽 322px，圆角 24px，顶部一条金色渐变高光线（::before）
- .legend-head：.legend-head-mark 34px 金框方块（内含四芒星 SVG）+ .panel-title
- 每行：.legend-icon 30px 圆角方块（内联 SVG，color/border 跟 --c 主题色：针叶 #4ad489 / 灯串 #ffcf6e / 装饰球 #ff7b7b / 雪花 #bcd0f5 / 星点 #a9bdff；box-shadow 0 0 16px -6px var(--c)）；.legend-text 两行（.legend-name 10.5px 灰 + .legend-value 数值加粗白）；.legend-ratio 金色比例胶囊；底部 .legend-note 虚线分隔 + 高亮关键词金色

4) 卡片 OrnamentCard
- .card 宽 min(468px, calc(100vw - 24px))，bottom 140px，圆角 24px，深色渐变 + 金边 + 四角 .card-flourish(.tl/.tr/.bl/.br)（16px 圆角金色 L 形角花，border 1.5px rgba(255,210,122,.5)）+ 顶部 .card-glow 暖光 + 关闭按钮 .card-close
- .card-kicker：inline-flex + 金色 12px 四芒星 + 11.5px 字距 1.2px 金色小标；.card-title-serif 用 serif 字体 22px
- .persona 块：金色淡底圆角 15px + .persona-pill 金色渐变胶囊（深棕字）+ .persona-line serif 13px 判词
- .meta-grid 四宫格：居中数字 14.5px 加粗白 + 10.5px 灰标签
- .blessing：左侧 3px 金边 + 金色渐隐底 + serif 15px 引用；.blessing-sign 右下灰色落款
- 新「圣诞星愿」卡 .gift-body：用 --mood / --mood-glow 变量控制主色；.gift-avatar 头像 + 右下角 .gift-star-badge 圆形星徽；.gift-wish 左 mood 色竖条 + serif 16.5px 引用 + footer mood 色落款
- .btn-gift：金+玫瑰渐变半透明底、金边、金文字，hover 发光

5) 弹窗 MyOrnamentModal
- .modal 486px 圆角 26px 深色渐变 + 顶部 .modal-ribbon 金色细光线；.modal-badge 46px 圆角方块（gift 变体偏玫瑰）；.modal-title serif 21px
- 新增 .modal-tabs 双 Tab（挂上我自己 / 为 TA 点一颗星）：外框圆角 15px 内边距 4px 深底，.modal-tab.active 金色渐变胶囊 + 深棕字 + 内高光
- .preset-row / .preset-chip(.active)：祝福预设胶囊；.mood-grid 两列 + .mood-chip(.active)（用行内 --mood 变量做圆点 .mood-dot 发光、激活描边与光晕）+ .mood-text（b 12.5px + i 10.5px 灰字省略）；.modal-remove 红色虚线下划线小字
- .preview-card 渐变玻璃块（头像 + 信息）；.text-input/.text-area 深底 12px 圆角，focus 金边 + 3px 金色 ring

6) Dock / Toast / Loading
- .dock 玻璃胶囊 + 金边；.dock-primary 主按钮金渐变 + 文字深棕 + ::after 斜向扫光（btnShine 4.8s）；.dock-btn 半透明；新增 .dock-story（金+玫瑰渐变底、金边金字）放「听故事」按钮
- .segmented 深底；.seg-btn.active 金色半透明底 + 内描边
- .toast：金边 + 暖色阴影胶囊；.loading-mask 径向深蓝底 + .loading-crest（BrandCrest 58px floaty 浮动）+ 金环 spinner + serif 标题

7) 故事导览 StoryOverlay（新 CSS）
- .story 固定铺满 z-index 45，pointer-events none；.story-shade 左侧深色渐变（桌面保证左下字幕可读）+ 上下渐变压暗；移动端改为底部深色渐变
- 顶部：.story-brand 玻璃胶囊（金色小菱形 +「TRAE 社区圣诞树 · 2026 圣诞故事」）；右侧 .story-icon-btn（八音盒静音切换）+ .story-exit「跳过故事」；.story-progress 顶部 6 段 3px 进度条（done 金色半透明，active 金色渐变 scaleX 动画 7s）
- 左下 .story-panel（left clamp(26px,5vw,78px)，宽 min(570px, 100vw-56px)）：.story-count（serif 大号 01 / 06，46px 金色）、.story-kicker（12.5px 字距 2.4px 金色）、.story-title（serif clamp(26px,3vw,38px) 800 渐变金字）、.story-lines p（15.5px 行高 1.85 淡蓝白，逐行 fadeUp 错开 0/.12/.24s）、.story-quote（左金边 + 金色渐隐底 serif 15px）、.story-stats（玻璃小卡：18px 加粗数字 + 11px 标签）、.story-actions 按钮组、.story-nav（.story-prev/.story-next 胶囊按钮，.story-next.ghost 为终章「回到树下」；中间 .story-dots 圆点，active 放大发光）
- .story-hint 右下小字；进入故事时（.app.story-open）收起 topbar / legend / legend-fab / dock-wrap / works / card / tooltip
- 关键坑：.legend/.works/.card 有带 fill-mode:both 的入场动画（slideUp/slideIn/cardIn），会覆盖 .story-open 下的 opacity:0；必须对 `.story-open .legend, .story-open .works, .story-open .card { animation: none; }`

8) 社区年报 CommunityReport（新 CSS）
- .report-mask 右侧抽屉遮罩（bg rgba(2,5,14,.55) + blur 5px，z-index 55）；.report 宽 min(436px,100vw)，高 100%，左圆角 28px，深色渐变，slideIn 入场
- .report-head：英文小标 .report-kicker（COMMUNITY PULSE · 2026，display 字距 2.6px 金灰）+ .report-title serif 27px 渐变金 + .panel-sub
- .report-body 可滚动，.report-section 顶部 1px 分隔线，.report-h 13px 金色加粗带金色菱形 i
- .pulse-grid 两列（第一项 .pulse-tile:first-child 跨两列，数值 28px vs 23px）；.pulse-tile 带右上角 --c 色光斑、.pulse-tile-bar 渐变细条、.pulse-tile-sub 11px
- .pulse-rows / .pulse-row：左标签两行（label 12.5px + i 10.5px 灰描述），右数值 15px 加粗 + 单位；.pulse-row-bar 6px 圆角轨道，内层 i 用 --c 到白的渐变 + 光晕 + barGrow 动画
- .report-avg 三列金色小卡（serif 19px 数字）；.report-text / .report-quiet / .report-foot

9) 响应式
- ≤1120px 隐藏 .meta-time；≤920px：顶栏收紧（brand h1 15px、隐藏 caption、top-link 变 36px 圆形图标按钮、隐藏时间）；legend/works/card 改底部抽屉（bottom 122–124px，left/right 10px，各自 max-height 40vh/34vh/46vh）；legend-fab 移到 top 62px 圆角 12px；隐藏 canvas-hint；dock 圆角 24px 自动换行、按钮缩小；toast top 68px；故事改底部字幕（.story-panel left/right 14px bottom 20px，标题 23px，正文 13.5px，隐藏 dots 和 hint，.story-next margin-left auto）；年报全屏（width 100vw, border-radius 0）
- ≤560px：brand h1 14.5px、card-title 16.5px、modal padding 20/16、.input-row 改纵向、report-title 24px

10) 统一动效：spin / pulse / slideUp / slideIn / cardIn / modalIn / fadeIn / toastIn / floaty / sheen / btnShine / storyIn / fadeUp / storyProgress / barGrow；支持 button/a/input/textarea 的 :focus-visible 金色 outline

改完运行 npx tsc --noEmit && npm run build，并在 1440×900 与 390×844 各截一张全页图自查：不能出现未样式化的裸组件、文字溢出或遮挡。
```

#### 5.5B｜3D 场景氛围：极光、光斑、礼盒、星愿星、故事机位

```text
阶段 5.5B：扩展 src/scene/TreeScene.ts 与 TreeCanvas.tsx（props 新增 gift: GiftStarState|null；ornament 改传 MeOrnament），给 3D 场景加「冬夜氛围」和「情绪挂件」，不新增依赖、不加载任何图片。

1) 极光光带：新增 AURORA_VERT/FRAG 的 ShaderMaterial（transparent、depthWrite:false、AdditiveBlending、DoubleSide），PlaneGeometry(78,24,48,1) 放在 (0,14.5,-34)，renderOrder -2，加进 baseGroup。片元：用 vUv 的 x/y，边缘淡出必须写成 envX = smoothstep(0.0,0.26,x)*(1.0-smoothstep(0.74,1.0,x))、envY = smoothstep(0.0,0.34,y)*(1.0-smoothstep(0.42,1.0,y))（不要写 smoothstep(1.0,0.42,y)，edge0≥edge1 是未定义行为会留边）；再叠 sin 波 w1/w2 + 细条纹 streak=pow(0.5+0.5*sin(x*36+t*.22+w1*2),3)；颜色在 teal(0.12,0.70,0.60)→violet(0.36,0.30,0.86) 间按 w1 混合、少量 rose(0.86,0.32,0.56)；alpha = env*(0.28+0.55*w1)*(0.55+0.45*streak)*0.30；末尾带 tonemapping_fragment / colorspace_fragment；animate 里更新 uTime
2) 漂浮光斑：buildBokeh() 26 个 Sprite（共享 glowTex，调色板 [#ffcf6e,#ffe3a8,#7fe3d4,#ff8fb0,#9db7ff]，基础 opacity 0.16–0.38，位置 x±11、y 1.4–12、z -7..6，scale 0.5–1.65，Additive、depthWrite false），记录 {sprite, base, phase, speed, baseOpacity}；animate 里缓慢上下浮动 + opacity 呼吸；故事模式下整体变暗（乘 0.25）
3) 树下礼盒：buildBase() 里加雪地 mound（半径约 5.2 的半球/压扁球，深蓝白材质）+ 6 个礼盒 makeGiftBox(w,h,d,color,ribbon)：盒体 Box + 盒盖 + 正面/侧面丝带 2 条 + 顶部两个 Torus 蝴蝶结（ribbon 金色，metalness .45）；沿 x -3.6..3.6、z 1.8..4.5 分布，大小与颜色错落（酒红/墨绿/深蓝/藏紫/金）
4) 星愿星：新增 makeWishStarTexture(name, color)：256×256 Canvas 画径向柔光 + 五角星（外层 mood 色、内层暖白高光、深色描边）+ 中心圆章（深色半透明圆 + 名字首字白字，中文字体 bold 64px）；setGiftStar(gift: GiftStarState|null)：清掉旧 giftGroup（注意只 dispose 自己新建的 CanvasTexture，不要 dispose 共享的 glowTex），新建 Group：外光晕 Sprite（mood 色、Additive、scale ~2.2）+ 星 Sprite（scale ~1.05）+ pickables 注册 userData.pick={kind:'gift'}、scope:'gift'；位置 t=0.52、theta=-0.92、半径 treeRadius(t)+0.55，记录 giftOrnament / giftBaseY / giftTex；animate 中轻微上下浮动 + 光晕呼吸；hover 时同其他挂饰放大；focusGiftStar() 镜头飞到它（cameraPosFor(p, 7.0)）
5) 故事机位：新增方法 setStoryPose(pose: StoryPose) 与 setStoryActive(active:boolean)：进入时 storyActive=true、controls.autoRotate=false；pose 对应 startFly：
   - wide/finale：相机 (0, 6.6, baseDistance*0.96) 看 (0, 4.95, 0)
   - needles：(-5.4, 3.4, 9.4) 看 (-0.5, 2.75, 0)
   - lights：(6.6, 5.8, 8.6) 看 (0.3, 4.5, 0)
   - works：(0, 5.4, min(baseDistance*0.74, 14.5)) 看 (0, 4.5, 0)
   - star：(0, 9.7, 9.8) 看 (0, 8.7, 0)
   setStoryActive(false) 时 resetView() 并恢复自动旋转；controls 的 start/end 事件里若 storyActive 为 true 不要恢复 autoRotate；故事模式下 baseGroup 里的极光/光斑略变暗（可在 animate 里用 storyActive 混一个系数）
6) 截图 capture() 升级：为了分享卡/送星卡里整棵树完整入画，capture() 临时切到 1080×900 宽幅标准机位：
   - 保存 camera.position/quaternion、controls.target、camera.aspect、renderer.getPixelRatio()、container clientWidth/Height
   - renderer.setPixelRatio(1); renderer.setSize(1080, 900, false)（第三参 false 不改 CSS 尺寸）；camera.aspect=1.2；updateProjectionMatrix；把 needleMat/lightMat/skyStarMat/snowMat 的 uPR 临时设为 1080/clientWidth（保持粒子相对尺寸）
   - 相机放 (0, 6.5, max(6.75/tan(fov/2), 5.6/(tan(fov/2)*1.2), 16.6)+0.9)，lookAt (0, 4.55, 0)；controls.target.set(0, 4.55, 0)；renderer.render 后 toDataURL('image/png')
   - finally 里全部还原（像素比、setSize(cw,ch,false)、aspect、相机位姿、target、uPR）并再 render 一次
7) dispose() 释放 giftGroup 与 auroraMat/bokeh（共享纹理只释放一次）

改完在桌面和手机各截一张：夜空应是柔和极光与光斑（不能看到矩形平面边缘），树下有礼盒，树梢右侧有一颗偏蓝/偏粉的星愿星；点树顶星能正常弹卡。
```

#### 5.5C｜有温度的功能：故事导览、为 TA 点一颗星、社区年报、社区人格

```text
阶段 5.5C：在 V1 基础上实现四个「有价值、有感情」的功能。新增文件：src/lib/gifts.ts、src/lib/persona.ts、src/lib/story.ts、src/components/StoryOverlay.tsx、src/components/CommunityReport.tsx；改写：types.ts、lib/shareCard.ts、lib/audio.ts、lib/format.ts、OrnamentCard.tsx、MyOrnamentModal.tsx、App.tsx、Legend.tsx、WorksPanel.tsx。

A. 类型（types.ts）
- GiftMood = 'thanks' | 'xmas' | 'cheer' | 'miss'；GiftStarState { profile: UserProfile; blessing: string; mood: GiftMood }；PickData 联合类型新增 { kind: 'gift' }

B. 圣诞星愿 lib/gifts.ts
- 导出 isGiftMood(v): v is GiftMood；GIFT_MOODS 四项：
  1) thanks「谢谢有你」hint「送给帮助过你的人」color #ffc857 glow #ff9d2e，defaultBlessing「谢谢你曾认真回答过我的问题，圣诞快乐！」
  2) xmas「圣诞快乐」hint「送给熟悉的朋友」color #ff8fb0 glow #ff5c8a，defaultBlessing「圣诞快乐，愿新的一年写的代码都一次跑通！」
  3) cheer「为你加油」hint「送给并肩创作的人」color #6fe3c8 glow #2fb9a0，defaultBlessing「圣诞快乐，新一年继续一起 Vibe Coding，作品大卖！」
  4) miss「好久不见」hint「送给想念的伙伴」color #b49cff glow #7c64ff，defaultBlessing「好久不见，圣诞快乐，盼在社区再看到你的新作品。」
- 导出 moodDef(id) 返回 { id, label, hint, color, glow, defaultBlessing }

C. 社区人格 lib/persona.ts
- profilePersona(p: UserProfile): { title: string; line: string }，按顺序匹配（用 joinedDays=daysSince(p.createdAt)、readHours、badgeCount、score、title）：
  1) title 含「官方」或 joinedDays≥300 → 「开荒的松枝」：「社区点亮的最初那些日子，就有你的名字。」
  2) readHours≥150 → 「守夜的点灯人」：「你读过的帖子，比很多人写过的还多，灯为你亮着。」
  3) badgeCount≥10 → 「拾光收藏家」：「每一枚徽章，都是一次认真留下的回声。」
  4) joinedDays≥150 → 「社区常青树」：「四季都在的人，本身就成了社区的季节。」
  5) score≥5000 || readHours≥60 → 「追光的同行者」：「你一直在场，和这棵树一起长高。」
  6) joinedDays<14 → 「圣诞新旅人」：「欢迎第一次推开这扇门，树上已经给你留了位置。」
  7) 兜底 → 「圣诞旅人」：「路过的每一盏灯，都记得你来过。」

D. 故事导览 lib/story.ts + components/StoryOverlay.tsx
- 类型：StoryPose='wide'|'needles'|'lights'|'works'|'star'|'finale'；StoryStat{label,value}；StoryAction='works'|'lights'|'hang'|'gift'；StoryChapter{id,kicker,title,lines:string[],quote,stats:StoryStat[],actions?:StoryAction[],pose:StoryPose}
- buildStory(overview, tagged): StoryChapter[] 固定 6 章，所有数字来自 overview.stats / tagged.topics.length，建站天数用 format.ts 新增的 daysSince(iso, refIso?)，禁止写死数字：
  1) id 'seed'，kicker「序章 · 一颗种子」，pose 'wide'：建站日期 fmtDate(siteCreatedAt)、第 N 天、users 位伙伴；quote「每一棵大树，都曾是一粒不起眼的种子。」；stats：建站日 / 第 N 天；actions:['hang']
  2) 'needles'，kicker「第一章 · 针叶」，pose 'needles'：每 10 位伙伴一片针叶（users 与 computeScale.needles）；quote「社区不是流量，是一个个具体的人。」；stats：伙伴数 / 针叶数 / 近 30 天活跃（或其中两个）；actions:['hang']
  3) 'lights'，kicker「第二章 · 灯火」，pose 'lights'：每 100 次点赞一盏灯（likes 与 lights），posts 化作 flakes 片雪花，近 7 天数据；quote「有人认真写下的每一句话，都值得被看见。」；stats：累计点赞 / 帖子与回复 / 近 7 天新帖；actions:['lights']
  4) 'works'，kicker「第三章 · 作品」，pose 'works'：带 #圣诞VibeCoding 的投稿化作金色挂球；有投稿时用真实数量与最新标题，无投稿时写「第一颗金球还在等它的主人」；quote「把想法做完，是 Vibe Coder 最浪漫的事。」；stats（有投稿时）：作品数 / 最新一篇的回复或浏览；actions:['works']
  5) 'star'，kicker「第四章 · 树顶星」，pose 'star'：Merry Christmas, Vibe Coder；提到 can 为某人点一颗星；quote「圣诞快乐，愿社区的光一直亮着。」；stats：树上光点总数（needles+lights+balls+flakes+stars）/ 平安夜前夕（或「此刻」）；actions:['gift']
  6) 'finale'，kicker「终章 · 一起点亮」，pose 'finale'：一年将尽，树由大家长成；quote「愿新的一年，写的代码都一次跑通。」；actions:['lights','works']（终章右下按钮变 ghost「回到树下」触发 onClose）
- StoryOverlay.tsx props：chapters、index、hasOrnament、hasGift、onIndex、onClose、onLightsUp、onOpenWorks、onOpenModal(tab)；内部 muted state：useEffect 调 startAmbientMusic()（返回 stop 函数），清理时 stopAmbientMusic()；键盘 ← → 切章、Esc 退出；每章结构按 5.5A CSS：.story > .story-shade + .story-top（.story-brand + .story-top-actions：静音按钮【MusicIcon/MuteIcon + 文案「八音盒播放中/已静音」】+ .story-exit「跳过故事」）+ .story-progress（每章一个 i.done/active）+ .story-panel key={chapter.id}（.story-count 01/06、.story-kicker、.story-title、.story-lines、.story-quote、.story-stats、.story-actions 按 actions 映射按钮与文案：works→去作品树看看；lights→点亮全树；hang→hasOrnament?'更换我的挂饰':'挂上我的名字'；gift→hasGift?'换一颗星愿':'为 TA 点一颗星'，第一个 action 用 btn-primary 其余 btn-ghost）+ .story-nav（上一章 / .story-dots / 继续听 或 回到树下）+ .story-hint「← → 切换章节 · Esc 退出故事 · 拖动画面可以换个角度看树」
- App 集成：新增 storyOpen、storyIndex state；storyChapters = useMemo(() => overview ? buildStory(overview, tagged) : [], [overview, tagged])；useEffect 在 storyOpen 时调 sceneRef.current?.setStoryPose(chapter.pose)；openStory()：关闭 selected/report/modal，setStoryIndex(0)，setStoryOpen(true)；closeStory()：setStoryOpen(false)、setMode('data')、scene.setStoryActive(false)；根 div className 加 'story-open'；启动故事前 enterWorks/enterData 若 storyOpen 先关闭并 setStoryActive(false)
- 入库入口：Dock 新增 .dock-story 按钮「听故事」（BookIcon）；树顶星详情卡加「听这棵树讲故事」次按钮；年报 CTA 也进入故事（先关年报）

E. 为 TA 点一颗星（MyOrnamentModal 双 Tab + OrnamentCard + App + shareCard）
- MyOrnamentModal 新增 props：initialTab?: 'self'|'gift'、prefillGiftUsername?: string、gift: GiftStarState|null、onGift(profile, mood, blessing)、onRemoveGift?
- 顶部加 .modal-tabs（「挂上我自己」/「为 TA 点一颗星」），按 tab 渲染两套表单；礼物 Tab：输入框 id="gift-nick-input"、按钮「找到 TA」/「查找中…」、错误文案同自己 Tab（没找到/格式不对/查询失败）；空搜索时提示「先写下 TA 的社区昵称吧」；若 initialTab==='gift' 且 prefillGiftUsername 非空，mount 时 useEffect 自动 runGiftLookup(prefillGiftUsername)；可选 suggestions 同自己 Tab（或从这些社区伙伴开始）
- 礼物预览步：.preview-card（头像/昵称/@/头衔）+ 人格 .persona-compact + 「选一种心意」.mood-grid（4 个 .mood-chip，行内 style 设 --mood，内含 mood-dot / mood-text b+i；点击 chooseMood：如果当前祝福为空或还是某个默认祝福，则自动替换为新心意的 defaultBlessing，否则保留用户改写）+ textarea id="gift-bless-input" 上限 60 字 + 计数 + 预设无 + 「重新查找」/「挂上这颗星」；若已有 gift 且传了 onRemoveGift，在输入步显示 .modal-remove「取下现在挂着的那颗星（致 xxx）」
- 头像球详情卡 AvatarBody：加 .btn .btn-gift「为 TA 点一颗星」→ onGiftUser(user.username) → App openModal('gift', username)
- App：新增 gift state、GIFT_KEY='trae-xmas-giftstar-v1'；mount 时恢复（lookupUser 成功后 setGift）；handleGift(profile, mood, blessing)：setGift、存 localStorage、关弹窗、setSelected({kind:'gift'})、playTwinkle()、toast「已为「昵称」挂上一颗星」；handleRemoveGift 清除并 toast「已取下那颗星」
- TreeCanvas 把 gift 传给 scene.setGiftStar(gift)；hoverLabel 支持 kind==='gift'：有 gift 时「为 {name} 点亮的星愿」否则「一颗圣诞星愿」
- OrnamentCard 新增 GiftBody：行内 style 设 --mood/--mood-glow；kicker「圣诞星愿 · {mood.label}」；.gift-avatar（头像 + .gift-star-badge 星徽）；「致 {name}」/@handle/头衔；.gift-wish 引用祝福 + footer「—— 来自 {sender?.name ?? '一位社区伙伴'} 的圣诞星愿」；按钮「生成送星卡 PNG」（busy「正在冲印…」）/「重新写一张」/「复制邀请文案」；脚注说明只保存在本机
- 送星卡 shareCard.ts 新增 generateGiftCardBlob({treeDataUrl, sender, recipient, mood, blessing, fetchedAt})：1080×1440，深蓝底 + 星尘 + 金色角花边框；顶部 caps「TRAE COMMUNITY · CHRISTMAS 2026」；大五角星（mood 色 + 发光）→ 头像（mood 色描边光环）→「致」+ 名字（serif 粗体）+「@handle · title」→ 细线小星 → 引用祝福（serif，居中自动换行，最多 3 行）+「—— 来自 {sender} 的圣诞星愿」（mood 色）→ 树截图圆角金框（952×? 或按版面）+ 左下「2026 圣诞 · TRAE 社区圣诞树」右下「数据截至 YYYY/MM/DD」→ 底部「Merry Christmas & Happy Vibe Coding」+「「{mood.label}」· 把你的名字，也挂到这棵树上」；下载文件名 `TRAE社区圣诞星愿卡-${safeFilename(username)}.png`，toast「星愿卡已生成，正在下载 PNG」

F. 社区年报 components/CommunityReport.tsx
- props：overview、tagged、onClose、onOpenStory；App 顶栏 .top-link「社区年报」打开，遮罩点击关闭
- 结构：.report-mask > aside.report.glass > .panel-head.report-head（kicker COMMUNITY PULSE · 2026、title 社区年报、sub「YYYY.MM.DD 建站 · 今天是第 N 天 · 一棵由真实数字长成的树」、关闭 icon-btn）> .report-body 内 5 个 .report-section：
  1) 「此刻的社区」.pulse-grid：5 个 .pulse-tile（社区伙伴 users / 主题帖 topics / 帖子与回复 posts / 累计点赞 likes / 近 30 天活跃 active30），sub 分别为「→ 树上 {fmt(sc.needles)} 片针叶」「→ 树上 {fmt(sc.balls)} 颗装饰球」「→ 树上 {fmt(sc.flakes)} 片雪花」「→ 树上 {fmt(sc.lights)} 盏暖灯」「→ 天空 {fmt(sc.stars)} 颗亮星」，颜色依次 #4ad489/#ff7b7b/#d7e8ff/#ffc857/#a9bdff；第一格跨两列
  2) 「今日心跳」：三行 PulseRow（新伙伴 usersToday 位 / 新帖子 postsToday 篇 / 新点赞 likesToday 次），进度条宽度按三项最大值百分比（>0 时最小 4%）；全为 0 时显示安静提示
  3) 「过去 7 天」：users7d/posts7d/likes7d 同样三行
  4) 「这一年的节奏」：.report-avg 三格（日均新伙伴/新帖子/新点赞 = 总数/建站天数四舍五入）+ 一段解释文字
  5) 「2026 圣诞 VibeCoding」：有 tagged 投稿显示「已经有 N 件作品挂上了这棵树…」，否则「活动才刚刚开始，第一颗金色作品挂球还在等它的主人。」+ btn-primary「听这棵树讲故事」→ onOpenStory；底部 .report-foot 数据截至 fmtTime + 来源说明

G. 分享卡 V2（shareCard.ts 重写）
- generateShareCardBlob({treeDataUrl, profile, blessing, stats, fetchedAt})：1080×1440
  - 背景：深蓝渐变 + 四周柔光 + 金色外框（圆角 44px 双层线）+ 四角角花 + 随机星尘
  - 树画面：顶部圆角金框 64,60,952×782（cover 裁剪 treeDataUrl）+ 金色描边光晕
  - 文案区：caps「TRAE COMMUNITY · CHRISTMAS 2026」（y≈886，金色字距 6px）→ 大标题「TRAE 社区圣诞树」（y≈952，粗体渐变金，带阴影）→ 副标「2026 圣诞 VibeCoding · 我的社区挂饰」（y≈1008）→ 人格 pill「「{persona.title}」」+ 判词一行（y≈1014–1040）→ 头像金环（x=148,y=1162,r=66）+ 昵称 52px 粗体 +「@handle · 头衔」+「与社区同行 N 天 · 阅读 N 小时 · 徽章 N 枚」（y≈1118–1210）→ 左侧金竖线 + 祝福引用（serif，最多 2 行，超出省略）→ 页脚左「数据截至 YYYY/MM/DD · 来自 forum.trae.cn 公开统计」右「TRAE 社区 · 2026 圣诞」
- 内部 helper：loadImage、roundRect、wrapLines、fitText、drawStars、drawGlow、starPath、drawSparkle、cornerFlourish、drawOrnamentBorder、drawTreeFrame、drawAvatar、toBlob、downloadBlob、safeFilename；中文字体栈用 serif/display 常量（不加载网络字体）

H. 其他小件
- lib/format.ts 新增 daysSince(iso, refIso?)：返回两个日期之间相差的整天数（按 UTC 日期差，至少 0）
- lib/audio.ts：保留 playChime()；新增 playTwinkle()（几颗高音 sine 轻响，用于挂饰/星愿上树）；新增 startAmbientMusic(): () => void 与 stopAmbientMusic()：八音盒风格原创旋律（C 大调 24 拍，如 [659,784,988,1047,988,784,659,784,880,1047,1175,1047,988,784,659,587,659,784,880,988,1047,1175,1047,784] Hz 配低音 + 柔和三角波/sine 包络，每拍 0.42s，循环排程；document.hidden 时跳过排程；返回的 stop 函数与 stopAmbientMusic 负责清定时器并淡出）；App 的 handleHang/handleGift 调 playTwinkle()
- App 复制邀请文案：copyText(text) 优先 navigator.clipboard.writeText，失败回退 textarea + execCommand('copy')；handleCopyInvite(kind)：gift 文案「我为 @xxx 在「TRAE 社区圣诞树」上点了一颗星，祝圣诞快乐。你也可以来为想感谢的人点一颗星：{url}」；me 文案「我在「TRAE 社区圣诞树」上挂了一颗自己的挂饰。这棵树由 N 位社区伙伴的真实数据长成，输入社区昵称也能挂一颗：{url}」；成功 toast「邀请文案已复制，去社区帖评论区分享吧」
- Legend.tsx 重写：五类图标全部 inline SVG；作品树 WorksPanel 顶部加英文 kicker「WORKS ON THE TREE」+ serif 大标题「圣诞 VibeCoding · 作品树」；空态加 .empty-ornament 小挂球 SVG
- App 顶栏 meta 保持 refresh 按钮唯一（.top-meta .icon-btn）；Dock 按钮顺序：点亮全树（primary）/ segmented / 听故事（.dock-story）/ 我的挂饰|挂上我的名字

完成后运行 npx tsc --noEmit && npm run build，并手工走一遍：Dock「听故事」翻完 6 章（键盘 ←→、Esc）→ 点头像球「为 TA 点一颗星」自动预填并挂星 → 点星愿星生成送星卡 → 打开社区年报 → 挂自己的名字生成分享卡。
```

**V2 验收清单**：

- [ ] Dock 出现「听故事」；故事 6 章标题/数字全部来自真实数据，进入时图例/Dock/顶栏自动隐藏，退出后恢复且镜头回到默认视角
- [ ] 故事顶部「八音盒播放中」可点成「八音盒已静音」，退出故事后音乐停止
- [ ] 头像球卡片有「为 TA 点一颗星」→ 点开后弹窗直接停在第二 Tab 且已自动查到该用户 → 选心意时默认祝福跟着换 → 挂上后 toast「已为「xxx」挂上一颗星」，树梢出现对应颜色的星愿星，刷新后仍在
- [ ] 星愿详情卡显示「圣诞星愿 · 心意」+ 致 xxx + 祝福 + 落款；「生成送星卡 PNG」下载 1080×1440 `TRAE社区圣诞星愿卡-xxx.png`
- [ ] 我的挂饰卡/弹窗预览/分享卡都出现社区人格 pill 与判词；分享卡完整显示整棵树（树顶星不被裁切）且「复制邀请文案」成功
- [ ] 顶栏「社区年报」抽屉 5 格数据与树映射一致（如 164,815 → 16,482 片针叶），「今日心跳/过去 7 天」进度条正常，CTA 可进故事
- [ ] 1440×900 与 390×844 截图均无裸样式、无遮挡、无横向溢出；故事在手机上变底部字幕
- [ ] `npx tsc --noEmit` 0 错误、`npm run build` 成功、E2E `errors=[]`

**V2 实测踩坑**：

1. **`.story-open` 收不起面板**：`.legend` / `.works` / `.card` 有 `animation: slideUp/slideIn/cardIn ... both`，动画的 `fill-mode: both` 优先级高于普通规则里的 `opacity: 0`。→ 在 `.story-open` 下对三者写 `animation: none`。
2. **极光平面出现矩形硬边/顶部刻度线**：`smoothstep(1.0, 0.42, y)` 的 edge0 > edge1 属于 GLSL 未定义行为。→ 改成 `1.0 - smoothstep(0.42, 1.0, y)`，x 方向同理。
3. **分享卡里树顶被裁切**：`capture()` 直接截当前镜头（常是挂饰特写）。→ capture 临时切到 1080×900 宽幅标准机位（`setSize(1080,900,false)` 不改 CSS、临时按 `1080/clientWidth` 设粒子 uPR），finally 还原并重渲染。
4. **新页面 localStorage 串味**：E2E 每个新 Page 默认共享存储；除用 `evaluateOnNewDocument(() => localStorage.clear())` 外，单独的「恢复测试」页面不要清存储，而是先 `localStorage.setItem` 再 reload 验证。
5. **截图里有残留 toast**：复制文案/下载成功后的 toast 会停留 3.2 秒，截年报/弹窗图前先等 3.5 秒。

---

### 阶段 5.6｜V3 升级：把年报做丰富（社区年报增强 + 我的年度报告 + 长图）

> 背景：V2 做完「社区年报」后，用户问「这个圣诞树有类似年度报告的功能吗」，接着回了一句「再丰富点」。V3 做三件事：**① 社区年报本身更丰富**（年度进度 / 圣诞倒计时 / 社区换算 / 7 日日均 / 秒级节奏洞察 / 活跃伙伴头像墙并可一键送星）；**② 新增「我的年报」**（公开足迹 + 本机挂饰汇成个人年度报告，没挂饰也能查昵称；挂饰卡加入口）；**③ 新增 1080×1920 年度报告长图 PNG**。
> 在 TRAE 里可以发一轮 5.6 Prompt，也可以拆成 5.6A（社区年报增强）/ 5.6B（我的年报 + 长图）两轮，多一轮「用户说再丰富点 → TRAE 加功能」的修改对比素材。

#### 5.6｜可粘贴 Prompt

```text
阶段 5.6：在 V2 基础上丰富年报功能，不新增后端接口，不编造任何接口里不存在的字段；所有派生数字由已有字段实时计算，禁止写死。新增 src/lib/yearbook.ts、src/components/PersonalReport.tsx；改写 CommunityReport.tsx、App.tsx、OrnamentCard.tsx、lib/shareCard.ts、styles.css。

A. 年报派生计算 lib/yearbook.ts
- buildYearClock(refIso): 按 Asia/Shanghai 日历日算 { year, dayOfYear, daysInYear, yearPercent, daysToXmas, xmasLabel }；xmasLabel：>0「距圣诞还有 N 天」、=0「今天就是圣诞节」、<0「圣诞已过，新年将至」
- buildCommunityYear(stats, fetchedAt): { siteDays, startLabel, avgUsers/avgPosts/avgLikes, weekAvgUsers/Posts/Likes(7 天总量/7 四舍五入), perTopicPosts(posts/topics), perTopicLikes(likes/topics), activeRate(active30/users %), likesPerUser(likes/users), secPerPost(86400*siteDays/posts), secPerLike(86400*siteDays/likes) }
- buildPersonalYear(profile, stats, fetchedAt): { joinedDays(profile.joinedDays ?? daysSince(joinedAt)), joinDate(YYYY.MM.DD), readHours, dailyReadMinutes(round(readHours*60/joinedDays)), badgeCount, score, trustLevel, profileViews, lastSeenLabel, communityDays(daysSince(siteCreatedAt, fetchedAt)), journeyShare(min(100, joinedDays/communityDays*100 保留 1 位)) }
- 导出 oneDecimal(n) 保留一位小数

B. 社区年报增强 CommunityReport.tsx
- props 改为：overview、tagged、initialTab: 'community'|'me'、ornament、gift、yearBusy、onClose、onOpenStory、onPickUser(username)、onOpenHang、onGenerateYearReport(profile, blessing)；导出 type ReportTab
- 头部标题随 Tab 变：社区年报（COMMUNITY PULSE · 2026）/ 我的年报（MY YEARBOOK · 2026），副标分别显示「2026 年已走过 X% · 圣诞倒计时 N 天 …」/「把你的公开足迹与本机挂饰，汇成一页 2026 年度报告」；头部下方新增 .report-tabs（role=tablist，两个 .report-tab：社区年报 / 我的年报，active 金渐变）
- .report-body 内按 Tab 渲染；社区 Tab 顺序：
  1) .report-hero 两格：2026 年进度（第 dayOfYear / daysInYear 天 + 进度条 + 已走过 yearPercent%）｜圣诞倒计时（daysToXmas>0 显示 N 天 +「12 月 25 日 · 一起点亮这棵树」，否则「圣诞快乐 / 新年将至」）
  2) 此刻的社区（原 5 格）+ .report-cap 文案「建站到今天共 N 天（自 startLabel）。近 30 天有 active30 位伙伴回来过，占全体伙伴的 X%。」
  3) 新增「社区换算」.ratio-grid 三张：每个主题帖平均 X 篇回复 / X 次点赞 / 人均送出点赞 X 次
  4) 今日心跳（原）
  5) 过去 7 天（原）+ .pulse-avg 显示「7 日日均 +N 伙伴 +N 帖子 +N 赞」
  6) 这一年的节奏（原 3 格 + 文案）+ 新增 .report-insight 两格：「约 X 秒 就有一篇新帖子被写下」「约 X 秒 就有一次新的点赞送出」
  7) 新增「此刻活跃的伙伴」.active-wall：overview.users.slice(0,12) 头像墙（6 列，≤560px 4 列），每个 .active-person 是 button（金环头像 + 昵称截断），点击调用 onPickUser(username)；下方 .wall-hint「来自社区公开活跃用户列表 · 点任意头像，为 TA 点一颗星」
  8) 2026 圣诞 VibeCoding（原）+ .report-cta-actions 两个按钮：btn-primary「听这棵树讲故事」、btn-ghost「看看我的年报」（切到 me Tab）

C. 我的年报 PersonalReport.tsx
- props：overview、ornament、gift、yearBusy、onGenerateYearReport、onOpenHang
- state：profile 初始为 ornament?.profile ?? null；无 profile 时显示空态表单：kicker「MY 2026 COMMUNITY YEARBOOK」+ 标题「你的 2026，也值得被认真数一遍」+ 说明 + #year-nick-input（.text-input）+「生成我的年报」按钮 + 错误提示（复用 lookupUser 的 not_found/bad_name/network 中文文案）+ .suggest-row 四个活跃伙伴 .chip-btn + 公开资料说明
- 有 profile 时渲染 .year-report：
  1) .year-cover：kicker + .year-title「{name} 的 {year} 社区年报」+ .year-sub「{日期} · 2026 年第 dayOfYear 天 · xmasLabel」
  2) .year-id：头像金环 + 昵称 + @handle + 头衔 chip
  3) 复用 .persona pill + 判词（profilePersona）
  4) .year-stats 2×2：加入天数（sub「joinDate 初见」）/ 阅读时光（sub「日均 N 分钟」）/ 收藏的徽章（sub「信任等级 Lv.N」）/ 社区积分（sub「主页被看过 N 次」）
  5) .year-facts chips：信任等级 Lv.N / 主页浏览 N 次 / 最近活跃 日期（有才显示）
  6) .year-block「与社区同行」：.year-line「社区已走过 N 天，你陪它走了 N 天。」+ .year-bar 进度条（journeyShare%）+ .year-bar-meta「占社区历史的 X%｜今天是树的第 N 天」+ .year-minis 三格（社区伙伴 / 主题帖 / 累计点赞）
  7) .year-block「我的圣诞愿望」：本人且已挂饰显示 .year-wish 引用祝福 + 落款；否则 .year-hint 文案（本人未挂饰 / 仅公开资料两种）；若本人已点过星，再显示 .year-gift（mood 配色星图标 +「你还为 {name} 点了一颗星「心意」：“祝福”」）
  8) .year-actions：btn-primary「生成年度报告 PNG」（busy 时「正在冲印…」）→ onGenerateYearReport(profile, ownBlessing)；未挂饰时 btn-ghost「把我也挂上树」→ onOpenHang；本人挂饰时 btn-ghost「更换我的挂饰」；btn-ghost btn-xs「换个人看看」重置回表单
  9) .year-foot 数据来源说明

D. 年度报告长图 shareCard.ts
- 新增 YearReportInput { profile, blessing, gift: {name, blessing}|null, stats, fetchedAt } 与 generateYearReportBlob(input)：1080×1920，复用现有 drawStars/drawGlow/drawOrnamentBorder/drawAvatar/wrapLines/fitText/roundRect/toBlob
- 布局：背景深蓝渐变 + 星尘 + 三处光晕 + 金框角花；页眉 caps「TRAE COMMUNITY · 2026 YEARBOOK」→ 居中大标题「我的 2026 社区年报」（serif 800 66px 渐变金）→ 分隔线小星 → 头像(r=62) → 昵称 + @handle · title → 人格 pill + 判词 → 2×2 四格（450×158：加入社区 / 阅读时光 / 收藏的徽章 / 社区积分，含单位与副标）→「与社区同行」（文字 + 进度条 + 占社区历史 X% + 今天是树的第 N 天 + 三格社区数据）→「我的圣诞愿望」（金竖线引用，最多 2 行 + 落款 + 可选星愿小注一行 fitText）→ 页脚（数据截至 + TRAE 社区 · 2026 圣诞 + Merry Christmas & Happy Vibe Coding）

E. App.tsx / OrnamentCard.tsx 接线
- reportOpen: boolean 改为 reportTab: ReportTab|null；openReport(tab='community')；openStory/enterWorks 清空 reportTab；新增 yearBusy
- handlePickUserFromReport(username)：setReportTab(null) + openModal('gift', username)（复用弹窗自动查询与预填）
- handleOpenHangFromReport()：setReportTab(null) + openModal('self')
- handleYearReport(profile, blessing)：generateYearReportBlob({ profile, blessing, gift: 与 ornament 同一人且已有 gift 才传 {name, blessing}, stats, fetchedAt }) → downloadBlob 文件名 `TRAE社区年度报告-${safeFilename(profile.username)}.png` → toast「年度报告已生成，正在下载 PNG」
- OrnamentCard 新增 onOpenYearReport prop，MeBody 在「更换挂饰」旁加 btn-ghost「我的年度报告」（BookIcon）；顶栏 .top-link 打开 community Tab
- 样式：新增 .report-tabs/.report-tab、.report-hero/.hero-*、.report-cap、.ratio-*、.pulse-avg、.report-insight、.active-wall/.active-person/.active-avatar/.active-name/.wall-hint、.report-cta-actions、.year-* 全套；移动端 .report-tabs 对齐 18px 边距、活跃墙 4 列、.year-title 20px

完成后运行 npx tsc --noEmit && npm run build，并手工验证：打开社区年报看全部新模块 → 切「我的年报」→ 生成年度报告 PNG → 回社区年报点第一个头像墙头像 → 弹窗自动停在「为 TA 点一颗星」并已查到该用户；再用无痕窗口走一遍「我的年报 → 输入昵称查询」。
```

**V3 验收清单**：

- [ ] 右上「社区年报」抽屉顶部出现「社区年报 / 我的年报」两个 Tab，切换时标题、副标、内容同步切换
- [ ] 社区 Tab：2026 年进度（第 355/365 天、97.3%）、圣诞倒计时（4 天）动态来自 `fetchedAt`；换一天打开数字随之变化
- [ ] 社区换算三格（8.4 篇回复 / 6.3 次点赞 / 3.8 次）、近 30 天活跃率、7 日日均、约 34 秒/45 秒节奏洞察都由当前 `stats` 实时算出
- [ ] 活跃伙伴墙 12 人，点任意头像 → 年报关闭 → 弹窗直接停在「为 TA 点一颗星」且已自动查到该用户、祝福已预填
- [ ] 我的年报：已有挂饰直接展示（人格、4 格数字、chips、与社区同行 98.8%、祝福与星愿小注）；挂饰卡点「我的年度报告」可直达
- [ ] 我的年报：无挂饰时显示表单，输入不存在昵称有中文错误提示，输入 `TRAE-小阳` 可生成报告，「换个人看看」可回到表单
- [ ] 「生成年度报告 PNG」下载 `TRAE社区年度报告-<昵称>.png`（1080×1920，约 1.66 MB），长图无文字重叠/溢出/截断
- [ ] 390×844 手机端：社区年报与我的年报双 Tab 可切、进度条/三格换算/伙伴墙/年度数字不溢出
- [ ] `npx tsc --noEmit` 0 错误、`npm run build` 成功、E2E `errors=[]`

**V3 实测踩坑**：

1. **只能派生，不能编造**：`/u/{name}.json` 仍然没有 `post_count` / `likes_received` / 时段活跃分布。个人年报里的「日均阅读分钟」「占社区历史 %」全部由 `joinedDays`、`readHours`、`siteCreatedAt`、`fetchedAt` 推导，统一放进 `lib/yearbook.ts`，UI 与长图共用同一口径，别在组件和 Canvas 里各算一遍。
2. **`report-cta > div` 误伤按钮组**：原样式 `.report-cta > div { flex-direction: column }` 会同时命中新加的 `.report-cta-actions`，导致两个按钮各占一行；如果希望横排，把选择器收窄为 `.report-cta > div:first-child` 或给按钮容器单独写 `flex-direction: row; flex-wrap: wrap`（本次保留纵排全宽，移动端更好点）。
3. **活动标签不再为空**：12-21 下午实跑时 `#圣诞VibeCoding` 已出现 7 篇真实投稿（到 V4 回归时已 30 篇），原来断言 `.works-empty` 的 E2E 会失败。→ E2E 改为断言 `.works` 面板存在 + `.works-item` 数量，空态单独用拦截空响应回归。
4. **故意测 404 会污染 console**：查询不存在昵称时 `/api/user` 返回 404，Chromium 会打一条 `Failed to load resource: ... 404`。→ E2E 收集 console.error 时按 `m.location().url` 含 `/api/user` 且文本含 404 过滤（这是被测错误分支，不是应用报错）。
5. **长图里星愿小注可能超长**：祝福最长 60 字，长图只给小注一行，因此用 `fitText` 截断并加省略号；祝福正文用 `wrapLines` 最多 2 行，避免把页脚顶出安全区。

---

### 阶段 5.7｜V3.1 上线质量优化：能跑之后，再让它「传得快、守得住、对每个人友好」

> 背景：V3 功能做完后，用户说「再审查一遍项目，还有什么可以优化的」。这一轮**不加新功能、不改视觉与数据口径、不新增依赖**，只做上线前质量体检：传输体积（首屏 898 KB → 227 KB）、缓存策略、静态/API 边界校验、移动端 GPU 负担、减弱动效、超时与 Esc、动态文案与分享元信息。
> 在 TRAE 里发一轮 5.7 Prompt 即可，这一轮也很适合录进「发布前打磨」的修改过程。

#### 5.7｜可粘贴 Prompt

```text
阶段 5.7：在不改变视觉、功能和数据口径的前提下，对项目做上线前质量优化（性能传输 / 安全健壮性 / 可访问性 / 文案准确）。不新增依赖、不改 /api 路径、不写死数字。改动文件：server.mjs、server/api.mjs、vite.config.ts、src/scene/TreeScene.ts、src/lib/api.ts、src/lib/story.ts、src/App.tsx、src/components/TreeCanvas.tsx、src/styles.css、index.html、package.json，新增 public/og-cover.jpg。

A. 生产服务器 server.mjs
- 对 .html/.js/.mjs/.css/.json/.svg/.txt/.map 且 ≥1KB 的响应支持 Brotli（quality 5）与 gzip（level 7）：按 Accept-Encoding 优先 br，其次 gzip，所有静态响应带 Vary: Accept-Encoding；压缩结果按「文件路径 + mtimeMs + size」内存缓存（上限 40 条），dist 重建自动失效
- 缓存头：index.html（包括 SPA 回退返回的 index.html）用 no-cache；/assets/ 下 Vite 带 hash 的资源用 public, max-age=31536000, immutable；其它静态文件 1 小时
- 安全头：X-Content-Type-Options nosniff、Referrer-Policy strict-origin-when-cross-origin、X-Frame-Options SAMEORIGIN
- 只允许 GET/HEAD（其它 405）；decodeURIComponent 抛错或含 \0 → 400；用 path.normalize + inDist(p = p === DIST || p.startsWith(DIST + path.sep)) 阻断前缀穿越 → 403；目录补 index.html；带扩展名的缺失资源 → 404，无扩展名 → 回退 index.html
- 用 new URL(req.url, 'http://localhost') 只取 pathname，Host 头异常不影响路由

B. API server/api.mjs
- memo() 增加 inFlight Map：同一 key 的并发请求共用一次上游拉取，完成/失败后清理；memoStore 条目上限 300
- isSafeTagPath 正则加长度上限：/^[A-Za-z0-9\-\u4e00-\u9fa5]{1,32}\/\d{1,12}$/；/api/tagged 非法 tag 回退默认 138-tag/138；/api/topic 要求 /^\d{1,12}$/，上游错误映射 404 / 400 / 502；/api/user 先校验 name trim 后 1–60 字符再进 memo
- /api/avatar 保留原路径前缀白名单；fetch 后校验最终 r.url 是 https 且 hostname 匹配 /(^|\.)trae\.com\.cn$/i；content-length 与实读字节都 ≤3MB；sendJson 与头像响应都加 nosniff；外层 500 不返回内部 detail，改为 console.error 记录

C. 前端性能
- vite.config.ts：build.target='es2022'，chunkSizeWarningLimit=900，rollupOptions.output.manualChunks：node_modules/three → 'three'；node_modules/react|react-dom|scheduler → 'react'；业务代码独立 chunk
- TreeScene.ts：WebGLRenderer preserveDrawingBuffer 改为 false（capture() 内同步 render 后立刻 toDataURL 仍有效，用真实导出 PNG 验证）；pixelRatioCap()：matchMedia('(pointer: coarse)') 时 min(dpr,1.5)，否则 min(dpr,2)，构造与 resize 共用；pointermove 的拾取和 onHover 回调用 requestAnimationFrame 合帧（只保留最后一次事件），拖动（ev.buttons）或 pointerleave 立即取消；dispose 取消 hoverRaf
- prefers-reduced-motion：TreeScene 读 matchMedia('(prefers-reduced-motion: reduce)')，为 true 时 controls.autoRotate 初始 false、start/end 与镜头飞行 end 回调都不再开启、飘雪 uSpeed 基础值 1 → 0.25；styles.css 末尾 @media (prefers-reduced-motion: reduce) 把动画/过渡时长压到 0.001ms、iteration-count 1、scroll-behavior auto
D. 健壮性 / 可访问性 / 文案
- lib/api.ts lookupUser 加 AbortController 9 秒超时，finally clearTimeout，超时/网络错统一返回 { ok:false, error:'network' }
- App.tsx：恢复 localStorage 的挂饰与星愿改为 Promise.all 并行（各自 try/catch 解析，404 才清缓存）；轮询抽 poll()，除 75 秒定时外监听 visibilitychange，回到标签页立即补一次；新增全局 Esc：优先关 reportTab，其次关 selected（弹窗/故事自身已有 Esc 监听，互不冲突）；tooltip 的 left/top clamp 到视口内（右侧留 312px、底部留 48px）；overview 更新时 querySelector('meta[name="description"]') 并写入含实时 users/topics/likes 的文案
- lib/story.ts：import buildYearClock，用 clock 生成第 5 章「此刻」：daysToXmas>0 →「N 天后圣诞」、=0 →「圣诞夜」、<0 →「圣诞已过，新年将至」；针叶/灯火两章从 sc.ratios.users / sc.ratios.likes 去掉「1:」前缀动态填「每 N 位」「每 N 次」，不再写死 10 / 100
- index.html：静态 description 不含写死数字；补 og:type/og:site_name/og:title/og:description/og:image、twitter:card/twitter:title/twitter:description/twitter:image；public/og-cover.jpg 由 screenshots/01-desktop-overview.png 裁成 1200×630（质量 84 的 JPEG，几百 KB 内）
- TreeCanvas.tsx：容器加 role="img" 与「可拖动旋转、滚轮缩放、点击树上挂饰；详细数据见图例与年报」的 aria-label
- package.json scripts 增加 "check": "tsc --noEmit && vite build"

完成后运行 npm run check 并重启 node server.mjs，逐项验证：br/gzip 协商与 Vary、immutable 缓存、SPA 回退、403/400/404/405、API 参数校验、头像代理仍 200、分享卡与年度长图仍正常导出、故事第 5 章显示「N 天后圣诞」、Esc 关闭、meta 描述与实时统计一致、Console 0 error。
```

**V3.1 验收清单**：

- [ ] `npm run check` 0 错误 + 构建成功；产物拆成 `index-*.js`、`react-*.js`、`three-*.js` 与 `index-*.css`
- [ ] 首屏 HTML+JS+CSS：原始约 898 KB → gzip 约 243 KB → Brotli 实际传输约 227 KB（启动日志/抓包核对）
- [ ] 带 `Accept-Encoding: br` 请求 `/` 与 `/assets/*.js` 返回 `content-encoding: br`；只带 gzip 时返回 gzip；不带时返回原始内容；都有 `vary: Accept-Encoding`
- [ ] `/assets/*.js` 的 `cache-control` 含 `immutable`；`/` 与 SPA 回退为 `no-cache`；`/og-cover.jpg` 200 且 `image/jpeg`
- [ ] `/..%2fdist-evil/x` → 403、`/%E0%A4%A` → 400、`/assets/not-exist.js` → 404、`POST /` → 405、`/some/route` → 200 html
- [ ] `/api/user?name=` 与 61 字符昵称 → 400；`/api/topic?id=abc` → 400；`/api/avatar?p=//evil.com/x.png` → 400；合法 `TRAE-小阳` 头像仍 200 `image/*`
- [ ] 分享卡（1080×1440）与年度报告长图（1080×1920）仍能正常下载且图片完整（验证去掉常驻 `preserveDrawingBuffer` 无副作用）
- [ ] 故事第 5 章显示「4 天后圣诞」；第 2/3 章比例文案为「每 10 位 / 每 100 次」且由 `computeScale` 推导
- [ ] 系统开启「减弱动态效果」后：树不自动旋转、飘雪明显变慢、CSS 装饰动画停止
- [ ] Esc 能关详情卡 / 社区年报；tooltip 靠右边时不出屏；`meta description` 与实时 `stats` 一致
- [ ] V3 原有 E2E 回归全过，`errors=[]`

**V3.1 实测踩坑**：

1. **`preserveDrawingBuffer:false` 仍可导出截图**：只要 `capture()` 在同一个 JS 任务里 `render()` 后立刻 `toDataURL()`，绘制缓冲还没被浏览器合成阶段清空，导出完全正常（分享卡 1.38 MB / 长图 1.66 MB 实测）。常驻 `true` 会白白增加每帧缓冲拷贝与显存占用；以后若改成跨帧异步截图，再临时打开或先 render 再取。
2. **`startsWith(DIST)` 防不住兄弟目录**：`DIST` 是 `.../dist` 时，`.../dist-evil` 也会通过前缀判断；必须写成 `p === DIST || p.startsWith(DIST + path.sep)`。另外 `new URL('/%2e%2e/package.json', base)` 会先把 `%2e%2e` 归一化成 `/package.json`，测试穿越要用 `..%2f` 这种编码斜杠才能命中真实分支。
3. **`prefers-reduced-motion` 要同时管 JS 和 CSS**：Three.js 的 `autoRotate`、飘雪速度、镜头飞行都不受 CSS media query 影响；只在 CSS 里关动画不够，必须在 `start` / `end` / 镜头完成回调里都判 `!reducedMotion`。
4. **故事文案的「此刻」不能写死**：原本文案写死「平安夜前夕」，圣诞节当天及之后就会变成错的；用 `buildYearClock(fetchedAt).daysToXmas` 生成「N 天后圣诞 / 圣诞夜 / 圣诞已过」，比例文案也同步读 `computeScale` 的 `ratios`，以后调映射上限时不会图文不符。
5. **OG 封面路径**：`public/og-cover.jpg` 在本地只能用相对路径 `/og-cover.jpg`；正式部署到固定域名后，如需社交平台抓取预览图，把 `og:image` / `twitter:image` 改成带域名的绝对 URL。

---

### 阶段 5.8｜V4 体验升级：把前端、功能、UI 的 14 项优化逐个落地

> 背景：V3.1 之后用户继续追问「再审查一遍项目，前端 / 功能 / UI 还有什么可以优化的」，拿到 14 项清单后说「逐个执行」。这一轮不加后端框架、不引入依赖、不写死数字，集中做「第一次来的人看得懂、手机上好点、功能更有温度、每个状态都能分享、年报能传播」的体验升级。
> 在 TRAE 里建议按 A+B → C+D+E → F+G → H 四轮发，每轮都跑 `npm run check` 看一眼再继续，录屏里会是很清晰的「用户提反馈 → TRAE 逐项修改 → 验证通过」过程。

#### 5.8｜可粘贴 Prompt（可按 A–H 分批发送）

```text
阶段 5.8（V4 体验升级）：在现有 V3.1 基础上，按 A–H 八组逐项完成以下 14 项前端 / 功能 / UI 优化。不新增依赖、不改 /api 路径、不写死统计数字，所有数字继续来自 stats / fetchedAt / yearbook.ts / computeScale。新增 src/lib/frames.ts、src/components/FrameGlyph.tsx、src/components/Onboarding.tsx、src/components/MyArchive.tsx；改动 App.tsx、styles.css、types.ts、TreeScene.ts、TreeCanvas.tsx、WorksPanel.tsx、MyOrnamentModal.tsx、OrnamentCard.tsx、StoryOverlay.tsx、PersonalReport.tsx、shareCard.ts、server/api.mjs、README.md、截图。

A. 首次访问引导 + 加载体验
1) 新增 Onboarding.tsx：首次访问（无 bootLinkActive 深链、且 localStorage 没有 trae-xmas-onboarding-v1='1'）在 overview 就绪后显示右侧引导卡「新朋友请进 · 30 秒逛完」，3 步：
   - 01 · 这棵树是什么：用 computeScale 的实时数字展示「N 片针叶 = users 位伙伴 / N 颗装饰球 = topics 个主题帖 / N 盏暖灯 = likes 次点赞」，并说明树上有 worksCount 颗金色作品挂球；
   - 02 · 你可以做什么：挂上我的名字（含 4 款外框）、为 TA 点一颗星（最多 6 颗）、年度报告（两套长图配色 + 晒年报文案），强调只保存在浏览器；
   - 03 · 想从哪儿开始：三个按钮「开始探索 / 直接听故事 / 生成我的年报」。
   底部 3 个圆点步骤指示 + 上一步/下一步；关闭/开始探索写 onboarding flag；右侧新增 .side-tools 中「? 玩法」按钮可随时重开；step2 三个窗格用不同 key 让切换时重放 fadeUp 动画；story-open 时隐藏引导且不播动画。
2) 加载遮罩升级为三步进度 .loading-steps（li.done/.active/.pending）：① 读取社区数据 ② 换算树的形状 / 挂上 N 片针叶 ③ 点亮 N 盏暖灯 / 点亮暖灯与落雪；按真实数据与场景就绪推进（overview/tagged/sceneReady/超时兜底）；完成后加 .is-leaving 淡出再卸载 DOM；role=status、aria-live、sr-only「当前步骤 n / 3」。

B. 移动端 Dock + 触控热区 + 对比度 + 图例持久化
3) @media(max-width:920px) .dock 改为三列网格：第一行「点亮全树」占 1–2 列 +「挂上我的名字」占第 3 列；第二行「数据树 ↔ 作品树」分段开关占 1–2 列 +「听故事」占第 3 列；按钮等宽不溢出、行高足够，≤560px 字号收到 11–11.5px。移动端通用 .icon-btn 38px；.card/.works/.report/.modal/.legend 关闭按钮 40×40；.side-tool 42×42；.link-btn、.works-sort-btn、.works-search 高度与内边距加大；.card-kicker/.modal-head 右侧留 padding 防标题压到关闭按钮；故事顶栏收紧（brand 10px、icon 按钮 34×34、exit 11.5px）；.onboard 移动端左右 10px、max-height 52vh 可滚动。
4) --dim 由 #6d80a8 提亮为 #8497c0（对 #0b1428 底色对比度 ≥ 4.5:1）；图例展开状态持久化到 trae-xmas-legend-v1（'1'/'0'），初始化按 localStorage 或视口宽度 ≥920 决定。

C. 多颗星愿（最多 6 颗）
5) App.tsx：MAX_GIFTS=6；gifts 存数组，localStorage trae-xmas-giftstar-v1 存 [{id,username,blessing,mood}] 并兼容旧版单对象；恢复时并行查询并按 username 去重；再次为同一伙伴点星 → 更新原有星愿（数量不变，toast/按钮文案「更新这颗星愿」并显示更新提示），不再报「已挂过」；满 6 颗再新增给中文提示。TreeScene 支持多颗不同心意配色的星愿星（位置/颜色区分）；OrnamentCard 星愿卡在多颗时显示「第 N / M 颗」；MyOrnamentModal 第二 Tab 顶部显示 n/6 计数与「星愿架」列表（查看 / 重新生成送星卡 / 取下），取下后星愿星从树上移除；卡片与弹窗都能分别取下。

D. 作品树增强
6) WorksPanel.tsx：顶部加搜索框（按标题或作者过滤，带清空按钮，无结果显示「没有找到匹配的作品」+ 清空搜索按钮）；排序按钮「最新 / 最热」（最新按 createdAt，最热按 likeCount 或 views/replyCount 综合，切换后 aria-pressed 正确）；当前打开的话题对应条目加 .active 高亮；新投稿项加 .fresh 与 NEW 徽标 + 脉冲动画。
7) App.tsx：75 秒轮询对比上一轮 topic id 集合，发现新帖时记录 freshTopicIds 并 toast「作品树上新挂了 N 颗金球，点开看看」；切回标签页立即补刷仍保留；总数与列表实时更新。

E. 分享深链 + URL 同步 + 我的圣诞档案
8) 解析初始地址：?user=昵称（打开头像球卡）、?report=me|community（打开年报对应 Tab）、?modal=self|gift（&giftUser=昵称 自动查询）、?archive=1、?story=1、?me=1、?topic=ID、?gift=ID；等数据/本机存储恢复后直达对应卡片/弹窗/档案/故事；bootLinkActive 时本次不弹新手引导。打开状态时把参数同步到地址栏，关闭时只删除自己认识的参数，保留 utm_* 等外部参数。注意修复 MyOrnamentModal：?modal=self 时 initialProfile 尚未从本地恢复会停在输入页，用 useRef 标记 initialProfileApplied，仅在 initialProfile 到位时接管一次并设 profile/step='preview'/frame/blessing，不干扰「重新查找」。
9) 新增 MyArchive.tsx「我的圣诞档案」：右侧 .side-tools「档案」入口（带本机内容数量角标）；弹窗内汇总我的挂饰（外框徽章、人格、祝福、重新生成分享卡/更换挂饰）、已点亮星愿（最多 6 条，可查看/取下/生成送星卡）、最近生成记录（trae-xmas-history-v1，最多 8 条，在生成分享卡/送星卡/年度报告时写入）；空态给「挂上我的名字 / 为 TA 点一颗星」两个入口；所有数据仅本机 localStorage。

F. 故事自动播放 + 挂饰外框
10) StoryOverlay.tsx：新增自动播放；每章 AUTO_STEP_MS=6000 自动推进，按钮 aria-pressed/pressed 态，章节进度条仅在 .story-progress.auto 下播 6s 填充动画；显示「自动播放中 · 6 秒」徽标（.story-auto-badge）；空格键在非输入元素聚焦时切换自动播放；手动切换章节/退出停止自动播放并重置计时；最后一章按钮变「自动重播」，点后回到序章并继续自动播放；prefers-reduced-motion 下不强制自动。
11) 新增 lib/frames.ts（ORNAMENT_FRAMES：halo 星环 / snow 雪花 / bell 铃铛 / bow 蝴蝶结，含 label、hint、glow、ring 三色、badgeBg、drawFrameBadge、frameDef、isOrnamentFrame、DEFAULT_FRAME='halo'）与 FrameGlyph.tsx（FrameGlyph + FramedAvatar）；types.ts 增加 OrnamentFrame，MeOrnament 增加 frame；localStorage trae-xmas-ornament-v2 存 {username,blessing,frame}；MyOrnamentModal 预览页加 4 款外框选择网格 .frame-grid/.frame-chip；外框徽章同步画到 3D 头像球纹理、详情卡、弹窗预览、我的圣诞档案、我的年度报告与分享卡 PNG。

G. 年报传播闭环 + 长图主题 + 头像代理修复
12) PersonalReport.tsx：展示全部已点亮星愿（.year-gift-list/.year-gift-item，单颗兼容旧文案）；新增「年度长图配色」chips：极光蓝 / 暖金（role=radiogroup）；generateYearReportBlob 支持 theme，两套配色分别生成 1080×1920 PNG 并下载，toast 文案带主题名（「年度报告已生成（暖金/极光蓝主题），正在下载 PNG」）；新增「把这份年报晒给社区」区（.year-share）：一键复制带 #圣诞VibeCoding、体验链接/晒年报文案的文本（toast 含「晒年报文案」），并提供指向 https://forum.trae.cn/t/topic/615886 的链接；生成记录写入最近历史。
13) server/api.mjs：修复 /api/avatar 白名单只匹配 *.trae.com.cn 导致字母头像 404 的问题——letter_avatar_proxy 最终 URL 在 forum.trae.cn，把 AVATAR_HOST 改为 /(^|\.)trae(?:\.com)?\.cn$/i，其余路径前缀/大小/HTTPS 校验不动。

H. 构建、全量验证、截图与文档
14) 运行 npm run check；重启 node server.mjs；新增 e2e/run-v4.mjs 覆盖以上全部新功能与移动端布局测量（92 项左右检查）；重跑 run-v2 / run-v3 / run-audit / check-delivery 必须全部通过且 errors=[]；按当前构建重拍 screenshots/ 全部 46 张（01–29 旧场景重拍 + 30–46 新功能），并用新 01 重裁 public/og-cover.jpg；同步 README.md 与本流程总结文档（功能表、目录、localStorage、接口安全说明、实测数字、V4 章节、FAQ、文件地图）。
```

**V4 验收清单**：

- [ ] 无痕窗口首次打开：先看到加载三步进度（至少观测到 active 依次推进），随后弹出三步引导；关掉后刷新不再弹；点「? 玩法」可重开；用 `?report=me` 等深链进入不弹引导
- [ ] 引导第 1 步数字与顶栏 / 图例一致（全部由 `computeScale` 动态计算）；第 2 步提到 4 款外框与最多 6 颗星愿；第 3 步三个按钮分别能关闭 / 开故事 / 开我的年报
- [ ] 挂饰预览页出现 4 款外框；选「雪花」挂上后：详情卡有雪花徽章、3D 头像球带雪花描边、我的档案 / 我的年报 / 分享卡里都是雪花外框、刷新后仍是雪花
- [ ] 星愿：第 1 颗 → 同人再送提示「更新这颗星愿」且数量仍为 1；换第 2、3 个人后计数 `3/6`、星愿架 3 条；从星愿架取下任意一颗 → 树上星愿星与计数同步；满 6 颗再新增给中文提示；星愿卡显示「第 N / M 颗」
- [ ] 我的圣诞档案：展示挂饰 + 全部星愿 + 最近生成记录；可查看 / 取下 / 重新生成送星卡；空态有两个入口并能切到对应弹窗；移动端 390×844 不溢出
- [ ] 作品树：30 条真实投稿；搜索「圣诞」有结果、搜不存在词显示无结果并可一键清空；「最热」排序生效再切回「最新」；点条目后对应项 `.active`；模拟轮询返回新帖时出现 toast、`.works-item.fresh`、`NEW` 且总数 +1
- [ ] 故事：点自动播放后出现「自动播放中 · 6 秒」徽标与 6 秒进度条，约 6 秒后从 01/06 推到 02/06；暂停后不动；空格恢复；跳到末章按钮为「自动重播」，点击回到序章继续播放
- [ ] 我的年报：3 条星愿逐条显示；「暖金」与「极光蓝」各生成一张 1080×1920 PNG（字节数不同、>100KB）；toast 含主题名；复制晒年报文案成功且含 #圣诞VibeCoding 与链接；活动帖链接指向 forum.trae.cn
- [ ] 深链全部直达：`?user=TRAE-小阳`、`?report=me`、`?archive=1`、`?modal=self`（直接显示外框预览而不是输入页）、`?modal=gift&giftUser=Fire`、`?gift=<id>`、`?topic=<id>`、`?story=1`；关闭后只清理自身参数，`utm_source` 等保留
- [ ] 390×844：Dock 两行三列网格（全树 / 挂名 与 分段开关 + 故事 同行不溢出）；关键关闭按钮 ≥40×40；侧边工具 ≥42×42；作品树搜索框与排序按钮不重叠；故事顶栏三块不挤出屏幕；年报全屏无横向溢出
- [ ] `--dim` 对 `#0b1428` 对比度 ≥4.5:1（实测约 6:1）；图例展开/收起刷新后保持
- [ ] 字母头像 `/api/avatar?p=...letter_avatar_proxy...` 返回 200 `image/png`；普通头像仍 200；V4 E2E `errors=[]`
- [ ] `npm run check` 通过；V4 检查全过；`run-v2` / `run-v3` / `run-audit` / `check-delivery` 全部通过；`screenshots/` 46 张均为当前构建；README 与流程总结同步

**V4 实测踩坑**：

1. **字母头像 404 的真凶是最终域名白名单**：`/api/avatar` 路径正则本来就允许 `letter_avatar_proxy`，普通头像 302 到 `trae-forum-cdn.trae.com.cn`（匹配 `trae.com.cn`），而字母头像是 `forum.trae.cn` 直接 200，不在 `trae.com.cn` 下 → `hostOk=false` → 404。把 `AVATAR_HOST` 改为 `/(^|\.)trae(?:\.com)?\.cn$/i` 即可，别放宽成任意域名。
2. **`?modal=self` 深链竞态**：打开弹窗那一刻本地挂饰还在异步查询，`initialProfile` 为 null，弹窗会停在输入页；恢复到位后要用 `useRef` 一次性切到 preview / 设置外框 / 补默认祝福，且不能覆盖用户后续「重新查找」的结果。
3. **多颗星愿的存储形状变了**：`trae-xmas-giftstar-v1` 现在是数组 `{id,username,blessing,mood}`，不是完整 profile；恢复时按 username 重新查询资料。Puppeteer 深链测试不要依赖上一个页面的 localStorage（新页面/清存储会丢），应通过 `evaluateOnNewDocument` 显式注入 fixture，并在测试页里 `removeItem(onboarding)`。
4. **星愿卡序号显示条件**：仅在总星愿数 > 1 时显示「第 N / M 颗」，单颗时保持原本文案；测试脚本断言时先造多颗再查序号。
5. **故事测试的 DOM 细节**：章节编号在 `.story-count`，不是 `.story-kicker`；点圆点后按钮会随章节重挂载，必须每次 `page.evaluate` 重新查 `.story-dots button`；末章倒计时用正则 `/0?2\s*\/\s*06/` 匹配（斜杠前后空格不固定）。
6. **移动端 Dock 用 Grid 而不是 flex-wrap**：flex 换行在 390 宽会把按钮挤成三行且热区不足；用 `grid-template-columns: repeat(3,minmax(0,1fr))`，`.dock-primary` 跨 1–2 列、`.dock-self` 第 3 列、`.dock-seg` 跨 1–2 列、`.dock-story` 第 3 列；同时给卡片标题留右内边距，否则 40×40 关闭按钮会压字。
7. **Onboarding 与 story-open 的动画冲突**：`.legend / .works / .card / .side-tools / .onboard` 都在 story 模式下隐藏，必须显式写 `.story-open .onboard { animation: none }`，否则入场动画 `fill-mode: both` 的终态 opacity 会盖掉隐藏；三个窗格换 key 才能重放 fadeUp。
8. **`prefers-reduced-motion` 别忘了新动画**：故事 6 秒进度条 `.story-progress.auto i.active::after` 与 NEW 脉冲 `freshBallPulse` 在全局 reduced-motion 规则里会被压到 0.001ms，属预期（自动播放本身受 JS 控制，减弱动效下不默认开启）；加新 keyframes 后跑一次 `run-audit` 确认无回归。
9. **V4 截图不要拿旧脚本重跑覆盖**：活动已有 30 篇真实投稿，旧的「空态/模拟 3 帖」断言会失效；重拍时旧场景用空响应拦截单独拍 `05-works-empty`，其余按当前真实数据拍；生成 PNG（04/14/25/40）直接复制下载文件，不要截屏缩放。

---

### 阶段 5.9｜V5 参与式年报 2.0：把用户从「读者」变成「共同作者」

V5 合并了两轮结论一起落地：

- **年度报告审查结论**：修复 `?report=me` 恢复竞态、明确累计口径、非本人只读语义、引入 `/api/user-summary` 做佐证、分享加二维码/摘要海报/移动原生分享、补回流入口；
- **参与式年报方向**：用户直接指出「你完全忽略了用户的参与部分，你是直接给数据的」。因此年报不再是一页静态数据，而是**五幕流程**：先看本机留下的痕迹 → 就地改造自己的挂球与星愿 → 用公开足迹当证据选一个代表数字 → 亲手定义关键词与 2027 寄语 → 解锁并导出专属海报。

#### 5.9｜可粘贴 Prompt（直接整段发给 TRAE）

```text
在现有 V4 项目上完成 V5「参与式年报 2.0 + 年度报告审查修复」，严格沿用现有设计语言（冬夜极光 · 鎏金玻璃）与全部既有功能，不要重写其他模块。

一、参与式流程与数据基础
1) 新增 src/lib/journal.ts，使用 localStorage key `trae-xmas-journal-v1`。YearJournal 字段：
version=1, firstVisitAt, lastVisitAt, visitDays[]（按 Asia/Shanghai en-CA 日期去重）, litTreeCount, storyChapters[], storyCompleted, storyAutoUsed, worksViewed[], ornamentHangs, ornamentEdits, giftLog{id:iso}, shareCards, giftCards, yearReports, keyword, keywordCustom, yearWish, selectedStatKey, selectedStat: YearStatOption|null, thankedUsername, reportTheme(''|'aurora'|'gold'), lastJourneyAct(0-4), events[{type,label,at}]（最多 40 条，最新在前）。
提供 readJournal/writeJournal/normalizeJournal/recordVisit/pushJournalEvent/shortJournalDate/journalTraceCount/buildKeywordCandidates/buildYearStatOptions。
2) 在 types.ts 增加 YearJournal / YearJournalEvent / YearStatOption / UserSummary / YearReportThemeValue。
3) App 接入日志：
- 每次打开记到访日与 visit 事件；
- 点亮全树、打开作品、挂饰挂上/修改、星愿送出/改祝福/取下、生成挂饰卡/星愿卡、生成年报、故事章节与自动播放、年报五幕切换都写日志；
- 送出星愿时 giftLog[id]=ISO 时间；旧星愿没有记录就显示「更早之前」，不要补造日期。

二、后端公开足迹摘要
4) server/api.mjs 抽出 assertUsername(username)（非空、≤60 字、拒绝 / \ ? # % .. 与控制字符，返回 400），新增 GET /api/user-summary?name= 与 buildUserSummary：
- 代理 https://forum.trae.cn/u/{encodeURIComponent(name)}/summary.json；
- 仅映射白名单：daysVisited, postsReadCount, topicsEntered, likesGiven, likesReceived, topicCount, postCount, solvedCount, topCategories(最多3组{name,topicCount,postCount}), mostLikedUsers, mostRepliedUsers, mostLikedByUsers（后三者过滤 username 为字符串、最多3人、count 取非负数）；
- user_summary.can_see_summary_stats === false 或无 user_summary 时返回 {username, restricted:true, summary:null}；
- 300 秒内存缓存，与现有 memo/并发合并一致；错误映射 400/404/502。
5) src/lib/api.ts 增加 fetchUserSummary(username)：9 秒超时，返回 {summary, restricted, unavailable}；任何失败都不得抛到界面或阻塞年报。

三、分享物料
6) 安装依赖 qrcode-generator@^2.0.4（package-lock.json 视为构建产物不提交）。
7) src/lib/shareCard.ts：
- 用 canvas 画真二维码（白底深码，按 4 个模块留静区，数据是当前站点 ?report=me 地址）；
- 1080×1920 年度长图增加：标题随 isOwn 区分（我的/TA 的）、年度关键词、年度代表数字、写给 2027 的话（没写时回落挂饰祝福，并改标题为圣诞愿望）、页脚标注「累计社区足迹」、右下二维码；注意页脚所有元素必须落在双层边框内（二维码约 92px，说明文字放二维码左侧或留足安全区，不要越出底框）；
- 新增 generateYearSummaryBlob(input)：1080×1440 摘要海报（标题、头像/外框、关键词卡、代表数字、四格累计数字、2027 寄语、二维码、累计口径页脚）；
- 新增 shareOrDownloadBlob(blob, filename, text)：window.matchMedia('(pointer: coarse)').matches 且支持 navigator.share 时用 File(PNG)+title+text 调起系统分享；AbortError 返回 cancelled 不计历史；失败或桌面端回落 downloadBlob；
- YearReportInput 扩展 isOwn / keyword / selectedStat / yearWish / siteUrl。

四、重写我的年报（PersonalReport.tsx）
8) 三种状态：
- 挂饰尚未恢复且非手动查询：显示「正在找回你的挂饰…」占位（role=status + 进度条），不要先闪空表单；
- 无挂饰空态：主 CTA「挂上我的挂饰，开始我的五幕年报」，下方保留昵称表单可查公开足迹；
- 非本人（isOwn=false）：只读「{name} 的 {year} 社区足迹」，显示公开资料四格、累计口径说明、基础统计与 summary 证据（到访/读帖/逛主题/点赞/被赞/回复/常逛板块）；明确徽章「公开资料足迹 · 不能导出或改写」；不渲染生成海报/复制文案/编辑控件；操作只有「为 {name} 点一颗星」「回到我的年报（若有挂饰）」「挂上我的挂饰，写我的年报（若无挂饰）」「换个人看看」；无挂饰时输入任何昵称（包括自己的昵称）都先进入只读，不冒充本人年报。
9) 本人五幕年报：
- 顶部标题「{name} 的 {year} 社区年报」+ 徽章「五幕参与式年报 · 你才是这页的共同作者」；五幕步骤条 role=tablist，按钮显示编号+名称（痕迹/挂球/星愿/足迹/定义），当前幕高亮、已完成幕次标记，顶部显示「第 N / 5 幕」，底部有上一幕/下一幕；
- 第一幕「痕迹」：从 journal 与本机挂饰/星愿构建 7 类可能痕迹（回到树下/祝福挂球/点亮星愿/点亮全树/听见故事/探索作品/留存卡片，只显示 value>0 的），每张卡可点击切换点亮态（aria-pressed），有「全部点亮」与最近 3 条痕迹时间线；
- 第二幕「挂球」：放大头像+外框+挂上日期；4 款外框按钮（role=radio）点击立即调用 onUpdateOrnament({frame})；祝福 textarea 就地保存调用 onUpdateOrnament({blessing})，按钮在无改动/已保存时显示「祝福已同步」；提供「打开完整挂饰编辑器」；
- 第三幕「星愿」：列出全部自己的星愿卡（头像/昵称/心意/送出时间，无日期显示更早之前）；每张卡可就地展开 textarea 改祝福（onUpdateGift，不改 mood/送出时间），可选/取消「年度最想感谢的人」（journal.thankedUsername，仅单选，卡片高亮 + 徽章）；底部「再送一颗星愿」打开送星弹窗，关闭后自动回到第三幕；无星愿时引导去送第一颗；
- 第四幕「足迹」：出现 loading/restricted/unavailable 提示但不阻塞；用 buildYearStatOptions(journal, gifts, ornament, summary) 同时给出本机痕迹与公开足迹证据卡（每卡标注「本机痕迹」或「公开足迹」、label/value/unit/hint，role=radio），点击写入 selectedStatKey + selectedStat；下方展示 summary 的常逛板块、最常回复的人、最常给你点赞的人、被采纳解答；
- 第五幕「定义」：①关键词候选 chips（aria-pressed）+ 自定义输入（≤12 字，按钮「用这句」）；②给 2027 的话 textarea（≤100 字，保存按钮保存后变「寄语已保存」）；③极光蓝/暖金主题 chips；④实时预览卡 .year-live-preview（随主题/关键词/代表数字/寄语即时变化）；⑤「生成年度长图 9:16」与「生成摘要海报 3:4」按钮（yearBusy 时「正在冲印…」并禁用）；下方说明会带关键词/代表数字/寄语与二维码，手机端优先系统分享、桌面下载 PNG；
- 底部保留完整数据区 #year-full-data：明确文案「以下为截至 … 的账号累计公开足迹（不是单年增量）」、四格累计数字、facts、与社区同行进度条、三个社区小格、晒年报区（复制晒年报文案 / 去社区发帖）、换个人看看 / 打开挂饰编辑器、数据来源与本机日志说明。
- 从弹窗返回：挂饰/星愿弹窗关闭后自动回到年报；若原先在只读 TA 足迹页点星，关闭后要回到同一个人的只读页（App 保存 reportLookup，PersonalReport 挂载时按 initialLookupName 自动恢复查询并显示恢复占位）。

五、App / CommunityReport / 样式整合
10) App：
- 顶栏入口文案「年度报告」，有挂饰时带小圆点并默认 openReport('me')，否则 openReport('community')；
- 新增 reportLookup 状态并传给 CommunityReport/PersonalReport：手动查询成功写入被查昵称；reset/backToOwn/切回/关闭抽屉时清空；handleOpenGiftFromReport 保留 reportLookup 且 returnToReport='me'；handleOpenHangFromReport 清空 lookup；handlePickUserFromReport 回 community；
- handleYearReport(profile, blessing, theme, kind='long'|'summary')：仅本人可导出（非本人 toast「这是 TA 的公开足迹，只能查看；生成你自己的年报需要先挂上挂饰」），从 journal 读取 keyword/selectedStat/yearWish/theme，siteUrl 带 ?report=me，按 kind 生成摘要/长图并调用 shareOrDownloadBlob；文件名 `TRAE社区年度报告-<safe>.png` / `TRAE社区年度摘要-<safe>.png`；toast 区分「年度长图 / 摘要海报」与主题/系统分享；记录历史与日志 yearReports+1；
- handleCopyYearText 仅本人可调用，文案包含累计数字、人格、关键词、代表数字、2027 寄语、?report=me 链接与 #圣诞VibeCoding #TRAE社区；
- handleUpdateOrnament / handleUpdateGift 就地更新存储、状态、toast 与 journal（ornamentEdits / events，gift-edit 事件，不改 giftLog）；
- handleJournalPatch 合并 patch 并可选写一条 yearbook 事件。
11) CommunityReport：透传 initialLookupName/onLookupChange/onOpenGiftModal/onJournalPatch/onUpdateOrnament/onUpdateGift；Tab 增加 aria-controls、roving tabindex 与 ←/→/Home/End 键盘切换。
12) 新建 src/styles-yearbook.css 并在 main.tsx 紧跟 styles.css 引入：五幕步骤条、痕迹卡（lit 态）、挂球外框与祝福编辑、星愿卡（thanked 态）、证据选择卡、关键词 chips、实时预览（aurora/gold）、只读足迹、空态/加载、移动端单列与 reduced-motion 规则。
13) StoryOverlay 增加 onAutoStart 回调，开启自动播放时记录 storyAutoUsed。

六、测试与文档
14) 运行 npm run check；重启 node server.mjs；验证 /api/health 与 /api/user-summary?name=TRAE-小阳。
15) 新增 e2e/run-v5.mjs（Puppeteer + Edge）覆盖：
- ?report=me 五幕全流程与逐幕交互：痕迹点亮、外框/祝福就地改、星愿改祝福/年度感谢/弹窗回原幕、summary 证据与选代表数字、关键词候选与自定义、2027 寄语、主题实时预览；
- 摘要海报 1080×1440、长图 1080×1920（读 PNG IHDR 校验宽高、体积>300KB）、日志计数；
- 复制晒年报文案内容、只读 TA 足迹（无导出/分享、点星预填、关闭后回同一只读页、回到我的年报）、无挂饰空态与自己昵称仍只读、summary restricted 与 503 降级、移动端五幕无横向溢出、模拟 coarse pointer+navigator.share 的原生分享路径；
- 更新旧 run-v4/run-v3 选择器（入口默认进我的年报、五幕内星愿/主题选择器、新按钮文案）并重跑 run-v2/run-v3/run-v4/run-audit/audit-report-race/check-delivery。
16) 按新流程重拍截图（替换 24/25/26/27/29/40，新增 47–55，共 55 张），同步 README.md 与本流程总结 V5 章节。
```

**V5 验收清单**：

- [ ] 顶栏入口显示「年度报告」；有挂饰时带小圆点、点击直接进「我的年报」；无挂饰时先看到「社区年报」；`?report=me` 刷新时先显示找回挂饰占位而不是空表单
- [ ] 第一幕：7 类痕迹（有值的）可逐个点亮，全部点亮后文案变为「每一道痕迹都亮起来了」，有最近 3 条痕迹时间线
- [ ] 第二幕：换外框立即同步徽章与 `trae-xmas-ornament-v2.frame`；改祝福保存后 toast、3D 树挂饰/存储与日志 `ornamentEdits` 同步，按钮显示「祝福已同步」
- [ ] 第三幕：旧星愿无 `giftLog` 显示「更早之前」；改祝福后只改文字不改心意；选「年度最想感谢的人」有高亮徽章；点「再送一颗星愿」再取消，关闭后回到第 3/5 幕且数据不丢
- [ ] 第四幕：summary 正常时出现「公开足迹」证据卡（如「在社区出现过 281 天」「读过 37,766 帖」）、常逛板块、最常回复/被点赞、被采纳解答；选一张后出现「已选定…会写进海报」；`restricted` 时提示隐藏统计、503 时提示暂时没取到，两者都退回本机证据不崩
- [ ] 第五幕：关键词候选可切换、自定义「雪夜赶路人」→ 预览显示「「雪夜赶路人」」；保存给 2027 的话后按钮变「寄语已保存」；切「暖金」预览变 gold；预览同时显示代表数字「在社区出现过 281 天」
- [ ] 导出摘要海报 3:4 为 1080×1440 PNG、年度长图 9:16 为 1080×1920 PNG，两图均带关键词/代表数字/2027 寄语/二维码；长图页脚所有文字与二维码都在装饰边框内、不重叠；放大后二维码可扫
- [ ] 桌面下载 PNG；手机（或模拟 coarse pointer + `navigator.share`）调起系统分享，toast「摘要海报已调起系统分享」/「年度长图已调起系统分享」，取消分享不写生成记录
- [ ] 完整数据区标注「账号累计公开足迹（不是单年增量）」；复制晒年报文案含关键词、代表数字、2027 寄语、`#圣诞VibeCoding` 与 `?report=me` 链接
- [ ] 非本人只读页：标题「{name} 的 {year} 社区足迹」、徽章「公开资料足迹 · 不能导出或改写」、没有导出/复制按钮；点「为 TA 点一颗星」自动预填并展示是否已有星愿，关闭弹窗后回到同一个人的只读页；点「回到我的年报」回到自己五幕
- [ ] 无挂饰空态：主 CTA「挂上我的挂饰，开始我的五幕年报」可打开挂饰弹窗，关闭后回到空态；输入自己昵称仍只读并提供挂饰 CTA
- [ ] 移动端 390×844：五幕逐幕无横向溢出，按钮可点、实时预览与导出正常
- [ ] `npm run check` 通过；V5 E2E 39/39、V4 92/92、V3/V2/审查/竞态/交付检查全部通过且 Console 0 error；截图 55 张与 README/流程总结同步

**V5 实测踩坑**：

1. **只读页点星回来不能“回到自己”**：`handleOpenGiftFromReport` 原本统一 `returnToReport('me')`，而 `PersonalReport` 在弹窗打开时被卸载，手动查询的 `manual/profile` 全丢。解决：把 `reportLookup` 提升到 `App`，查询成功写入、切换自己的报告/关闭抽屉清空；重新挂载时 `PersonalReport` 以 `initialLookupName` 初始化只读恢复并显示「正在回到 @xxx 的社区足迹…」。不要只把 `reportTab` 留着不关抽屉——弹窗和抽屉的层级/焦点会打架。
2. **自动恢复查询别被 `busy` 卡死**：`runLookup` 开头有 `if (busy) return`，若初始 `busy=true` 会导致 mount effect 首次直接 return、永远停在加载占位。用独立的 `resuming` 状态做初始占位，`busy` 仍只表示用户手动查询中，`runLookup(...).finally(() => setResuming(false))`。
3. **`?report=me` 竞态**：挂饰是异步从 `/api/user` 恢复的。`PersonalReport` 在 `ornamentLoaded=false` 时渲染「正在找回你的挂饰…」占位；`audit-report-race.mjs` 拦截 `/api/user?` 延迟 2.2s，验证 1.2s 不出现空表单、4.7s 正确出现 `.year-report`。不要用 `setTimeout` 猜时间，按 `ornamentLoaded` 状态渲染。
4. **海报长图页脚越界**：1080×1920 外层圆角框在 y=36..1884，之前二维码 118px 放在 y=1764 → 底部到 1882，说明文字基线 1904 直接跑出边框。修复后二维码 92px、`qy=fy+12`（约 1752..1844），说明文字右对齐放二维码左侧，左栏文案收窄到 640px，三行基线 1781/1812/1846；改完用 PIL 裁底部 360px 目视复核，不要只信 canvas 不报错。
5. **二维码静区**：`qrcode-generator` 本身不画白边，`drawQrCode` 必须按 `cell = size/(count+8); pad = cell*4` 留标准 4 模块静区，再画深色模块；不要用固定百分比 padding（模块数多时会不足 4 模块，缩图后难扫）。
6. **`qrcode-generator` 的引入方式**：`import qrcode from 'qrcode-generator'`，调用 `qrcode(0, 'M').addData(text).make()`，通过 `getModuleCount()/isDark(r,c)` 自己按整数像素合并填充，避免模块间缝隙。
7. **受控输入测试不要三击清空**：Puppeteer `click({clickCount:3})` 在 React 受控 textarea 上常只选中部分文本，导致新值前保留旧前缀（本轮的祝福/关键词失败均由此而来）。测试统一用 `focus → Control+A → Backspace → type`。
8. **旧回归要跟着新交互改**：`run-v4` 里旧的 `.year-gift-item/.year-gift-head`、直接找 `.theme-chip`、按钮「生成年度报告 PNG」都不再是默认 DOM——星愿卡与主题 chips 分别在第三幕/第五幕，需先点 `.journey-step`；旧 `run-v3` 点 `.top-link` 默认进「我的年报」，要验证社区年报需先切 `.report-tab`「社区年报」。
9. **原生分享路径可测**：无头 Edge 默认不是 coarse pointer，可在测试页用 `evaluateOnNewDocument` 覆盖 `window.matchMedia('(pointer: coarse)')` 返回 `matches:true`，并用 `Object.defineProperty(navigator,'canShare'/'share')` 捕获传入的 `files/title/text`，断言 PNG File 文件名、体积与文案，且 toast 显示「已调起系统分享」。
10. **隐私与故障是两种文案**：`restricted:true` → 「这位伙伴在社区隐私设置里隐藏了部分统计…」；接口 503/超时 → 「暂时没取到社区公开足迹补充数据…」。两者都必须保留本机痕迹卡可选，不能因为 summary 失败让第四幕空白。
11. **`lastJourneyAct` 是回到原幕的关键**：`goAct` 必须把幕次写入 journal；从弹窗回来重新挂载时 `useState(() => clamp(journal.lastJourneyAct))` 恢复幕次。只读恢复不写 `lastJourneyAct`（始终从第一幕只读展示即可）。
12. **文案与布局一致**：第五幕预览实际位于定义区下方，文案应写「下面的实时预览会跟着你变化」，不要写「右边」。

---

### 阶段 5.10｜V6 纪念册年报：对照主流年度报告差距，把「可看」做成「可放映、可收藏、可送人」

V6 的起点是用户给的一张对照表（B 站 2025 时光大厦、QQ 2024/2022、网易云音乐 2025、Spotify Wrapped 2025、小红书 / 支付宝年度报告）。逐项借鉴后落成 6 件事：

| 参考平台的核心做法 | V6 在本项目里的落地 | 有意不做 / 数据边界 |
| --- | --- | --- |
| Spotify：分镜式浏览、可回看任意片段、可调播放节奏 | 全屏「年报放映模式」：一屏一幕共 6 屏，慢 8s / 标准 5.5s / 快 2.5s，暂停、数字键 1–6 / ←→ / 进度点回看，终章直接导出 | 不做自动循环播放与背景音乐，避免打扰；放映只读不改数据 |
| Spotify 每段可分享微卡片 + 支付宝/小红书截屏友好卡片、一句可转发的年度关键词 | 每幕 4:5（1080×1350）微卡片；第五幕 1:1（1080×1080）与 4:5（1080×1350）关键词卡；带二维码与印章 | 不伪造「只有 x% 的人和你一样」这类同好百分比（接口没有该数据） |
| QQ：限定勋章、隐藏款、互动彩蛋 | 走完五幕盖「2026 年报印章」；第一幕七类痕迹全亮触发隐藏彩蛋，解锁 `all-lit` 隐藏款；标准款可在全亮后升级；收进档案徽章墙 | 隐藏款只在本次报告里七类痕迹全亮时可触发，刷新后需重新点亮，不写死假状态 |
| 网易云：「年度之最」支持用户自主选择、多维度人格 | 第五幕「年度之最」五项：年度关键词、年度代表数字（第四幕选）、年度板块（公开足迹常逛 Top3）、年度最想感谢的人（第三幕选）、年度颜色（4 色，按本机数据推荐「数据推荐」、可改选），汇总显示并同步海报 | 推荐色只依赖本机日志/公开资料（挂饰/星愿/加入天数/故事/到访），不编造外部画像 |
| B 站 / QQ：双向情感互动、来自社区人物的惊喜 | 第三幕选定感谢人后 4 个动作：生成 4:5 年度感谢卡、为 TA 再点一颗星、查看 TA 的公开足迹、复制邀请文案邀 TA 领自己的年报；双人公开足迹对照 8 项公开累计并生成 4:5 对照卡 | 不做真人来信/明星语音/联合年报；双人对照只用公开累计数据，明确「不是联合年报」，看不到对方本机挂球、星愿与关键词 |
| B 站时光大厦 / QQ 一页一事的场景叙事 + 网易云年历时间线 | 年报改成「2026 纪念册」：和纸胶带封面、叠影页码、拍立得 / 票根 / 明信片卡片、缝线金边、年度颜色、封面印章；放映模式把五幕压成一屏一件事 | 社区没有逐月个人数据，因此不做假的月度曲线 / 年度年历柱状图 |

> **实机体验补充（2026-12-22）**：上面的对标结论最初来自用户给的对照表，没有竞品实机记录。之后在桌面 Edge 里真实走完了 B 站 2026 年度报告《宝藏博物馆》全流程（入馆授权 → 21 屏展品 → 称号与藏品墙 → 分享海报弹层 → 年度礼物外链 → 片尾彩蛋），逐屏记录、与 V7 的逐项对照和 7 条可落地建议见 `docs/Bilibili2026FieldNotes.md`（含体验账号个人数据，仅本机存档）。

#### 5.10｜可粘贴 Prompt（整段发给 TRAE，执行前确保 V5 全部通过）

```text
在现有 V5 项目上完成 V6「纪念册年报」，严格沿用现有设计语言（冬夜极光 · 鎏金玻璃）与全部既有功能，不要重写其他模块。所有数据必须真实，禁止编造月度个人数据、同好百分比、排名、真人来信或语音；双人对照只能使用公开累计数据并明确写「不是联合年报」。

一、数据结构与本机日志（types.ts / journal.ts）
1) types.ts 新增 YearColorId = 'aurora' | 'gold' | 'pine' | 'dusk'；YearJournal 新增字段：selectedCategory: string、yearColor: '' | YearColorId、sealAt: string、sealVariant: '' | 'standard' | 'all-lit'、visitedActs: number[]、microCards: number。normalizeJournal 对缺字段/旧日志/异常值全部安全回填（visitedActs 只保留 0–4 的数字去重，sealVariant 只接受 standard/all-lit，yearColor 只接受四色）。
2) journal.ts 新增 YEAR_COLORS 与 yearColorDef、recommendYearColor(profile, journal, giftsCount, hasOrnament)：
- 四色：极光蓝 aurora（#7cc4ff）、炉火金 gold（#ffcf6e）、松针绿 pine（#87e0b0）、暮霞紫 dusk（#c7a6ff），各带 soft 与一句 hint；
- 推荐规则：有挂饰或星愿≥1 → gold；profile.joinedDays ≥ 180 → pine；storyChapters ≥ 3 或 litTreeCount ≥ 2 → aurora；visitDays ≥ 3 → pine；否则 dusk；
- 推荐只由本机数据推导；用户未选时 UI 显示推荐色，但推荐徽标要标在推荐项上（即使当前 active 是用户另选的色）。

二、放映模式（新建 src/components/YearCinema.tsx）
3) props：slides: CinemaSlide[]（key/label/title/content）、index、onIndex、onClose、theme('aurora'|'gold')。用 createPortal 挂到 document.body。
4) 结构：.year-cinema[role=dialog][aria-modal=true] > .cinema-backdrop + .cinema-stage[theme]；顶部 .cinema-brand「TRAE 社区 · 2026 年报放映」+ .cinema-dots（6 个 .cinema-dot，role=tab，aria-selected/aria-current，含短标签，点击回看）+ .cinema-close「退出放映」；中部 .cinema-frame > .cinema-slide（key 随幕次重放入场）> .cinema-slide-head（.cinema-slide-head span 显示 01 / 06 … 06 / 06）+ h3 标题 + .cinema-slide-body；底部 .cinema-progress + .cinema-controls（上一幕、主按钮 .cinema-play：暂停放映/继续放映/放映结束、.cinema-speed-chip ×3：慢 8s / 标准 5.5s / 快 2.5s、下一幕）+ .cinema-hint。
5) 自动推进：默认 playing=true、speed=5500ms；到最后一屏自动停止；播放中每 speed 推进一屏并清理定时器。空格切换暂停/继续（焦点在 BUTTON 时不抢），按钮在终章禁用并显示「放映结束」。
6) 键盘必须用 window.addEventListener('keydown', onKey, true) 捕获阶段：Escape preventDefault + stopImmediatePropagation + 只调用 onClose（不能冒泡去关掉外层年报抽屉）；←/PageUp 上一幕、→/PageDown 下一幕；数字键 1–9 跳到对应幕（不存在忽略）；输入框/文本域/下拉框里不拦截方向键与数字键。
7) 在 PersonalReport 五幕头部加 .year-cinema-open 按钮「放映模式」：打开时 cinemaIndex=当前幕；slides 共 6 屏：痕迹/挂球/星愿/足迹/定义 + 终章。各屏只读展示当前数据（痕迹总数/亮点、挂球与外框祝福、星愿数与感谢对象、第四幕代表数字与公开足迹、第五幕关键词/年度板块/年度颜色/2027 寄语与印章）；终章含年度关键词、代表数字、年度板块、年度颜色、年度感谢对象、印章状态（未盖章提示；已盖章展示 SealBadge 与文案）与 .cinema-export-actions（生成年度长图 9:16、生成摘要海报 3:4、回到编辑）；放映不改动已保存的选择。

三、年报印章与限定隐藏款（新建 src/components/SealBadge.tsx）
8) SealBadge({variant:'standard'|'all-lit', size=88, className?})：span.seal-badge + seal-standard 或 seal-all-lit，style 设 --seal-size；role=img，aria-label 区分「2026 年报印章 · 五幕完成」与「2026 年报印章 · 七类痕迹全亮的隐藏款」；内部 i★ / b 2026 / em「年报印章」或「全亮隐藏款」/ small「五幕完成」或「七类痕迹全亮」。
9) PersonalReport：goAct 时把当前幕 index 并入 journal.visitedActs（仅本人报告）；allActsVisited = [0,1,2,3,4] 全部访问过；first-act 的 traces 全部在 litTraces 中即 allLit。第一幕 allLit 时渲染 .trace-easter[role=status]：「隐藏彩蛋 · 七类痕迹全亮」+ 去第五幕盖隐藏款的说明。
10) 第五幕 .seal-panel 三态：
- 未解锁 .seal-locked：「年报印章待解锁 · 已走过 N / 5 幕」+ 链接回第一幕；
- 可盖章 .seal-ready：说明 + .seal-stamp-btn「盖下 2026 年报印章」；
- 已盖章 .seal-earned：SealBadge + 「2026 年报印章 · 全亮隐藏款」或「2026 年报印章 · 五幕完成」+「已收进『我的圣诞档案 · 年报徽章』」；若 sealVariant==='standard' 且当前 allLit，显示 .seal-upgrade-btn「升级为全亮隐藏款」。
11) stampSeal() 通过 onJournalPatch 写入 { sealAt: new Date().toISOString(), sealVariant: allLit ? 'all-lit' : 'standard' }，并写入年度日志事件：隐藏款用「盖下了 2026 年报隐藏款印章（七类痕迹全亮）」，标准款用「盖下了 2026 年报印章」；不额外弹 toast。封面（.year-cover.album-cover）在 sealVariant 存在时渲染 .year-seal.year-seal-cover（SealBadge size=82 + 「NO.2026 · 已盖章」）；实时预览右下角有 .preview-seal（size=58）。

四、年度之最五项与纪念册视觉（PersonalReport.tsx / styles-yearbook.css）
12) 第五幕定义区调整顺序：①关键词候选与自定义；②写给 2027 的话；③海报配色 chips（极光蓝/暖金，继续写 journal.reportTheme + 事件）；④ .category-chips 年度板块（取 summary.topCategories.slice(0,3)，activeCategory = journal.selectedCategory || 第一项；点击写 {selectedCategory} + 事件「把「X」选为年度板块」；无数据时按 loading/无可用给说明，不报错）；⑤ .color-chips 年度颜色（YEAR_COLORS 4 个 role=radio，style 设 --chip-color，选中的写 {yearColor} + 事件；推荐项带 <em>数据推荐</em>）。
13) .annual-picks 汇总「我的年度之最」5 项：年度关键词（effectiveKeyword）、年度代表数字（effectiveStat）、年度板块（activeCategory）、年度最想感谢的人（journal.thankedUsername 或「还没有选择」）、年度颜色（带色点）。
14) 统一派生值：activeColorId = journal.yearColor || recommendedColor；activeCategory = journal.selectedCategory || summary?.topCategories[0]?.name || ''；effectiveKeyword = activeKeyword || persona.title；effectiveStat = selectedStat ?? { key:'default:joined', label:'加入社区', value: fmt(year.joinedDays), unit:'天', hint:'与社区相遇', source:'local' }。根容器 .year-report 设 --year-accent / --year-accent-soft 为年度颜色；封面增加 .album-cover + .album-tape（「2026 · MY YEARBOOK」）与 .year-cover-tags（.year-participate-badge + .year-color-chip）；内页 .journey-card.album-page 带 .album-page-mark（01–05 叠影页码）。
15) 实时预览 .year-live-preview：class 带 theme 与 has-seal（sealVariant 存在时）；.preview-stat 显示「年度代表数字 · {effectiveStat.label} {effectiveStat.value} {effectiveStat.unit}」，未选 selectedStat 时追加「（默认）」；.preview-picks 显示「年度板块 · … ｜ 年度颜色 · …」；.preview-wish 与 .preview-foot 在 .has-seal 时右侧留 68/72px 给印章，移动端不压字。
16) styles-yearbook.css 追加 V6 全套样式：纪念册封面/和纸胶带/叠影页码/拍立得/票根/明信片/缝线金边/印章（seal-standard 与金色闪光的 seal-all-lit）/放映舞台（cinema-top、cinema-dots、cinema-frame、cinema-slide 入场、cinema-controls、速度 chip、移动端适配）/微卡片导出区/年度之最/板块与颜色 chips/双人对照（compare-pair、三栏 vals、左右条、移动端单列）/档案徽章墙；并覆盖 prefers-reduced-motion。

五、每幕微卡片、关键词卡、感谢卡、双人对照卡（shareCard.ts / App.tsx）
17) shareCard.ts 新增：export type MicroCardVariant = 'act' | 'keyword' | 'thanks' | 'compare'；接口 MicroCardInput { variant, ratio: '1:1'|'4:5', profile, frame?, recipient?, sender?, theme, yearColor?, year, kicker?, title, subtitle?, lines?: {label,value,unit?}[], quote?, quoteBy?, chips?, moodLabel?, left?, right?, siteUrl, sealVariant? }；CompareSide { profile, rows:{label,value}[] }。
18) renderMicroCard：宽度固定 1080，ratio 1:1 → 1080×1080，否则 1080×1350；沿用年度长图背景/配色（microPalette 结合 theme 与 yearColor）；带二维码（4 模块静区，内容 ?report=me）、头像/外框、页脚；非 compare 且 sealVariant 存在时画 2026 印章。
- act：kicker + 标题 + 副标题 + 最多 3 行数据 + 引用 + chips；
- keyword：kicker「2026 年度关键词」+ 大号「关键词」（自定义关键词用实际 measureText 宽度从 104px 逐档缩小到 ≤48px，最大宽度 880，保证完整不省略）+ 人格副标题 + 代表数字行 + chips + 寄语；
- thanks：kicker「2026 · 年度感谢卡」+「谢谢你，{recipient.name}」+ 星愿引用 + moodLabel + chips + 落款；
- compare：kicker「2026 · 双人公开足迹对照」+ 标题「我们的 2026 足迹对照」+ 两人头像/昵称 + 8 行三栏对照（标签居中最大宽 196；左值右对齐右边界 390 最大宽 246；右值左对齐 690 最大宽 246；VS 居中）+ 明示「只对照公开累计足迹，不是联合年报」。
19) 导出 generateActCardBlob / generateKeywordCardBlob(input, ratio) / generateThanksCardBlob / generateCompareCardBlob。
20) 年度长图 generateYearReportBlob 与摘要 generateYearSummaryBlob 的 YearReportInput 新增 selectedCategory?、yearColor?、sealVariant?：长图与摘要在原有内容上补「年度板块 · 年度颜色」（长图在底部信息区按剩余宽度动态排字 extraMax，20/19px 两行同基线；摘要用固定安全宽），并绘制印章：长图印章中心 (W - secLeft - 44, 1440)，底部页脚基线相对 fy 上移到 +36/+64/+94；摘要底部页脚分隔线/两行文字上移到 1298/1332/1368，留在内框线 1392 内。
21) App.tsx：YearReportKind 扩展为 'long'|'summary'|'act'|'keyword1'|'keyword45'|'thanks'|'compare'；handleYearReport(profile, blessing, theme, kind, extra) 按 kind 生成：
- act：文件名 `TRAE社区年度微卡-<safe>-第N幕.png`，历史「微卡片 · 名字（第 N 幕）」，事件 micro-card；
- keyword1/45：文件名 `TRAE社区年度关键词卡-<safe>-1x1.png` / `-4x5.png`，历史「关键词卡 1:1/4:5 · 名字「关键词」」；
- thanks：需 extra.thanksRecipient，文件名 `TRAE社区年度感谢卡-<safe>-致<safe收件人>.png`，分享文案以「谢谢你，@TA…」开头；
- compare：需 extra.compare，文件名 `TRAE社区年度双人对照卡-<safe>-<safe对方>.png`；
- 以上四类只递增 journal.microCards；只有 long/summary 递增 yearReports；成功分享/下载才 pushHistory + 写日志，取消分享不记；toast 分别用「第 N 幕微卡片已生成…」「年度感谢卡已生成…」「双人足迹对照卡已生成…」。
22) 新增 handleCopyInviteUser(username)：复制「我在『TRAE 社区圣诞树』生成了一份 2026 参与式年报。你也来输入社区昵称 {username}，点亮自己的五幕年报，生成带二维码的年度海报：{?report=me}」+ #圣诞VibeCoding #TRAE社区；toast「已复制给 @xxx 的邀请文案…」；通过 onCopyInviteUser 透传给 PersonalReport。

六、第三幕感谢动作与双人公开足迹对照（PersonalReport.tsx）
23) 第三幕：thankedGift（由 journal.thankedUsername 与 ownGifts 匹配）存在时，在按钮区下方渲染 .thanks-actions：标题「把谢谢真正送给 @xxx」+ 4 个按钮：
- .thanks-card-btn「生成感谢卡 4:5」→ onGenerateYearReport(..., 'thanks', { thanksRecipient, summary, category, colorLabel })；
- 「为 TA 再点一颗星」→ onOpenGiftModal(thankedGift.profile.username)（自动预填，关闭后仍回到第三幕且保留感谢对象）；
- 「查看 TA 的公开足迹」→ void runLookup(thankedGift.profile.username)（进入只读，不丢感谢状态）；
- 「邀 TA 也生成年报」→ onCopyInviteUser(thankedGift.profile.username)。
24) 完整数据区（#year-full-data）追加 section#year-compare.year-compare：标题「双人公开足迹对照」+说明「只对照公开累计足迹…不读取 TA 的本机参与记录——这是公开足迹对照，不是联合年报」。表单 #compare-nick-input + 提交「开始对照」；建议 chips 来自自己 summary 的 mostRepliedUsers / mostLikedByUsers / thankedUsername（去重、去掉自己、最多 4 个）。
25) runCompare：空输入提示；与本人相同提示「不用和自己对照…」；lookupUser 处理 not_found / bad_name / 网络失败三种中文错误；查询后再次判断是否本人；再 fetchUserSummary；结果保存 { profile, summary, restricted, unavailable }，不阻塞界面。
26) 对照板 .compare-board：两人头像/昵称/「我」「社区伙伴」/VS；restricted 或 unavailable 时说明缺失项以「—」显示；8 行 .compare-row（role=table）：加入天数（year.joinedDays，单位天）、公开到访（daysVisited，天）、读过帖子（postsReadCount）、逛过主题（topicsEntered）、送出赞（likesGiven）、收获赞（likesReceived）、回复数（postCount）、被采纳（solvedCount）；每行 .compare-row-vals 三栏（左值/标签/右值）+ 两条 .compare-bar（i 宽按两者最大值比例，缺失为 0）；按钮「生成双人对照卡 4:5」→ onGenerateYearReport(..., 'compare', { compare: { otherProfile, rows }, summary })；「清除对照」重置；说明「对照卡只含公开累计足迹，不是联合年报；对方挂球/星愿/关键词属于本机记录，这里看不到」。
27) 只读报告保持 V5 语义不渲染以上导出、编辑、对照与微卡按钮。

七、档案与样式整合
28) MyArchive.tsx 新增 .archive-badges 区（aria-label「我的年报徽章」）：标题「年报徽章」；有 sealVariant 时显示 .archive-seal-row（SealBadge size=96 + 文案「2026 年报印章 · 全亮隐藏款/五幕完成」+ 盖章日期/「留存微卡片 N 张」）与 .archive-seal-tags（年度颜色 · X、年度板块 · X、年度关键词 · X，只显示有值的）；无印章但有所选年度项时也显示对应 tags。
29) CommunityReport 透传新增回调/属性；main.tsx 不需要新增文件引入（仍 styles.css + styles-yearbook.css）。

八、构建、测试与文档
30) 运行 npm run check；重启 node server.mjs；确认 /api/health 与 http://localhost:5178 直接提供新构建。
31) 新增 e2e/run-v6.mjs（Puppeteer + Edge；独立 downloads-v6 与截图目录），至少覆盖 37 项检查：旧日志迁移默认值、纪念册封面、第一幕全亮彩蛋与 visitedActs、第三幕感谢四动作/邀请文案/查看足迹后返回保留、第五幕年度板块与年度颜色推荐标记/切松针绿/持久化、年度之最五项、关键词保存与实时预览、第 1/5 幕微卡、关键词卡 1:1/4:5、隐藏款盖章、标准款盖章+升级、带印章长图 1080×1920 与摘要 1080×1440、microCards 与 yearReports 计数分离、放映模式定位/暂停/提速自动到终章/进度点与键盘/Esc 仅关放映、双人对照 intro/空值自己查无/8 行 16 bar/对照卡/restricted 降级、封面与档案徽章、390×844 第五幕/放映/双人对照三屏无横向溢出。脚本注意：顶层不要用 `const URL` 遮蔽 Node 全局 URL；查无此人测试用 200 空对象 {} 避免浏览器 404 资源日志；Ghost 等真实数据以拦截 fixture 为准；测试脚本顶部 URL 常量改名 BASE。
32) 复跑 run-v5 / run-v4 / run-v3 / run-v2 / run-audit / audit-report-race / check-delivery，全部必须通过（V4 92/92、V5 39/39、V6 37/37、Console 0 runtime error）。
33) 截图归档：新增 56–75 共 20 张（V6 所有关键界面与导出物料，导出图直接复制下载文件并目检），同步 README.md 与本流程总结 V6 章节（功能表、目录、localStorage、验证、阶段 5.10、文件地图与复核清单）。README 与文档统一写 75 张，不再出现 55 张旧计数。
```

**V6 验收清单**：

- [ ] 桌面 1440×900 打开「我的年报」：封面有和纸胶带与年度颜色 chip；未盖章时无封面印章；第五幕切年度颜色（如松针绿）后封面与预览强调色同步，且「炉火金」上仍标「数据推荐」
- [ ] 第一幕把有值的痕迹全部点亮 → 出现「隐藏彩蛋 · 七类痕迹全亮」；第五幕走完五幕出现「盖下 2026 年报印章」→ 点击得到「全亮隐藏款」，封面/第五幕/预览/终章/档案都显示 `all-lit` 徽章
- [ ] 另起一条路径：先不点全第一幕，走完五幕盖章得标准款「年报印章 · 五幕完成」；再回第一幕点亮全部后回第五幕 → 出现「升级为全亮隐藏款」按钮，点击后升级
- [ ] 第三幕选中 Fire → 出现四个按钮：生成感谢卡 4:5 下载 1080×1350 且抬头「谢谢你，Fire」；「为 TA 再点一颗星」预填 Fire；「查看 TA 的公开足迹」进入只读后关闭/回到我的年报，感谢对象仍是 Fire；「邀 TA 也生成年报」复制文案含 `?report=me` 与 `@Fire` 的昵称
- [ ] 第五幕年度之最五项全部有值/占位合理；未选代表数字时预览显示「年度代表数字 · 加入社区 N 天（默认）」
- [ ] 每幕「生成这一幕微卡片 4:5」下载 1080×1350，只带本幕信息；第五幕「生成关键词卡 1:1」1080×1080、「生成关键词卡 4:5」1080×1350，自定义 7 字关键词完整显示；`microCards` 只增微卡计数，`yearReports` 只随长图/摘要增加
- [ ] 「放映模式」：一屏一幕共 6 屏，打开在当前幕；暂停后不自动走；速度切「快 2.5s」约 2.5 秒推进；数字键 1–6、←→、进度点可跳转；空格暂停/继续；Esc 只退放映、年报仍在；终章能导出长图/摘要或「回到编辑」
- [ ] 带印章的年度长图 1080×1920 与摘要 1080×1440：年度板块、年度颜色、页脚、印章不越框不重叠；长图底部页脚不压左下装饰线；摘要页脚在 1392 内框线之内
- [ ] `#year-compare`：空输入/自己/查无此人给中文错误；输入 Fire 显示 8 行对照与左右条；生成 4:5 对照卡且三栏数字与标签不重叠；对方 restricted 时对应项显示「—」并出现提示；无异常时全流程 Console 无 error
- [ ] 390×844：第五幕（年度之最 + 预览印章不压字）、放映模式、双人对照三屏无横向溢出
- [ ] 档案「年报徽章」区展示印章、年度颜色、年度板块、年度关键词、微卡片计数；刷新后仍保留
- [ ] `npm run check` 通过；`run-v6` 37/37、`run-v5` 39/39、`run-v4` 92/92、`run-v3`/`run-v2`/`run-audit`/竞态/`check-delivery` 全部通过；`screenshots/` 75 张；README 与流程总结同步 V6

**V6 实测踩坑（本轮真实踩过的坑）**：

1. **测试脚本顶层 `const URL = 'http://localhost:5178/'` 遮蔽了 Node 全局 URL**：请求拦截回调里的 `new URL(u)` 抛错又被 `try/catch` 吞掉，导致 fixture 不生效、测试拿到真实 Fire 数据、断言全错。解决：顶部常量改名 `BASE`。写 Puppeteer/Node 脚本永远不要用 `URL`、`fetch`、`crypto` 这类全局名做局部变量。
2. **「数据推荐」标记是标在推荐色上，不是标在当前选中色上**：默认推荐炉火金，但用户切到松针绿后，当前 active 是松针绿，而 `<em>数据推荐</em>` 仍应在炉火金 chip 上；E2E 断言要分开查「炉火金 chip 含 em」和「松针绿 chip 有 active」。
3. **印章/升级动作没有 toast**：`stampSeal()` 只走 `handleJournalPatch` 写日志与状态，不弹 toast；E2E 不要等 `.toast`，应等 `.seal-earned` 出现并读 localStorage 的 `sealVariant`。若产品上想更明显，可以后续单独加 toast，但 V6 保持安静盖章。
4. **故意查无此人的 404 会污染 Console**：`run-v6` 里用 `page.route` 拦截 `/api/user?name=Ghost` 返回 404 会让浏览器记一条 `Failed to load resource: 404`；但 `lookupUser` 对 404 与空对象 `{}` 都会判 `not_found`。测试里统一回 200 `{}`，才能保持「0 runtime errors」。
5. **关键词卡 7 字自定义关键词被截成省略号**：`fitText` 只按字符数截断，`「长情的常青松枝」` 放不下。解决：关键词专用排字——从 104px 起按实际 `measureText` 宽度逐档缩小（最小 48px），最大宽 880；不要用固定省略号牺牲用户亲手写的词。
6. **双人对照卡数值与标签重叠**：初版左值居中 x478、标签居中 540、右值 x602，左右数字直接压住标签。改成三栏：标签居中最大宽 196，左值在 x≤390 区域右对齐（最大宽 246），右值在 x≥690 左对齐（最大宽 246），VS 居中；移动端/卡片都要用真实合成图目检。
7. **年度长图「年度板块 · 年度颜色」太长被截断、页脚压装饰线**：`extraMax` 要按 `W - secLeft - sealArea` 的真实剩余宽度动态计算；两行 20px/19px 同基线 y=1508；印章中心从 `(W-secLeft-46,1446)` 挪到 `(W-secLeft-44,1440)`；页脚三行从 `fy+24/+52/+82` 类位置整体下移/重排到 `fy+36/+64/+94`，给左下角花线让位。改 canvas 排版必须下载 PNG 后裁底部放大看，不能只看预览。
8. **摘要海报底部文字快贴内框线**：原页脚 y1394 压到 y1392 的内框线。把分隔线与两行文字整体上移到 1298/1332/1368，并复核框内留白 ≥20px。
9. **实时预览与口径不一致**：没有 `selectedStat` 时 `.annual-picks` 已用默认 `effectiveStat`，但 `.preview-stat` 还提示「还没选年度代表数字」。统一成「年度代表数字 · 加入社区 N 天（默认）」，让预览与海报/放映口径一致。
10. **移动端预览右下角印章压住「写给 2027」和页脚**：预览容器加 `.has-seal` class，`.preview-wish` 右内边距 68px、`.preview-foot` 右内边距 72px；390×844 重拍确认两行文字正常换行且不压印章。
11. **`Esc` 被外层年报抽屉抢走**：App 在 window 上有年报 Esc 监听；YearCinema 的键盘监听必须注册在捕获阶段（第三参 `true`），Esc 时 `stopImmediatePropagation()` 阻止冒泡，才能只关放映。测试要断言按 Esc 后 `.year-cinema` 消失但 `.report` 仍在。
12. **放映自动推进的定时器依赖**：`useEffect` 要依赖 `[playing, safe, speed, last, onIndex]`，切速度/暂停/跳幕都清旧定时器，否则暂停后再播放会立即跳两幕；终章 `safe >= last` 时置 `playing=false`。
13. **画像类差距要克制**：对照 B 站「兴趣六边形 / 星球」、小红书「同好百分比」、QQ「限定勋章 + 隐藏款」时，勋章/隐藏款可以做且已做，但没有数据支撑的六边形数值、同好百分比、排名、逐月活跃曲线一律不编；双人对照明确写「不是联合年报」，只列 8 项公开累计并处理隐私隐藏。这样既丰富又不违背真实数据原则。（V8 更新：`forum.trae.cn` 公开用户目录可采集年度统计，已用 1,986 位公开样本补上「样本内百分位 / 年度称号」，口径见 5.11）

---

### 阶段 5.11｜V8 年度公开样本比对与年度称号：把「排名 / 同好」做成有口径的真实数据

**背景**：V6 曾把「排名 / 同好百分比」列为数据边界不做。2026-12-22 实机体验 B 站 2026 年度报告《宝藏博物馆》（记录见 `docs/Bilibili2026FieldNotes.md`）后确认：`forum.trae.cn` 的**公开用户目录** `/directory_items.json` 支持 `period=yearly` 与 9 种排序（`post_count / topic_count / likes_received / likes_given / days_visited / posts_read / topics_entered / solutions / gamification_score`），每页 50 条、可翻到 `page=10`（`page≥11` 返回 400），属于公开可采集数据。

**做了什么**
- `scripts/collectCohort.mjs`（`npm run cohort`）：9 维度 × 可翻页范围按用户名去重 → `server/data/cohort.json`（1,986 行纯数值，列：`days_visited, posts_read, topics_entered, likes_given, likes_received, post_count, topic_count, solutions, gamification_score, trust_level`；不保存用户名）
- `server/api.mjs`：`loadCohort()` 读取一次并做各列升序索引；`buildCohortStats(summary)` 对 8 项摘要字段二分求 `percentile`（严格低于你的样本占比，一位小数）与 `rank`（1 + 严格高于你的人数）；`/api/user-summary` 响应新增 `cohort`（`restricted` 与样本缺失时为 `null`）
- `src/lib/yearbook.ts`：`cohortStatForStatKey(statKey, cohort)` 把第四幕「公开足迹」证据卡映射到样本维度；`buildYearTitle(cohort)` 取百分位最高项 → 8 个称号之一 + 四档（样本前 5% / 前 20% / 前一半 / 从容同路）+ 判词
- `PersonalReport.tsx`：证据卡底部「超过样本 xx% · 第 N / 1,986 名」+ `.cohort-note` 口径说明；第五幕印章下 `year-title-card`（未盖章「？？？」→ 盖章后揭晓）；实时预览 `.preview-title`；放映终章 `.cinema-finale-title`
- `shareCard.ts` + `App.tsx` + `CommunityReport.tsx(YearExportExtra)`：盖章后年度长图 / 摘要海报在社区人格旁多一枚「年度称号 · xxx」胶囊
- `styles-yearbook.css`：V8 段样式与 `v8TitleReveal` 动效（`prefers-reduced-motion` 关闭）

**验收（实测 2026-12-22）**
- [ ] `npm run cohort` → `sampleSize=1986`，每维度 11 页 / 550 条
- [ ] `/api/user-summary?name=TRAE-小阳` → `cohort.sampleSize=1986`、8 项 dims（如 `daysVisited: percentile 99.7, rank 5`）
- [ ] 桌面 1440×900：第四幕 6 张公开足迹证据卡均带百分位与口径说明；第五幕盖章前「？？？」、点击「盖下 2026 年报印章」后 `.year-title-card.revealed` 出现（称号「常驻看馆人」）
- [ ] 手机 390×844：无横向溢出；称号卡与海报正常
- [ ] 导出摘要海报与长图：人格胶囊旁出现「年度称号 · 常驻看馆人」，无压字
- [ ] `npm run check` 通过

**V8 实测踩坑**
1. **fixture 不要「先 goto 再写 localStorage」**：App 首次挂载会用默认空 journal 覆盖 localStorage，导致 `visitedActs` 只剩当前幕 → 用 `page.evaluateOnNewDocument` 在页面脚本前注入 fixture。
2. **百分位取整会变「超过 100%」**：1981/1986 = 99.75%，四舍五入成 100% 很不诚实；后端保留一位小数（99.7），前端整数不带小数。
3. **判词别把维度名裸拼进句子**：「你的在社区出现的天数排第 5 名」读着别扭；维度名改成名词短语（到访天数 / 读帖数 / 回复数）并加「」。
4. **口径必须写在脸上**：样本来自 9 个年度榜单去重合并、偏向活跃伙伴，所以文案一律「样本内 / 公开样本伙伴」，并附来源、采集日期、样本量与偏差说明；样本缺失 / 隐藏统计时不显示称号卡与百分位。

> 仍然不做：全站百分比（没有全站年度活跃基数）、同好百分比、真人问候视频 / 来信。

---

### 阶段 5.12｜V7→V9 前端打磨：冬夜极光纪念册 + B 站实机体验逐条落地

**背景**：用户要求「解决前端简略的问题，另外根据项目的调研报告，完善用户年度报告的体验」。V7 先把五幕年报从表单卡片升级成「冬夜极光 · 鎏金玻璃」纪念册（宽屏左右跨页：左栏封面 / 头像 / 年度关键词固定，右栏幕内容滚动；顶部五幕进度条；幕后大号衬线章节序号；`screenshots/76–80`）。随后用户要求在 Edge 里**实机体验 B 站 2026 年度报告《宝藏博物馆》**（不只看二手报道），逐屏记录 21 屏写成 `docs/Bilibili2026FieldNotes.md`，提炼 7 条建议 ①–⑦：

| # | B 站做法 | TRAE 树上对应落地 | 版本 |
| --- | --- | --- | --- |
| ① | 数字拟物换算（「相当于看了 X 部电影」） | 每个年度代表数字加一句只用真实字段推导的「换算 · …」 | V9 |
| ② | 第一幕「2026 的时刻」时间轴闪回 | 本机日志 4 个真实时间戳（首次到访 / 最近回来 / 第一颗星愿 / 盖印时刻） | V9 |
| ③ | 年度称号 + 样本排名（「前 x%」） | 公开用户目录 1,986 位年度样本内百分位 / 排名 + 盖章揭晓年度称号 | V8 |
| ④ | 徽章/勋章与年度藏品一屏总览 | 第五幕「预览年度藏品」弹层：六件藏品 + 写给 2027 的话 + 直接导出 | V9 |
| ⑤ | 放映/翻页时的数字滚动揭晓 | `YearCinema` 每屏数字 0→目标值滚动 | V9 |
| ⑥ | 氛围化转场与大字号视觉 | V7 纪念册跨页 / 水印 / 仪式感动效 + V9 弹层与时刻动效 | V7 / V9 |
| ⑦ | 引导分享、给出「你的年度色/关键词」可收藏物 | V6/V8 已有年度颜色、关键词卡、双胶囊海报；V9 藏品弹层串联 | 已有 + V9 |

**V9 做了什么**
- `types.ts`：`YearStatOption` 增加可选 `convert?: string`
- `journal.ts`：`dayOfYearNow()`、`oneDecimal()`、`buildStatConvert()`；`buildYearStatOptions(journal, giftsCount, hasOrnament, summary, stats?: OverviewStats | null)` 新增第 5 参（`PersonalReport` 传入 `overview.stats`），公开足迹 6 项与本机痕迹 2 项按真实数值推导换算，默认「加入社区 N 天」换算成年月
- `yearbook.ts`：`YearMoment` 与 `buildYearMoments(journal)`（`firstVisitAt` / `lastVisitAt` / `giftLog` 最早时间 / `sealAt`，Asia/Shanghai 格式化为「1月27日 10:00」，最多 4 条，缺失不出）
- `PersonalReport.tsx`：第一幕 `.moment-block`（2026 的时刻）；第四幕证据卡 `.evidence-convert` / `.evidence-chosen-convert`；实时预览 `.preview-convert`；第五幕 `.year-cert-btn`「预览年度藏品」+ `createPortal` 到 `body` 的 `.cert-mask` / `.cert-modal`（6 个 `.cert-tile`：代表数字 wide、板块、颜色、感谢的人、称号、年报印章；`.cert-wish`；下载长图 / 摘要 / 返回继续编辑；Esc 捕获阶段只关弹层）
- `YearCinema.tsx`：每屏切换后对 `.cinema-big > b` 与 `.cinema-list > li > b` 做 0→目标值 900ms easeOutCubic 数字滚动（保留前缀 / 单位 / 千分位 / 小数；跳过 <5 的数字与 1900–2100 年份；`prefers-reduced-motion` 直出；cleanup 还原原文）
- `styles-yearbook.css`：追加 V9 段（换算行 / 时刻卡 / 藏品弹层 / `v9MaskIn` `v9CertIn` 动效 / ≤430px 适配 / reduced-motion 关闭）

**验收（实测 2026-12-22，脚本 `shoot-v9.mjs`，截图 `screenshots/88–96`）**
- [x] `npm run check` 通过
- [x] 第一幕 4 条时刻：「第一次来到树下 1月27日 10:00 / 最近一次回来 12月22日 12:06 / 第一颗星愿亮起 12月19日 18:00 / 盖下 2026 年报印章 12月21日 22:00」
- [x] 第四幕 6 张证据卡均有换算（如「今年已过的 356 天里来过 79%」「日均读 106 帖，约等于社区全部帖子的 4.5%」「约等于社区 99,049 个主题帖的 10%」「平均每 1.4 天送出 1 个赞」「平均每条回复收获 4.3 个赞」「日均写下 4.5 条回复」）；选定后 `.evidence-chosen` 同步带换算
- [x] 第五幕「预览年度藏品」打开弹层，6 个 tile 文本正确（代表数字含换算 + 样本百分位、称号「常驻看馆人 / 样本前 5% · 样本第 5 名」、印章「全亮隐藏款」）；Esc 后 `{modal:false, report:true, drawer:true}`（只关弹层）
- [x] 放映数字滚动 mid `["5","0 天","1 颗","2 次","0 章"]` → final `["21","5 天","1 颗","2 次","6 章"]`
- [x] 手机 390 无横向溢出 `{sw:390,cw:390}`；浏览器控制台 `ERRORS=[]`

**V9 实测踩坑**
1. **`normalizeJournal` 会丢未声明的字段**：换算只存进选项对象里，不要依赖回读 journal 的 `selectedStat.convert`；渲染时以 `selectedStatKey` 从 `statOptions` 里取并回退 `stat?.convert`。
2. **弹层的 Esc 必须抢在年报抽屉之前**：在 `document` 捕获阶段监听 keydown，`certOpen` 时 Esc 调 `stopImmediatePropagation()` 并只关弹层；依赖 useEffect 顺序不可靠。
3. **数字滚动别把年份和小数字也滚了**：`1900–2100` 与 `<5` 的数字直接跳过，否则「2026」会从 0 滚出来显得滑稽；`prefers-reduced-motion` 下必须直出最终文本。
4. **换算要过「诚实」关**：所有换算只用真实字段 + 今年已过天数（动态计算，不写死 365）+ 社区统计；「约等于社区全部帖子的 4.5%」这类说法要把分母写清，算不出（除数为 0 / 缺字段）就不显示该行。

> V7/V8 说明见 `docs/Bilibili2026FieldNotes.md` 与阶段 5.10/5.11；V8 明细见阶段 5.11。

---

### 阶段 5.13｜V10 UI 风格对齐 trae.cn 官方站：UI 换「近黑 + 荧光绿」，圣诞树本体保持原样

**背景**：用户指示「UI 风格参考 trae.cn」。用 puppeteer + Edge 实测 trae.cn 首页（`https://www.trae.cn/`）与下载页（`https://www.trae.cn/ide/download`），读 `getComputedStyle` 与高频色统计，得到官方站视觉规范（2026-12-22）：

| 维度 | trae.cn 实测值 |
| --- | --- |
| 底色 / 表面 | `#0A0B0D`（body）、`#121314` / `#171717` / `#1A1A1A`；深绿底 `rgb(16,40,27)` |
| 文字 | 主 `#F5F9FE`（rgb 245,249,254）、次 `#A6AAB5`、弱 `#787D87`、`#8A9096` |
| 品牌强调 | `#32F08C`（rgb 50,240,140）；深 `#0AB861` / `rgb(0,216,117)`；深底上反白字为墨色 `#0A0B0D` |
| 边框 / 分割 | `rgba(237,239,242,0.08 / 0.13 / 0.18)`、`rgba(255,255,255,0.06 / 0.12)`；分栏细线网格 |
| 字体 | `Inter` + `PingFang SC`；H1 40–56px / weight 500–600 / lh 1.2 / 大字号负字距；正文 14–16px |
| 组件形态 | 按钮近乎方形（约 4–6px 圆角）、纯色扁平（绿底黑字 / 深灰底白字）、无渐变扫光；卡片小圆角；少量编号（1 2 3）+ 绿色对勾 |
| 语义色 | 仅警示红 `#FF5F57`、黄 `#FEBC2E`、绿 `#28C840`（mac 交通灯） |

**做了什么**
- `recolor-trae.mjs`（agent 工作区诊断脚本）：对 `styles.css`、`styles-yearbook.css`、`shareCard.ts` 里的 `#hex` / `rgb()` / `rgba()` 字面量做统一色相映射：金 / 橙 / 黄 / 青 / 绿 → `hsl(148,…)` 品牌绿系（保留明度）；深蓝 / 紫 / 粉底 → 中性近黑（`s≤0.06`、`l×0.84`）；浅蓝文字 → 中性冷灰白；红 / 玫红 → 警示红系（`h=4`、`l≤0.72`）
- `styles.css` 末尾追加「V10 TRAE 官方站设计系统」覆盖层：`:root` 令牌（`--trae-ink / --trae-surface / --trae-line / --trae-green` 等，`--serif`、`--display` 改无衬线栈）；`.brand` 去扫光改白字 + 绿圆角标记；`.glass` 改哑光深色面 + 20px blur；`.btn / .btn-primary / .btn-ghost / .btn-gift / .dock .btn` 改 6px 圆角扁平按钮（主按钮 `#32F08C` + `#0A0B0D` 字、关闭 `::after` 扫光）；`.seg-btn.active` 与 `.report-tab.active` 改实心绿；focus ring / `::selection` / 滚动条 / 输入控件统一
- `styles-yearbook.css` 末尾追加 V10 年报层：`.report-me .album-cover` 哑光深灰 + 发丝内框 + 3px 绿色书脊（原虚线复古框与金色径向光移除）；`.album-tape` 改 TRAE 绿底墨字标签（`top: 0` 避免被 `overflow: hidden` 裁切）；`.year-journey`、`.year-id`、`.persona`、证据卡、时刻卡等圆角收敛 10–14px + hairline；`.cinema-stage`（含 `.gold`）改近黑底 + 绿色舞台光；`.cert-modal` / `.cert-tile` 改 TRAE 卡片规格；`.evidence-card.active` 绿描边；`.report-me .btn-primary` 强制实心绿
- `PersonalReport.tsx`：`<YearCinema accent="#32f08c" />`——放映厅 chrome 固定 TRAE 绿（「年度颜色 · 炉火金」仍作为内容卡展示）
- `index.html`：`theme-color` → `#0a0b0d`；**favicon 保持原样**（绿树 / 棕干 / 金星）
- **V10.1 修正（用户反馈「圣诞树不变，我指的只是 UI 方面」）**：`restore-tree.mjs` + `restore-tree-css.mjs` 把与圣诞树相关的视觉全部恢复原配色，不再参与换肤：
  - `src/scene/TreeScene.ts` 从 `backup-v10` 整文件恢复（夜空、极光、雾、灯串、装饰球、礼盒、雪地、星愿星全部原色）
  - `Legend.tsx`、`CommunityReport.tsx` 里对应树元素的配色（针叶绿 / 暖灯金 / 装饰球红 / 雪花白 / 星点蓝）恢复原值
  - `MyOrnamentModal.tsx`、`WorksPanel.tsx` 的挂饰 / 星星插画恢复金色渐变；`src/App.tsx` 品牌小树 SVG 恢复原色
  - `styles.css` 里 `.app` / `.app::before` / `.app::after` / `.vignette` 的星夜底色恢复原规则，并删去覆盖层里的近黑 + 绿辉光覆盖（保留基础段与覆盖层的其它 UI 规则）
  - 仅 `shareCard.ts` 导出的海报框体 / 文字 / 卡片继续用 TRAE 风（里面嵌入的树快照随 `TreeScene` 恢复为暖色原样）
- 保留为内容色、不参与映射：`journal.ts` 的 `YEAR_COLORS`（极光蓝 / 炉火金 / 松针绿 / 暮霞紫）、`gifts.ts` 的 `GIFT_MOODS`、`frames.ts` 挂饰外框色——它们是用户可选的语义色

**验收（实测 2026-12-22，脚本 `shoot-v10.mjs` / `shoot-v10-poster.mjs`，截图 `screenshots/97–107` 已按 V10.1 重新生成）**
- [x] `npm run check` 通过（index CSS 129.32 kB / JS 299.55 kB）
- [x] 首页：UI 主按钮 `rgb(50, 240, 140)` + 字 `rgb(10, 11, 13)` + 圆角 6px；品牌 H1 无衬线 `rgb(245, 249, 254)` weight 700；**3D 圣诞树恢复原样**——暖金灯串、彩色装饰球、极光夜空、红色 / 蓝色礼盒、图例面板里的树元素图标为原配色
- [x] 我的年报：封面标题无衬线 weight 600、封面圆角 14px、绿色胶带标签完整不裁切；Tab 选中为实心绿；第四幕证据卡 / 第五幕藏品弹层 / 放映厅均为黑底绿光
- [x] 导出：海报长图与摘要海报下载成功（1.66 MB / 1.37 MB），目检为 TRAE 官方风
- [x] 手机 390×844：`scrollWidth = clientWidth = 388`，无横向溢出；`ERRORS=[]`

**V10 实测踩坑**
1. **直接改 `--gold` 变量不够**：两份 CSS + 海报里有 1,000+ 处硬编码色值，只改 `:root` 会留下大量海军蓝 / 鎏金残色；按 HSL 色相做统一映射才能一次到位，同时用「保留明度」避免所有绿色都一样亮。
2. **内容色不能一起映射**：`YEAR_COLORS`、`GIFT_MOODS`、`frames.ts` 的颜色带语义标签（「极光蓝」「圣诞快乐」等），被映射成全绿会失去区分度，必须排除；**圣诞树本体（`TreeScene.ts` + 图例树元素 + 挂饰插画 + 品牌小树 + `.app / .vignette` 星夜底）同理**——用户要的是「UI 参考 trae.cn」，3D 场景属于作品内容不属于皮肤。
3. **放映厅 accent 来自年报内联样式**：`YearCinema` 的 `--cinema-accent` 由 `activeColorDef.color` 注入，选「炉火金」时进度条仍是金色；改为传 `#32f08c` 后固定为 TRAE 绿。
4. **V7 的 `.report-me .btn-primary` 特异性高于全局 `.btn-primary`**：覆盖层里必须在 `styles-yearbook.css` 再用 `.report-me .btn-primary` 写一遍实心绿。
5. **封面胶带被 `overflow: hidden` 裁切**：V7 把 `.album-tape` 设为 `top: -11px` 借旋转做出「贴纸」感，去掉旋转后在圆形/圆角裁剪下只剩半行字；V10 改 `top: 0` 贴齐封面顶边。
6. **回退要连 CSS 覆盖与 TSX 映射一起回退**：V10 第一版把 `TreeScene.ts` 从 `backup-v10` 恢复了，但 `.app / .vignette` 覆盖层、`Legend.tsx` / `CommunityReport.tsx` 的树元素色、`WorksPanel.tsx` 等反向映射还在，首页会出现「绿树 + 冷灰图例 + 蓝紫夜空边缘」的割裂，需逐处还原并重新截图、覆盖归档 `screenshots/97–107`。

---

### 阶段 5.14｜V11 去 GitHub 调研并重构圣诞树：「午夜深林 · 香槟金」

**背景**：用户反馈「目前我们的圣诞树太丑了」，并授权「去 GitHub 上面找找圣诞树方面的内容，如果有必要的话，可以直接重构」。V10.1 只恢复了旧树原色，但旧实现本身的问题很明确：26,000 颗针叶是均匀填满圆锥的亮黄绿噪点、6,000+ 灯串光点叠成发光黄球、挂球是 6 种高饱和糖果色球体、树顶是一张模糊贴图，且没有后期泛光，整体像「绿色彩纸 + 塑料球」堆在夜空里。

**GitHub 调研（2026-12-22）**

| 参考 | 亮点 | 可借鉴到本项目的做法 |
| --- | --- | --- |
| `Timo8848/gesture-Christmas_tree-3d_with_photo`（★538，MIT，已浅克隆到工作区 `ref/`） | 午夜蓝 + 香槟金「Grand Luxury Tree」：1,500 装饰物 + 2,000 金尘全部 `InstancedMesh`（6 个 draw call）、金属度 1.0 的香槟金/深绿/红材质、星形 `ExtrudeGeometry` 做 billboard 顶星、`UnrealBloomPass` 是画面灵魂、按设备（触摸屏/核心数）自动降粒子数与 `pixelRatio` | 配色收敛为「深林绿 + 香槟金 + 红宝石」；宝石挂球与树顶星改用 PBR 材质 + 环境反射；Bloom 后期；移动端降档但不砍 Bloom |
| `Roisten/Romantic-Christmas-Tree`（单文件 41 KB，已浅克隆） | `EffectComposer + RenderPass + UnrealBloomPass + OutputPass`，`threshold 0.7 / strength 0.45 / radius 0.4`；香槟金 `0xe6c288` + 深玫瑰 `0x8a1c3c`；2,000 核心粒子 + 对象池 + 雪系统重构 | 直接照搬它验证过的 composer 接法；控制「只让高光进 Bloom」，而不是所有颜色都过曝 |
| `fuguther/gesture-christmas-tree-2`（★92，TS + Three.js + GSAP） | TypeScript 组件化的手势树：分层树体 + 相机运镜 + 照片螺旋挂载 | 保留本项目已有的 `StoryPose` 机位和拾取契约，只换视觉层，不引入手势依赖 |
| Gitee `peng-yintong/lucian-merry-christmas`、`tongzhoubao/particle-christmas-tree`、ve bio 单文件粒子树文章（搜索摘要） | 七层雪松枝裙、棕色树干、金色丝带绕树三圈、树顶金星；4.8 万纯粒子 + 螺旋光带；「纯星尘粒子质感」——去掉实体螺旋线，只留粒子 | 用 `TIERS = 7` 的裙边半径函数出层次；灯串改成三股香槟金螺旋灯带；**新增 7 个暗绿底衬锥面**给粒子一个实体轮廓（这是本次最关键的一步） |

**做了什么（重写 `src/scene/TreeScene.ts`，1,819 行 → 约 1,520 行）**
- 几何：`TREE_BASE_Y=0.6, TREE_H=7.5, TREE_R=3.15, TIERS=7`；`treeRadius(t)` 裙边落差 `1-0.5*local`（比旧版 0.44 更深）。`STAR_Y = TREE_TOP_Y + 0.66`，`VIEW_TARGET_Y=4.55, VIEW_CAM_Y=6.08`，`FOV 40`。
- 树体底衬：每层一个 `CylinderGeometry(rTop, rBottom, h, 40, 1, true)`，半径取 `treeRadius × 0.78`、颜色 `0x08271e`、`MeshStandardMaterial` 粗糙度 0.96——粒子在它外面，暗部有纵深、轮廓成层。
- 针叶（注册用户，2,000–26,000）：`t = 1 - sqrt(rng())*0.992` 下密上疏；`rr = tierR * pow(rng(), 0.36)` 偏外层；`edge` 驱动下垂（`edge²×0.14`）与渐亮；5 色深林绿 `0x0a3026/0x0f4031/0x15523d/0x1b6349/0x0c3a2d`，边缘 40% 概率混 `0x2c8a66/0x3fa07a/0x6cc39c` 梢色，1.3% 霜白/暖金闪点；`NEEDLE_VERT` 点径系数 500、`smoothstep(0.5, 0.16)` 硬边、`vColor = aColor*(0.94+0.36*tw+0.6*uBurst)`。
- 灯串（点赞，1,000–14,000）：三股螺旋（主带 68% / 9.2 圈，支线各 16% / 7.4 与 10.6 圈），颜色 88% `0xffd38a`、6% `0xfff0cf`、2.5% `0xff7566`、1.5% `0xcfe2ff`，6% 大灯珠 ×1.5；亮度 0.46–0.66、点径 0.03–0.066。
- 高光缓冲 GLOW：灯串 + 挂球微光 + 460 贴树金尘 + 170 林间浮尘合并为一个 `Points`，`vColor = aColor*(0.86+1.05*spark+1.4*uBurst)`，`spark = tw³`，HDR 峰值交给 Bloom。
- 装饰球（主题帖，30–160）：`InstancedMesh(SphereGeometry(0.115,20,16))`，`MeshStandardMaterial(metalness 0.72, roughness 0.22, envMapIntensity 0.9)` + 金属挂帽 `InstancedMesh(CylinderGeometry)`；`setColorAt` 权重 `[0xd41f2c .40, 0xf5c76f .30, 0xf4ead6 .08, 0x146b4f .09, 0x2c4384 .07, 0x8a2144 .06]`。
- 环境反射：`RoomEnvironment` + `PMREMGenerator.fromScene(envScene, 0.04)` → `scene.environment`（`environmentIntensity 0.26`），给金属挂球/礼盒丝带/树顶星一点真实高光；失败则 try/catch 跳过，不影响场景初始化。
- 树顶星：`ExtrudeGeometry` 五角星（外径 0.64 / 内径 0.29 / depth 0.12 + bevel），`MeshStandardMaterial(color 0xf0bd60, emissive 0xffa43a, emissiveIntensity 0.42, metalness 0.92)`，`lookAt(camera)` + `rotateZ(sin(t*0.45)*0.07)`；背后 `halo` 2.35 倍柔光；`starLight` 强度 11（旧 30）；星体与 halo 都可拾取 `{kind:'star'}`。
- 后期管线：`WebGLRenderTarget(type: HalfFloatType, samples: desktop 4 / coarse 0)` → `EffectComposer` → `RenderPass` → `UnrealBloomPass(res, coarse?0.22:0.28, 0.30, 0.95)` → `OutputPass()`；`resize()` 同时 `renderer.setSize` 与 `composer.setPixelRatio/setSize`；`animate()` 末尾 `composer.render()`；`capture()` 临时 `PR=1`、`composer.setPixelRatio(1)/setSize(1080,900)`、`uPR=1` 后 `composer.render()` 并最终正确还原。
- 底景：雪地 `0x050d1b` + 冷光晕 + 香槟金暖光池（opacity 0.5）+ 180 颗雪面碎钻；六只礼盒改酒红/深林绿/古金/午夜蓝；极光换翡翠/靛蓝/青并降透明；bokeh 14 个低透明度；雪片 `z ∈ [-12, 8]` 且着色器加 `smoothstep(3.5, 9.0, -mv.z)` 靠近镜头淡出。
- 头像球：9 位（旧 12），scale 0.46（旧 0.56），按黄金角分布整圈，避免全部挤在正面像「大贴纸」。
- 取景：`baseDistance()` 用半高 5.3 / 半宽 4.1 计算（桌面 15.56，手机 25.4），保证整棵树 + 树顶星 + 底部礼盒完整入画；`capture()` 半高 5.45 / 半宽 4.25。新增 `focusDist(close, narrowRatio)`：`aspect < 0.8` 时用 `fit × narrowRatio`（我的挂饰/星愿 0.85、0.8，作品 0.68），桌面维持 `fit × 0.5`——解决手机竖屏点开「我的挂饰」被镜头怼到球面上的问题。
- `Legend.tsx` 两个树元素图标色同步：针叶 `#4ad489 → #3cc492`、装饰球 `#ff7b7b → #e0565b`；其余 V10 TRAE UI 不动。

**调参过程（4 轮截图迭代，全部留档在 agent 工作区 `v11-shots/`）**
1. 初版：Bloom `0.74/0.55/0.6`、星强 30、灯亮度 0.92–1.28 → 整个上半屏过曝成白金色雾、树顶星白成色块。
2. 第 1 轮：Bloom 降 `0.34/0.36/0.92`、星强 11、灯亮度 0.58–0.82、雪片点径缩小并移出近景 → 能看出是圣诞树，但针叶像彩色纸屑、树没有体量。
3. 第 2 轮：加 7 层暗绿锥面底衬（`r×0.9`）→ 层次出来了，但底衬在层中段比针叶壳还宽，把针叶盖住，树变成纯黑绿纸锥。
4. 第 3 轮：底衬收到 `r×0.78`、色 `0x08271e` → 针叶浮在暗底上、裙边轮廓清晰；再把 Bloom 收到 `0.28/0.30/0.95`、灯亮度 0.46–0.66、灯径 0.03–0.066、星发光 0.42 → 最终「午夜深林 · 香槟金」。
5. 手机端：`setUserOrnament` 等聚焦机位固定 7.2 导致竖屏贴脸特写 → 加 `focusDist()` 后手机拉远到 ~21.6，整树与挂饰同框。

**验收（实测 2026-12-22，脚本 `shoot-v11.mjs` / `shoot-v11-clean.mjs` / `shoot-v11-interact.mjs` / `shoot-v11-poster.mjs`，截图 `screenshots/108–116`）**
- [x] `npm run check` 通过：`index` JS 303.63 kB（gzip 93.49）、`three` 564.51 kB（gzip 142.63，新增 postprocessing + RoomEnvironment）、`react` 221.72 kB、CSS 129.32 kB
- [x] 桌面 1440×900 整树（`108-v11-home-tree.png`）：7 层冷杉裙摆、香槟金三股灯带、红宝石/香槟金挂球、立体金星 + 柔光、雪地暖池与礼盒完整入画；`ERRORS=[]`
- [x] 桌面已挂饰视角（`109-v11-home-ornament.png`）：镜头聚焦我的挂饰，外框徽章 / 头像球 / 灯带 / 挂球均正常
- [x] 手机 390×844（`110/111`）：图例默认收起；挂饰状态与无挂饰状态都能看到整棵树与树顶星，无贴脸特写、无横向溢出；`ERRORS=[]`
- [x] 图例面板（`112-v11-legend.png`）：数据映射文案与比例不变，树元素图标为新配色
- [x] 交互回归（`113–116`）：点击树顶星（屏幕 720,118）正常命中 `{kind:'star'}` 并弹出「树顶星 · 点亮 2026 / Merry Christmas, Vibe Coder」；「点亮全树」爆发 + toast；「听故事」首章机位；「作品树 · 30」面板切换；`ERRORS=[]`
- [x] 海报导出：`?report=me` → 预览年度藏品 → 下载 `TRAE社区年度报告-TRAE-小阳.png`（1,658,179 B）与 `TRAE社区年度摘要-TRAE-小阳.png`（1,369,579 B），`capture()` 走 composer 无报错
- [x] 文档：README 功能段 / 目录结构 / 截图计数更新；本节（阶段 5.14）

**V11 踩坑**
1. **`ShaderMaterial` 自写颜色直接用 `setHSL` 会偏亮偏绿**：Three 的 `Color.setHex` 会做 sRGB→线性转换，而 `setHSL` 默认按工作色彩空间解释（线性），`l=0.3` 的线性绿经过 ACES+sRGB 会亮成荧光薄荷绿——全部改成 hex 调色板再 `lerp`。
2. **Bloom 阈值要看线性 HDR 值**：Bloom 在 `OutputPass` 之前运行，`threshold 0.6` 会把所有灯串都算进去，6,000 个点在螺旋上重叠累积直接把屏幕烧白；最终把灯亮度压到 0.46–0.66、Bloom 阈值抬到 0.95，只让 `spark³` 峰值与金星/金属高光进泛光。
3. **`EffectComposer` 传自定义 RT 时内部 `_width/_height` 取的是 RT 的像素尺寸**：`addPass()` 会按 `_width * _pixelRatio` 给 pass 设尺寸，若传入的 RT 已经是 `w*pr` 会二次乘 PR；必须在 `addPass` 之后再 `setPixelRatio(pr); setSize(w, h)` 校正一次。
4. **`OutputPass` 接管色调映射与 sRGB**：composer 里材质渲染到线性 RT，渲染器上的 ACES 不生效在材质端；相机曝光 `toneMappingExposure` 仍从 renderer 读取，所以曝光与 tonemapping 设置照常写在 renderer 即可。
5. **底衬锥面 `CylinderGeometry` 半径是线性插值，不等于 `treeRadius(t)` 的层内锯齿**：初版用 `0.9×` 两端半径，中段反而比针叶壳宽，把粒子全遮住；必须收到 `0.78×` 并上移 0.03。
6. **相机聚焦距离不能写死**：桌面 `baseDistance≈15.6` 时 7.2 的聚焦距离刚好；手机竖屏 `baseDistance≈25.4`，7.2 的机位只能看到几个巨大挂球——`focusDist()` 按 `aspect < 0.8` 分流。
7. **截图脚本共享 localStorage 造成假 bug**：puppeteer 同一 Browser 的桌面页与手机页共享 origin 存储，桌面页点开图例写入 `trae-xmas-legend-v1=1` 后，手机页初始就是展开的；手机页需显式写入 `'0'`（不是应用 bug）。
8. **雪片 / 浮尘靠近镜头会变成大白斑**：`gl_PointSize` 与 `-mv.z` 成反比，`z` 接近相机时点径暴涨 + Bloom 放大；用 `smoothstep(3.5, 9.0, -mv.z)` 把近景雪淡出，且把雪片分布往远处 (`z ∈ [-12, 8]`) 挪。

---

### 阶段 5.15｜V12 圣诞挂饰改版：主题帖的「装饰球」换成礼盒 / 苹果 / 圣诞帽

**背景**：V11 重构后树上装饰球仍是金属彩色球体，用户要求「把那些球替换成礼盒或者苹果或者圣诞帽」。不改映射关系（主题帖 → 树上挂饰，`sc.balls` 30–160 件）与对外接口，只替换 `buildTree` 第 2 段的挂饰几何与材质。

**做了什么（`src/scene/TreeScene.ts` + 文案 4 处）**
- **三种造型，全部 `InstancedMesh`**（共 7 个 draw call；旧版球体 + 挂帽为 2 个）：
  - **礼盒（约 34%）**：`BoxGeometry(0.19, 0.17, 0.19)` 盒体（实例色：红 30% / 深林绿 20% / 香槟金 16% / 午夜蓝 12% / 酒红 12% / 象牙白 10%）+ 金色十字丝带（两根 0.05 宽薄盒）+ 双环蝴蝶结（两个 `TorusGeometry(0.032, 0.012)` 旋转 ±0.55 rad），丝带与蝴蝶结用 `mergeGeometries` 合成一件几何；整体再放大 1.14× 平衡体量
  - **苹果（约 33%）**：`LatheGeometry` 11 点轮廓旋转体（半径 0.118，底部略平、顶部有凹窝）+ 棕色果柄 `CylinderGeometry(0.011, 0.016, 0.065)` + 绿色叶片（压扁球体 scale(1.4, 0.24, 0.7)）；果身实例色：红 70% / 深红 12% / 青苹果 10% / 金苹果 8%
  - **圣诞帽（约 33%）**：`ConeGeometry(0.115, 0.27, 18, 6)` 按高度二次函数 `x += k² × 0.115` 弯出垂尖 + `computeVertexNormals()`；白色绒边 `TorusGeometry(0.108, 0.034)` 水平放置 + 白色绒球 `SphereGeometry(0.043)` 放在弯尖处，绒边 + 绒球合并为一件白色几何；帽身红 `0xd1202c` 略带自发光保证暗部可读
- **摆放**：位置仍是 `t = 0.055 + rng×0.85`、随机方位角、`r = treeRadius(t)×0.99 + 0.17`（比旧版略外移，给更大体积让位）；朝向改为「随机绕 Y 轴 + 朝树外径向倾斜」——礼盒 0.14–0.26 rad、苹果 0.20–0.34 rad、圣诞帽 0.42–0.60 rad；尺寸 0.8–1.3×；类型列表用 Fisher–Yates 打乱保证三类沿树混排
- **氛围**：每件挂饰周围仍推入极淡光晕（`pushGlow`，礼盒 / 苹果取自身主色，圣诞帽取暖红 `0xff6a5a`），亮度比 V11 略降（0.20–0.34）
- **作品树模式**：`ornamentMat` 单材质改为 `ornamentMats: MeshStandardMaterial[]`（7 个），`animate()` 里统一 `opacity = lerp(1, 0.2, mix)`，`clearTree()` 重置为 `[]`
- **文案与图例**：`Legend.tsx` 行名「装饰球 · 主题帖」→「圣诞挂饰 · 主题帖」，`BaubleIcon` → `GiftIcon`（礼盒线稿），脚注「礼盒 / 苹果 / 圣诞帽 = 主题帖」；`Onboarding.tsx`「颗装饰球」→「件圣诞挂饰」；`CommunityReport.tsx`「颗装饰球」→「件圣诞挂饰」；`App.tsx` 加载文案「针叶、挂球、雪与灯」→「针叶、挂饰、雪与灯」

**验收（实测 2026-12-22，脚本 `shoot-v12.mjs` / `shoot-v11.mjs` / `shoot-v11-interact.mjs` / `shoot-v11-poster.mjs`，截图 `screenshots/108–117` 全部按 V12 复拍）**
- [x] `npm run check` 通过：`index` JS 306.24 kB（gzip 94.54）、`three` 570.02 kB（gzip 144.08）、`react` 221.72 kB、CSS 129.32 kB
- [x] 桌面 1440×900 整树 + 滚轮中景（`108` / `117`）：三类挂饰清晰可辨、分布均匀，礼盒红 / 绿 / 金 / 蓝 / 白多色，苹果红 / 青 / 金多色，帽子红白分明；无悬浮错位、无过曝白斑；`ERRORS=[]`
- [x] 手机 390×844（`110`）：整树与树顶星完整，挂饰可辨认，无横向溢出
- [x] 图例（`112`）：新行名、礼盒图标、脚注正确；作品树模式（`116`）挂饰随 `modeMix` 同步变淡且作品树面板正常打开
- [x] 交互回归（`113–115`）：点亮全树、听故事、点击树顶星弹出卡片、我的挂饰弹窗均正常；海报导出长图 1,658,179 B / 摘要 1,369,579 B 不变，`ERRORS=[]`

**V12 踩坑**
1. **`mergeGeometries` 要求所有输入几何属性一致**：`BoxGeometry` 与 `TorusGeometry` 都有 `position / normal / uv` 且带索引，可直接合并；但合并后不再保留材质分组，所以丝带与蝴蝶结必须共用同一个金色材质。
2. **圆锥弯尖必须重新计算法线**：`ConeGeometry` 顶点沿 Y 二次偏移后若沿用原法线，帽身会出现明暗撕裂；改完 `position` 后 `computeVertexNormals()` 才能得到平滑的弯帽过渡。
3. **`LatheGeometry` 轮廓点顺序决定法线朝向**：必须从底部中心（半径 0）沿外轮廓一路走到顶部中心，苹果才会正面朝外；顶部回勾到 0 时保留凹窝（rim y=0.096 → center y=0.062）才有果蒂窝。
4. **透明降档要覆盖全部新材质**：V11 只有 `ornamentMat` 一个材质，V12 礼盒丝带 / 果柄 / 叶片 / 帽边都是独立材质，忘记加入数组会导致作品树模式下只剩礼盒变淡、苹果叶与帽子仍高亮。
5. **文案要跟着视觉改**：几何换了但图例、新手引导、社区年报仍写「装饰球」会和画面不一致；四处同步改成「圣诞挂饰」并在图例脚注写明三种造型。
6. **`shoot-v12.mjs` 的文件名是 `v12-*.png`**：归档脚本不要按 `108b-*` 旧名去拿（会找不到并静默跳过），直接取 `v12-home-desktop.png` → `108-v11-home-tree.png`、`v12-home-mobile.png` → `110-v11-home-mobile.png`、`v12-closeup.png` → `117-v12-ornaments-closeup.png`。

---

### 阶段 5.16｜V13 入馆问卷与 TRAE宝：把「进门」也做成展览的一部分

**背景**：V12 之后用户要求按 B 站 2026 年度报告《宝藏博物馆》的调研结论做一份入馆问卷，用「TRAE宝」（用户提供两张黑色方盒机器人参考图）担任主持人，并要求图片素材只用本机 ComfyUI 工作流生成。定位不是增加授权门槛，而是用 5 道可跳过的问题替掉原来直接进树的冷启动，把答案真正写进「我的年报」。

**Prompt（可直接发给 TRAE）**

```text
阶段 5.16（V13）：给 TraeXmasTree 增加首次进入的「入馆问卷」，风格继续沿用 V10 的 trae.cn 近黑 + 荧光绿 UI，不改圣诞树本体与既有功能。

1) 新建 src/lib/quiz.ts：
   - 5 道与 TRAE 社区 / TRAE 程序相关的题（初见 / 工具间 / 社区回声 / 特别展馆 / 寄给 2027），每题 4 个选项，每个选项带一句判词和观展身份权重；每题可跳过。
   - 6 种观展身份（灵感造物家 / 深夜守灯人 / 参展造物者 / 社区回声 / 常驻看馆人 / 还在赶路的人），每种带中英文名、tagline、判词、quietVerdict、关键词、2027 寄语与颜色；全部跳过落入「还在赶路的人」。
   - localStorage：结果 key `trae-xmas-quiz-v1`，整份跳过 key `trae-xmas-quiz-skipped-v1`；提供 computeQuizPersona / buildQuizResult / read / write / quizJournalPrefill。
   - HOST_IMAGES 映射 ask / listen / think / cheer → /trae-ba/host-{pose}.png。
2) 新建 src/components/EntryQuiz.tsx（全屏 quiz-mask，三阶段 questions → reveal → final）：
   - 顶部品牌 + 01/05 计数 + 右上角退出（首次未答时「先跳过问卷，直接进树」；答完变为「进入圣诞树」；重答时「返回圣诞树」）。
   - 左栏讲解员 TRAE宝：标签「讲解员 · TRAE宝」+ 立绘 + 气泡（未答显示问题，选中/跳过显示判词，aria-live）；图片 onError 降级为 CSS 方盒机器人。
   - 右栏：站名、可跳过徽标、提示、A–D 选项卡片（active 绿色描边 + 对勾）、底栏 5 段进度条、上一题、跳过这题（跳过后禁用）、下一站 / 揭晓我的观展身份。
   - reveal 阶段显示「？？？」与回答/跳过统计；final 阶段显示观展身份大标题、英文名、判词、可折叠 5 题复盘、「专属年报已解锁」、「查看我的专属年报」/「进入圣诞树」。
3) App.tsx 接入：
   - 首次进入（非分享深链、无结果、未整份跳过）先弹问卷；跳过整份后关闭并显示旧版 Onboarding 兜底；通过分享深链进入时不弹。
   - 右侧工具条新增「问卷」入口可随时重答（有结果时带小圆点）。
   - applyQuizResult：写结果、关闭问卷与旧引导、只补空 keyword（keywordCustom: true）与 yearWish、写 journal 事件、播放音效与提示。
   - 修复：给本人挂饰新增 `trae-xmas-profile-cache-v1` 缓存；启动时若命中缓存先立即 setOrnament + setOrnamentLoaded(true)，网络返回后再刷新，避免 /api/user 偶发 502 时长时间卡在「正在找回你的挂饰…」。
4) 新建 src/components/QuizVerdictCard.tsx 并接入 CommunityReport → PersonalReport（空态与本人年报 .year-journey 顶部）：
   - 已答：host-cheer 立绘、已解锁徽标、英文名、身份标题 + tagline、判词、回答/跳过统计、预填关键词、重答按钮。
   - 未答：虚线锁定态 + host-think 灰度压暗 + 「？？？」遮罩 + 去答 5 道题按钮。
   - 个人年报封面加「2026 观展身份 · {title}」标签；复制晒年报文案带观展身份。
5) 样式：styles.css 末尾追加 V13 quiz 全量样式（含 980px / 620px / max-height 760px 与 prefers-reduced-motion），styles-yearbook.css 末尾追加 .year-quiz-card / .year-quiz-cover-tag / .side-tool-dot。桌面双栏、手机单列顶端对齐；立绘在框内适度放大（quiz 1.14× / 年报 1.16×）。
6) 素材：用本机 ComfyUI（Qwen-Image-2.1）基于 C:\Users\Doro\Pictures\TRAE 两张黑色方盒机器人参考图生成 4 张 1024×1024 立绘（ask / listen / think / cheer），放入 public/trae-ba/，构建后 /trae-ba/host-*.png 可访问。
7) 不改 /api 路径、不新增运行时依赖、不写死数据、不伪造 TRAE 过程证据；完成后更新 README、TRAE复刻流程总结与 B 站调研进度。
```

**实施要点与验收（实测 2026-12-22，`npm run check` 通过，脚本 `shoot-v13.mjs`，Console 0 error / `ERRORS []`）**
- [x] 桌面 1440×900：首访先见问卷 Q1（`.quiz-mask`、站名、气泡问题、4 选项、无横向溢出）；选中选项后高亮 + 对勾 + 判词，「下一站」可用；跳过 Q3 显示「好，这一站先安静路过，也算来过。」；5 题后进入「？？？」揭晓页，揭晓「灵感造物家」与完整判词
- [x] 点击「查看我的专属年报」直达「我的年报」且不叠 Toast；空态显示已解锁判词卡；有挂饰本人年报右栏顶部出现已解锁 `year-quiz-card`，左栏封面出现观展身份标签；未答时显示 `year-quiz-card.is-locked`（灰化立绘 +「？？？」+ 去答题按钮）
- [x] 整份跳过：点右上角「先跳过问卷，直接进树」→ 问卷关闭、旧 Onboarding 兜底、`trae-xmas-quiz-skipped-v1='1'`；刷新后 `quizBack:false`
- [x] 手机 390×844：首题一屏完整容下（`stageScroll 720/720`）且无横向溢出；身份结果页 `791/791` 无溢出；答完后顶栏动作变为「进入圣诞树」
- [x] 4 张 TRAE宝 立绘均由 ComfyUI 真实生成并替换占位（1024×1024）；`public/trae-ba/` 进入构建产物
- [x] 构建：`index` JS 332.62 KB（gzip 103.64）、`three` 570.02 KB（gzip 144.08）、`react` 221.72 KB、CSS 153.63 KB（gzip 29.84）
- [x] 文档与截图：README / 本文件 / `docs/Bilibili2026FieldNotes.md` 同步 V13；新增 `screenshots/118–125` 共 8 张，全项目截图计数 125

**V13 踩坑**
1. **`evaluateOnNewDocument(() => localStorage.clear())` 在 reload 时也会清空**：测试「跳过整份后刷新不再弹问卷」时会误报 `quizBack:true`；用 `sessionStorage` 打一个「本次页签已播种」标记，只在首个文档清空。
2. **报错态卡在「正在找回你的挂饰…」**：启动恢复时 `Promise.all(lookupUser(me), ...gifts)` 决定 `ornamentLoaded`，上游 `/api/user` 502/慢响应时整个「我的年报」被阻塞；改为缓存上次成功的 `UserProfile`，命中即先呈现、后台刷新。
3. **报告页与完成 Toast 重叠**：从问卷点「查看我的专属年报」时再弹 Toast 会盖住年报标题；给 `applyQuizResult` 加 `silent` 参数，年报页只靠判词卡的「已解锁」传达。
4. **问卷空态/完成态顶栏动作不能写死**：答完与揭晓阶段右上角仍写「先跳过问卷，直接进树」会误导；按 `phase` 与 `mode` 计算 `topAction`（未答首访=跳过 / 重答=返回 / 答完=进入圣诞树）。
5. **移动端顶部留白**：桌面 `.quiz-panel / .quiz-result-card` 用 `margin:auto 0` 垂直居中，手机端会空出百余像素；在 980px 断点改为 `margin:0 auto` 顶端对齐。
6. **立绘在小框里偏小**：生成图为 1024 留白多，`object-fit:cover` 后角色仍偏小；`.quiz-host-img { transform: scale(1.14) }`、`.year-quiz-host img { transform: scale(1.16) }`（锁定态 1.22）放大主体且不裁头。
7. **ComfyUI 是多人共享队列**：用户自己的 Qwen 作业也在跑，绝不能清空队列或取消别人的 job；脚本按提交顺序等待并轮询 `/history/<id>`，再按输出 filename 从 `/view` 下载（本次 listen 258s、总耗时约十分钟）。

---

### 阶段 5.17｜V14 终端启动 · 从 0 共建 · 过渡转场

**背景**：用户实机体验 V13 后提出三项调整——① 加载动画改成终端 / 代码风格，输入自己的社区名称回车开始；② 圣诞树从 0 开始，后续由社区一起共建；③ 增加动画与过渡转场效果。附 TRAE 官方「圣诞限定 Vibe Coding 12.21–12.25」像素树宣传图（`const tree = new PixelTree(); tree.decorate(); tree.lights.on();`）作为终端代码气质参考。

**可直接粘贴的 Prompt**

```text
继续在 TraeXmasTree 上做 V14，不退 V13 的入馆问卷与年报、不新增运行时依赖、不写死数据、不伪造 TRAE 过程证据：
1) 用 BootTerminal 取代旧 loading-mask：黑绿 CRT 终端逐字打出 `npx trae-tree@2026 --cobuild --from-zero` 与真实社区数据 / 针叶换算，数据 + 3D 场景就绪后解锁输入框，输入社区名称按 Enter（或点回车按钮）入列，终端用断电折叠动画退场；分享深链仍直达。
2) 读 `trae-xmas-cobuild-v1` 保存共建者名称与去重后的本机共建足迹（join / quiz / ornament / gift:<id> / lights / story / report / share）；顶栏显示「名称 +N 束光」，悬停列出足迹。
3) TreeScene 新增 `startGrowth(duration, onDone)`：针叶与灯串着色器加 `uGrow` 按高度揭示；7 层冷杉底衬各自按树高逐层显形；挂饰、头像球、作品苹果、我的挂饰、星愿星在后段淡入 / 缩放；树顶星最后点亮；相机略拉远后在 78% 进度缓慢回标准机位；capture() 仍导出完整树。
4) 生长只在终端退场、首访问卷完成或跳过后触发；跳过问卷不再叠旧版 Onboarding 与 Toast；重答问卷不二次生长；生长时顶部显示「社区共建中」横幅与 3.4s 进度条，长成显示「树已长成」并自动淡出。
5) 动效层：终端逐行 / 光标 / 扫描线 / 断电，退场后画布 canvasWake 与顶栏 / 工具条 / 图例 / Dock 错峰入场，问卷选项逐项上浮，按钮 hover 上浮 / active 回弹；桌面 1440×900 与手机 390×844 无横向溢出；尊重 prefers-reduced-motion。
6) 不改 /api 路径与 V13 问卷逻辑；用 Puppeteer 回归终端输入 / 生长 / 问卷 / 年报 / 深链 / 手机端，归档截图并同步 README、复刻流程与调研进度。
```

**实施要点与验收（实测 2026-12-22，`npm run check` 通过，脚本 `shoot-v14.mjs` 与 `check-v14-flow.mjs`，两套 Console 0 error / `ERRORS []`）**
- [x] 终端启动：命令逐字出现、输入框就绪前 `disabled`；日志含 `forum.trae.cn` 真实统计与 `computeScale` 结果（165,255 位伙伴 / 99,068 个主题帖 / 628,136 次点赞、16,526 片针叶 / 6,281 盏灯 / 99 件挂饰）；回车后 `trae-xmas-cobuild-v1` 写入 `join` 与 `seeds:1`，终端退场、问卷接棒淡入
- [x] 从 0 生长：跳过问卷后 260ms 为空雪地（无树体、作品苹果、挂饰、树顶星）；中段自下而上长出；完成态横幅显示共建者与「与 165,255 位伙伴一起点亮 2026」并在 3.8s 后淡出；顶栏徽章常驻
- [x] 完整问卷路径：终端 → 5 题 → 揭晓「？？？」→「灵感造物家」→ 年报；`trae-xmas-cobuild-v1` 中 `join / quiz / report` 累计 3 束光，徽章 title 列出完整足迹
- [x] 刷新与深链：普通刷新终端再次出现且问卷不再自动弹；`?report=me` 直接进入年报，无终端、无生长横幅
- [x] 手机 390×844：终端卡片高约 630px 一屏完整、输入框与回车按钮可见、无横向溢出；生长与完成态 `overflowX:false`
- [x] 构建：`dist/index.html 2.16 kB`、`index` CSS 168.62 kB（gzip 33.02）、`index` JS 344.55 kB（gzip 107.70）、`three` 570.02 kB（gzip 144.08）、`react` 221.72 kB
- [x] 文档与截图：README / 本文件 / `docs/Bilibili2026FieldNotes.md` 同步 V14；新增 `screenshots/126–138` 共 13 张，全项目截图计数 138

**V14 踩坑**
1. **终端退场时先闪出「已经长好的树」**：首访问卷还没接棒时，底下的 WebGL 画布与 HUD 一直可见，终端断电动画会露出一整棵默认满状态的树。用 `.app.booting` 把画布 / 顶栏 / 图例 / Dock 隐藏，并让问卷在 `terminalLeaving` 一开始就挂载在终端下层，断电动画直接揭开问卷。
2. **跳过问卷仍会弹旧 Onboarding + Toast**：V13 的 `handleQuizSkipAll` 会打开旧三步引导并弹 Toast，在 V14 会与共建横幅、生长过程叠成一团。V14 跳过时直接写 `trae-xmas-onboarding-v1` 并关闭旧引导，也不弹 Toast，由共建横幅承担反馈。
3. **只靠整棵底衬淡入会提前暴露黑锥**：7 层冷杉共用一个材质时，`canopyK` 一上来就把整棵深色剪影透出来；改成每层独立 `MeshStandardMaterial`，把层高写进 `material.userData.growT`，用与针叶一致的有效前沿 `grow * 1.44` 逐层显形。
4. **作品苹果 / 我的挂饰 / 星愿星不属于 `treeGroup`**：它们分别在 `topicsGroup / meGroup / giftGroup`，只改针叶与挂饰会让空雪地上悬着一串苹果和星；在 animate 里用 `extraK = sstep(0.66, 1, gp)` 同步缩放 / 透明，且 capture() 时临时按满进度渲染。
5. **树顶星与 HUD 抢位置**：生长机位若把目标点下移，树会被顶高、树顶星钻到 HUD 后面；改为略拉远但保持同一视线高度，并在 78% 进度缓慢用 `resetView()` 回标准机位，树顶星最终稳定在 HUD 上方。
6. **`uGrow` 双重缩放**：着色器里 `uGrow * 1.2`，TS 侧又传 `grow * 1.2`，实际有效前沿是 `grow * 1.44`；底衬若按 `grow` 自身做门槛会明显跑在针叶前面，必须使用同一个有效前沿。
7. **`capture()` 会截到半棵树**：生长进度未满时导出分享卡会缺针叶 / 星 / 挂饰；在 capture 的 try 里强制 `setGrowthUniforms(1)` 并恢复挂饰、头像、星与灯光到满状态，finally 按保存的 `prevGrow` 还原。
8. **用 `useEffect` 触发生长会有 1 帧满树闪烁**：问卷关闭后画布先以默认满状态绘制，再等 effect 重置 `uGrow`；改用 `useLayoutEffect` 在浏览器绘制前同步启动生长，彻底消除闪帧。
9. **终端 / 生长与深链的边界**：`?report=me` 等深链若也走生长会在报告背后空跑 3.4s 并挂横幅；在生长 effect 开头对 `bootLinkActive` 直接标记已播放并返回；`prefers-reduced-motion` 则直接 `startGrowth(0)` 呈现整树。

---

### 阶段 5.18｜V15 官方海报启动页 · 共建双路径与点亮弹幕

**背景**：用户贴出 TRAE 官方「圣诞限定 Vibe Coding 12.21–12.25」宣传图，要求「复刻它」；同时提出「共建要分为社区发帖子和在页面点亮，点亮有弹幕飘过」。不改变 V11–V14 的 3D 圣诞树本体与既有年报 / 问卷，只把启动页主视觉换成海报构图，并把共建徽章升级为能同时看到两条路径的面板。

**可直接粘贴的 Prompt**

```text
继续在 TraeXmasTree 上做 V15，保留 V13 问卷与 V14 终端输入 / 从 0 生长流程，不改 3D 圣诞树本体、不新增依赖、不写死数据、不用图片生成：
1) 重写 BootTerminal 为「官方海报启动页」：近黑底 + 细点阵；左上 TRAE 方块标识 + 字标，右上「TRAE 官方社区」；左侧「圣诞限定」+ 巨号白字「Vibe Coding」+ 右上像素圣诞帽 + 绿色小方块「12.21–12.25」+ 细横线；`</> tree.js` 三行代码 `const tree = new PixelTree();` / `tree.decorate();` / `tree.lights.on();` 逐字敲出，03 行深绿高亮 + 亮绿块光标 + 虚线进度；右侧用 inline SVG 画 30×38 方格像素冷杉（5 层绿、红/奶油 2×2 挂饰、拐杖糖、金色灯串、像素五角星与星屑、树干）和最右「活动奖品」T 恤 + 保温瓶；全部 HTML/CSS/SVG 实现。
2) 代码逐字完成后显示真实日志（成员/主题/点赞、`#圣诞VibeCoding` 发帖数、针叶/灯串/挂饰换算）并解锁社区名称输入框；回车后写入 cobuild `join` 足迹，用亮灯淡出动画退场交给首访问卷，再接 V14 的从 0 生长；`?report=` 深链仍跳过启动页。
3) 顶栏共建徽章改为按钮，显示「名称 + 发帖 N + 点亮 N」，点击打开 CoBuildPanel：01 社区发帖（真实 tag.topicCount 总数、去社区发帖 / 看活动规则外链、最新 6 篇发帖列表，点一篇关闭面板并聚焦树上对应苹果）；02 页面点亮（本机 journal.litTreeCount、按钮「点亮一次（弹幕飘过）」触发点亮全树 + 弹幕 + 计数 + toast，面板不关闭）。
4) 新增 LightDanmaku：forwardRef 暴露 fire({ name, count })，每次点亮生成 3 条弹幕从右往左飘过（用户点亮第 N 束光 + 节日祝福 + 共建口号），8 条泳道错开、最多保留 18 条、约 10 秒自动移除；z-index 在共建面板之上、启动页之下，不拦鼠标；prefers-reduced-motion 不发射。
5) 顶栏徽章 / 生长横幅 / 面板 / 启动页的社区发帖数统一取 max(列表长度, tag.topicCount)；桌面三列海报、≤1120 隐藏奖品与连线、≤860 手机重排为标题→像素树→代码→日志→输入框且一屏完整、无横向溢出；补齐 reduced-motion。
6) 用 Puppeteer 回归海报输入 / 退场接问卷 / 生长 / 面板 / 弹幕 / 点苹果 / 深链 / 手机端与 overflowX，归档截图 139–154 并同步 README、本文件与 docs/Bilibili2026FieldNotes.md。
```

**实施要点与验收（实测 2026-12-22，`npm run check` 通过，脚本 `shoot-v15.mjs`，Console 0 error / `ERRORS []`）**
- [x] 海报启动页：标题 / 日期 / 像素帽 / 三段代码 / SVG 像素树 / 奖品同屏；输入框就绪前 disabled，代码逐字敲出；日志读取真实 overview 与 `tag.topicCount`（本次 165,264 位伙伴 / 99,104 个主题帖 / 628,204 次点赞、`#圣诞VibeCoding` 59 篇、16,526 片针叶 / 6,282 盏灯 / 99 件挂饰）
- [x] 入场流程：回车 → `.is-submitted` + `.is-leaving` 亮灯退场 → 620ms 后首访问卷接棒 → 跳过问卷后从空雪地生长 → 长成 HUD 与顶栏统一显示 59 篇；`?report=me` 深链跳过启动页并打开年报
- [x] 共建面板：发帖卡 59 篇 / 点亮卡 0 次；点最新投稿列表项后关闭面板、切到作品树模式并打开对应作品苹果卡片（「作品苹果 · 第 1 颗」）
- [x] 点亮弹幕：面板内点亮一次 → 3 条弹幕、计数 0→1、`journal.litTreeCount=1`、`lights` 足迹更新为第 1 束光、Toast 正常；关闭面板后 Dock 再点亮 → 6 条弹幕同屏、`litTreeCount=2`、徽章「发帖 59 · 点亮 2」
- [x] 手机 390×844：海报内容高约 643px 完整落在一屏内（`overflowX:false` / `overflowY:false`）、输入框与像素树可见；问卷 → 生长 → 首页 → 面板 → 弹幕全链路无横向溢出
- [x] 构建：`dist/index.html 2.16 kB`、`index` CSS 189.83 kB（gzip 37.18）、`index` JS 362.67 kB（gzip 114.02）、`react` 221.72 kB（gzip 68.98）、`three` 570.02 kB（gzip 144.08）
- [x] 文档与截图：新增 `screenshots/139–154` 共 16 张，全项目截图计数 154；README / 本文件 / `docs/Bilibili2026FieldNotes.md` 同步 V15

**V15.1 用户修订（实测 2026-12-22，同一脚本回归 `ERRORS []`）**：用户看过 V15 截图后要求「把时间删除，活动奖品删除，圣诞树和圣诞帽用代码化」。删掉 `.boot-date`（`12.21–12.25`）与 `.boot-prize-slot`（`PrizeShowcase`），删除旧 `PosterPixelTree.tsx`；新增 `src/components/PosterCodeArt.tsx`：`CodeTree` 用 24 列 × 20 行等宽字符画 6 层冷杉（`/ \\ _` + 层内 `+` 灯串 / `o` 红苹果 / `*` 奶油星 + `||||` 树干 + `*` 树顶星与星屑），`CodeSantaHat` 用 `#` 红帽身 + `W / O` 白绒边与绒球拼帽；两列海报 `grid-template-columns: minmax(0,1.06fr) minmax(300px,.92fr)`，点亮联动 `.code-tree.is-lit`（挂饰发光、灯串闪烁、树顶星脉冲）；桌面 `.code-santa` 定位 `top:-5.5em; right:-0.02em`、手机 `font-size:6.3px; top:-3.5em`，避免帽身压住「Vibe Coding」字母。回归断言更新为 `.code-tree` / `.code-santa` / `.boot-date` 不存在 / `.poster-prize` 不存在。**踩坑**：① `<pre>` 内每个 `span.code-tree-line` 已 `display:block`，若行尾再渲染 `{'\n'}` 会多出空行，导致 40 行高度、手机溢出，需去掉换行符；② 绝对定位帽子的 `top:-0.42em` 的 em 是帽子自身字号（不到 10px），只上移 4px 会糊在标题字母上，需按帽高上移到约 `-5.5em`（约 -54px）。**V15.2 增补**：桌面海报右侧（代码树旁）加入 **TRAE宝**——直接复用 `public/trae-ba/host-cheer.png`（举手欢呼立绘），外层 `.poster-mascot`（`overflow:hidden` + 宽 15.4vw / 高 16vw）内用 `.poster-mascot-stage` 放大裁切（img 160%、left/top -25%/-24%），stage 做 `mix-blend-mode: screen` + `radial-gradient(ellipse 56% 54% at 50% 48%, #000 62%, transparent 88%)` 径向羽化，彻底消掉原图近黑方底边界；顶部加终端风小标「TRAE宝 已就位」，`mascotFloat` 上下 7px 漂浮，≤1120px 隐藏，reduced-motion 停止动画。**踩坑**：遮罩必须放在裁切容器 `.poster-mascot-stage` 而非 `img` 上——img 被放大 160% 后其 61% 半径的渐变远大于容器，可见区域全部落在不透明区，方底仍会露出。**V15.3 增补**：① 回车后一律进入问卷：`handleTerminalStart` 中按 `quizResult ? 'replay' : 'first'` 设置 `quizMode` 并 `setQuizOpen(true)`，不再因本机已有问卷记录/跳过标记而直接落到圣诞树；② 精致代码树：`^` 针叶填满每一层树身，每 3 格嵌 `+` 金灯 / `o` 红苹果 / `*` 奶油星，层底 `_` 每 6 格夹 `+` 灯珠；③ 回车后绘制：`CodeTree` 新增 `drawing`（`.is-drawing`），20 行字符按 `52ms × 行号` 延迟 + `steps(7,end)` 从左到右逐行敲出（约 1.3s），App 延迟 1420ms 再 `setTerminalLeaving(true)`，随后 620ms 退场并把问卷露出来，reduced-motion 直接呈现。**踩坑**：终端退场原来 620ms 就结束，必须先等绘制完再退场，否则问卷会盖在树还没画完的启动页上；终端的 `is-leaving` 计时与 `quizOpen` 计时需分开管理并在卸载时清理。**V15.4 修正**：用户反馈「没有回车，但是圣诞树还是出现了」——`CodeTree` 新增 `pending` 属性，回车前挂 `.is-pending`（`visibility:hidden`）只保留布局占位，`.code-tree-wrap` 内显示终端占位 `$ tree.js --waiting` + 闪烁光标 + 「按下回车，用代码把圣诞树画出来」，`.boot-wire` 在未 armed 时 `opacity:0`；`BootTerminal` 在 `submitted` 后才移除 `pending` 并加上 `drawing` / `.boot-poster-art.is-armed`，回归断言 `treeHiddenBeforeEnter:true`，绘制中段 `visibleLines` 递增。**V15.5 转场**：用户反馈「回车到问卷没有转场动画或者过渡」——① 启动页 `BootTerminal` 的问卷挂载条件由 `terminalDone || terminalLeaving` 收窄为 `terminalDone && !terminalVisible`，避免问卷在终端淡出期间已播完动画、露出时静止；② 终端 `.is-leaving::after` 在树的位置打暖白 + 绿光并缩放淡出（`posterFlashOut` 0.7s）；③ `EntryQuiz` 新增 `entering` prop（App 用 `quizFromBoot` 标记：回车时置 true，`applyQuizResult` / `handleQuizSkipAll` / `openQuizReplay` 置 false），`.quiz-mask.is-entering` 以树位置为圆心做 `quizIrisIn` 光圈展开，`.quiz-backdrop / .quiz-top / .quiz-host / .quiz-q / .quiz-foot` 各自延迟 0.2–0.42s 淡入上浮；④ 回归新增 `QUIZ_ENTERING` 断言（`entering:true`、`animation:quizIrisIn`），新增截图 155（终端亮光退场）与 156（问卷光圈展开），项目截图总数 156。**踩坑**：若等 `quiz-panel` 出现再截图会拍到转场已结束；先 `waitForFunction(.quiz-mask.is-entering)` + `!boot-terminal` 再立即截图才能捕捉到转场中段。

**V15.2–V15.5 用户修订（实测 2026-12-22，`scripts/shootV15.mjs` 与 `scripts/checkV14Flow.mjs` 回归 `ERRORS []`）**

- **V15.2 右侧放 TRAE宝**：启动页 `.boot-poster-art` 内加入 `.poster-mascot`（「TRAE宝 已就位」小标 + `host-cheer.png` 立绘），径向遮罩 + `mix-blend-mode: screen` 融入黑底并上下漂浮；宽度 ≤1120px 时隐藏。
- **V15.3 回车必进问卷 + 精致代码树**：`handleTerminalStart` 不再因已有问卷结果/跳过标记而直达首页，一律打开 `EntryQuiz`；代码树升级为 `^` 针叶铺满树身、每 3 格嵌 `+` 金灯 / `o` 红苹果 / `*` 奶油星，层底 `_` 夹灯珠；回车后 `.code-tree.is-drawing` 按 52ms 行间隔逐行敲出，约 1.3s 绘制完成后才亮灯退场。
- **V15.4 回车前不显示树**：`CodeTree` 新增 `pending`（`.is-pending { visibility: hidden }`），未提交时树位只显示 `$ tree.js --waiting` 占位与提示文案，右侧连线也隐藏；提交后才逐行绘制。
- **V15.5 问卷转场**：问卷挂载条件收窄为 `quizOpen && terminalDone && !terminalVisible`；终端退场时从树的位置打出暖白 + 荧光绿亮光（`posterFlashOut` 0.7s）；问卷以 `is-entering` 做 `circle(0→150%)` 光圈展开（`quizIrisIn` 0.88s），顶栏 / TRAE宝 / 题目 / 底栏按 0.2s–0.42s 错峰上浮，reduced-motion 全部降级。
- **焦点管理**：`EntryQuiz` 打开时自动聚焦当前题第一个可选项或主要按钮，Tab / Shift+Tab 在弹层内循环，关闭后焦点归还触发元素。

**V16 用户反馈落地（2026-12-22，P0：归树行动卡 + 私人许愿木牌 + 星愿入口）**

- **问题**：看完报告进入圣诞树后缺少可做的事，用户基本不会停留；此前星愿入口藏在头像球 / 右侧「档案」里，最多 6 颗且只存本机，没有真正的社区留言板。
- **归树行动卡**：`ReturnToTreeCard.tsx` 在 `handleQuizEnterTree`（问卷选「进入圣诞树」）或 `CommunityReport` 的 `onClose`（关闭的是「我的年报」`reportTab === 'me'`）时置 `returnCardOpen`；渲染条件为 `!wishTag && quietScene && !selected`，其中 `quietScene` 要求 `uiEntered && !terminalVisible && growthPhase === 'idle'` 且问卷 / 年报 / 挂饰弹窗 / 档案 / 故事 / 共建面板 / 引导 / 木牌弹窗都关闭。主按钮把 `wishPrefill`（木牌 > `journal.yearWish` > `journal.keyword` > 问卷身份）带进木牌编辑弹层；次按钮关闭卡片并 `openModal('gift')`；Esc / 右上角 / 「先随便逛逛」可关闭，出现时焦点落在主按钮、卸载时归还。
- **私人许愿木牌**：`src/lib/wishTag.ts` 定义 `TreeWishTag`（`version/text/mood/name/createdAt/updatedAt`）、白名单校验、控制字符清理、40 字 / 16 字截断与 `trae-xmas-wish-tag-v1` 读写；`WishTagModal.tsx` 双栏（木牌实时预览 + 文本 / 心情色 / 署名），4 种心情色 `hope/thanks/cheer/peace`，已有木牌时可「取下木牌」，首次挂上触发一次 `triggerLightsUp()` 并写入共建足迹 `wish`；`WishTagSign.tsx` 挂在树旁（桌面 `top:92px left:24px`，手机 `top:104px left:10px`），点木牌再次进入编辑。`App.tsx` 的 `showWishSign` 要求 `quietScene && mode === 'data' && !selected`，出现时给 `.app` 加 `has-wish-sign`，桌面图例限高 `max(240px, calc(100vh - 380px))` 避让、手机保持 `40vh`。
- **星愿更显眼**：`.side-tools` 顶部新增 `.side-tool-wish`（`StarIcon` + 金色星标 + `n/6` 角标），点击 `openModal('gift')` 直达星愿 Tab；3D 星愿精灵仍由 `TreeScene.setGiftStars` 渲染。
- **踩坑**：① 桌面端 `legendOpen` 默认在 ≥920px 打开，木牌初版用 `!legendOpen` 条件导致首访用户保存木牌后看不到木牌、甚至误判为没有渲染；改为始终显示木牌 + `.has-wish-sign` 给图例限高避让。② `ReturnToTreeCard` 头像复用 `host-cheer.png` 时若用 `mix-blend-mode: screen`，深色外骨骼几乎全黑只剩眼睛；改为 76px 圆形头像框 + `object-fit: cover; transform: scale(1.72)`，正常混合更清楚。③ 验收脚本点 `.quiz-result-actions .btn-primary` 是「查看我的专属年报」而非「进入圣诞树」，按钮是 `.btn-ghost`；两条路径分别验证，报告路径要等关闭年报后才弹归树卡。④ Puppeteer 在桌面页直接 `setViewport({ isMobile: true })` 会触发页面重载回启动终端，手机验收必须新建页面从启动流程跑起。
- **验证**：`npm run check`（CSS 210.99 kB / gzip 41.29，JS 373.93 kB / gzip 116.78，react 221.72，three 570.02）；`npm run test:flow` / `npm run test:visual` 均 `ERRORS []`；临时 V16 验收脚本输出 `RETURN_CARD / WISH_MODAL_PREFILL / AFTER_SAVE / EDIT_MODE / ESC_CLOSED / STAR_MODAL / MOBILE_RETURN_CARD / MOBILE_WISH_MODAL / MOBILE_WISH_SIGN / MOBILE_WISH_EDIT` 且桌面与手机 `overflowX:false`，`ERRORS []`；报告关闭路径输出 `AFTER_REPORT_CLOSE {"report":false,"card":true,"quote":"「明年也把脑子里的想法，一页页做成真的。」"}`。

**V17 用户反馈落地（2026-12-22：问卷方案 A 五站展签收集制 + 年报去重 + 雪地信箱本地 mock 版）**

- **背景与取舍**：用户实测后指出「问卷流程有点重复」「完成报告进入圣诞树后没什么可做、基本不会停留」，并明确**否决把 5 题压缩成 1 题**，要求先回顾 B 站《宝藏博物馆》体验报告（见 `docs/Bilibili2026FieldNotes.md`：约 16 屏、真正点击只有入馆确认 / 播放视频 / 结尾分享礼物写信换一换 3 类，中间约 15 屏是「看」，一屏一藏品、称号集中揭晓、结尾可行动）。因此问卷保留 5 站与入口，改成「五站展签收集 + 集中合成身份」；树下在 V16 归树行动卡 / 许愿木牌 / 星愿入口之上，新增面向其他来客的**雪地信箱**。
- **问卷五站展签**：`src/lib/quiz.ts` 的 `QuizOption` 新增必填 `stamp: string`（20 个选项补齐短展签，如「第一次点亮 / 聊成现实 / 红灯变绿 / 留下掌声」），新增 `QuizStationMeta` 与 `QUIZ_STATION_META`（`moment / tool / echo / exhibit / letter`，短名 `初见 / 工具间 / 回声 / 展馆 / 2027`，主色、柔光色与展品名 `时刻展品 / 协作工具 / 社区回声 / 年度展品 / 未来来信`）；`quizJournalPrefill` 改为 `keywordCustom: false` 并在空 `yearColor` 时预填 persona 的 `colorId`。`EntryQuiz.tsx` 重写：保留 `.quiz-mask / .quiz-panel / .quiz-q .quiz-option / .quiz-skip-btn / .quiz-next-btn / .quiz-reveal-btn / .quiz-result-actions .btn-primary / .btn-ghost` 与焦点陷阱 / 焦点落点；顶部改为「2026 年度观展展签 · FIVE STAMP TRAIL」+ `00 / 05 枚` 计数；答题页新增 `.stamp-rail` 展签册（5 个 `.stamp-ticket` 槽位，当前站高亮，选择立即盖 `is-fresh` 章，跳过渲染虚线空白展签）；每站独立主色 `station-0..4`、站点 SVG 与 `.quiz-exhibit-placard` 展品铭牌；选项带 `.quiz-option-art` 与 `.quiz-option-stamptag`（「已盖展签 · xxx」）；按钮文案改为「上一站 / 留空白展签 / 收好展签，下一站 / 集齐 5 枚，合成观展身份」；揭晓页与最终页展示 `.final-stamp-wall` 五张展签票根、有效 / 空白展签统计与折叠复盘。展签由 `answers` 派生，不新增持久字段，`trae-xmas-quiz-v1` 兼容旧记录。
- **年报第五幕去重**：`PersonalReport.tsx` 新增 `quizDerivedDefine`（关键词与寄语等于问卷展签推导值）与 `showDerivedDefine`；默认渲染 `.define-derived` 摘要（「五站展签已写好 · 无需重填」+ 年度关键词 / 写给 2027 / 年度颜色 / 年度板块四张卡 + 唯一按钮「改一改」），原关键词 / 寄语 / 海报配色 / 年度板块 / 年度颜色编辑区收进 `{!showDerivedDefine && ...}`。展开后点「收起，用回展签写好的」会调用 `restoreQuizDefine()` 恢复展签推导值再收起（避免仅折叠不还原造成按钮无效）。`QuizVerdictCard.tsx` 文案同步为五站展签与「有效 / 空白展签」统计。
- **雪地信箱后端**：新增 `server/wall.mjs`，`GET /api/wall` 返回最新 30 条 + `total` + `meta`；`POST /api/wall` 校验 `x-wall-visitor`（`/^[A-Za-z0-9_-]{8,64}$/`）、48 字正文 / 16 字署名、空文本、敏感词、链接、心情枚举（`hope/thanks/cheer/peace`），同 IP+访客默认 15s 冷却 / 每小时 12 条、同 IP 每小时 40 条，超限 429 + `retry-after`；`DELETE /api/wall/:id` 仅作者可删（403 `not_owner`）；当前为进程内 `mockMessages` 数组，`meta` 明确 `{ mode:'mock', persistent:false, label:'本地演示模式（非持久化）' }`；配置 `WALL_BASE_URL` / `WALL_TOKEN` 后代理外部 `/messages` 契约。`server/api.mjs` 在只读方法限制前把 `/api/wall*` 交给 `handleWallApi`，`server.mjs` 先解析 URL 并放行 `/api/*` 再限制静态请求方法。
- **雪地信箱前端**：新增 `src/lib/wall.ts`（访客 ID `trae-xmas-wall-visitor-v1`、`v_` + 24 hex、规范化、长度、`fetchWall/postWall/deleteWall`、`WallError(code, retryAfterSec)`）与 `src/components/SnowMailboxModal.tsx`（对话框焦点陷阱 / Esc / 遮罩、`#wall-text` 自动聚焦、48 字计数、4 心情色、署名默认共建名、模式提示、冷却倒计时、最新 30 封列表、刷新、取下自己的留言）；`App.tsx` 接入右侧 `.side-tool-mailbox` 「信箱」入口、全局 Esc 与 `quietScene`，投信写入 journal 事件 `wall`。
- **踩坑**：① 揭晓页空白展签数初版用 `TOTAL - stampedCount`，跳过 1 题仍显示 `0 张空白展签`，改为 `stamps.filter(s => s.state === 'skipped').length`；② `/api/wall` 的 POST/DELETE 最初被 `server.mjs` 旧的全局 GET/HEAD 限制挡成 405，必须把 API 路由提前到方法限制之前；③ 桌面结果页 5 列横向展签票根宽度不足导致短标签被省略号截断，改为竖向票根（图标在上、文案可换行），移动端同步；④ 验收脚本需用 `evaluateOnNewDocument` 预置 `trae-xmas-ornament-v2`（`JasonShane`），否则年报停在「挂上我的挂饰」页，这是测试前置状态不是产品 bug。
- **验证**：`npm run check` 通过（最终构建 `index-jPNir2dV.css` 232.74 kB / gzip 44.92，`index-BbdjFM1I.js` 394.91 kB / gzip 122.86，`react-iatO0Ots.js` 221.72，`three-NOQK8YUH.js` 570.02）；`npm run test:flow` / `npm run test:visual` 通过且 `ERRORS []`；V17 专项验收（桌面 + 手机）`Q1_RAIL / Q1_STAMPED / Q5_STATE / REVEAL / FINAL / REPORT_DERIVED / REPORT_EDITOR / REPORT_RESTORED / MAILBOX_OPEN / MAILBOX_POSTED / MAILBOX_REFRESH / MAILBOX_DELETED / MAILBOX_CLOSED / M_QUIZ / M_FINAL / M_REPORT / M_MAILBOX` 全部通过、`ERRORS []`；后端 curl 实测空态 / 投信 201 / 冷却 429 / 超长与敏感词 400 / 非作者删除 403 / 本人删除 200 后清空。
- **边界与后续**：雪地信箱当前**非持久化**（重启 / 重新部署 / 多实例清空），平台不提供数据库 / 对象存储 / 持久磁盘；真实持久化需外接云数据库、Redis、对象存储或 Waline / Twikoo 等第三方评论服务，接入后只需配置 `WALL_BASE_URL` / `WALL_TOKEN` 环境变量；管理员审核后台、SSE 实时广播尚未实现。

**V18 性能优化与圣诞倒计时（2026-12-22，用户实测反馈「有点卡顿」+「圣诞树页面加倒计时，前后氛围有区别」）**

- **先取证再改**：用 Puppeteer + Edge 无头实测发现当前环境 WebGL 实际落在 `ANGLE (Intel, Intel(R) UHD Graphics ... D3D11)` 核显；未优化时 1440×900 约 27.5fps（p95≈54ms）。三段瓶颈：① 10+ 个 `.glass` 面板的 `backdrop-filter: blur(20px)` 叠在每帧变化的 WebGL 上，持续触发大面积背景模糊重算；② 默认像素比上限 2 + 4× MSAA 半浮点 RT + UnrealBloom 对核显过重；③ 启动页 / 问卷 / 年报 / 信箱等弹层遮住画布时 WebGL 仍在全速渲染。
- **三档画质与自动识别**：`TreeScene.ts` 新增 `SceneQuality = 'high' | 'medium' | 'low'` 与 `QUALITY_PRESETS`：high（prCap 2 / coarse 1.5，MSAA 4，Composer 1.0）、medium（1.25 / 1.15，MSAA 0，Composer 0.9）、low（1.0 / 1.0，MSAA 0，Composer 0.72）。`detectQuality()` 读取 `WEBGL_debug_renderer_info`：SwiftShader / llvmpipe / Intel UHD / HD Graphics / Iris / Mali / Adreno / PowerVR 直接 `low`，Intel Arc 与粗指针 `medium`，其余桌面 `high`；URL `?quality=high|medium|low` 或 `localStorage.trae-xmas-quality` 可强制档位并关闭自动降档。`buildComposer()` 按档位重建 EffectComposer / HalfFloat RT / Bloom / OutputPass；`tierPixelRatio()` / `composerPixelRatio()` / `updatePointPixelRatio()` 统一粒子点径；`WebGLRenderer` 关闭自身抗锯齿（改由 MSAA 负责）；`capture()` 保存并恢复 Composer 像素比。
- **运行时自适应（仅未强制时）**：预热 1.8s 后每 48 帧统计，`fps < 55` high→medium、`fps < 48` medium→low、最低档且 `fps < 40` 时 Composer 比例 0.72→0.6，只降不升。
- **弹层遮挡暂停渲染**：`TreeScene.setSuspended()` 取消 / 恢复 rAF，恢复时重置时钟与预热；`TreeCanvas.tsx` 新增 `suspended` prop；`App.tsx` 计算 `sceneSuspended = !uiEntered || (terminalVisible && !terminalRevealScene) || quizOpen || !!reportTab || !!modalState || archiveOpen || coBuildOpen || onboardOpen || wishModalOpen || mailboxOpen` 并传入（`storyOpen` 需要镜头动效，不暂停）。canvas 写入 `dataset.quality / composerRatio / gpu / paused`。打开年报时树下生长随场景一起暂停，关闭后继续长成。
- **去毛玻璃**：`styles.css` 末尾追加 `.glass { backdrop-filter: none; background: linear-gradient(180deg, rgba(23,24,26,.94), rgba(13,14,15,.96)); }`，面板原本已接近不透明，视觉几乎无损。
- **圣诞倒计时**：新增 `src/lib/countdown.ts`（固定锚点 2026-12-25 本地自然日，`christmasCountdown(now)` 返回 `{ phase, days, eyebrow, lead, unit, sub }`；12/22 得 before 3 天、12/25 为 today、12/26 为 after 1 天）与 `src/components/ChristmasCountdown.tsx`（`<aside class="xmas-count glass is-${phase}" role="status" aria-live="polite">`，自绘 SVG + 桌面完整行 + 手机短行，每 60s 与 `visibilitychange` 刷新）。`App.tsx` 在 `.topbar` 的品牌与右侧工具之间渲染 `{uiEntered && !terminalVisible && !quizOpen && <ChristmasCountdown />}`。节前暖金「距离 2026 圣诞节还有 N 天」、当天绿色「今天就是 2026 圣诞节」、节后冰蓝「2026 圣诞节已过去 N 天」；≤1260px 隐藏副文案，≤1060px 隐藏 kicker，≤920px 改为顶栏下方右侧胶囊短行（「距圣诞 N 天 / 圣诞快乐 / 节后 N 天」），避开品牌、实时数据、图例 FAB、共建徽章。
- **实测结果（同一 Intel UHD 无头环境）**：自动档进入 `low`（渲染比例 0.72）连续三段 80.3 / 81.8 / 86.4 fps，p95 20.8ms、0 个 >25ms 慢帧；强制 `medium` 约 53.4–69.6fps；强制 `high` 约 33.5–36.3fps；`?quality=high` 可恢复高画质。无头数据仅用于同环境对比，不代表所有真机。
- **验收**：`npm run test:flow` / `npm run test:visual` / V17 专项回归通过、`ERRORS []`（`test:flow` 在「查看我的专属年报」后打开年报时场景按预期暂停，`AFTER_GROW.hudDone` 为 false，关闭年报后场景恢复、树继续生长）；V18 专项脚本覆盖桌面三态与无重叠、360×780 / 390×844 手机胶囊、年报与信箱打开时 `paused=1` / 关闭后 `paused=0`、强制 high 档与自动 low 档、`overflowX:false`。
- **踩坑**：① 无头 Edge 读到的是核显，Windows 浏览器也常优先使用核显，所以不能假设用户有独显而省掉自动识别；② 手机验收要新建 page / 独立 context，桌面 page 直接改 viewport 会重载，且不同 page 共享 localStorage；③ 把 `backdrop-filter` 从 `.glass` 去掉后背景透明度要同步提高，否则面板会透出雪花影响文字可读性。

**V15 踩坑**
1. **像素星看起来像「云朵 / 方块」**：最初把星旁星屑也画成 12×12 的大方块，且星身行宽呈倒三角，发光后糊成一团；改成「尖顶 2 格 → 星肩 4 格 → 星臂 8–10 格 → 收肩 6 格 → 两条星脚」的五角星网格，星屑改为 3–4px 小 rect，并把 SVG `viewBox` 向上扩 16px 容纳尖顶。
2. **发帖数两个口径（59 vs 30）**：`/api/tagged` 单页只返回 30 条，但 `tag.topicCount` 是 59；V15 面板与启动页日志用了 topicCount，顶栏徽章和生长 HUD 却仍用 `topics.length`，导致同一屏出现「发帖 30」和「59 篇」。在 App 里定义 `postsCount = max(topicsCount, tag.topicCount)` 并让徽章 / title / HUD / 启动页共用。`作品树 · 30` 仍表示树上真实载入的苹果数，保持不变。
3. **「活动奖品」被 flex 压扁**：T 恤 SVG 自身 width=108、保温瓶 48，奖品列只有 138px，两个都被 flex 缩到 60px 左右，胸口字看不清。把奖品列加宽到 164px（桌面三列 166px）、T 恤 112px / 保温瓶 44px，去掉官方图里没有的说明小字，并放大胸口两行文字。
4. **弹幕第一泳道撞 Toast / 顶栏**：`top = 10%` 时第一条弹幕与顶部 Toast 在同一高度叠字；下移到 `15% + lane×7.6%`（8 泳道落在 15%–68%），既避开顶栏和 Toast，也仍在画面主区域。
5. **手机海报重排不能只靠缩小**：三列并排会把 390px 挤爆；在 ≤860px 让 `.boot-poster-left { display: contents }`，把标题 / 横向线 / tree.js / 日志 / 输入框变成海报主容器的直接 flex 子项，再用 `order` 把像素树插到标题与代码之间，输入框单行不换行，最终一屏 643px 完整显示且无横向滚动。
6. **旧 V14 测试读 `.boot-shell`**：V15 重排后不再有 `.boot-shell`，旧脚本对应字段为 null 但不抛错；V15 回归改为读取 `.boot-poster`、`.boot-code-row.is-on`、`.poster-tree-svg.is-lit` 等新节点，并保留 `.boot-log .boot-line` / `#boot-name` / `.boot-enter` / `.boot-submitted` / `.boot-progress` 以维持既有流程验证。
7. **headless 下生长回调比 3.4s 慢**：软件渲染帧率低时 `startGrowth(3.4)` 的完成回调会晚于 4 秒，固定等待 4.4s 会拍到半棵树并误判 `hudDone:false`；回归改为 `waitForFunction('.grow-hud.is-done')` 再截图，并等 HUD 自动退场后拍首页。

---

### 阶段 6｜端到端验证

**6.1 命令验证**

```powershell
cd TraeXmasTree
npm run check                    # = tsc --noEmit && vite build（拆成 index / react / three 三个 chunk）
$env:PORT=5178; npm start        # 另开一个终端窗口执行
# 另一个终端：
curl.exe -s http://localhost:5178/api/health
curl.exe -s http://localhost:5178/api/overview
curl.exe -s http://localhost:5178/api/tagged
curl.exe -s "http://localhost:5178/api/user?name=TRAE-%E5%B0%8F%E9%98%B3"
curl.exe -s "http://localhost:5178/api/user-summary?name=TRAE-%E5%B0%8F%E9%98%B3"   # V5：restricted=false + 12 个白名单字段
curl.exe -s -o NUL -w "%{http_code}`n" "http://localhost:5178/api/user-summary"            # 400
curl.exe -s -o NUL -w "%{http_code}`n" "http://localhost:5178/api/user-summary?name=a/b"   # 400
curl.exe -s -o NUL -w "%{http_code}`n" "http://localhost:5178/api/user?name=definitely_not_a_user_xyz_123"   # 404
curl.exe -sI -H "Accept-Encoding: br" http://localhost:5178/ | findstr /i "content-encoding cache-control vary"  # br + no-cache
curl.exe -sI -H "Accept-Encoding: gzip" "http://localhost:5178/assets/index-xxx.js" | findstr /i "content-encoding cache-control"  # gzip + immutable（文件名按 dist 实际替换）
curl.exe -s --path-as-is -o NUL -w "%{http_code}`n" "http://localhost:5178/..%2fdist-evil%2fx"   # 403
curl.exe -s -o NUL -w "%{http_code}`n" "http://localhost:5178/%E0%A4%A"                          # 400
```

**6.2 手工 UI 清单（逐项打勾）**

> 说明：下面 V1–V4 条目是各版本当时的手测记录，部分按钮文案/入口已随 V5/V6 变化（例如顶栏「社区年报」已改名「年度报告」、我的年报已变五幕 + 纪念册、导出按钮拆为长度 9:16 与摘要 3:4、新增放映模式与微卡片）。**当前构建以本清单末尾的「V6」条目和阶段 5.10 的 V6 验收清单为准**，旧条目用于核对基础能力不回归。

- [ ] 打开 `http://localhost:5178`：先看到加载遮罩，随后出现完整圣诞树，顶栏绿色「实时数据 · 更新于 HH:mm」
- [ ] 拖动旋转 / 滚轮缩放 / 自动慢转正常，不卡顿
- [ ] 点树顶星 → 弹「树顶星」卡；点空白处关闭
- [ ] 点任意头像球 → 显示真实昵称与头衔
- [ ] 点「点亮全树」→ 听得到铃铛声、全树灯串爆发、toast 出现
- [ ] 点「挂上我的名字」→ 输入不存在的昵称 → 弹中文错误提示；输入 `TRAE-小阳` → 预览四宫格 → 挂上 → 金环头像球出现在树上 + 左侧详情卡 → 刷新页面后挂饰仍在
- [ ] 「生成分享卡 PNG」→ 下载 `TRAE社区圣诞树-TRAE-小阳.png`，打开检查 1080×1440、头像/文字/祝福/页脚齐全
- [ ] 点左下「×」收起图例 → 左下出现「数据怎么变成树？」→ 点开恢复
- [ ] 切「作品树」→ 右侧面板显示 `#圣诞VibeCoding` 投稿列表（若当时无投稿则空态引导）→ 关闭面板回到数据树
- [ ] 点右上刷新图标 → 图标旋转 → toast「数据已刷新」
- [ ] 点右上「社区年报」→ 抽屉顶部有「社区年报 / 我的年报」双 Tab；社区 Tab 依次看到：年进度条 + 圣诞倒计时、此刻社区 5 格 + 活跃率说明、社区换算三格、今日心跳、过去 7 天 + 7 日日均、建站日均 + 秒级节奏洞察、活跃伙伴头像墙（12 人）、VibeCoding 区（听故事 / 看看我的年报）
- [ ] 点活跃伙伴墙任意头像 → 年报关闭 → 弹窗直接停在「为 TA 点一颗星」并已自动查到该用户、祝福已预填
- [ ] 切「我的年报」Tab（或挂饰卡点「我的年度报告」）：有挂饰时直接看到社区人格、4 格年度数字、信任等级/主页浏览/最近活跃 chips、与社区同行进度条（占社区历史 98.8%）、圣诞愿望、星愿小注
- [ ] 我的年报点「生成年度报告 PNG」→ 下载 `TRAE社区年度报告-TRAE-小阳.png`（1080×1920，约 1.66 MB），打开检查标题/头像/四格/进度条/祝福/页脚无重叠
- [ ] 无痕窗口打开 → 社区年报 → 我的年报：显示输入昵称表单；输入不存在昵称 → 中文错误提示；输入 `TRAE-小阳` → 生成仅公开资料版年报（无祝福/无星愿小注，带「把我也挂上树」）→「换个人看看」回到表单
- [ ] 点 CTA「听这棵树讲故事」进入故事
- [ ] 点「听故事」→ 6 章逐章切换（键盘 → / ←），每章镜头飞到对应机位；八音盒可静音；Esc /「跳过故事」退出后界面恢复、镜头回正
- [ ] 点头像球 →「为 TA 点一颗星」自动预填并查询 → 换心意默认祝福跟着换 →「挂上这颗星」→ 树梢出现星愿星 → 生成送星卡 PNG（1080×1440）
- [ ] 我的挂饰卡 / 弹窗预览 / 分享卡都出现「社区人格」；分享卡里整棵树完整（含树顶星与礼盒）；「复制邀请文案」有 toast
- [ ] 手机 390×844：顶栏/左上 FAB/Dock 两行/详情卡不重叠、整棵树完整可见；故事为底部字幕；年报全屏（社区/我的双 Tab 可切，伙伴墙 4 列，年度数字两列不溢出）
- [ ] 服务端压缩与缓存：响应头含 `content-encoding: br`（或 gzip）与 `vary: Accept-Encoding`；`/assets/index-*.js` 为 `immutable`；`/` 为 `no-cache`
- [ ] DevTools Network 里 `index-*.js`、`react-*.js`、`three-*.js` 分三个 chunk 并行加载；禁用缓存刷新后 `three` / `react` 仍命中磁盘缓存
- [ ] 系统开启「减弱动态效果」后刷新：树不再自动旋转、飘雪明显变慢、CSS 装饰动画停止
- [ ] 故事第 4/5 章显示「4 天后圣诞」而不是写死的「平安夜前夕」；第 2/3 章显示「每 10 位 / 每 100 次」
- [ ] 按 Esc 可关闭详情卡 / 社区年报；鼠标移到屏幕右缘的挂饰时 tooltip 不溢出；动态 `meta description` 与顶栏统计一致
- [ ] **V4 手工复核**：无痕窗口首次打开先看到三步加载进度，再弹三步引导；关闭刷新不再弹；点右侧「? 玩法」可重开；第 3 步「直接听故事 / 生成我的年报」可达对应界面
- [ ] **V4 外框**：挂上我的名字 → 预览页选「雪花」→ 挂上后 3D 头像球、详情卡、我的圣诞档案、我的年报与分享卡都带雪花外框；刷新后仍保留
- [ ] **V4 多颗星愿**：再为 2 位伙伴点星，第二 Tab 顶部计数 `3/6` 且有星愿架；同一位伙伴再点会提示更新而不是新增；从星愿架取下任意一颗，树上对应星愿星消失；满 6 颗再点给提示
- [ ] **V4 我的圣诞档案**：点右侧「档案」看到挂饰、3 条星愿与最近生成记录；可重新生成送星卡 / 查看 / 取下；空态下两个入口都能打开对应弹窗
- [ ] **V4 作品树**：搜索框可搜标题/作者并清空；切「最热 / 最新」排序生效；点开条目后条目高亮；等待一次轮询或模拟新帖，出现 toast、`NEW` 与总数更新
- [ ] **V4 故事**：自动播放后出现「自动播放中 · 6 秒」徽标，约 6 秒后进入下一章；暂停后章节不动；空格恢复；末章变「自动重播」并回到序章
- [ ] **V4 我的年报传播**：暖金 / 极光蓝各下载一张 1080×1920 PNG（字节数不同）；点「复制晒年报文案」有 toast；活动帖链接可打开
- [ ] **V4 深链**：复制地址栏得到的链接在无痕窗口打开能直达对应卡片 / 年报 / 弹窗 / 档案 / 故事；关闭只清自身参数，保留 `utm_source`
- [ ] **V4 移动端**：390×844 Dock 两行三列、按钮不挤；关闭按钮、侧边工具热区够大；作品树搜索与排序不重叠；档案空态与手机端我的年报正常
- [ ] **V5 五幕入口与竞态**：有挂饰点顶栏「年度报告」直接进「我的年报」，落在上次所在幕；无痕窗口打开 `?report=me` 时先看到「正在找回你的挂饰…」而不是空表单，随后进入五幕
- [ ] **V5 五幕交互**：第一幕逐张点亮 7 类痕迹（只显示有值的），全部点亮；第二幕选「铃铛」外框、改祝福并保存，徽章/树/存储/日志同步；第三幕把自己的星愿改一句祝福、标记一位「年度最想感谢的人」、点「再送一颗星愿」后关闭弹窗自动回第三幕且状态不丢；旧星愿显示「更早之前」
- [ ] **V5 公开足迹证据**：第四幕选「在社区出现过 281 天」→ 出现已选定提示；常逛板块/最常回复/最常点赞/被采纳解答显示正常；用 DevTools 改响应为 `restricted:true` 或 503，分别出现对应中文提示且本机证据仍可选
- [ ] **V5 第五幕与导出**：输入自定义关键词「雪夜赶路人」→ 写 2027 寄语并保存 → 切「暖金」实时预览即时变化 → 下载摘要海报（1080×1440）与年度长图（1080×1920），两张都含关键词/代表数字/寄语/二维码，长图页脚不越框；手机端测一次系统分享（取消不计生成记录）
- [ ] **V5 只读与回流**：查无挂饰的 `Fire` → 只读「Fire 的 2026 社区足迹」，无导出/复制按钮；点「为 TA 点一颗星」已预填并提示已有星愿 → 关闭弹窗回到 Fire 的只读页；无挂饰时输入自己昵称仍为只读并显示挂饰 CTA；关闭挂饰弹窗回空态
- [ ] **V5 累计口径与文案**：完整数据区有「累计公开足迹（不是单年增量）」；复制晒年报文案含关键词、代表数字、2027 寄语、`?report=me` 与 `#圣诞VibeCoding`；390×844 五幕无横向溢出
- [ ] **V6 封面与纪念册**：封面有和纸胶带、年度颜色 chip；盖章后出现封面印章；未盖章时不显示假徽章
- [ ] **V6 年度之最与印章**：第五幕切年度板块与年度颜色（4 色，推荐项标「数据推荐」）；`.annual-picks` 五项同步；第一幕全亮出彩蛋 → 走完五幕盖章得隐藏款；先盖标准款再全亮可点「升级为全亮隐藏款」；档案「年报徽章」区同步展示
- [ ] **V6 微卡与感谢/对照**：每幕导出 4:5 微卡（1080×1350），第五幕导出关键词卡 1:1（1080×1080）与 4:5（1080×1350）；第三幕感谢人四个动作都可用，感谢卡 4:5 文案正确；双人对照 8 项公开累计可查/可生成 4:5 对照卡，异常与隐私隐藏有中文提示；微卡类不增加 `yearReports`
- [ ] **V6 放映模式**：6 屏一屏一幕、自动推进与暂停、三档速度（慢 8s / 标准 5.5s / 快 2.5s）、进度点/数字键 1–6/←→/Space 可用；`Esc` 只退放映；终章可导出长图/摘要/回编辑；390×844 三屏（第五幕/放映/对照）无横向溢出
- [ ] **V6 海报复核**：带隐藏款印章的年度长图 1080×1920 与摘要 1080×1440，板块/颜色/页脚/印章不重叠不越框；关键词卡 7 字自定义关键词不截断；对照卡三栏对齐

**6.3 进阶：自动化 + 模拟投稿（强烈建议做，用来验证「作品树」在真投稿出现前就能工作）**

在项目外的临时目录（如 `%TEMP%\xmas-e2e`）安装 `puppeteer-core`，用本机 Edge（`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`）启动 headless 页面，关键做法：

1. `page.goto('http://localhost:5178/')` → 等 `.loading-mask` 消失 → `page.screenshot()`
2. 点击 3D 树顶星：`page.mouse.click(720, 160)`（1440×900 视口下星在正中上方）→ 断言 `.card` 文本包含「树顶星」
3. 点「点亮全树」按钮（`.dock .btn` 里文本匹配）→ 断言 `.toast` 包含「全树点亮」
4. 点「挂上我的名字」→ `page.type('#nick-input','TRAE-小阳')` → 点「找找我的挂饰」→ 等 `.modal .card-title` 出现昵称 → 点「挂上圣诞树」→ 等 3 秒 → 断言 `.card` 含「我的社区挂饰」+ `localStorage` 有值
5. `Browser.setDownloadBehavior({behavior:'allow', downloadPath})`（CDP）后点「生成分享卡 PNG」→ 轮询目录找到 PNG 文件（约 1.5 MB）
6. 点「作品树」seg-btn → 断言 `.works-empty h3` 文本
7. **模拟投稿**：新开 Page 并 `setRequestInterception(true)`，拦截 URL 含 `/api/tagged` 的请求，`req.respond` 返回含 3 条 topic 的 JSON（字段同 TaggedResult）→ 点「作品树」→ 断言 `.works-item` 数量为 3 → 截图 → 点第一条 → 断言 `.card` 含「作品挂球」→ 截图（详情卡会通过 `/api/topic?id=` 拿到真实发帖人信息）
8. 移动端：`setViewport({width:390,height:844,isMobile:true,hasTouch:true})` → 截图；注意新页面先 `evaluateOnNewDocument(() => localStorage.clear())`，否则会继承上一个页面的挂饰，画面变成特写
9. 收集 `pageerror` 与 `console.error`，最终必须为空数组（若见 404，多半是缺 favicon）
10. **V2 新增自动化项**：
   - 故事：点 Dock「听故事」→ 等 `.story-panel` → 断言 `.story-title` 第 1 章 → `page.keyboard.press('ArrowRight')` 两次断言第 3 章标题 → 点 `.story-dots button` 第 5 个断言第 5 章 → 点 `.story-icon-btn`（静音）→ 点 `.story-exit` → 断言 `.story` 消失且 `.app` 不再含 `story-open`
   - 送星（手动路径）：Dock「我的挂饰」→ 点 `.modal-tab` 含「为 TA 点一颗星」→ 填 `#gift-nick-input` → 点「找到 TA」→ 等 `.modal .mood-grid` → 点第 3 个 `.mood-chip` 断言 `.mood-chip.active b` = 为你加油、`#gift-bless-input` 自动变为该心意默认祝福 → 点「挂上这颗星」→ 断言 `.card` 含「圣诞星愿」且 `localStorage['trae-xmas-giftstar-v1']` 有值 → 点「生成送星卡 PNG」等第二个 PNG 下载 → 复制到 `screenshots/14-gift-card.png`
   - 头像球送星（自动预填）：在新页面用网格 `page.mouse.move(x,y)` 扫描树区域（x 580→870、y 250→740，步长 22px，每次等 40ms），读 `.tooltip` 文本，找到不是「树顶星/挂饰/星愿」的真人标签后 `page.mouse.click(x,y)` → 断言 `.card` 含「头像挂球」→ 点 `.card .btn-gift` → 等 `.modal .mood-grid`（自动查询完成）→ 断言 `.modal-tab.active` 含「为 TA 点一颗星」且 `.modal .preview-card .card-title` 是那个人 → 挂上
   - 社区年报：点 `.top-link` → 等 `.report` → 断言 5 个 `.pulse-tile b` 文本 → 截图 → 点 `.report-head .icon-btn` 关闭（截图前等 3.5s 让 toast 消失）
   - 恢复测试：单独开一个**不清空 localStorage** 的页面 → 首次加载后 `localStorage.setItem` 两条（ornament-v2 / giftstar-v1）→ `page.reload()` → 断言 Dock 按钮文本含「我的挂饰」→ 打开弹窗切到第二 Tab 断言 `.modal-remove` 文本含「致 TRAE-小阳」
   - 移动端：补测「听故事」→ 截图（底部字幕）、弹窗输入、年报全屏
11. **V3 新增自动化项**（脚本可单独命名为 `e2e/run-v3.mjs`，避免改动已归档的 V2 脚本）：
   - 社区年报：点 `.top-link` → 等 `.report` → 断言 `.report-tab` 两个、`.hero-cell` 年进度/圣诞倒计时、5 个 `.pulse-tile b`、3 个 `.ratio-card`、`.pulse-avg`、2 个 `.report-insight b`、`.active-person` 数量为 12 → 截图 `15-community-report.png`；把 `.active-wall` 滚到视口中间再截 `23-community-wall.png`
   - 我的年报（已有挂饰）：先挂上 `TRAE-小阳` 并点一次星 → 挂饰卡点「我的年度报告」断言 `.report-title`=我的年报并关闭 → 打开年报切 `.report-tab` 含「我的年报」→ 断言 `.year-title`、4 个 `.year-stat`、`.year-fact`、`.year-line`、`.year-bar-meta`（98.8%）、`.year-wish`、`.year-gift` → 截图 `24-my-year-report.png`
   - 年度报告 PNG：点「生成年度报告 PNG」→ 轮询下载目录 `TRAE社区年度报告-*.png`（约 1.66 MB）→ 复制为 `screenshots/25-year-report-card.png`，断言 toast「年度报告已生成，正在下载 PNG」
   - 头像墙 → 送星：切回社区 Tab → 记下第一个 `.active-person .active-name` → 点 `.active-person` → 等 `.modal .mood-grid` → 断言 `.modal-tab.active` 含「为 TA 点一颗星」、`.modal .preview-card .card-title` 等于刚才的昵称、`#gift-bless-input` 非空、`.report` 已消失 → 截图 `28-wall-gift-modal.png` → 关闭弹窗
   - 无挂饰查询：新开 Page → 打开年报 → 切「我的年报」→ 断言 `#year-nick-input` 存在 → 截图 `26-year-form.png` → 输入不存在昵称断言 `.form-error` → 改成 `TRAE-小阳` 断言 `.year-title`、`.year-hint`、无 `.year-gift`、按钮含「把我也挂上树」→ 截图 `27-year-lookup.png` → 点「换个人看看」断言回到表单
   - 手机端：390×844 打开年报断言双 Tab → 截图 `20-mobile-report.png` → 切我的年报断言表单；再用预置了 `ornament-v2` / `giftstar-v1` 的页面 reload 后打开「我的年报」截图 `29-mobile-year-report.png`
   - 作品树回归：活动已有真实投稿，断言 `.works` 面板存在 + `.works-item` 数量（本次为 7）而不是 `.works-empty`
   - 控制台过滤：只有 `/api/user` 返回 404（故意查不存在昵称）这一条允许被过滤，其余 `console.error` / `pageerror` 仍必须为空
12. **V3.1 新增自动化项**（可单独命名为 `e2e/check-delivery.mjs` 与 `e2e/run-audit.mjs`）：
   - 交付核查：用 Node `http.request` 带 `Accept-Encoding: br/gzip/不传` 请求 `/` 与入口资源，断言 `content-encoding`、`cache-control`、`vary`、解压后内容长度；断言 `/og-cover.jpg` 200、`/some/route` SPA 200、`/assets/not-exist.js` 404、`..%2fdist-evil` 403、`/%E0%A4%A` 400、`POST /` 405、`/api/user?name=` 与 61 字 400、`/api/topic?id=abc` 400、`/api/avatar?p=//evil.com/x.png` 400、合法头像 200
   - 审查回归（Puppeteer）：断言加载的资源里有 `three-*.js` / `react-*.js`；`meta[name=description]` 含实时 `/api/overview` 格式化后的 users/topics/likes；挂 `TRAE-小阳` 后导出分享卡 PNG 并读 PNG 头字节确认 1080×1440、体积 >1MB（验证去掉常驻 `preserveDrawingBuffer` 没坏）；故事第 1/2/5 章文案分别含「每 10 位」「每 100 次」「4 天后圣诞」；Esc 分别关闭 `.card` / `.story` / `.report`（注意故事圆点按钮随章节重挂载，用 `page.evaluate` 按索引点击，别复用旧 ElementHandle）；`errors=[]`
13. **V4 新增自动化项**（单独命名为 `e2e/run-v4.mjs`；旧 `run-v2/run-v3/run-audit/check-delivery` 不动）：
   - 桌面主流程：首次打开等 `.onboard` → 断言 3 步文案、点「下一步」到第 3 步（3 个入口按钮）→ 开始探索写 `trae-xmas-onboarding-v1=1`；随后点 `.side-tool`「玩法」可重开并点关闭
   - 外框：`挂上我的名字` → 输入 `TRAE-小阳` → 等 `.frame-grid` → 有 4 个 `.frame-chip` → 选「雪花」→ 挂上 → 断言卡 kicker 含「雪花」、`.avatar-frame-badge.frame-snow`、localStorage 的 `frame:'snow'`
   - 星愿架：先给 A 点一颗（无序号）→ 生成送星卡 PNG → 同人再送提示更新、按钮「更新这颗星愿」、数量仍 1 → 卡片「取下这颗星」后数量 0 → 重挂 A → 加 B、C → `modal-tab-count='3/6'` 与 3 条 `.gift-shelf-item` → 从星愿架取下 B → 重挂 B → stored 3 条 id 唯一；拦截 `setInterval` 把 75s 改成 2.4s，并让后续 `/api/tagged` 返回克隆的新帖，断言 toast「作品树上新挂了 1 颗金球」、`.works-item.fresh`=1、`.works-new`=`NEW`、总数 31
   - 档案：点「档案」→ 断言挂饰雪花外框、星愿 `3/6`、最近生成 ≥2 条、URL 含 `archive=1` → 关闭 URL 清空
   - 我的年报：切「我的年报」→ 断言 `.year-gift-item` 3 条、2 个 `.theme-chip`、`.year-share a` 指向 `forum.trae.cn`；点「暖金」下载 PNG，再点「极光蓝」下载 PNG，两份字节数不同且 >10 万；复制晒年报文案 toast 含「晒年报文案」且剪贴板含 `TRAE` 与 `2026`
   - 故事自动播放：点 `.story-auto` 后 `aria-pressed=true`、`.story-progress.auto`、徽标含「6 秒」；等 6.5s 章节由「序章 · 一颗种子 / 01 / 06」推进到「第一章 · 针叶 / 02 / 06」；暂停后徽标消失且 1.3s 章节不动；点遮罩按空格恢复；跳到末章按钮「自动重播」；点后回序章并自动播放
   - 作品树 UI：30 条 `.works-item`、搜索框 + 2 个 `.works-sort-btn`；点首条 `.works-item.active`=1 且 URL `?topic=`；搜「圣诞」有结果；搜 `zzzz-no-such-work` 出现 `.works-no-match` 并点「清空搜索」恢复 30；切「最热」再切「最新」
   - 加载三步：`setRequestInterception` 延迟 `/api/overview` 900ms、`/api/tagged` 1500ms，每 70ms 采样 `.loading-steps li` 类名，断言观测到 step0/step1/step2 三种 `active` 且淡出后 `.loading-mask` 已不在 DOM
   - 深链（每个新 Page 都用 `evaluateOnNewDocument` 注入 fixture：ornament 雪花 + 3 条 gifts + history，并移除 onboarding）：`?user=TRAE-小阳` 不弹引导且卡标题正确、`?report=me` 显示我的年报 3 条星愿、`?archive=1` 档案 3 条、`?modal=self` 直接显示 `.frame-grid` 且 active 是雪花、`?modal=gift&giftUser=Fire` 自动进 `.mood-grid`、`?gift=<id>` 星愿卡 kicker 含「第 1 / 3 颗」、`?topic=<id>` 打开作品挂球卡、`?utm_source=e2e&story=1&foo=bar` 开故事且退出后保留 utm/foo；再开档案 URL 同时含 `archive=1&utm_source=e2e`，关闭保留 utm/foo
   - 移动端 390×844：引导卡不出视口；Dock 测量 `.dock-primary/.dock-self` 同行、`.dock-seg/.dock-story` 同行、第二行在第一行下方、高度 ≥35、seg 宽 ≥ story 宽 1.6 倍；作品树关闭 40×40、搜索高 ≥40、搜索右 ≤ 排序左；弹窗关闭 40×40；故事 brand/actions/exit 不出屏、图标按钮 ≥32；年报关闭 40×40、全宽无横向溢出；档案空态显示且点「为 TA 点一颗星」切到 gift 弹窗
   - 截图重拍：用 `shots-final.mjs` / `shots-final2.mjs` 补拍旧场景（树顶星、故事 1/3/5、点亮全树、社区年报/伙伴墙、送星与墙内送星、作品树空态、头像卡、年报表单/查询/我的年报、手机端年报），其余从 `v4-*.png` 映射复制；最后用新 `01-desktop-overview.png` 重裁 `public/og-cover.jpg` 并 `npm run check` 同步到 `dist/`
14. **V5 新增自动化项**（单独命名为 `e2e/run-v5.mjs`，结果另存 `v5-results.json`；不要往 `run-v4` 里堆断言）：
   - fixture：`evaluateOnNewDocument` 注入 `ornament-v2`（雪花外框 + 祝福）、2 条 `giftstar-v1`（Fire 带 `giftLog`、Damond 无日期）、`journal`（visitDays 5 天、litTree 4、story 3 章、worksViewed 6、hangs 2、cards 3、events 若干），移除 onboarding，`?report=me` 进入
   - `page.route` 拦截 `/api/user-summary` 统一回固定 fixture（daysVisited 281、postsReadCount 37766、topCategories 福利活动 46/646、mostRepliedUsers Fire 82、solvedCount 10）——既稳定又避免打真实接口；另建页面分别回 `{restricted:true,summary:null}` 与 503 测试降级
   - 参考断言顺序：五幕标题 `.journey-kicker`「第 1 / 5 幕」→ 逐张点 `.trace-card` 并数 `.trace-card.lit` → 点「下一幕」→ `.frame-chip` 选铃铛（读 storage 与头像徽章）→ 改祝福点保存 → 下一幕改 Fire 祝福、点「定为年度最想感谢的人」、开「再送一颗星愿」关闭后断言仍在第 3/5 幕与 Fire 卡 → 下一幕断言 `.ev-card` 文本含 281 / 37,766，选 `public:days` → 下一幕切关键词 chip、再填自定义「雪夜赶路人」点「用这句」、填 2027 寄语保存、切暖金并断言预览含关键词/代表数字/寄语 → 拦截下载并校验 PNG 宽高（IHDR 字节 16–23）与体积 → 断言 `journal.yearReports===2`、storage 主题与关键词、`navigator.clipboard.readText()` 内容
   - 只读路径：新页面查 `Fire`（不注入 ornament）→ `.year-readonly-badge`、没有 `.year-export-btn`/`.year-share` → 点「为 TA 点一颗星」等 `.mood-grid`、断言提示已有星愿 → 关闭弹窗 → 仍在「Fire 的 2026 社区足迹」且无报错 → 点「回到我的年报」回五幕空态
   - 清理/回归：每次清 `downloads-v5/` 避免旧文件干扰；旧脚本 `run-v4` 中 `year` 步骤已改为点击五幕节点并查 `.act-gift-card` 3 条、第三幕 lead、第五幕 `.theme-chip` 与长图按钮文案；`run-v3` 传 `?user=` 或先切社区 Tab 后再读社区年报
   - 截图：`v5-01`–`v5-13` 覆盖五幕、空态、只读与手机端；`v5-long-poster.png` / `v5-summary-poster.png` 直接复制下载文件，并用 PIL 裁底部 360px 检查页脚在框内
15. **V6 新增自动化项**（单独命名为 `e2e/run-v6.mjs`，结果写 `v6-results.json`，截图与 V6 下载分别放独立目录；不要往 `run-v5` 里堆断言）：
   - fixture：用 `evaluateOnNewDocument` 注入 ornament（可含/不含）、星愿（含 Fire 等）、旧版 journal（缺 V6 字段以测迁移），移除 onboarding，进 `?report=me`；拦截 `/api/user` 与 `/api/user-summary` 回固定 fixture（含 `topCategories`、`mostRepliedUsers` 等）；测试自己的 `URL` 常量名用 `BASE`，避免遮蔽全局 `URL`。
   - 默认迁移与封面：进 `.year-report` 后断言旧日志被补齐（`sealVariant=''`、`visitedActs=[]` 等）、`.album-cover` / `.album-tape` 存在、初始无 `.year-seal-cover`。
   - 第一幕彩蛋：点满 `.trace-card` 后断言 `.trace-easter` 出现且文案含「隐藏彩蛋」；切到第二幕断言 `visitedActs` 含 1。
   - 第三幕感谢：标记感谢人后断言 `.thanks-actions` 可见 4 个按钮；点「生成感谢卡 4:5」下载 PNG 读 IHDR 确认 1080×1350；点「邀 TA 也生成年报」读剪贴板含 `?report=me` 与昵称；点「查看 TA 的公开足迹」→ 只读页 → 返回我的年报后仍保留感谢人（`journal.thankedUsername` 不变）。
   - 第五幕年度之最：断言 `.category-chip` 可选并写 `selectedCategory`；`.color-chip` 有 4 个、推荐项（炉火金）含 `em`「数据推荐」，点松针绿后 active 为松针绿且 `yearColor='pine'`；`.annual-picks` 5 项文案完整；保存关键词与 2027 寄语，断言 `.preview-stat` 在未选代表数字时显示「（默认）」；生成微卡/关键词卡验证尺寸与 `microCards` 计数，生成长图/摘要后确认 `yearReports=2`、`microCards=6`。
   - 印章：在七类痕迹全亮路径下，断言 `.seal-ready` 文案提示隐藏款 → 点 `.seal-stamp-btn` → `.seal-badge.seal-all-lit`、`sealVariant='all-lit'`、封面 `.year-seal-cover` 出现；另开页面走标准款 → 盖章为 `standard` → 回第一幕全亮 → 回第五幕点 `.seal-upgrade-btn` → 升级 `all-lit`；档案 `.archive-badges` / `.archive-seal-row` / `.archive-seal-tag` 均出现。
   - 导出长图/摘要：带印章与年度板块/颜色，读取 PNG IHDR 尺寸 1080×1920 / 1080×1440、体积 >300KB；导出图复制到截图目录放大目检。
   - 放映模式：点 `.year-cinema-open` 断言 `.year-cinema` 为 body 子节点且 `.cinema-slide-head span` 为当前幕（如 `05 / 06`）；点 `.cinema-play` 暂停等 1.5s 幕次不变；调速点 `.cinema-speed-chip`「快 2.5s」并继续，等 ~6.5s 自动到 `06 / 06` 且主按钮「放映结束」；键盘 `ArrowLeft` / 数字键 / Space 验证；按 Escape 断言 `.year-cinema` 消失且 `.report` 仍在。
   - 双人对照：空输入 / 输入自己 / 输入 Ghost（route 回 200 `{}`，不制造 404 console error）分别断言中文 `.form-error`；输入 Fire 断言 `.compare-board` 8 个 `.compare-row` 与 16 个 `.compare-bar i`，点 `.compare-card-btn` 下载 4:5 对照卡；另开页面让 `/api/user-summary` 回 `{restricted:true,summary:null}` 断言缺失项显示「—」且不崩。
   - 移动端 390×844：断言第五幕 `.annual-picks` / `.year-live-preview.has-seal` 无横向溢出且印章不压字、放映 `.cinema-stage` 不溢出、对照 `.compare-board` 不溢出。
   - 视觉检查清单：下载的 `v6-keyword-1x1.png` 用 7 字自定义词确认无省略号；`v6-compare-card.png` 三栏数值/标签不重叠；`v6-long-seal.png` 底部板块/颜色/页脚/印章与 `v6-summary-seal.png` 页脚都在框内；移动端 `v6-10-mobile-act5.png` 印章避开文字。所有 V6 图归档为 `screenshots/56`–`75`（共 20 张）。

> 本次（V2）实测最终结果：`{"starCardOpened":true,"storyChapter1":"一切，从一颗种子开始","storyChapter3":"622,922 次点赞，把整棵树点亮","storyChapter5":"树顶那颗星，留给 2026 的我们","storyClosed":true,"meCardOpened":true,"mePersona":"「开荒的松枝」","shareCard":"TRAE社区圣诞树-TRAE-小阳.png 1398730 bytes","toastAfterCopy":"邀请文案已复制，去社区帖评论区分享吧","giftMood":"为你加油","giftCardOpened":true,"giftCard":"TRAE社区圣诞星愿卡-TRAE-小阳.png 1495793 bytes","reportTiles":["164,815","98,686","830,580","622,922","20,894"],"worksEmptyShown":true,"worksCount":3,"topicCardOpened":true,"avatarHoverFound":{"x":712,"y":338,"tip":"大模型善后工程师-K叔 · 社区核心伙伴"},"avatarCardOpened":true,"avatarGiftModalTitle":"大模型善后工程师-K叔","avatarGiftToast":"已为「大模型善后工程师-K叔」挂上一颗星","restoredDockLabel":"点亮全树|听故事|我的挂饰","restoredGiftRemoveBtn":"取下现在挂着的那颗星（致 TRAE-小阳）","errors":[]}`
>
> 本次（V3）实测最终结果（`e2e/run-v3.mjs`）：`reportTabs=["社区年报","我的年报"]`、`reportHero=["2026 年进度 第 355 / 365 天 …","圣诞倒计时 4 天 …"]`、`reportTiles=["164,863","98,708","830,690","623,133","20,934"]`、`reportRatios=["每帖 8.4 篇回复","每帖 6.3 次点赞","人均 3.8 次点赞"]`、`reportPulseAvg="7 日日均+426 伙伴+1,217 帖子+5,334 赞"`、`reportInsight=["约 34 秒","约 45 秒"]`、`reportWallCount=12`、`yearTitle="TRAE-小阳 的 2026 社区年报"`、`yearStats=["324 天","212 小时（日均 39 分钟）","13 枚（信任 Lv.4）","10,262 分（主页 10,238 次）"]`、`yearJourney="社区已走过 328 天，你陪它走了 324 天。"`、`yearBarMeta="占社区历史的 98.8%｜今天是树的第 328 天"`、`yearToast="年度报告已生成，正在下载 PNG"`、`yearReport="TRAE社区年度报告-TRAE-小阳.png 1655495 bytes"`、`wallGiftActiveTab="为 TA 点一颗星"`、`wallGiftPrefill="谢谢你今年在社区里的每一次回复和分享，圣诞快乐。"`、`yearLookupError="没有在 TRAE 社区找到「definitely-not-a-user-zzz」…"`、`yearLookupTitle="TRAE-小阳 的 2026 社区年报"`、`yearResetToForm=true`、`worksPanelShown=true`、`worksCount=7`、`mobileReportTabs=["社区年报","我的年报"]`、`mobileYearTitle="TRAE-小阳 的 2026 社区年报"`、`errors=[]`
>
> 本次（V3.1）实测最终结果（`e2e/check-delivery.mjs` + `e2e/run-audit.mjs`）：`index-C6HiKkgS.js` 137.71 KB（br 36.9 KB）、`react-CrowJ5J7.js` 221.70 KB（br 63.9 KB）、`three-DLET5p1I.js` 511.42 KB（br 115.2 KB）、`index-DzURVWhX.css` 49.18 KB（br 9.9 KB）；首屏原始 898.4 KB → gzip 243.2 KB → Brotli 226.7 KB；`/..%2fdist-evil/x` 403、`/assets/not-exist.js` 404、`/%E0%A4%A` 400、`POST /` 405、`/some/route` 200；`metaUpdated=true`、`hasThreeChunk=true`、`hasReactChunk=true`、`shareCard="TRAE社区圣诞树-TRAE-小阳.png 1377961 bytes 1080×1440"`、`storyCh1` 含「每 10 位」、`storyCh2` 含「每 100 次」、`storyCh5=["23,025 颗树上光点","4 天后圣诞此刻"]`、`cardClosedByEsc=true`、`storyClosedByEsc=true`、`reportClosedByEsc=true`、`errors=[]`
>
> 本次（V4）实测最终结果（`e2e/run-v4.mjs` + `run-v2/run-v3/run-audit/check-delivery`）：`checksPassed=92 / checksTotal=92`、`failures=[]`、`errors=[]`。关键结果：`onboardStep1` 含「01 · 这棵树是什么」与实时换算 `16,504 片针叶 = 165,037 位伙伴`、`99 颗装饰球 = 98,873 个主题帖`、`6,242 盏暖灯 = 624,152 次点赞`、`30 颗金色作品挂球`；`frameSelected` 含「雪花」、`ornamentStored.frame='snow'`、`.avatar-frame-badge.frame-snow`；星愿架 `3/6`、3 条 id 唯一、同人更新提示出现且数量不变；`archive` 含雪花外框 + 3 条星愿；`year-gift-item=3`、2 个 theme chip、`.year-share a` 指向 `forum.trae.cn` 活动帖、暖金/极光蓝 PNG 均 >10 万字节且字节不同、晒年报文案复制成功；故事 6.5s 后 `01 / 06 → 02 / 06`、暂停不动、空格恢复、末章「自动重播」回序章；`works` 30 条、搜索/清空/无结果/最热/最新/当前高亮通过；新投稿提醒 toast + `.works-item.fresh` + `NEW`；加载三步观测到 3 个 `active` 阶段且 `.loading-mask` 最终卸载；深链 8 类全直达、关闭清自身参数保留 utm；移动端 Dock / 触控热区 / 作品树 / 故事顶栏 / 年报 / 档案空态测量全部通过；`run-v2`、`run-v3`、`run-audit` 均退出码 0 且 `errors=[]`，`check-delivery.mjs` 输出 `ALL DELIVERY CHECKS PASSED`
>
> 本次（V5）实测最终结果（`e2e/run-v5.mjs` + 全量回归）：`passed=39, total=39, errors=[]`。关键结果：`?report=me` 进入五幕（`第 1 / 5 幕`），第一幕 7 类痕迹全部可点亮；第二幕换铃铛外框后 storage `frame='bell'`、头像徽章 `.frame-bell` 出现、日志 `ornamentEdits=3`，祝福保存 toast“挂球祝福已更新”；第三幕改 Fire 星愿祝福成功且 `giftLog` 未被改写、标记年度感谢后卡片 `.thanked`、开/关送星弹窗后仍停留 `第 3 / 5 幕`、旧星愿显示「更早之前」；第四幕 `.ev-card` 含 `281` / `37,766` / `福利活动` / `Fire 82` / `被采纳 10`，选定 `public:days` 后出现已选定提示；第五幕自定义关键词「雪夜赶路人」、2027 寄语「明年也要把喜欢的事，认真做完。」、暖金预览同时含关键词/代表数字/寄语；摘要海报 1080×1440 与年度长图 1080×1920 均 >300KB、`yearReports=2`、日志含 `year-report` 事件；晒年报文案含关键词/代表数字/寄语/`#圣诞VibeCoding`/`?report=me`；只读 `Fire 的 2026 社区足迹` 无导出/分享、点星自动预填并提示已有星愿、关闭弹窗后回到同一只读页；无挂饰空态主 CTA 与输入自己昵称只读；summary `restricted` 与 503 两种降级均出现说明且第四幕仍可选本机痕迹；390×844 五幕逐幕无横向溢出、coarse pointer + `navigator.share` 捕获到 `TRAE社区年度摘要-TRAE-小阳.png` 与 `#圣诞VibeCoding` 文案；回归：`run-v4` 92/92、`run-v3` exit 0、`run-v2` exit 0、`run-audit` exit 0、`audit-report-race` 通过、`check-delivery` `ALL DELIVERY CHECKS PASSED`；`npm run check` 通过（`index-DwWMuphT.js` 238.14 KB / gzip 74.19 KB，`index-DWivEgsV.css` 79.40 KB / gzip 15.49 KB）

> 本次（V6）实测最终结果（`e2e/run-v6.mjs` + 全量回归）：`total=37, passed=37, failed=0, errors=[]`。关键结果：旧日志迁移默认值与 `.album-cover` 通过；第一幕 `.trace-easter` 彩蛋出现、`visitedActs` 记录第 2 幕；第三幕 `.thanks-actions` 生成感谢卡 4:5 并复制含 `?report=me` 的邀请文案，查看公开足迹后返回仍保留感谢对象；第五幕年度板块与年度颜色（炉火金「数据推荐」、松针绿 active）持久化、`.annual-picks` 五项、未选代表数字预览显示「（默认）」；第 1/5 幕微卡 1080×1350、关键词卡 1:1 1080×1080 与 4:5 1080×1350、感谢卡 4:5、对照卡 4:5 全部通过；隐藏款 `.seal-badge.seal-all-lit` 盖章、标准款后升级隐藏款、封面与档案徽章同步；带隐藏款印章长图 1080×1920 与摘要 1080×1440、页脚/板块/颜色/印章目检通过；放映模式打开定位当前幕、暂停保持、快 2.5s 自动到终章、进度点/键盘、Esc 只关放映；双人对照 intro/空值自己查无/8 行 16 bar/对照卡/restricted 降级；390×844 第五幕、放映、双人对照无溢出。回归：`run-v5` 39/39、`run-v4` 92/92、`run-v3` exit 0（`errors: []`）、`run-v2` 无 FAIL（2 条 mock 500 预期日志）、`run-audit` 各 true / `errors: []`、`audit-report-race` early/late 均恢复「我的年报」、`check-delivery` `ALL DELIVERY CHECKS PASSED`（入口 JS br 传输 74.6 KB、CSS br 18.5 KB；live summary `daysVisited=281` / `postsReadCount=37767`）
>
> 本次（V6）构建产物：`index-BAtmexJe.js` 278.02 KB（gzip 84.89 / br 67.48 KB）、`react-iatO0Ots.js` 216.52 KB（gzip 67.21 / br 58.06 KB）、`three-DLET5p1I.js` 499.43 KB（gzip 124.32 / br 102.35 KB）、`index-rWyXEB11.css` 100.85 KB（gzip 18.96 / br 16.29 KB）；`screenshots/` 75 张（V6 新增 56–75）

**6.4 无头截图备用命令**（不开 Puppeteer 时）

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu-sandbox --enable-unsafe-swiftshader --hide-scrollbars --window-size=1440,900 --virtual-time-budget=15000 --user-data-dir="$env:TEMP\edge-xmas" --screenshot="screenshots\desktop.png" "http://localhost:5178/"
```

---

### 阶段 7｜部署拿到「体验地址」

| 方案 | 步骤 | 优点 | 注意 |
| --- | --- | --- | --- |
| A. Node 主机（推荐，全功能；你的阿里云服务器即可） | 上传项目目录 → `npm ci && npm run snapshot && npm run build` → `PORT=8080 node server.mjs`（或 pm2 start server.mjs --name xmas-tree）→ 安全组放行 8080，或 Nginx 把 80/443 反代到 127.0.0.1:8080；若要 https，配置证书 | 实时数据、刷新、昵称查询、作品树自动挂球全部可用 | Node ≥ 22；server.mjs 监听 0.0.0.0 并读 PORT 环境变量；别把私钥等写进仓库 |
| B. 纯静态托管（OSS/COS/CDN/Vercel Pages/Cloudflare Pages 等） | 本地 `npm run snapshot && npm run build`，上传 `dist/` 全部文件 | 零后端、最快 | 没有 `/api` 时页面自动回退打包进 bundle 的离线快照（顶栏显示「离线快照」）；实时刷新/昵称查询/作品树实时抓取不可用 → 「我的挂饰」和「作品树」无法体验，**不推荐作为主体验地址** |
| C. TRAE 内置一键部署（若账号可用） | 按平台指引把启动命令设为 `npm start`、端口读 `PORT` | 最省事 | 部署后务必用无痕窗口打开公开链接实测一次 |

**部署后必查**：无痕窗口打开体验地址 → 树出现、顶栏为「实时数据」→ 挂一个测试昵称成功 → 把公开链接填进社区帖「体验方式」。

---

## 4. 数据接口速查（本次实测）

| 项目 | 结论 |
| --- | --- |
| 接口基地址 | `https://forum.trae.cn`（Discourse，2026.8.0-latest） |
| CORS | 响应头**没有** `Access-Control-Allow-Origin` → 浏览器不能直连，必须同源 `/api` 代理 |
| 可用匿名 GET | `/about.json`、`/categories.json`、`/tag/{slug}/{id}.json`、`/u/{username}.json`、`/u/{username}/summary.json`（V5 新增）、`/t/{id}.json`、`/latest.json`、`/search.json?q=` 均 200 |
| 标签路径 | `#圣诞VibeCoding` → `/tag/138-tag/138.json`（`/tag/138-tag.json` 是 404）；`/tag/101-tag/101.json`（教师节）有 30 帖可用于提前测试列表解析 |
| 头像 | `avatar_template` 如 `/user_avatar/forum.trae.cn/trae-小阳/{size}/5101_2.png`，请求后 302 到 `trae-forum-cdn.trae.com.cn` 的 jpeg；老师/字母头像在 `/letter_avatar_proxy/...` |
| `about.json` 字段 | `about.stats`（30+ 统计）与 `users[]` 活跃用户（id/username/name/title/avatar_template/last_seen_at）；另含 `tracked_users`、`moderator_ids` 等可忽略 |
| `u/{name}.json` 实际可用字段 | username、name、title、avatar_template、trust_level、badge_count、time_read（秒）、created_at、last_seen_at、gamification_score、profile_view_count；**没有** post_count / likes_given / likes_received / days_visited |
| `u/{name}/summary.json`（V5） | `user_summary.can_see_summary_stats`（false=对方隐藏统计）；`user_summary.days_visited`、`posts_read_count`、`topics_entered`、`likes_given`、`likes_received`、`topic_count`、`post_count`、`solved_count`；`user_summary.top_categories[]`（name/topic_count/post_count）；`user_summary.most_liked_users` / `most_replied_users` / `most_liked_by_users`（username/like_count 等，需过滤非字符串与 cap 3 人）；`user_summary.recent_time_read` 等其余字段不白名单透传。本项目实测 `TRAE-小阳`：281 天 / 37,766 帖 / 10,245 主题 / 点赞 263 / 被赞 6,809 / 主题 186 / 帖子 1,597 / 被采纳 10 / 常逛「福利活动」「互动交流」/ 最常回复 Fire 82 / 最常点赞 Damond 52 |
| `t/{id}.json` 发帖人 | `post_stream.posts[0]` 的 username/name/avatar_template；列表接口里只有 `last_poster_username`、`posters[].user_id` |
| 标签 topic 字段 | id/title/slug/posts_count/reply_count/created_at/excerpt/views/like_count/last_poster_username/category_id/tags/posters（无发帖人头像）；`topic_list.tags[0]` 含 name/topic_count |
| 活动相关常量 | 活动帖 `https://forum.trae.cn/t/topic/615886`；「案例与作品」板块 `https://forum.trae.cn/c/10-category/10`；标签 id=138、slug=138-tag |

**2026-12-21 下午（V3 回归）实测数值**：users 164,863 ｜ posts 830,690 ｜ topics 98,708 ｜ likes 623,133 ｜ active30 20,934 ｜ 圣诞VibeCoding 7 帖（活动已开始收稿；建站 2026-01-27，第 328 天）。

---

## 5. 数据 → 视觉映射口径（唯一来源：`computeScale`）

| 社区数据 | 视觉元素 | 公式（clamp 到上限） | 实测（12-21） | 图例比例 |
| --- | --- | --- | --- | --- |
| `users_count` | 针叶粒子（Points + 闪烁 shader） | `round(n/10)`，2000–26000 | 16,486 | ≈1:10 |
| `likes_count` | 灯串光点（螺旋线 + 加色混合） | `round(n/100)`，1000–14000 | 6,231 | ≈1:100 |
| `topics_count` | 装饰球（InstancedMesh，6 色） | `round(n/1000)`，30–160 | 99 | ≈1:997 |
| `posts_count` | 雪花（循环下落 shader） | `round(n/250)`，800–9000 | 3,323 | ≈1:250 |
| `active_users_30_days` | 天空亮星（闪烁加色） | `round(n/100)`，40–400 | 209 | ≈1:100 |
| `users[0..11]` | 12 个头像挂球 + 年报活跃伙伴墙 | 固定 12 | 12 | — |
| `#圣诞VibeCoding` 投稿 | 金色作品挂球 | 每帖 1 颗，最多 30 | 7（已开始收稿） | — |
| 查询到的社区昵称 | 我的头像挂饰 | 1 颗（本机记忆） | 已测 | — |

> 比例 = `1 : round(真实数 / 粒子数)`，由 `computeScale` 自动算；图例与 3D 共用同一函数，复刻时别让两边各写一份。

---

> **历史归档说明（2026-12-22 标注）**：第 6–12 节为活动期间形成的投稿包、排期、提报表单与发帖复核清单，其中日期、统计数字、截图数量和活动规则均保留当时口径，仅作历史留档；项目当前状态与复刻步骤请以正文阶段 0–5.18 及 README 为准。

## 6. 活动一投稿包（社区帖）

- **板块**：案例与作品（`/c/10-category/10`）
- **标题**：`【圣诞VibeCoding】TRAE 社区圣诞树：16 万社区伙伴一起点亮的树`（数字按发帖当天改）
- **标签**：`圣诞VibeCoding`
- **尽早发帖**：有效参与奖按「符合要求的作品帖发布时间」取前 200 名，今天（12.21）是第一天，越早越稳。

### 正文模板（直接改数字即可）

```markdown
# 【圣诞VibeCoding】TRAE 社区圣诞树：16 万社区伙伴一起点亮的树

## 一、作品介绍

**作品名称**：TRAE 社区圣诞树

**创作想法**：圣诞树不一定要用装饰品来挂。TRAE 社区里每天都有成千上万的伙伴在发帖、回复、点赞——我想把社区这一年的热闹，真的「种」成一棵圣诞树。

**它能做什么**：
- 这棵 3D 粒子圣诞树由 TRAE 社区（forum.trae.cn）的真实公开数据长成：
  - 164,863 位社区伙伴 → 16,486 片针叶
  - 623,133 次点赞 → 6,231 盏暖光小灯
  - 98,708 个主题帖 → 99 颗彩色装饰球
  - 830,690 篇帖子与回复 → 3,323 片雪花
  - 20,934 位近 30 天活跃伙伴 → 209 颗闪耀的星
  - 12 位活跃伙伴的真实头像 → 挂在树上的头像球（也出现在社区年报的活跃伙伴墙）
  - 树顶星 → 点一下能看到社区总览和今日心跳
- 每篇带 **#圣诞VibeCoding** 标签的投稿，会自动变成树上一颗**金色作品挂球**，点开就是原帖
- 「挂上我的名字」：输入你的 TRAE 社区昵称，读取公开资料（头像、头衔、加入天数、阅读时长、徽章、积分），在树上挂一颗专属头像球 + 写一句圣诞祝福，还能生成 1080×1440 的专属分享卡 PNG；还会根据你的社区足迹给你一个**社区人格**（比如「开荒的松枝」「守夜的点灯人」）
- 「听这棵树讲故事」：把真实数据串成 6 章圣诞故事（种子 → 针叶 → 灯火 → 作品 → 树顶星 → 一起点亮），3D 镜头随章节飞行，配一段 Web Audio 合成的八音盒旋律，可以静音、跳章、退出
- 「为 TA 点一颗星」：在树上的头像球里点开任何一位社区伙伴，把一句谢谢或祝福挂成一颗带对方名字首字的圣诞星愿，生成一张带心情配色的 1080×1440 送星卡 PNG
- 「社区年报」：一键展开社区此刻的脉搏——2026 年进度条与圣诞倒计时、此刻社区 5 项统计与近 30 天活跃率、社区换算（每个主题帖平均 8.4 篇回复 / 6.3 次点赞、人均送出 3.8 次点赞）、今日新伙伴/新帖子/新点赞、过去 7 天与 7 日日均、建站以来的日均和「约每 34 秒一条新帖、每 45 秒一次点赞」的节奏洞察；还能在 12 位活跃伙伴头像墙点任意头像，直接为 TA 点一颗星
- 「我的年度报告（参与式年报 2.0）」：不是一页冷冰冰的数据，而是一份**五幕、你是共同作者**的年度报告——①**痕迹**：把你在这棵树留下的本机足迹（到访天数、点亮全树、故事章节、看过的作品、挂球与祝福、点亮过的星愿、生成的卡片）逐个点亮；②**挂球**：在年报里就地换 4 款挂饰外框、改祝福，3D 树和存储同步；③**星愿**：就地改星愿祝福（不改心意与送出时间）、选一位「年度最想感谢的人」、还能再送一颗星愿，关闭送星弹窗自动回到第三幕；④**足迹**：用社区公开足迹摘要（到访 281 天、读过 37,766 帖、常逛板块、最常回复与给你点赞的人、被采纳解答，来自同源 `/api/user-summary` 并带隐私降级）当作证据，由你选一个「年度代表数字」；⑤**定义**：挑或写一个**年度关键词**、写一句**给 2027 的话**、选极光蓝/暖金配色，实时预览后导出 **1080×1920 年度长图**或 **1080×1440 摘要海报**——两张都带真二维码，扫一扫就是「生成你的年报」；手机端优先调起系统原生分享，桌面下载 PNG；还能一键复制带关键词/代表数字/寄语的晒年报文案
- 「只读的 TA 的社区足迹」：查别人（或还没挂饰时输入任何昵称，包括自己）看到的是一页只读的公开足迹，明确标注「公开资料足迹 · 不能导出或改写」；可以「为 TA 点一颗星」（自动预填、记住原先在看谁，关闭弹窗回到同一个人），也可以「回到我的年报」或去挂自己的挂饰；完整数据统一注明「账号累计公开足迹，不是单年增量」
- 「点亮全树」：一键灯串爆发 + 铃铛音效；极光、漂浮光斑、树下礼盒与星愿星让整棵树像冬夜里的北欧森林

## 二、成果展示

（贴 4–8 张图：桌面端总览 / 故事导览 / 为 TA 点一颗星或星愿卡 / 社区年报 / 五幕参与式年报——痕迹点亮、就地改挂球、公开足迹证据、关键词与实时预览 / 摘要海报与带二维码的年度长图 / 只读 TA 的社区足迹 / 手机端；或 15–30 秒 GIF/录屏）

- 在线体验地址：<部署后的公开链接>

## 三、制作过程（用 TRAE 完成）

（贴 TRAE 制作截图或录屏，建议 5–8 张 + 1 段 30 秒录屏）

- 用 TRAE 完成了哪些内容：
  1. 需求拆解与技术方案（Vite + React 19 + TypeScript + Three.js）
  2. 后端只读代理：把 forum.trae.cn 的公开 JSON（about / tag / u / t / 头像）做成同源 `/api`，带缓存、重定向跟随、离线快照兜底
  3. 3D 场景：6 层裙边粒子冷杉（16,480+ 针叶）、螺旋灯串 shader、InstancedMesh 装饰球、真实头像金环球、树顶星与光晕、循环雪花、星空、极光光带着色器、漂浮光斑、树下礼盒与星愿星
  4. 交互：射线拾取 + 悬停放大 + 五类挂饰详情卡、作品树模式与金球挂饰、两套 Tab 弹窗（挂上我自己 / 为 TA 点一颗星）、localStorage 记忆
  5. 有温度的功能：6 章故事导览 + 八音盒 + 镜头机位；圣诞星愿与送星卡；社区年报抽屉（后升级为「社区年报 / 我的年报」双 Tab）；按社区足迹生成的社区人格；邀请文案复制
  6. 视觉：参考冬夜极光做了「极光 × 鎏金玻璃」设计系统（品牌徽章、serif 标题、颗粒质感、金边角花、全部 inline SVG 图标），并适配手机竖屏
  7. 分享卡与年度报告：Canvas 2D 合成 1080×1440 分享卡 / 送星卡（整树宽幅机位 + 头像 + 足迹 + 人格 + 祝福），以及 1080×1920「我的年度报告」长图（人格 + 四格年度数字 + 与社区同行进度条 + 圣诞愿望）
  8. 打磨与验证：TypeScript 检查、Puppeteer + Edge 无头端到端测试（含模拟投稿、头像球自动预填、活跃伙伴墙跳转送星、无挂饰查询年报、刷新后恢复）
  9. 上线质量优化：给生产服务器加 Brotli/gzip 与 hash 资源一年 immutable 缓存（首屏 898 KB → 227 KB）、拆出 three/react chunk、加静态路径边界与 API 参数校验、头像代理限制 CDN 域名与 3 MB 上限；前端去掉常驻 preserveDrawingBuffer、手机像素比上限 1.5、支持减弱动态效果与 Esc 关闭，故事倒计时与分享元信息全部动态化
10. 参与式年报 2.0（V5）：新增本机行为日志 `journal.ts`（到访/点亮/故事/作品/挂球/星愿/卡片/年报事件，全部只存 localStorage）；新增 `/api/user-summary` 白名单公开足迹摘要（12 字段、300 秒缓存、`restricted` 隐私语义、参数校验）；把个人年报重写成五幕可编辑流程（痕迹点亮 → 就地换外框/改祝福 → 改星愿/选年度最感谢的人/再送一颗 → 公开足迹证据选代表数字 → 关键词/2027 寄语/配色实时预览）；海报 2.0 用 `qrcode-generator` 画带 4 模块静区的真二维码，新增 3:4 摘要海报与移动端 `navigator.share` 原生分享；修复 `?report=me` 恢复竞态、明确累计口径、非本人只读页点星后关闭弹窗回到同一只读对象的回位逻辑
- 遇到的坑与解决：CORS（无 CORS 头→同源代理）、头像 302 跨域污染 Canvas（→同源代理转发）、标签接口路径 `/tag/{slug}/{id}.json`、活动刚开始标签 0 帖（→空态 + 75s 自动轮询 + 模拟投稿验证）、数字全部动态计算不写死；V2 踩了「面板入场动画的 fill-mode 覆盖 `opacity:0` 收不起面板」「极光着色器 `smoothstep` 参数顺序反了留出矩形边」「分享卡截到的是特写→截图时临时切 1080×900 标准机位」；V3 又遇到「接口没有发帖数/点赞分布等字段→只做可追溯的派生计算，口径集中在 `yearbook.ts`」「活动开始收稿后原来的作品树空态断言失效→E2E 改为断言列表面板与投稿数量」「故意查不存在昵称的 404 被记进 console.error→按 `/api/user` 过滤预期错误」；V3.1 上线审查还发现「静态路径前缀判断会被兄弟目录绕过→用 `p === DIST || p.startsWith(DIST + path.sep)`」「写死『平安夜前夕』过两天就错→用倒计时函数生成」「减弱动效不能只关 CSS，Three.js 的自动旋转要同步停」；V4 修了「字母头像 404 是最终域名 `forum.trae.cn` 不在白名单」「`?modal=self` 恢复晚于弹窗打开导致停在输入页」「移动端 Dock flex 换行挤成三行→三列 Grid」；V5 又发现「只读 TA 足迹点星回来会跳回自己的年报→把 reportLookup 提到 App 并用独立 resuming 状态恢复」「长图二维码和说明越出 1920 底部金框→重排页脚并裁底部 360px 目视复核」「`qrcode-generator` 无默认白边→按 `cell=size/(count+8)` 自留 4 模块静区」「旧回归选择器跟着五幕 UI 失效→先点对应 `.journey-step` 再查」，都在 TRAE 里让 AI 读报错/截图逐条修掉了

## 四、体验方式

- 作品体验地址：<公开链接>
- 想把自己挂上树：打开链接 → 点底部「挂上我的名字」→ 输入社区昵称 → 挂上 + 生成分享卡
- 想听故事：点底部「听故事」（或点树顶星 →「听这棵树讲故事」），← → 切章，Esc 退出
- 想给某个人点一颗星：点树上任意一个真实头像球 →「为 TA 点一颗星」→ 选心意写祝福 → 挂上 → 生成送星卡
- 想看社区这一年：点右上「年度报告」→ 切「社区年报」Tab（无挂饰时默认打开）
- 想看自己的年度报告：点右上「年度报告」（有挂饰时默认进「我的年报」）→ 按五幕一步步参与：点亮痕迹 → 改挂球与祝福 → 改星愿/选年度最感谢的人 → 看公开足迹证据选代表数字 → 写年度关键词与给 2027 的话 → 选暖金或极光蓝 → 生成 1080×1920 年度长图或 1080×1440 摘要海报（带二维码）
- 想成为树上的作品挂球：带 #圣诞VibeCoding 标签发帖后，刷新作品树即可看到

## 五、数据说明

所有数据来自 forum.trae.cn 公开页面统计，只读、低频访问并带缓存；头像与昵称来自公开资料；「我的挂饰」「圣诞星愿」、本机行为日志（`trae-xmas-journal-v1`）、年度关键词/代表数字/2027 寄语仅保存在浏览器本地（localStorage），不会上传、不会通知对方。年度报告里的个人参与痕迹来自本机日志，公开足迹摘要来自 `/api/user-summary` 白名单字段（含隐私限制降级），日均阅读、社区同行占比、社区换算与秒级节奏均由公开字段实时推导（口径在 `src/lib/yearbook.ts`），不编造接口没有的数据；所有个人数字明确标注为「账号累计公开足迹（不是单年增量）」。数字会随时间增长，页面按抓取时刻实时展示。
```

### TRAE 制作过程截图/录屏清单（边做边收）

1. 阶段 0：给 TRAE 发总需求 Prompt + TRAE 输出实施计划的对话截图
2. 阶段 1：TRAE 修改 `server/api.mjs` 的代码界面 + 终端里 `curl /api/overview` 返回数据的截图
3. 阶段 3：第一次在 TRAE 预览里跑出圣诞树的界面截图（哪怕还很丑——更有「制作过程」感）
4. 阶段 3/4：迭代调色对话截图（用户反馈「树太亮/球太大」→ TRAE 改参数 → 新截图）
5. 阶段 4：TRAE 写 `TreeScene.ts` 交互代码 + 浏览器点开详情卡的截图
6. 阶段 6：终端 `npx tsc --noEmit` / `npm run build` 通过截图 + 手机端预览截图
7. 阶段 5.5（V2，评审最想看「修改过程」，这段素材很值钱）：把「前端太简陋 + 功能要有价值有感情」的反馈发给 TRAE → TRAE 重写 `styles.css`（冬夜极光 UI）→ 预览前后对比截图；再发 5.5C Prompt → TRAE 新增 `story.ts` / `StoryOverlay.tsx` / `gifts.ts` / `persona.ts` / `CommunityReport.tsx` 的代码界面截图
8. 阶段 5.5 验证：故事导览画面 + 为 TA 点一颗星弹窗 + 送星卡下载 + 社区年报截图（这些是 V2 的「情感钩子」）
8.5 阶段 5.6（V3，评审最想看「继续改」的过程，这段也很值钱）：把「这个圣诞树有类似年度报告的功能吗 → 再丰富点」的反馈发给 TRAE → TRAE 新增 `yearbook.ts` / `PersonalReport.tsx` / 1080×1920 长图导出 → 截社区年报前后对比 + 我的年报 + 年度报告长图成品
8.6 阶段 5.7（V3.1，上线前打磨）：把「再审查一遍项目，还有什么可以优化的」发给 TRAE → 截 TRAE 改 `server.mjs`（压缩/缓存）、`TreeScene.ts`（像素比/reduced-motion）、`story.ts`（动态倒计时）的代码或终端对比 → 贴 `curl -I` 显示 `content-encoding: br`、`immutable` 的终端截图 → 可作为「发布前质量把关」补充素材
8.7 阶段 5.8（V4，逐项执行）：把「审查前端/功能/UI 逐个执行」发给 TRAE → 截引导/外框/星愿架/档案/故事自动播放/双主题长图的修改前后对比，最能体现「持续打磨」
8.8 阶段 5.9（V5，评审最爱看的闭环）：把「年度报告流程审查 + 对标 B 站/QQ 年报」和用户那句「你完全忽略了用户的参与部分，你是直接给数据的」一起发给 TRAE → 截 `journal.ts` / `api.mjs` 的 `/api/user-summary` / `PersonalReport.tsx` 五幕改造的代码界面；贴出五幕交互、长图二维码越框被目检发现并修复的前后对比、只读页点星返回修复的 E2E 日志
9. 录屏 1（30–60 秒）：从发送 Prompt → TRAE 生成文件 → 预览刷新出树
10. 录屏 2（20–30 秒）：V1 挂上我的名字 → 生成分享卡；V2 听故事（镜头飞过 + 字幕）→ 为 TA 点一颗星 → 生成送星卡；V3 社区年报双 Tab → 我的年度报告长图；V5 五幕参与式年报（点亮痕迹 → 改挂球 → 改星愿 → 选公开足迹证据 → 写关键词/2027 寄语 → 导出带二维码长图与摘要海报）
11. 录屏 3（10–15 秒，可选，剪进视频）：给 TRAE 发「前端太简陋、功能要有价值有感情」→ 界面从 V1 变成 V2 的对比；再发「年报再丰富点 / 不要直接给数据，让用户参与」→ 从静态年报变成 V5 五幕参与式年报的对比

> 截图时尽量保留 TRAE 的界面、对话与终端，别只放成品图——评审要看的是「你真的用 TRAE 做了」。V2 的「用户提反馈 → TRAE 修改 → 效果肉眼变好」以及 V3 的「继续提需求 → 年报从社区级做到个人级 + 长图」是最有说服力的制作过程。

---

## 7. 活动二抖音视频脚本（≥30 秒）

**硬性要求**：仅抖音、公开可见、30 秒以上、已先完成活动一社区帖；带 `#圣诞vibecoding` `#TRAE社区`；**开头直接展示成品**再演示玩法；视频里要有 TRAE 制作截图/录屏，并用字幕或旁白说明「提出的需求、TRAE 完成的内容、修改过程」；正文写明制作方法。

### 30–45 秒分镜脚本（V3 情感 + 年度报告版）

| 时间 | 画面 | 字幕 / 旁白 |
| --- | --- | --- |
| 0–3s | 树全屏自动旋转 → 按「点亮全树」灯串爆发 | 「这是一棵由 TRAE 社区 16 万人数据长出来的圣诞树。」 |
| 3–9s | 点「听故事」→ 镜头随章节飞行（种子章 → 灯火章 → 树顶星章），字幕逐章出现，右上八音盒图标 | 「它还会讲一个 6 章的故事：每片针叶是 10 位社区伙伴，每盏灯是 100 次点赞，每颗彩球是 1000 个主题帖。」 |
| 9–15s | 点树上某个真实头像球 → 卡片 →「为 TA 点一颗星」→ 弹窗已自动填好 TA 的昵称 → 选「谢谢有你」→ 挂上 → 树梢亮起一颗星 → 生成送星卡展示成品 | 「看到帮过你的人，点一下 Ta 的头像球，就能把一句谢谢挂成树上的一颗星，再生成一张送星卡发给 Ta。」 |
| 15–22s | 点「挂上我的名字」→ 输入昵称 → 预览出现社区人格「开荒的松枝」→ 挂上 → 金环头像球亮起 → 生成分享卡展示成品 | 「输入你的社区昵称，树上会有你的头像、一句判词和祝福，还能导出分享卡。」 |
| 22–30s | 点右上「社区年报」快速滑动（年进度 + 圣诞倒计时 → 社区换算 → 今日心跳 → 活跃伙伴墙）→ 点头像墙某个头像自动进入送星弹窗 → 回年报切「我的年报」→ 看到「324 天 / 212 小时 / 占社区历史 98.8%」→ 点生成年度报告，1080×1920 长图铺满屏幕扫过 | 「社区年报能看今年走到哪、每天多多少新帖；切到我的年报，还能把你陪社区走的 324 天、读过的 212 小时和圣诞愿望，做成一张年度报告长图。」 |
| 30–43s | 画中画/全屏：TRAE 界面（需求对话 → 代码 → 预览刷新），字幕依次：需求：把社区数据做成有温度的 3D 圣诞树 → TRAE 完成：代理、粒子树、挂饰、故事导览、点星与送星卡、社区年报 → 修改 1：用户说「前端太简陋、功能要有价值有感情」→ TRAE 重写极光玻璃 UI 并加了 4 个情感功能 → 修改 2：「年报再丰富点」→ 社区年报增强 + 我的年度报告 + 1080×1920 长图导出（附前后对比） | 「全程用 TRAE 做的。评论区留下你的社区昵称，我帮你挂到树上、点一颗星，再送你一张年度报告。」 |

> 剪辑提示：9–15s 的「为 TA 点一颗星」、15–22s 的「挂上我的名字」和 22–30s 的「我的年度报告长图」是三个「评论钩子」，尽量保留完整操作；3–9s 故事镜头的运镜 + 八音盒音乐很抓人，配乐别盖住铃铛/八音盒音效（录屏时把系统声录进去）；TRAE 制作过程那 13 秒必须让观众能看清是 TRAE 界面，并保留两次「提反馈 → AI 修改 → 变好看 / 变丰富」的对比。

### 抖音正文模板

```text
我用 TRAE 做了【TRAE 社区圣诞树】，它不是一张图，而是一棵由 16 万 TRAE 社区伙伴的真实数据长出来的 3D 圣诞树：16 万人是针叶，62 万次点赞是灯串，9.8 万个主题帖是装饰球。它还会讲 6 章圣诞故事，能给帮过你的人「点一颗星」并生成送星卡，输入你的社区昵称就能挂上专属挂饰、领一个社区人格，还能导出 1080×1440 分享卡；打开「社区年报」能看到今年走到第几天、每天新增多少帖子、活跃伙伴头像墙，切到「我的年报」还能把你陪社区走过的天数、读过的时长和圣诞愿望生成一张 1080×1920 年度报告长图。

制作方法：先提出【把 TRAE 社区公开数据做成 3D 粒子圣诞树，支持挂饰点击、作品自动挂球、我的挂饰和分享卡】的需求，再用 TRAE 完成【同源 API 代理、Three.js 粒子树与着色器、交互卡片、分享卡合成】；之后又提了两轮反馈：第二轮【前端太简陋、功能要有价值有感情】，让 TRAE 重写了「冬夜极光 · 鎏金玻璃」视觉系统，并加上【极光/光斑/礼盒、故事导览 + 八音盒、为 TA 点一颗星 + 送星卡、社区年报、社区人格】；第三轮【年报再丰富点】，让 TRAE 把社区年报做成【年度进度/圣诞倒计时、社区换算、7 日日均、秒级节奏洞察、活跃伙伴头像墙】，并新增【我的年度报告 + 1080×1920 长图 PNG 导出】；最后又做了一轮上线前质量优化，让 TRAE 给服务器加上【Brotli/gzip 压缩、hash 资源一年缓存、静态路径与接口参数校验、头像代理域名/大小白名单】，并把首屏从 898 KB 压到 227 KB、拆出 three/react 独立 chunk、补上【手机像素比上限 1.5、减弱动态效果、Esc 关闭、动态文案与分享封面】。

评论区留下你的社区昵称，我把你挂上去、再替你点一颗星 👇

#圣诞vibecoding #TRAE社区
```

### 提报表单（填写四项）

- 社区昵称：<你的 TRAE 社区昵称>
- 参加活动一的社区帖链接：<你的社区帖 URL>
- 抖音作品名称：<视频标题>
- 抖音作品链接：<抖音作品 URL>

> 评审口径提醒：提交表单后保持帖子与视频可正常查看；互动 TOP3 需**点赞 ≥ 20** 才参与排名，按「点赞＋评论＋收藏＋转发」总量取前 3，数据统计截至 **12 月 28 日 23:59**；基础投流 30 份（100 元 DOU+）综合创意/完成度/演示效果/教程清晰度评选；周边抽奖 50 份从有效提报中抽。写完帖/发完视频后，记得在评论区逐条回复「已挂上」并回贴截图，评论区互动本身就是排名数据。

---

## 8. 12.21–12.25 排期建议

| 日期 | 任务 | 关键动作 |
| --- | --- | --- |
| 12.21（周一，今天） | 在 TRAE 复刻阶段 0–5.8；开始录屏/截图 | 先跑通 V1（阶段 0–5），再依次发 5.5A/B/C 升到 V2、5.6 升到 V3、5.7 做上线质量优化、5.8 按 A→B→C→D→E→F→G→H 逐项做 V4 体验升级（每轮发完 Prompt 等它跑完 `npm run check` 并验收，录制「提需求 → TRAE 修改」对比）；**条件允许就今天发社区帖**（抢前 200 名） |
| 12.22（周二） | 阶段 6–7：验证、部署、公开链接复核 | 拿到体验地址 → 按 V4 验收清单跑一遍：三步引导、外框、多颗星愿、我的圣诞档案、作品树搜索排序与新投稿提醒、故事自动播放、两套主题长图、深链与移动端 → 发社区帖（最晚今天发）→ 剪抖音 30–45s 视频 |
| 12.23（周三） | 发抖音视频 + 填提报表单 | 视频开头 3 秒必须有成品钩子；正文带两个话题；回评论 |
| 12.24（周四） | 运营互动 | 回复所有评论「已挂上」；在社区帖更新作品树新增投稿截图；置顶评论留昵称引导 |
| 12.25（周五） | 活动截止日（24:00 截止） | 确认帖子/视频仍公开可见；补完所有表单与资料 |
| 12.28 23:59 | 互动数据统计截止 | 之前持续拉评论、转发、收藏 |
| 12.31 前 | 官方公布获奖/抽奖结果 | — |

> 时间很紧：**先发社区帖占位前 200（帖子可后续编辑补充），再慢慢做抖音视频**是最稳的顺序；但帖子必须已是「已完成作品」且带制作截图，别发空帖。

---

## 9. 活动规则 Checklist（提交前逐条打勾）

**活动一（社区晒作品）**
- [ ] 作品已完成、能实际运行或查看（不是只发想法/提示词）
- [ ] 帖子发在 TRAE 社区「案例与作品」板块
- [ ] 标题以 `【圣诞VibeCoding】` 开头 + 作品名称
- [ ] 添加了 `圣诞VibeCoding` 标签
- [ ] 正文含：作品介绍（名称/想法/能做什么）、成果展示（截图/GIF/视频）、制作过程（TRAE 截图或录屏 + 说明）、体验方式（如有公开地址）
- [ ] 有可公开访问的体验地址（有就一定要放）

**活动二（抖音）**
- [ ] 前提：已完成活动一的社区发帖
- [ ] 抖音视频 30 秒以上、公开可见、围绕同一作品
- [ ] 带 `#圣诞vibecoding` 和 `#TRAE社区` 两个话题
- [ ] 开头直接展示成品，再演示玩法/效果
- [ ] 视频里有 TRAE 制作截图或录屏，且用字幕/旁白讲清：提出的需求、TRAE 完成的内容、修改过程
- [ ] 视频正文写明制作方法
- [ ] 已填写「作品提报与抽奖表单」四项：社区昵称、活动一社区帖链接、抖音作品名称、抖音作品链接
- [ ] 提交后保持作品帖与视频可正常查看

**评奖/名额备忘**
- [ ] 有效参与奖：前 200 名有效创作者 500 TRAE 积分，按帖子发布时间，每账号限领一次
- [ ] 最佳创作者奖 8 名：卫衣 + 保温杯
- [ ] 抖音互动 TOP3：100 元京东卡，点赞 ≥ 20 才可参与排名，按赞+评+藏+转总量，截至 12.28 23:59
- [ ] 基础投流 30 份：每份 100 元 DOU+
- [ ] 周边抽奖 50 份：TRAE 宝手办 / TRAE 徽章 / TRAE 钥匙扣

---

## 10. 踩坑 FAQ（本次实跑真实遇到的问题）

1. **CORS**：forum.trae.cn JSON 无 `Access-Control-Allow-Origin`，浏览器直连 100% 被拦。→ 全部走同源 `/api`；前端再用 bundle 里的 snapshot 兜底。
2. **头像 302**：`/user_avatar/...` 会 302 到 `trae-forum-cdn.trae.com.cn`。代理 `fetch` 默认跟随；校验 `content-type` 以 `image/` 开头；`?p=` 参数要 `encodeURIComponent`。直接把 CDN 图片 URL 画进 Canvas 会触发 tainted canvas，`toBlob()` 直接抛错——所以必须代理。
3. **标签接口 404**：`/tag/138-tag.json` 不存在，正确格式 `/tag/138-tag/138.json`。想提前测「作品树有投稿」的解析，可临时用 `/tag/101-tag/101.json`（教师节 VibeCoding 有 30 帖）。
4. **活动标签 0 帖**：`topic_list.topics=[]`，不能因此崩或白屏；做空态卡 + CTA + 75 秒轮询；开发期用 Puppeteer 拦截 `/api/tagged` 返回 3 条模拟投稿来测金球渲染与详情卡。
5. **用户资料字段缺失**：`/u/{name}.json` 没有 post_count / likes_given / likes_received / days_visited；用 `badge_count`、`time_read`、`created_at` 算加入天数、`gamification_score`、`profile_view_count`、`title`、`trust_level`。`name` 可能为空回退 `username`。
6. **数字别写死**：164,801 是抓取瞬间的值；全部由 `stats` 计算，页面顶部「更新于」用 `fetchedAt`；活动帖里的数字发帖当天再更新。
7. **WebGL 截图**：`capture()` 里先 `renderer.render` 再立刻 `toDataURL`（同一 JS 任务内），不需要常驻 `preserveDrawingBuffer:true`（V3.1 已改成 `false` 并实测三类 PNG 正常导出）；只有改成跨帧异步取图时才需要临时打开。自定义 ShaderMaterial 要包含 `<tonemapping_fragment>` 与 `<colorspace_fragment>` 才和标准材质色调一致。
8. **树发白/星发灰**：针叶亮度压到 0.11–0.37 区间、灯串尺寸 0.085–0.17；树顶星材质 `toneMapped:false` + NormalBlending + 单独大光晕；装饰球半径 0.14、metalness 0.25、主光 1.15。
9. **React StrictMode 双挂载**：开发环境 effect 会跑两次，`new TreeScene` / `dispose` 必须成对且幂等；`setOverview` 写成可重复重建；生产构建无影响。
10. **移动端 FAB 被 Dock 挡住**：图例 FAB 放 `top:70px; left:10px`。
11. **E2E 新页面继承 localStorage**：Puppeteer 多个 Page 共享浏览器存储，测干净首屏/移动端前先 `evaluateOnNewDocument(() => localStorage.clear())`。
12. **favicon 404**：E2E `console.error` 会报一条 404，在 `index.html` 加内联 SVG data-URI favicon 即可清零。
13. **PowerShell 调 curl**：中文参数要 percent-encode（`TRAE-%E5%B0%8F%E9%98%B3`）；看 HTTP 状态用 `-o NUL -w "%{http_code}"`；Edge 无头加 `--enable-unsafe-swiftshader` 保证 WebGL 软件渲染。
14. **在 TRAE 里防漂移**：每轮只让它做 1–2 个模块；每轮结束让它自己跑 `npx tsc --noEmit` + `npm run build` 并贴结果；看到它想引入新依赖/写死数字/换框架，立刻用阶段 0 的硬约束纠正；映射口径只允许改 `computeScale` 一处。
15. **性能**：粒子数量必须 clamp；装饰球 InstancedMesh；`frustumCulled=false` 防视锥裁剪闪烁；DPR≤2；全屏 1440×900 在 RTX 5070 Ti 上流畅（无头 SwiftShader 也能在 15 秒内出图）。
16. **V2｜故事模式收不起图例/卡片**：`.legend` / `.works` / `.card` 的入场动画带 `animation-fill-mode: both`，其终态 `opacity: 1` 会盖掉 `.story-open .legend { opacity: 0 }`。→ 在 `.story-open` 状态下给这三者写 `animation: none`。
17. **V2｜极光着色器出现矩形边界**：`smoothstep(1.0, 0.42, y)` 属于 `edge0 ≥ edge1` 的未定义用法，不同 GPU 结果不同且会在平面边缘留下亮线。→ 统一写成 `smoothstep(edge0, edge1, x)`（edge0 < edge1）或 `1.0 - smoothstep(...)`。
18. **V2｜分享卡/送星卡里树被裁切**：`capture()` 截的是当前镜头（可能是挂饰特写或竖屏手机画面）。→ `capture()` 临时 `setPixelRatio(1)` + `setSize(1080, 900, false)` + 宽幅相机机位，并按 `1080/clientWidth` 临时改 4 个粒子材质的 `uPR`；`finally` 里还原全部状态并再 render 一次。注意 `setSize` 第三参必须传 `false`，否则会改 canvas 的 CSS 尺寸导致闪动。
19. **V2｜人物头像/星愿贴图释放**：`giftStarSprite` 的贴图是每次新建的 CanvasTexture，可以 dispose；但光晕 sprite 共享 `glowTex`，清理 `giftGroup` 时不要误 dispose 共享贴图（用统一的 `disposeObject(root, false)` 并单独释放自建 texture）。
20. **V2｜中文字体**：分享卡 Canvas 里不能用 CSS 变量，直接写字体栈常量（serif/display），不加载网络字体，避免下载慢或跨域字体失效；Canvas 合成用到的树画面来自同页 WebGL `capture()`（同任务 render + toDataURL；V3.1 起不再常驻 `preserveDrawingBuffer`），头像必须走同源 `/api/avatar` 否则会污染画布。
21. **V3｜年报别编字段**：`/u/{name}.json` 没有发帖数、收到的赞、时段活跃分布；个人年报只展示/推导接口真实存在的字段（加入天数、阅读小时、徽章、积分、信任等级、主页浏览、最近活跃），把口径集中在 `src/lib/yearbook.ts`，界面与长图共用，避免两处数字对不上。
22. **V3｜未挂饰也能看年报**：`PersonalReport` 初始 `profile = ornament?.profile ?? null`；没有挂饰时展示昵称查询表单（复用 `lookupUser`），不要强制用户先挂饰才能看年度报告；查到的若是别人，只展示公开资料版（没有祝福/星愿小注），并给「把我也挂上树」入口。
23. **V3｜`report-cta > div` 误伤按钮容器**：原 CSS 让 `.report-cta` 的直接子 div 都竖排，新加的 `.report-cta-actions` 也被竖排；想要横排就把选择器收窄到 `.report-cta > div:first-child`，或接受竖排全宽（移动端更好点）。
24. **V3｜活动标签已有真实投稿**：12-21 下午 `#圣诞VibeCoding` 从 0 帖涨到 7 帖，原先断言 `.works-empty` 的回归会失败；E2E 改为断言 `.works` 面板存在 + `.works-item` 数量，空态另用空响应拦截单独回归。
25. **V3｜故意测 404 的 console 噪音**：查询不存在昵称会触发 `/api/user` 404 并在 Chromium 打出 `Failed to load resource`；E2E 收集错误时按 `m.location().url` 含 `/api/user` 且文本含 404 过滤，其它 `console.error` 仍必须为零。
26. **V3.1｜先把传输量量出来**：原本单 JS 868 KB 无压缩、缓存仅 1 小时；Brotli + 拆包后首屏 898 KB → 227 KB，`/assets/*` 改 `immutable`。自写压缩缓存要同时看 `mtimeMs + size`，否则 `npm run build` 后仍返回旧压缩包；所有静态响应加 `Vary: Accept-Encoding` 防止 CDN 缓存错版本。
27. **V3.1｜头像代理别只校验路径**：`fetch` 跟随 302 后还要校验最终 `r.url` 为 HTTPS 且主机名匹配 `*.trae.com.cn`，并限制 `Content-Length` 与实读字节 ≤3MB，避免被当成任意 URL 代理或吃进超大响应。
28. **V3.1｜减弱动效与移动端像素比**：`prefers-reduced-motion` 只压在 CSS 上不够，Three.js 的 `autoRotate`（start / end / 镜头完成三处）与飘雪速度都要同步；手机 `pointer: coarse` 时 PR 上限 1.5，改完用 390×844 截图和 V3 E2E 回归确认构图没变。
29. **V3.1｜`preserveDrawingBuffer:false` 的验收方式**：不要只看「下载按钮弹了 toast」，要在 E2E 里读下载 PNG 的文件头和宽高（1080×1440 / 1080×1920）并确认体积 >1MB，才算真正验证了 WebGL 截屏没变空白。
30. **V4｜头像 404 出在域名而不是路径**：`letter_avatar_proxy` 已通过路径白名单，但直出域名是 `forum.trae.cn`，原 `AVATAR_HOST=/(^|\.)trae\.com\.cn$/i` 不匹配 → 一律 404；改为 `/(^|\.)trae(?:\.com)?\.cn$/i`。排查时先用 Node `fetch` 直接请求 `FORUM + p`，再看 `r.url` 的 hostname 与 `content-type`，别只盯路径正则。
31. **V4｜深链预填要等本地恢复**：`?modal=self` 时 `ornament` 来自 `localStorage` 且要异步查 `/api/user`，组件首次挂载 `initialProfile` 还是 null；用 `useRef` 记录是否已接管，等 profile 到位后只接管一次并切到 preview / 外框 / 默认祝福，别用会重复执行的普通 effect 把用户后续输入覆盖。
32. **V4｜E2E 新页面存储被清**：Puppeteer `newPage` 后 `evaluateOnNewDocument(() => localStorage.clear())` 会清掉同源存储，深链测试要在 init 脚本里显式写入 ornament / 3 条 gifts / history 并移除 onboarding flag；另外星愿数组只存 `{id,username,blessing,mood}`，不是完整 profile。
33. **V4｜移动端 Dock 与关闭按钮互相挤**：Dock 三列网格 + `minmax(0,1fr)` 才能等宽不溢出；`.card-kicker` / `.modal-head` 要给右侧留 38–44px 内边距，否则 40×40 的关闭按钮会压住标题文字；`.icon-btn` 桌面 34px、移动 38px，但面板内关闭统一 40×40。
34. **V4｜自动播放与进度条动画**：默认 `.story-progress i.active::after` 是静态满格，只有 `.story-progress.auto` 才播 `storyProgress 6s linear both`；暂停/切章/退出要同步清 interval 与 auto 状态，否则再点播放会立刻跳章。
35. **V4｜Onboarding 的隐藏与重播**：`.story-open` 下要同时隐藏 `.side-tools` 与 `.onboard` 并写 `animation: none`；三个 pane 用不同 `key` 才能让 `fadeUp` 每次切步重放。
36. **V5｜参与式年报不是“多给几块数据”**：用户批评的核心是「你是直接给数据的」。五幕里每一幕都必须有**用户的动作**（点亮/改外框/改祝福/选感谢的人/选证据/写关键词与寄语/选配色），且动作立刻改变预览或 3D 树；纯展示区放到第五幕底部 `#year-full-data`。如果时间有限，优先保五幕交互与导出闭环，再美化卡片。
37. **V5｜`/api/user-summary` 只读公开摘要、绝不透传原对象**：Discourse `summary.json` 字段很多，必须白名单映射 12 个字段与最多 3 人/3 板块；`can_see_summary_stats=false` 要返回 `restricted:true` 而不是报错；前端必须同时处理 restricted 与 503/超时，二者都不能阻塞五幕流程。
38. **V5｜本机日志要可恢复、可兼容**：`normalizeJournal` 读旧存储/损坏 JSON 时回填默认字段与数组校验；事件最多 40 条；`giftLog` 只记历史日期，支持手动删除单条星愿但保留日志；旧星愿无日期一律显示「更早之前」，绝对不要用 `Date.now()` 补造。
39. **V5｜导出成功才写历史与日志**：`shareOrDownloadBlob` 在用户取消原生分享时返回 `cancelled`，此时不 toast 成功、不写 `yearReports+1`；只有 `downloaded|shared` 才记录。二维码内容用当前 origin + `?report=me`，本地 `localhost` 导出时二维码也会指向 localhost，线上发帖演示前要在公开域名下重新导出。
40. **V5｜文档与截图交付一次**：V5 新增的 9 张截图（47–55）与替换的 6 张（24/25/26/27/29/40）要一次性对齐当前构建；README 与流程总结都要写 55 张，别再出现“46 张”的旧计数。
41. **V6｜借鉴别人的年度报告，先列「能做什么 / 不能做什么」**：能做的是分镜放映、微卡片、限定印章/隐藏款、用户自选「年度之最」、感谢卡、公开足迹双人对照、纪念册视觉；不能做的是编造逐月数据、同好百分比、排名、真人来信/语音、联合年报。把边界写进 Prompt 和海报文案（「公开足迹对照，不是联合年报」「累计口径」），比堆功能更重要。
42. **V6｜`URL` 被脚本常量遮蔽**：E2E 脚本里 `const URL = 'http://localhost:5178/'` 会让 `new URL(u)` 抛 `URL is not a constructor`，又被 catch 吞掉导致拦截失效。全项目脚本统一用 `BASE`，并在 route 回调里 `console.warn` 未预期错误，别静默吞。
43. **V6｜印章不是「进了第五幕就自动给」**：必须五幕都访问过才解锁（`visitedActs` 长度 5）；隐藏款判定 `allLit` 是本次报告交互态，刷新后 `litTraces` 重置，所以「标准款 + 刷新后全亮」可以升级，但不要持久化 `litTraces` 或写死 `all-lit`。发放时通过 `stampSeal()` 一次性写 `sealAt + sealVariant`，升级复用同一函数。
44. **V6｜微卡片不要写成「第 N 张年度报告」**：长图/摘要才是年度报告（`yearReports + 1`），每幕微卡、关键词卡、感谢卡、对照卡都只增 `microCards`；否则历史记录与 E2E 的 `yearReports=2` 断言会乱。文件名要保持可区分前缀：`TRAE社区年度微卡-…`、`TRAE社区年度关键词卡-…`、`TRAE社区年度感谢卡-…`、`TRAE社区年度双人对照卡-…`。
45. **V6｜Canvas 排版的三个真实事故**：① 关键词卡用字符数截断把 7 字关键词截成省略号 → 改为实际宽度逐档缩字号；② 对照卡左右值压住中间标签 → 改三栏边界（390/690）；③ 长图底部板块/颜色/印章/页脚互相挤压 → `extraMax` 动态宽度、印章中心 1440、页脚 `fy+36/+64/+94`，摘要页脚 1298/1332/1368。Canvas 没有自动回流，必须下载 PNG 放大目检。
46. **V6｜只读预览与默认值口径**：`selectedStat` 为空时 `.annual-picks`、长图、摘要、放映都使用 `effectiveStat = 加入社区 N 天`，所以 `.preview-stat` 也要显示这个默认值并标「（默认）」，不能一边显示数字一边提示「还没选」。
47. **V6｜双人对照的异常路径比正常路径更重要**：空输入、自己、查无此人、大小写同名、对方 restricted、接口 503 都要有中文提示且不崩；测试中查无此人用 200 `{}` 避免 404 资源日志；对照板 8 项里缺失值统一「—」并且 bar 宽度 0，不能用 0 冒充真实数据。
48. **V6｜`Esc` 与自动播放定时器**：放映键盘监听必须捕获阶段拦截并 `stopImmediatePropagation`，否则外层年报抽屉先关；自动推进的 `useEffect` 依赖要包含 `playing/safe/speed/last/onIndex`，到终章 `setPlaying(false)`，否则会出现「暂停了还在走」「继续后瞬间跳两幕」。
49. **V6｜文档、截图计数统一到 75 张**：V6 新增 20 张（56–75），旧 55 张保留；`README.md` 与流程总结都写 75 张，目录结构与 `screenshots/` 一一对应，导出类截图直接复制下载 PNG，不要截屏缩放。

---

## 11. 项目文件地图（复刻后对照）

```text
TraeXmasTree/
├── index.html                  # 标题/动态 description/OG·Twitter 元信息/内联 SVG favicon，挂载 /src/main.tsx
├── package.json                # dev / build / typecheck / check / preview / start / snapshot；依赖新增 qrcode-generator@^2.0.4（V5）
├── tsconfig.json
├── vite.config.ts              # react() + apiPlugin + three / react 独立 chunk 拆包
├── server.mjs                  # 生产服务器：dist 静态（Brotli/gzip、immutable 缓存、安全头、路径边界、SPA 回退）+ /api
├── server/
│   └── api.mjs                 # 缓存/并发合并、about/tagged/topic/user/user-summary/avatar/health、assertUsername、buildUserSummary 白名单、restricted 语义、快照兜底；AVATAR_HOST 允许 *.trae.com.cn 与 *.trae.cn
├── public/
│   └── og-cover.jpg            # 1200×630 分享封面（由 V4 新版 01 截图裁切）
├── scripts/
│   └── fetch-snapshot.mjs      # 生成 src/data/snapshot.json
├── src/
│   ├── main.tsx                # 依次引入 styles.css、styles-yearbook.css（V5）
│   ├── App.tsx                 # 挂饰/外框/多颗星愿(≤6)/档案/故事自动播放/年报主题与五幕/放映入口/微卡与感谢/对照导出（reportLookup、openReport、handleUpdateOrnament、handleUpdateGift、handleJournalPatch、handleYearReport(profile, blessing, theme, kind, extra)、handleCopyYearText、handleCopyInviteUser）/作品树搜索排序/深链 URL 同步/新投稿提醒/加载三步/Onboarding/动态 meta/Esc
│   ├── styles.css              # 「冬夜极光 · 鎏金玻璃」design tokens、V4 引导 / 加载三步 / 星愿架 / 外框 / 档案 / 年报主题 / 移动端三列 Dock / 响应式 / prefers-reduced-motion
│   ├── styles-yearbook.css     # V5 五幕年报 + V6 纪念册（album-cover、拍立得/票根/明信片、印章 seal-*、放映年册 cinema-*、年度之最 annual-picks / category-chip / color-chip、微卡片导出 micro-export、双人对照 year-compare/compare-*、档案徽章 archive-badges；含移动端与 reduced-motion）
│   ├── types.ts                # Overview/Tagged/UserProfile/PickData(含 gift)/OrnamentFrame/GiftMood/GiftStarState/ArchiveHistoryItem + YearJournal（V6 selectedCategory/yearColor/sealAt/sealVariant/visitedActs/microCards）/ YearColorId / YearJournalEvent/YearStatOption/UserSummary/YearReportThemeValue
│   ├── scene/TreeScene.ts      # 约 1670 行：Three 场景、着色器（含极光）、光斑、礼盒、多颗星愿星、外框徽章纹理、故事机位、拾取、1080×900 capture、移动端 PR≤1.5、reduced-motion
│   ├── components/
│   │   ├── TreeCanvas.tsx      # React ↔ TreeScene 桥（overview/tagged/mode/ornament/gifts/mode；role="img" + 说明）
│   │   ├── Legend.tsx          # 映射图例（inline SVG 图标 + 数值高亮），开关持久化
│   │   ├── WorksPanel.tsx      # 作品树面板：搜索 / 最新·最热排序 / NEW 高亮 / 无结果空态 / 列表
│   │   ├── OrnamentCard.tsx    # 5 类详情卡：头像球 / 树顶星 / 作品挂球 / 我的挂饰 / 圣诞星愿（第 N/M 颗）+ 外框徽章
│   │   ├── MyOrnamentModal.tsx # 双 Tab：挂上我自己（查询→人格→4 款外框→祝福）/ 为 TA 点一颗星（心意→祝福→星愿架 n/6）
│   │   ├── Onboarding.tsx      # 首次访问三步引导（V4）
│   │   ├── MyArchive.tsx       # 「我的圣诞档案」：挂饰 + 星愿架 + 最近生成记录（V4）+ V6 年报徽章区（SealBadge / 年度颜色 / 板块 / 关键词 / 微卡片计数）
│   │   ├── FrameGlyph.tsx      # 外框徽章与 FramedAvatar（V4）
│   │   ├── StoryOverlay.tsx    # 6 章故事导览（自动播放 6s / 暂停 / 空格 / 末章重播 / 进度条徽标 / onAutoStart 回调）
│   │   ├── CommunityReport.tsx # 年报抽屉：社区年报 / 我的年报双 Tab（键盘 ←/→/Home/End + aria-controls）；透传 initialLookupName/onLookupChange/onOpenGiftModal/onJournalPatch/onUpdateOrnament/onUpdateGift/onCopyInviteUser
│   │   ├── PersonalReport.tsx  # V5 五幕参与式 + V6 纪念册：album-cover、放映入口、年度板块/颜色、年度之最五项、seal-panel、感谢四动作、#year-compare 双人对照、微卡片/关键词卡导出、只读 TA 足迹、空态/恢复占位
│   │   ├── YearCinema.tsx      # V6 年报放映模式（body portal；6 屏；自动推进/暂停/三档速度/进度点/数字键 1–6/←→/Space/Esc capture；终章导出）
│   │   └── SealBadge.tsx       # V6 2026 年报印章（seal-standard / seal-all-lit）
│   ├── lib/
│   │   ├── api.ts              # fetchOverview/fetchTagged/fetchTopicDetail/lookupUser/fetchUserSummary（9s 超时，返回 summary/restricted/unavailable）+ 快照兜底
│   │   ├── format.ts           # computeScale + fmt/fmtTime/timeAgo/truncate/daysSince
│   │   ├── yearbook.ts         # buildYearClock / buildCommunityYear / buildPersonalYear（年报口径唯一来源）
│   │   ├── journal.ts          # V5 本机行为日志 + V6 YEAR_COLORS/yearColorDef/recommendYearColor/年度之最五字段/印章/visitedActs/microCards（normalizeJournal 兼容旧日志）
│   │   ├── frames.ts           # 4 款挂饰外框：halo/snow/bell/bow + drawFrameBadge（V4）
│   │   ├── gifts.ts            # GIFT_MOODS 4 种心意、moodDef、isGiftMood
│   │   ├── persona.ts          # profilePersona 7 种社区人格 + 判词
│   │   ├── story.ts            # buildStory 6 章（真实 stats + daysSince + 圣诞倒计时/比例口径动态生成）
│   │   ├── shareCard.ts        # 分享卡/送星卡 + 年度长图 1080×1920 + 摘要 1080×1440 + V6 微卡片体系（act 4:5 / keyword 1:1·4:5 / thanks 4:5 / compare 4:5，含印章、二维码 4 模块静区、动态字号）+ shareOrDownloadBlob + downloadBlob
│   │   └── audio.ts            # playChime() / playTwinkle() / startAmbientMusic() / stopAmbientMusic()
│   └── data/snapshot.json      # npm run snapshot 生成
├── screenshots/                # 75 张当前构建验证截图（01–55 V5/V4；56–75 V6 新增，见 §0）
├── README.md                   # V6 功能、目录、localStorage、接口、映射、验证（已同步）
└── .gitignore                  # node_modules / dist / package-lock.json（构建产物不入库）/ 日志
```

---

## 12. 最后：发帖 / 发视频前的 60 秒复核

1. 无痕窗口打开公开体验地址：先看到三步加载进度，再弹出三步引导（关闭后刷新不再弹，点「? 玩法」可重看）；树正常显示（极光/礼盒/星愿星/挂饰外框）、顶栏「实时数据」；挂昵称可选 4 款外框并出现社区人格、分享卡能下载（整棵树完整）
2. 五幕纪念册年报走一遍：点顶栏「年度报告」→ 第一幕逐个点亮痕迹（全部点亮触发隐藏彩蛋）→ 第二幕改一次外框/祝福 → 第三幕改一条星愿祝福并标记「年度最想感谢的人」，试一次四个感谢动作（生成感谢卡 / 再点一颗星 / 查看公开足迹 / 邀 TA 生成年报）→ 第四幕确认公开足迹证据（281 天 / 37,766 帖等）并选一个代表数字 → 第五幕选年度板块与年度颜色、写关键词与给 2027 的话、看 `.annual-picks` 五项与实时预览 → 分别生成 1080×1440 摘要海报与 1080×1920 年度长图、每幕 4:5 微卡、关键词卡 1:1/4:5，检查页脚/板块/颜色/印章在框内、二维码可扫且指向线上域名；用「放映模式」看 6 屏自动推进/暂停/调速/数字键回看/Esc 只退放映，终章导出；滚动到完整数据区做一次双人公开足迹对照并生成 4:5 对照卡；手机端测一次系统原生分享并复制一次晒年报文案
3. 只读与异常路径再点一次：无痕窗或无挂饰状态查 `Fire` → 只读「Fire 的 2026 社区足迹」→ 点「为 TA 点一颗星」→ 关闭弹窗确认回到同一个人的只读页；无挂饰时输入自己昵称仍只读并有挂饰 CTA；确认完整数据区标注「账号累计公开足迹（不是单年增量）」；双人对照里试空输入/自己/不存在昵称与隐私隐藏对方，确认都有中文提示且不崩
4. 听完/翻完 6 章故事（试一次自动播放与末章重播）、点头像球「为 TA 点一颗星」并下载送星卡，再多点 2–3 颗确认星愿架 `n/6` 与「更新这颗星愿」；打开「档案」确认挂饰、星愿、最近生成与「年报徽章」区（印章、年度颜色/板块/关键词、微卡片计数）都在；作品树里试搜索、最热排序；把 `?report=me` / `?archive=1` / `?story=1` 等深链复制到无痕窗口打开一次；确认桌面和手机（Dock 两行三列、关闭按钮好点、五幕/放映/双人对照无横向溢出）都正常
5. 社区帖：板块=案例与作品、标题以【圣诞VibeCoding】开头、标签已加、正文含作品介绍（含 V2–V6 功能：三步引导、外框、星愿架、我的圣诞档案、故事自动播放、搜索排序、双主题长图、五幕参与式年报、带二维码摘要海报与原生分享、只读公开足迹、V6 纪念册/放映模式/每幕微卡与关键词卡/2026 年报印章与隐藏款/年度之最五项/感谢卡与双人公开足迹对照）、成果展示（`56–75` 等 V6 新截图，至少 8 张，含放映、隐藏款、微卡、感谢卡、对照卡）、制作过程（含 TRAE 制作截图/录屏，最好有 V1→V6 的修改对比，尤其「用户说忽略参与 → 改成五幕」「对照主流年度报告逐项补齐 → 纪念册」这两段）、体验方式、体验地址
6. 抖音视频：≥30 秒（建议 30–45s）、公开、开头 3 秒是成品、含「三步引导 → 听故事/自动播放 → 为 TA 点一颗星（多颗星愿架）→ 挂上我的名字选外框 → 我的圣诞档案 → 社区年报 / 五幕纪念册年报（点亮七类痕迹触发彩蛋 → 改挂球 → 选感谢人并生成感谢卡 → 选公开足迹证据与年度之最五项 → 写关键词/2027 寄语 → 放映模式一屏一幕 → 盖隐藏款印章 → 导出带二维码长图与摘要/微卡 → 双人公开足迹对照）」演示 + TRAE 制作画面（含「提反馈 → TRAE 逐项修改」）、字幕讲清需求/TRAE 做了什么/改了什么、带两个话题、正文写明制作方法
7. 表单四项都填了、链接都能打开；手机端再看一眼社区帖与抖音链接，确保别人能正常访问
8. 上线质量自查：`curl -I` 访问线上地址确认带 `content-encoding: br` 或 gzip 与 `cache-control`；无痕窗口 / 手机各开一次，确认首屏 3 个 chunk 加载成功、字母头像不报 404、`/api/user-summary?name=TRAE-小阳` 正常返回、分享卡 / 送星卡 / 摘要海报 / 年度长图 / 微卡 / 关键词卡 / 感谢卡 / 对照卡都能正常生成或分享；有固定域名就把 `og:image` 换成绝对地址，并在公开域名下重新导出一次海报确认二维码指向线上

祝拿积分 + 周边 + 京东卡，圣诞快乐 🎄