# TRAE 社区圣诞树 · 2026 圣诞 VibeCoding

一棵由 **TRAE 社区真实数据** 长出来的 3D 粒子圣诞树：16 万社区伙伴是针叶，62 万次点赞是灯串，9.8 万个主题帖是圣诞挂饰，83 万篇帖子是雪花，2 万近 30 天活跃伙伴是天空的星；每篇带 `#圣诞VibeCoding` 标签的投稿会自动变成树上的一颗红 / 黄苹果，点开就是原帖。**V15.5 把启动页做成一张可交互的 TRAE 官方「圣诞限定 Vibe Coding」代码海报**：黑底细点阵、左上 TRAE 标识、右上「TRAE 官方社区」、左侧「圣诞限定」+ 巨号「Vibe Coding」+ 代码字符圣诞帽（`PosterCodeArt.tsx` 的 `CodeSantaHat`）+ `tree.js` 三行代码逐字敲出（03 行绿底高亮与进度线）；回车前右侧只显示 `$ tree.js --waiting` 占位，回车后 `CodeTree` 用 24 列 × 20 行等宽字符逐行「敲」出一棵精致冷杉（6 层树身、`^` 针叶、`+` 金灯串、`o` 红苹果、`*` 奶油星、`||||` 树干与树顶星），树右侧站一只举手欢呼的 TRAE宝（`public/trae-ba/host-cheer.png`，径向遮罩融入黑底）；日期与活动奖品已删除。按下回车后先让代码树绘制完成，再从树的位置打出亮光退场，问卷以光圈展开完成转场。同时把「社区共建」拆成两条看得见的路径——**社区发帖**（`#圣诞VibeCoding` 真实投稿自动挂成树上苹果，可点开原帖）与**页面点亮**（每次点亮全树触发 3 条弹幕从屏幕飘过并累计本机点亮束光）。**V14 把「打开页面」本身做成一次共建**：先是一屏代码风格终端逐行打出真实社区数据，输入你的社区名称并回车入列；随后 3D 圣诞树从一块空雪地开始，自下而上长出针叶、灯串、礼盒 / 苹果 / 圣诞帽与树顶星，顶部「社区共建中」横幅记录第 1 束光与已添共建足迹，成树后收入顶栏共建徽章。**V13 在门口放了一位讲解员「TRAE宝」**：第一次打开先被它请进一场 5 道题的**全屏「入馆问卷」**（每题可跳过，选完立刻得到一句判词），一层层揭晓你的「2026 观展身份」，并把关键词与 2027 寄语预填进「我的年报」——答完才解锁专属的 TRAE宝 判词卡与封面观展身份标签。之后这棵树还会给你**讲一个 6 章的圣诞故事**、让你**为想感谢的人点亮星愿（最多 6 颗）**，以及一份「你才是共同作者」的**五幕参与式年报**——先点亮本机痕迹、就地改挂球与星愿、用社区公开足迹作佐证，再亲手定义年度关键词、代表数字与 2027 寄语，最后导出带二维码的年度长图或摘要海报。**V6 把这份年报升级成一本可放映、可盖章、可拆页的纪念册**：全屏「放映模式」一屏一幕、可暂停调速回看；每幕都能拆出一张 4:5 微卡片，第五幕还能生成 1:1 / 4:5 年度关键词卡；走完五幕可盖「2026 年报印章」，七类痕迹全亮解锁限定隐藏款并收进档案；挂饰、星愿、年报徽章与生成记录都收进**「我的圣诞档案」**，并给每位来客准备了一份**三步新手引导**与**可分享的深链**。

![桌面端总览](screenshots/01-desktop-overview.png)

## 功能（V15.5 代码海报启动页 / 共建双路径与点亮弹幕 · V14 终端入场 / 从 0 共建生长 / 转场动效 · V13 入馆问卷 / TRAE宝 主持 / 观展身份 · V12 圣诞挂饰改版 · V11 GitHub 调研重构 3D 圣诞树 · V10 TRAE 官方风视觉系统 · V9 数值换算 / 时刻闪回 / 藏品预览 · V8 公开样本比对 · V7 沉浸纪念册 · V6 纪念册/放映/印章）

- **V15 启动页复刻官方 Vibe Coding 海报 + 社区共建双路径（2026-12-22，用户上传 TRAE 官方圣诞海报并明确「发帖 / 点亮」两种共建）**：
  - **启动页官方海报（V15.1 代码字符版）**：`BootTerminal.tsx` 重写为 `poster-boot` 构图，全部用 HTML / CSS 文本字符复刻，无位图、不用图片生成——近黑底 + 细点阵、左上 `PosterTraeLogo` 方块标识 + `TRAE`、右上「TRAE 官方社区」；左侧「圣诞限定」奶油色小标 + 巨号白色 `Vibe Coding` + 搭在字上的 `CodeSantaHat` 代码字符圣诞帽（`#` 红帽身 + `W / O` 白绒边与绒球）；一条细横线后是 `</> tree.js` 三行代码（`const tree = new PixelTree();` / `tree.decorate();` / `tree.lights.on();`）逐字敲出，03 行深绿高亮条 + 亮绿块光标 + 右侧虚线进度；右侧 `CodeTree` 用 24 列 × 20 行等宽字符画出 6 层冷杉（`/ \\ _` 轮廓、`+` 金灯串、`o` 红苹果、`*` 奶油星、`||||` 棕色树干、`*` 树顶星与星屑），点亮时字符挂饰 / 星 / 灯串发光闪烁；树右侧站一只举手欢呼的 **TRAE宝**（复用 `public/trae-ba/host-cheer.png`，径向遮罩 + `mix-blend-mode: screen` 融入黑底，带「TRAE宝 已就位」小标与上下漂浮，≤1120px 自动隐藏）。**V15.3 增补**：回车后一定进入问卷（即使本机已答过/跳过过问卷，也会以重答或首次模式打开，不再直接落到树）；启动页圣诞树升级为更精致的代码字符树——`^` 针叶铺满每一层树身，每 3 格嵌 `+` 金灯 / `o` 红苹果 / `*` 奶油星，层底 `_` 中夹金色灯珠；回车后 `.code-tree.is-drawing` 让 20 行字符按 52ms 间隔逐行从左到右「敲」出来（约 1.3s），同时终端提示「正在用代码一行行绘制圣诞树，随后进入入馆问卷…」，绘制完成后才亮灯退场交给问卷。**V15.4 修正**：回车前不再显示圣诞树——`CodeTree` 新增 `pending`（`.is-pending { visibility: hidden }`），树位只留终端占位 `$ tree.js --waiting` + 「按下回车，用代码把圣诞树画出来」，右侧连线也在回车前隐藏；只有按下回车后才移除 `is-pending` 并用代码逐行绘制。**V15.5 转场**：回车后不再把问卷藏在终端背后直接蹦出——终端退场时 `::after` 从树的位置打出一圈暖白 + 荧光绿亮光（`posterFlashOut` 0.7s）随缩放淡出；终端完全卸载后才挂载 `EntryQuiz`，问卷以 `is-entering` 从树的方向（桌面 `72% 45%`、手机 `50% 34%`）做 `circle(0→150%)` 光圈展开（`quizIrisIn` 0.88s），背景同时从模糊放大中显影，顶栏 / TRAE宝 / 题目 / 底栏按 0.2s–0.42s 错峰上浮淡入；reduced-motion 全部降级为直接显示。按用户 V15.1 修订：**不再显示日期 `12.21–12.25`，不再显示「活动奖品」T 恤 / 保温瓶**，旧 `PosterPixelTree.tsx` 已删除
  - **保留 V14 入场流程**：代码逐字结束后才显示真实日志（`forum.trae.cn` 成员 / 主题 / 点赞、`#圣诞VibeCoding` 社区发帖数、针叶 / 灯串 / 挂饰换算）并解锁 `#boot-name`；输入社区名称回车或点「回车开始」→ 写入 `trae-xmas-cobuild-v1` 的 `join` 足迹 → `posterLightsOn` 亮灯过渡退场 → 首访问卷接棒 → 跳过 / 答完后树从 0 生长；`?report=` 深链仍跳过启动页
  - **共建双路径面板 `CoBuildPanel`**：顶栏共建徽章升级为按钮（名称 + 发帖 N + 点亮 N，悬停 title 列出两种方式与足迹），点击打开居中面板：**01 社区发帖**——展示 `#圣诞VibeCoding` 真实投稿总数（`tag.topicCount`，当前 59 篇，而非只取回的 30 条列表）、说明每篇投稿自动变成树上红 / 黄苹果，提供「去社区发帖」「看活动规则」外链与最新 6 篇发帖列表，点击任一篇会关闭面板、切到作品树模式并聚焦树上对应苹果；**02 页面点亮**——显示本机点亮次数 `journal.litTreeCount`，按钮「点亮一次（弹幕飘过）」触发点亮全树 + 弹幕 + 计数 + 足迹 `lights`（label 更新为「点亮了第 N 束光」），面板不关闭以同时看到次数递增与弹幕
  - **点亮弹幕层 `LightDanmaku`**：`forwardRef` 暴露 `fire({ name, count })`，每次点亮发射 3 条（「某某」点亮了第 N 束光 + 节日祝福 + 共建口号）从右往左飘过，8 条泳道错开、每条 9.6–11s、最多同时保留 18 条；容器 `z-index:70` 位于共建面板之上、启动页之下，不拦截鼠标；`prefers-reduced-motion` 下不发射且隐藏
  - **一致性与响应式**：顶栏徽章、生长横幅、面板与启动页的社区发帖数统一取 `max(列表长度, tag.topicCount)`；桌面 1440×900 两列海报（标题 / 代码树，右侧连线与树居中），≤860px 重排为标题 → 代码树（约 204px 高）→ 代码 → 日志 → 输入框单屏完整可见；弹幕 / 面板 / 启动页均有 reduced-motion 降级
- **V14 终端启动、圣诞树从 0 由社区共建、过渡转场（2026-12-22，用户实测 V13 后的三项调整）**：
  - **终端式加载动画 + 社区名称入场**：`BootTerminal.tsx` 取代旧三步加载遮罩，作为每次普通访问的开场（分享深链仍直达、不阻塞）。黑绿 CRT 终端先逐字敲出 `npx trae-tree@2026 --cobuild --from-zero`，再按真实 `/api/overview` 与 `computeScale` 结果逐行打印「165,255 位伙伴 / 99,068 个主题帖 / 628,136 次点赞」「16,526 片针叶 / 6,281 盏灯 / 99 件挂饰」；输入框在数据与 3D 场景就绪后才解锁，输入社区名称（16 字上限，留空则用「路过的共建者」）按 Enter 或点「回车开始」，终端以 CRT 断电折叠动画退场，首访问卷在下方接棒淡入
  - **从 0 生长**：`TreeScene` 新增 `uGrow` 生长时间线（3.4s）：`NEEDLE_VERT / GLOW_VERT` 按树高前沿自下而上揭示针叶与灯串，7 层冷杉底衬各自按高度逐层显形，挂饰与头像球在树长到中后段才浮现，作品苹果 / 我的挂饰 / 星愿星同步缩放淡入，树顶星在最后 20% 才点亮；相机先略拉远、在 78% 进度时缓慢回到标准机位，避免树顶被裁；`capture()` 导出时临时强制完整树态，生长中生成分享卡也不会缺树
  - **社区共建机制**：`lib/cobuild.ts` 用 `trae-xmas-cobuild-v1` 记录共建者名称、入列时间与去重后的本机共建足迹（`join` 入列、`quiz` 问卷、`ornament` 挂饰、`gift:*` 星愿、`lights` 点亮、`story` 故事、`report` 年报、`share` 分享卡），每条里程碑只计一次、不重复刷数；生长时顶部显示「社区共建中 · 第 1 束光来自「你」，其余交给社区一起长出来」，长成后变为「树已长成 · 与 N 位伙伴一起点亮 2026」，顶栏常驻共建徽章显示名称与「+N 束光」，悬停可看完整共建足迹
  - **过渡与微动效**：终端逐行/光标/扫描线/断电退场，退场后画布 `canvasWake`、顶栏 / 工具条 / 图例 / Dock 错峰入场，问卷选项逐项上浮；共建横幅进度条 3.4s 走满、完成态金色描边停留 3.8s 后淡出；按钮 / 顶栏链接 / 问卷选项补齐 hover 上浮与按压回弹；全量尊重 `prefers-reduced-motion`（终端退场改为快速淡出、生长直接呈现整树、动画禁用）
  - **流程衔接**：首访问卷完成后才触发从 0 生长；跳过整份问卷直接进入生长过程，不再叠旧三步引导与 Toast（写入 `trae-xmas-onboarding-v1` 与跳过标记）；右侧「问卷」重答结束后不回放第二次生长；`?report=` 等深链不显示终端、不演生长、不遮挡报告；桌面 1440×900 与手机 390×844 均无横向溢出
- **V13 首次进入先答 5 题「入馆问卷」，答完解锁专属年报（2026-12-22，参考 B 站 2026 年度报告《宝藏博物馆》实机体验）**：
  - **入馆即展览**：首次打开（非分享深链）不再直接落在圣诞树，而是全屏 `EntryQuiz`——沿用 B 站「先入馆、一屏一展品、有判词」的仪式感，但把授权门槛换成了低阻力的 5 道可跳过问答；右上角随时可「先跳过问卷，直接进树」（写 `trae-xmas-quiz-skipped-v1`，刷新后不再弹出）；V14 起跳过问卷直接进入「从 0 生长」的共建过程，不再自动弹旧版三步引导（仍可从右侧工具条「玩法」手动重看）；右侧工具条新增「问卷」入口可随时重答
  - **讲解员 TRAE宝**：4 张主持人立绘（`ask / listen / think / cheer`）全部由本机 **ComfyUI 0.49.0 + Qwen-Image-2.1 编辑工作流**基于用户提供的两张黑色方盒机器人参考图生成（1024×1024，深黑摄影棚 + 青白菱形发光眼 + 绿色轮廓光），项目内置 `/trae-ba/host-*.png`；图片加载失败时降级为 CSS 方盒机器人；气泡随答题状态切换问题 / 判词，`aria-live` 读出
  - **5 站题目**（`src/lib/quiz.ts`）：`初见`（你最先熟起来的 TRAE 时刻）、`工具间`（最像你的工作方式）、`社区回声`（在社区里最常扮演的角色）、`特别展馆`（最想走进哪座展馆）、`寄给 2027`（明年想带走什么）；每题 4 个选项 + 1 个「跳过这题」，选项带专属判词与观展身份权重，底部 `01 / 05` 进度条、上一题、跳过这题、下一站
  - **悬念揭晓与 6 种观展身份**：答完先进入「？？？」揭晓页（回答 / 跳过统计），再翻出 2026 观展身份与 TRAE宝 判词——灵感造物家 / 深夜守灯人 / 参展造物者 / 社区回声 / 常驻看馆人 / 还在赶路的人（全部跳过落入最后一种并给安静判词）；结果页可展开 5 题回答复盘
  - **专属年报解锁**：结果写入 `trae-xmas-quiz-v1` 后，「我的年报」中新增 `QuizVerdictCard`——答过显示已解锁的 TRAE宝 判词卡（立绘 + 英文名 + 身份 + 判词 + 答题统计 + 预填关键词 + 重答），未答显示上锁的灰化立绘 + 「？？？」与「去答 5 道题，解锁专属年报」；本人年报封面加「2026 观展身份 · xxx」标签；未自定义过时把身份关键词与 2027 寄语预填进本机日志（`keywordCustom: true` 不覆盖已有内容）；「复制晒年报文案」同步带观展身份
  - **互动与视觉**：桌面双栏（左讲解员立绘 + 气泡，右题目站名与 A–D 选项卡），选中绿色描边 + 对勾 + 气泡判词；移动端单列上下排布，一屏容下首题且无横向溢出；支持 `prefers-reduced-motion`、Esc 关闭（与旧引导互斥）；**顺带修复**：本人挂饰新增上次公开资料缓存 `trae-xmas-profile-cache-v1`，上游偶发 502 / 慢响应时年报先用已知资料即时呈现再后台刷新，不再一直卡在「正在找回你的挂饰…」
- **V12 主题帖装饰球 → 礼盒 / 苹果 / 圣诞帽（2026-12-22）**：树上的 30–160 个彩色圆球全部换成三种有圣诞辨识度的实物造型，按数量约 34% / 33% / 33% 随机打乱分布，全部继续用 `InstancedMesh`（共 7 个 draw call）并保留「主题帖 → 树上挂饰」的 1:1 缩放映射：
  - **礼盒**：0.19×0.17×0.19 盒体（红 / 深林绿 / 香槟金 / 午夜蓝 / 酒红 / 象牙白实例色）+ 金色十字丝带 + 双环蝴蝶结（`mergeGeometries` 合成一件丝带几何），略向外倾 0.14–0.26 rad，整体放大 1.14× 与其他两类体量对齐
  - **苹果**：`LatheGeometry` 旋转体果身（顶部凹窝轮廓，红 70% / 深红 12% / 青苹果 10% / 金苹果 8%）+ 棕色果柄 + 绿色叶片，金属度低、粗糙度 0.28，保留果皮高光
  - **圣诞帽**：`ConeGeometry` 按高度二次弯曲成垂尖红帽 + 白色绒边（`TorusGeometry`）+ 白色绒球，向外倾 0.42–0.60 rad，比礼盒 / 苹果更向外探出
  - 每件挂饰沿树表面随机方位 + 朝外倾斜，尺寸 0.8–1.3×；周围保留极淡暖色光晕；「作品树」模式下 7 个挂饰材质同步降到 0.2 透明度，不抢金色作品挂球；拾取逻辑不变（装饰挂饰本就不可点）
  - 文案与图例同步：`Legend.tsx` 行名「装饰球 · 主题帖」→「圣诞挂饰 · 主题帖」，图标换成礼盒线稿，脚注写「礼盒 / 苹果 / 圣诞帽 = 主题帖」；`Onboarding.tsx`、`CommunityReport.tsx`、`App.tsx` 加载文案同步为「件圣诞挂饰」
- **V11 圣诞树本体重构「午夜深林 · 香槟金」（2026-12-22，用户反馈旧树太丑、授权直接重构）**：先去 GitHub 调研当代高星 3D 圣诞树实现——`Timo8848/gesture-Christmas_tree-3d_with_photo`（★538，Three.js + InstancedMesh + UnrealBloom + 午夜蓝/香槟金配色）、`Roisten/Romantic-Christmas-Tree`（单文件 + `UnrealBloomPass` 辉光 + 对象池/实例化）、`fuguther/gesture-christmas-tree-2`（★92，TS + Three.js + GSAP），以及 Gitee/技术文章里的「七层雪松枝裙 + 金色丝带 + 纯粒子星尘」经验；随后整文件重写 `src/scene/TreeScene.ts`：
  - **树体结构**：7 层冷杉裙摆（`treeRadius` 裙边落差 0.5）下垫 7 个暗绿锥面做实体轮廓（`0x08271e`，`r×0.78`，避免 2.6 万粒子成为悬空噪点）；针叶改为「下密上疏 + 偏外层」采样，深林绿 5 色调色板 + 边缘渐亮 + 1.3% 霜白/暖金闪点，针叶粒子点径由 420 提到 500 系数、软边收硬（`smoothstep(0.5,0.16)`）
  - **灯串**：点赞对应的 6,000–14,000 个光点由 10.5 圈单螺旋改为「主灯带（68%）+ 两条细支线」三股香槟金螺旋（`0xffd38a / 0xfff0cf / 0xff7566 / 0xcfe2ff`，含 6% 大灯珠），全部收进一份 GLOW 高光缓冲（核 + 晕双段，`spark³` 呼吸，峰值进入 HDR 交给 Bloom）
  - **装饰球**：`InstancedMesh` 宝石挂球（半径 0.115、金属度 0.72 / 粗糙度 0.22 + `RoomEnvironment` PMREM 环境反射）+ 金属挂帽 InstancedMesh；配色收敛为红宝石 40% / 香槟金 30% / 珍珠 8% / 祖母绿 9% / 午夜蓝 7% / 酒红 6%，不再出现蓝紫粉糖果色大球
  - **树顶星**：由模糊星形贴图换成 `ExtrudeGeometry` 立体五角金星（金属 + 暖金自发光，billboard 面向镜头 + 轻微摆动），保留可拾取 `{ kind:'star' }` 与光晕呼吸
  - **氛围与后期**：接入 `EffectComposer + RenderPass + UnrealBloomPass + OutputPass`（桌面 strength 0.28 / radius 0.30 / threshold 0.95，移动端 0.22；桌面 4× MSAA 半浮点 RT、移动端关闭 MSAA）；雪地暗成午夜蓝 + 冷光晕 + 树下香槟金暖光池 + 180 颗雪面碎钻；礼盒改酒红/深林绿/古金；极光收成翡翠/靛蓝并降透明度；雪片靠近镜头自动淡出；浮尘/金尘改为低亮度补贴氛围
  - **交互契约全部保留**：`setOverview / setTopics / setUserOrnament / setGiftStars / setWorksMode / setStoryPose / focus*/resetView/triggerLightsUp/capture/getPick/dispose` 签名与语义不变，故事机位、作品树、星愿、我的挂饰、点亮全树、海报 `capture()`（改为走 composer）全部可用；`baseDistance()` 重新按整树 + 树顶星取景（桌面 15.56、手机 25.4），新增 `focusDist()` 让手机竖屏聚焦挂饰时自动退远、不再贴脸特写
- **V10 对齐 trae.cn 官方站设计系统（2026-12-22 实测 trae.cn 首页与下载页）**：全站从「冬夜极光 × 鎏金玻璃」（海军蓝 + 鎏金 +衬线标题）切换为 TRAE 官方站的「近黑 + 荧光绿」——底色 `#0A0B0D`、表面 `#121314 / #171717`、主文字 `#F5F9FE`、次要 `#A6AAB5`、弱化 `#787D87`、品牌强调 `#32F08C`（深 `#0AB861`、深底反白字 `#0A0B0D`）、hairline 边框 `rgba(237,239,242,0.08 / 0.14)`；字体改用无衬线 `Inter / PingFang SC / Segoe UI`（`--serif`、`--display` 同步为无衬线，标题 600），按钮改为近乎方形（6px 圆角）扁平静音——主按钮 `#32F08C` 实心绿 + 墨色字、次按钮卡面灰、去掉金色渐变扫光；卡片 / 弹窗圆角收敛到 10–16px；focus ring、选区、滚动条统一 TRAE 绿。做法：`recolor-trae.mjs` 色相映射（金 / 橙 / 黄 / 青 → 绿并保留明度；深蓝 / 紫 / 粉底 → 近黑中性；浅蓝文字 → 冷灰白；红色保留警示语义）+ `styles.css` / `styles-yearbook.css` 末尾追加「V10 TRAE 官方站设计系统」覆盖层；`shareCard.ts`（长图 / 摘要海报 / 微卡）同步换肤。**圣诞树本体保持原样、不参与换肤**：`TreeScene.ts`（夜空、极光、灯串、装饰球、礼盒、雪地）、`Legend.tsx` / `CommunityReport.tsx` 的树元素配色、`MyOrnamentModal.tsx` / `WorksPanel.tsx` 的挂饰星星插画、`App.tsx` 品牌小树 SVG 与 favicon、以及 `styles.css` 里 `.app / .vignette` 的星夜底色全部保持原配色。**内容色保留**：年度颜色四选（极光蓝 / 炉火金 / 松针绿 / 暮霞紫）、星愿心意、挂饰外框不参与映射；年报放映厅 accent 固定 `#32F08C`
- **V9 数值拟物换算**：`buildYearStatOptions`（`journal.ts`）为每个年度代表数字算一句「换算」——只用真实字段与今年已过天数 / 社区统计推导：公开足迹的到访天数（占今年已过 356 天的 79% / 平均每 1.4 天来 1 天）、读帖（日均读 106 帖，约等于社区全部帖子的 4.5%）、逛主题（约等于社区 99,049 个主题帖的 10%）、送出赞（平均每 1.4 天送出 1 个赞）、收获赞（平均每条回复收获 4.3 个赞）、写下回复（日均写下 4.5 条回复）；本机痕迹的回到树下（占今年已过天数）与点亮全树（平均每几天点亮一次）；默认的「加入社区 325 天」换算成年月（约 11 个月）。算不出时不给，不硬凑。显示位置：第四幕证据卡「换算 · …」行、已选定行、第五幕实时预览、放映第四幕注释、年度藏品弹层
- **V9「2026 的时刻」闪回**：`buildYearMoments`（`yearbook.ts`）从本机日志里挑出真实存在的时间戳——第一次来到树下（`firstVisitAt`）、最近一次回来（`lastVisitAt`）、第一颗星愿亮起（`giftLog` 最早时间）、盖下 2026 年报印章（`sealAt`）——在第一幕以 `moment-block` 卡片呈现（12月21日 22:00 这种精确到分钟的时刻 + 一句注脚）；没有的时间戳直接不出，不补造
- **V9 年度藏品预览弹层**：第五幕导出区新增「预览年度藏品」按钮，打开 portal 到 `body` 的 `cert-modal`（`role="dialog"`）：六件藏品一屏看全（年度代表数字 + 换算 + 样本百分位、年度板块、年度颜色、年度最想感谢的人、年度称号或「？？？」、2026 年报印章或「待盖章」）+ 写给 2027 的话，底部可直接「下载年度长图 9:16 / 下载摘要海报 3:4 / 返回继续编辑」；Esc 捕获阶段只关弹层（不关年报抽屉）、点遮罩或 × 关闭，手机端无横向溢出
- **V9 放映数字滚动揭晓**：`YearCinema` 每屏切换后对 `.cinema-big > b` 与 `.cinema-list > li > b` 做 0 → 目标值的滚动计数（保留前缀 / 单位 / 千分位 / 小数位，跳过 5 以下小数字与年份，`prefers-reduced-motion` 下直出最终值）
- **V8 年度公开样本比对（样本内百分位 / 排名）**：新增 `scripts/collectCohort.mjs`（`npm run cohort`），采集 forum.trae.cn **公开用户目录**的 `yearly` 年度统计——9 个排序维度（发帖 / 主题 / 收获赞 / 送出赞 / 到访天数 / 读帖 / 逛主题 / 采纳解答 / 社区积分）各自翻完可翻页范围（每页 50 条、本次每维度 11 页），按用户名去重后得到 **1,986 位公开可见的年度活跃伙伴**，只保留数值列写入 `server/data/cohort.json`（不存用户名、不进前端包）。后端 `/api/user-summary` 读取它，对 8 项公开足迹（到访天数 / 读帖 / 逛主题 / 送出赞 / 收获赞 / 回复 / 主题 / 采纳解答）计算**样本内百分位（一位小数）与样本内排名**，随摘要返回 `cohort` 字段；样本缺失、接口失败或对方隐藏统计时返回 `null`，前端不显示、不编造
- **V8 第四幕证据卡百分位**：第四幕「足迹」的 6 张公开足迹证据卡底部新增虚线与金色行「超过样本 xx% · 第 N / 1,986 名」，下方附样本口径说明（来源、采集日期、样本量、偏向活跃伙伴、不代表全站）
- **V8 年度称号（盖章揭晓）**：`buildYearTitle()` 取样本内百分位最高的一项公开足迹，映射为 8 个称号之一（夜读淘金者 / 常驻看馆人 / 不吝鼓掌的人 / 被看见的发光体 / 认真回信的人 / 展馆漫游家 / 话题点灯人 / 把问题接住的人），分「样本前 5% / 前 20% / 前一半 / 从容同路」四档并生成判词。第五幕未盖章时显示「？？？ · 尚未揭晓」，盖下 2026 年报印章后翻开揭晓（`v8TitleReveal` 动效，`prefers-reduced-motion` 关闭）；实时预览、放映终章同步显示；盖章后导出的 9:16 长图与 3:4 摘要海报在社区人格胶囊旁增加「年度称号 · xxx」胶囊
- **V7 宽屏纪念册跨页（桌面 ≥1100px）**：「我的年报」从 436px 窄抽屉升级为居中的**纪念册窗口**（最大 1056×1004、圆角金边、背景虚化），内部为左右跨页——左栏吸顶放置封面、身份卡与社区人格，右栏是五幕内页与完整数据；第五幕「年度之最」与实时预览并排呈现，像纪念册的左右两页。中屏（720–1099px）抽屉加宽到 620px，手机端保持单列且封面/印章完整前置；社区年报仍使用右侧 460px 抽屉，切 Tab 时窗口宽度平滑过渡
- **V7 参与感与仪式感动效**：第一幕新增「点亮进度条」（`role="progressbar"`，全亮变金色辉光）；幕页切换有轻入场、点亮痕迹卡片有回弹、第五幕印章以「盖章」缩放旋转落下、可盖章按钮带呼吸光；放映厅按当前年度颜色生成极光氛围光与漂移光斑，幻灯片模糊淡入。全部动效在 `prefers-reduced-motion` 下关闭
- **V7 视觉修正**：修复幕页大号页码水印被 `.album-page > *` 规则意外降级为 `relative`、空占约 112px 纵向空间的问题，恢复为右上角低透明度水印；统一宽屏下封面、身份卡、五幕卡片、年度之最、实时预览与导出区的圆角/留白/字号/悬停反馈
- **年度数据树**：Three.js 粒子树（针叶 / 灯串 / 圣诞挂饰 / 头像球 / 树顶星 / 雪花 / 星空），支持拖动旋转、滚轮缩放、自动慢转；V11 起为「分层冷杉 + 香槟金灯带 + 3D 金星 + Bloom 电影感夜景」，V12 起主题帖挂饰为「礼盒 / 苹果 / 圣诞帽」
- **午夜深林 3D 氛围（V11）**：极光光带着色器、14 个漂浮光斑、6 个树下礼盒、雪地暖光池、按心意配色的星愿星——圣诞树本体按 GitHub 调研结论整体重构，不再与 UI 皮肤绑定；图例里的树元素图标配色同步微调（针叶 `#3cc492`、装饰球 `#e0565b`）
- **五类可点击挂饰**：头像球（社区伙伴 +「为 TA 点一颗星」）、树顶星（总览 + 今日心跳 + 听故事）、作品挂球、我的挂饰（社区人格 + 外框 + 祝福 + 分享卡）、圣诞星愿（心意 + 祝词 + 送星卡）
- **首次访问引导（V4）**：第一次打开弹出「新朋友请进 · 30 秒逛完」三步卡片——① 这棵树是什么（实时统计换算成针叶 / 装饰球 / 暖灯）② 你可以做什么（挂饰 / 星愿 / 年报）③ 想从哪儿开始（开始探索 / 直接听故事 / 生成我的年报）。关闭后写 `trae-xmas-onboarding-v1=1`，之后可点右侧「? 玩法」重看；通过分享深链进入时不弹引导
- **三步加载进度（V4）**：加载遮罩按真实数据与场景就绪阶段推进「读取社区数据 → 换算树的形状 → 点亮暖灯与落雪」，完成后淡出并从 DOM 卸载，带 `aria-live` 与屏幕阅读器进度
- **听这棵树讲故事**：6 章叙事导览（种子 → 针叶 → 灯火 → 作品 → 星愿 → 终章），3D 镜头随机位飞行，八音盒旋律可静音，支持键盘 ← → / Esc；**自动播放（V4）**：每章 6 秒自动推进、章节进度条与「自动播放中 · 6 秒」徽标，空格键或按钮暂停/继续，末章变为「自动重播」
- **为 TA 点一颗星 · 最多 6 颗（V4）**：4 种心意（谢谢有你 / 圣诞快乐 / 为你加油 / 好久不见，各有配色与默认祝福）+ 60 字祝福；弹窗第二个 Tab 带「星愿架」列表、`n / 6` 计数，可单独查看、重新生成送星卡、取下任意一颗；再次为同一位伙伴点星会**更新**原有星愿而不是重复新增；满 6 颗给中文提示；详情卡显示「第 N / M 颗」序号
- **挂饰个性化外框（V4）**：星环（默认）/ 雪花 / 铃铛 / 蝴蝶结 4 款外框，在「挂上我的名字」预览页选择；外框徽章同步出现在 3D 头像球、详情卡、弹窗、我的圣诞档案、我的年报与分享卡里，随 `trae-xmas-ornament-v2` 的 `frame` 字段持久化
- **我的圣诞档案（V4）**：右侧「档案」快捷入口（带本机内容计数角标）汇总我的挂饰与外框、已点亮的星愿（可查看 / 取下 / 重新生成送星卡）、最近生成记录（最多 8 条，如分享卡 / 送星卡 / 年度报告），并提供「生成分享卡 / 打开我的年报 / 复制邀请文案」；空态有「挂上我的名字 / 为 TA 点一颗星」引导；全部只存在本机 `localStorage`
- **社区年报（丰富版）**：右侧抽屉「社区年报 / 我的年报」双 Tab。社区 Tab 包含：2026 年进度条 + 圣诞倒计时、此刻社区 5 项统计（标注映射到树上的元素）与近 30 天活跃率、社区换算（每个主题帖平均回复/点赞、人均点赞）、今日心跳、过去 7 天与 7 日日均、建站以来日均 + 秒级节奏洞察、此刻活跃的 12 位伙伴头像墙（点任意头像直接进入「为 TA 点一颗星」并自动预填）、圣诞 VibeCoding 活动区
- **我的年报 · 五幕参与式（V5）**：不再直接把数字甩给用户，而是让用户成为共同作者——**第一幕「痕迹」**逐个点亮本机留下的 7 类真实动作（到访 / 挂球 / 星愿 / 点亮全树 / 听故事 / 探索作品 / 留存卡片）；**第二幕「挂球」**就地换 4 款外框、改树上祝福，3D 树与存储同步；**第三幕「星愿」**就地改星愿祝福、标记「年度最想感谢的人」、再送一颗并关闭后回到第三幕；**第四幕「足迹」**把社区公开足迹（到访天数 / 读帖 / 逛主题 / 点赞 / 常逛板块 / 最常回复与点赞的人 / 被采纳解答）当作可选证据，与本机痕迹一起选出一个「年度代表数字」；**第五幕「定义」**选或自写年度关键词、写给 2027 的话、极光蓝 / 暖金配色并实时预览，再导出海报。进度通过 `trae-xmas-journal-v1` 记住（`lastJourneyAct`），从弹窗回来不丢幕次
- **年报纪念册视觉（V6）**：我的年报改成一本可翻阅的「2026 纪念册」——封面加和纸胶带 `2026 · MY YEARBOOK`、年度颜色与封面印章；内页有叠影页码 `01`–`05`、拍立得 / 票根 / 明信片式证据与星愿卡、缝线金边、档案徽章墙；仍是「冬夜极光 · 鎏金玻璃」体系，并覆盖移动端与 `prefers-reduced-motion`
- **年报放映模式（V6）**：`YearCinema.tsx`（body portal 全屏 `role="dialog"`），一屏一幕共 6 屏（痕迹 / 挂球 / 星愿 / 足迹 / 定义 / 终章），自动推进支持「慢 8s / 标准 5.5s / 快 2.5s」、暂停与继续、6 个进度点任意回看、数字键 `1–6` / `←` `→` / `空格` 控制；`Esc` 在捕获阶段拦截，只退出放映不关掉整个年报；终章可直接导出长图 / 摘要或「回到编辑」；放映不改动已保存选择
- **每幕微卡片与关键词卡（V6）**：每一幕都能生成 1080×1350（4:5）微卡片，只带本幕数据与一句话；第五幕额外生成 1080×1080（1:1）与 1080×1350（4:5）年度关键词卡；卡片带二维码、头像 / 外框、年度颜色与印章；导出计入 `journal.microCards`，不增加 `yearReports`（只有年度长图与摘要海报增加）
- **「年度之最」五项（V6）**：第五幕新增 ④ 年度板块（公开足迹常逛板块 Top3）与 ⑤ 年度颜色（极光蓝 / 炉火金 / 松针绿 / 暮霞紫，按本机数据推荐并标「数据推荐」，默认跟随推荐、可随时改选）；`.annual-picks` 汇总「年度关键词 / 年度代表数字 / 年度板块 / 年度最想感谢的人 / 年度颜色」，实时预览与海报同步；旧日志自动迁移，未选代表数字时预览明确用默认值「加入社区 N 天」
- **2026 年报印章与限定隐藏款（V6）**：走完五幕（访问过 1–5 幕）即可在第五幕盖章，写入 `sealAt` 与 `sealVariant`；标准款「年报印章 · 五幕完成」，若第一幕七类痕迹全部点亮则触发彩蛋并解锁限定隐藏款 `all-lit`（七类痕迹全亮）；若先盖了标准款、之后点亮七类痕迹，可「升级为全亮隐藏款」；印章/徽章同步出现在年报封面、第五幕、实时预览、放映终章与「我的圣诞档案 · 年报徽章」（含年度颜色 / 板块 / 关键词 / 微卡片计数）
- **年度感谢卡与双人公开足迹对照（V6）**：第三幕选定「年度最想感谢的人」后出现 4 个动作——生成感谢卡 4:5、为 TA 再点一颗星（自动预填）、查看 TA 的公开足迹（只读页，关闭弹窗后回到原感谢对象）、邀 TA 也生成年报（复制含 `?report=me` 的邀请文案）；完整数据区 `#year-compare` 提供双人对照，只比较 8 项公开累计足迹（加入天数 / 公开到访 / 读帖 / 逛主题 / 送出赞 / 收获赞 / 回复 / 被采纳），处理空输入、查无此人、自己账号、对方隐私隐藏或接口不可用（缺失项显示「—」），可生成 4:5 双人对照卡；全程明确「不是联合年报」，不读取对方的本机挂球 / 星愿 / 关键词
- **数据诚实约束（V6，V8 更新）**：社区没有逐月个人数据，因此不伪造月度曲线；不编造「全站排名 / 同好百分比」——V8 起只使用 `forum.trae.cn` 公开用户目录年度统计采集到的 **1,986 位样本**（`server/data/cohort.json`），所有百分位与排名都明确标注为「样本内」，并写明样本偏向活跃伙伴、不代表全站；样本缺失、接口失败或对方隐藏统计时不显示任何比较数字；不伪造真人来信或语音；年度颜色推荐只由本机日志与公开资料推导；隐藏款只在本次报告里七类痕迹全亮时触发，刷新后需重新点亮，不写死假徽章
- **年度海报 2.0 · 分享与传播闭环（V5）**：1080×1920 长图与 1080×1440 摘要海报都会带上你选的关键词、年度代表数字、给 2027 的话与真二维码（`qrcode-generator`，标准 4 模块静区）；**V6 增补**：长图与摘要同步带上年度板块、年度颜色与印章；手机端（`pointer: coarse` 且支持 `navigator.share`）优先调起系统原生分享，桌面端或取消/失败回落下载 PNG；复制晒年报文案会自动带入关键词、代表数字、2027 寄语与 `?report=me` 链接；历史记录与日志区分「年度长图 / 摘要海报」
- **公开足迹接口 + 累计口径与非本人语义（V5）**：后端新增只读 `/api/user-summary?name=` 代理（白名单字段映射、300 秒缓存、隐私隐藏时返回 `restricted: true`）；前端失败或隐藏都不阻塞年报。完整数据区明确标注「账号累计公开足迹（不是单年增量）」。非本人报告为只读「TA 的社区足迹」，不提供导出 / 复制 / 改写，只给「为 TA 点一颗星」（自动预填并记住回位）与「回到我的年报」；无挂饰时先引导挂饰，输入任何昵称（包括自己的）都只展示公开只读足迹
- **入口与回到原处（V5）**：顶栏入口改名「年度报告」；已有挂饰时带小圆点并默认打开「我的年报」，没有挂饰时先打开「社区年报」；`?report=me` 深链在挂饰尚未恢复时显示「正在找回你的挂饰…」占位，不再闪空表单；从只读足迹为 TA 点星后关闭弹窗会回到同一个人的只读页，从五幕里改挂饰 / 送星后回到原幕
- **挂上我的名字**：输入 TRAE 社区昵称 → 读取公开资料 → 预览（头像/头衔/人格/加入天数/阅读时长/徽章/积分 + 4 款外框）→ 写祝福 → 挂上头像球（`localStorage` 记忆）→ 1080×1440 分享卡 PNG
- **社区人格**：按加入天数 / 阅读时长 / 徽章 / 积分 / 头衔生成 7 种人格与判词，出现在挂饰卡、弹窗预览、我的档案、我的年报与分享卡里
- **圣诞 VibeCoding 作品树增强（V4）**：每 75 秒拉取投稿（切回标签页立即补一次），新投稿出现时 toast「作品树上新挂了 N 颗金球，点开看看」、列表项带 `NEW` 与脉冲高亮；支持**搜索**标题/作者（含清空按钮与无结果空态）、**排序**（最新 / 最热）、当前打开的话题对应条目高亮；每篇投稿自动挂一颗金色挂球，点击列表镜头飞过去并弹出话题卡，可跳转原帖
- **分享深链 + URL 同步（V4 / V5 增强）**：`?user=昵称`、`?report=me|community`、`?modal=self|gift&giftUser=昵称`、`?archive=1`、`?story=1`、`?me=1`、`?topic=ID`、`?gift=ID` 可直接打开对应卡片 / 年报 / 弹窗 / 档案 / 故事；V5 海报二维码编码 `?report=me`；界面状态实时同步到地址栏，关闭时只清理自己写入的参数，保留 `utm_*` 等外部参数（`main.tsx` 里同时引入 `styles.css` 与 `styles-yearbook.css`）
- **点亮全树 / 音效 / 邀请文案**：全树灯串爆发 + 铃铛琶音；挂饰与星愿上树轻响；一键复制邀请文案（Clipboard API + `execCommand` 兜底）
- **视觉系统（V10「TRAE 官方风」）**：UI 底色 `#0A0B0D` + 品牌绿 `#32F08C` + hairline 边框，Inter / PingFang SC 无衬线排版，扁平 6px 圆角按钮，全部 inline SVG 图标（无 emoji）。V1–V9 原「冬夜极光 · 鎏金玻璃」（鎏金 + serif）的 UI 样式已由 V10 覆盖层与配色映射替换；**3D 圣诞树、图例 / 统计里的树元素配色、挂饰星星插画与品牌小树保持原色**；内容色（年度颜色 / 星愿心意 / 挂饰外框）保留语义色
- **可读性与移动端（V4）**：小字色 `--dim` 提亮到 `#8497c0`（对深底对比度 ≥ 4.5:1）；桌面图标按钮 34px、移动端通用 38px、面板/弹窗关闭与关键操作 40×40；移动端 Dock 改为三列网格——第一行「点亮全树 / 挂上我的名字」，第二行「数据树 ↔ 作品树」分段开关 +「听故事」，不再把按钮挤成三行；故事顶栏收紧、引导卡移动端自适应可滚动、侧边工具 42×42
- **数据降级**：实时接口不可用时自动退回打包进前端的离线快照，界面顶部标注「实时数据 / 缓存数据 / 离线快照」
- **上线质量细节**：Brotli/gzip、`/assets/*` `immutable` 长缓存、拆包（three / react / 业务）、静态路径边界检查、参数校验、并发请求合并、头像域名与大小白名单（含 `forum.trae.cn` 的字母头像 `letter_avatar_proxy` 路径）、移动端像素比上限 1.5、去掉常驻 `preserveDrawingBuffer`、悬停拾取按帧节流、`prefers-reduced-motion`、Esc 逐层关闭、`lookupUser` 9 秒超时、切回标签页立即刷新投稿、动态 meta description 与 OG/Twitter 元信息

| 首次访问引导（第 1 步） | 加载三步进度 | 挂饰外框选择 |
| --- | --- | --- |
| ![引导](screenshots/30-onboarding-step1.png) | ![加载](screenshots/34-loading-steps.png) | ![外框](screenshots/33-frame-picker.png) |

| 多颗星愿 · 星愿架 | 我的圣诞档案 | 年报配色 · 暖金长图 |
| --- | --- | --- |
| ![星愿架](screenshots/44-gift-shelf-multi.png) | ![档案](screenshots/35-my-archive.png) | ![暖金](screenshots/25-year-report-card.png) |

| 年报配色 · 极光蓝长图 | 作品树 · 搜索 / 排序 | 新投稿提醒 |
| --- | --- | --- |
| ![极光蓝](screenshots/40-year-aurora.png) | ![作品树](screenshots/16-works-list.png) | ![新投稿](screenshots/38-new-work-reminder.png) |

| 故事自动播放 | 手机端引导 | 手机端 Dock + 档案空态 |
| --- | --- | --- |
| ![自动播放](screenshots/39-story-autoplay.png) | ![手机端引导](screenshots/41-mobile-onboarding.png) | ![手机端档案](screenshots/42-mobile-archive-empty.png) |

| 听故事（种子章） | 听故事（树顶星章） | 为 TA 点一颗星 |
| --- | --- | --- |
| ![故事 1](screenshots/09-story-seed.png) | ![故事 5](screenshots/11-story-star.png) | ![送星](screenshots/22-gift-modal-auto.png) |

| 我的挂饰（人格 + 祝福） | 社区年报 | 圣诞星愿详情卡 |
| --- | --- | --- |
| ![我的挂饰](screenshots/02-my-ornament.png) | ![社区年报](screenshots/15-community-report.png) | ![星愿卡](screenshots/13-gift-card-ui.png) |

| 分享卡 PNG（1080×1440） | 送星卡 PNG（1080×1440） | 手机端 |
| --- | --- | --- |
| ![分享卡](screenshots/04-share-card.png) | ![送星卡](screenshots/14-gift-card.png) | ![手机端](screenshots/06-mobile.png) |

| 我的年报 · 第一幕痕迹 | 第二幕 · 改挂球 | 第三幕 · 星愿与感谢 |
| --- | --- | --- |
| ![我的年报](screenshots/24-my-year-report.png) | ![挂球](screenshots/47-act-ornament.png) | ![星愿](screenshots/48-act-stars.png) |

| 第四幕 · 公开足迹证据 | 第五幕 · 定义与实时预览 | 无挂饰空态 + 昵称查询 |
| --- | --- | --- |
| ![足迹](screenshots/49-act-footprint.png) | ![定义](screenshots/50-act-define.png) | ![空态](screenshots/26-year-form.png) |

| 摘要海报 3:4（关键词 + 代表数字 + 二维码） | 只读 TA 的社区足迹 |
| --- | --- |
| ![摘要海报](screenshots/51-year-summary-poster.png) | ![只读足迹](screenshots/27-year-lookup.png) |

| 完整累计数据 + 晒年报 | 手机端 · 第一幕 | 手机端 · 第二幕 |
| --- | --- | --- |
| ![完整数据](screenshots/52-full-data-share.png) | ![手机端第一幕](screenshots/29-mobile-year-report.png) | ![手机端第二幕](screenshots/53-mobile-act2.png) |

| 手机端 · 第四幕 | 手机端 · 第五幕 | 极光蓝年度长图 |
| --- | --- | --- |
| ![手机端第四幕](screenshots/54-mobile-act4.png) | ![手机端第五幕](screenshots/55-mobile-act5.png) | ![极光蓝](screenshots/40-year-aurora.png) |

| 活跃伙伴墙 | 社区年报 | 手机端 |
| --- | --- | --- |
| ![活跃伙伴墙](screenshots/23-community-wall.png) | ![社区年报](screenshots/15-community-report.png) | ![手机端](screenshots/06-mobile.png) |

| 年报封面 · 隐藏款印章 | 第五幕 · 年度之最与实时预览 | 年报放映模式 · 第五幕 |
| --- | --- | --- |
| ![V6 封面](screenshots/56-v6-cover-seal.png) | ![V6 年度之最](screenshots/57-v6-annual-picks.png) | ![V6 放映](screenshots/59-v6-cinema.png) |

| 放映终章 · 导出与回编辑 | 第一幕 · 七类痕迹全亮彩蛋 | 第三幕 · 感谢对象的四个动作 |
| --- | --- | --- |
| ![V6 终章](screenshots/60-v6-cinema-finale.png) | ![V6 彩蛋](screenshots/61-v6-trace-easter.png) | ![V6 感谢操作](screenshots/62-v6-thanks-actions.png) |

| 双人公开足迹对照 · 8 项 | 我的圣诞档案 · 年报徽章 | 手机端 · 放映模式 |
| --- | --- | --- |
| ![V6 对照](screenshots/63-v6-compare.png) | ![V6 档案徽章](screenshots/64-v6-archive-badge.png) | ![V6 手机放映](screenshots/65-v6-mobile-cinema.png) |

| 手机端 · 第五幕与印章预览 | 手机端 · 双人对照 | 第一幕微卡片 4:5（1080×1350） |
| --- | --- | --- |
| ![V6 手机第五幕](screenshots/66-v6-mobile-act5.png) | ![V6 手机对照](screenshots/67-v6-mobile-compare.png) | ![V6 微卡 1](screenshots/68-v6-micro-act1.png) |

| 第五幕微卡片 4:5 | 年度关键词卡 1:1（1080×1080） | 年度关键词卡 4:5（1080×1350） |
| --- | --- | --- |
| ![V6 微卡 5](screenshots/69-v6-micro-act5.png) | ![V6 关键词 1x1](screenshots/70-v6-keyword-1x1.png) | ![V6 关键词 4x5](screenshots/71-v6-keyword-4x5.png) |

| 年度感谢卡 4:5 | 双人公开足迹对照卡 4:5 | 带隐藏款印章的年度长图 9:16 |
| --- | --- | --- |
| ![V6 感谢卡](screenshots/72-v6-thanks-card.png) | ![V6 对照卡](screenshots/73-v6-compare-card.png) | ![V6 长图](screenshots/74-v6-long-poster-seal.png) |

| 带隐藏款印章的摘要海报 3:4 | 第五幕实时预览（桌面） |
| --- | --- |
| ![V6 摘要](screenshots/75-v6-summary-poster-seal.png) | ![V6 预览](screenshots/58-v6-preview.png) |

V7 宽屏沉浸纪念册（当前构建重拍，1440×900 / 390×844）：

| 桌面跨页 · 第一幕 | 点亮进度与全亮彩蛋 |
| --- | --- |
| ![V7 跨页](screenshots/76-v7-spread-act1.png) | ![V7 进度](screenshots/77-v7-trace-progress.png) |

| 第五幕 · 年度之最与实时预览左右页 | 放映厅年度色氛围 |
| --- | --- |
| ![V7 第五幕](screenshots/78-v7-act5-picks-preview.png) | ![V7 放映](screenshots/79-v7-cinema.png) |

| 手机端 · 封面印章与身份卡 |
| --- |
| ![V7 手机端](screenshots/80-v7-mobile-cover.png) |

V8 公开样本比对与年度称号（1440×900 / 390×844）：

| 第四幕 · 证据卡样本百分位与口径说明 | 第五幕 · 年度称号未揭晓（？？？） |
| --- | --- |
| ![V8 百分位](screenshots/81-v8-act4-sample-percentile.png) | ![V8 称号未揭晓](screenshots/82-v8-act5-title-locked.png) |

| 第五幕 · 盖章后称号揭晓 | 实时预览里的年度称号 |
| --- | --- |
| ![V8 称号揭晓](screenshots/83-v8-act5-title-revealed.png) | ![V8 预览称号](screenshots/84-v8-preview-title.png) |

| 手机端 · 第四幕百分位 | 手机端 · 称号揭晓 |
| --- | --- |
| ![V8 手机第四幕](screenshots/85-v8-mobile-act4.png) | ![V8 手机称号](screenshots/86-v8-mobile-act5-title.png) |

| 放映终章 · 年度称号行 |
| --- |
| ![V8 放映终章](screenshots/87-v8-cinema-finale-title.png) |

V9 数值换算、时刻闪回与年度藏品预览（1440×900 / 390×844）：

| 第一幕 · 2026 的时刻 | 第四幕 · 证据卡换算行 |
| --- | --- |
| ![V9 时刻](screenshots/88-v9-act1-moments.png) | ![V9 换算](screenshots/89-v9-act4-convert.png) |

| 第四幕 · 已选定的换算 | 第五幕 · 预览年度藏品按钮 |
| --- | --- |
| ![V9 已选](screenshots/90-v9-act4-chosen.png) | ![V9 导出区](screenshots/91-v9-act5-actions.png) |

| 年度藏品预览弹层（桌面） | 放映 · 数字滚动揭晓后 |
| --- | --- |
| ![V9 藏品弹层](screenshots/92-v9-cert-modal.png) | ![V9 放映](screenshots/93-v9-cinema-countup.png) |

| 手机端 · 时刻 | 手机端 · 换算 | 手机端 · 藏品弹层 |
| --- | --- | --- |
| ![V9 手机时刻](screenshots/94-v9-mobile-moments.png) | ![V9 手机换算](screenshots/95-v9-mobile-convert.png) | ![V9 手机弹层](screenshots/96-v9-mobile-cert-modal.png) |

V10 对齐 trae.cn 官方站设计系统（1440×900 / 390×844，实拍）：

| 首页 · 近黑底 + 绿树 + TRAE 式顶栏与 Dock | 图例面板 · 哑光深色 + 绿标 |
| --- | --- |
| ![V10 首页](screenshots/97-v10-home-desktop.png) | ![V10 图例](screenshots/98-v10-legend.png) |

| 我的年报 · 封面（绿色胶带标签 + 实心绿 Tab） | 第四幕 · 证据卡与换算 |
| --- | --- |
| ![V10 年报封面](screenshots/99-v10-report-cover.png) | ![V10 第四幕](screenshots/100-v10-report-act4.png) |

| 年度藏品预览弹层 | 年报放映厅 · 黑底绿光 |
| --- | --- |
| ![V10 藏品弹层](screenshots/101-v10-cert-modal.png) | ![V10 放映厅](screenshots/102-v10-cinema.png) |

| 社区年报抽屉 | 手机端首页 | 手机端我的年报 |
| --- | --- | --- |
| ![V10 社区年报](screenshots/103-v10-community.png) | ![V10 手机首页](screenshots/104-v10-home-mobile.png) | ![V10 手机年报](screenshots/105-v10-report-mobile.png) |

| 年度长图 9:16 · TRAE 官方风 | 摘要海报 3:4 · TRAE 官方风 |
| --- | --- |
| ![V10 长图](screenshots/106-v10-long-poster.png) | ![V10 摘要海报](screenshots/107-v10-summary-poster.png) |

V11 重构后的圣诞树（「午夜深林 · 香槟金」，1440×900 / 390×844，实拍）：

| 桌面首页 · 无挂饰整树 | 桌面首页 · 我的挂饰聚焦 |
| --- | --- |
| ![V11 桌面整树](screenshots/108-v11-home-tree.png) | ![V11 桌面挂饰](screenshots/109-v11-home-ornament.png) |

| 手机首页 · 无挂饰整树 | 手机首页 · 我的挂饰 |
| --- | --- |
| ![V11 手机整树](screenshots/110-v11-home-mobile.png) | ![V11 手机挂饰](screenshots/111-v11-home-mobile-ornament.png) |

| 图例面板 · 新配色 | 点击树顶星 · 圣诞卡片 |
| --- | --- |
| ![V11 图例](screenshots/112-v11-legend.png) | ![V11 树顶星](screenshots/113-v11-star-modal.png) |

| 听故事 · 新树机位 | 点亮全树 | 作品树模式 |
| --- | --- | --- |
| ![V11 听故事](screenshots/114-v11-story.png) | ![V11 点亮全树](screenshots/115-v11-litup.png) | ![V11 作品树](screenshots/116-v11-works-mode.png) |

V12 挂饰改版（礼盒 / 苹果 / 圣诞帽）中景实拍：

![V12 挂饰中景](screenshots/117-v12-ornaments-closeup.png)

V13 入馆问卷（TRAE宝 主持）与专属年报：

| 桌面 · 入馆第一站 | 桌面 · 选中选项后的判词 |
| --- | --- |
| ![V13 桌面问卷 Q1](screenshots/118-v13-quiz-q1-desktop.png) | ![V13 桌面答卷判词](screenshots/119-v13-quiz-answered-desktop.png) |

| 桌面 · 观展身份「？？？」揭晓页 | 桌面 · 观展身份结果页 |
| --- | --- |
| ![V13 揭晓页](screenshots/120-v13-quiz-reveal-desktop.png) | ![V13 身份结果](screenshots/121-v13-quiz-identity-desktop.png) |

| 桌面 · 我的年报 TRAE宝 判词卡（已解锁） | 桌面 · 我的年报锁定态 |
| --- | --- |
| ![V13 年报判词卡](screenshots/122-v13-report-verdict-desktop.png) | ![V13 年报锁定态](screenshots/123-v13-report-locked-desktop.png) |

| 手机 · 入馆第一站 | 手机 · 观展身份结果页 |
| --- | --- |
| ![V13 手机问卷](screenshots/124-v13-quiz-q1-mobile.png) | ![V13 手机身份结果](screenshots/125-v13-quiz-identity-mobile.png) |

V14 终端启动、从 0 生长与社区共建：

| 桌面 · 终端逐字启动 | 桌面 · 数据就绪后的入列输入框 |
| --- | --- |
| ![V14 终端启动](screenshots/126-v14-terminal-typing-desktop.png) | ![V14 终端就绪](screenshots/127-v14-terminal-ready-desktop.png) |

| 桌面 · 回车后终端退场交给问卷 | 桌面 · 空雪地与第 1 束光 |
| --- | --- |
| ![V14 终端退场](screenshots/128-v14-quiz-handoff-desktop.png) | ![V14 空雪地](screenshots/129-v14-grow-early-desktop.png) |

| 桌面 · 树自下而上生长中 | 桌面 · 长成瞬间的共建横幅 |
| --- | --- |
| ![V14 生长中](screenshots/130-v14-grow-mid-desktop.png) | ![V14 长成](screenshots/131-v14-grow-done-desktop.png) |

| 桌面 · 共建完成后的整树 | 桌面 · 深链直达年报不被终端阻塞 |
| --- | --- |
| ![V14 首页](screenshots/132-v14-home-desktop.png) | ![V14 深链](screenshots/133-v14-deeplink-report-desktop.png) |

| 手机 · 终端就绪 | 手机 · 问卷接棒 |
| --- | --- |
| ![V14 手机终端](screenshots/134-v14-terminal-ready-mobile.png) | ![V14 手机问卷](screenshots/135-v14-quiz-mobile.png) |

| 手机 · 树从空地长出 | 手机 · 共建完成后的整树 |
| --- | --- |
| ![V14 手机生长](screenshots/136-v14-grow-early-mobile.png) | ![V14 手机首页](screenshots/137-v14-home-mobile.png) |

| 桌面 · 问卷后打开年报（生长在后台继续） |
| --- |
| ![V14 年报](screenshots/138-v14-report-quiz-desktop.png) |

V15 官方海报启动页、共建双路径与点亮弹幕：

| 桌面 · 官方海报启动页（代码逐字敲出） | 桌面 · 数据就绪与入列输入框 |
| --- | --- |
| ![V15 海报敲代码](screenshots/139-v15-poster-typing-desktop.png) | ![V15 海报就绪](screenshots/140-v15-poster-ready-desktop.png) |

| 桌面 · 回车亮灯退场，问卷接棒 | 桌面 · 共建完成首页（发帖 59 · 点亮 0） |
| --- | --- |
| ![V15 亮灯退场](screenshots/141-v15-poster-leaving-desktop.png) | ![V15 首页](screenshots/145-v15-home-desktop.png) |

| 桌面 · 共建面板：社区发帖 / 页面点亮 | 桌面 · 面板内点亮，弹幕飘过 |
| --- | --- |
| ![V15 共建面板](screenshots/146-v15-cobuild-panel-desktop.png) | ![V15 面板点亮弹幕](screenshots/147-v15-light-danmaku-desktop.png) |

| 桌面 · Dock 点亮第 2 次，6 条弹幕同屏 | 桌面 · 点开最新发帖聚焦树上苹果 |
| --- | --- |
| ![V15 Dock 点亮](screenshots/149-v15-dock-danmaku-desktop.png) | ![V15 聚焦苹果](screenshots/150-v15-picked-apple-desktop.png) |

| 手机 · 官方海报启动页一屏完整 | 手机 · 共建完成首页 |
| --- | --- |
| ![V15 手机海报](screenshots/151-v15-poster-ready-mobile.png) | ![V15 手机首页](screenshots/152-v15-home-mobile.png) |

| 手机 · 共建双路径面板 | 手机 · 点亮弹幕 |
| --- | --- |
| ![V15 手机共建面板](screenshots/153-v15-cobuild-panel-mobile.png) | ![V15 手机弹幕](screenshots/154-v15-light-danmaku-mobile.png) |

更多截图见 `screenshots/`（共 156 张，其中 01–55 为 V1–V5、56–75 V6、76–80 V7、81–87 V8、88–96 V9、97–107 V10 新增、108–116 V11 新增、117 V12 新增、118–125 V13 新增、126–138 V14 新增、139–154 V15 新增、155–156 V15.5 新增；108–117 已按 V12 挂饰版重新拍摄，圣诞树外观以 108–117 为准）：

- `01`–`23`、`30`–`46`：桌面总览、挂饰/查询/分享卡、作品树与排序、星愿弹窗与架子、社区年报与活跃伙伴墙、三步引导、加载三步、我的圣诞档案、故事与自动播放、手机端各场景；`24`（五幕第一幕）、`25`（暖金长图）、`26`（无挂饰空态）、`27`（只读足迹）、`29`（手机端第一幕）、`40`（极光蓝长图）为 V5 画面
- `47`–`55`：V5 新增——47 第二幕挂球、48 第三幕星愿、49 第四幕足迹证据、50 第五幕定义/实时预览、51 摘要海报 3:4、52 完整累计数据与分享、53–55 手机端第二/四/五幕
- `56`–`75`：V6 新增——56 带隐藏款印章封面、57 第五幕年度之最与年度颜色、58 第五幕实时预览、59 放映第五幕、60 放映终章、61 第一幕七类痕迹彩蛋、62 第三幕感谢对象四个动作、63 双人公开足迹对照、64 档案年报徽章、65–67 手机端放映/第五幕/双人对照、68–69 第 1/5 幕微卡片、70–71 关键词卡 1:1/4:5、72 年度感谢卡、73 双人对照卡、74–75 带隐藏款印章的年度长图与摘要海报
- `76`–`80`：V7 新增——76 桌面宽屏跨页第一幕、77 点亮进度条与全亮彩蛋、78 第五幕年度之最/实时预览左右页、79 放映厅年度色氛围、80 手机端封面印章
- `81`–`87`：V8 新增——81 第四幕证据卡样本百分位与样本口径、82 第五幕年度称号未揭晓、83 盖章后称号揭晓、84 实时预览里的年度称号、85–86 手机端第四幕百分位与称号揭晓、87 放映终章称号行
- `88`–`96`：V9 新增——88 第一幕「2026 的时刻」、89 第四幕证据卡换算行、90 已选定行的换算、91 第五幕导出区「预览年度藏品」按钮、92 桌面藏品预览弹层、93 放映数字滚动揭晓后、94–96 手机端时刻 / 换算 / 藏品弹层
- `97`–`107`：V10 新增（TRAE 官方风皮肤，对应当前构建）——97 首页桌面、98 图例面板、99 我的年报封面、100 第四幕证据卡、101 年度藏品预览弹层、102 放映厅、103 社区年报抽屉、104 手机首页、105 手机我的年报、106 年度长图 9:16、107 摘要海报 3:4
- `108`–`116`：V11 新增（圣诞树重构「午夜深林 · 香槟金」）——108 桌面无挂饰整树、109 桌面我的挂饰聚焦、110 手机无挂饰整树、111 手机我的挂饰、112 图例面板、113 点击树顶星卡片、114 听故事首章、115 点亮全树、116 作品树模式（以上 9 张已按 V12 挂饰版复拍）
- `117`：V12 新增——滚轮拉近的挂饰中景，礼盒（金色十字丝带 + 蝴蝶结）、苹果（果柄 + 叶片）、圣诞帽（白绒边 + 绒球）三种造型同框
- `118`–`125`：V13 新增（入馆问卷 / TRAE宝 主持 / 观展身份年报）——118 桌面问卷第一站、119 选中选项与判词、120 观展身份「？？？」揭晓页、121 身份结果「灵感造物家」、122 我的年报已解锁判词卡、123 我的年报锁定态「？？？」、124–125 手机端问卷与身份页
- `126`–`138`：V14 新增（终端启动 / 从 0 生长 / 社区共建）——126 桌面终端逐字启动、127 桌面终端数据就绪与入列输入框、128 回车后终端退场交给首访问卷、129 空雪地与第 1 束光、130 树自下而上生长中、131 长成瞬间的共建横幅、132 共建完成后的整树首页、133 `?report=me` 深链直达、134 手机终端就绪、135 手机首访问卷、136 手机空雪地生长、137 手机共建完成首页、138 问卷后打开年报（生长继续）
- `139`–`154`：V15/V15.1 新增（官方海报启动页 / 共建双路径 / 点亮弹幕，已按 V15.1 代码字符版重拍）——139 桌面海报逐字敲代码、140 桌面海报数据就绪与输入框（无日期、无奖品，精致代码树 + 代码帽 + 右侧 TRAE宝）、141 回车后终端提示并用代码逐行绘制圣诞树（绘制中）、142 绘制完成后亮灯退场、问卷页面接棒、155 终端退场亮光爆闪（转场中段）、156 问卷光圈展开（转场中段）、143 空雪地与第 1 束光、144 树已长成横幅（发帖 59 篇）、145 共建完成首页与顶栏徽章、146 共建双路径面板、147 面板内点亮后弹幕飘过、148 关闭面板后弹幕继续、149 Dock 再点亮一次 6 条弹幕同屏、150 点最新发帖聚焦对应苹果卡片、151 手机海报启动页、152 手机首页、153 手机共建面板、154 手机点亮弹幕

## 快速开始

环境：Node.js 22+（实测 v22.23.2 / npm 10.9.8），npm 源 npmmirror 可用。前端唯一新增运行时依赖为 `qrcode-generator@^2.0.4`（生成海报二维码，随 `npm install` 安装；`package-lock.json` 按项目约定视为构建产物不入库）。

```powershell
# 1. 安装依赖
npm install

# 2.（可选）重新生成离线快照 src/data/snapshot.json
npm run snapshot

# 2b.（可选，V8）重新采集年度公开样本 server/data/cohort.json（约 100 次公开 GET，4–5 秒）
npm run cohort

# 3. 构建生产包（npm run check = tsc --noEmit && vite build，一步完成类型检查与构建）
npm run check

# 4. 启动（静态页面 + /api 薄代理，默认 5178 端口）
npm start               # http://localhost:5178
# 换端口： $env:PORT=8080; npm start
```

开发模式（Vite + /api 中间件）：`npm run dev` → http://127.0.0.1:5173

## 目录结构

```
TraeXmasTree/
├── index.html                 # 入口（内联 SVG favicon、动态 description、OG/Twitter 分享元信息）
├── vite.config.ts             # Vite 配置 + 开发/预览中间件挂载 /api + three/react 拆包
├── server.mjs                 # 生产服务器：dist 静态托管（Brotli/gzip、immutable 缓存、安全头、路径边界）+ /api 薄代理
├── server/api.mjs             # 唯一后端逻辑：只读 forum.trae.cn 公开 JSON（含 /api/user-summary 白名单摘要 + V8 年度公开样本百分位/排名），内存缓存/并发合并 + 快照兜底 + 参数与头像域名校验
├── server/data/cohort.json    # V8 年度公开样本（npm run cohort 生成：1,986 行纯数值、无用户名、仅服务端读取）
├── public/og-cover.jpg        # 1200×630 分享封面（来源 screenshots/01-desktop-overview.png 裁切）
├── public/trae-ba/            # V13 TRAE宝 主持人立绘（host-ask / host-listen / host-think / host-cheer.png，ComfyUI 生成 1024×1024）
├── scripts/fetch-snapshot.mjs # 生成离线快照 src/data/snapshot.json
├── scripts/collectCohort.mjs  # V8 采集 forum.trae.cn 公开用户目录年度统计 → server/data/cohort.json
├── scripts/checkV14Flow.mjs   # 端到端回归：终端回车 → 问卷 5 题 → 身份揭晓 → 年报（需本地服务 + Edge）
├── scripts/shootV15.mjs       # V15.5 视觉/交互回归：占位 / 逐行绘制 / 亮光退场 / 问卷转场 / 共建弹幕，截图输出 screenshots/e2e
├── src/
│   ├── App.tsx                # 页面编排、状态（挂饰/外框/多颗星愿/档案/行为日志/年报主题/作品树搜索排序）、深链与 URL 同步、新投稿提醒、动态 meta、Esc
│   ├── styles.css             # V10「TRAE 官方风」设计系统（近黑 + 荧光绿 #32F08C + hairline + 扁平 6px 按钮）及 V1–V9 历史样式 + V4 引导 / 星愿架 / 外框 / 档案 / 主题 / 移动端三列 Dock + V13 问卷 + V14 终端启动 / 共建横幅 / 转场动效与响应式 + V15/V15.1 官方海报启动页 / 代码字符圣诞树与圣诞帽 / 点亮弹幕 / 共建面板
│   ├── styles-yearbook.css    # V5 五幕参与式年报 + V6 纪念册（封面/拍立得/票根/明信片/印章/放映/微卡片/双人对照/档案徽章）样式（在 main.tsx 紧随 styles.css 引入）
│   ├── types.ts               # 数据结构与 PickData（含 gift）/ OrnamentFrame / GiftMood / GiftStarState / ArchiveHistoryItem / YearJournal（含 V6 selectedCategory/yearColor/sealAt/sealVariant/visitedActs/microCards）/ YearColorId / UserSummary / V8 CohortDimStat·UserSummaryCohort / V9 StatOption.convert
│   ├── scene/TreeScene.ts     # Three.js 场景（V11 重构）：7 层冷杉底衬 + 针叶/灯串/金尘着色器 + InstancedMesh 礼盒 / 苹果 / 圣诞帽挂饰 + 3D 树顶星 + EffectComposer/UnrealBloomPass 后期 + 极光/光斑/礼盒 + 星愿星/外框徽章/故事机位/射线拾取/1080×900 截图；V14 新增 `uGrow` 从 0 生长时间线与 `startGrowth()`；移动端 PR≤1.5
│   ├── components/
│   │   ├── TreeCanvas.tsx     # 把 React props 同步进 TreeScene（含多颗 gift 与外框）
│   │   ├── Legend.tsx         # 「数据如何变成树」映射图例（inline SVG 图标），开关状态持久化
│   │   ├── WorksPanel.tsx     # 作品树面板：搜索 / 最新·最热排序 / NEW 高亮 / 无结果空态 / 列表
│   │   ├── OrnamentCard.tsx   # 头像球 / 树顶星 / 作品挂球 / 我的挂饰 / 圣诞星愿（第 N/M 颗）/ 外框徽章
│   │   ├── MyOrnamentModal.tsx# 双 Tab：挂上我自己（查询→预览→4 款外框→祝福）/ 为 TA 点一颗星（心意→祝福→星愿架）
│   │   ├── BootTerminal.tsx   # V15/V15.1 官方 Vibe Coding 海报式启动页（HTML/CSS 文本复刻：标题 + 代码圣诞帽 + tree.js 逐字 + 代码字符圣诞树，无日期 / 无奖品）；数据就绪后输入社区名称回车，亮灯退场接问卷（位于问卷之上，深链跳过）
│   │   ├── PosterCodeArt.tsx  # V15.1 海报代码字符素材：24×20 等宽字符冷杉（CodeTree）+ 字符圣诞帽（CodeSantaHat）+ TRAE 标识（PosterTraeLogo）
│   │   ├── CoBuildPanel.tsx   # V15 共建双路径面板：01 社区发帖（真实投稿挂苹果 + 最新 6 篇可点） / 02 页面点亮（点亮一次触发弹幕与计数）
│   │   ├── LightDanmaku.tsx   # V15 页面点亮弹幕层（forwardRef.fire：每次 3 条、8 泳道、最多 18 条、reduced-motion 不发射）
│   │   ├── Onboarding.tsx     # 首次访问三步引导（V4；V13/V14 起不再自动弹出，仅工具条「玩法」手动重看）
│   │   ├── EntryQuiz.tsx      # V13 首次进入全屏「入馆问卷」：TRAE宝 讲解员 + 5 站题目 + 跳过 + 「？？？」揭晓 + 观展身份结果；V15.5 起自动聚焦、Tab 焦点陷阱与关闭后焦点归还
│   │   ├── QuizVerdictCard.tsx# V13 年报里的 TRAE宝 判词卡（已解锁 / 未解锁锁定态）
│   │   ├── MyArchive.tsx      # 「我的圣诞档案」：挂饰 + 星愿 + 最近生成记录（V4）
│   │   ├── FrameGlyph.tsx     # 外框徽章 / FramedAvatar 头像 + 外框（V4）
│   │   ├── StoryOverlay.tsx   # 6 章故事导览 + 自动播放 / 暂停 / 重播 / 6 秒进度（V4）
│   │   ├── CommunityReport.tsx# 年报抽屉：社区年报 / 我的年报双 Tab（键盘 ← → / Home / End + aria-controls）
│   │   ├── PersonalReport.tsx # 「我的年报」：V6 纪念册五幕（痕迹/挂球/星愿/足迹/定义）+ 放映入口 + 年度之最五项 + 印章 + 微卡片/关键词卡/感谢卡/双人对照 + 只读 TA 足迹 + 空态/恢复占位；V8 样本百分位行与年度称号卡；V9 「2026 的时刻」闪回、换算行、年度藏品预览弹层（portal，Esc 只关弹层）
│   │   ├── YearCinema.tsx     # V6 年报放映模式（body portal，6 屏自动推进/暂停/调速/进度点/键盘 1–6、←→、Space、Esc capture）；V9 每屏数字 0→目标值滚动揭晓
│   │   └── SealBadge.tsx      # V6 2026 年报印章（standard / all-lit 隐藏款）
│   ├── lib/
│   │   ├── api.ts             # 前端数据层（失败回退快照；lookupUser 9 秒超时；fetchUserSummary 隐私/失败降级）
│   │   ├── format.ts          # 数字/时间格式化 + computeScale + daysSince
│   │   ├── yearbook.ts        # 年报派生计算：年度进度/圣诞倒计时、社区换算、秒级节奏、个人同行占比；V8 新增 cohortStatForStatKey（选项→样本百分位）与 buildYearTitle（年度称号 + 判词）；V9 新增 buildYearMoments（本机日志 4 个真实时刻）
│   │   ├── journal.ts         # V5 本机行为日志（到访/点亮/故事/作品/挂饰/星愿/卡片/年报）+ V6 `YEAR_COLORS` / `recommendYearColor` / 年度之最五字段 / 印章 / visitedActs / microCards；关键词候选与年度代表数字构建；V9 `buildStatConvert` 数值拟物换算（第 5 参传 overview.stats）
│   │   ├── frames.ts          # 4 款挂饰外框配置 + Canvas 2D 外框徽章绘制（V4）
│   │   ├── gifts.ts           # 4 种心意（配色/提示/默认祝福）
│   │   ├── persona.ts         # 社区人格（7 种 + 判词）
│   │   ├── story.ts           # 6 章故事（真实 stats、建站天数、圣诞倒计时与比例口径动态生成）
│   │   ├── shareCard.ts       # 1080×1440 分享卡/送星卡、1080×1920 年度长图、1080×1440 摘要海报 + V6 微卡片体系（4:5 每幕/感谢/对照、1:1 与 4:5 关键词卡、印章绘制）
│   │   ├── audio.ts           # playChime / playTwinkle / 八音盒 startAmbientMusic / stopAmbientMusic
│   │   ├── quiz.ts            # V13 问卷题库（5 题 × 4 选项）、6 种观展身份与判词、localStorage 读写、年报预填逻辑
│   │   └── cobuild.ts         # V14 社区共建：共建者名称、入列时间与去重后的本机共建足迹（join / quiz / ornament / gift:* / lights / story / report / share）
│   └── data/snapshot.json     # 离线快照（npm run snapshot 生成）
└── screenshots/               # 156 张验证截图（01–55 V1–V5；56–75 V6；76–80 V7；81–87 V8；88–96 V9；97–107 V10 TRAE 官方风；108–116 V11 重构后的圣诞树与交互回归（已按 V12 挂饰版复拍）；117 V12 挂饰中景；118–125 V13 问卷与专属年报；126–138 V14 终端 / 从 0 生长 / 共建；139–154 V15 官方海报启动页 / 共建双路径 / 点亮弹幕；155–156 V15.5 终端亮光退场 / 问卷光圈展开转场）
```

## 本地存储（全部只存在浏览器，不上传）

| key | 内容 |
| --- | --- |
| `trae-xmas-ornament-v2` | `{ username, blessing, frame }`，`frame` 为 `halo / snow / bell / bow` |
| `trae-xmas-giftstar-v1` | 星愿数组 `[{ id, username, blessing, mood }]`（最多 6 条，兼容旧版单对象） |
| `trae-xmas-legend-v1` | 图例展开状态 `'1' / '0'` |
| `trae-xmas-onboarding-v1` | 首次引导已读 `'1'` |
| `trae-xmas-history-v1` | 最近生成记录，最多 8 条 `{ id, label, at }` |
| `trae-xmas-journal-v1` | V5/V6 本机参与日志：到访日、点亮次数、故事章节、看过作品、挂球/星愿编辑次数、送出日期 `giftLog`、海报/卡片计数、年度关键词、代表数字、2027 寄语、最想感谢的人、海报主题、`lastJourneyAct` 与最近 40 条事件；**V6 新增** `selectedCategory`（年度板块）、`yearColor`（`aurora / gold / pine / dusk`）、`sealAt`、`sealVariant`（`standard / all-lit`）、`visitedActs`（已访问幕次）、`microCards`（微卡片/关键词卡/感谢卡/对照卡计数）；**V15 起** `litTreeCount` 同时作为「页面点亮」累计束光数，显示在顶栏徽章、共建面板与生长横幅；旧日志缺字段时自动回填，不补造旧星愿日期 |
| `trae-xmas-quiz-v1` | V13 入馆问卷结果：`{ version, completedAt, answers[], answeredCount, personaId, skippedAll }`，本地生成观展身份、判词与年报预填 |
| `trae-xmas-quiz-skipped-v1` | V13 整份跳过标记 `'1'`，之后进入不再自动弹问卷（仍可从工具条「问卷」重答） |
| `trae-xmas-profile-cache-v1` | V13 上次成功查询的本人公开资料缓存（`UserProfile`），上游偶发 502 / 慢响应时让年报即时呈现并后台刷新 |
| `trae-xmas-cobuild-v1` | V14/V15 社区共建：`{ version: 1, name, joinedAt, seeds, deeds: [{ id, label, at }] }`；`seeds` 始终等于去重后的 `deeds.length`，同一里程碑（`join` / `quiz` / `ornament` / `gift:<id>` / `lights` / `story` / `report` / `share`）只计一次；V15 每次页面点亮会把 `lights` 足迹的 label 更新为「点亮了第 N 束光」（累计束光数仍以 `journal.litTreeCount` 为准） |

## 后端接口（全部只读公开数据）

| 路由 | 上游 | 说明 | 缓存 |
| --- | --- | --- | --- |
| `GET /api/overview` | `forum.trae.cn/about.json` | 社区统计 + 12 位活跃用户头像（经 `/api/avatar` 同源代理） | 120s |
| `GET /api/tagged` | `/tag/138-tag/138.json` | `#圣诞VibeCoding` 投稿列表（最多取 30 条） | 45s |
| `GET /api/topic?id=` | `/t/{id}.json` | 单帖详情：发帖人头像/昵称、板块名 | 180s |
| `GET /api/user?name=` | `/u/{name}.json` | 社区昵称公开资料（加入天数/阅读小时/徽章/积分等） | 300s |
| `GET /api/user-summary?name=` | `/u/{name}/summary.json` | V5 公开足迹摘要（白名单：到访天数/读帖/逛主题/点赞/主题与回复数/被采纳解答/常逛板块 Top3/最常回复与点赞的人 Top3；隐藏统计返回 `{restricted:true, summary:null, cohort:null}`）；**V8** 同响应附带 `cohort: { sampleSize, collectedAt, periodLabel, dims: { 字段: { value, percentile, rank, sampleSize } } }`（与 `server/data/cohort.json` 年度样本比对；样本缺失为 `null`） | 300s（cohort 读取一次后内存缓存） |
| `GET /api/avatar?p=` | forum 头像路径 | 跟随 302 到 CDN，同源返回图片，避免 Canvas 被污染 | 24h（浏览器） |
| `GET /api/health` | — | 健康检查 | — |

> forum.trae.cn 的 JSON **没有 CORS 响应头**，所以必须由同源 `/api` 代理转发；代理失败时自动回退 `src/data/snapshot.json`（前端也会兜底）。
>
> 参数与安全：`id`/`tag`/昵称都有格式与长度校验；同一缓存 key 的并发请求只打一次上游；`/api/avatar` 只允许 `/user_avatar|letter_avatar_proxy|user_avatar_proxy|avatars/` 路径，最终地址必须是 `*.trae.com.cn` 或 `*.trae.cn` 的 HTTPS 地址且响应 ≤3 MB；错误码区分 400 / 404 / 502。

## 数据 → 视觉映射（`src/lib/format.ts` 的 `computeScale`）

| 社区数据 | 树上元素 | 数量公式 | 性能上限 | 2026-12-21 20:30 实测 |
| --- | --- | --- | --- | --- |
| 注册用户 `users_count` | 针叶粒子 | `round(n / 10)` | 26000 | 165,037 → 16,504（≈1:10） |
| 点赞 `likes_count` | 灯串光点 | `round(n / 100)` | 14000 | 624,152 → 6,242（≈1:100） |
| 主题帖 `topics_count` | 装饰球（InstancedMesh） | `round(n / 1000)` | 160 | 98,873 → 99（≈1:998） |
| 帖子+回复 `posts_count` | 雪花 | `round(n / 250)` | 9000 | 831,108 → 3,324（≈1:250） |
| 近 30 天活跃 `active_users_30_days` | 天空亮星 | `round(n / 100)` | 400 | 21,068 → 211（≈1:100） |
| 活跃用户列表 `users[0..11]` | 头像挂球 + 年报里的活跃伙伴墙 | 12 个 | — | 12 个 |
| `#圣诞VibeCoding` 投稿 | 金色作品挂球 | 每帖 1 颗 | 30 | 30 篇（实时） |
| 用户昵称查询 | 我的头像挂饰 | 1 个（localStorage 记忆） | — | 已实测 |
| 为 TA 点一颗星 | 星愿星（`localStorage` 记忆） | 最多 6 颗 | 6 | 已实测 |

图例、故事、社区年报里的数字与 3D 场景共用同一个 `computeScale`，改口径只改这一处。

## 验证

```powershell
npm run check             # tsc --noEmit 0 错误 + vite build 成功（Vite 7.3.8）
# V6 最终构建产物：index-BAtmexJe.js 278.02 KB（gzip 84.89 / br 67.48 KB）；react-iatO0Ots.js 216.52 KB（gzip 67.21 / br 58.06 KB）；
# three-DLET5p1I.js 499.43 KB（gzip 124.32 / br 102.35 KB）；index-rWyXEB11.css 100.85 KB（gzip 18.96 / br 16.29 KB，含 styles-yearbook.css）
# 服务端实测入口 JS br 传输 74.6 KB、CSS br 18.5 KB；/assets/* immutable 一年缓存，index.html no-cache
curl.exe -s http://localhost:5178/api/health
curl.exe -s http://localhost:5178/api/overview
curl.exe -s http://localhost:5178/api/tagged
curl.exe -s "http://localhost:5178/api/user?name=TRAE-%E5%B0%8F%E9%98%B3"
curl.exe -s "http://localhost:5178/api/user-summary?name=TRAE-%E5%B0%8F%E9%98%B3"
```

端到端与视觉回归（需先另开终端执行 `npm start` 启动 5178；依赖 `puppeteer-core` 调用本机 Edge，可用 `BASE_URL` / `EDGE_PATH` 覆盖，截图默认写入已忽略的 `screenshots/e2e/`）：

```powershell
npm run test:flow         # 终端回车 → 问卷 5 题 → 身份揭晓 → 年报，输出 AFTER_* 与 ERRORS []
npm run test:visual       # V15.5 视觉与交互回归，输出 BOOT_* / QUIZ_ENTERING / DANMAKU * 与 ERRORS []
```

已通过 Puppeteer + Edge 无头端到端验证（Console 0 error，脚本位于会话工作区 `e2e/`）：V2 全量、V3 年报、V3.1 交付核查 / 审查回归、V4 回归 **92/92**、V5 参与式年报 **39/39**、**V6 纪念册年报 37/37**、`audit-report-race`（`?report=me` 挂饰恢复竞态：1.2s 不闪空表单、4.7s 正确进入年报）、`check-delivery`（含 `/api/user-summary` 参数校验、白名单字段与实测返回）全部通过。V6 实测覆盖：

- 老日志迁移与封面：缺 V6 字段的旧 journal 自动补齐；纪念册封面、年度颜色 chip、`?report=me` 初始化正常；第五幕默认「年度代表数字 · 加入社区 N 天（默认）」口径一致
- 第一幕彩蛋：七类痕迹逐个点亮，全部点亮后出现 `.trace-easter` 隐藏彩蛋提示；`visitedActs` 记录已访问幕次
- 年度之最五项：年度板块 chips（公开足迹 Top3）、年度颜色 4 chips（含「炉火金 · 数据推荐」标记）、切松针绿后选中态与持久化正确；五项 `.annual-picks` 汇总、预览与海报同步；刷新后恢复
- 印章与隐藏款：第一幕七类全亮 → 第五幕 `.seal-ready` 提示隐藏款 → 盖章得到 `sealVariant='all-lit'`（`.seal-badge.seal-all-lit`）；标准款路径单独走通（先盖章为 `standard`，之后全亮显示「升级为全亮隐藏款」并可升级）；封面、档案 `.archive-badges` / `.archive-seal-row` / `.archive-seal-tag` 同步
- 物料导出：第 1 幕 / 第 5 幕微卡 1080×1350；关键词卡 1:1 1080×1080 与 4:5 1080×1350（7 字自定义关键词完整显示无省略号）；年度感谢卡 4:5；双人对照卡 4:5（三栏不重叠）；带隐藏款印章的长图 1080×1920 与摘要 1080×1440（板块/颜色/页脚/印章不压字、不越框）；`microCards` 与 `yearReports` 计数分离
- 放映模式：打开定位当前幕、暂停后不推进、速度切换到「快 2.5s」自动走到终章、进度点/数字键/←→/Space 控制；`Esc` 只关放映不关年报；终章导出按钮与「回到编辑」可用
- 感谢卡与双人对照：第三幕选定感谢人后四个动作均可点；生成感谢卡；邀 TA 复制邀请文案含 `?report=me`；查看 TA 的公开足迹后返回仍保留感谢对象；`#year-compare` 空输入 / 自己 / 查无此人 / restricted 降级；正常对照展示 8 行 `.compare-row` 与 16 条 bar，生成对照卡
- 移动端 390×844：第五幕（年度之最 + 预览印章避让）、放映模式、双人对照三屏均无横向溢出
- 回归复跑（最新构建）：`run-v6` **37/37**、`run-v5` **39/39**、`run-v4` **92/92**、`run-v3` 退出码 0（`errors: []`）、`run-v2` 无 FAIL（尾部 2 条为 mock 500 预期资源日志）、`run-audit` 各 true / `errors: []`、`audit-report-race` early/late 均恢复「我的年报」、`check-delivery` `ALL DELIVERY CHECKS PASSED`（live summary `daysVisited=281` / `postsReadCount=37767`）

V11 圣诞树重构实测（2026-12-22，`npm run check` 通过：`index` JS 303.63 KB（gzip 93.49）、`three` 564.51 KB（gzip 142.63，含 postprocessing + RoomEnvironment）、`react` 221.72 KB、CSS 129.32 KB；Puppeteer + Edge，Console 0 error）：

- 桌面 1440×900：无挂饰整树（七层冷杉裙摆、三股香槟金灯带、宝石挂球、立体金星 + 柔光、雪地暖池与礼盒完整入画）；带挂饰时聚焦我的挂饰，头像球 / 外框 / 灯带正常
- 手机 390×844：无挂饰与带挂饰状态都能看到整树与树顶星，聚焦挂饰不再贴脸特写，无横向溢出
- 交互回归：点击树顶星命中 `{kind:'star'}` 并弹出「树顶星 · 点亮 2026 / Merry Christmas, Vibe Coder」；点亮全树爆发 + toast；听故事首章机位；作品树面板开关；图例文案与映射不变
- 导出回归：`?report=me` → 年度藏品预览 → 下载年度长图 9:16（1,658,179 B）与摘要海报 3:4（1,369,579 B），`capture()` 经 composer 输出正常

V15.1 官方海报启动页修订实测（2026-12-22，`npm run check` 通过：`dist/index.html 2.16 kB`、`index` CSS 192.55 kB（gzip 37.78）、`index` JS 357.88 kB（gzip 111.99）、`react` 221.72 kB（gzip 68.98）、`three` 570.02 kB（gzip 144.08）；脚本 `scripts/shootV15.mjs`，Console 0 error、`ERRORS []`）：启动页 `.boot-date` 与 `.poster-prize` 均不存在，`.code-tree` 20 行、`.code-santa` 就位（桌面 105×61px，右缘与标题齐平），点亮后 `.code-tree.is-lit` 生效；桌面 1440×900 无 `overflowX / overflowY`，手机 390×844 海报高约 605px、代码树 132×181px 可见且无横向溢出；16 张回归截图已覆盖归档 `screenshots/139–154`。

V15 官方海报启动页 / 共建双路径实测（2026-12-22，`npm run check` 通过：`dist/index.html 2.16 kB`、`index` CSS 189.83 kB（gzip 37.18）、`index` JS 362.67 kB（gzip 114.02）、`react` 221.72 kB（gzip 68.98）、`three` 570.02 kB（gzip 144.08）；脚本 `scripts/shootV15.mjs`，Console 0 error、`ERRORS []`）：

- 海报启动页（桌面 1440×900）：进入先显示 `.boot-terminal.poster-boot`，`Vibe Coding` 标题与像素圣诞帽、`12.21–12.25`、`tree.js` 三行逐字敲出（03 行 `is-on` 高亮 + 进度线）、SVG 像素树与活动奖品同屏；数据与场景就绪后日志输出真实统计（165,264 位伙伴 / 99,104 个主题帖 / 628,204 次点赞、`#圣诞VibeCoding` 59 篇、16,526 片针叶 / 6,282 盏灯 / 99 件挂饰），输入框解锁、`overflowX:false` / `overflowY:false`
- 入场衔接：输入 `TRAE-小阳` 回车 → `.is-submitted` + `.is-leaving` 亮灯退场 → 620ms 后终端卸载、首访问卷接棒 → 跳过问卷后空雪地开始从 0 生长；`trae-xmas-cobuild-v1` 写入 `join` 与 `seeds:1`；长成横幅与顶栏徽章统一显示「社区发帖 59 篇 / 发帖 59 · 点亮 0」；`?report=me` 深链仍不出现启动页并直接打开年报
- 共建面板：点击顶栏 `.cobuild-pill` 打开面板，两张卡分别为「01 社区发帖 59 篇」（去社区发帖 / 看活动规则 + 最新 6 篇真实投稿）与「02 页面点亮 0 次」；点最新投稿后关闭面板并聚焦对应作品苹果卡片（「作品苹果 · 第 1 颗 / 视频_星落森林」）
- 点亮与弹幕：面板内点「点亮一次（弹幕飘过）」→ 生成 3 条弹幕（「TRAE-小阳」点亮了第 1 束光 / 2026，愿每一片针叶都发光 / 社区发帖长成苹果，页面点亮汇成灯串），面板计数 0→1，`journal.litTreeCount=1`，Toast「圣诞快乐，你已点亮第 1 束光！」；关闭面板后从 Dock 再点亮一次 → 累计 6 条弹幕同屏、`litTreeCount=2`、徽章「发帖 59 · 点亮 2」
- 手机 390×844：海报启动页内容高约 643px 一屏完整、像素树与输入框 / 回车按钮完整可见、`overflowX:false`；回车 → 问卷 → 跳过 → 生长 → 完成态 `hudDone:true`、徽章 59 篇；共建面板单列两卡完整可见，点亮弹幕 3 条且无横向溢出
- 降级与边界：`prefers-reduced-motion` 下海报启动页禁用逐字 / 呼吸 / 亮灯缩放动画（退场 0.18s 淡出），弹幕层不发射并隐藏；社区发帖数 ≠ 接口单页返回条数（59 vs 30）时统一取 `tag.topicCount`，避免徽章 / 横幅 / 面板数字不一致

V14 终端启动 / 从 0 共建生长实测（2026-12-22，`npm run check` 通过：`dist/index.html 2.16 kB`、`index` CSS 168.62 kB（gzip 33.02）、`index` JS 344.55 kB（gzip 107.70）、`three` 570.02 kB（gzip 144.08）、`react` 221.72 kB；脚本 `shoot-v14.mjs` 与 `check-v14-flow.mjs`，两套回归 Console 0 error、`ERRORS []`）：

- 终端启动（桌面 1440×900）：进入先显示 `.boot-terminal` 且输入框禁用、命令逐字出现；数据与场景就绪后日志依次输出真实数字（165,255 位伙伴 / 99,068 个主题帖 / 628,136 次点赞、16,526 片针叶 / 6,281 盏灯 / 99 件挂饰），输入框解锁并聚焦；输入 `TRAE-小阳` 回车 → 提交态显示「共建者『TRAE-小阳』已入列」，`trae-xmas-cobuild-v1` 写入 `seeds:1` 与 `join` 足迹，终端断电退场后首访问卷接棒
- 从 0 生长：跳过首访问卷后立即出现「社区共建中」横幅，空雪地状态下无整树 / 作品苹果 / 挂饰 / 树顶星（仅雪地、天空与地面礼盒）；约 1.5s 后树体自下而上长出，3.4s 左右整树与树顶星完整入画并切到标准机位；完成态横幅显示「树已长成 · 已添 1 束光 · 共建者『TRAE-小阳』· 与 165,255 位伙伴一起点亮 2026」，3.8s 后自动退场；顶栏徽章显示「TRAE-小阳 +1 束光」
- 完整问卷路径：终端 → 问卷 5 题 → 「？？？」揭晓 → 身份「灵感造物家」→ 进入年报，生长在后台启动；随后遮罩移除、`trae-xmas-cobuild-v1` 中 `join / quiz / report` 三条足迹依次累计为 3 束光，徽章悬停标题列出完整足迹
- 刷新与深链：普通刷新终端再次作为加载动画出现且首访问卷不再弹出；`?report=me` 直接打开「我的年报」，不出现 `.boot-terminal`、不出现生长横幅，完整树不被重置
- 手机 390×844：终端卡片高约 630px 完整位于一屏内、输入框与回车按钮可见、无横向溢出；回车 → 问卷 → 跳过 → 生长 → 完成全链路 `overflowX:false`，首页树顶星与整树完整入画，顶栏「小阳 +1 束光」与完成横幅不遮树
- 降级与兼容：`prefers-reduced-motion` 下终端退场改为快速淡出、生长直接呈现整树并禁用动画；WebGL 初始化失败时跳过生长；问卷重答结束不二次生长；导出分享卡在生长中调用 `capture()` 会临时按完整树渲染

V13 入馆问卷与专属年报实测（2026-12-22，`npm run check` 通过：`index` JS 332.62 KB（gzip 103.64）、`three` 570.02 KB（gzip 144.08）、`react` 221.72 KB、CSS 153.63 KB（gzip 29.84）；脚本 `shoot-v13.mjs`，Console 0 error、`ERRORS []`）：

- 首次访问（桌面 1440×900）：先出现全屏问卷（`.quiz-mask`），第一站 `.quiz-station`「入馆第一站 · 初见」+ 气泡问题 + 4 个选项；选中后选项高亮、TRAE宝 气泡出现判词，「下一站」可用；跳过 Q3 显示安静路过判词；5 题后进入「？？？」揭晓页（统计 4 答 · 1 跳过），揭晓为「灵感造物家」及完整判词
- 专属年报接入：点「查看我的专属年报」直接打开「我的年报」且不叠 Toast；无挂饰空态出现已解锁判词卡；有挂饰本人年报右栏顶部出现已解锁 `year-quiz-card`，封面出现「2026 观展身份 · 灵感造物家」标签；未答问卷时显示锁定态 `is-locked`（灰化立绘 +「？？？」+ 去答题按钮）
- 跳过与持久化：首次点「先跳过问卷，直接进树」→ 问卷关闭、旧三步引导兜底、写入 `trae-xmas-quiz-skipped-v1=1`；刷新后不再弹问卷（脚本改为仅首个文档清空存储后验证 `quizBack:false`）
- 手机 390×844：首题单列、无横向溢出、一屏内完整呈现（`stageScroll 720/720`）；身份结果页无横向溢出（`791/791`）；顶栏右侧动作在答完后变为「进入圣诞树」
- TRAE宝 立绘：`host-ask / host-listen / host-think / host-cheer` 全部由本机 ComfyUI Qwen-Image-2.1 工作流生成并目检，方盒机器人造型、青白菱形眼、深黑棚拍背景与绿色轮廓光一致；图片加载失败自动降级为 CSS 方盒机器人
- 韧性回归：上游 `/api/user` 偶发 502 时，已缓存本人资料的访问者直接进入完整年报，不再停留在「正在找回你的挂饰…」

V12 挂饰改版实测（2026-12-22，`npm run check` 通过：`index` JS 306.24 KB（gzip 94.54）、`three` 570.02 KB（gzip 144.08）、`react` 221.72 KB、CSS 129.32 KB；Console 0 error）：

- 桌面 1440×900 整树与滚轮中景：礼盒（红 / 深林绿 / 香槟金 / 午夜蓝 / 酒红 / 象牙白 + 金色十字丝带与蝴蝶结）、苹果（红 / 深红 / 青 / 金 + 果柄叶片）、圣诞帽（红帽身 + 白绒边 + 绒球）三类清晰可辨、分布均匀，无悬浮错位
- 手机 390×844：三类挂饰仍可辨认，整树与树顶星完整入画，无横向溢出
- 图例面板：行名「圣诞挂饰 · 主题帖」+ 礼盒线稿图标 + 脚注「礼盒 / 苹果 / 圣诞帽 = 主题帖」；「点亮全树 / 作品树 / 听故事 / 点击树顶星 / 我的挂饰」交互回归 0 error；作品树模式下挂饰材质同步变淡
- 导出回归：长图 9:16（1,658,179 B）与摘要海报 3:4（1,369,579 B）下载正常

V5 实测覆盖（保留）：

- 五幕参与式全流程：第一幕 7 类本机痕迹逐个点亮；第二幕就地换「铃铛」外框 + 改祝福（localStorage、徽章、日志同步）；第三幕改 Fire 星愿祝福、标记「年度最想感谢」、打开/关闭送星弹窗后回到第三幕且状态不丢（旧星愿显示「更早之前」）；第四幕 summary 证据（281 天 / 37,766 帖 / 常逛板块 / 最常回复 / 被采纳解答）并选「在社区出现过 281 天」为代表数字；第五幕关键词候选 → 自定义「雪夜赶路人」→ 2027 寄语 → 暖金实时预览
- 导出与分享：摘要海报 1080×1440、年度长图 1080×1920（PNG 头校验尺寸、体积 >300KB、页脚与二维码在边框内）；日志计数 +2；复制晒年报文案含关键词、代表数字、2027 寄语、`#圣诞VibeCoding` 与 `?report=me`；移动端模拟 coarse pointer + `navigator.share` 调起系统分享（PNG File + 文案）
- 非本人 / 空态 / 降级：只读「Fire 的 2026 社区足迹」无导出与分享区、点「为 TA 点一颗星」自动预填并展示已有星愿更新提示、关闭后恢复同一只读页；无挂饰 `?report=me` 主 CTA 挂饰 + 表单，输入自己昵称仍只读；summary 隐私受限与 503 时分别显示提示并退回本机痕迹证据
- 移动端 390×844：五幕逐幕检查无横向溢出（抽屉与 `report-body`），移动端五幕均正常渲染；保留 V4 全部 92 项回归（引导、加载三步、外框、星愿架、故事自动播放、作品树搜索排序/新投稿、深链、移动端 Dock 与档案）

详见 `TRAE复刻流程总结.md`。

## 部署

- **Node 主机（推荐，全功能）**：`npm ci && npm run build && PORT=8080 node server.mjs`（`server.mjs` 自带 Brotli/gzip 与长缓存，也可配 pm2 / Nginx 反代 / 安全组放行）
- **纯静态托管（降级可用）**：先 `npm run snapshot` 再 `npm run build`，上传 `dist/`；没有 `/api` 时页面自动用离线快照展示，实时刷新/昵称查询/作品树实时抓取不可用
- 部署到固定域名后，把 `index.html` 里 `og:image` / `twitter:image` 的 `/og-cover.jpg` 改成带域名的绝对地址（多数社交平台抓取预览只认绝对 URL）
- 数据仅来自 TRAE 社区公开页面，只读、低频、带缓存；请勿高频请求

## 合规说明

- 仅用于 2026 TRAE 社区「圣诞一起 VibeCoding」活动投稿演示
- 头像/昵称均来自 forum.trae.cn 公开页面；「我的挂饰」「星愿架」「我的圣诞档案」「参与式年报本机日志 `trae-xmas-journal-v1`」只保存在用户本机 `localStorage`，不上传、不通知对方；`/api/user-summary` 只转发公开摘要并只映射白名单字段