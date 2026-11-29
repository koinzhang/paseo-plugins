# 010 Picker anchor position research

版本锚点：Paseo `1ff119dc2a42825e7fdc46c504b6ccee52a4f8be`，`paseo --version` 0.18.1；2026-11-30 获取的部署插件文档 `https://paseo.sh/docs/plugins/reference.md`。

## 原因与边界

- 宿主 `PluginButtonIconProps` 只提供图标组件上下文，没有 pill 外层 ref；`packages/app/src/plugins/buttons/view.tsx` 把图标放在 16×16 的 `View` 中，pill 高度、文字和边框由宿主绘制。
- `packages/app/src/composer/pill-styles.ts` 的 32px 是 `minHeight`，不是固定高度。旧代码把它当作固定高度，并据此修改实测图标中心，web 上会导致浮层底部低于实测锚点 12px 的位置。
- web 的上方定位只需要锚点的顶部和水平位置；直接使用实测图标矩形消除了这层假设，且无需读取或修改宿主 DOM。
- Android 的 status bar 补偿和非 web 的 pill 反推保持原实现，不把本次 web 修复扩大到未复现的平台。

## 验证（2026-11-30）

- `npm run typecheck` 通过。
- `npm test`：82 项通过，0 项失败；包括 web 保留实测矩形、非 web 保留旧公式的回归测试。
- `paseo plugin reload commands` 后 `paseo plugin ls commands` 为 `running`，SOURCE 是当前 checkout。
- Paseo 官方 Web 连接本机 daemon 后，`/mode` 的三项菜单底边为 771px，`/model` 的四项菜单底边同为 771px，内容高度变化时锚点保持不动。
- `/mode` 按 Escape 后 `:popover-open` 数量和临时 Mode pill 数量均为 0，焦点恢复到 `TEXTAREA`。
- `/agent` 的带副标题单行高 46px、菜单高 54px，菜单底边为 771px；Agents pill 顶部为 774px，底部残片不再出现。点击目标后菜单和临时 pill 均消失，焦点恢复到 `TEXTAREA`。
- 全量 picker 复核：`/effort` 的单项菜单（36px）、`/profile` 的六项菜单（176px）、`/feature` 的两个分组加四个选项（172px）底边均为 771px，对应 pill 顶部均为 774px；Escape 后临时 pill 和 popover 均清理，焦点恢复 `TEXTAREA`。`/rename`、`/cancel`、`/resend` 不使用 picker。
- 桌面 app 在验证期间仍处于锁屏状态，未通过桌面辅助功能输入；真实交互验证范围为 Paseo 官方 Web。
