# 从 yanxu-macos-ui 迁移到言麦 1.0

言麦是 `yanxu-macos-ui` 的后继项目。旧仓库继续保留，现有应用无需立即迁移。

## 保持不变

- 所有 0.8.8 公共类、工厂函数和链式方法；
- `dev.yanxu.mac-ui.v1`、`dev.yanxu.mac-ui.v2` 与 `dev.yanxu.mac-ui.state.v1`；
- 动作名、事件载荷、请求结果和生命周期事件；
- ABI v2 的 `run`、`update`、`patch`、`request`、`stop` 与 `validate` 语义；
- macOS 13+ 与 Apple Silicon 运行基线。

## 需要改变

把依赖指向新仓库，并将真实包名设为 `yanxu-yanmai`：

```bash
yanbao remove macos-ui
yanbao add yanmai \
  --package yanxu-yanmai \
  --git https://github.com/yanxulang/yanxu-yanmai.git \
  --rev v1.0.0 \
  --version '^1'
```

如果源码原来使用依赖别名 `macos-ui`，也可以继续保留该别名：

```bash
yanbao add macos-ui \
  --package yanxu-yanmai \
  --git https://github.com/yanxulang/yanxu-yanmai.git \
  --rev v1.0.0 \
  --version '^1'
```

这样 `引「包:macos-ui」为 界面；` 无需修改。

## 推荐但不强制

默认导出继续提供完整兼容门面。大型项目可逐步改为领域导出：

```yanxu
引「包:yanmai/应用」为 应用；
引「包:yanmai/视图」为 视图；
引「包:yanmai/状态」为 状态；
引「包:yanmai/运行时」为 运行时；
```

这只改变命名空间组织，不改变对象类型身份或运行协议。

## 为什么没有复用旧包名

言序锁文件严格校验真实包名，原生 ABI v2 也校验模块描述符名称。直接在旧仓库把 `yanxu-macos-ui` 改成 `yanxu-yanmai` 会让既有依赖无法更新。为此两个仓库独立存在：旧仓库稳定兼容，新仓库承载言麦 1.x。
