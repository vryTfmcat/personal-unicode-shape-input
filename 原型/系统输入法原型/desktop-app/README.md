# Unicode 桌面悬浮输入器

v0.8.0 提供区块、全形、收藏和混合模式。全形使用 84,403 字的七层码表，可通过「切层」循环 G/T/X/Z/Y/W/V，支持 BCDA 和 ABCD。

在目标输入窗口置好光标，按 Ctrl+Shift+U 呼出悬浮器，选择「全形」。Ctrl+Shift+E 展开或收起候选，数字键或空格、回车确认。可输入字符、码点或编码反查。全形示例见上层网页入口。

## 构建

需要 .NET 9 SDK、Windows Forms 和 WebView2 Evergreen Runtime。解压 Windows 发布包，再从其 `web/` 复制以下运行数据到源码目录。命令中的路径均相对于本文件。

- `web/data/v8-batch3.js` 到同路径。
- `web/fonts/*.ttf` 到同目录。
- `web/data/three-modes-data.js` 与 `web/data/v7-a1/` 到上一级的 `data/`。

在本目录运行 `.\build.cmd Release`；运行 `dotnet test .\tests\UnicodeImeOverlay.Tests.csproj -c Release` 执行测试。可执行文件位于 `bin/Release/net9.0-windows/`，同一 Windows 会话运行一个实例。

若持有封版的 `baseline.json` 和同目录的 `key-design.json`，可用 `python build-v8-data.py <baseline.json>` 生成全形数据。脚本检查基线哈希。
