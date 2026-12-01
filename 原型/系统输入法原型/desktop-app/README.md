# Unicode v7-A1 桌面悬浮输入器

Windows 托盘应用，使用 C#、.NET 9 WinForms 和 WebView2。悬浮窗宽 460 CSS px，支持 Win11 原生圆角、窗口透明度调节（`96%` / `88%` / `74%` / `58%`）、按住 `Alt` 瞬时 `18%` 透视底层内容与「移开自动半透」。网页从虚拟域名 `https://unicode-ime.local/overlay.html` 加载。

### 2026-12-02 二期功能与视觉升级
- **三来源与混合模式**：菜单（`` Ctrl+` ``）支持 `1/2/3/4` 直达「区块 / 全形 / 收藏 / 混合」，`B/S/P` 独立开关各来源，混合按实际文本去重并按「完整匹配 → 收藏 → 区块 → 全形」排序。
- **码点直查与收藏持久化**：反查框支持 `U+XXXX` 或多码点序列直查与代理区/不可见符提示；详情面板支持编辑保存个人收藏别名到同级 `user-data.json`，最近使用自动记录（可勾选「纯规则序」隐藏）。
- **视觉重设计**：提供 `jade`（墨玉琉璃）/ `obsidian`（黑曜紫晶）/ `paper`（云宣素纸）三主题及矢量 SVG 状态图标。

## 构建和启动

需要 .NET 9 SDK 与 WebView2 Evergreen Runtime。首次构建通过 NuGet 还原 WebView2 SDK。仓库包含生成后的三来源码表，直接构建即可。若需重生成，`../build_three_modes_data.py` 的输入路径定义在脚本顶部，需准备项目原始码表。

Unicode 17 名称和区块元数据来自 Unicode Character Database，适用 [Unicode 数据许可证](../../../数据/Unicode精选/UCD-17.0.0/Unicode-License.txt)。

```powershell
.\build.cmd Release
.\run.cmd Release
dotnet test .\tests\UnicodeImeOverlay.Tests.csproj -c Release
```

`build.cmd` 只构建，`run.cmd` 构建后启动。默认 Release，也可指定 Debug。产物位于 `bin/<配置>/net9.0-windows/`。同一 Windows 会话运行一个实例，从托盘菜单退出。

| 位置 | 内容 |
| --- | --- |
| `Program.cs`、`OverlayWindow.cs` | 单实例、托盘、热键、焦点、WebView2 和上屏流程 |
| `NativeInput.cs`、`OverlayConfig.cs` | Win32 按键事件、配置读写 |
| `web/overlay.*` | 悬浮界面和 v7-A1 引擎交互 |
| `tests/` | UTF-16 事件、Win32 结构布局、互斥和配置测试 |
| 产物的 `web/` | 悬浮界面、上层引擎、符号映射、码表和雪碧图 |

## 操作

把光标放到目标应用的编辑区，再按 `Ctrl+Shift+U`。顶栏的「→ 应用名」显示锁定目标，悬停可查看窗口标题和实际采用的上屏方式。拖动顶栏空白处或目标标签可移动窗口。开启「钉住」后，每次上屏完成会返回悬浮窗。上屏失败时悬浮窗会保留组字并显示原因。

| 按键 | 行为 |
| --- | --- |
| `Ctrl+Shift+U` | 呼出或隐藏，呼出时记住目标窗口。英文直通时回到悬浮窗组字 |
| `A–Z`、`Backspace` | 组字、回退一位 |
| `1–9`、`Space/Enter` | 收起态用数字选当前页候选，空格或回车确认高亮项。确认 G8 代表位会先补全四码、进入桶 |
| `Ctrl+Shift+E` | 展开或收起候选。全铺态关闭数字直选 |
| 方向键、`PageUp/PageDown` | 改变选中项或翻页。全铺态上下移动一行 |
| `Ctrl+Shift+K` | 切换迷你候选条与四行动态键盘 |
| `` Ctrl+` `` | 打开模式菜单。按 `1/2/3/4` 选区块、全形、收藏或混合，按 `U/I` 打开反查或详情 |
| 右 `Shift` 单按 | 在悬浮窗内切换 EN。组字中切入时先提交已按字母。进入 EN 后目标应用直接接收键盘，悬浮窗保持可见 |
| `Esc` | 按当前状态关闭菜单或抽屉、收起全铺或清空组字。空闲时隐藏并归还焦点 |

顶栏可切换 BCDA/ABCD、文字说明/纯符号、钉住与主题。模式菜单含字母对照、悬停提示和上屏方式。反查支持字符、码点、编码和关键词，也可读取剪贴板。点击结果后可查看拆解并上屏。

### 码表示例

以下位置基于原始 v7-A1 码表和 BCDA 顺序。

- **形层 `AAHA`** 按 `1` 上屏 `○`。
- **拟层 `DECT`** 按 `5` 上屏 `🐱`。
- **形层 `AAYA`** 全铺后选第 16 项上屏 `𑌠`。也可反查 `U+11320` 后从详情上屏。
- **附层 `AGAX`** 按 `1` 上屏 `U+0301`。候选以带圆底座的字形预览。

## 配置与资源更新

托盘「打开配置目录」打开可执行文件所在目录。首次正常启动生成同级 `config.json`。手动编辑时先退出程序，修改后重启。

| 字段 | 默认值与取值 |
| --- | --- |
| `hotkey` | `"Ctrl+Shift+U"`。可组合 Ctrl、Shift、Alt、Win 与 A–Z、0–9 或 F1–F24 中的一个主键 |
| `theme` | 默认 `"jade"`，可用 `"obsidian"` 或 `"paper"` |
| `keyboardVersion` | 默认 `"text"`，可用 `"symbol"` |
| `mini`、`pinned` | 默认分别为 `true`、`false` |
| `outputMode` | 默认 `"auto"`，也可指定 `"sendInput"` 或 `"clipboard"` |
| `focusDelayMs` | 默认 `100`，有效范围 0–1000 ms。把焦点切回目标后等待 |
| `clipboardRestoreDelayMs` | 默认 `250`，有效范围 120–2000 ms。发出粘贴后等待再还原剪贴板 |
| `order` | 默认 `"BCDA"`，可用 `"ABCD"` |
| `showAlpha`、`showHoverHint` | 默认均为 `true`。切换到纯符号版时关闭字母对照，可从菜单开启 |
| `x`、`y` | 拖动后保存桌面坐标。默认 `null`，初次呼出按目标屏幕定位 |

退出程序后可直接替换产物同级 `web/v7-symbol-map.js` 或 `web/data/v7-a1/keymap-data.js`，重新启动使其生效。码表引用的雪碧图须配套更换。重新构建会按文件修改时间同步上层资源。

自动模式按目标进程选择上屏方式。Obsidian、VS Code、Notion、Chrome、Edge、微信等已识别应用走剪贴板，其余走 SendInput。可以在托盘或悬浮窗内切换模式。已有配置中的显式模式仍有效。

单次上屏先隐藏悬浮窗，再切回目标。SendInput 将 UTF-16 代码单元按原序交给 Windows。剪贴板方式发送 Ctrl+V，在等待后恢复原文本。期间其他应用写入的新剪贴板内容会保留。两种方式都要求原目标窗口取得前台焦点。Windows 可能阻止向更高权限的应用注入按键。

先退出托盘程序，再从命令行对 `UnicodeImeOverlay.exe` 使用 `--check-web` 可检查虚拟域名。结果写到可执行文件同级的 `web-check.txt`。退出码 0 表示码表、三个示例查询和 14 张雪碧图通过检查，退出码 2 表示已有实例。

## 本机验证

### 2026-12-02 上屏链路修订

- Release 构建 0 错误、0 警告。26 项单测通过，包含互斥名隔离、配置和自动分流测试。
- Obsidian 实时预览用库外临时库实测。自动剪贴板精确上屏 `○`、`🐱`、`𑌠` 并恢复剪贴板原文本。英文直通下连打 `abc123`，悬浮窗保持可见，按 `Ctrl+Shift+U` 回到组字。
- Chrome 本地表单通过自动剪贴板上屏 `○`。Windows 记事本通过自动 SendInput 上屏 `○`。
- 本机单屏实测原生拖动及坐标保存。关闭锁定的目标窗口后，失败提示在悬浮窗内显示。
- 微信、不同 DPI 的双屏拖动与连续日用未实测。

### 2026-12-01 初版

- Release 构建 0 错误、0 警告，16 项单元测试通过。
- WebView2 虚拟域名读取 35,727 条码表记录，14 张雪碧图解码通过。
- 真实 Windows 记事本验证 `Ctrl+Shift+U` 呼出，SendInput 上屏 `○`、`🐱`、`𑌠`，以及空组字按 Esc 后的焦点归还。
- 记事本验证剪贴板上屏 `○`、`𐓪`、`U+0301`，原文本恢复，钉住模式可连续上屏并返回悬浮窗。
- Obsidian 编辑区未实测。
