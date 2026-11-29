# 021 · 任务

- [x] 更新 SDK、manifest 与当前主题／设置接口。验证：`@getpaseo/plugin` 与 `requirements.paseo` 为 0.18.1，使用扩展调色板和设置句柄订阅。
- [x] 删除时间线和模型管理实现、设置、RPC 与专属测试。验证：对应源码已删除，模型管理不再注册。
- [x] 更新保留功能的文档、规格索引与回归测试。验证：README / CHANGELOG 不再宣称已删除功能；Chromium 覆盖导航、边框、语音、附件、context 圆环及清理恢复。
- [x] typecheck、单元测试、浏览器回归、安装重载与实际 UI 验收。验证：14 项单元测试通过；mono running；实际六个设置开关、双主题、Provider 详情无模型注入。Thinking 的可读历史未获取：归档会话报 history refresh 失败，CLI 又提示 Claude provider 不可用，未反归档或启动新任务。
- [x] 修正客户端设置首读跨进程回归。验证：关闭 Hide empty context meter，重载 mono 后不再打开设置页，刷新实际 workspace，空 context 圆环保持显示且未标记 `data-mono-empty-context`；随后恢复开关。
