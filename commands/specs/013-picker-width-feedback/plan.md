# Plan

`PickerPopover` 的 `content` state 在首次 `onLayout` 记录 width。后续 `onLayout` 只比较并更新 height，忽略由外层宽度改变引起的瞬态 width。

```text
首次测量 → width 固定 + height 记录
后续测量 → height 可更新，width 不再回写
```

这样尺寸仍由实际内容决定，但不存在“外层宽度 → 内部测量 → 更小外层宽度”的循环。
