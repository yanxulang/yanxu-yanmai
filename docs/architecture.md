# 架构与原生宿主

言麦分成四个责任边界：言序领域对象、兼容门面、稳定传输协议和 Swift 原生宿主。

## 描述层

言序代码构建一棵对象图：

```text
麦金塔应用
  运行会话
  场景
    窗口 / 设置 / 菜单栏 / 文档
      根视图
        子视图
  菜单
    命令
  异步请求
    打开 / 保存 / 窗口 / 设置 / 文档
```

视图根类只保存共同树行为。文本、按钮、输入控件和容器由不同子类表达，动作与修饰器也是独立对象。工厂函数返回具体类，因而言序可以在编译期检查 `设内容`、`当文本变化`、`设值`、`设间距` 等控件专用操作。

对象图最终投影为 JSON。当前 schema 为 `dev.yanxu.mac-ui.v2`，包含状态表和 revision；宿主继续解码 v1 快照以兼容旧应用。`kind` 和通用 property bag 属于传输层，而不是公开对象模型。新增原生控件仍需有对应 SwiftUI renderer。

### 源码职责

言序源码按领域职责拆分：

| 模块 | 职责 |
| --- | --- |
| `基础.yx` | 标识、尺寸、文字和属性复制等共享边界 |
| `动作.yx` | 用户意图值对象及动作名解析 |
| `修饰器.yx` | modifier 策略基类与具体修饰器 |
| `状态.yx` | 具体状态子类、Binding 引用和值类型校验 |
| `视图/基类.yx` | `麦金塔可描述` 协议、根类 `麦金塔视图` 及交互/输入/呈现/容器基类 |
| `视图/基础.yx` | 文本、绑定文本、标签、链接、图片、间隔、分隔线与进度视图 |
| `视图/输入.yx` | 按钮、文本框、开关、选项、选择器、滑块、步进器、日期/颜色与搜索视图 |
| `视图/容器.yx` | 垂直、水平、滚动、分组、表单、分栏、控件组、检查器与标签页视图 |
| `视图/导航与呈现.yx` | 菜单选项/按钮、工作表、浮出、警告、导航目的地与导航栈视图 |
| `视图/数据.yx` | 列表、表格列/行/视图、树节点/树形列表与展开视图 |
| `视图.yx` | 视图领域扁平重导出门面（`公 引「视图/...」取 ...；`），对外保持全部 52 个视图类型与工厂 |
| `应用/菜单.yx` | 工具栏项、命令与菜单领域对象及工厂 |
| `应用/场景.yx` | `麦金塔场景` 基类及窗口、菜单栏项目、设置与文档场景 |
| `应用/应用.yx` | `麦金塔事件` 与 `麦金塔应用` 聚合根 |
| `应用模型.yx` | 应用领域扁平重导出门面，对外保持原有 10 个类与工厂 |
| `请求.yx` | 请求继承树、结果对象与 request ID 关联 |
| `运行时.yx` | 运行会话、原生模块生命周期与双向调用 |
| `协议.yx` | 当前及历史 schema 的唯一言序侧定义位置 |
| `言麦.yx` | 1.0 品牌入口与领域模块重导出 |
| `言序麦金塔界面.yx` | 0.8.8 工厂 API 的稳定扁平重导出门面，直接重导出领域工厂函数，不含重复转发包装 |

依托言序 1.2.1 的跨模块 `承`/`纳` 与扁平成员导入/重导出（`[公] 引「路径」取 成员；`），视图类树与应用模型均按领域拆分为无环 DAG 子模块，并由 `视图.yx`、`应用模型.yx` 与 `言序麦金塔界面.yx` 提供零类型复制的扁平门面；所有类的规范类型身份与原有公开 API 保持 100% 兼容。

## 事件与更新闭环

```text
AppKit / SwiftUI 控件
  -> ABI v2 callback_post（binding、revision、值）
  -> 言序宿主有界队列
  -> owner-thread pump
  -> 状态对象回写
  -> 应用.当事件 处理器
  -> 自动状态 patch
  -> SwiftUI 可观察状态存储
```

`run` 在应用事件循环期间保留回调句柄，退出时成对释放。控件事件发生后宿主投递并立即泵送。`patch` 按 revision 更新既有状态，拒绝增删状态或改变类型；`update` 接收完整应用快照；`request` 发起窗口或异步系统面板操作，结果继续走同一持久回调。所有双向入口都只能在言序所有者主线程调用。

## 宿主层

`native/` 是一个 Swift Package，产物为动态库：

```text
libYanmaiHost.dylib
yanmai-runner / yanxu-macos-ui-runner（兼容调试）
```

当前包清单声明麦金塔 arm64 ABI v2 原生制品，并记录大小与 SHA-256。言包解析依赖时会选择当前目标平台的动态库并写入锁文件；顶层应用仍须显式授权 `原生扩展 = true`。ABI 模块名为 `yanxu-yanmai`；历史 schema 由 `YanmaiProtocol.swift` 集中接受。runner 仅用于维护与截图，不参与普通用户运行。

宿主分工：

- `YanxuNativeABI.swift`：定义言序原生扩展 ABI v1/v2 的 Swift 侧结构；
- `YanxuMacUIModel.swift`：解码应用、窗口、菜单、命令、视图；
- `YanxuMacUIApplicationStore.swift`：状态表、revision 和 v1 输入兼容；
- `YanxuMacUIRenderer.swift` 与各能力 renderer：递归分派控件、布局、集合、呈现和样式；
- `YanxuMacUIAppHost.swift`：用 AppKit 管理 `NSApplication`、窗口控制器和工具栏；
- `YanxuMacUIRequestCoordinator.swift`：管理 `NSOpenPanel`、`NSSavePanel`、多文档窗口和请求结果；
- `YanxuMacUIMenuBarItemController.swift`：管理 `NSStatusItem`、`NSPopover` 和菜单栏 SwiftUI 内容；
- `YanxuMacUIExports.swift`：保留 ABI v1 `validate` 和 `launch` 原生函数；
- `YanxuMacUIExportsV2.swift`：导出 ABI v2 `validate`、`run`、`update`、`patch`、`request` 和 `stop`；
- `YanxuMacUICallback.swift`：管理回调 retain/release、类型值编码、事件投递和 owner-thread pump。

## 为什么 JSON 字段仍是英文

公开 API 是中文；协议字段是英文。这是有意为之：

- Swift、日志、调试器和外部工具处理英文 key 更稳定；
- schema 可与非中文工具共享；
- 中文语义留在言序层，不牺牲跨语言互操作。

## 安全边界

言序层不执行任意系统命令。原生宿主必须通过清单权限与动态库校验后才会被装载。文件能力只通过用户确认的系统面板读写，限制单文件 16 MiB，并返回 security-scoped bookmark；网络、签名、公证和文档内容校验仍由应用业务层负责。
