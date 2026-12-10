# PWA 与公开 v8 Rime 候选验收（2026-12-10）

本轮仅在本地隔离分支完成，未推送、合并或覆盖线上 Pages，未将 Rime ZIP 上传 GitHub Release。原工作树、个人码表、鸿蒙、Android、Windows 二进制均未被此轮导出修改。

## PWA

页面改动在独立 `codex/pwa-pages` 分支，基于既有 gh-pages 展示页；构建与测试工具在 `codex/pwa-rime-public` 分支。候选包含 manifest、四张安装图标、Service Worker、相对路径注册脚本与七个页面的 head 元数据。privacy.html 正文保持原样。既有展示页内容、v8 数据与 18 张雪碧图没有替换。

- HTTP 根路径按真实 Pages 子路径 `/personal-unicode-shape-input/` 验证。
- Edge 158.0.4370.61 实测 manifest 解析、SW 注册接管、123 个静态资源预缓存通过；资源共 127,891,366 字节（约 122 MiB）。首次下载结束后才显示“离线资源已就绪”。
- 浏览器断网后新开页面冷启动、○ → AAHA 反查、AAHA → ○ 候选、七层引擎查询、18 张雪碧图解码全部通过，页面异常 0。
- 模拟下一版 SW：旧版继续工作，试打内容保持，用户确认更新后刷新并切换新缓存；不缓存不相关请求、查询文本或外部资源。
- iOS/iPadOS 已配置 Safari 添加到主屏幕元数据；**没有 Apple 真机、macOS 或 Linux 浏览器验收**。本 PWA 是网页查码/试打工具，不能注册为系统输入法。浏览器清理缓存或系统回收存储后需重新联网准备。外部帮助和反馈链接需要联网。

复现：准备 Python 3（Pillow、PyYAML）及 Node，给本工具目录上级 `.tooling/pwa-test` 安装 `playwright@1.65.2`，本机需 Edge。然后执行：

```powershell
node 工具/test_pwa_offline.cjs <Pages候选目录> release/pwa-verification.json
```

图标与缓存表更新由 `工具/build_pwa_precache.py --site-dir <Pages候选目录> --icon-source <公开图标PNG>` 生成；每次静态文件变化后重新生成并验收，SW 内容版本随资源摘要变化。

## Rime

- 产物：`release/Unicode形符输入法-v8-rime-public.zip`，781,610 字节，23 个文件；另附 `.zip.sha256`。
- SHA-256：`411bd133ce0b236a2dad41f42233242df429fa7d9b45f6f452c0aaa5f9e7a3c4`。
- 5 个可选方案：BCDA 符号 GTXV、ABCD 符号 GTXV、ABCD 七层全集、BCDA BMP 汉字 Z、BCDA 谚文与西夏 YW。
- 全集 84,403 字逐项匹配已发布的 v8 公共数据；非全集方案也核对覆盖数量。保留公开 D3 路径和权重，移除 Windows 皮肤/图标与 Lua 专用展开提示，形成跨客户端纯词典方案。
- 不读取或导出个人 codebooks，不附私人别名、私人备注、用户学习库、同步库、笔记、私有符号档案或实验草稿。示例配置命名为 `default.custom.example.yaml`，避免覆盖用户配置。
- 使用现有小狼毫 0.17.4 的 Rime DLL，在临时用户目录重新部署 5 个方案，12 组实际候选查询全部通过；没有改动当前小狼毫用户目录。
- ZIP README 说明仓、鼠须管、Fcitx5-Rime/IBus-Rime、小狼毫、同文的导入方式及隐私链接。未声称逐个客户端实机验收。

复现：

```powershell
python 工具/package_public_v8_rime.py --rime-dir <只读v8方案源目录> --baseline-js <公开data/v8-batch3.js>
python 工具/test_public_rime_native.py --zip release/Unicode形符输入法-v8-rime-public.zip --weasel-root <现有小狼毫安装目录> --report release/rime-native-verification.json
python 工具/check_pwa_rime_privacy.py --site-dir <Pages候选目录> --zip release/Unicode形符输入法-v8-rime-public.zip --report release/privacy-verification.json
```

## 隐私检查

125 个 PWA 资产文件（含 SW 与缓存表）、23 个 Rime 包内文件检查通过：个人路径、密钥正文、凭证赋值命中 0；PWA 缓存白名单不含个人 codebooks/配置；Rime 所有编码条目通过公共基准白名单比对。生成的报告与 ZIP 集中在本分支根级 `release/`，该目录忽略提交。此检查针对本轮候选，不等于改写或清理仓库历史。

独立报告：`pwa-verification.json`、`rime-public-verification.json`、`rime-native-verification.json`、`privacy-verification.json`。
