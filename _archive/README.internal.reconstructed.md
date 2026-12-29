# TraeXmasTree 内部维护说明（重建版）

> 归档日：2026-12-29 ｜ 原路径：`local/README.internal.md` ｜ 性质：原文件从未入库且本地目录已删除，本文件依据归档时仓库内容重建，**不是原文**，仅作历史与维护背景留存。

## 1. 项目定位与状态

- 基于 TRAE 社区真实数据的 3D 粒子圣诞树（V19 为当前版本），技术栈 React 19 + Vite 7 + TypeScript 5.6 + three 0.180 + qrcode-generator 2.0.4。
- 公开仓库，已于 2026-12-29 归档（只读）；默认分支 `main`。
- 主要文档：根 `README.md`（约 109 KB，含完整变更记录与 V19 行为说明）；`TRAE复刻流程总结.md`（约 367 KB，复刻与复盘过程）；`docs/superpowers/plans/`、`docs/superpowers/specs/`（阶段设计/计划）。
- 入口与结构：`src/App.tsx` 管状态、弹层、祝福墙与灯串交互；`src/components/*` 为 HUD/表单/弹窗；`src/lib/*` 管查询、故事、分享、共建、祝福墙、礼盒与许愿签；`src/scene/TreeScene.ts` 为 3D 粒子树；`src/data/snapshot.json` 为断网降级用的离线数据；`server.mjs` 提供静态资源与 API，`server/api.mjs` 代理官方论坛，`server/wall.mjs` 为雪地信箱存储，`server/data/cohort.json` 为物化名单。

## 2. 命令与部署

```powershell
npm ci                # 或 npm install
npm run dev           # http://127.0.0.1:5173
npm run check         # tsc --noEmit && vite build
npm start             # 构建后起生产服务 http://localhost:5178
npm run snapshot      # 拉取并写入离线快照 src/data/snapshot.json
npm run cohort        # 重新汇总 server/data/cohort.json
npm run test:flow     # 验证 V14 真实流程
npm run test:visual   # 生成 V15 视觉截图
```

- Node 主机完整部署：`npm ci && npm run build && PORT=8080 node server.mjs`；需 HTTPS 反向代理，`server.mjs` 会按主机名选择 `dist/` 或 `server/` 内的静态资源。
- 纯静态降级：`npm run snapshot` 后 `npm run build`，只上传 `dist/`；页面会走构建内置的离线快照，但无 `/api/*` 与雪地信箱。
- 健康检查：`curl http://localhost:5178/api/health`（静态模式无此接口）。

## 3. 数据链路与约束

- 官方论坛 `forum.trae.cn` 无 CORS 响应头，必须由同源 Node 服务代理；`/api/query` 只透传白名单筛选参数，避免把官方接口当前只回前 500 条的限制当作筛选缺陷重复修。
- 雪地信箱当前是 `server/wall.mjs` 的进程内 mock，重启即清空；设置 `WALL_BASE_URL` 与 `WALL_TOKEN` 时改为代理外部持久化接口，未设置时保持本地可玩。
- 本地进度、愿望与分享状态使用浏览器 localStorage，清理站点数据会重置；不要在前端写入任何令牌或账号凭据。
- `screenshots/` 内 164 张截图随仓库入库（约 125.6 MB），属于视觉回归与过程证据，不要清理；仓库 remote 约 131 MB。

## 4. 归档前验证与缺失说明

- 归档前在干净部分克隆（sparse checkout `src public server scripts docs .github`）验证：`npm install` 约 39s、161 个包；`npm run check` 通过（Vite 7.3.8，产出 10 个文件、约 3993.4 KB）；未执行真实论坛写操作。
- 原 `local/README.internal.md`、`AGENTS.md`、`local/hooks` 等本地上下文本未入库，已随本地目录删除，无法恢复；本文件仅保留可由仓库内容证实的事实。
- 归档后仅作只读查阅；需要继续开发时先解除归档并更新治理台账。