# 009 `/agent` 插入 paseo agent id

## 目标

在当前 agent 的 composer 输入 `/agent`，打开同 workspace 其他 agent 的 picker。选择目标后关闭 picker，在当前 composer 插入 `paseo agent id: <agent.id> `（末尾保留一个空格），恢复输入焦点，不自动发送。

## 规则

- 列表只包含当前 workspace 的可见、未归档 agent，排除当前 agent 与后台辅助 agent。
- 每行主标题显示 agent 标题，第二行显示 provider、状态和 ID；没有标题时使用 ID 作为主标题。
- 没有其他可选 agent 时显示空态，不插入文本。
- `/agent <id 或标题>` 使用与现有选项命令一致的大小写不敏感精确、唯一前缀、唯一子串匹配；匹配成功后直接插入，不打开 picker。
- 插入保留 composer 的既有草稿，不添加 `@`，不切换或控制目标 agent。
- `/agent` 归入 Settings 的 Prompt 分组，可单独启停。

后续修订：012 按 Activity 的目录语义保留 closed agent，覆盖远程 host 上尚未打开的持久化 agent；归档仍排除。

## 非目标

- 不修改 Paseo 的 `@` 文件补全。
- 不新增 server RPC、私有 daemon 连接或长期 agent 目录订阅。
- 不创建 agent mention、附件或委派任务。

## 验收

- [x] `/agent` 打开现有桌面 popover / compact sheet，列出符合规则的 agents。
- [x] 点击目标后关闭 picker，并插入准确的 `paseo agent id: <id> `，末尾保留一个空格。
- [x] 无参数、参数匹配、过滤和空态逻辑有单元测试。
- [x] README 与 manifest 描述同步，typecheck、完整测试和插件 reload 通过。
- [x] 在真实 Paseo 中打开 picker、选择 agent 并检查 composer 内容。
