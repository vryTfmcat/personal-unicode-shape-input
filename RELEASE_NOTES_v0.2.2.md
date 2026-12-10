# Unicode 形符输入法（UniShape IME）v0.2.2

本次发布 Android 正式签名 APK 与 Windows x64 自包含便携版 ZIP。

## 核心特性

- **全形 v8 七层、84,403 字**：G 几何 / T 拟像 / X 附标 / Z 汉字 / Y 谚文 / W 西夏 / V 契丹与余项，支持 BCDA / ABCD 双码序。
- **全形 / 区块 / 收藏三模式**，字符与码点反查、本地收藏及偏好设置。
- **纯离线、零后台联网**：输入与反查不连接后台，不采集或上传输入内容、按键记录、设备标识符或位置。Android 不申请网络权限。主动打开隐私政策或下载/更新 WebView2 不属于离线输入功能。
- 统一名称与叠形图标；收藏与配置后台写入，减少高频操作卡顿。

## 下载与安装

- **Android**：[Unicode形符输入法-0.2.2-release.apk](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/Unicode%E5%BD%A2%E7%AC%A6%E8%BE%93%E5%85%A5%E6%B3%95-0.2.2-release.apk)，Android 8.0 起；正式签名，包名 `org.personalunicode.ime`，versionCode 8。安装后打开应用，同意隐私政策，在系统设置启用并切换输入法。
- **Windows x64**：[Unicode形符输入法-0.2.2-win-x64.zip](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/Unicode%E5%BD%A2%E7%AC%A6%E8%BE%93%E5%85%A5%E6%B3%95-0.2.2-win-x64.zip)，完整解压后运行 `UniShapeIME.exe`，按 **Ctrl+Shift+U** 呼出/隐藏。本包自带 .NET 10，仍需系统已有 WebView2 Evergreen Runtime；缺少时从[微软官方](https://developer.microsoft.com/microsoft-edge/webview2/#download-section)安装。详细说明见包内 README。

**Android 从旧 Debug 版升级：先导出收藏，再卸载旧 Debug 版，安装正式版后导入。两者签名不同，不能覆盖安装。卸载会清除沙盒数据，请先确认备份可用。**

Windows 便携包未购买商业代码签名证书。首次下载可能出现 SmartScreen 提示，先核对来源与 SHA-256；确认可信后按系统提供的选项决定是否放行，无需关闭系统保护。

## SHA-256

| 文件 | SHA-256 |
| --- | --- |
| `Unicode形符输入法-0.2.2-release.apk` | `5010f91a311d86796b7eaaebb67462ca23ea95e2caadfbb532b8da5443b48105` |
| `Unicode形符输入法-0.2.2-win-x64.zip` | `a3957f09dea7bf20461543114c2d1cdd1479185a7089cd3046e04485df02e5cb` |

两份文件各附同名 `.sha256`；本次仅上传上述两个发行文件及两个摘要文件，不上传密钥、配置、收藏、构建日志或商店占位包。

## 已执行的构建验收与限制

- Android：正式 Release 构建与签名验证通过；50 项 JUnit 和 2,318 组桌面基准对齐通过；Release Lint 0 错误、19 条警告。尚未执行本版本手机实机安装和首启交互验收。
- Windows：Release 构建 0 错误、0 警告；22 项测试通过；最终便携 ZIP 在临时干净目录独立启动自检通过，包含 18 张雪碧图和 84,403 字 v8 查询。
- 本次重新计算附件摘要并核对 `.sha256`，没有重建或覆盖已验收二进制。Git 标签对应公开仓库快照；本地其余源码改动未随本次提交，不保证仅凭该标签可复现所有附件。
- HarmonyOS 已在华为应用市场上架，可搜索“Unicode 形符输入法”；本 Release 不附 HarmonyOS 安装包。Microsoft Store 仍为准备阶段，本次不上传占位 MSIX。

## 入口与隐私

- [在线体验](https://vrytfmcat.github.io/personal-unicode-shape-input/)
- [隐私政策](https://vrytfmcat.github.io/personal-unicode-shape-input/privacy.html)
- [问题反馈](https://github.com/vryTfmcat/personal-unicode-shape-input/issues)

收藏与偏好留在本机；用户主动导出的备份需自行保管。请勿在公开 Issues 中提交私人数据、密码或签名材料。

## 公开快照的数据边界

本次公开快照已剔除历史码表中的 45 条个人别名及 17 项个人备注，保留公开规则数据；不修改本地原始个人码表，不改写 Git 历史。历史提交并未因此自动清除。
