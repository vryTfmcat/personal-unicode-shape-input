(function (root) {
  'use strict';

  const STORAGE_KEY = 'unishape_web_lang';

  function detectLang() {
    try {
      const p = new URLSearchParams(location.search).get('lang');
      if (p === 'en' || p === 'zh') return p;
    } catch {}
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch {}
    const nav = (navigator.language || navigator.userLanguage || '').toLowerCase();
    return nav.startsWith('zh') ? 'zh' : 'en';
  }

  const STRINGS = {
    zh: {
      // Common nav & footer
      navOverview: '总览与设计',
      navTextKbd: '版本 1：文字说明键盘',
      navTextKbdShort: '文字说明键盘',
      navSymbolKbd: '版本 2：纯符号动态键盘',
      navSymbolKbdShort: '纯符号动态键盘',
      navViewer: '交互浏览器',
      navMap: '全域地图',
      navAudit: '视觉归桶审图',
      navGlyphMap: '字形地图（35,718 字 2D 地图）',
      navGlyphRank: '字形特征评分（84,393 字）',
      navGlyphRankShort: '字形特征评分',
      navShowcase: '全域视觉展厅（万字星海 / 四键解剖台）↗',
      themeLight: '☀ 浅色主题',
      themeDark: '🌙 深色主题',
      langBtnLabel: '🌐 EN',
      langBtnTitle: 'Switch to English UI',
      privacyLink: '隐私政策',

      // index.html
      idxBadge: 'v8 · 84,403 七层全域四键',
      idxH1: 'UniShape IME · Unicode 型符输入法（原型与设计台）',
      idxHeroH2: '从规则浏览器到系统输入法：两个可交互体验版本',
      idxHeroBody: '全形 v8 收录 G 几何 29,372、T 拟像 4,975、X 附标 2,269、Z 汉字 28,056、Y 谚文 11,620、W 西夏 6,959、V 契丹与余项 1,152。<code>A = S / U</code> 留空，<code>BCDA ↔ ABCD</code> 双向可逆。',
      idxDownloadBtn: '下载客户端与方案包（Windows 0.2.5 EN/中文 · Release）',
      idxCard1Badge: '版本 1 · 规则调试与学习',
      idxCard1H3: '文字说明动态键盘',
      idxCard1Body: '采用手机 26 键 QWERTY 布局。每个键帽清晰显示字母、键义简述与剩余字数；第 4 位视觉桶直接显示雪碧图代表字形。',
      idxCard1CapA: '圆椭圆',
      idxCard1CapB: '折角',
      idxCard1CapC: '开弧',
      idxCard1CapL: '多边形',
      idxCard1CapP: '箭头',
      idxCard1Cta: '进入文字说明键盘 →',
      idxCard2Badge: '版本 2 · 零文字直觉验收',
      idxCard2H3: '纯 Unicode 符号动态键盘',
      idxCard2Body: '键帽上<strong>只显示代表该规则含义的 Unicode 符号</strong>（默认隐藏字母与文字），按下 B → C → D → A 的每一位，整块键盘即时跳变为下一级对应符号或中心代表字形雪碧图。适合发给他人直接上手体验、验收符号直觉性。',
      idxCard2Cta: '进入纯符号动态键盘 →',
      idxCard3Badge: 'v8 · 84,403 全量检索',
      idxCard3H3: '全键位交互浏览器',
      idxCard3Body: '支持 G / T / X / Z / Y / W / V 七层逐键浏览，可按码位、字符、主码或 D3 次路径检索，并支持 <code>BCDA ↔ ABCD</code> 切换与雪碧图字形查看。',
      idxCard3Cta: '进入交互浏览器 →',
      idxCard4Badge: '16 项形态 · 高维向量评分',
      idxCard4H3: '字形特征组合评分与检索',
      idxCard4Body: '用 16 项可解释形态滑杆（忽略/正向/反向/权重）与自定义正反例方向向量对全库 84,393 字（轮廓 128 维）或 DINOv2 35,710 子集实时评分排序，支持配方 JSON 存取与全量 CSV 导出。',
      idxCard4Cta: '进入字形特征评分 →',
      idxCard5Badge: '26×26 BC 平面热力矩阵',
      idxCard5H3: '全域键位地图',
      idxCard5Body: '按码层展示 26×26 BC 平面分布与字数热力，点击任意有字格即可按 D 键下钻查看候选与代表字形。',
      idxCard5Cta: '进入全域地图 →',
      idxCard6Badge: 'v8-P2 视觉归桶抽样',
      idxCard6H3: '视觉归桶审图卡片',
      idxCard6Body: '单页抽样展示扩容后六大非 Z 几何 BCD 格、T1 拟像两大行（人物与动物）及 X 附标 7 个有图分支的代表字形与桶内样本。',
      idxCard6Cta: '查看审图卡片 →',
      idxFeatH3: '1. 功能设计重点',
      idxFeatList: '<li><strong>七层切换</strong>：从模式菜单直接选层，也可按「切层」循环。右 Shift 切换英文直通。</li><li><strong>双顺序无缝投影</strong>：<code>BCDA</code>（先规则后视觉）与 <code>ABCD</code>（先视觉/大类后规则）同源切换。</li><li><strong>半码 G8 聚合与平铺</strong>：1–3 位支持按全码桶聚合代表字（降序排列、显示补全后缀与字数），也支持平铺全部。</li><li><strong>双态候选窗</strong>：收起态 ≤9 项数字直选；<code>Ctrl+Shift+E</code> 切换全铺网格，保持高亮焦点。</li><li><strong>反查与引导演示</strong>：支持字符、码点、四码前缀与中英文关键词反查，并一键在虚拟键盘亮灯引导按键。</li>',
      idxStyleH3: '2. UI 与视觉风格',
      idxStyleList: '<li><strong>字形标本盒气质</strong>：固定卡片外框与低饱和角标，字形永远是视觉核心。</li><li><strong>深色墨绿 / 浅纸色双主题</strong>：白底黑字雪碧图在深色下自动反色增透，保证细笔画锐利可见。</li><li><strong>不可见与附标显形</strong>：附标自动加虚线圆底座 <code>◌</code> 预览，上屏提交原始码点。</li><li><strong>三色状态 + 文字双提示</strong>：绿（几何）、琥珀（拟像）、蓝（附标）与文字标签同步呈现，不靠猜色。</li>',
      idxKeysH3: '3. 默认快捷键（可在实体键盘试按）',
      idxKeysRows: '<tr><td><kbd>A–Z</kbd></td><td>输入编码（同步高亮虚拟键帽）</td></tr><tr><td><kbd>1–9</kbd></td><td>收起态直选候选 / 进入聚合桶</td></tr><tr><td><kbd>Space</kbd> / <kbd>Enter</kbd></td><td>确认高亮候选或自动补全桶</td></tr><tr><td><kbd>Ctrl+Shift+E</kbd></td><td>切换候选窗收起 / 全铺网格</td></tr><tr><td><kbd>Ctrl+`</kbd></td><td>打开模式菜单（1–7 切层，U 反查）</td></tr><tr><td><kbd>右 Shift</kbd> 单按</td><td>切换 Unicode / 英文直通</td></tr><tr><td><kbd>Backspace</kbd> / <kbd>Esc</kbd></td><td>退回上一键位 / 取消当前组字</td></tr>',
      idxTryH3: '试打编码',
      idxTryThChar: '字符',
      idxTryThLayer: '层',
      idxTryD3: '⊛ 的 D3 次路径为 <kbd>SFV</kbd> / <kbd>WBL</kbd> / <kbd>ODL</kbd>。',

      // Keyboard pages common
      kbTextBadge: '版本 1 · 文字说明版',
      kbTextH1: 'v8 · 84,403 动态规则键盘（手机 QWERTY 调试台）',
      kbSymBadge: '版本 2 · 纯 Unicode 符号版',
      kbSymH1: 'v8 · 84,403 符号动态键盘（逐级跳变验收页）',
      kbLoading: '正在载入七层码表和键盘…',
      kbRetry: '重新加载键盘',
      kbSlow: '码表仍在下载，可以继续等待或重新加载。',
      kbLoadFail: '键盘未能载入。请重新加载，或在浏览器中打开此页。',
      kbNoScript: '此键盘需要 JavaScript。请启用后重新打开网页。',
      kbTextShellAria: '仿真手机输入法调试框',
      kbSymShellAria: '纯符号动态手机键盘调试框',
      kbToggleAlphaText: '字母角标',
      kbToggleAlphaSym: '显示字母对照',
      kbToggleHintText: '悬停释义',
      kbToggleHintSym: '悬停提示',
      kbTargetHeadText: '试打输出',
      kbTargetHeadSym: '模拟目标应用输入框（键帽仅显示代表符号，按每位自动跳变）',
      kbCopy: '复制',
      kbClear: '清空',
      kbEditorPhText: '在此试打 Unicode 字符…',
      kbEditorPhSym: '直接看键盘上的符号选形输入…',
      kbEditorAria: '试打输出',
      kbResetEsc: '重置 Esc',
      kbMenuHeader: '模式菜单（Ctrl + `）',
      kbCloseMenu: 'Esc 关闭',
      kbLayerGTitle: '1 · G 几何', kbLayerGSub: '29,372 字',
      kbLayerTTitle: '2 · T 拟像', kbLayerTSub: '4,975 字',
      kbLayerXTitle: '3 · X 附标', kbLayerXSub: '2,269 字',
      kbLayerZTitle: '4 · Z 汉字', kbLayerZSub: '28,056 字',
      kbLayerYTitle: '5 · Y 谚文', kbLayerYSub: '11,620 字',
      kbLayerWTitle: '6 · W 西夏', kbLayerWSub: '6,959 字',
      kbLayerVTitle: '7 · V 契丹与余项', kbLayerVSub: '1,152 字',
      kbOrderBCDATitle: 'BCDA 顺序', kbOrderBCDASub: '先规则后视觉',
      kbOrderABCDTitle: 'ABCD 顺序', kbOrderABCDSub: '先视觉/大类后规则',
      kbGroupGroupedTitle: 'G8 聚合代表字', kbGroupGroupedSub: '半码每桶一代表',
      kbGroupFlatTitle: '平铺全部候选', kbGroupFlatSub: '半码直接平铺字符',
      kbCompatAllTitle: '全库 84,403', kbCompatAllSub: '显示全部字符',
      kbCompatLocalTitle: '本机可显', kbCompatLocalSub: '当前系统字库支持',
      kbCompatUniTitle: '通用 T1 · 64,698', kbCompatUniSub: 'Win/安卓/鸿蒙通用',
      kbGuideH2Text: '一键体验引导（亮灯带打 BCDA / ABCD）',
      kbGuideDescText: '点击任意目标字符，虚拟键盘会一步步高亮对应键位，直观体会四级跳转与同桶聚簇。',
      kbGuideH2Sym: '四步纯符号跳变演示',
      kbGuideDescSym: '点击示例后只看键盘上的代表符号与高亮提示，依次完成 B → C → D → A 四级切换（如需完全零文字体验，可取消上方「悬停提示」）。',
      kbInspectH2Text: '字符详情与编码拆解',
      kbInspectH2Sym: '当前字符拆解（反查与规则验证）',
      kbSearchH2Text: '反查（字符 / 码点 / 四码 / 关键词）',
      kbSearchH2Sym: '反查与一键演示',
      kbSearchPh: '例如：○、U+2197、PBKA、箭头、arrow、明',

      // app.js dynamic strings
      layerLabelG: 'G 几何',
      layerLabelT: 'T 拟像',
      layerLabelX: 'X 附标',
      layerLabelZ: 'Z 汉字',
      layerLabelY: 'Y 谚文',
      layerLabelW: 'W 西夏',
      layerLabelV: 'V 契丹与余项',
      enPassthroughBadge: 'EN · 英文直通',
      compatSuffixLocal: ' · 本机',
      compatSuffixUni: ' · T1',
      compatLineT1: '兼容 T1 · 全平台通用（Win / 安卓 / 鸿蒙原生可显）',
      compatLineT3: '兼容 T3 · 需额外字体（目标应用未装专有字体时可能显示方框）',
      compatLineT2: '兼容 T2 · 部分平台原生可显（{plats}）',
      platWin: 'Win',
      platAndroid: '安卓',
      platHarmony: '鸿蒙',
      caretLast: '末字「{ch}」 {hex} · {units}',
      caretCount: '总字符 {count}',
      slotWait: '待选',
      slotBackTitle: '点击退回到第 {n} 位之前',
      stageEn: '英文直通中（按 右Shift 或底部 [EN/Uni] 切回 Unicode）',
      matchTotal: '当前候选 {count} 字',
      groupBtnGrouped: 'G8 代表字聚合',
      groupBtnFlat: '平铺全部字符',
      expandBtnOpen: '全铺 (Ctrl+Shift+E)',
      expandBtnClose: '收起 (Ctrl+Shift+E)',
      candEnSummary: '英文直通模式：按键直接输入字母',
      candGuideSummary: '引导中：按提示键输入「{ch}」({code})',
      candIdleSummary: '请按下键盘第 1 位开始查码，或从右侧选一个体验引导',
      candEmptySummary: '空结果：{seq} 无匹配，按 Backspace 退格',
      candGroupedSummary: '命中 {total} 字 → 聚合为 {buckets} 个全码代表位',
      candExactSummary: '四码 {seq} · 共 {total} 字（回车上屏高亮字）',
      candFlatSummary: '平铺共 {total} 字{shown}',
      candFlatShown: '（已显示 {n}）',
      badgeChars: '{n}字',
      bucketTitle: '代表字「{ch}」· 点击展开全码桶 {code}（{n} 字）',
      warnT3: 'T3：需额外字体，目标应用可能显示方框',
      warnLocal: '本机系统字库缺字，目标应用可能显示方框',
      warnSuffix: '（可能缺字）',
      moreRemaining: '还有 {n} 项',
      hoverIdle: '悬停或按下按键查看当前层含义',
      hoverKeyCount: '{n} 字',
      vkKeyTitle: '{k} · {full} ({n} 字)',
      fnLayerSub: '切层',
      fnBackSub: '退格',
      fnMenu: '菜单',
      fnEnBack: '中/Uni',
      fnEnSub: '右Shift',
      fnSpace: '空格 · 确认高亮',
      fnSpaceSubOn: 'Space',
      fnSpaceSubOff: '输入空格',
      fnOrderSub: '切序',
      fnEnterSub: '上屏',
      inspectEmpty: '输入编码或点击任意候选后，在这里查看码点、结构拆解与 D3 次路径。',
      inspectLayer: '{cp} · 层 {layer}',
      inspectD3: 'D3 次路径：{paths}',
      inspectCommit: '上屏此字符',
      inspectReplay: '用虚拟键盘演示打法',
      demoDesc: '演示「{ch}」({code})',
      lookupDemoDesc: '反查引导「{ch}」({code})',
      searchHint: '支持输入字符（如 ○、↗、明）、码点（U+25CB）、四码或前缀（如 PBKA）或关键词（如 箭头、arrow、双孔）。',
      searchEmpty: '未找到匹配结果。',

      // pwa-register.js
      pwaPreparing: '正在准备离线资源，首次需联网下载约 122 MB…',
      pwaIosHelp: 'iPhone/iPad：Safari 分享 → 添加到主屏幕。外部链接需要联网。',
      pwaInstallBtn: '安装 UniShape',
      pwaUpdateBtn: '新版已就绪，更新并刷新',
      pwaUnsupported: '此浏览器暂不支持离线准备；页面仍可联网使用。',
      pwaReadyOnline: '离线资源已就绪，可添加到主屏幕。',
      pwaReadyOffline: '离线模式 · 查码与字形可用',
      pwaFailedSpace: '离线准备未完成，请留出存储空间并联网重试。',
      pwaFailedNet: '离线准备未完成，请保持联网并重新打开。',
      pwaConfirmReload: '更新将刷新页面，请先复制尚未保存的试打内容。现在更新？',
    },
    en: {
      // Common nav & footer
      navOverview: 'Overview',
      navTextKbd: 'V1: Text-Label Keyboard',
      navTextKbdShort: 'Text Keyboard',
      navSymbolKbd: 'V2: Symbol-Only Keyboard',
      navSymbolKbdShort: 'Symbol Keyboard',
      navViewer: 'Browser',
      navMap: 'Keymap',
      navAudit: 'Bucket Audit',
      navGlyphMap: 'Glyph Map (35,718 2D)',
      navGlyphRank: 'Glyph Scoring (84,393)',
      navGlyphRankShort: 'Glyph Scoring',
      navShowcase: 'Visual Showcase ↗',
      themeLight: '☀ Light',
      themeDark: '🌙 Dark',
      langBtnLabel: '🌐 中文',
      langBtnTitle: '切换为简体中文界面',
      privacyLink: 'Privacy Policy',

      // index.html
      idxBadge: 'v8 · 84,403 · 7-Layer 4-Key',
      idxH1: 'UniShape IME · Visual-Shape Unicode Demo & Studio',
      idxHeroH2: 'From rule browser to system IME: two interactive web demos',
      idxHeroBody: 'Full-shape v8 covers <strong>84,403 Unicode 17 characters</strong>: G Geometric 29,372 · T Pictographic 4,975 · X Diacritics 2,269 · Z CJK Han 28,056 · Y Hangul 11,620 · W Tangut 6,959 · V Khitan &amp; Misc 1,152. <code>A = S / U</code> reserved, <code>BCDA ↔ ABCD</code> reversible.',
      idxDownloadBtn: 'Download Clients & Schemas (Windows 0.2.5 EN/中文 · Release)',
      idxCard1Badge: 'Version 1 · Learning & Debugging',
      idxCard1H3: 'Text-Label Dynamic Keyboard',
      idxCard1Body: '26-key QWERTY layout. Each keycap shows the letter, concise shape meaning, and remaining character count; Key 4 displays the sprite glyph for each visual bucket.',
      idxCard1CapA: 'Circle',
      idxCard1CapB: 'Angle',
      idxCard1CapC: 'Arc',
      idxCard1CapL: 'Poly',
      idxCard1CapP: 'Arrow',
      idxCard1Cta: 'Open Text-Label Keyboard →',
      idxCard2Badge: 'Version 2 · Zero-Text Intuition Test',
      idxCard2H3: 'Symbol-Only Dynamic Keyboard',
      idxCard2Body: 'Keycaps show <strong>only representative Unicode symbols</strong> (letters and labels hidden by default). Press B → C → D → A and the entire keyboard morphs live to the next level’s shapes or bucket representative sprites.',
      idxCard2Cta: 'Open Symbol-Only Keyboard →',
      idxCard3Badge: 'v8 · 84,403 Full Lookup',
      idxCard3H3: 'Interactive Keymap Browser',
      idxCard3Body: 'Browse all 7 layers (G / T / X / Z / Y / W / V) key by key, search by code point, character, primary code, or D3 alternate path, switch <code>BCDA ↔ ABCD</code>, and inspect sprite glyphs.',
      idxCard3Cta: 'Open Browser →',
      idxCard4Badge: '16 Features · Vector Scoring',
      idxCard4H3: 'Glyph Feature Scoring & Search',
      idxCard4Body: 'Rank 84,393 glyphs (128-D contour vectors) or the 35,710 DINOv2 subset live using 16 interpretable shape sliders and positive/negative example vectors, with JSON recipe save/load and CSV export.',
      idxCard4Cta: 'Open Glyph Scoring →',
      idxCard5Badge: '26×26 BC Heatmap Matrix',
      idxCard5H3: 'Full Keymap Heatmap',
      idxCard5Body: 'Inspect the 26×26 BC plane distribution and glyph counts per layer; click any non-empty cell to drill down by D key and preview representative glyphs.',
      idxCard5Cta: 'Open Keymap →',
      idxCard6Badge: 'v8-P2 Visual Bucket Samples',
      idxCard6H3: 'Visual Bucket Audit Cards',
      idxCard6Body: 'Single-page sample sheet showing expanded non-Z geometric BCD cells, two pictographic rows (people &amp; animals), and 7 rendered diacritic branches with bucket samples.',
      idxCard6Cta: 'View Audit Cards →',
      idxFeatH3: '1. Core Design',
      idxFeatList: '<li><strong>7-Layer Switching</strong>: Pick any layer from the mode menu, or tap <code>Layer</code> to cycle. Tap Right Shift for English passthrough.</li><li><strong>Dual Order Projection</strong>: Switch seamlessly between <code>BCDA</code> (rule-first) and <code>ABCD</code> (visual/category-first).</li><li><strong>G8 Grouping &amp; Flat Mode</strong>: Keys 1–3 group by 4-key bucket representative (sorted by size with suffix &amp; count), or expand all glyphs flat.</li><li><strong>Dual Candidate View</strong>: Collapsed strip shows ≤9 numbered picks; press <code>Ctrl+Shift+E</code> to expand a full grid.</li><li><strong>Reverse Lookup &amp; Guided Mode</strong>: Search by character, code point, 4-key prefix, or EN/ZH keywords and replay keystrokes with lit-up keys.</li>',
      idxStyleH3: '2. UI & Visual Style',
      idxStyleList: '<li><strong>Specimen Box Aesthetic</strong>: Fixed card frames and muted badges keep glyphs front and center.</li><li><strong>Dark Jade / Light Paper Themes</strong>: Black-on-white sprites auto-invert in dark mode for crisp thin strokes.</li><li><strong>Visible Combining Marks</strong>: Combining diacritics render on a dotted circle base <code>◌</code> while committing raw code points.</li><li><strong>Color + Text Dual Cues</strong>: Green (Geometric), amber (Pictographic), and blue (Diacritics) paired with labels.</li>',
      idxKeysH3: '3. Shortcuts (Physical Keyboard)',
      idxKeysRows: '<tr><td><kbd>A–Z</kbd></td><td>Type code (highlights virtual keycap)</td></tr><tr><td><kbd>1–9</kbd></td><td>Pick candidate / enter bucket (collapsed)</td></tr><tr><td><kbd>Space</kbd> / <kbd>Enter</kbd></td><td>Commit highlighted item / expand bucket</td></tr><tr><td><kbd>Ctrl+Shift+E</kbd></td><td>Toggle collapsed strip / full grid</td></tr><tr><td><kbd>Ctrl+`</kbd></td><td>Open mode menu (1–7 layers, U lookup)</td></tr><tr><td><kbd>Right Shift</kbd></td><td>Toggle Unicode / English passthrough</td></tr><tr><td><kbd>Backspace</kbd> / <kbd>Esc</kbd></td><td>Step back one key / clear composition</td></tr>',
      idxTryH3: 'Try These Codes',
      idxTryThChar: 'Char',
      idxTryThLayer: 'Layer',
      idxTryD3: 'D3 alternate paths for ⊛: <kbd>SFV</kbd> / <kbd>WBL</kbd> / <kbd>ODL</kbd>.',

      // Keyboard pages common
      kbTextBadge: 'Version 1 · Text-Label Mode',
      kbTextH1: 'v8 · 84,403 Dynamic Shape Keyboard (QWERTY Studio)',
      kbSymBadge: 'Version 2 · Symbol-Only Mode',
      kbSymH1: 'v8 · 84,403 Symbol Dynamic Keyboard (Morphing Preview)',
      kbLoading: 'Loading 7-layer table and keyboard…',
      kbRetry: 'Reload Keyboard',
      kbSlow: 'Data is still downloading. Wait a moment or reload.',
      kbLoadFail: 'Could not load the keyboard. Please reload or open in a full browser.',
      kbNoScript: 'This keyboard requires JavaScript. Enable it and reload.',
      kbTextShellAria: 'Simulated mobile IME studio',
      kbSymShellAria: 'Symbol-only dynamic keyboard studio',
      kbToggleAlphaText: 'Key letters',
      kbToggleAlphaSym: 'Show letters',
      kbToggleHintText: 'Hover hints',
      kbToggleHintSym: 'Hover hints',
      kbTargetHeadText: 'Output box',
      kbTargetHeadSym: 'Target box (symbol-only keycaps morph live with each key)',
      kbCopy: 'Copy',
      kbClear: 'Clear',
      kbEditorPhText: 'Try typing Unicode characters here…',
      kbEditorPhSym: 'Pick by symbol shape directly on the keyboard…',
      kbEditorAria: 'Test output box',
      kbResetEsc: 'Reset Esc',
      kbMenuHeader: 'Mode Menu (Ctrl + `)',
      kbCloseMenu: 'Esc Close',
      kbLayerGTitle: '1 · G Geometric', kbLayerGSub: '29,372 chars',
      kbLayerTTitle: '2 · T Pictographic', kbLayerTSub: '4,975 chars',
      kbLayerXTitle: '3 · X Diacritics', kbLayerXSub: '2,269 chars',
      kbLayerZTitle: '4 · Z CJK Han', kbLayerZSub: '28,056 chars',
      kbLayerYTitle: '5 · Y Hangul', kbLayerYSub: '11,620 chars',
      kbLayerWTitle: '6 · W Tangut', kbLayerWSub: '6,959 chars',
      kbLayerVTitle: '7 · V Khitan & Misc', kbLayerVSub: '1,152 chars',
      kbOrderBCDATitle: 'BCDA Order', kbOrderBCDASub: 'Rule-first, then visual',
      kbOrderABCDTitle: 'ABCD Order', kbOrderABCDSub: 'Visual/category-first',
      kbGroupGroupedTitle: 'G8 Group Reps', kbGroupGroupedSub: '1 rep per 4-key bucket',
      kbGroupFlatTitle: 'Flat All', kbGroupFlatSub: 'Show all matching chars',
      kbCompatAllTitle: 'All 84,403', kbCompatAllSub: 'Show every character',
      kbCompatLocalTitle: 'Local Font', kbCompatLocalSub: 'Supported by OS fonts',
      kbCompatUniTitle: 'Common T1 · 64,698', kbCompatUniSub: 'Win / Android / Harmony',
      kbGuideH2Text: 'Guided Demos (Lit-up BCDA / ABCD)',
      kbGuideDescText: 'Click any target character and the keyboard lights up each key step-by-step to show the 4-key narrowing.',
      kbGuideH2Sym: '4-Step Symbol-Only Morphing Demos',
      kbGuideDescSym: 'Click an example and follow the highlighted symbols through B → C → D → A (uncheck "Hover hints" above for a pure zero-text test).',
      kbInspectH2Text: 'Character Details & Breakdown',
      kbInspectH2Sym: 'Character Breakdown (Lookup & Verification)',
      kbSearchH2Text: 'Reverse Lookup (char / U+hex / code / keyword)',
      kbSearchH2Sym: 'Reverse Lookup & Replay',
      kbSearchPh: 'e.g. ○, U+2197, PBKA, arrow, fish, circle',

      // app.js dynamic strings
      layerLabelG: 'G Geometric',
      layerLabelT: 'T Pictographic',
      layerLabelX: 'X Diacritics',
      layerLabelZ: 'Z CJK Han',
      layerLabelY: 'Y Hangul',
      layerLabelW: 'W Tangut',
      layerLabelV: 'V Khitan & Misc',
      enPassthroughBadge: 'EN · Passthrough',
      compatSuffixLocal: ' · Local',
      compatSuffixUni: ' · T1',
      compatLineT1: 'Compat T1 · Universal (Win / Android / Harmony)',
      compatLineT3: 'Compat T3 · Needs extra font (may show tofu box)',
      compatLineT2: 'Compat T2 · Partial OS support ({plats})',
      platWin: 'Win',
      platAndroid: 'Android',
      platHarmony: 'Harmony',
      caretLast: 'Last "{ch}" {hex} · {units}',
      caretCount: 'Chars {count}',
      slotWait: 'Wait',
      slotBackTitle: 'Click to step back before key {n}',
      stageEn: 'English passthrough (Right Shift or [EN/Uni] to return)',
      matchTotal: '{count} matches',
      groupBtnGrouped: 'G8 Group Reps',
      groupBtnFlat: 'Flat All',
      expandBtnOpen: 'Grid (Ctrl+Shift+E)',
      expandBtnClose: 'Less (Ctrl+Shift+E)',
      candEnSummary: 'English passthrough: type letters directly',
      candGuideSummary: 'Guided: press highlighted keys for "{ch}" ({code})',
      candIdleSummary: 'Press Key 1 to search, or pick a guided demo on the right',
      candEmptySummary: 'No match for {seq} — press Backspace',
      candGroupedSummary: '{total} chars → {buckets} 4-key bucket reps',
      candExactSummary: 'Code {seq} · {total} chars (Enter to commit)',
      candFlatSummary: 'Flat: {total} chars{shown}',
      candFlatShown: ' ({n} shown)',
      badgeChars: '{n}',
      bucketTitle: 'Rep "{ch}" · Click to open bucket {code} ({n} chars)',
      warnT3: 'T3: Requires extra font; may render as a box',
      warnLocal: 'Missing in default OS fonts; may render as a box',
      warnSuffix: ' (may miss glyph)',
      moreRemaining: '{n} more',
      hoverIdle: 'Hover or press a key to inspect its meaning',
      hoverKeyCount: '{n} chars',
      vkKeyTitle: '{k} · {full} ({n} chars)',
      fnLayerSub: 'Layer',
      fnBackSub: 'Back',
      fnMenu: 'Menu',
      fnEnBack: 'Uni',
      fnEnSub: 'RShift',
      fnSpace: 'Space · Commit',
      fnSpaceSubOn: 'Space',
      fnSpaceSubOff: 'Insert space',
      fnOrderSub: 'Order',
      fnEnterSub: 'Enter',
      inspectEmpty: 'Type a code or click any candidate to inspect its code point, breakdown, and D3 alt paths.',
      inspectLayer: '{cp} · Layer {layer}',
      inspectD3: 'D3 alt paths: {paths}',
      inspectCommit: 'Insert character',
      inspectReplay: 'Replay on keyboard',
      demoDesc: 'Demo "{ch}" ({code})',
      lookupDemoDesc: 'Lookup demo "{ch}" ({code})',
      searchHint: 'Search by char (○, ↗, 明), code point (U+25CB), code/prefix (PBKA), or keyword (arrow, fish, circle).',
      searchEmpty: 'No matching characters found.',

      // pwa-register.js
      pwaPreparing: 'Preparing offline assets (~122 MB on first visit)…',
      pwaIosHelp: 'iPhone/iPad: Safari Share → Add to Home Screen. External links require internet.',
      pwaInstallBtn: 'Install UniShape',
      pwaUpdateBtn: 'Update ready — reload',
      pwaUnsupported: 'Offline caching is not supported in this browser; online use still works.',
      pwaReadyOnline: 'Offline assets ready — installable to Home Screen.',
      pwaReadyOffline: 'Offline mode · lookup and glyphs available',
      pwaFailedSpace: 'Offline setup incomplete. Free storage space and retry online.',
      pwaFailedNet: 'Offline setup incomplete. Stay online and reopen.',
      pwaConfirmReload: 'Updating will reload the page. Copy any unsaved test text first. Update now?',
    },
  };

  const GUIDE_DESC_EN = {
    '○': 'Standard hollow circle',
    '↗': 'Upper-right arrow',
    '⊛': 'Circled star operator',
    '明': 'CJK Han character',
    '가': 'Hangul syllable',
    '𗀀': 'Tangut ideograph',
    '。': 'CJK full stop (misc)',
    '𘬀': 'Khitan Small Script',
  };

  let currentLang = detectLang();

  function getLang() {
    return currentLang;
  }

  function t(key, vars) {
    const dict = STRINGS[currentLang] || STRINGS.zh;
    let out = Object.hasOwn(dict, key) ? dict[key] : (STRINGS.zh[key] ?? key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        out = out.replaceAll('{' + k + '}', String(v));
      }
    }
    return out;
  }

  function guideDesc(g) {
    return currentLang === 'en' ? (GUIDE_DESC_EN[g.char] || g.desc) : g.desc;
  }

  function applyStaticI18n() {
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
    for (const el of document.querySelectorAll('[data-i18n]')) {
      el.textContent = t(el.dataset.i18n);
    }
    for (const el of document.querySelectorAll('[data-i18n-html]')) {
      el.innerHTML = t(el.dataset.i18nHtml);
    }
    for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    }
    for (const el of document.querySelectorAll('[data-i18n-aria]')) {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    }
    const langBtn = document.getElementById('langBtn');
    if (langBtn) {
      langBtn.textContent = t('langBtnLabel');
      langBtn.title = t('langBtnTitle');
    }
  }

  function setLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'zh';
    try { localStorage.setItem(STORAGE_KEY, currentLang); } catch {}
    applyStaticI18n();
    window.dispatchEvent(new CustomEvent('unishape-lang-change', { detail: { lang: currentLang } }));
  }

  function toggleLang() {
    setLang(currentLang === 'en' ? 'zh' : 'en');
  }

  function bindButton() {
    const langBtn = document.getElementById('langBtn');
    if (langBtn) langBtn.onclick = toggleLang;
    applyStaticI18n();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindButton);
  } else {
    bindButton();
  }

  root.UNISHAPE_WEB_I18N = {
    getLang,
    setLang,
    toggleLang,
    t,
    guideDesc,
    applyStaticI18n,
    STRINGS,
    GUIDE_DESC_EN,
  };
})(typeof window !== 'undefined' ? window : globalThis);
