# 010 Picker anchor position

## 问题

桌面 web 的 picker 只测量临时 pill 的图标，再假设 pill 高度为 32px 计算锚点。pill 实际高度可能超过该下限，导致浮层向下偏移，遮住 pill 后留下一截弧形顶部。

## 目标

- `/mode`、`/model`、`/agent` 等共用 picker 的桌面 web 浮层按实测图标矩形定位，不再叠加固定的 pill 高度。
- 非 web 平台保留现有图标反推逻辑和 Android status bar 补偿。
- 保持菜单内容、尺寸、翻转、Escape 和选择行为不变。

## 非目标

- 不修改宿主 composer pill 的尺寸或样式。
- 不引入依赖宿主 DOM 结构、按钮文案或其他插件样式的祖先查找。

## 验收

- [x] 图标测量中心高于假定 pill 中心时，web 浮层相应上移，不再覆盖 pill 顶部；真实 Web 验证两种菜单底边均与实测锚点保持 12px 间距。
- [x] 现有定位单测和完整测试、类型检查通过。
- [x] 在真实 Paseo web 中验证 `/mode`、`/model` 与 `/agent` 的浮层位置及关闭行为。
