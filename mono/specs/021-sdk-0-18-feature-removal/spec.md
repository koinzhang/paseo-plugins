# 021 · SDK 0.18 升级与功能收敛

## 目标

- 将 Mono 的开发 SDK 与最低 Paseo 版本升级为 `0.18.1`，采用当前官方主题调色板和设置订阅接口。
- 删除全部会话时间线改动：不再注册 timeline transformer，不再提供 Hide Thinking 设置。
- 删除全部模型管理 UI：不再注入 Provider 模型开关、过滤模型列表或改写模型数量，也不保留对应设置和 RPC。
- 保留 Mono Dark / Mono Light、设置页和现有 Web 布局精简行为。

## 非目标

- 不改变其他插件的 SDK 版本或功能。
- 不新增 timeline、模型管理或宿主 DOM 注入能力。
- 不因删除模型管理而移除模型选择器、搜索框和 Provider 行的普通分割线精简。
- 不发布 npm、不提交或推送 Git。

## 验收

- `npm run typecheck`、`npm test` 通过，浏览器回归覆盖保留的 Web 布局适配。
- 源码不再引用 `addTimelineTransformer`、`hideThinking`、`model-visibility-*`、`MODEL_VISIBILITY_SETTINGS` 或 `models.host`。
- `paseo plugin ls mono` 显示本地源码安装且状态为 `running`，插件日志无初始化错误。
- 设置页只包含 Layout、Composer、Voice buttons 三组共六个开关。
- 实际 Provider 详情无 Mono 注入开关；不再注册 timeline transformer，后续在可读 Thinking 会话中确认宿主默认展示。
