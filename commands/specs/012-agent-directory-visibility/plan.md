# Plan

```text
宿主 agents.list(includeArchived: true) 分页
  → live + persisted 快照（不要求已打开 tab）
  → 同 workspace + 非当前 + 非归档 + 非 background/internal
  → closed 也保留
  → /agent picker 或参数匹配
```

Activity `client/agent-directory.ts` 的 `watchAgentDirectory` 适合持续状态展示；Commands 只需读取一次，因此仅复用其目录语义，不复制订阅生命周期。归档通过 `includeArchived` 读回后在插件端过滤，可明确区分 closed 与 archived。
