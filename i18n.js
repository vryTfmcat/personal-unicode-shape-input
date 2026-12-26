(function (root) {
  'use strict';

  const LAYER_SHORT = {
    zh: { G: '形', T: '拟', X: '附', Z: '汉', Y: '谚', W: '夏', V: '契' },
    en: { G: 'Geo', T: 'Pic', X: 'Mrk', Z: 'Han', Y: 'Hgl', W: 'Tgt', V: 'Kht' },
  };

  const LAYER_FULL = {
    zh: { G: '几何', T: '拟像', X: '附标', Z: '汉字', Y: '谚文', W: '西夏', V: '契丹与余项' },
    en: { G: 'Geometric', T: 'Pictographic', X: 'Diacritics', Z: 'CJK Han', Y: 'Hangul', W: 'Tangut', V: 'Khitan & Misc' },
  };

  const SOURCE_LABELS = {
    zh: { block: '区块', shape: '全形', personal: '收藏', mixed: '混合' },
    en: { block: 'Block', shape: 'Shape', personal: 'Fav', mixed: 'Mix' },
  };

  const OUTPUT_LABELS = {
    zh: { auto: '自动', sendInput: 'SendInput', clipboard: '剪贴板' },
    en: { auto: 'Auto', sendInput: 'SendInput', clipboard: 'Clipboard' },
  };

  const UI = {
    zh: {
      pageTitle: 'Unicode 型符输入法 · UniShape IME 0.2.5',
      toolbarAria: '拖动悬浮窗',
      modeTitle: '切换区块、全形和收藏',
      modeTitleFull: '{mode}{layer} · 单击切换区块、全形和收藏',
      layerSuffix: ' · {layer}层',
      miniBtn: '键盘',
      miniBtnOn: '迷你',
      miniTitle: '切换迷你条与动态键盘（Ctrl+Shift+K）',
      versionText: '文字',
      versionSymbol: '纯符',
      versionTitle: '切换键盘版本（文字说明 / 纯符号）',
      dragHint: '按住此处拖动窗口',
      peekTitle: '按住或按住 Alt 透视底下内容',
      peekAria: '透视底下内容',
      pinTitle: '切换单次与连续钉住',
      pinAria: '钉住',
      themeTitle: '切换主题配色（墨玉 / 黑曜 / 云宣）',
      themeAria: '切换主题',
      lookupTitle: '反查与码点直查（菜单 U）',
      lookupAria: '反查与码点直查',
      inspectTitle: '候选详情与收藏（菜单 I）',
      inspectAria: '候选详情',
      settingsTitle: '设置（Ctrl+`）',
      settingsAria: '设置',
      restoreTitle: '恢复默认',
      restoreAria: '恢复默认',
      closeTitle: '隐藏（Esc）',
      closeAria: '隐藏',
      targetHintPrefix: '先点输入框，再按 ',
      quickStartAria: '入门教程',
      quickStartTitle: '快速入门',
      quickStartItem1Prefix: '先点进记事本等输入框，再按 ',
      quickStartItem1Suffix: '。顶栏显示目标应用后就可以输入。',
      quickStartItem2Prefix: '完整编码是四位字母。默认全键盘先输入前三位，再在键帽上选字。按「恢复默认」后，试输入 ',
      quickStartItem2Mid: '，再点键盘上的 ',
      quickStartItem2Suffix: '。',
      quickStartItem3: '顶栏「文字」显示键帽说明。单击切到「纯符」，再点「纯符」切回文字版。',
      finishQuickStart: '开始使用',
      modeMenuAria: '模式与外观设置',
      quickStartBtn: '快速入门',
      privacyBtn: '隐私政策',
      langAuto: 'Auto',
      langEn: 'EN',
      langZh: '中文',
      langAutoTitle: '跟随系统语言',
      langEnTitle: 'English UI',
      langZhTitle: '简体中文界面',
      sectionPresets: '模式预设（1–4）',
      presetBlock: '1 区块',
      presetShape: '2 全形',
      presetPersonal: '3 收藏',
      presetMixed: '4 混合',
      englishBtn: 'EN 英文直通',
      sectionSources: '来源叠加（B/S/P）与全形子层',
      srcBlock: 'B 区块',
      srcShape: 'S 全形',
      srcPersonal: 'P 收藏',
      orderTitle: '切换编码顺序',
      sectionDisplay: '透视与显示',
      opac96: '96%清晰',
      opac82: '82%通透',
      opac60: '60%幽灵',
      chkAutoGhost: '移开半透',
      chkFixedOrder: '纯规则序',
      chkAlpha: '字母',
      chkHint: '提示',
      outputPrefix: '上屏·',
      sectionCompat: '兼容过滤（防缺字）',
      compatAll: '全库',
      compatLocal: '本机可显',
      compatUniversal: '通用 T1',
      compositionAria: '组字与候选',
      slotsAria: '组字槽位',
      groupG8: 'G8',
      groupFlat: '平铺',
      groupTitle: '切换半码候选聚合方式',
      commitAll: '全打',
      commitAllTitle: '一键打出全部候选（Ctrl+Shift+A；Shift+点击加空格）',
      commitAllRepTitle: '一键打出全部 {count} 个代表字（Ctrl+Shift+A；Shift+点击加空格）',
      commitAllFlatTitle: '一键打出全部 {count} 字（Ctrl+Shift+A；Shift+点击加空格）',
      expand: '全铺',
      collapse: '收起',
      expandTitle: '展开或收起候选（Ctrl+Shift+E）',
      candidatesAria: '候选字',
      prevTitle: '上一页（PageUp）',
      nextTitle: '下一页（PageDown）',
      keyboardAria: '动态键盘',
      fnLayer: '切层',
      fnMenu: '菜单',
      fnEnglish: 'EN',
      fnUnicode: 'Unicode',
      fnSpace: '空格 / 确认',
      drawerAria: '反查或候选详情',
      closeDrawerAria: '关闭抽屉',
      drawerLookup: '反查与码点直查',
      drawerInspect: '字符详情与收藏',
      queryPlaceholder: '码点 U+11320 / 序列 / 名称 ARROW / 字符 / 编码',
      queryAria: '反查与码点直查',
      pasteBtn: '剪贴板',
      quickRecent: '最近',
      quickCommitTitle: '{ch} · 点击直接上屏',
      bucketTitle: '{code} · {count} 字',
      compatWarnT3: 'T3：需额外字体，目标应用可能显示方框',
      compatWarnLocal: 'Win 系统原生字库未收录',
      compatWarnSuffix: '（可能缺字）',
      summaryIdleFixed: '纯规则序 · 输入编码',
      summaryIdle: '输入编码（点上方快速重打）',
      summaryEnglish: '英文直通 · {hotkey} 切回',
      summaryQuick: '★ 收藏与最近使用 · 输入编码开始查码',
      summaryCount: '{total} 字',
      summaryEmpty: '空结果 ({seq})',
      summaryBuckets: ' · {count} 桶',
      summaryPage: ' · {page}/{pages} 页',
      summaryLetter: ' · 字母选字',
      summaryCompatLocal: ' · 本机可显',
      summaryCompatUniversal: ' · 通用 T1',
      hoverEnglish: '英文直通',
      hoverLetter: '按字母或点键选字 · PgUp / PgDn 翻页',
      keyHint: '{letter} · {full} · {count} 字',
      minOneSource: '至少保留一个输入来源开启。',
      inspectEmpty: '先输入编码或从反查结果选择字符。',
      commitThisChar: '上屏此字',
      unnamedChar: '未收录官方名称',
      blockPrefix: '区块: {block}',
      controlTagPrefix: '控制标记: {tag}',
      utf16Units: 'UTF-16 单元: {count}',
      codeShape: '全形: {code}',
      codeBlock: '区块码: {codes}',
      codeFav: '收藏: {aliases}',
      noSourceCodes: '暂无三来源编码记录',
      favPlaceholder: '输入收藏别名（空格/逗号分隔，如 cir yuan）',
      favUpdate: '更新收藏',
      favAdd: '★ 设为收藏',
      favSaved: '已保存收藏别名：{aliases}',
      favRemoved: '已移出收藏',
      d3Secondary: 'D3 次路径 · {paths}',
      compatT1: '兼容 T1 · 全平台通用（Win / 安卓 / 鸿蒙）',
      compatT3: '兼容 T3 · 需额外字体（目标应用未装专有字体时可能显示方框）',
      compatT2: '兼容 T2 · 部分平台（{platforms}）',
      platWin: 'Win',
      platAndroid: '安卓',
      platHarmony: '鸿蒙',
      cpWithError: '码点直查（含异常）',
      cpReady: '码点直查就绪',
      cpCommit: '精确上屏',
      cpCombining: '组合符',
      lookupEmpty: '未找到匹配结果（支持字、U+码点、名称、区块或编码）',
      hitShape: '全形 {code}',
      hitBlock: '区块 {code}',
      hitFav: '收藏 {code}',
      bulkTruncated: '候选共 {total} 项，已打出前 {max} 项。',
      defaultsRestored: '已恢复默认输入设置',
    },
    en: {
      pageTitle: 'UniShape IME 0.2.5 · Unicode 型符输入法',
      toolbarAria: 'Drag overlay',
      modeTitle: 'Cycle Block, Shape, and Favorites',
      modeTitleFull: '{mode}{layer} · Click to cycle Block, Shape, and Favorites',
      layerSuffix: ' · {layer}',
      miniBtn: 'Keys',
      miniBtnOn: 'Mini',
      miniTitle: 'Toggle mini bar / dynamic keyboard (Ctrl+Shift+K)',
      versionText: 'Text',
      versionSymbol: 'Sym',
      versionTitle: 'Toggle keycap labels (Text / Symbols only)',
      dragHint: 'Drag here to move window',
      peekTitle: 'Hold or press Alt to peek underneath',
      peekAria: 'Peek underneath',
      pinTitle: 'Toggle single-use / pinned mode',
      pinAria: 'Pin window',
      themeTitle: 'Cycle theme (Jade / Obsidian / Paper)',
      themeAria: 'Switch theme',
      lookupTitle: 'Reverse lookup & code point (Menu U)',
      lookupAria: 'Reverse lookup and code point',
      inspectTitle: 'Character details & favorites (Menu I)',
      inspectAria: 'Character details',
      settingsTitle: 'Settings (Ctrl+`)',
      settingsAria: 'Settings',
      restoreTitle: 'Restore defaults',
      restoreAria: 'Restore defaults',
      closeTitle: 'Hide (Esc)',
      closeAria: 'Hide',
      targetHintPrefix: 'Click a text field, then press ',
      quickStartAria: 'Quick start guide',
      quickStartTitle: 'Quick Start',
      quickStartItem1Prefix: 'Click into Notepad or any text field, then press ',
      quickStartItem1Suffix: '. Start typing once the target app appears in the top bar.',
      quickStartItem2Prefix: 'Each full code has 4 letters. On the default keyboard, type the first 3 keys and pick a glyph on the keycap. After clicking Restore defaults, try ',
      quickStartItem2Mid: ' and click ',
      quickStartItem2Suffix: ' on the keyboard.',
      quickStartItem3: '"Text" shows keycap labels. Click it to switch to "Sym" (symbols only), and click again to switch back.',
      finishQuickStart: 'Got it',
      modeMenuAria: 'Modes and appearance settings',
      quickStartBtn: 'Quick Start',
      privacyBtn: 'Privacy',
      langAuto: 'Auto',
      langEn: 'EN',
      langZh: '中文',
      langAutoTitle: 'Follow system language',
      langEnTitle: 'English UI',
      langZhTitle: 'Simplified Chinese UI',
      sectionPresets: 'Mode Presets (1–4)',
      presetBlock: '1 Block',
      presetShape: '2 Shape',
      presetPersonal: '3 Fav',
      presetMixed: '4 Mix',
      englishBtn: 'EN Direct',
      sectionSources: 'Sources (B/S/P) & Shape Layers',
      srcBlock: 'B Block',
      srcShape: 'S Shape',
      srcPersonal: 'P Fav',
      orderTitle: 'Toggle code order (BCDA / ABCD)',
      sectionDisplay: 'Opacity & Display',
      opac96: '96% Clear',
      opac82: '82% Soft',
      opac60: '60% Ghost',
      chkAutoGhost: 'Fade',
      chkFixedOrder: 'Strict',
      chkAlpha: 'Keys',
      chkHint: 'Hints',
      outputPrefix: 'Out · ',
      sectionCompat: 'Font Compatibility Filter',
      compatAll: 'All',
      compatLocal: 'Local Font',
      compatUniversal: 'Common T1',
      compositionAria: 'Composition and candidates',
      slotsAria: 'Code slots',
      groupG8: 'G8',
      groupFlat: 'Flat',
      groupTitle: 'Toggle grouped / flat candidates',
      commitAll: 'All',
      commitAllTitle: 'Type all candidates (Ctrl+Shift+A; Shift+click adds spaces)',
      commitAllRepTitle: 'Type all {count} group reps (Ctrl+Shift+A; Shift+click adds spaces)',
      commitAllFlatTitle: 'Type all {count} chars (Ctrl+Shift+A; Shift+click adds spaces)',
      expand: 'Grid',
      collapse: 'Less',
      expandTitle: 'Expand or collapse candidates (Ctrl+Shift+E)',
      candidatesAria: 'Candidates',
      prevTitle: 'Previous page (PageUp)',
      nextTitle: 'Next page (PageDown)',
      keyboardAria: 'Dynamic keyboard',
      fnLayer: 'Layer',
      fnMenu: 'Menu',
      fnEnglish: 'EN',
      fnUnicode: 'Uni',
      fnSpace: 'Space / Commit',
      drawerAria: 'Reverse lookup or character details',
      closeDrawerAria: 'Close panel',
      drawerLookup: 'Reverse Lookup & Code Point',
      drawerInspect: 'Character Details & Favorites',
      queryPlaceholder: 'U+11320 / hex seq / name ARROW / char / code',
      queryAria: 'Reverse lookup and code point query',
      pasteBtn: 'Paste',
      quickRecent: 'Recent',
      quickCommitTitle: '{ch} · Click to type directly',
      bucketTitle: '{code} · {count} chars',
      compatWarnT3: 'T3: Requires extra font; may render as a box',
      compatWarnLocal: 'Not in default Windows system fonts',
      compatWarnSuffix: ' (may miss glyph)',
      summaryIdleFixed: 'Strict order · Type a code',
      summaryIdle: 'Type a code (or click above)',
      summaryEnglish: 'EN direct · {hotkey} to return',
      summaryQuick: '★ Favorites & Recent · Type a code to search',
      summaryCount: '{total} chars',
      summaryEmpty: 'No match ({seq})',
      summaryBuckets: ' · {count} groups',
      summaryPage: ' · {page}/{pages}',
      summaryLetter: ' · Letter pick',
      summaryCompatLocal: ' · Local',
      summaryCompatUniversal: ' · T1',
      hoverEnglish: 'English passthrough',
      hoverLetter: 'Press or click a letter to pick · PgUp / PgDn',
      keyHint: '{letter} · {full} · {count} chars',
      minOneSource: 'Keep at least one input source enabled.',
      inspectEmpty: 'Type a code or select a character from Reverse Lookup.',
      commitThisChar: 'Insert',
      unnamedChar: 'No official Unicode name',
      blockPrefix: 'Block: {block}',
      controlTagPrefix: 'Control: {tag}',
      utf16Units: 'UTF-16 units: {count}',
      codeShape: 'Shape: {code}',
      codeBlock: 'Block: {codes}',
      codeFav: 'Fav: {aliases}',
      noSourceCodes: 'No Shape/Block/Fav code recorded',
      favPlaceholder: 'Aliases (space/comma separated, e.g. cir round)',
      favUpdate: 'Update Fav',
      favAdd: '★ Add Fav',
      favSaved: 'Saved favorite aliases: {aliases}',
      favRemoved: 'Removed from favorites',
      d3Secondary: 'D3 alt path · {paths}',
      compatT1: 'Compat T1 · Universal (Win / Android / Harmony)',
      compatT3: 'Compat T3 · Needs extra font (may show tofu box)',
      compatT2: 'Compat T2 · Partial ({platforms})',
      platWin: 'Win',
      platAndroid: 'Android',
      platHarmony: 'Harmony',
      cpWithError: 'Code point lookup (with errors)',
      cpReady: 'Code point ready',
      cpCommit: 'Insert',
      cpCombining: 'Combining',
      lookupEmpty: 'No matches (try char, U+hex, name, block, or code)',
      hitShape: 'Shape {code}',
      hitBlock: 'Block {code}',
      hitFav: 'Fav {code}',
      bulkTruncated: '{total} candidates found; inserted the first {max}.',
      defaultsRestored: 'Restored default input settings',
    },
  };

  // [short, full]
  const EN_B = {
    A: ['Circle', 'Circles & ellipses'],
    B: ['Angle', 'Angles & corners'],
    C: ['Arc', 'Open single arcs'],
    D: ['1-Hole', 'Compact single-hole loops'],
    E: ['3+Hole', 'Three or more holes'],
    F: ['Stem○', 'Straight stem with loop'],
    G: ['Wave', 'S-curves & waves'],
    H: ['Hook', 'Straight stem with hook'],
    I: ['Fork', 'Single forked curves'],
    J: ['Hole+T', 'Single hole with tail'],
    K: ['2-Hole', 'Double holes'],
    L: ['Poly', 'Triangles & polygons'],
    M: ['Stems', 'Multiple vertical stems'],
    N: ['Comb', 'Branches & comb teeth'],
    O: ['Cross', 'Cross & radial rays'],
    P: ['Arrow', 'Arrows'],
    Q: ['Line·', 'Single lines & dots'],
    R: ['TopBar', 'Top horizontal bar'],
    S: ['L/R', 'Left/right & nested parts'],
    T: ['Mark', 'Small detached marks'],
    U: ['U/D', 'Top/bottom stacked parts'],
    V: ['Multi', 'Repeated scattered parts'],
    W: ['BoxChr', 'Framed characters'],
    X: ['BoxGeo', 'Framed geometric shapes'],
    Y: ['Cmplx', 'Complex holeless curves'],
    Z: ['Unk', 'Missing glyph evidence'],
  };

  const EN_C = {
    AA: ['Pure○', 'Pure circle / O anchor (no inner or outer marks)'],
    AB: ['Tall○', 'Tall vertical ellipse'],
    AC: ['Wide○', 'Wide horizontal ellipse'],
    AD: ['Half●', 'Half-filled circle'],
    AE: ['Pie◔', 'Sector or partially filled circle'],
    AF: ['Dash◌', 'Dashed or dotted circle'],
    AG: ['○+Dot', 'Circle with detached outer mark'],
    AH: ['○+Stub', 'Circle with short attached stub or hook'],
    AI: ['2○Tch', 'Intersecting or tangent double circles'],
    BA: ['L-UR', 'Single right angle L opening upper-right'],
    BB: ['L-UL', 'Single right angle L opening upper-left'],
    BC: ['L-DR', 'Single right angle L opening lower-right'],
    BD: ['L-DL', 'Single right angle L opening lower-left'],
    BE: ['V-Up', 'Single V corner opening up'],
    BF: ['V-Dn', 'Single V corner opening down'],
    BG: ['V-Rt', 'Single V corner opening right'],
    BH: ['V-Lt', 'Single V corner opening left'],
    BI: ['Z/N', 'Double zigzag bend (Z / N / step)'],
    BJ: ['U-Frm', 'Same-direction double bend (U / gate)'],
    BK: ['Obtuse', 'Obtuse or slanted single bend'],
    BL: ['Zigzg', '3+ continuous zigzag / square wave'],
    BM: ['Ang+·', 'Angle with detached dot'],
    CA: ['Arc→', 'Standard single arc opening right'],
    CB: ['Arc←', 'Standard single arc opening left'],
    CC: ['Arc↑', 'Standard single arc opening up'],
    CD: ['Arc↓', 'Standard single arc opening down'],
    CE: ['Deep→', 'Deep near-closed arc opening right'],
    CF: ['Deep←', 'Deep near-closed arc opening left'],
    CG: ['Deep↑', 'Deep near-closed arc opening up'],
    CH: ['Deep↓', 'Deep near-closed arc opening down'],
    CI: ['TipNar', 'Narrow arc with end ornament'],
    CJ: ['TipWid', 'Wide arc with end ornament'],
    CK: ['ArcFrk', 'Arc with attached fork or bar'],
    CL: ['ArcUD·', 'Arc with top/bottom detached mark'],
    CM: ['ArcLR·', 'Arc with side detached mark'],
    DA: ['HoleC', 'Centered single hole'],
    DB: ['HoleU', 'Upper single hole'],
    DC: ['HoleD', 'Lower single hole'],
    DD: ['HoleL', 'Left-shifted single hole'],
    DE: ['HoleR', 'Right-shifted single hole'],
    DF: ['HoleW', 'Wide horizontal single hole'],
    DG: ['HoleT', 'Tall vertical single hole'],
    DH: ['Gap○', 'Single hole with gap or inner curl (e/ə style)'],
    DI: ['○+Dot', 'Compact single hole with detached mark'],
    DJ: ['○+Prt', 'Centered single hole with side part'],
    DK: ['SqHol', 'Centered single hole with straight frame'],
    DL: ['○Frk', 'Centered single hole with forked frame'],
    EA: ['3HSq', 'Three holes, compact square'],
    EB: ['3HRow', 'Three holes in a row or column'],
    EC: ['3HTal', 'Three holes with long tail or arm'],
    ED: ['4HSq', 'Four holes, compact square'],
    EE: ['6-7VT', '6–7 hole tall grid'],
    EF: ['3-4Db', '3–4 holes with parallel double lines'],
    EG: ['MH+·', 'Multi-hole grid with detached dot'],
    EH: ['3HTal', 'Three holes, tall compact'],
    EI: ['3HWid', 'Three holes, wide compact'],
    EJ: ['3HMul', 'Three holes, multi-part'],
    EK: ['4HTal', 'Four holes, tall compact'],
    EL: ['4HWid', 'Four holes, wide compact'],
    EM: ['5HTal', 'Five holes, tall square'],
    EN: ['5HWid', 'Five holes, wide compact'],
    EO: ['4-5Ml', '4–5 holes, multi-part'],
    EP: ['6-7Wd', '6–7 hole wide grid'],
    EQ: ['8+VT', '8+ hole tall grid'],
    ER: ['MH+Pt', 'Multi-hole with detached part'],
    ES: ['8+Wd', '8+ hole wide grid'],
    ET: ['5+Db', '5+ holes with parallel double lines'],
    FA: ['L+RU○', 'Left stem with upper-right loop'],
    FB: ['L+RD○', 'Left stem with lower-right loop'],
    FC: ['L+R½', 'Left stem with full/middle right loop'],
    FD: ['R+LU○', 'Right stem with upper-left loop'],
    FE: ['R+LD○', 'Right stem with lower-left loop'],
    FF: ['R+L½', 'Right stem with full/middle left loop'],
    FG: ['Mid○', 'Center stem piercing a circle/hole'],
    FH: ['U○Bar', 'Stem + upper loop with cross bar'],
    FI: ['St○+·', 'Stem with loop and detached mark'],
    FJ: ['M○Bar', 'Stem + mid loop with single bar'],
    FK: ['D○Bar', 'Stem + lower loop with cross bar'],
    FL: ['M○Frk', 'Stem + mid loop with multiple branches'],
    FM: ['L○+Pt', 'Stem with loop, bar, and side part'],
    FN: ['R○UFr', 'Right upper loop with multi-fork'],
    FO: ['L○UFr', 'Left upper loop with multi-fork'],
    FP: ['R○+Pt', 'Right loop stem with side part'],
    FQ: ['L○+Pt', 'Left loop stem with side part'],
    FR: ['RMCrv', 'Right mid loop with curved stem'],
    FS: ['LMStr', 'Left mid loop with straight stem'],
    FT: ['R○DFr', 'Right lower loop with multi-fork'],
    FU: ['R○MFr', 'Right mid loop with multi-fork'],
    FV: ['L○DFr', 'Left lower loop with multi-fork'],
    FW: ['L○MFr', 'Left mid loop with multi-fork'],
    GA: ['S-Crv', 'Vertical standard S-curve'],
    GB: ['Rev-S', 'Vertical reversed S / 2-shape'],
    GC: ['1Wave', 'Single horizontal wave'],
    GD: ['MWave', 'Multiple continuous waves (2+ crests)'],
    GE: ['Spirl', 'Spiral or deep single-stroke coil'],
    GF: ['SlCrv', 'Diagonal curved stroke'],
    GG: ['Wav+·', 'S-curve or wave with detached mark'],
    HA: ['L+URH', 'Left stem with upper-right hook'],
    HB: ['TCrvH', 'Tall curved stem hook'],
    HC: ['R+DLH', 'Right stem with lower-left J-hook'],
    HD: ['R+ULH', 'Right stem with upper/mid-left hook'],
    HE: ['2EndH', 'Vertical stem hooked on both ends'],
    HF: ['HBarH', 'Horizontal/slanted bar with hanging hook'],
    HG: ['ArchW', 'Wide horizontal row of arches (m-like)'],
    HH: ['Hk+·', 'Stem hook with detached mark'],
    HI: ['TStrH', 'Tall rigid straight stem hook'],
    HJ: ['SqCrH', 'Square curved stem hook'],
    HK: ['SqStH', 'Square rigid straight stem hook'],
    HL: ['WdArH', 'Wide flat stem arc hook'],
    HM: ['T2CrH', 'Tall double-fork curved hook'],
    HN: ['T2StH', 'Tall double-fork straight hook'],
    HO: ['S2StH', 'Square double-fork straight hook'],
    HP: ['3FrkH', 'Triple-fork stem arc hook'],
    HQ: ['HkMul', 'Stem hook with multiple parts'],
    HR: ['W2StH', 'Wide double-fork straight hook'],
    HS: ['ArchT', 'Tall vertical stacked arches'],
    HT: ['ArchL', 'Square arches with low fork (n-like)'],
    HU: ['ArchM', 'Square arches with mid fork (ω-like)'],
    HV: ['Arc+·', 'Arches with detached mark'],
    IA: ['Y-Up', 'Curve forked at the top'],
    IB: ['Y-Dn', 'Curve forked at the bottom'],
    IC: ['Frk-L', 'Diagonal curve fork pointing left'],
    ID: ['Frk-R', 'Diagonal curve fork pointing right'],
    IE: ['MidX', 'Waist micro-cross or dual-curve fork'],
    IF: ['Frk+·', 'Forked curve with detached mark'],
    JA: ['○TailD', 'Single hole with downward tail (Q/R style)'],
    JB: ['○Crwn', 'Single hole with tall upper arch/stem'],
    JC: ['○TailL', 'Single hole with left tail'],
    JD: ['○TailR', 'Single hole with right tail'],
    JE: ['○Curl', 'Single hole with curled hook or double tail'],
    JF: ['○MFrk', 'Single hole with multiple outer branches'],
    JG: ['○Wing', 'Single hole with wide side wing/tail'],
    JH: ['○T+·', 'Hole with tail and detached mark'],
    JI: ['UT+Pt', 'Upper-tail hole with side part'],
    JJ: ['4T+Pt', '4-tip form with side part'],
    JK: ['TMTal', 'Tall multi-tip tail with hole'],
    KA: ['2HV', 'Vertical double hole, curved/mixed'],
    KB: ['2HH', 'Horizontal double hole, wide'],
    KC: ['2HDg', 'Diagonal double hole, square'],
    KD: ['B-2H', 'Vertical stem carrying two loops (B-like)'],
    KE: ['Box2H', 'Outer closed frame split into two holes'],
    KF: ['2HTal', 'Double hole with outer tail or branch'],
    KG: ['2H+·', 'Double hole with detached mark'],
    KH: ['2HVSq', 'Vertical double hole, straight angles'],
    KI: ['2HVF', 'Vertical double hole, non-tall'],
    KJ: ['2HVM', 'Vertical double hole, multi-part'],
    KK: ['2HHSq', 'Horizontal double hole, straight angles'],
    KL: ['2HHT', 'Horizontal double hole, tall'],
    KM: ['2HHM', 'Horizontal double hole, multi-part'],
    KN: ['2HDgL', 'Diagonal double hole, elongated'],
    KO: ['2HDgM', 'Diagonal double hole, multi-part'],
    LA: ['Tri↑', 'Triangle pointing up'],
    LB: ['Tri↓', 'Triangle pointing down'],
    LC: ['Tri←', 'Triangle pointing left'],
    LD: ['Tri→', 'Triangle pointing right'],
    LE: ['Sq', 'Square or near-square box/block'],
    LF: ['RectT', 'Tall vertical rectangle'],
    LG: ['RectW', 'Wide horizontal rectangle / bar'],
    LH: ['Dmnd', 'Diamond (rhombus)'],
    LI: ['Para', 'Parallelogram or trapezoid'],
    LJ: ['5+Gon', 'Pentagon, hexagon, octagon, or higher'],
    LK: ['Star', 'Concave polygon or straight-edged star'],
    LL: ['HalfP', 'Half-filled polygon'],
    LM: ['Ply+L', 'Box/diamond with handle or legs'],
    LN: ['Ply+·', 'Polygon with detached dot/mark'],
    LO: ['JoinP', 'Joined double polygons or stepped tiles'],
    LP: ['A-Frm', 'Upward triangle hole with two legs (A-like)'],
    LQ: ['OPExt', 'Open or solid straight outline with leg/notch'],
    LR: ['TriSl', 'Slanted, inverted, or asymmetric triangle'],
    LS: ['CmBx', 'Complex straight frame with holes/branches'],
    MA: ['‖Par', 'Two unlinked parallel vertical stems'],
    MB: ['H-Br', 'Two vertical stems with cross bridge (H)'],
    MC: ['N-Dg', 'Two vertical stems with diagonal link (N/И)'],
    MD: ['U-Br', 'Two vertical stems with bottom/open bar'],
    ME: ['3+Bar', 'Three or more vertical stems / fence'],
    MF: ['Stm+·', 'Multiple stems with detached mark or hook'],
    NA: ['L+1Br', 'Left stem with 1 right horizontal branch'],
    NB: ['R+1Br', 'Right stem with 1 left horizontal branch'],
    NC: ['E-Cmb', 'Left stem with 2+ right branches (E/F/comb)'],
    ND: ['Ǝ-Cmb', 'Right stem with 2+ left branches'],
    NE: ['MidBr', 'Center stem/axis with side branches'],
    NF: ['ArcBr', 'Curved back with side horizontal branch'],
    NG: ['Cmb+·', 'Comb branches with detached mark'],
    NH: ['RBrPt', 'Right branches with side part'],
    NI: ['LBrPt', 'Left branches with side part'],
    NJ: ['RBrMk', 'Right multi-fork branches'],
    NK: ['LBrMk', 'Left multi-fork branches'],
    OA: ['Cross', 'Orthogonal cross (+, 4 arms)'],
    OB: ['X-Crs', 'Diagonal X cross (4 arms)'],
    OC: ['3-Ray', 'Three-arm radial fork'],
    OD: ['5-6Ry', '5–6 arm star burst'],
    OE: ['8+Ray', '8+ arm dense radial burst'],
    OF: ['OrnX', 'Radial cross with tips, petals, or center dot'],
    PA: ['→Str', 'Single straight orthogonal arrow (D: W/A/S/D)'],
    PB: ['↗Dia', 'Single straight diagonal arrow (D: J/K/N/M)'],
    PC: ['↔2Way', 'Two-way straight arrow'],
    PD: ['⇨Bold', 'Hollow, double-line, or thick wide arrow'],
    PE: ['↳Bent', 'Right-angle bent arrow'],
    PF: ['↷Curv', 'Curved, U-turn, or circular arrow'],
    PG: ['⇉Para', 'Parallel or multi-direction arrows'],
    PH: ['↦BarT', 'Barred, dotted, or solid-head arrow'],
    QA: ['─Horz', 'Single horizontal line or dash'],
    QB: ['│Vert', 'Single vertical line or bar'],
    QC: ['╱SlR', 'Single right-leaning slash (/)'],
    QD: ['╲SlL', 'Single left-leaning backslash (\\)'],
    QE: ['·Dot', 'Isolated single dot or short tick'],
    QF: ['¨2Dot', 'Minimal pair of two dots'],
    QG: ['┈Dash', 'Dashed or serifed single line'],
    QH: ['‖Thin', 'Twin thin vertical bars'],
    QI: ['∫SlVr', 'Slightly curved vertical line'],
    RA: ['T-1V', 'Top bar with tall single vertical stem'],
    RB: ['π-2V', 'Top bar with two or more vertical stems'],
    RC: ['τ-Arc', 'Top bar with single lower arc/curl'],
    RD: ['T○3F', 'Top bar with single hole and 3-fork'],
    RE: ['T+Cmp', 'Top bar with complex lower strokes'],
    RF: ['T+Top', 'Top bar with upper dot or mark'],
    RG: ['T-Sq', 'Top bar with square single stem'],
    RH: ['T-2F', 'Top bar with double+ forks'],
    RI: ['T+Prt', 'Top bar with multiple parts'],
    RJ: ['T○NB', 'Top bar with non-square single hole'],
    RK: ['T○4F', 'Top bar with single hole and 4+ forks'],
    RL: ['T2HSq', 'Top bar with double hole, square'],
    RM: ['T2HNB', 'Top bar with double hole, non-square'],
    SA: ['‖Col', 'Left/right simple bars or columns'],
    SB: ['()Sym', 'Symmetric left/right arcs or brackets'],
    SC: ['▯▯Eq', 'Balanced left/right angular parts'],
    SD: ['▫□', 'Small left + large right'],
    SE: ['□▫', 'Large left + small right'],
    SF: ['┌·2', 'Angular half-enclosure with 2 parts'],
    SG: [')(Cv', 'Balanced left/right curved-mixed parts'],
    SH: ['╭·T2', 'Tall curved half-enclosure, 2 parts'],
    SI: ['⊂·W2', 'Wide curved half-enclosure, 2 parts'],
    SJ: ['┌:M', 'Angular half-enclosure, multi-part'],
    SK: ['╭:TM', 'Tall curved half-enclosure, multi-part'],
    SL: ['⊂:WM', 'Wide curved half-enclosure, multi-part'],
    SM: ['▣1In', 'Single-hole square enclosing 1 part'],
    SN: ['◉1In', 'Single-hole round enclosing 1 part'],
    SO: ['⊡MIn', 'Single-hole square enclosing multi-parts'],
    SP: ['◎MIn', 'Single-hole round enclosing multi-parts'],
    SQ: ['◫·2', 'Double hole enclosing 2 parts'],
    SR: ['⊟·TM', 'Tall double hole enclosing multi-parts'],
    SS: ['∞:WM', 'Wide double hole enclosing multi-parts'],
    ST: ['⫼·3H', 'Three-hole compound enclosure'],
    SU: ['⊞·4H', 'Four-hole compound enclosure'],
    SV: ['▦·5+', '5+ hole complex enclosure'],
    TA: ['i-Top', 'Main body with single top dot/mark'],
    TB: ['ç-Bot', 'Main body with single bottom dot/mark'],
    TC: ['ộ-TB', 'Main body with top and bottom dots'],
    TD: ['ŕ-USh', 'Main body with off-center upper mark'],
    TE: ['ų-DSh', 'Main body with off-center lower mark'],
    TF: ['2+Dot', 'Main body with 2+ detached dots'],
    UA: ['═Bar', 'Two stacked horizontal bars'],
    UB: ['≈Arc', 'Two balanced stacked arcs'],
    UC: ['÷Rnd', 'Top/bottom containing circles or dots'],
    UD: ['☰Cmp', 'Two complex stacked parts'],
    UE: ['⋍FlC', 'Two flat curved stacked parts'],
    UF: ['┴SmU', 'Small top over large bottom'],
    UG: ['┬LgU', 'Large top over small bottom'],
    UH: ['⊟Sq2', 'Balanced angular stacked pair'],
    UI: ['≡3+', 'Three or more stacked parts'],
    VA: ['|||H3', 'Horizontal row of 3 straight parts'],
    VB: ['⋮V3C', 'Vertical stack of 3 curved/dot parts'],
    VC: ['⋰Dg3', 'Diagonal scattered 3+ parts'],
    VD: ['∴3Dt', 'Three scattered dots/pieces'],
    VE: ['⠿Brll', 'Regular grid or Braille dot matrix (4+)'],
    VF: ['⁙5Dt', 'Five scattered dots'],
    VG: ['⋯H4+', 'Horizontal row of 4+ parts'],
    VH: ['⋯H3C', 'Horizontal row of 3 curved/dot parts'],
    VI: ['≣V4+', 'Vertical stack of 4+ parts'],
    VJ: ['☰V3B', 'Vertical stack of 3 straight bars'],
    VK: ['⚍3Ln', 'Three scattered line segments'],
    VL: ['∴+X3', 'Three scattered parts with crosses'],
    VM: ['∷4Dt', 'Four scattered dots/pieces'],
    VN: ['☰·4L', 'Four scattered line segments'],
    VO: ['∷+X4', 'Four scattered parts with crosses'],
    VP: ['⁙+5L', 'Five line segments or crossed parts'],
    VQ: ['⁘6VT', 'Six tall scattered dots'],
    VR: ['⡯6Wd', 'Six wide dots or line segments'],
    VS: ['※7+', 'Seven or more dense scattered parts'],
    WA: ['ⓐChr', 'Circled single char/letter/digit'],
    WB: ['㉆Mul', 'Circled multi-char or complex glyph'],
    WC: ['🄰Chr', 'Boxed single char/letter/digit'],
    WD: ['⊡2-3', 'Box with 2–3 inner parts'],
    WE: ['◈Dia', 'Diamond/triangle/polygon framing a char'],
    WF: ['⑴Prn', 'Parenthesized or bracketed char'],
    WG: ['▣4+', 'Box with 4+ inner parts'],
    WH: ['⊞MHB', 'Multi-hole box framing inner parts'],
    WI: ['㊽MHC', 'Multi-hole circle framing inner parts'],
    XA: ['⊙Dot', 'Circle containing dot or inner circle'],
    XB: ['⊖Lin', 'Circle containing line(s)'],
    XC: ['⊕Crs', 'Circle containing cross, X, or star'],
    XD: ['⟐Ang', 'Circle containing triangle/square/arrow'],
    XE: ['▣Dot', 'Square containing dot or small core'],
    XF: ['⊟Lin', 'Square containing line(s) or grid'],
    XG: ['⊞Crs', 'Square containing cross, X, or star'],
    XH: ['⧄Ang', 'Square containing triangle or diagonals'],
    XI: ['◈Dmd', 'Diamond/triangle containing dot/line/cross'],
    YA: ['Sq·Up', 'Square complex curve, top-heavy'],
    YB: ['Sq·Dn', 'Square complex curve, bottom-heavy'],
    YC: ['Sq·Lt', 'Square complex curve, left-heavy'],
    YD: ['Sq·Rt', 'Square complex curve, right-heavy'],
    YE: ['Sq·Eq', 'Square complex curve, balanced'],
    YF: ['Tl·Up', 'Tall complex curve, top-heavy'],
    YG: ['Tl·Dn', 'Tall complex curve, bottom-heavy'],
    YH: ['Tl·Lt', 'Tall complex curve, left-heavy'],
    YI: ['Tl·Rt', 'Tall complex curve, right-heavy'],
    YJ: ['Tl·Eq', 'Tall complex curve, balanced'],
    YK: ['Wd·Up', 'Wide complex curve, top-heavy'],
    YL: ['Wd·Dn', 'Wide complex curve, bottom-heavy'],
    YM: ['Wd·Lt', 'Wide complex curve, left-heavy'],
    YN: ['Wd·Rt', 'Wide complex curve, right-heavy'],
    YO: ['Wd·Eq', 'Wide complex curve, balanced'],
    YP: ['Cm+·', 'Complex holeless curve with detached mark'],
    YQ: ['SqZig', 'Square holeless zigzag curve'],
    YR: ['SqFrk', 'Square multi-fork complex curve'],
    YS: ['SqMul', 'Square complex multi-part glyph'],
    YT: ['TlBnd', 'Tall forkless bent curve'],
    YU: ['TlFrk', 'Tall forked curved glyph'],
    YV: ['Tl3Fr', 'Tall 3+ fork straight curve'],
    YW: ['TlMul', 'Tall complex multi-part glyph'],
    YX: ['WdFrk', 'Wide multi-fork complex curve'],
    YY: ['WdMul', 'Wide complex multi-part glyph'],
    ZA: ['NoImg', 'No locked or rendered glyph source'],
    ZB: ['Confl', 'Rule threshold conflict / undecided'],
  };

  const EN_D = {
    A: ['Left', 'Left'],
    B: ['Solid', 'Solid / filled (regular)'],
    C: ['HolSm', 'Hollow (small)'],
    D: ['Right', 'Right'],
    E: ['2Line', 'Double-line hollow'],
    F: ['Reg', 'Regular / neutral'],
    G: ['2Axis', 'Biaxially symmetric'],
    H: ['Hol', 'Hollow (regular)'],
    I: ['Dash', 'Dashed / dotted'],
    J: ['UL', 'Upper-left'],
    K: ['UR', 'Upper-right'],
    L: ['L/RSy', 'Left-right symmetric'],
    M: ['DR', 'Lower-right'],
    N: ['DL', 'Lower-left'],
    P: ['SolSm', 'Solid (small)'],
    Q: ['4+Prt', 'Four or more parts'],
    R: ['RotSy', 'Rotationally symmetric'],
    S: ['Down', 'Down'],
    T: ['Tilt', 'Tilted / slanted'],
    U: ['U/DSy', 'Top-bottom symmetric'],
    V: ['2Prt', 'Two parts'],
    W: ['Up', 'Up'],
    X: ['3Prt', 'Three parts'],
    Y: ['O-Anc', 'Frozen O-class anchor'],
    Z: ['Unk', 'Missing evidence'],
  };

  const EN_T = {
    A: ['Action', 'People & actions'],
    B: ['Figure', 'People & deities'],
    C: ['Body', 'Body parts'],
    D: ['Animal', 'Animals'],
    E: ['Bird', 'Birds'],
    F: ['Fish', 'Fish'],
    G: ['Insect', 'Insects'],
    H: ['Part', 'Animal parts'],
    I: ['Plant', 'Plants'],
    J: ['Tool', 'Tools & objects'],
    K: ['Food', 'Food & drink'],
    L: ['Build', 'Buildings'],
    M: ['Trans', 'Vehicles & transport'],
    N: ['Space', 'Rockets & tech'],
    O: ['Misc?', 'Unclassified pictograms'],
    P: ['UI/Gam', 'UI & game icons'],
    Q: ['Badge', 'Badges & warnings'],
    R: ['Label', 'Letter & symbol badges'],
    S: ['Card', 'Cards & chess'],
    T: ['Zodiac', 'Zodiac & astrology'],
    U: ['Nature', 'Nature & weather'],
    V: ['Face', 'Faces & florals'],
    W: ['Tile', 'Puzzle & mosaic tiles'],
    X: ['Ornmt', 'Ornaments & snowflakes'],
  };

  const EN_X = {
    W: ['TopSm', 'Compact mark above'],
    T: ['TopWd', 'Wide mark above'],
    U: ['BotSm', 'Compact mark below'],
    Q: ['BotWd', 'Wide mark below'],
    C: ['MidOv', 'Center short overlay/strike'],
    O: ['TallO', 'Tall overlay/enclosure'],
    X: ['WideE', 'Wide enclosing mark'],
    Z: ['NoImg', 'No image / pending check'],
    A: ['Above', 'Combining mark above'],
    B: ['Below', 'Combining mark below'],
    D: ['Wrap', 'Compound / wide enclosing mark'],
  };

  const EN_Z = {
    A: 'Sun/Eye/Self',
    B: 'Meat/Moon/Bone',
    C: 'Metal/Jade/Shell',
    D: 'Wood/Branch',
    E: 'Water/Ice/Rain',
    F: 'Fire/Black/Red',
    G: 'Earth/Stone/Hill',
    H: 'Grain/Bamboo/Claw',
    I: 'Spear/Bug/Ghost',
    J: 'Cross/Work/Old',
    K: 'Big/Dog/Cow/Horse',
    L: 'Vert/Knife/Cloth',
    M: 'Horz/One/Frame',
    N: 'Bow/Hook/Child',
    O: 'Person/Enter/Eight',
    P: 'Heart/Small/Dot',
    Q: 'Hand/Again',
    R: 'Mouth/Box',
    S: 'Cliff/Door/Roof',
    T: 'Grass/Plant',
    U: 'Mountain/Stop',
    V: 'Woman/Silk/Cloth',
    W: 'Field/Net/Cart',
    X: 'Foot/Walk/Hill',
    Y: 'Speech/Stand/Text',
    Z: 'Gate/Roof/Bird/Food',
  };

  const EN_YB_CAT = {
    T: ['Init', 'Initial Jamo (archaic/base)'],
    U: ['Med', 'Medial vowel (archaic/base)'],
    V: ['Final', 'Final Jamo (archaic/base)'],
    W: ['CompC', 'Compat consonant'],
    X: ['CompV', 'Compat vowel'],
    Y: ['OldE', 'Old Hangul extension'],
    Z: ['Fill', 'Hangul filler'],
  };

  const EN_VB_MISC = {
    Q: ['Kanbn', 'Misc · Kanbun & tone marks'],
    R: ['CrcJK', 'Misc · Circled CJK marks'],
    S: ['PrnId', 'Misc · Parenthesized Hangul/CJK'],
    T: ['SqWrd', 'Misc · Squared words/units'],
    U: ['HWKna', 'Misc · Halfwidth Katakana'],
    V: ['HWHgl', 'Misc · Halfwidth Hangul'],
    W: ['KanaB', 'Misc · Kana Extended-B'],
    X: ['TgtSp', 'Misc · Tangut components'],
    Y: ['CJKPn', 'Misc · CJK punctuation & marks'],
    Z: ['Other', 'Misc · Other leftovers'],
  };

  function t(lang, key, vars) {
    const dict = UI[lang === 'en' ? 'en' : 'zh'];
    let out = Object.hasOwn(dict, key) ? dict[key] : (UI.zh[key] ?? key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        out = out.replaceAll('{' + k + '}', String(v));
      }
    }
    return out;
  }

  function translateStage(lang, layer, order, stepIdx, v8) {
    if (lang !== 'en') return null;
    if (layer === 'Z') {
      if (!v8) return 'Layer Z · Reserved CJK Han';
      const slot = order[stepIdx];
      return 'Z Han · ' + (slot === 'A' ? 'A fixed Z' : slot + ' radical');
    }
    if (layer === 'Y') {
      const names = order === 'ABCD'
        ? ['Key 1 (A) · Fixed Hangul layer Y', 'Key 2 (B) · Initial or class', 'Key 3 (C) · Medial or shape', 'Key 4 (D) · Final or shape']
        : ['Key 1 (B) · Initial or class', 'Key 2 (C) · Medial or shape', 'Key 3 (D) · Final or shape', 'Key 4 (A) · Fixed Hangul layer Y'];
      return names[stepIdx] || names[3];
    }
    if (layer === 'W') {
      const names = order === 'ABCD'
        ? ['Key 1 (A) · Fixed Tangut layer W', 'Key 2 (B) · Primary radical', 'Key 3 (C) · Sub-component', 'Key 4 (D) · Remaining strokes']
        : ['Key 1 (B) · Primary radical', 'Key 2 (C) · Sub-component', 'Key 3 (D) · Remaining strokes', 'Key 4 (A) · Fixed Tangut layer W'];
      return names[stepIdx] || names[3];
    }
    if (layer === 'V') {
      const names = order === 'ABCD'
        ? ['Key 1 (A) · Fixed Khitan/Misc layer V', 'Key 2 (B) · Cluster or class', 'Key 3 (C) · Shape group', 'Key 4 (D) · End-shape group']
        : ['Key 1 (B) · Cluster or class', 'Key 2 (C) · Shape group', 'Key 3 (D) · End-shape group', 'Key 4 (A) · Fixed Khitan/Misc layer V'];
      return names[stepIdx] || names[3];
    }
    if (v8 && order === 'ABCD' && (layer === 'T' || layer === 'X')) {
      const names = ['A fixed layer', 'B category', 'C visual group', 'D fine bucket'];
      return layer + ' · ' + names[stepIdx];
    }
    if (layer === 'T') {
      const names = ['Key 1 (B) · Pictographic category', 'Key 2 (C) · Visual coarse group', 'Key 3 (D) · Visual fine bucket', 'Key 4 (A) · Fixed layer T'];
      return names[stepIdx] || names[3];
    }
    if (layer === 'X') {
      const names = ['Key 1 (B) · Mark position', 'Key 2 (C) · Visual coarse group', 'Key 3 (D) · Visual fine bucket', 'Key 4 (A) · Fixed layer X'];
      return names[stepIdx] || names[3];
    }
    if (order === 'ABCD') {
      const names = ['Key 1 (A) · Visual bucket', 'Key 2 (B) · Geometric family', 'Key 3 (C) · Structure cell', 'Key 4 (D) · Attribute / direction'];
      return names[stepIdx] || names[3];
    }
    const names = ['Key 1 (B) · Geometric family', 'Key 2 (C) · Structure cell', 'Key 3 (D) · Attribute / direction', 'Key 4 (A) · Visual bucket'];
    return names[stepIdx] || names[3];
  }

  function translateStepMeta(lang, layer, order, seqArr, key, zhMeta) {
    if (lang !== 'en' || !zhMeta) return zhMeta;
    const idx = seqArr.length;
    if (layer === 'Z') {
      const slot = order[idx];
      if (slot === 'A' || !EN_Z[key]) {
        return { ...zhMeta, short: 'Han Lyr', full: 'A · Fixed Z (CJK Han)' };
      }
      return { ...zhMeta, short: EN_Z[key].split('/')[0].slice(0, 7), full: slot + ' · ' + EN_Z[key] };
    }
    if (order === 'ABCD' && (layer === 'T' || layer === 'X' || layer === 'Y' || layer === 'W' || layer === 'V')) {
      if (idx === 0) return translateStepMeta(lang, layer, 'BCDA', [null, null, null], key, zhMeta);
      return translateStepMeta(lang, layer, 'BCDA', seqArr.slice(1), key, zhMeta);
    }
    if (layer === 'Y') {
      if (idx === 3) return { ...zhMeta, short: 'Y Hgl', full: 'Key 4 fixed Y (Hangul & old Jamo)' };
      if (idx === 0) {
        if (EN_YB_CAT[key]) return { ...zhMeta, short: EN_YB_CAT[key][0], full: EN_YB_CAT[key][1] };
        return { ...zhMeta, short: 'Init ' + zhMeta.sym, full: 'Hangul initial ' + zhMeta.sym };
      }
      const bKey = seqArr[0];
      if (!bKey || bKey <= 'S') {
        const label = idx === 1 ? 'Medial' : 'Final';
        const shortLbl = idx === 1 ? 'Med ' : 'Fin ';
        return { ...zhMeta, short: (shortLbl + zhMeta.sym).slice(0, 8), full: 'Hangul ' + label.toLowerCase() + ' ' + zhMeta.sym };
      }
      return { ...zhMeta, short: idx === 1 ? 'C Shp' : 'D Shp', full: idx === 1 ? 'Old Jamo shape group C' : 'Old Jamo shape group D' };
    }
    if (layer === 'W') {
      if (idx === 3) return { ...zhMeta, short: 'W Tgt', full: 'Key 4 fixed W (Tangut script & radicals)' };
      if (idx === 0) {
        const m = zhMeta.full.match(/#(\d+).*?(U\+[0-9A-F]+)/i);
        if (m) return { ...zhMeta, short: 'Rad#' + m[1], full: 'Tangut Radical #' + m[1] + ' (' + zhMeta.sym + ' ' + m[2] + ')' };
        return { ...zhMeta, short: 'Rad ' + key, full: 'Tangut Radical ' + key };
      }
      return { ...zhMeta, short: idx === 1 ? 'C Sub' : 'D End', full: idx === 1 ? 'Sub-component & structure group' : 'Remaining strokes & end shape' };
    }
    if (layer === 'V') {
      if (idx === 3) return { ...zhMeta, short: 'V Kht', full: 'Key 4 fixed V (Khitan Small Script & misc)' };
      if (idx === 0) {
        if (EN_VB_MISC[key]) return { ...zhMeta, short: EN_VB_MISC[key][0], full: EN_VB_MISC[key][1] };
        return { ...zhMeta, short: 'Kht ' + key, full: 'Khitan Small Script cluster ' + key + ' (rep ' + zhMeta.sym + ')' };
      }
      return { ...zhMeta, short: idx === 1 ? 'C Shp' : 'D Shp', full: idx === 1 ? 'Local shape group C' : 'End-shape group D' };
    }
    if (layer === 'T') {
      if (idx === 0 && EN_T[key]) return { ...zhMeta, short: EN_T[key][0], full: EN_T[key][1] };
      if (idx === 3) return { ...zhMeta, short: 'T Pic', full: 'Key 4 fixed T (Pictographic layer)' };
      return { ...zhMeta, short: idx === 1 ? 'C Grp' : 'D Bkt', full: idx === 1 ? 'Pictographic visual group' : 'Pictographic fine bucket' };
    }
    if (layer === 'X') {
      if (idx === 0 && EN_X[key]) return { ...zhMeta, short: EN_X[key][0], full: EN_X[key][1] };
      if (idx === 3) return { ...zhMeta, short: 'X Mrk', full: 'Key 4 fixed X (Diacritics & combining marks)' };
      return { ...zhMeta, short: idx === 1 ? 'C Grp' : 'D Bkt', full: idx === 1 ? 'Diacritic visual group' : 'Diacritic fine bucket' };
    }
    // Geometric G
    if (order === 'BCDA') {
      if (idx === 0 && EN_B[key]) return { ...zhMeta, short: EN_B[key][0], full: EN_B[key][1] };
      if (idx === 1) {
        const bc = seqArr[0] + key;
        if (EN_C[bc]) return { ...zhMeta, short: EN_C[bc][0], full: EN_C[bc][1] };
      }
      if (idx === 2 && EN_D[key]) return { ...zhMeta, short: EN_D[key][0], full: EN_D[key][1] };
      if (idx === 3) return translateAOrder(key, zhMeta);
    } else {
      if (idx === 0) return translateAOrder(key, zhMeta);
      if (idx === 1 && EN_B[key]) return { ...zhMeta, short: EN_B[key][0], full: EN_B[key][1] };
      if (idx === 2) {
        const bc = seqArr[1] + key;
        if (EN_C[bc]) return { ...zhMeta, short: EN_C[bc][0], full: EN_C[bc][1] };
      }
      if (idx === 3 && EN_D[key]) return { ...zhMeta, short: EN_D[key][0], full: EN_D[key][1] };
    }
    return zhMeta;
  }

  function translateAOrder(key, zhMeta) {
    const special = {
      V: ['Kht', 'A1 visual bucket V (Khitan & misc)'],
      W: ['Tgt', 'A1 visual bucket W (Tangut)'],
      Y: ['Hgl', 'A1 visual bucket Y (Hangul)'],
      T: ['Pic', 'A1 visual bucket T (Pictographic)'],
      X: ['Mrk', 'A1 visual bucket X (Diacritics)'],
      Z: ['Han', 'A1 visual bucket Z (CJK Han)'],
    };
    if (special[key]) return { ...zhMeta, short: special[key][0], full: special[key][1] };
    const m = (zhMeta.short || '').match(/(\d+)/);
    return { ...zhMeta, short: m ? 'A1·' + m[1] : 'A1·' + key, full: 'A1 visual bucket ' + key };
  }

  function translateExplainParts(lang, row, zhParts, bucketInfo) {
    if (lang !== 'en') return zhParts;
    const b = row.bcda[0], c = row.bcda[1], d = row.bcda[2], a = row.bcda[3];
    if (row.layer === 'G') {
      return [
        { key: b, sym: zhParts[0].sym, label: 'B Family', desc: EN_B[b]?.[1] || b },
        { key: c, sym: zhParts[1].sym, label: 'C Cell', desc: EN_C[b + c]?.[1] || (b + c) },
        { key: d, sym: zhParts[2].sym, label: 'D Attr', desc: EN_D[d]?.[1] || d },
        { key: a, sym: zhParts[3].sym, label: 'A1 Bucket', desc: `Visual group (rep "${bucketInfo?.repChar || ''}", ${bucketInfo?.count || 0} chars)` },
      ];
    }
    if (row.layer === 'Z') {
      return [...row.bcda].map((key, idx) => {
        const slot = 'BCDA'[idx];
        return {
          key,
          sym: zhParts[idx].sym,
          label: slot + (slot === 'A' ? ' Han layer' : ' Radical'),
          desc: slot === 'A' ? 'Fixed Z (CJK Han)' : (EN_Z[key] || key),
        };
      });
    }
    if (row.layer === 'Y') {
      const bDesc = EN_YB_CAT[b]?.[1] || ('Hangul initial ' + zhParts[0].sym);
      const isSyllable = b <= 'S';
      return [
        { key: b, sym: zhParts[0].sym, label: 'Y1 Init/Class', desc: bDesc },
        { key: c, sym: zhParts[1].sym, label: isSyllable ? 'C Medial' : 'C Shape', desc: isSyllable ? ('Hangul medial ' + zhParts[1].sym) : 'Old Jamo shape group C' },
        { key: d, sym: zhParts[2].sym, label: isSyllable ? 'D Final' : 'D Shape', desc: isSyllable ? ('Hangul final ' + zhParts[2].sym) : 'Old Jamo shape group D' },
        { key: 'Y', sym: '한', label: 'A Hangul', desc: 'Fixed Y (Hangul & old Jamo)' },
      ];
    }
    if (row.layer === 'W') {
      const m = (zhParts[0].desc || '').match(/#(\d+).*?(U\+[0-9A-F]+)/i);
      return [
        { key: b, sym: zhParts[0].sym, label: 'W1 Radical', desc: m ? `Tangut Radical #${m[1]} (${zhParts[0].sym} ${m[2]})` : b },
        { key: c, sym: c, label: 'C Part', desc: 'Sub-component & structure group' },
        { key: d, sym: d, label: 'D End', desc: 'Remaining strokes & end shape' },
        { key: 'W', sym: '𘠀', label: 'A Tangut', desc: 'Fixed W (Tangut script & radicals)' },
      ];
    }
    if (row.layer === 'V') {
      const bDesc = EN_VB_MISC[b]?.[1] || `Khitan Small Script cluster ${b} (rep ${zhParts[0].sym})`;
      return [
        { key: b, sym: zhParts[0].sym, label: 'V1 Cluster', desc: bDesc },
        { key: c, sym: c, label: 'C Shape', desc: 'Local shape group C' },
        { key: d, sym: d, label: 'D Shape', desc: 'End-shape group D' },
        { key: 'V', sym: '契', label: 'A Khitan', desc: 'Fixed V (Khitan Small Script & misc)' },
      ];
    }
    if (row.layer === 'T') {
      return [
        { key: b, sym: zhParts[0].sym, label: 'T1 Category', desc: EN_T[b]?.[1] || b },
        { key: c, sym: c, label: 'C Group', desc: 'Pictographic visual group' },
        { key: d, sym: d, label: 'D Bucket', desc: 'Pictographic fine bucket' },
        { key: 'T', sym: '☀', label: 'A Pic Layer', desc: 'Fixed T (Pictographic layer)' },
      ];
    }
    return [
      { key: b, sym: zhParts[0].sym, label: 'X Position', desc: EN_X[b]?.[1] || b },
      { key: c, sym: c, label: 'C Group', desc: 'Diacritic visual group' },
      { key: d, sym: d, label: 'D Bucket', desc: 'Diacritic fine bucket' },
      { key: 'X', sym: '◌́', label: 'A Mark Layer', desc: 'Fixed X (Diacritics & combining marks)' },
    ];
  }

  function matchEnglishRuleKeys(query) {
    const lq = (query || '').trim().toLowerCase();
    const matchedB = new Set();
    const matchedBc = new Set();
    const matchedT = new Set();
    if (!lq || lq.length < 3) return { matchedB, matchedBc, matchedT };
    for (const [k, [sh, full]] of Object.entries(EN_B)) {
      if (sh.toLowerCase().includes(lq) || full.toLowerCase().includes(lq)) matchedB.add(k);
    }
    for (const [k, [sh, full]] of Object.entries(EN_C)) {
      if (sh.toLowerCase().includes(lq) || full.toLowerCase().includes(lq)) matchedBc.add(k);
    }
    for (const [k, [sh, full]] of Object.entries(EN_T)) {
      if (sh.toLowerCase().includes(lq) || full.toLowerCase().includes(lq)) matchedT.add(k);
    }
    return { matchedB, matchedBc, matchedT };
  }

  root.UNISHAPE_I18N = {
    LAYER_SHORT,
    LAYER_FULL,
    SOURCE_LABELS,
    OUTPUT_LABELS,
    UI,
    EN_B,
    EN_C,
    EN_D,
    EN_T,
    EN_X,
    EN_Z,
    EN_YB_CAT,
    EN_VB_MISC,
    t,
    translateStage,
    translateStepMeta,
    translateExplainParts,
    matchEnglishRuleKeys,
  };
})(typeof window !== 'undefined' ? window : globalThis);
