# Commands specs

| 编号 | 目录 | 主题 | 状态 |
|---|---|---|---|
| 001 | [`001-agent-commands`](./001-agent-commands/) | `/model` `/effort` `/profile` `/mode` `/feature` `/rename` `/cancel` 控制当前 agent | 已实现 |
| 002 | [`002-command-settings`](./002-command-settings/) | Settings 页逐个开关 slash command 并说明用途 | 已实现 |
| 003 | [`003-resend-command`](./003-resend-command/) | `/resend` 原样重发当前会话最近一条用户 prompt | 已实现 |
| 004 | [`004-rename-targets`](./004-rename-targets/) | `/rename` 默认改当前 tab，`-w` 改 workspace | 已实现 |
| 005 | [`005-composer-runtime-controls`](./005-composer-runtime-controls/) | `/model` `/effort` `/mode` 改用公开 Composer 设置 API | 开发中 |
| 007 | [`007-picker-escape`](./007-picker-escape/) | 桌面 picker 的 Escape 只关闭菜单，不触发全局 agent interrupt | 开发中 |
| 006 | [`006-profile-options-compatibility`](./006-profile-options-compatibility/) | `/profile` 优先读取新版 `options`，保留旧 `featureValues` 与现有 server RPC 兼容 | 已实现，类型检查与完整测试通过 |
| 009 | [`009-agent-id-command`](./009-agent-id-command/) | `/agent` 选择同 workspace agent 并插入 paseo agent id | 已实现，类型检查、81 项测试与真实浏览器验收通过 |
| 012 | [`012-agent-directory-visibility`](./012-agent-directory-visibility/) | `/agent` 包含未打开的 closed agent，按目录而非 tab 缓存读取 | 已实现，类型检查、82 项测试与真实 closed agent 验收通过 |
| 013 | [`013-picker-width-feedback`](./013-picker-width-feedback/) | 修复 picker 显式宽度与 onLayout 回写造成的逐帧收缩 | 已实现，84 项测试与真实宽度/点击验收通过 |
| 010 | [`010-picker-anchor-position`](./010-picker-anchor-position/) | 桌面 web picker 使用实测图标位置，避免遮住 pill 顶部 | 已实现，类型检查、82 项测试与真实 Web 验收通过 |
| 011 | [`011-autocomplete-immediate`](./011-autocomplete-immediate/) | 选中插件 slash 补全项后立即执行命令 | 开发中 |

规则同仓库根 `AGENTS.md`：先改 spec / plan 再改代码；每完成一个 task 在 `tasks.md` 勾选并写验证方式；新功能点新开编号目录。
