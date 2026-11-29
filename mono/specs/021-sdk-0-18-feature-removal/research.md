# 021 · 依据

- 2026-11-29 实机：`paseo --version` 与 daemon 均为 `0.18.1`；npm `npm view @getpaseo/plugin version` 为 `0.18.1`。
- 部署文档 https://paseo.sh/docs/plugins/reference.md ：
  - `addTheme` 的 `sidebar` 与五个覆盖字段要求 Paseo `>=0.16.0`，本规格统一以已安装最新运行时 `0.18.1` 为最低版本。
  - `server.registerSettings()` 返回 `read()` / `subscribe()`；订阅在成功保存、重置或迁移后收到 ready 值。
  - `useSettings()`、`SettingsSection` / `SettingsCard` / `SettingsSwitch` 分别来自 `/client` 和 `/client/ui`。
- 部署迁移文档 https://paseo.sh/docs/plugins/migration.md ：运行时入口、hooks、UI 组件与 shared helper 的导入边界保持现行契约。
- 本地参考仓库 `../paseo` 为 `1ff119dc2a42825e7fdc46c504b6ccee52a4f8be`，package 为 `0.17.4`，落后于实机；API 结论以部署文档及 npm `0.18.1` 为准，不把该 checkout 当作 0.18 源码证据。
- 宿主源码 `packages/app/src/components/provider-diagnostic-sheet.tsx` 已不再包含旧适配器依赖的 `provider-settings-sheet` / `data-pmono`；模型 UI 随用户要求整体删除，不再维护脆弱的 DOM 注入。
- 布局适配仍属于宿主界面 DOM 定制；当前 SDK 没有替换这些导航、分割线和 Composer 原生布局的公开贡献点。保留其独立设置与清理恢复，不把它包装成新的官方 API。
