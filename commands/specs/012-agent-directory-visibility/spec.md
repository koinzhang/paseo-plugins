# 012 `/agent` 覆盖未打开的 agent

## 问题

009 在客户端排除了 `status === "closed"`。远程 host 上已创建但未打开的持久化 agent 通常正是 closed，因而 `/agent` 看不到它们。Activity 的 Workspace Agents 已证明：未打开不等于归档，closed 也是可展示的生命周期状态。

## 目标

`/agent` 按宿主目录列出当前 workspace 的可见 agent，包括尚未打开、状态为 closed 的 agent。归档、background 和 internal 仍然排除。

## 方案

- 复用 Activity 目录读取口径：`agents.list({ filter: { includeArchived: true } })` 分页读取 live + persisted 目录。
- 插件端按 `archivedAt` 排除归档，而不是在查询阶段限制目录内容。
- 不再按 `status` 排除 closed；不读取 tab 缓存，不要求目标 agent 的 session 已打开。
- 保持按需读取，不引入 Activity 的长期目录订阅、15 秒轮询和本地注册表；本次选择只需要打开命令时的一致性快照。

## 验收

- [x] closed、未打开的远程 agent 出现在选项中，并显示 closed 状态。
- [x] 当前 agent、其他 workspace、归档、background、internal 仍被排除。
- [x] 参数匹配同样能选中 closed agent。
- [x] spec、README、typecheck、完整测试和插件 reload 通过。
