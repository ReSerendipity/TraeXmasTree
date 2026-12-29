# TraeXmasTree 归档索引（仓根 `_archive/`）

> 建立于 2026-12-29。归档区按治理规范 §12.1/§13.1 Q3 使用仓根 `_archive/`（下划线前缀＝非活动区）。

## 归档对象

| 文件 | 原路径 / 性质 | 说明 |
|---|---|---|
| [`README.internal.reconstructed.md`](README.internal.reconstructed.md) | 原 `local/README.internal.md` 的重建版 | 原件被 `.gitignore` 排除、从未入库，本地目录清理后无备份；本文件依据归档时仓库内容重建，**不是原文**，仅作维护背景留存。 |

## 未归档 / 丢失说明

| 对象 | 处理 |
|---|---|
| `local/README.internal.md`、`AGENTS.md`、`local/hooks` 等本地上下文 | 仅本地保留、不入库，已随本地目录删除且无备份；除本重建说明外未伪造原文。 |
| `node_modules/`、`dist/` 等依赖与构建产物 | 不入库，可由 `npm ci && npm run build` 重建。 |