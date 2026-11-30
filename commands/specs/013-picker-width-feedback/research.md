# Research

- `commands/client/menu-list.tsx` 的 `numberOfLines={1}` 仅截断标题，没有动画逻辑。
- `commands/client/picker.tsx` 的 `Animated.Value` 只提供 150ms 的 `scale: 0.97 → 1`，不会解释动画结束后继续收缩。
- 实测 `/agent` popover 在 scale 到达 1 后仍每帧减少约 2px，inline width 与 onLayout 同步缩小。
- 移除外层 `width: visible.width` 后，宽度稳定为 maxWidth 420px，证实显式宽度回写参与回环。
- 改为首次测量后冻结 width，inline width 保持 418px，入场缩放结束后不再收缩。
- 最终真实点击复测：弹层宽度稳定为 418px，点击 closed agent 后正确插入 `paseo agent id: 7bea7a50-cbbc-4653-b81a-74db0b925927`，popover 关闭且焦点恢复。
- `npm test` 84 项通过，`paseo plugin reload commands` 后 running。
- `npm run typecheck` 目前被工作区同时出现的未跟踪 `client/autocomplete-immediate.tsx`、相关 commands/autocomplete 草稿中的类型错误阻塞；该阻塞已由并行改动处理，最终 typecheck 已通过。
