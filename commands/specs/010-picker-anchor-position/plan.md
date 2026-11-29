# 010 Picker anchor position plan

## 实现

- 把图标矩形转换为 pill 锚点的逻辑改名为 `anchorRectFromIcon`，并增加 `isWeb` 参数。
- web 使用实测图标矩形；桌面浮层的 `top` 定位不使用矩形高度，因此无需推断宿主 pill 的高度。空间不足时的翻转也依据图标位置判断。
- 其他平台保留原来的水平 inset、32px 高度和垂直居中公式。
- `PickerPopover` 在测量时传入 `Platform.OS === "web"`。

## 验证

- 单测覆盖 web 保留真实矩形、非 web 保留旧公式。
- 运行 Commands 的类型检查和完整测试。
- 重载本地 `commands` 插件，在浏览器中测量 `/mode` 浮层相对图标的位置并检查 Escape 清理。
