# Plan

## 数据与动作

`client/agent-picker.ts` 在命令提交时使用公开 `ctx.paseo.agents.list()` 分页读取未归档目录，按 workspace、当前 ID 和 background 过滤。列表只在命令提交时读取，不增加长期订阅。

`shared/agent-command.ts` 保持无 React / RPC 依赖：从目录快照构建选项、解析参数、生成插入文本。picker entry 只携带展示信息与目标 ID，不伪造 `AgentControl`。

## 复用 picker

把 `client/picker.tsx` 的 `run` 参数从 `AgentControl` 改为 `PickerLeaf`：现有命令在 runner 中读取 `entry.control`，`/agent` 的 runner 读取目标 ID。popover、sheet、键盘、Escape 和关闭清理保持原实现。

```text
/agent
  → 读取并过滤 agent 目录
  → picker.show(target, plan, insertRunner)
  → 选择 PickerLeaf
  → client.composers({ agentId: 当前 agent })
  → insertText(`paseo agent id: ${目标 ID}`)
  → focus()
```

无参数但目录为空时仍打开带禁用空态行的 picker。带参数时复用 `requireOption` 匹配，成功直接插入，失败沿用现有 toast 错误反馈。
