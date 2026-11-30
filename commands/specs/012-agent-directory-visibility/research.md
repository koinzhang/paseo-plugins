# Research

版本锚点：Paseo 源码 `1ff119dc2a42825e7fdc46c504b6ccee52a4f8be`，本机 CLI `0.18.1`。

- Activity `client/workspace/panel.tsx` 的主列表来自本地 `usage.agents` 注册表，`useWorkspaceAgentStatuses` 用宿主目录补充状态与归档；不是已打开 tab 列表。
- Activity `client/agent-directory.ts` 用 `includeArchived: true` 分页读取 live + persisted，目录订阅只负责实时性。
- Activity `client/workspace/constants.ts` 的 `matchesAgentFilters` 明确把 closed 作为可选生命周期，且 `archivedAt` 单独决定归档。
- Activity `client/use-workspace-agent-statuses.ts` 注释明确：目录快照是权威状态，host UI cache absence 不是生命周期事件。
- Paseo `server/agent/directory.ts` 的目录由 `manager.listAgents()` 与 `agentStorage.listActive()` 合并，是否打开 session 不是收录条件。
- 因此 009 的 `status !== "closed"` 条件会错误排除未打开的持久化 agent；本任务将其移除，但保留归档过滤。

## 验证（2026-11-30）

- `npm run typecheck` 通过，`npm test` 82 项通过；新增 closed 过滤与参数匹配覆盖。
- `paseo plugin reload commands` 成功，`paseo plugin ls commands` 为 running，日志包含最新 `Plugin ready`。
- Paseo Web 同一 workspace 的 `/agent` 实测显示 `tenpaygo app 客调起收银台后，有超时逻辑吗？`，副标题为 `codex · closed · 7bea7a50-cbbc-4653-b81a-74db0b925927`。
- 点击该 closed agent 后 popover 关闭，composer 精确插入 `paseo agent id: 7bea7a50-cbbc-4653-b81a-74db0b925927`，焦点回到输入框；未打开目标 session、未发送消息，测试草稿已清空。
