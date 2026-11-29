# Research

版本锚点：Paseo 源码 `1ff119dc2a42825e7fdc46c504b6ccee52a4f8be`，本机 CLI `0.18.1`，Commands SDK `0.17.4`。

- `packages/client/src/index.ts`：公开 `paseo.agents.list()` 返回分页目录；filter 支持 `includeArchived`、`includeBackground`，协议没有 workspace 过滤字段，因此客户端按 `agent.workspaceId` 过滤并遍历分页。
- `packages/plugin/src/client/contracts.ts`：agent slash command context 同时提供 `agent`、`workspace`、`paseo` 和 `composers(selector)`。
- `public-docs/plugins/reference.md`：`insertText` 在当前光标处插入并保留其他草稿，之后调用 `focus()` 恢复输入；不会自动发送。
- `packages/app/src/utils/file-mention-autocomplete.ts`：裸 `@` 会触发文件搜索，因此需求明确只插入 `paseo agent id: <id>`，不添加 `@`。
- Commands 现有 `client/picker.tsx` 用临时 composer pill 解决 slash command 无法直接打开宿主 UI 的限制；现有 `PickerLeaf.control` 是 server 控制命令，需在选择动作边界解耦，避免把普通文本插入伪装为 RPC 控制。

## 真实浏览器验收（2026-11-29）

- 环境：Paseo Web 连接本机 daemon `0.18.1`，同一 workspace 两个运行中 agent。
- `/agent` 打开原生 Popover，只列出另一个 agent；当前 agent 被排除。标题与 provider / status / ID 分两行展示。
- 点击目标后 Popover 与临时 Agents pill 均消失，composer 精确插入 `Paseo Agent ID: ce757761-fee8-422c-9683-414ed3f66e47`，焦点回到 `TEXTAREA`；后续按需求统一改为小写 `paseo agent id: <id>`。
- `/agent Paseo 插件能做到` 通过标题子串直接插入同一 ID，不打开 Popover；验收后清空测试草稿，没有发送消息。
- 首轮实测发现 picker 行仍以 `control` 是否存在作为禁用条件，导致无 RPC 的 agent 行无法点击；已改为只按显式 `disabled` 禁用，复测通过。
- 验证命令：`npm run typecheck`、`npm test`（81 项通过）、`paseo plugin reload commands`、`paseo plugin ls commands`（running），日志包含最新 `Plugin ready`。
