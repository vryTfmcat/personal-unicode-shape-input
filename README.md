# UniShape IME — Shape-Based Unicode Input Method

Type Unicode symbols by **how they look**, without memorizing hex code points or scrolling through giant character tables.

UniShape IME maps **84,403 characters** (Unicode 17 data, v8 7-layer layout) into short **4-letter visual-shape codes (`BCDA`)**, alongside Unicode block lookup and built-in reverse lookup. Input and lookup run **completely offline** with zero background network requests or telemetry.

### How it works (real v8 examples)

- `PASA` → **`↓`** (`U+2193`): `P` arrow · `PA` straight orthogonal · `S` down (`W/A/S/D` = `↑/←/↓/→`) · `A` group (31 downward arrow variants)
- `OEGA` → **`🞽`** (`U+1F7BD`): `O` radial/cross · `OE` dense 8+ spokes · `G` biaxially symmetric · `A` group (14 variants)
- `AIHA` → **`∞`** (`U+221E`): `A` circle · `AI` two touching circles · `H` hollow · `A` group (19 variants)
- `FZAT` → **`𓆟`** (`U+1319F`): `F` fish (pictographic layer `T`) · `Z` general · `A` facing left · `T` pictographic layer (27 fish glyphs across scripts on one keyboard)

### Screenshots (English-translated UI preview)

> *Note: The current app build has a Chinese UI. Below are English-translated previews of the actual Windows overlay screenshots to make the workflow easy to follow; an in-app English UI is in progress.*

![Step 1: Geometric layer AAHA showing 9 circle variants](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/en-01-aaha-geometric.png)
*1. Geometric layer (`AAHA`): `A` Circle → `A` Pure circle → `H` Hollow → `A` Group — 9 circle variants ready to pick directly.*

![Step 2: Pictographic layer Key 1 category icons on QWERTY](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/en-02-pictorial-keyboard.png)
*2. Pictographic layer (Key 1): pick visual categories (Birds, Fish, People, Sun, Tools, Vehicles, etc.) directly by icon on QWERTY.*

![Step 3: Pictographic layer bird glyphs narrowed down by shape](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/en-03-pictorial-birds.png)
*3. Narrow down by shape: `E` (Bird) → `C` filters **341 bird characters** across Unicode scripts into 19 visual groups.*

![Step 4: Modes, font compatibility filter, and built-in reverse lookup](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/en-04-modes-reverse-lookup.png)
*4. Modes & Reverse Lookup: switch Shape / Block / Favorites, filter out missing glyphs, or paste any symbol to inspect its code point and shape breakdown.*

<details>
<summary>More real v8 examples (original Windows 0.2.4 screenshots)</summary>

![Pictographic layer FZAT showing 27 fish glyphs on QWERTY keys](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/demo-fzat-fish.jpg)
*Pictographic layer (`FZAT` = Fish, facing left): 27 fish glyphs from Egyptian Hieroglyphs and other Unicode blocks mapped directly onto QWERTY keys.*

![Directional arrows PASA showing 31 downward arrow variants](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/demo-pasa-arrows.jpg)
*Directional arrows (`PASA` = Arrow → Straight → Down): 31 downward arrow variants selectable directly by keycap; `W/A/S/D` controls Up/Left/Down/Right.*

![Reverse lookup card for infinity symbol U+221E showing AIHA breakdown](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/demo-aiha-infinity-lookup.jpg)
*Built-in reverse lookup for `∞` (`U+221E`): shows its visual-shape breakdown (`A` Circle → `I` Two touching circles → `H` Hollow → `A` Bucket), block code (`MTRA`), and cross-platform compatibility.*

</details>

### Download & Try

- **Windows x64 (0.2.4 Portable ZIP):** [UniShapeIME-0.2.4-win-x64.zip](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/UniShapeIME-0.2.4-win-x64.zip) (requires WebView2 Runtime)
- **Windows (Microsoft Store):** [Microsoft Store Page](https://apps.microsoft.com/detail/9PKNGSTWDNQF)
- **Android (0.2.7 APK):** [UniShapeIME-0.2.7-release.apk](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/UniShapeIME-0.2.7-release.apk) (Android 8.0+)
- **Rime (v8 public schemas):** [UniShapeIME-v8-rime-public.zip](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/UniShapeIME-v8-rime-public.zip)
- **Online Web Demo:** [vrytfmcat.github.io/personal-unicode-shape-input](https://vrytfmcat.github.io/personal-unicode-shape-input/)
- **All release files & SHA-256 checksums:** [v0.2.2 Release Page](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/tag/v0.2.2)

*Status & license: Free prebuilt packages are provided for evaluation and feedback. No open-source license has been granted at this stage. The app UI is currently in Chinese; English-translated preview screenshots and examples are provided above while the in-app English UI is in progress.*

---

# Unicode 形符输入法（UniShape IME）

以字形规则输入 Unicode 字符，提供全形、区块、收藏三种模式。全形 v8 七层共 **84,403 字**，支持 BCDA / ABCD 两种编码顺序。

## 下载与安装

当前 Android 原生输入法与 Windows 悬浮输入器发行版本为 **v0.2.2**。[全部文件与校验值](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/tag/v0.2.2)。

| 平台或入口 | 下载与使用 |
| --- | --- |
| HarmonyOS | [华为应用市场（已上架）](https://appgallery.huawei.com/)：在华为应用市场搜索“Unicode 形符输入法”。商店版本以市场页面为准。 |
| Android | [下载正式签名 APK](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/UniShapeIME-0.2.2-release.apk) · [SHA-256](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/UniShapeIME-0.2.2-release.apk.sha256)。安装后打开应用，同意隐私政策，在系统设置启用并切换到本输入法。Android 8.0 及以上。 |
| Windows x64 | [下载便携 ZIP](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/UniShapeIME-0.2.2-win-x64.zip) · [SHA-256](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/UniShapeIME-0.2.2-win-x64.zip.sha256)。完整解压后运行 `UniShapeIME.exe`，按 **Ctrl+Shift+U** 呼出或隐藏。 |
| Rime | [下载全形 v8 公开方案包](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/UniShapeIME-v8-rime-public.zip) · [SHA-256 校验文件](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/download/v0.2.2/UniShapeIME-v8-rime-public.zip.sha256)。解压后按包内 README 导入所需方案并重新部署。 |
| 在线体验 | [文字与纯符号动态键盘](https://vrytfmcat.github.io/personal-unicode-shape-input/)；首次联网加载并完成离线资源准备后，可离线查码与试打。 |
| 隐私政策 | [查看隐私政策](https://vrytfmcat.github.io/personal-unicode-shape-input/privacy.html)。 |

**Android 旧 Debug 版升级：先导出收藏，再卸载旧版，然后安装正式版并导入。** 正式签名与 Debug 证书不同，不能直接覆盖安装；请勿在备份前卸载。

Windows 包自带 .NET 10 运行库，无需另装 .NET；需系统已有 **Microsoft Edge WebView2 Evergreen Runtime**。缺少时可从[微软官方](https://developer.microsoft.com/microsoft-edge/webview2/#download-section)安装。程序驻留托盘，操作和配置说明见 ZIP 内 `README.md`。它是桌面悬浮输入器，并非 Windows TSF 系统输入法。

Windows 便携版未购买商业代码签名证书，首次下载可能出现 SmartScreen 或未知发布者提示。先核对发布来源和 SHA-256；确认可信后，可按系统提供的“更多信息 / 仍要运行”选项决定是否放行。无需关闭系统保护。

## 核心特性

- **全形 v8 七层**：G 几何 29,372 / T 拟像 4,975 / X 附标 2,269 / Z 汉字 28,056 / Y 谚文 11,620 / W 西夏 6,959 / V 契丹与余项 1,152。
- **全形 / 区块 / 收藏**三模式，支持字符与码点反查、最近使用和本地偏好设置；各平台具体功能可能不同。
- **纯离线输入、零后台联网**：已安装应用的输入与反查无需网络，不向开发者上传输入内容、按键记录、设备标识符或位置。Android 不申请网络权限。
- **本地数据**：Android 收藏与偏好保存在应用沙盒，卸载清除；用户导出的备份除外。Windows 便携版在自身目录保存数据，删除时自行处理所需备份。
- **剪贴板**仅在用户主动反查、粘贴或提交文字所需的本地处理时使用，不后台监控、不上传。打开政策链接和安装/更新 WebView2 属于浏览器或微软运行时的联网行为，详见[隐私政策](https://vrytfmcat.github.io/personal-unicode-shape-input/privacy.html)。

## 文件校验

| 文件 | SHA-256 |
| --- | --- |
| `UniShapeIME-0.2.2-release.apk` | `5010f91a311d86796b7eaaebb67462ca23ea95e2caadfbb532b8da5443b48105` |
| `UniShapeIME-0.2.2-win-x64.zip` | `a3957f09dea7bf20461543114c2d1cdd1479185a7089cd3046e04485df02e5cb` |
| `UniShapeIME-v8-rime-public.zip` | `411bd133ce0b236a2dad41f42233242df429fa7d9b45f6f452c0aaa5f9e7a3c4` |

Windows 可用 `Get-FileHash -Algorithm SHA256 文件名` 核对下载文件，或查看 Release 随附的 `.sha256`。Rime 校验文件保留原 ZIP 文件名；若下载后使用 ASCII 文件名，可直接计算 ZIP 的 SHA-256 并与表中值比对。

## 历史版本与开发资料

- [全形 v8 / Rime 与小狼毫 v0.8.0](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/tag/v0.8.0)：码表与 Rime 方案发布系列，与原生客户端 v0.2.2 的版本编号分别维护。
- [旧触屏 Unicode 编辑器 android-v0.2.4](https://github.com/vryTfmcat/personal-unicode-shape-input/releases/tag/android-v0.2.4)：早期编辑器预发布，与本次 Android 原生输入法不是同一客户端版本线。
- [公开开发说明](DEVELOPMENT.md) · [项目测试入口](工具/project_tasks.py)。仓库源码与发行附件分别维护，本次未将本地其他开发改动一并提交，也不承诺仅用该标签即可复现所有发行二进制。
- [问题反馈与联系](https://github.com/vryTfmcat/personal-unicode-shape-input/issues)。请勿在公开问题中提交密码、私钥、私人收藏或其他敏感内容。

## 许可

公开下载不等于授予开源许可；项目未新增开源授权。所带字体、.NET 与 WebView2 等依赖按各自许可证使用，相关许可保留在发行包中。
