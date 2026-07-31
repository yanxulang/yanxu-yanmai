# 言麦 Yanmai

> 用言序写业务，用 SwiftUI 呈现。真正原生的 macOS 应用框架。

[![Version](https://img.shields.io/badge/version-1.0.0-7c3aed)](https://github.com/yanxulang/yanxu-yanmai/releases/tag/v1.0.0)
[![macOS](https://img.shields.io/badge/macOS-13%2B-111827?logo=apple)](https://yanmai.yanxu.dev)
[![SwiftUI](https://img.shields.io/badge/SwiftUI-native-0ea5e9)](https://developer.apple.com/xcode/swiftui/)
[![License](https://img.shields.io/badge/license-MIT-16a34a)](LICENSE)

言麦把言序对象图交给 SwiftUI 渲染，并通过 AppKit 管理窗口、菜单、工具栏、菜单栏项目、设置和文档。状态与 Binding 通过带 revision 的补丁双向同步；按钮、输入、系统请求和生命周期事件会回到言序业务对象。它不是 WebView，也不要求应用项目编写 Swift。

- 官网：[yanmai.yanxu.dev](https://yanmai.yanxu.dev)
- 当前版本：`1.0.0`
- 运行环境：macOS 13+、Apple Silicon、言序 1.1.14+
- 旧项目：[`yanxu-macos-ui`](https://github.com/yanxulang/yanxu-macos-ui) 继续保留，不会因言麦发布失效

## 为什么是言麦

- **完整事件闭环**：SwiftUI 事件进入言序，业务对象更新状态，原生界面自动收到增量补丁。
- **真正的对象模型**：应用、场景、视图、状态、动作、请求和运行会话各自拥有明确职责；JSON 只是内部传输格式。
- **原生 macOS 能力**：多窗口、原生菜单和快捷键、工具栏、设置、菜单栏 Popover、多文档、文件面板、钥匙串与定时器。
- **渐进式 API**：默认入口保留 0.8.8 的全部工厂函数；1.0 同时提供按领域命名的模块导出，适合大型项目。
- **稳定协议**：继续接受 `dev.yanxu.mac-ui.v1/v2`，保持历史快照、事件名和 ABI v2 消息语义。

## 安装

当前可直接从 GitHub 锁定 1.0：

```bash
yanbao add yanmai \
  --package yanxu-yanmai \
  --git https://github.com/yanxulang/yanxu-yanmai.git \
  --rev v1.0.0 \
  --version '^1'
```

顶层应用需要允许原生扩展：

```toml
[权限]
原生扩展 = true
```

## 30 秒做一个原生应用

```yanxu
引「包:yanmai」为 言麦；

定 次数 为 言麦.数值状态（「counter.value」，0）；
定 减少 为 言麦.动作（「counter.decrement」）；
定 增加 为 言麦.动作（「counter.increment」）；

定 内容 为 言麦.垂直（【
    言麦.标题（「言麦计数器」），
    言麦.绑定文本（次数.绑定（））,
    言麦.水平（【
        言麦.按钮（「−」，减少），
        言麦.按钮（「+」，增加）
    】）
】）.间距（16）.修饰（言麦.内边距（24））；

定 应用 为 言麦.应用（「计数器」）
    .添状态（次数）
    .添窗口（言麦.窗口（「计数器」，内容））
    .当事件（法（事件）则
        若 事件.名称 等于 增加.名称 则 次数.增加（1）；终
        若 事件.名称 等于 减少.名称 则 次数.增加（-1）；终
    终）；

言麦.运行（应用）；
```

这段代码建立完整闭环：原生按钮发出稳定动作，ABI v2 将事件投递给言序 VM，业务对象修改类型化状态，运行时自动提交增量补丁。窗口不需要重新序列化。

## 两种入口，一套对象

默认入口是稳定兼容门面，旧代码可以继续使用 `言麦.文本`、`言麦.窗口`、`言麦.应用` 等 API。大型项目推荐直接导入领域模块：

```yanxu
引「包:yanmai/应用」为 应用模型；
引「包:yanmai/视图」为 视图；
引「包:yanmai/状态」为 状态；
引「包:yanmai/动作」为 动作；
引「包:yanmai/运行时」为 运行时；

定 标题 为 状态.文字状态（「document.title」，「新文稿」）；
定 根视图 为 视图.绑定文本框（「title」，「标题」，标题.绑定（））；
定 程序 为 应用模型.应用（「写作」）
    .添状态（标题）
    .添窗口（应用模型.窗口（「写作」，根视图））；

运行时.会话（程序）.运行（）；
```

类的规范身份仍来自其领域模块；兼容门面只负责构造和转发，不复制类型，也不承载业务状态。

## 已实现能力

| 领域 | 能力 |
| --- | --- |
| 应用与场景 | 多窗口、设置、菜单栏、文档场景、恢复标识、激活策略 |
| 状态 | 文字、数值、布尔、选择状态，Binding，revision patch，事件前回写 |
| 控件 | 文本输入、安全输入、多行文本、按钮、开关、选择器、滑块、Stepper、日期与颜色 |
| 集合与导航 | List、Table、Outline、Tab、NavigationStack、搜索、检查器、三栏布局 |
| 呈现 | Sheet、Popover、Alert、文件打开/保存/导入/导出 |
| macOS | 原生菜单、编辑命令、快捷键、工具栏、SF Symbols、菜单栏 Popover、Dock 策略 |
| 系统服务 | 钥匙串、非阻塞重复定时器、窗口/设置/文档请求 |
| 生命周期 | 激活、失活、重开、窗口焦点、关闭和应用终止事件 |

完整方法签名见 [API 文档](docs/api.md)，边界与协议见 [架构说明](docs/architecture.md)。

## 菜单栏应用

言麦可以创建没有 Dock 图标的纯菜单栏应用。点击 SF Symbol 状态项后，原生 `NSPopover` 能承载任意已支持的 SwiftUI 元素：

```yanxu
定 启用 为 言麦.布尔状态（「status.enabled」，真）；
定 内容 为 言麦.垂直（【
    言麦.标题（「服务状态」），
    言麦.绑定开关（「enabled」，「自动同步」，启用.绑定（）），
    言麦.按钮（「立即刷新」，「status.refresh」），
    言麦.按钮（「退出」，「app.quit」）
】）.间距（12）.修饰（言麦.内边距（16））；

定 应用 为 言麦.应用（「状态中心」）
    .设程序坞图标（假）
    .添状态（启用）
    .添菜单栏项目（
        言麦.菜单栏项目（「status」，「waveform.path.ecg」，「状态中心」，内容）
            .尺寸（320，260）
    ）；
```

按钮、Binding、表单、滚动、链接和菜单都使用与普通窗口相同的渲染与事件协议。

## 架构

```text
言序业务对象
  ├─ 应用 / 场景 / 视图 / 状态 / 动作 / 请求
  └─ 麦金塔运行会话
          │ schema v2 snapshot + revision patch
          ▼
yanxu-yanmai ABI v2
          │ persistent callback + typed payload
          ▼
SwiftUI renderer + AppKit host
  ├─ Window / Settings / Document
  ├─ Menu / Toolbar / Status Item
  └─ File Panels / Keychain / Timer
```

协议层保留历史的 `dev.yanxu.mac-ui.*` 标识。它们是稳定的线格式，不是产品名称；品牌升级不会迫使已保存的数据或工具链同步改名。

## 从 yanxu-macos-ui 迁移

旧仓库和旧包保持可用。迁移到言麦时，公开类、工厂函数、schema、动作名和回调载荷均保持一致；需要改变的是依赖源与包别名。详见 [1.0 迁移指南](MIGRATION.md)。

## 开发

```bash
yanxu 字节 tests/工具链.yx
yanxu 字节 tests/言麦入口.yx
swift test --package-path native
yanxu 编 integration/native-smoke -o /tmp/yanmai-smoke.yxb --release
yanxu 行 /tmp/yanmai-smoke.yxb
```

仓库中的预编译 arm64 动态库经过大小与 SHA-256 锁定。发布前会同时执行言序类型检查、工具链测试、Swift 单元测试、Release 构建、包锁验证和网站浏览器验收。

## 文档

- [快速开始](docs/getting-started.md)
- [API 参考](docs/api.md)
- [架构与兼容边界](docs/architecture.md)
- [成熟应用模式](docs/mature-apps.md)
- [SwiftUI 能力路线](docs/swiftui-roadmap.md)
- [安全策略](SECURITY.md)
- [更新记录](CHANGELOG.md)

## 许可

[MIT](LICENSE) © 言序团队
