# paseo-plugins

Paseo 插件仓库。当前包含插件 **Activity**（`activity/`）：本地用量分析 **兼** workspace agents 运营——Global（习惯 / provider / 排行 / KPI 对比）、Workspace（Explorer 竖向 Agents 管理 + Terminals + 实时 attention）、Agent（会话工具明细）。

> 插件 ID / 目录名 / 数据目录：**`activity`**（原 `tool-usage`，见 `activity/specs/007-rename-activity/` Phase 2）。
> 架构总览：[`activity/docs/architecture.md`](./activity/docs/architecture.md) · 产品 README：[`activity/README.md`](./activity/README.md)

其他插件：**Mono**（`mono/`，主题 + 布局微调）；**Customize**（`customize/`，按 provider / project 展示 instructions / rules / skills / MCP / commands / subagents / plugins 及自动发现状态；spec 在 `customize/specs/`，各家机制依据见 `customize/specs/001-customize-board/research.md`；UI 复用 Activity design tokens）；**Commands**（`commands/`，npm `@koinzhang/paseo-plugin-commands`，需 Paseo >= 0.15.0，`/model` `/effort` `/profile` `/mode` `/feature` `/rename` `/cancel` 控制当前 agent（`/rename` 默认改当前 tab，`-w` 改 workspace），`/resend` 重发最近一条用户 prompt；设置写操作经 server 端 `DaemonClient`，重发直接使用公开插件 SDK；各命令可在 Settings → Plugins → commands 单独启停，见 `commands/specs/`）。**Inbox**（`inbox/`，收藏 agent（归档后保留、可反归档并先恢复 workspace）、notes、`/inbox` 临时记录；只有一份全局数据，条目带 project（按 git remote / 仓库根）与 workspace 标签，note / scratch 可在全局页面编辑标签（workspace 必须属于该 project）；Explorer 的 workspace Inbox 面板按标签过滤全局数据，归档的 project / workspace 标签加删除线；SQLite 存于各 host 的 `~/.paseo/plugin-data/inbox/`；反归档用内部 `DaemonClient`，见 `inbox/specs/`）。命令同上，在对应目录执行、把 `activity` 换成插件 ID。

## Paseo 源码（查阅用）

本地 Paseo 仓库一般与当前 checkout 同级（`../paseo`），写插件时可直接查证 API / 契约 / daemon 实现：

- 本机路径：`/Users/koinzhang/Workspace/xws/paseo`；其他设备先 `ls ..` 确认，不存在就不要臆造路径（缺失时 `./scripts/sync-paseo.sh --clone` 浅克隆）
- 刷新：`./scripts/sync-paseo.sh`（fetch + fast-forward，只读不改内容）
- **不要**把 Paseo 改成 git submodule：只读参考用同级 checkout 即可，submodule 内容默认不落到工作副本里
- 常用位置：
  - `packages/plugin/src/` — 插件运行时与插件 API（surface / RPC / hooks 等）
  - `packages/protocol/` — RPC 与事件契约
  - `packages/server/` — daemon（插件加载、`plugin-data` 数据目录等）
  - `packages/cli/` — `paseo` CLI（`plugin install` / `reload` / `logs`）
  - `plugin-examples/` — 官方示例插件（surface、timeline、theme 等）
  - `skills/` — 上游 agent 技能；本仓库对应副本在 [`.agents/skills/`](./.agents/skills/)
- 只读查阅：不要在 paseo 仓库做修改
- 版本锚点：据源码得出的 API 结论，在对应 `specs/00N/research.md` 记录上游 commit + `paseo --version`（`sync-paseo.sh` 末尾输出可复制块）；上游 HEAD 可能领先于已发布契约

## Spec 驱动开发

编码前先读 [`activity/specs/README.md`](./activity/specs/README.md) 总览，再读对应编号目录（`001-usage-tracking` … `082-rank-list-insights-limit`）：

| 文件 | 作用 |
|---|---|
| `spec.md` | 需求、目标/非目标、用户故事、验收标准（WHAT） |
| `plan.md` | 架构、数据源、分类规则、数据模型（HOW） |
| `tasks.md` | 任务拆解与验收，完成后勾选 |
| `research.md` | 已验证的源码依据与开放问题 |
| `contracts/` | RPC 契约与 SQL schema |

规则：

- 先改 spec / plan，再改代码；实现与 spec 出现偏差时先更新 spec 或记录偏差
- 每完成一个 task，在 `tasks.md` 勾选并写明验证方式
- 新的功能点建新编号目录（`specs/00N-...`），不要往旧目录里堆

## 常用命令

以下命令在 `activity/` 目录下执行：

```bash
npm run typecheck                 # 提交/安装前必跑
paseo plugin install "$PWD"       # 安装（id = activity）；必须绝对路径，daemon 按自身 cwd 解析相对路径
paseo plugin reload activity      # 源码改动后重载
paseo plugin logs activity        # 查看子进程日志
paseo plugin ls                   # 确认 running
```

改完 `client/` / `server/` / `shared/` / 入口 / `paseo-plugin.json` 后**主动** `paseo plugin reload activity`，不必等用户再说「重载」。

### 本地开发安装（默认）

本地开发**默认直接以 manifest ID `activity` 安装当前 checkout，不带 `--id`**（不再使用 `activity-dev`）。文档、spec 验收与命令示例一律写 `activity`：

```bash
paseo plugin ls                    # 先看 activity 是否已安装、SOURCE 指向哪里
paseo plugin install "$PWD"        # 未安装时；已指向本 checkout 则只需 reload
paseo plugin reload activity
```

- 同 ID 重复安装会被拒（`Plugin ID "activity" is already configured; choose another ID with --id`），不会覆盖已有安装
- `activity` 已被 npm 正式版或其他目录占用时：先 `paseo plugin remove activity` 再 `paseo plugin install "$PWD"`；本机若残留 `activity-dev` 实例也 `remove` 掉，避免出现两个 Activity 入口
- 数据目录由 `shared/plugin-id.ts` 的 `PLUGIN_ID` 硬编码，与安装来源无关：本地 checkout 与 npm 版都读写 `~/.paseo/plugin-data/activity/`，切换来源不丢数据

### 例外：与 npm 正式版并存

仅在用户明确要求同时保留 npm 正式版时，才用 `--id` 另起运行时 ID（**不要**改 `paseo-plugin.json` 的 `id`）：

```bash
paseo plugin install "$PWD" --id activity-dev
paseo plugin reload activity-dev
```

- 两个实例共库（同一 `usage.db`，SQLite WAL + busy timeout 保证并发写不报错），且会出现两个 Activity 入口
- 要完全隔离数据只能跑第二个 daemon（独立配置目录）

## 调试 Paseo UI（浏览器）

插件 UI 可以直接在浏览器里调试，不必开桌面端：宿主 web 客户端（https://app.paseo.sh）连上本机 daemon 后，插件 surface 照常加载，布局 / design tokens / 文案 / 数据都能在浏览器 devtools 里看。

```bash
paseo daemon status                # 取 serverId（形如 srv_xxxx）
paseo daemon pair                  # 打印配对链接 + 二维码；首次连浏览器时用
paseo plugin reload activity       # 改完插件源码
```

- 打开 https://app.paseo.sh ，连过的 host 会直接恢复上次位置；地址栏形如 `https://app.paseo.sh/h/<serverId>/...`
- 直接跳某个插件 surface：`https://app.paseo.sh/h/<serverId>/plugin/<pluginId>/surface/<surfaceId>`（例：`.../plugin/activity/surface/activity`）
- `paseo plugin reload <pluginId>` 后**刷新页面**，确认新的客户端 bundle 生效（client 代码由 daemon 重新编译、经 RPC 下发到客户端）
- 插件客户端 bundle 的报错直接出现在浏览器 console

限制：

- 桌面端 daemon 不自带 web UI（打包时排除了 `dist/server/web-ui`）：`paseo daemon config set features.webUi.enabled true` 对它无效，`http://127.0.0.1:6767/` 仍是 404。要自托管 web UI 得用带该产物的 daemon（源码 `npm run build:daemon-web-ui`，部署方式见 paseo 仓库 `public-docs/web-ui.md`）
- 浏览器是 react-native-web 渲染：`Platform.OS === "web"` 分支、hover、移动端专属面板（bottom sheet / 手势）与 Electron / iOS / Android 表现不同，**不能替代**桌面与真机验收
- 需要改宿主 app 本身（不是插件）时，才去 paseo 源码跑 `npm run dev` + `npm run dev:app`（Expo web 在 http://localhost:8081，连 dev daemon 6768；本机 checkout 目前未装依赖，首次要 `npm install`）

## 版本控制（git）

本仓库使用纯 git：`main` 跟踪 `origin/main`，没有 jj（`.jj/` 已移除，`refs/jj/*` 已清理）。

```bash
git status / git diff / git log            # 查看
git add -A && git commit -m "..."          # 提交
git push origin main                       # 推送
git restore <file> / git reset --hard <c>  # 恢复
```

约束：

- 所有版本控制操作走 git；**不要**再初始化 jj（不执行 `jj git init --colocate`，也不要重建 `.jj/`）
- **不要点 Paseo 的 commit 按钮**（内部是 `git add -A && git commit`，会把无关改动一并提交，且没有规范 commit message）；需要提交时自己按 Commit 格式写
- worktree 隔离的 workspace 是独立 git worktree，与主 checkout 共享同一仓库；不要在里面对 `main` 做破坏性操作

## Commit 格式

提交信息（`git commit -m`）使用 Conventional Commits：`<type>(<scope>): <description>`。

- type：`feat` / `fix` / `docs` / `style` / `refactor` / `perf` / `test` / `build` / `ci` / `chore` / `revert`
- scope：插件 id（如 `activity`）或 `ci` / `docs` / `repo`
- 发版：`chore(activity): release X.Y.Z`

完整约定见 [`CONTRIBUTING.md` § Commit messages](./CONTRIBUTING.md#commit-messages)。

## 发 npm 包

**不要**只靠 push `main` 发版。流程：bump `<plugin>/package.json` version → 合进 `main` → 打 tag `{plugin-id}-vX.Y.Z`（如 `activity-v0.7.0`、`inbox-v0.1.0`）→ `gh release create` → `.github/workflows/publish.yml` 用 npm Trusted Publisher 自动 `npm publish`（activity / mono / customize / commands / inbox 均已接入 publish.yml，五个 npm 包也都注册了同一 workflow 的 Trusted Publisher：repository `koinzhang/paseo-plugins`、workflow `publish.yml`、勾选 Allow npm publish、environment 留空；commands-v0.1.0 与 inbox-v0.1.0 为本地首发例外，对应 job 会跳过这两个 tag，0.2.0 起正常走 Actions；新插件接入需加对应 job 并注册 Trusted Publisher）。

完整步骤见 [`CONTRIBUTING.md` § Publishing to npm](./CONTRIBUTING.md#publishing-to-npm)；用户说「发版 / publish / release npm」时读 [`.agents/skills/publish-npm/SKILL.md`](./.agents/skills/publish-npm/SKILL.md) 并按其执行。

## 约束

- **插件 SDK 版本**：五个插件的 `@getpaseo/plugin` 与 `requirements.paseo` 跟随已安装运行时（当前 0.18.x；mono 已升至 0.18.1，其余插件升级时分别核对）；升级前先读 `public-docs/plugins/migration.md` 与 `hooks.md`，deprecated API（`addSurface` / `addSidebarItem` / `openSurface` / `server.on` / `server.before` / `client/react-native` / 面板 `context` 与 `agentId`）不再使用
- **产品名（用户可见）**：Activity
- **插件 ID**：`activity`（与 checkout 目录名一致）
- **架构**：三层 Global / Workspace / Agent — 见 [`activity/docs/architecture.md`](./activity/docs/architecture.md)
- 数据目录：`~/.paseo/plugin-data/activity/`（不要写进插件 checkout）；默认 SQLite `usage.db`
  - 升级：首次启动若仅有旧目录 `…/plugin-data/tool-usage/`，自动 rename 迁入 `activity/`
- 客户端 UI 只用 React Native 原语 + `theme.colors` / `layout.compact` + `client/design-tokens.ts`（字号 / 间距 / 圆角 / 图标；规范见 [`activity/docs/design-system.md`](./activity/docs/design-system.md)，`npm test` 拦截裸数值）
- 主入口：
  - 本 agent：composer pill + agent workspace panel（标题 Activity）
  - 全部 + 按 provider：侧边栏 **Activity** surface
  - 不保留 greeting 模板
- 查询面以本地库为准；Paseo timeline / `agents.list` 只作采集与回填源
- `activity/.cache/` 为本地截图 / 临时缓存，已 gitignore，不要提交
- RPC 名仍为 `usage.*`（契约稳定，不随插件 ID 改名）
