# SwiftUI 能力路线

言麦 1.0 的目标不是机械复制 SwiftUI 的每个泛型声明，而是让言序应用获得完整、稳定、可组合的 macOS 产品能力。公开 API 使用对象表达语义；稳定 JSON 协议负责跨运行时传输；Swift 宿主负责平台实现。

## 1.0 基线

| 领域 | 1.0 状态 | 实现边界 |
| --- | --- | --- |
| 应用与场景 | 已实现 | 普通窗口、设置、菜单栏、多文档、显式/自动激活策略 |
| 状态与 Binding | 已实现 | 文字、数值、布尔、选择；revision patch；事件前回写 |
| 基础控件 | 已实现 | Text、Label、Image、Button、Link、输入、Toggle、Picker、Slider、Stepper、日期、颜色 |
| 布局 | 已实现 | VStack、HStack、Group、Form、ScrollView、Spacer、Divider、三栏布局 |
| 集合 | 已实现 | List、可选择/排序 Table、Outline、Tab、Disclosure、ControlGroup、Menu |
| 导航 | 已实现 | NavigationStack、绑定路径、搜索、焦点、Inspector |
| 呈现 | 已实现 | Sheet、Popover、Alert、打开/保存/导入/导出面板 |
| macOS 命令 | 已实现 | 原生菜单、标准编辑命令、快捷键、Toolbar、命令状态绑定 |
| 系统服务 | 已实现 | Keychain、重复 Timer、窗口/设置/文档请求 |
| 生命周期 | 已实现 | 启动、激活、失活、重开、窗口焦点/关闭、终止 |
| 菜单栏 | 已实现 | NSStatusItem、SF Symbol、任意已支持视图的 NSPopover |

## 明确的限制

- 动态 Table 受 SwiftUI 静态 `TableColumnBuilder` 泛型约束。1.0 使用一个原生可选择、可排序的复合列承载运行时列定义，不宣称等价于任意静态多列泛型组合。
- 文件面板单文件上限为 16 MiB。宿主返回路径、内容与可用的 security-scoped bookmark；应用仍负责格式验证、协调写入与冲突策略。
- `kind` 与 property bag 仅是协议兼容和低层扩展入口。新增真正的原生控件仍需要 Swift renderer，而不是仅向 schema 塞入名称。
- 网络、日期时间和业务持久化属于纯言序包或应用领域，不进入 UI 宿主。
- 1.0 面向 macOS 13+ Apple Silicon；没有跨平台承诺。

## 1.x：深度优先，而非控件计数

后续优先实现能够完整覆盖专业 Mac 应用工作流的能力：

### 数据与事务

- 派生状态、批量事务与动画事务；
- 状态持久化适配器与窗口恢复快照；
- 大列表差异更新、分页和性能预算；
- 文档自动保存、协调读取、版本冲突与撤销管理器。

### 输入与内容交换

- Clipboard、ShareLink 与 Services；
- `Transferable` 风格的拖放协议和文件承诺；
- 键盘事件、组合手势、焦点分区和提交范围；
- 富文本、AttributedString 与 TextKit 编辑桥。

### 表现与绘制

- transition、animation 与 matched geometry 的协议化表达；
- Canvas、Timeline、Shape 和自定义绘制对象；
- 完整控件样式族、材质、视觉效果和窗口背景；
- 无障碍值、动作、转子和自动化标识的完整覆盖。

### 平台集成

- 通知中心、全局快捷键与登录项；
- Quick Look、分享面板、Touch Bar（适用系统）和 Dock 菜单；
- 系统搜索、Spotlight 元数据与打开 URL/文件生命周期；
- 签名、公证和 `.app` Bundle 的一体化发布流程。

## 协议演进原则

原生 ABI v2 已支持持久回调和双向调用。新增状态、事件或请求类型应优先扩展版本化消息协议，不应只为增加消息种类升级 FFI ABI。

- `dev.yanxu.mac-ui.v1/v2` 是稳定线协议，不随产品改名；
- 旧 schema 的解码集中在协议边界，renderer 不散落版本判断；
- 新字段默认可忽略，删除或改变既有字段语义才需要新 schema；
- 所有绑定视图使用显式稳定 ID；低层兼容控件的推导 ID 不作为新 API 设计基础；
- 新公开能力必须同时具备对象 API、协议验证、Swift renderer 与回归测试。

## 可执行宿主与代码生成

若未来需要完整映射 SwiftUI 的静态泛型组合（尤其任意 TableColumn、Commands 与 Scene builder），可评估两条补充路径：

1. 由言序对象图生成专用 Swift 源码并构建签名宿主；
2. 允许应用提供受验证的可执行宿主插件，并继续通过稳定消息协议连接言序业务层。

两条路径都不得削弱当前动态宿主的安全校验、事件闭环和兼容性。
