# 021 · 实施计划

1. `@getpaseo/plugin` 升至 `0.18.1`，`requirements.paseo` 升至 `>=0.18.1`；SDK 根、client、server、client/ui 按运行时边界导入。
2. 主题使用当前 `addTheme` 调色板能力，补充 `sidebar`、`sidebarHover`、`sidebarSelected`、`surface3`、`surface4`、`foregroundExtraMuted` 中性灰字段。
3. 服务端只注册 `display` 设置；客户端保留 `useSettings()` 设置页，并通过 `settingsRpc("display").read` 首读持久化值到客户端 store，供 Web 效果订阅。
4. 删除 timeline transformer、模型可见性 store / DOM 适配器、模型共享逻辑、模型设置、`models.host` RPC 及其专属测试。
5. 浏览器回归改为验证保留的导航、边框、语音、附件和空 context 圆环；清理 README、CHANGELOG、历史 spec 状态并记录验收。
