(() => {
  'use strict';

  const host = window.chrome.webview;
  const send = (type, payload = {}) => host.postMessage({ type, ...payload });
  const $ = (id) => document.getElementById(id);

  let v7Engine, threeEngine;
  try {
    const data = window.V8_SHAPE_DATA;
    const symbols = { ...window.V7_SYMBOL_MAP };
    for (const [name, meanings] of Object.entries({ B: data.bNames, C: data.cells, D: data.dKeys })) {
      symbols[name] = Object.fromEntries(Object.entries(meanings).map(([key, full]) => {
        const existing = symbols[name][key];
        return [key, existing?.full === full ? existing : { sym: existing?.sym ?? key.slice(-1), short: existing?.short ?? full.slice(0, 6), full }];
      }));
    }
    v7Engine = window.V7Engine.createEngine(data, symbols);
    threeEngine = window.ThreeModesEngine.createThreeModesEngine(v7Engine, window.THREE_MODES_DATA, data);
  } catch (error) {
    send('startupError', { text: String(error) });
    return;
  }

  const layerNames = { G: '形', T: '拟', X: '附', Z: '汉', Y: '谚', W: '夏', V: '契' };
  const layers = Object.keys(layerNames);
  const themes = ['jade', 'obsidian', 'paper'];
  const columns = 9;
  const expandedPageSize = 3 * columns;
  const outputLabels = { auto: '自动', sendInput: 'SendInput', clipboard: '剪贴板' };

  const prefs = {
    order: 'BCDA',
    keyboardVersion: 'text',
    mini: true,
    pinned: false,
    hotkey: 'Ctrl+Shift+U',
    theme: 'jade',
    showAlpha: true,
    showHoverHint: true,
    outputMode: 'auto',
    opacity: 0.88,
    autoGhost: false,
    fixedOrderOnly: false,
    compatFilter: 'all',
    sources: { block: false, shape: true, personal: false },
  };

  const userData = {
    favorites: [...threeEngine.seedFavorites],
    recent: [],
  };

  const state = {
    layer: 'G',
    seq: [],
    groupMode: 'grouped',
    english: false,
    selected: 0,
    expanded: false,
    menu: false,
    drawer: '',
    lookupDetails: null,
  };

  const pressed = new Set();
  let rightShiftAlone = false, leftShiftDown = false, altPeeking = false;
  let stage, candidates, pending;

  function textNode(tag, value, className = '') {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  function button(label, action, className = '') {
    const node = textNode('button', label, className);
    node.type = 'button';
    node.onclick = action;
    return node;
  }

  function showChar(ch) {
    if (!ch) return '';
    if (ch === ' ') return '␣';
    if (/^\p{M}/u.test(ch)) return '◌' + ch;
    const cp = ch.codePointAt(0);
    const tag = threeEngine.invisibleTag(cp);
    if (tag) return '[' + tag.split(' ')[0] + ']';
    return ch;
  }

  function glyph(ch, sheet = -1, slot = -1, size = 24) {
    if (sheet < 0 || slot < 0 || /^\p{M}/u.test(ch)) return textNode('span', showChar(ch), 'glyph');
    const node = textNode('span', '', 'sprite');
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', showChar(ch));
    node.style.setProperty('--unit', size + 'px');
    node.style.backgroundImage = 'url("data/v8-sprites/s' + String(sheet).padStart(2, '0') + '.png")';
    node.style.backgroundSize = (50 * size) + 'px auto';
    node.style.backgroundPosition = (-slot % 50 * size) + 'px ' + (-Math.floor(slot / 50) * size) + 'px';
    return node;
  }

  function buildModeSvg() {
    const s = prefs.sources;
    if (state.english) {
      return '<svg viewBox="0 0 16 16" width="15" height="15"><rect x="1.5" y="2.5" width="13" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><text x="8" y="10.8" text-anchor="middle" font-size="7.5" font-weight="700" fill="currentColor">EN</text></svg>';
    }
    const count = (s.block ? 1 : 0) + (s.shape ? 1 : 0) + (s.personal ? 1 : 0);
    if (count === 1 && s.block) {
      return '<svg viewBox="0 0 16 16" width="15" height="15"><rect x="2" y="2" width="5" height="5" rx="1.2" fill="var(--src-b)"/><rect x="9" y="2" width="5" height="5" rx="1.2" fill="var(--src-b)" opacity=".75"/><rect x="2" y="9" width="5" height="5" rx="1.2" fill="var(--src-b)" opacity=".75"/><rect x="9" y="9" width="5" height="5" rx="1.2" fill="var(--src-b)"/></svg>';
    }
    if (count === 1 && s.shape) {
      return '<svg viewBox="0 0 16 16" width="15" height="15"><circle cx="8" cy="8" r="5.8" fill="none" stroke="var(--src-s)" stroke-width="1.6"/><polygon points="8,4.6 11.2,10.2 4.8,10.2" fill="none" stroke="var(--src-s)" stroke-width="1.3"/></svg>';
    }
    if (count === 1 && s.personal) {
      return '<svg viewBox="0 0 16 16" width="15" height="15"><polygon points="8,1.8 9.9,5.8 14.3,6.4 11.1,9.5 11.9,13.9 8,11.8 4.1,13.9 4.9,9.5 1.7,6.4 6.1,5.8" fill="var(--src-p)"/></svg>';
    }
    return `<svg viewBox="0 0 16 16" width="15" height="15">
      <rect x="2" y="2" width="12" height="8.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="4.2" cy="13.2" r="1.7" fill="var(--src-b)" opacity="${s.block ? 1 : 0.2}"/>
      <circle cx="8" cy="13.2" r="1.7" fill="var(--src-s)" opacity="${s.shape ? 1 : 0.2}"/>
      <circle cx="11.8" cy="13.2" r="1.7" fill="var(--src-p)" opacity="${s.personal ? 1 : 0.2}"/>
    </svg>`;
  }

  function currentModeText() {
    if (state.english) return 'EN';
    const s = prefs.sources;
    const list = [s.block ? '区' : '', s.shape ? (layerNames[state.layer] || '形') : '', s.personal ? '藏' : ''].filter(Boolean);
    if (list.length === 1) {
      if (s.block) return '区块';
      if (s.personal) return '收藏';
      return '全形 v8·' + (layerNames[state.layer] || state.layer);
    }
    return list.join('+');
  }

  function setting(name, value) {
    applySettings({ [name]: value });
    send('settings', { name, value });
  }

  function applySettings(settings) {
    if (settings.order && settings.order !== prefs.order) clearComposition();
    for (const name of Object.keys(prefs)) {
      if (Object.hasOwn(settings, name) && settings[name] !== undefined) {
        if (name === 'sources' && settings.sources) {
          prefs.sources = {
            block: !!settings.sources.block,
            shape: !!settings.sources.shape,
            personal: !!settings.sources.personal,
          };
          if (!prefs.sources.block && !prefs.sources.shape && !prefs.sources.personal) {
            prefs.sources.shape = true;
          }
        } else {
          prefs[name] = settings[name];
        }
      }
    }
    render();
  }

  function applyUserData(nextData, initialized) {
    if (!initialized && (!nextData?.favorites?.length)) {
      // Seed defaults once and persist to user-data.json
      userData.favorites = [...threeEngine.seedFavorites];
      userData.recent = [];
      send('saveUserData', { userData });
    } else if (nextData) {
      userData.favorites = nextData.favorites || [];
      userData.recent = nextData.recent || [];
    }
    render();
  }

  function persistUserData() {
    send('saveUserData', { userData });
    render();
  }

  function recordRecent(committedText) {
    if (!committedText || committedText === ' ' || committedText === '\r\n' || committedText === '\n') return;
    const arr = [committedText, ...userData.recent.filter((x) => x !== committedText)].slice(0, 36);
    userData.recent = arr;
    send('saveUserData', { userData });
  }

  function clearComposition() {
    state.seq = [];
    state.selected = 0;
    state.expanded = false;
    state.lookupDetails = null;
  }

  function currentSelectedText() {
    const item = candidates?.items?.[state.selected];
    if (!item) return null;
    return item.text || (item.type === 'bucket' ? item.repChar : item.row?.ch) || null;
  }

  function preserveSelectionAroundQuery(oldText) {
    render();
    if (!oldText || !candidates?.items?.length) return;
    const idx = candidates.items.findIndex((it) => (it.text || it.row?.ch || it.repChar) === oldText);
    if (idx >= 0) {
      state.selected = idx;
      renderCandidates();
      renderDrawer();
    }
  }

  function setSourcePreset(preset) {
    const oldText = currentSelectedText();
    const map = {
      block: { block: true, shape: false, personal: false },
      shape: { block: false, shape: true, personal: false },
      personal: { block: false, shape: false, personal: true },
      mixed: { block: true, shape: true, personal: true },
    };
    if (!map[preset]) return;
    if (state.english) send('leaveEnglish');
    state.english = false;
    state.menu = false;
    setting('sources', map[preset]);
    preserveSelectionAroundQuery(oldText);
  }

  function toggleSource(key) {
    const oldText = currentSelectedText();
    const next = { ...prefs.sources, [key]: !prefs.sources[key] };
    if (!next.block && !next.shape && !next.personal) {
      notice('至少保留一个输入来源开启。');
      return;
    }
    if (state.english) send('leaveEnglish');
    state.english = false;
    setting('sources', next);
    preserveSelectionAroundQuery(oldText);
  }

  function selectLayer(layer) {
    state.layer = layer;
    if (state.english) send('leaveEnglish');
    state.english = false;
    state.menu = false;
    if (!prefs.sources.shape) setting('sources', { ...prefs.sources, shape: true });
    clearComposition();
    render();
  }

  function getIdleShortcutItems() {
    if (prefs.fixedOrderOnly || state.english || state.seq.length > 0) return [];
    const items = [];
    const seen = new Set();
    for (const r of userData.recent) {
      if (seen.has(r)) continue;
      seen.add(r);
      const det = threeEngine.getDetailsForText(r, userData.favorites);
      items.push({
        type: 'quick',
        text: r,
        tag: '最近',
        sources: det.favorite ? ['P'] : (det.shapeRow ? ['S'] : ['B']),
        row: det.shapeRow || { ch: r, cp: det.primary?.cp || '', sheet: -1, slot: -1 },
      });
      if (items.length >= 9) return items;
    }
    for (const f of userData.favorites) {
      if (seen.has(f.text)) continue;
      seen.add(f.text);
      const det = threeEngine.getDetailsForText(f.text, userData.favorites);
      items.push({
        type: 'quick',
        text: f.text,
        tag: f.aliases[0] || '★',
        sources: ['P'],
        row: det.shapeRow || { ch: f.text, cp: det.primary?.cp || '', sheet: -1, slot: -1 },
      });
      if (items.length >= 9) break;
    }
    return items;
  }

  function render() {
    const engineState = { ...state, order: prefs.order, sources: prefs.sources, compatFilter: prefs.compatFilter, platformBit: 1 };
    stage = threeEngine.getStageKeys(engineState, userData.favorites);
    candidates = threeEngine.queryCombined(engineState, userData.favorites);

    document.documentElement.dataset.theme = prefs.theme;
    $('mode').setAttribute('aria-expanded', state.menu);
    $('modeIcon').innerHTML = buildModeSvg();
    $('modeLabel').textContent = currentModeText();

    $('mini').textContent = prefs.mini ? '迷你' : '键盘';
    $('version').textContent = prefs.keyboardVersion === 'text' ? '文字' : '纯符';
    $('version').hidden = prefs.mini;
    $('pin').classList.toggle('active', prefs.pinned);
    $('pin').setAttribute('aria-pressed', prefs.pinned);
    $('modeMenu').hidden = !state.menu;

    const s = prefs.sources;
    const isPreset = (b, sh, p) => !state.english && s.block === b && s.shape === sh && s.personal === p;
    $('modeMenu').querySelector('[data-preset="block"]').classList.toggle('active', isPreset(true, false, false));
    $('modeMenu').querySelector('[data-preset="shape"]').classList.toggle('active', isPreset(false, true, false));
    $('modeMenu').querySelector('[data-preset="personal"]').classList.toggle('active', isPreset(false, false, true));
    $('modeMenu').querySelector('[data-preset="mixed"]').classList.toggle('active', s.block && s.shape && s.personal && !state.english);

    $('srcBlock').classList.toggle('active', s.block);
    $('srcShape').classList.toggle('active', s.shape);
    $('srcPersonal').classList.toggle('active', s.personal);

    for (const item of $('modeMenu').querySelectorAll('[data-layer]')) {
      item.classList.toggle('active', !state.english && s.shape && item.dataset.layer === state.layer);
    }
    for (const item of $('modeMenu').querySelectorAll('[data-opacity]')) {
      item.classList.toggle('active', Math.abs(Number(item.dataset.opacity) - prefs.opacity) < 0.04);
    }
    for (const item of $('modeMenu').querySelectorAll('[data-compat]')) {
      item.classList.toggle('active', item.dataset.compat === prefs.compatFilter);
    }

    $('order').textContent = prefs.order;
    $('english').classList.toggle('active', state.english);
    $('output').textContent = '上屏·' + outputLabels[prefs.outputMode];
    $('autoGhost').checked = prefs.autoGhost;
    $('fixedOrder').checked = prefs.fixedOrderOnly;
    $('alpha').checked = prefs.showAlpha;
    $('hint').checked = prefs.showHoverHint;

    renderSlots();
    renderCandidates();
    renderKeyboard();
    renderDrawer();
  }

  function renderSlots() {
    const labels = prefs.sources.shape ? prefs.order : 'BCDA';
    const slots = Array.from({ length: 4 }, (_, i) => {
      const letter = state.seq[i];
      const slot = button('', () => {
        state.seq.length = i;
        state.selected = 0;
        state.lookupDetails = null;
        render();
      }, 'slot');
      slot.classList.toggle('current', i === state.seq.length && !state.english);
      slot.disabled = !letter;
      slot.append(textNode('b', letter ?? labels[i]));
      if (letter) {
        if (prefs.sources.shape) {
          const step = v7Engine.getStepMeta(state.layer, prefs.order, state.seq.slice(0, i), letter);
          const rep = i === 3 ? candidates.exactBucket?.repChar : null;
          slot.append(textNode('span', showChar(rep ?? step.sym ?? letter)));
          slot.title = step.full;
        } else {
          slot.title = letter;
        }
      }
      return slot;
    });
    $('slots').replaceChildren(...slots);
  }

  function pageSize() { return state.expanded ? expandedPageSize : columns; }

  function renderCandidates() {
    let items = candidates.items;
    let showingQuick = false;
    if (!state.seq.length && !state.english) {
      const quick = getIdleShortcutItems();
      if (quick.length) {
        items = quick;
        showingQuick = true;
      }
    }

    const size = pageSize();
    const page = Math.floor(state.selected / size);
    const count = Math.ceil(items.length / size);
    const start = page * size;

    const buttons = items.slice(start, start + size).map((item, offset) => {
      const i = start + offset;
      const card = button('', () => showingQuick ? commit(item.text, clearComposition) : choose(i), 'candidate');
      card.classList.toggle('selected', !showingQuick && state.selected === i);

      if (showingQuick) {
        card.append(glyph(item.text, item.row?.sheet ?? -1, item.row?.slot ?? -1));
        card.append(textNode('small', item.tag));
        card.title = `${showChar(item.text)} · 点击直接上屏`;
      } else {
        const grouped = item.type === 'bucket';
        const row = item.row;
        const ch = grouped ? item.repChar : (item.text || row.ch);
        if (!state.expanded) card.append(textNode('small', String(offset + 1), 'number'));
        if (grouped) card.append(textNode('small', String(item.count), 'bucket-count'));
        card.append(glyph(ch, grouped ? item.sheet : row.sheet, grouped ? item.slot : row.slot));
        card.append(textNode('small', grouped ? '+' + item.remainingCode : (item.displayCode || row.cp.slice(2))));
        const srcList = item.sources || ['S'];
        if (srcList.length > 0 && !grouped) {
          const dots = textNode('span', '', 'src-dots');
          for (const sCode of srcList) dots.append(textNode('i', '', 'src-dot ' + sCode));
          card.append(dots);
        }
        card.title = grouped
          ? `${item.displayCode} · ${item.count} 字`
          : `${showChar(ch)} ${row.cp} · ${srcList.join('+')}`;
      }
      const cTier = item.tier ?? item.row?.tier ?? 1;
      const cMask = item.compat ?? item.row?.compat ?? 7;
      if (cTier === 3 || (cMask & 1) === 0) {
        const warn = textNode('span', '', 'compat-warn');
        warn.title = cTier === 3 ? 'T3：需额外字体，目标应用可能显示方框' : 'Win 系统原生字库未收录';
        card.append(warn);
        card.title += '（可能缺字）';
      }
      return card;
    });

    $('candidates').replaceChildren(...buttons);
    $('group').textContent = state.groupMode === 'grouped' ? 'G8' : '平铺';
    $('group').disabled = state.english || state.seq.length === 4 || !threeEngine.isOnlyShape(prefs.sources);
    $('commitAll').disabled = showingQuick || state.english || !state.seq.length || !items.length;
    $('commitAll').title = items.length && !showingQuick && state.seq.length
      ? (candidates.mode === 'grouped'
        ? `一键打出全部 ${Math.min(items.length, 500)} 个代表字（Ctrl+Shift+A；Shift+点击加空格）`
        : `一键打出全部 ${Math.min(items.length, 500)} 字（Ctrl+Shift+A；Shift+点击加空格）`)
      : '一键打出全部候选（Ctrl+Shift+A；Shift+点击加空格）';
    $('expand').textContent = state.expanded ? '收起' : '全铺';
    $('expand').disabled = showingQuick || !items.length;
    $('expand').setAttribute('aria-expanded', state.expanded);
    $('pages').hidden = showingQuick || count <= 1;
    $('previous').disabled = page === 0;
    $('next').disabled = page + 1 >= count;

    let summary = prefs.fixedOrderOnly ? '纯规则序 · 输入编码' : '输入编码（点上方快速重打）';
    if (state.english) summary = '英文直通 · ' + prefs.hotkey + ' 切回';
    else if (showingQuick) summary = '★ 收藏与最近使用 · 输入编码开始查码';
    else if (state.seq.length) {
      summary = items.length ? candidates.total.toLocaleString() + ' 字' : `空结果 (${state.seq.join('')})`;
      if (candidates.mode === 'grouped') summary += ' · ' + candidates.bucketCount.toLocaleString() + ' 桶';
      if (count > 1) summary += ' · ' + (page + 1) + '/' + count + ' 页';
    }
    if (prefs.compatFilter === 'local') summary += ' · 本机可显';
    else if (prefs.compatFilter === 'universal') summary += ' · 通用 T1';
    $('summary').textContent = summary;
  }

  function letterKey(letter) {
    const info = stage.keys[letter];
    const key = button('', () => pressLetter(letter), 'key');
    key.dataset.letter = letter;
    key.disabled = !state.english && !info.enabled;
    key.classList.toggle('pressed', pressed.has(letter));
    if (state.english) {
      key.append(textNode('span', letter, 'key-symbol'));
      return key;
    }
    key.append(textNode('span', letter, 'key-alpha'));
    key.append(info.sprite?.[0] >= 0
      ? glyph(info.sym, info.sprite[0], info.sprite[1], 24)
      : textNode('span', info.sym, 'key-symbol'));
    key.append(textNode('span', info.short, 'key-name'));
    if (info.count) key.append(textNode('span', String(info.count), 'key-count'));
    const hint = letter + ' · ' + info.full + ' · ' + info.count + ' 字';
    key.setAttribute('aria-label', hint);
    if (prefs.showHoverHint) {
      key.title = hint;
      key.onpointerenter = () => { $('hover').textContent = hint; };
    }
    return key;
  }

  function renderKeyboard() {
    const keyboard = $('keyboard');
    keyboard.hidden = prefs.mini;
    if (prefs.mini) return;
    keyboard.dataset.version = prefs.keyboardVersion;
    keyboard.dataset.alpha = String(prefs.showAlpha);
    const row = (i, children) => {
      const node = textNode('div', '', 'row row-' + i);
      node.append(...children);
      return node;
    };
    const letters = (value) => Array.from(value, letterKey);
    const spacer = () => textNode('span', '');
    const fn = (label, action) => button(label, action, 'key fn');
    $('keys').replaceChildren(
      row(0, letters('QWERTYUIOP')),
      row(1, [spacer(), ...letters('ASDFGHJKL'), spacer()]),
      row(2, [
        fn('切层', () => selectLayer(layers[(layers.indexOf(state.layer) + 1) % layers.length])),
        ...letters('ZXCVBNM'),
        fn('⌫', backspace)
      ]),
      row(3, [
        fn('菜单', toggleMenu),
        fn(state.english ? 'Unicode' : 'EN', toggleEnglish),
        fn('空格 / 确认', () => confirm(' ')),
        fn(prefs.order, toggleOrder),
        fn('↵', () => confirm('\r\n'))
      ])
    );
    $('hover').hidden = !prefs.showHoverHint;
    $('hover').textContent = state.english ? '英文直通' : stage.stageTitle;
  }

  function renderDrawer() {
    $('drawer').hidden = !state.drawer;
    $('lookupPanel').hidden = state.drawer !== 'lookup';
    $('inspectPanel').hidden = state.drawer !== 'inspect';
    $('drawerTitle').textContent = state.drawer === 'lookup' ? '反查与码点直查' : '字符详情与收藏';
    if (state.drawer !== 'inspect') return;

    const currentItem = candidates.items[state.selected];
    const targetText = state.lookupDetails?.text ?? currentItem?.text ?? currentItem?.row?.ch ?? null;
    const panel = $('inspectPanel');
    if (!targetText) {
      panel.replaceChildren(textNode('span', '先输入编码或从反查结果选择字符。'));
      return;
    }

    const det = threeEngine.getDetailsForText(targetText, userData.favorites);
    const primary = det.primary;
    const head = textNode('div', '', 'inspect-details');
    head.append(
      glyph(det.text, det.shapeRow?.sheet ?? -1, det.shapeRow?.slot ?? -1, 26),
      textNode('strong', det.scalars.map((s) => s.cp).join(' ')),
      button('上屏此字', () => commit(det.text, clearComposition))
    );

    const metaLines = textNode('div', '', 'inspect-meta');
    if (primary) {
      const utf16Units = det.text.length;
      metaLines.textContent = [
        primary.name || '未收录官方名称',
        primary.block ? '区块: ' + primary.block : '',
        primary.tag ? '控制标记: ' + primary.tag : '',
        `UTF-16 单元: ${utf16Units}`,
      ].filter(Boolean).join(' · ');
    }

    const codeLines = textNode('div', '', 'inspect-meta');
    codeLines.textContent = [
      det.favorite ? '收藏: ' + det.favorite.aliases.join(' / ') : '',
      det.blockCodes.length ? '区块码: ' + det.blockCodes.join(' / ') : '',
      det.shapeRow ? `全形: ${det.shapeRow.bcda} / ${det.shapeRow.abcd}` : '',
    ].filter(Boolean).join('   |   ') || '暂无三来源编码记录';

    const parts = textNode('div', '', 'parts');
    if (det.shapeRow) {
      for (const part of v7Engine.explainCode(det.shapeRow)) {
        const box = textNode('div', '', 'part');
        box.append(textNode('strong', part.key + ' · ' + part.sym + ' · ' + part.label), textNode('div', part.desc));
        parts.append(box);
      }
    }

    // Favorite alias editor
    const favForm = textNode('div', '', 'fav-form');
    const aliasInput = document.createElement('input');
    aliasInput.placeholder = '输入收藏别名（空格/逗号分隔，如 cir yuan）';
    aliasInput.value = det.favorite ? det.favorite.aliases.join(', ') : '';
    const saveFavBtn = button(det.favorite ? '更新收藏' : '★ 设为收藏', () => {
      const aliases = aliasInput.value.split(/[\s,，]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
      const rest = userData.favorites.filter((f) => f.text !== det.text);
      if (aliases.length) {
        userData.favorites = [{ text: det.text, aliases, note: det.favorite?.note || '本地收藏' }, ...rest];
      } else {
        userData.favorites = rest;
      }
      persistUserData();
      notice(aliases.length ? `已保存收藏别名：${aliases.join(', ')}` : '已移出收藏');
    });
    favForm.append(aliasInput, saveFavBtn);

    panel.replaceChildren(head, metaLines, codeLines, parts, favForm);
    if (det.shapeRow?.d3?.length) {
      panel.append(textNode('div', 'D3 次路径 · ' + det.shapeRow.d3.join('、'), 'inspect-meta'));
    }
    if (det.shapeRow) {
      const m = det.shapeRow.compat ?? 7;
      const t = det.shapeRow.tier ?? (m === 7 ? 1 : m === 0 ? 3 : 2);
      const compatText = t === 1 ? '兼容 T1 · 全平台通用（Win / 安卓 / 鸿蒙）'
        : t === 3 ? '兼容 T3 · 需额外字体（目标应用未装专有字体时可能显示方框）'
        : '兼容 T2 · 部分平台（' + [[1, 'Win'], [2, '安卓'], [4, '鸿蒙']].filter(([b]) => m & b).map((x) => x[1]).join(' / ') + '）';
      panel.append(textNode('div', compatText, 'inspect-meta'));
    }
  }

  function search() {
    const query = $('query').value.trim();
    const cpBox = $('cpBox');
    const results = $('results');
    if (!query) {
      cpBox.hidden = true;
      results.replaceChildren();
      return;
    }

    const cpDiag = threeEngine.inspectCodepointQuery(query);
    if (cpDiag) {
      cpBox.hidden = false;
      const head = textNode('div', '', 'cp-head');
      const left = textNode('div');
      if (cpDiag.text) left.append(textNode('span', showChar(cpDiag.text), 'cp-preview'));
      left.append(textNode('strong', cpDiag.hasError ? '码点直查（含异常）' : '码点直查就绪'));
      head.append(left);
      if (cpDiag.text) head.append(button('精确上屏', () => commit(cpDiag.text, clearComposition)));

      const list = cpDiag.items.map((it) => {
        if (!it.ok) return textNode('div', `${it.cp} · ${it.error}`, 'cp-err');
        const line = textNode('div', '', 'cp-item');
        line.append(textNode('strong', it.cp), textNode('span', `${it.name} · ${it.block}`));
        if (it.tag) line.append(textNode('span', it.tag, 'cp-tag'));
        if (it.combining) line.append(textNode('span', '组合符', 'cp-tag'));
        return line;
      });
      cpBox.replaceChildren(head, ...list);
    } else {
      cpBox.hidden = true;
    }

    const hits = threeEngine.reverseLookupAll(query, userData.favorites);
    if (!hits.length) {
      results.replaceChildren(cpDiag ? textNode('span', '') : textNode('span', '未找到匹配结果（支持字、U+码点、名称、区块或编码）', 'empty-tip'));
      return;
    }

    results.replaceChildren(...hits.map((det) => {
      const codeHint = det.favorite?.aliases[0] || det.blockCodes[0] || (det.shapeRow ? (prefs.order === 'BCDA' ? det.shapeRow.bcda : det.shapeRow.abcd) : '');
      return button(`${showChar(det.text)} · ${det.primary?.cp || ''} · ${codeHint}`, () => {
        state.lookupDetails = det;
        openDrawer('inspect');
      });
    }));
  }

  function focusOverlay() { $('overlay').focus({ preventScroll: true }); }

  function openDrawer(name) {
    state.menu = false;
    state.drawer = state.drawer === name ? '' : name;
    render();
    if (state.drawer === 'lookup') {
      search();
      $('query').focus();
    } else {
      focusOverlay();
    }
  }

  function closeDrawer() {
    state.drawer = '';
    render();
    focusOverlay();
  }

  function commit(value, onSuccess = () => {}, english = state.english, bulk = false) {
    if (pending) return;
    $('notice').hidden = true;
    pending = onSuccess;
    send('commit', { text: value, english, bulk });
  }

  function commitAllCandidates(withSpaces = false) {
    if (pending || state.english || !state.seq.length || !candidates?.items?.length) return;
    const MAX_BULK = 500;
    const total = candidates.items.length;
    const slice = candidates.items.slice(0, MAX_BULK);
    const chars = slice.map((item) => item.type === 'bucket' ? item.repChar : (item.text || item.row?.ch || '')).filter(Boolean);
    if (!chars.length) return;
    const joined = chars.join(withSpaces ? ' ' : '');
    commit(joined, () => {
      clearComposition();
      if (total > MAX_BULK) notice(`候选共 ${total} 项，已打出前 ${MAX_BULK} 项。`);
    }, false, true);
  }

  function choose(index) {
    if (pending) return;
    const item = candidates.items[index];
    if (!item) return;
    state.selected = index;
    state.lookupDetails = null;
    if (item.type === 'bucket') {
      state.seq = Array.from(item.displayCode);
      state.selected = 0;
      state.expanded = false;
      render();
    } else {
      renderCandidates();
      renderDrawer();
      commit(item.text || item.row.ch, clearComposition);
    }
  }

  function confirm(literal) {
    if (state.seq.length) choose(state.selected);
    else commit(literal);
  }

  function backspace() {
    if (pending || !state.seq.length) return;
    state.seq.pop();
    state.selected = 0;
    state.lookupDetails = null;
    if (!state.seq.length) state.expanded = false;
    render();
  }

  function pressLetter(letter, uppercase = false) {
    if (pending) return;
    if (state.english) {
      commit(uppercase ? letter : letter.toLowerCase());
      return;
    }
    if (state.seq.length === 4 || !stage.keys[letter]?.enabled) return;
    state.seq.push(letter);
    state.selected = 0;
    state.lookupDetails = null;
    render();
  }

  function toggleEnglish() {
    if (pending) return;
    state.menu = false;
    if (state.english) {
      state.english = false;
      send('leaveEnglish');
      render();
      return;
    }
    if (state.seq.length) {
      commit(state.seq.join('').toLowerCase(), clearComposition, true);
    } else {
      send('enterEnglish');
    }
  }

  function toggleMenu() { state.menu = !state.menu; render(); }
  function toggleOrder() { setting('order', prefs.order === 'BCDA' ? 'ABCD' : 'BCDA'); }
  function toggleExpand() {
    if (!candidates.items.length) return;
    state.expanded = !state.expanded;
    renderCandidates();
  }

  function move(delta) {
    if (pending || !candidates.items.length) return;
    state.selected = Math.max(0, Math.min(candidates.items.length - 1, state.selected + delta));
    state.lookupDetails = null;
    renderCandidates();
    renderDrawer();
  }

  function changePage(direction) {
    const size = pageSize();
    const page = Math.floor(state.selected / size);
    if (page + direction < 0 || (page + direction) * size >= candidates.items.length) return;
    move(direction * size);
  }

  function typedLetter({ key, code }) {
    if (/^[A-Za-z]$/.test(key)) return key.toUpperCase();
    if ((key === 'Process' || key === 'Unidentified') && /^Key[A-Z]$/.test(code)) return code.slice(3);
    return null;
  }

  function setPressed(letter, down) {
    if (!letter) return;
    if (down) pressed.add(letter);
    else pressed.delete(letter);
    $('keys').querySelector('[data-letter="' + letter + '"]')?.classList.toggle('pressed', down);
  }

  function setPeek(active) {
    if (altPeeking === active) return;
    altPeeking = active;
    send('peek', { active });
  }

  window.addEventListener('keydown', (event) => {
    const { code, key, ctrlKey, shiftKey, altKey, metaKey, repeat } = event;
    if ((code === 'AltLeft' || code === 'AltRight') && !ctrlKey && !shiftKey && !metaKey && !repeat) {
      setPeek(true);
    } else if (altPeeking && key !== 'Alt') {
      setPeek(false);
    }

    if (code === 'ShiftLeft') leftShiftDown = true;
    const textInputFocused = document.activeElement?.tagName === 'INPUT';
    if (code === 'ShiftRight' && !textInputFocused && !repeat) {
      rightShiftAlone = !leftShiftDown && !ctrlKey && !altKey && !metaKey;
    } else if (code !== 'ShiftRight') {
      rightShiftAlone = false;
    }

    const letter = typedLetter(event);
    if (!textInputFocused) setPressed(letter, true);
    const run = (action) => { event.preventDefault(); action(); };

    if (ctrlKey && !altKey && !metaKey) {
      if (!shiftKey && (key === '`' || (key === 'Unidentified' && code === 'Backquote'))) return run(() => { focusOverlay(); toggleMenu(); });
      if (shiftKey && letter === 'K') return run(() => setting('mini', !prefs.mini));
      if (shiftKey && letter === 'E') return run(toggleExpand);
      if (shiftKey && letter === 'A') return run(() => commitAllCandidates(false));
    }
    if (key === 'Escape') {
      return run(() => {
        if (pending) return;
        if (state.menu) { state.menu = false; render(); }
        else if (state.drawer) closeDrawer();
        else if (state.expanded) toggleExpand();
        else if (state.seq.length) { clearComposition(); render(); }
        else send('hide');
      });
    }
    if (textInputFocused || ctrlKey || altKey || metaKey) return;
    if (pending) return run(() => {});

    if (state.menu) {
      const presetMap = { '1': 'block', '2': 'shape', '3': 'personal', '4': 'mixed' };
      if (presetMap[key]) return run(() => setSourcePreset(presetMap[key]));
      if (letter === 'B') return run(() => toggleSource('block'));
      if (letter === 'S') return run(() => toggleSource('shape'));
      if (letter === 'P') return run(() => toggleSource('personal'));
      if (letter === 'U') return run(() => openDrawer('lookup'));
      if (letter === 'I') return run(() => openDrawer('inspect'));
    }

    if (state.english && /^[ -~]$/.test(key)) return run(() => commit(key));
    if (letter) return run(() => pressLetter(letter, shiftKey));
    if (/^[1-9]$/.test(key)) {
      return run(() => {
        if (state.expanded || !state.seq.length) return;
        choose(Math.floor(state.selected / columns) * columns + Number(key) - 1);
      });
    }

    const actions = {
      Backspace: backspace,
      ' ': () => confirm(' '),
      Enter: () => confirm('\r\n'),
      ArrowLeft: () => move(-1),
      ArrowRight: () => move(1),
      ArrowUp: () => move(state.expanded ? -columns : -1),
      ArrowDown: () => move(state.expanded ? columns : 1),
      PageUp: () => changePage(-1),
      PageDown: () => changePage(1),
    };
    if (Object.hasOwn(actions, key)) run(actions[key]);
  }, true);

  window.addEventListener('keyup', (event) => {
    if (event.code === 'AltLeft' || event.code === 'AltRight') setPeek(false);
    setPressed(typedLetter(event), false);
    if (event.code === 'ShiftLeft') leftShiftDown = false;
    if (event.code === 'ShiftRight' && rightShiftAlone) {
      rightShiftAlone = false;
      toggleEnglish();
    }
  });

  window.addEventListener('blur', () => {
    setPeek(false);
    rightShiftAlone = false;
    leftShiftDown = false;
    pressed.clear();
    for (const key of $('keys').querySelectorAll('.pressed')) key.classList.remove('pressed');
  });

  document.addEventListener('pointerenter', () => send('hover', { inside: true }));
  document.addEventListener('pointerleave', () => send('hover', { inside: false }));

  $('overlay').addEventListener('mousedown', (event) => {
    if (event.target.closest('button')) event.preventDefault();
  });

  $('mode').onclick = toggleMenu;
  $('order').onclick = toggleOrder;
  $('version').onclick = () => {
    const version = prefs.keyboardVersion === 'text' ? 'symbol' : 'text';
    setting('keyboardVersion', version);
    setting('showAlpha', version === 'text');
  };
  $('mini').onclick = () => setting('mini', !prefs.mini);
  $('pin').onclick = () => setting('pinned', !prefs.pinned);
  $('theme').onclick = () => {
    const next = themes[(themes.indexOf(prefs.theme) + 1) % themes.length];
    setting('theme', next);
  };
  $('peek').onpointerdown = () => setPeek(true);
  $('peek').onpointerup = () => setPeek(false);
  $('peek').onpointerleave = () => setPeek(false);
  $('lookup').onclick = () => openDrawer('lookup');
  $('inspect').onclick = () => { state.lookupDetails = null; openDrawer('inspect'); };
  $('close').onclick = () => send('hide');
  $('english').onclick = toggleEnglish;
  $('output').onclick = () => {
    const modes = Object.keys(outputLabels);
    setting('outputMode', modes[(modes.indexOf(prefs.outputMode) + 1) % modes.length]);
  };
  $('autoGhost').onchange = (event) => setting('autoGhost', event.target.checked);
  $('fixedOrder').onchange = (event) => setting('fixedOrderOnly', event.target.checked);
  $('alpha').onchange = (event) => setting('showAlpha', event.target.checked);
  $('hint').onchange = (event) => setting('showHoverHint', event.target.checked);
  $('group').onclick = () => {
    state.groupMode = state.groupMode === 'grouped' ? 'flat' : 'grouped';
    state.selected = 0;
    state.lookupDetails = null;
    render();
  };
  $('expand').onclick = toggleExpand;
  $('commitAll').onclick = (event) => commitAllCandidates(event.shiftKey);
  $('previous').onclick = () => changePage(-1);
  $('next').onclick = () => changePage(1);
  $('closeDrawer').onclick = closeDrawer;
  $('query').oninput = search;
  $('paste').onclick = () => send('readClipboard');

  $('modeMenu').onclick = (event) => {
    const item = event.target.closest('button');
    if (!item) return;
    if (item.dataset.preset) setSourcePreset(item.dataset.preset);
    else if (item.dataset.src) toggleSource(item.dataset.src);
    else if (item.dataset.layer) selectLayer(item.dataset.layer);
    else if (item.dataset.opacity) setting('opacity', Number(item.dataset.opacity));
    else if (item.dataset.compat) {
      state.selected = 0;
      state.menu = false;
      setting('compatFilter', item.dataset.compat);
    }
  };

  $('toolbar').onpointerdown = (event) => {
    if (event.button !== 0 || event.target.closest('button')) return;
    event.preventDefault();
    send('dragStart');
  };

  function notice(value) {
    $('notice').textContent = value ?? '';
    $('notice').hidden = !value;
  }

  host.addEventListener('message', ({ data }) => {
    if (data.type === 'settings') applySettings(data.config);
    if (data.type === 'userData') applyUserData(data.userData, data.initialized);
    if (data.type === 'focus') focusOverlay();
    if (data.type === 'target') {
      $('targetApp').textContent = '→ ' + data.app;
      $('targetApp').title = [data.app, data.title, data.method].filter(Boolean).join(' · ');
    }
    if (data.type === 'englishReady' || data.type === 'leaveEnglish') {
      state.english = data.type === 'englishReady';
      render();
    }
    if (data.type === 'reset') {
      clearComposition();
      state.menu = false;
      state.drawer = '';
      state.english = false;
      notice();
      render();
    }
    if (data.type === 'clipboard') {
      $('query').value = data.text;
      search();
    }
    if (data.type === 'notice') notice(data.text);
    if (data.type === 'commitResult') {
      if (data.ok) {
        if (data.committed) recordRecent(data.committed);
        pending?.();
        if (!data.keepOpen) { state.drawer = ''; state.menu = false; }
      }
      pending = null;
      if (data.text) notice(data.text);
      render();
    }
  });

  window.verifyOverlayAssets = async () => {
    try {
      const sprites = await Promise.all(Array.from({ length: 18 }, async (_, i) => {
        const path = 'data/v8-sprites/s' + String(i).padStart(2, '0') + '.png';
        const response = await fetch(path);
        if (!response.ok) throw Error(path + ' · HTTP ' + response.status);
        const image = await createImageBitmap(await response.blob());
        image.close();
      }));
      const samples = [
        ['G', 'AAYA', 'AAAY', 'o'], ['G', 'LPHC', 'CLPH', 'A'],
        ['G', 'DHL', 'DHL', 'A'], ['T', 'VYBT', 'TVYB', '😀'],
        ['X', 'WTAX', 'XWTA', '̇'], ['Z', 'ABVZ', 'ZABV', '明'],
        ['Z', 'XYY', 'XYY', '这'], ['Z', 'UCPZ', 'ZUCP', '豈'],
        ['Y', 'AAAY', 'YAAA', '가'], ['W', 'VYBW', 'WVYB', '𗀀'],
        ['V', 'YBAV', 'VYBA', '。'], ['V', 'DIAV', 'VDIA', '𘬀']
      ];
      const shapeOk = v7Engine.totalRows === 84403 && v7Engine.counts.Z === 28056
        && v7Engine.counts.Y === 11620 && v7Engine.counts.W === 6959 && v7Engine.counts.V === 1152
        && samples.every(([layer, bcda, abcd, char]) =>
          [['BCDA', bcda], ['ABCD', abcd]].every(([order, code]) =>
            threeEngine.queryCombined({
              sources: { block: false, shape: true, personal: false },
              layer, order, seq: Array.from(code), groupMode: 'grouped'
            }, userData.favorites).items.some((item) => item.type === 'char' && item.text === char)));
      const blockOk = threeEngine.queryCombined({
        sources: { block: true, shape: false, personal: false },
        layer: 'G', order: 'BCDA', seq: Array.from('BOKI'), groupMode: 'flat'
      }, userData.favorites).items.some((item) => item.text === 'ଉ');
      const cpOk = threeEngine.inspectCodepointQuery('U+11320')?.text === '𑌠';
      if (!shapeOk || !blockOk || !cpOk) throw Error('三来源示例查询失败');
      send('webCheck', {
        ok: true,
        text: `${location.origin} · v8=${v7Engine.totalRows} · block=${threeEngine.blockCount} · meta=${threeEngine.metaCount} · sprites=${sprites.length} OK`
      });
    } catch (error) {
      send('webCheck', { ok: false, text: String(error) });
    }
  };

  render();
  new ResizeObserver(() => send('height', { value: Math.ceil($('overlay').getBoundingClientRect().height) }))
    .observe($('overlay'));
  send('ready');
})();
