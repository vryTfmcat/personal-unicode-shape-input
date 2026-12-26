'use strict';
(function () {
  const V = window.V8_DATA;
  const G = window.GLYPH_RANK;
  const $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };

  if (!V || !G || !Array.isArray(V.rows) || !G.report) {
    $('notice').textContent = '数据未加载：缺少 window.V8_DATA 或 window.GLYPH_RANK。';
    $('stats').textContent = '载入失败';
    return;
  }

  const rows = V.rows;
  const report = G.report;
  const N = rows.length;
  if (N !== report.letters) {
    $('notice').textContent = `数据索引不一致：keymap-data 含 ${N} 字，vectors.js 含 ${report.letters} 字。`;
    $('stats').textContent = '索引异常';
    return;
  }

  const SPRITE_BASE = '../viewer/sprites/';
  const DIM = 128;
  const PAGE_SIZE = 120;
  const LOGISTIC_SCALE = 0.85;

  // 16 项形态特征：方向已按 build_features.py 源码与实测字形核对
  // 特别说明：10 = e0 = max(0,|gx|-|gy|) 为竖向边缘（│=255）；11 = e1 = max(0,|gy|-|gx|) 为横向边缘（─=255）；13 = e2-e3 正斜 / 为高（/=255，\=0）
  const AXES = [
    { idx: 0, name: '宽窄', low: '瘦高', high: '宽扁', group: 'main' },
    { idx: 1, name: '墨密度', low: '稀疏', high: '浓密', group: 'main' },
    { idx: 2, name: '左右对称', low: '左右异', high: '左右对称', group: 'main' },
    { idx: 3, name: '上下对称', low: '上下异', high: '上下对称', group: 'main' },
    { idx: 4, name: '中心对称', low: '非旋转', high: '中心对称', group: 'extra' },
    { idx: 5, name: '横重心', low: '偏左', high: '偏右', group: 'main' },
    { idx: 6, name: '纵重心', low: '偏上', high: '偏下', group: 'main' },
    { idx: 7, name: '中心墨迹', low: '中空', high: '居中密', group: 'main' },
    { idx: 8, name: '封闭白区', low: '开放', high: '大闭白', group: 'extra' },
    { idx: 9, name: '有闭孔', low: '无闭孔', high: '有闭孔', group: 'main' },
    { idx: 10, name: '竖向边缘', low: '少竖', high: '多竖', group: 'main' },
    { idx: 11, name: '横向边缘', low: '少横', high: '多横', group: 'main' },
    { idx: 12, name: '斜向边缘', low: '直笔', high: '斜弧多', group: 'extra' },
    { idx: 13, name: '斜向倾向', low: '反斜 \\', high: '正斜 /', group: 'extra' },
    { idx: 14, name: '边缘复杂度', low: '简笔', high: '繁密', group: 'extra', note: '24×24 归一化梯度除以原图块 size，象形区均值偏高' },
    { idx: 15, name: '图块占幅', low: '小幅', high: '满幅', group: 'extra', note: '几何/拟像/附标多预缩放至 28px，主要区分象形区' },
  ];

  const POOL_DEFS = [
    { id: 'all', label: '全部', match: () => true },
    { id: 'G', label: '几何 G', match: (l) => l === 'G' },
    { id: 'T', label: '拟像 T', match: (l) => l === 'T' },
    { id: 'X', label: '附标 X', match: (l) => l === 'X' },
    { id: 'ZALL', label: '象形 Z总', match: (l) => l === 'Z' || l === 'Y' || l === 'W' || l === 'V' },
    { id: 'Z', label: '汉字 Z', match: (l) => l === 'Z' },
    { id: 'Y', label: '谚文 Y', match: (l) => l === 'Y' },
    { id: 'W', label: '西夏 W', match: (l) => l === 'W' },
    { id: 'V', label: '契丹及余项 V', match: (l) => l === 'V' },
  ];
  const POOL_MAP = new Map(POOL_DEFS.map((p) => [p.id, p]));

  const LAYER_NAMES = {
    G: '几何 G',
    T: '拟像 T',
    X: '附标 X',
    Z: '汉字 Z',
    Y: '谚文 Y',
    W: '西夏 W',
    V: '契丹及余项 V',
  };

  // Base64 解码
  function b64ToBytes(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const out = new Uint8Array(len);
    for (let i = 0; i < len; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  const attr = b64ToBytes(G.attr);
  const valid = b64ToBytes(G.valid);
  const shapeBytes = b64ToBytes(G.shape);
  const dinoBytes = b64ToBytes(G.dino);
  const dinoRaw = new Int8Array(dinoBytes.buffer, dinoBytes.byteOffset, dinoBytes.byteLength);
  const idxBytes = b64ToBytes(G.index);
  const dinoIndex = new Uint32Array(idxBytes.buffer, idxBytes.byteOffset, idxBytes.byteLength / 4);
  const dinoCount = dinoIndex.length;

  if (attr.length !== N * 16 || valid.length !== N || shapeBytes.length !== N * DIM || dinoRaw.length !== dinoCount * DIM) {
    $('notice').textContent = 'vectors.js 数组长度异常，无法完成初始化。';
    $('stats').textContent = '数据异常';
    return;
  }

  // 预建索引与单位向量矩阵
  const cps = new Uint32Array(N);
  const cpToRow = new Map();
  const rowToDino = new Int32Array(N).fill(-1);
  const poolCounts = new Map(POOL_DEFS.map((p) => [p.id, 0]));
  const dinoLayerCounts = { G: 0, T: 0, X: 0, Z: 0, Y: 0, W: 0, V: 0 };
  const unscoredSet = new Set(report.unscored || []);
  const mismatchSet = new Set(report.mismatch || []);

  for (let i = 0; i < N; i++) {
    const cp = parseInt(rows[i][0].slice(2), 16);
    cps[i] = cp;
    cpToRow.set(cp, i);
    const layer = rows[i][2];
    for (const p of POOL_DEFS) {
      if (p.match(layer)) poolCounts.set(p.id, poolCounts.get(p.id) + 1);
    }
  }
  for (let k = 0; k < dinoCount; k++) {
    const r = dinoIndex[k];
    rowToDino[r] = k;
    const layer = rows[r][2];
    if (layer in dinoLayerCounts) dinoLayerCounts[layer]++;
  }

  function normalizeUint8Matrix(src, count) {
    const out = new Float32Array(count * DIM);
    for (let i = 0; i < count; i++) {
      const off = i * DIM;
      let sum = 0;
      for (let d = 0; d < DIM; d++) {
        const v = src[off + d];
        sum += v * v;
      }
      if (sum > 0) {
        const inv = 1 / Math.sqrt(sum);
        for (let d = 0; d < DIM; d++) out[off + d] = src[off + d] * inv;
      }
    }
    return out;
  }

  function normalizeInt8Matrix(src, count) {
    const out = new Float32Array(count * DIM);
    for (let i = 0; i < count; i++) {
      const off = i * DIM;
      let sum = 0;
      for (let d = 0; d < DIM; d++) {
        const v = src[off + d];
        sum += v * v;
      }
      if (sum > 0) {
        const inv = 1 / Math.sqrt(sum);
        for (let d = 0; d < DIM; d++) out[off + d] = src[off + d] * inv;
      }
    }
    return out;
  }

  const shapeUnit = normalizeUint8Matrix(shapeBytes, N);
  const dinoUnit = normalizeInt8Matrix(dinoRaw, dinoCount);

  // 状态
  const state = {
    space: 'shape',
    pool: 'all',
    weights: new Int16Array(16),
    concepts: [],
    activeConceptId: null,
    page: 1,
    selectedRow: -1,
    nextConceptSeq: 1,
  };

  // 当前排名结果缓存（供导出、定位、详情复用）
  let lastResult = {
    unscoredMode: true,
    dinoOnlyMode: false,
    excludedUnscored: 0,
    excludedNoDino: 0,
    rows: [],         // 排序后的 row 索引数组（Int32Array）
    scores: null,     // 对应总分（Float32Array，length === rows.length）
    rankByRow: new Int32Array(N).fill(-1),
    activeAttrs: [],  // [{ idx, weight, axis }]
    activeConcepts: [], // [{ concept, weight, scores, mean, std, dir }]
    conceptDiagnostics: new Map(), // concept.id -> diagnostic object
    totalWeight: 0,
    elapsedMs: 0,
    orderHash: 0,
  };

  let flashTimer = 0;
  function flash(msg) {
    $('flash').textContent = msg;
    if (flashTimer) clearTimeout(flashTimer);
    if (msg) {
      flashTimer = setTimeout(() => { $('flash').textContent = ''; }, 3200);
    }
  }

  function formatWeight(w) {
    if (w === 0) return '忽略';
    return (w > 0 ? '+' : '') + w;
  }

  function parseExamples(text) {
    const rawStr = String(text || '');
    const tokens = [];
    const hexRegex = /(?:U\+|u\+|0[xX])[0-9a-fA-F]{1,6}/g;
    let hasHex = false;
    const leftover = rawStr.replace(hexRegex, (m) => {
      hasHex = true;
      const hex = m.replace(/^(?:U\+|u\+|0[xX])/, '');
      const cp = parseInt(hex, 16);
      if (Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff) tokens.push(cp);
      return ' ';
    });
    let cleaned = leftover.replace(/\s+/g, '');
    if (hasHex) cleaned = cleaned.replace(/[,;，；、]+/g, '');
    for (const ch of cleaned) {
      tokens.push(ch.codePointAt(0));
    }

    const seen = new Set();
    const uniqueCps = [];
    let dupCount = 0;
    const missing = [];
    const unscored = [];
    const noDino = [];
    const validRows = [];

    for (const cp of tokens) {
      if (seen.has(cp)) {
        dupCount++;
        continue;
      }
      seen.add(cp);
      uniqueCps.push(cp);
      const cpStr = 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
      const r = cpToRow.get(cp);
      if (r === undefined) {
        missing.push(cpStr);
        continue;
      }
      if (!valid[r]) {
        unscored.push(cpStr);
        continue;
      }
      if (state.space === 'dino' && rowToDino[r] < 0) {
        noDino.push(cpStr);
        continue;
      }
      validRows.push(r);
    }

    return { totalTokens: tokens.length, uniqueCount: uniqueCps.length, dupCount, missing, unscored, noDino, validRows };
  }

  function formatCp(cp) {
    return 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
  }

  function makeGlyph(rowIdx, size) {
    const [, ch, , , , sheet, slot] = rows[rowIdx];
    const cp = cps[rowIdx];
    const span = el('span', '', 'glyph');
    span.style.width = size + 'px';
    span.style.height = size + 'px';
    const isCombining = /^\p{M}/u.test(ch);
    const isHidden = cp === 0x2800 || (cp >= 0x13441 && cp <= 0x13446) || /^\p{Cf}|\s/u.test(ch);
    if (sheet >= 0 && slot >= 0 && !isCombining && !isHidden) {
      span.style.backgroundImage = `url("${SPRITE_BASE}s${String(sheet).padStart(2, '0')}.png")`;
      span.style.backgroundSize = `${50 * size}px auto`;
      span.style.backgroundPosition = `${-(slot % 50) * size}px ${-Math.floor(slot / 50) * size}px`;
    } else {
      span.style.display = 'inline-flex';
      span.style.alignItems = 'center';
      span.style.justifyContent = 'center';
      span.style.lineHeight = '1';
      span.style.border = '1px dashed #cfd8d1';
      span.style.borderRadius = '4px';
      span.style.fontSize = `${Math.round((isHidden ? 0.28 : 0.72) * size)}px`;
      span.textContent = isHidden ? '空位' : (isCombining ? '◌' : '') + ch;
    }
    span.title = rows[rowIdx][0];
    return span;
  }

  function updateSourceText() {
    if (state.space === 'shape') {
      $('source').textContent = `全库轮廓 128 维：覆盖 ${report.scorable.toLocaleString('en-US')} / ${N.toLocaleString('en-US')} 字（${report.unscored.length} 字无图形未评分）。`;
    } else {
      $('source').textContent = `DINOv2 128 维投影（解释方差 ${(report.explained * 100).toFixed(2)}%）：仅覆盖 ${dinoCount.toLocaleString('en-US')} / ${N.toLocaleString('en-US')} 字（几何 ${dinoLayerCounts.G.toLocaleString('en-US')}、拟像 ${dinoLayerCounts.T.toLocaleString('en-US')}、附标 ${dinoLayerCounts.X.toLocaleString('en-US')}；象形 0 字；${report.mismatch.length} 字因光栅变化已排除）。启用例字特征时仅在覆盖子集内排名，无向量字不按低分混排。`;
    }
  }

  // 构建自定义特征投影
  function computeConceptProjection(concept) {
    const posInfo = parseExamples(concept.pos);
    const negInfo = parseExamples(concept.neg);
    const posSet = new Set(posInfo.validRows);
    const negSet = new Set(negInfo.validRows);

    let overlapCount = 0;
    for (const r of posSet) {
      if (negSet.has(r)) overlapCount++;
    }

    const diag = {
      posInfo,
      negInfo,
      overlapCount,
      status: 'ok',
      message: '',
      usedPos: posSet.size,
      usedNeg: negSet.size,
    };

    const noteParts = [];
    noteParts.push(`正例 ${posSet.size} / 反例 ${negSet.size}`);
    const dupSum = posInfo.dupCount + negInfo.dupCount;
    if (dupSum > 0) noteParts.push(`已去重 ${dupSum}`);
    if (overlapCount > 0) noteParts.push(`正反重合 ${overlapCount}`);
    const missAll = [...new Set([...posInfo.missing, ...negInfo.missing])];
    if (missAll.length > 0) noteParts.push(`未收录 ${missAll.length}: ${missAll.slice(0, 4).join(',')}${missAll.length > 4 ? '…' : ''}`);
    const unAll = [...new Set([...posInfo.unscored, ...negInfo.unscored])];
    if (unAll.length > 0) noteParts.push(`无图形 ${unAll.length}: ${unAll.slice(0, 4).join(',')}${unAll.length > 4 ? '…' : ''}`);
    const ndAll = [...new Set([...posInfo.noDino, ...negInfo.noDino])];
    if (ndAll.length > 0) noteParts.push(`无 DINO 向量 ${ndAll.length}: ${ndAll.slice(0, 4).join(',')}${ndAll.length > 4 ? '…' : ''}`);

    if (posSet.size === 0 && negSet.size === 0) {
      diag.status = 'empty';
      diag.message = `无可用例字（${noteParts.join(' · ')}），未参与评分。`;
      return { diag, proj: null };
    }

    const mat = state.space === 'shape' ? shapeUnit : dinoUnit;
    const count = state.space === 'shape' ? N : dinoCount;
    const mapRow = state.space === 'shape' ? (r) => r : (r) => rowToDino[r];

    const dir = new Float64Array(DIM);
    if (posSet.size > 0) {
      const invP = 1 / posSet.size;
      for (const r of posSet) {
        const off = mapRow(r) * DIM;
        for (let d = 0; d < DIM; d++) dir[d] += mat[off + d] * invP;
      }
    }
    if (negSet.size > 0) {
      const invN = 1 / negSet.size;
      for (const r of negSet) {
        const off = mapRow(r) * DIM;
        for (let d = 0; d < DIM; d++) dir[d] -= mat[off + d] * invN;
      }
    }

    let normSq = 0;
    for (let d = 0; d < DIM; d++) normSq += dir[d] * dir[d];
    const norm = Math.sqrt(normSq);
    if (!Number.isFinite(norm) || norm < 1e-6) {
      diag.status = 'cancelled';
      diag.message = `正反例相消，未参与评分（${noteParts.join(' · ')}）。`;
      return { diag, proj: null };
    }

    const invNorm = 1 / norm;
    const udir = new Float32Array(DIM);
    for (let d = 0; d < DIM; d++) udir[d] = dir[d] * invNorm;

    const raw = new Float32Array(count);
    let sum = 0;
    let sumSq = 0;
    let usedN = 0;
    for (let k = 0; k < count; k++) {
      if (state.space === 'shape' && !valid[k]) continue;
      const off = k * DIM;
      let dot = 0;
      for (let d = 0; d < DIM; d++) dot += mat[off + d] * udir[d];
      raw[k] = dot;
      sum += dot;
      sumSq += dot * dot;
      usedN++;
    }
    const mean = usedN > 0 ? sum / usedN : 0;
    const variance = usedN > 0 ? Math.max(0, sumSq / usedN - mean * mean) : 0;
    const std = Math.sqrt(variance);
    if (!Number.isFinite(std) || std < 1e-7) {
      diag.status = 'flat';
      diag.message = `投影区分度为零，未参与评分（${noteParts.join(' · ')}）。`;
      return { diag, proj: null };
    }

    diag.status = 'ok';
    const baseTip = concept.weight === 0 ? '权重为 0（未参与）' : (concept.weight > 0 ? '正向匹配' : '反向避开');
    diag.message = `${noteParts.join(' · ')} · ${baseTip}。由当前示例定义的视觉偏好方向（非固定自然语言语义）。`;

    return {
      diag,
      proj: {
        concept,
        weight: concept.weight,
        raw,
        mean,
        invStd: 1 / std,
        space: state.space,
      },
    };
  }

  function conceptMatchScore(proj, rowIdx) {
    const k = proj.space === 'shape' ? rowIdx : rowToDino[rowIdx];
    if (k < 0) return NaN;
    const z = (proj.raw[k] - proj.mean) * proj.invStd;
    const prob = 1 / (1 + Math.exp(-LOGISTIC_SCALE * z));
    return (proj.weight >= 0 ? prob : 1 - prob) * 100;
  }

  function attrMatchScore(axisIdx, weight, rowIdx) {
    const v = attr[rowIdx * 16 + axisIdx] / 255;
    return (weight >= 0 ? v : 1 - v) * 100;
  }

  function computeRanking() {
    const t0 = performance.now();
    const poolDef = POOL_MAP.get(state.pool) || POOL_DEFS[0];

    const activeAttrs = [];
    let totalWeight = 0;
    for (let j = 0; j < 16; j++) {
      const w = state.weights[j];
      if (w !== 0) {
        activeAttrs.push({ idx: j, weight: w, axis: AXES[j] });
        totalWeight += Math.abs(w);
      }
    }

    const conceptDiagnostics = new Map();
    const activeConcepts = [];
    for (const c of state.concepts) {
      const { diag, proj } = computeConceptProjection(c);
      conceptDiagnostics.set(c.id, diag);
      if (proj && c.weight !== 0) {
        activeConcepts.push(proj);
        totalWeight += Math.abs(c.weight);
      }
    }

    const unscoredMode = totalWeight === 0;
    const dinoOnlyMode = !unscoredMode && state.space === 'dino' && activeConcepts.length > 0;

    let excludedUnscored = 0;
    let excludedNoDino = 0;
    const candidates = [];

    for (let i = 0; i < N; i++) {
      if (!poolDef.match(rows[i][2])) continue;
      if (!unscoredMode && !valid[i]) {
        excludedUnscored++;
        continue;
      }
      if (dinoOnlyMode && rowToDino[i] < 0) {
        excludedNoDino++;
        continue;
      }
      candidates.push(i);
    }

    const m = candidates.length;
    const orderRows = new Int32Array(m);
    let outScores = null;

    if (unscoredMode) {
      candidates.sort((a, b) => cps[a] - cps[b]);
      for (let k = 0; k < m; k++) orderRows[k] = candidates[k];
    } else {
      const scoreMap = new Float64Array(N);
      const invW = 1 / totalWeight;
      const nAttr = activeAttrs.length;
      const nCon = activeConcepts.length;

      for (let idx = 0; idx < m; idx++) {
        const r = candidates[idx];
        let acc = 0;
        const aOff = r * 16;
        for (let a = 0; a < nAttr; a++) {
          const item = activeAttrs[a];
          const v = attr[aOff + item.idx] / 255;
          const s = item.weight > 0 ? v : 1 - v;
          acc += Math.abs(item.weight) * (s * 100);
        }
        for (let c = 0; c < nCon; c++) {
          const proj = activeConcepts[c];
          const k = proj.space === 'shape' ? r : rowToDino[r];
          const z = (proj.raw[k] - proj.mean) * proj.invStd;
          const prob = 1 / (1 + Math.exp(-LOGISTIC_SCALE * z));
          const s = proj.weight > 0 ? prob : 1 - prob;
          acc += Math.abs(proj.weight) * (s * 100);
        }
        scoreMap[r] = acc * invW;
      }

      candidates.sort((a, b) => {
        const diff = scoreMap[b] - scoreMap[a];
        if (diff !== 0) return diff;
        return cps[a] - cps[b];
      });

      outScores = new Float32Array(m);
      for (let k = 0; k < m; k++) {
        const r = candidates[k];
        orderRows[k] = r;
        outScores[k] = scoreMap[r];
      }
    }

    const rankByRow = new Int32Array(N).fill(-1);
    for (let k = 0; k < m; k++) rankByRow[orderRows[k]] = k;

    const elapsedMs = performance.now() - t0;
    lastResult = {
      unscoredMode,
      dinoOnlyMode,
      excludedUnscored,
      excludedNoDino,
      rows: orderRows,
      scores: outScores,
      rankByRow,
      activeAttrs,
      activeConcepts,
      conceptDiagnostics,
      totalWeight,
      elapsedMs,
    };

    const totalPages = Math.max(1, Math.ceil(m / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    if (state.page < 1) state.page = 1;
  }

  function buildNoticeText() {
    const msgs = [];
    if (lastResult.unscoredMode) {
      msgs.push('当前所有权重为 0（未评分），按码点顺序显示。');
    } else {
      if (lastResult.dinoOnlyMode) {
        if (lastResult.rows.length === 0) {
          msgs.push(`DINOv2 模式已启用例字特征，当前分区无 DINO 向量覆盖（已排除 ${lastResult.excludedNoDino.toLocaleString('en-US')} 字），无向量字符不按低分混排。`);
        } else {
          msgs.push(`DINOv2 例字特征仅在覆盖子集内排名，已排除 ${lastResult.excludedNoDino.toLocaleString('en-US')} 个无向量字符。`);
        }
      }
      if (lastResult.excludedUnscored > 0) {
        msgs.push(`已排除 ${lastResult.excludedUnscored} 个无图形未评分字符。`);
      }
    }
    return msgs.join(' ');
  }

  function renderResults(customNotice) {
    const m = lastResult.rows.length;
    const totalPages = Math.max(1, Math.ceil(m / PAGE_SIZE));
    const start = (state.page - 1) * PAGE_SIZE;
    const end = Math.min(m, start + PAGE_SIZE);

    if (lastResult.unscoredMode) {
      $('stats').textContent = `${m.toLocaleString('en-US')} 字 · 未评分`;
    } else {
      $('stats').textContent = `${m.toLocaleString('en-US')} 字已评分`;
    }
    const poolTotal = poolCounts.get(state.pool) || 0;
    const extraParts = [];
    if (lastResult.dinoOnlyMode) extraParts.push(`DINO 覆盖子集（分区共 ${poolTotal.toLocaleString('en-US')}）`);
    else if (state.pool !== 'all') extraParts.push(`${POOL_MAP.get(state.pool).label}`);
    extraParts.push(`${lastResult.elapsedMs.toFixed(1)} ms`);
    $('total').textContent = extraParts.join(' · ');

    const baseNotice = buildNoticeText();
    $('notice').textContent = customNotice ? (baseNotice ? customNotice + ' ' + baseNotice : customNotice) : baseNotice;

    $('range').textContent = m === 0 ? '无可显示字符' : `第 ${(start + 1).toLocaleString('en-US')}–${end.toLocaleString('en-US')} 项，共 ${m.toLocaleString('en-US')} 项`;
    $('page').value = String(state.page);
    $('page').max = String(totalPages);
    $('pages').textContent = `/ ${totalPages.toLocaleString('en-US')} 页`;
    $('prev').disabled = state.page <= 1;
    $('next').disabled = state.page >= totalPages;

    const frag = document.createDocumentFragment();
    for (let k = start; k < end; k++) {
      const r = lastResult.rows[k];
      const [cpStr, , layer] = rows[r];
      const btn = el('button', '', 'tile' + (r === state.selectedRow ? ' chosen' : ''));
      btn.type = 'button';
      btn.dataset.row = String(r);
      btn.dataset.cp = cpStr;
      btn.appendChild(makeGlyph(r, 34));
      btn.appendChild(el('code', cpStr.slice(2)));
      const scoreText = lastResult.unscoredMode ? '—' : lastResult.scores[k].toFixed(1);
      btn.appendChild(el('b', scoreText));
      btn.appendChild(el('small', `#${k + 1} · ${layer}`));
      btn.addEventListener('click', () => {
        state.selectedRow = r;
        renderResults();
        renderDetail();
      });
      frag.appendChild(btn);
    }
    $('results').replaceChildren(frag);
  }

  function renderDetail() {
    const r = state.selectedRow;
    if (r < 0 || r >= N) {
      $('detail').hidden = true;
      return;
    }
    $('detail').hidden = false;
    const [cpStr, ch, layer, code, alts] = rows[r];
    const focus = $('selected');
    focus.replaceChildren(makeGlyph(r, 48));
    const meta = el('div');
    meta.appendChild(el('h2', `${ch}  ${cpStr}`));
    const rankIdx = lastResult.rankByRow[r];
    let statusLine = `${LAYER_NAMES[layer] || layer} · v8 主码 ${code}`;
    if (alts && alts.length) statusLine += `（次路径 ${alts.join(' ')}）`;
    if (!valid[r]) {
      statusLine += ' · 无图形未评分';
    } else if (state.space === 'dino' && rowToDino[r] < 0) {
      statusLine += mismatchSet.has(cpStr) ? ' · 无 DINO 向量（光栅已变化被排除）' : ' · 无 DINO 向量（仅几何/拟像/附标有旧向量）';
    }
    if (rankIdx >= 0) {
      const scoreStr = lastResult.unscoredMode ? '未评分' : `${lastResult.scores[rankIdx].toFixed(2)} 分`;
      statusLine += ` · 当前 #${(rankIdx + 1).toLocaleString('en-US')}（${scoreStr}）`;
    } else {
      statusLine += ' · 不在当前排名列表';
    }
    meta.appendChild(el('div', statusLine, 'sub'));
    focus.appendChild(meta);

    if (lastResult.unscoredMode || !valid[r] || (lastResult.dinoOnlyMode && rowToDino[r] < 0)) {
      const reasons = [];
      if (!valid[r]) reasons.push('该字在原 32px 图集中无有效图形，不参与形态与向量评分。');
      else if (lastResult.dinoOnlyMode && rowToDino[r] < 0) reasons.push(mismatchSet.has(cpStr) ? '该字与旧 DINOv2 实验光栅不一致，已排除。' : '当前仅启用 DINOv2 覆盖子集，该字无旧向量，不按低分混排。');
      else reasons.push('当前所有权重为 0，未进行评分。');
      $('why').textContent = reasons.join(' ');
      return;
    }

    const parts = [];
    const totalW = lastResult.totalWeight;
    for (const item of lastResult.activeAttrs) {
      const mScore = attrMatchScore(item.idx, item.weight, r);
      const contrib = (Math.abs(item.weight) / totalW) * mScore;
      const rawByte = attr[r * 16 + item.idx];
      const dirLabel = item.weight > 0 ? item.axis.high : item.axis.low;
      parts.push(`${item.axis.name}(${dirLabel} ${formatWeight(item.weight)}): ${mScore.toFixed(1)}（贡献 ${contrib.toFixed(1)}，原值 ${rawByte}/255）`);
    }
    for (const proj of lastResult.activeConcepts) {
      const mScore = conceptMatchScore(proj, r);
      const contrib = (Math.abs(proj.weight) / totalW) * mScore;
      parts.push(`「${proj.concept.name}」(${formatWeight(proj.weight)}): ${mScore.toFixed(1)}（贡献 ${contrib.toFixed(1)}）`);
    }
    $('why').textContent = parts.join(' ｜ ');
  }

  function renderConceptDiagnosticsOnly() {
    document.querySelectorAll('#concepts .concept').forEach((card) => {
      const cid = card.dataset.id;
      const diag = lastResult.conceptDiagnostics.get(cid);
      const msgEl = card.querySelector('.diag');
      if (msgEl && diag) msgEl.textContent = diag.message;
      const outEl = card.querySelector('output');
      const concept = state.concepts.find((c) => c.id === cid);
      if (outEl && concept) {
        outEl.textContent = formatWeight(concept.weight);
        outEl.className = concept.weight === 0 ? 'off' : (concept.weight < 0 ? 'neg' : '');
      }
      card.classList.toggle('current', cid === state.activeConceptId);
    });
  }

  function renderConcepts() {
    const wrap = $('concepts');
    if (state.concepts.length === 0) {
      wrap.replaceChildren(el('p', '尚无自定义特征。点「＋ 新特征」或在右侧选中字点「加为正例 / 加为反例」。', 'sub'));
      return;
    }
    const frag = document.createDocumentFragment();
    for (const c of state.concepts) {
      const card = el('div', '', 'concept' + (c.id === state.activeConceptId ? ' current' : ''));
      card.dataset.id = c.id;

      const top = el('div', '', 'line');
      const nameInput = el('input');
      nameInput.type = 'text';
      nameInput.className = 'name';
      nameInput.value = c.name;
      nameInput.placeholder = '特征名称';
      nameInput.setAttribute('aria-label', '特征名称');
      nameInput.addEventListener('focus', () => {
        if (state.activeConceptId !== c.id) {
          state.activeConceptId = c.id;
          renderConceptDiagnosticsOnly();
        }
      });
      nameInput.addEventListener('input', () => {
        c.name = nameInput.value.slice(0, 60);
        renderDetail();
      });
      const delBtn = el('button', '删除', 'mini');
      delBtn.type = 'button';
      delBtn.addEventListener('click', () => {
        state.concepts = state.concepts.filter((x) => x.id !== c.id);
        if (state.activeConceptId === c.id) {
          state.activeConceptId = state.concepts.length ? state.concepts[0].id : null;
        }
        refreshAll();
        renderConcepts();
      });
      top.appendChild(nameInput);
      top.appendChild(delBtn);

      const posRow = el('div', '', 'line');
      posRow.appendChild(el('span', '+', 'sign'));
      const posInput = el('input');
      posInput.type = 'text';
      posInput.value = c.pos;
      posInput.placeholder = '正例字符或 U+ 编号';
      posInput.setAttribute('aria-label', `${c.name} 正例`);
      posInput.addEventListener('focus', () => {
        if (state.activeConceptId !== c.id) {
          state.activeConceptId = c.id;
          renderConceptDiagnosticsOnly();
        }
      });
      posInput.addEventListener('input', () => {
        c.pos = posInput.value;
        state.page = 1;
        refreshAll();
      });
      posRow.appendChild(posInput);

      const negRow = el('div', '', 'line');
      negRow.appendChild(el('span', '−', 'sign minus'));
      const negInput = el('input');
      negInput.type = 'text';
      negInput.value = c.neg;
      negInput.placeholder = '反例字符或 U+ 编号';
      negInput.setAttribute('aria-label', `${c.name} 反例`);
      negInput.addEventListener('focus', () => {
        if (state.activeConceptId !== c.id) {
          state.activeConceptId = c.id;
          renderConceptDiagnosticsOnly();
        }
      });
      negInput.addEventListener('input', () => {
        c.neg = negInput.value;
        state.page = 1;
        refreshAll();
      });
      negRow.appendChild(negInput);

      const wRow = el('div', '', 'line');
      wRow.appendChild(el('span', '权重', 'sub'));
      const slider = el('input');
      slider.type = 'range';
      slider.min = '-100';
      slider.max = '100';
      slider.step = '5';
      slider.value = String(c.weight);
      slider.setAttribute('aria-label', `${c.name} 权重`);
      const out = el('output', formatWeight(c.weight), c.weight === 0 ? 'off' : (c.weight < 0 ? 'neg' : ''));
      out.style.minWidth = '38px';
      out.style.cursor = 'pointer';
      out.title = '点击归零';
      out.addEventListener('click', () => {
        c.weight = 0;
        slider.value = '0';
        state.page = 1;
        refreshAll();
      });
      slider.addEventListener('input', () => {
        c.weight = Number(slider.value);
        state.activeConceptId = c.id;
        state.page = 1;
        refreshAll();
      });
      wRow.appendChild(slider);
      wRow.appendChild(out);

      const diag = lastResult.conceptDiagnostics.get(c.id);
      const diagEl = el('small', diag ? diag.message : '', 'diag');

      card.appendChild(top);
      card.appendChild(posRow);
      card.appendChild(negRow);
      card.appendChild(wRow);
      card.appendChild(diagEl);
      frag.appendChild(card);
    }
    wrap.replaceChildren(frag);
  }

  function buildAxes() {
    const mainFrag = document.createDocumentFragment();
    const extraFrag = document.createDocumentFragment();
    for (const ax of AXES) {
      const row = el('div', '', 'axis');
      row.dataset.axis = String(ax.idx);
      const leftLbl = el('label', ax.low);
      leftLbl.title = `${ax.name}：点击向「${ax.low}」调整`;
      const slider = el('input');
      slider.type = 'range';
      slider.min = '-100';
      slider.max = '100';
      slider.step = '5';
      slider.value = '0';
      slider.id = `axis-${ax.idx}`;
      slider.setAttribute('aria-label', `${ax.name}（${ax.low} ↔ ${ax.high}）`);
      const rightLbl = el('label', ax.high);
      rightLbl.title = ax.note ? `${ax.name}：${ax.note}` : `${ax.name}：点击向「${ax.high}」调整`;
      const out = el('output', '忽略', 'off');
      out.id = `out-${ax.idx}`;
      out.title = '点击归零';
      out.style.cursor = 'pointer';

      const sync = (val) => {
        const clamped = Math.max(-100, Math.min(100, Math.round(val)));
        state.weights[ax.idx] = clamped;
        slider.value = String(clamped);
        out.textContent = formatWeight(clamped);
        out.className = clamped === 0 ? 'off' : (clamped < 0 ? 'neg' : '');
        state.page = 1;
        refreshAll();
      };

      slider.addEventListener('input', () => sync(Number(slider.value)));
      leftLbl.addEventListener('click', () => sync(state.weights[ax.idx] === -80 ? 0 : -80));
      rightLbl.addEventListener('click', () => sync(state.weights[ax.idx] === 80 ? 0 : 80));
      out.addEventListener('click', () => sync(0));

      row.appendChild(leftLbl);
      row.appendChild(slider);
      row.appendChild(rightLbl);
      row.appendChild(out);
      (ax.group === 'main' ? mainFrag : extraFrag).appendChild(row);
    }
    $('bars').replaceChildren(mainFrag);
    $('extra').replaceChildren(extraFrag);
  }

  function syncAxisControls() {
    for (const ax of AXES) {
      const w = state.weights[ax.idx];
      const slider = $(`axis-${ax.idx}`);
      const out = $(`out-${ax.idx}`);
      if (slider) slider.value = String(w);
      if (out) {
        out.textContent = formatWeight(w);
        out.className = w === 0 ? 'off' : (w < 0 ? 'neg' : '');
      }
    }
  }

  function buildPoolButtons() {
    const frag = document.createDocumentFragment();
    for (const p of POOL_DEFS) {
      const btn = el('button', `${p.label} ${poolCounts.get(p.id).toLocaleString('en-US')}`, p.id === state.pool ? 'active' : '');
      btn.type = 'button';
      btn.dataset.pool = p.id;
      btn.addEventListener('click', () => {
        state.pool = p.id;
        state.page = 1;
        updatePoolActive();
        refreshAll();
      });
      frag.appendChild(btn);
    }
    $('pool').replaceChildren(frag);
  }

  function updatePoolActive() {
    document.querySelectorAll('#pool button').forEach((b) => {
      b.classList.toggle('active', b.dataset.pool === state.pool);
    });
  }

  const PRESETS = [
    {
      label: '宽扁横线',
      space: 'shape',
      pool: 'G',
      weights: { 0: 80, 11: 90, 10: -60 },
      concepts: [],
    },
    {
      label: '左右对称闭孔',
      space: 'shape',
      pool: 'all',
      weights: { 2: 90, 9: 80, 8: 50 },
      concepts: [],
    },
    {
      label: '右上偏重',
      space: 'shape',
      pool: 'G',
      weights: { 5: 80, 6: -80 },
      concepts: [],
    },
    {
      label: '正斜线 /',
      space: 'shape',
      pool: 'G',
      weights: { 12: 70, 13: 100 },
      concepts: [],
    },
    {
      label: '向右箭头（轮廓例字）',
      space: 'shape',
      pool: 'G',
      weights: {},
      concepts: [{ name: '向右箭头', pos: '→⇒➔➜▶', neg: '←⇐◀', weight: 80 }],
    },
    {
      label: '人物轮廓（DINO 例字）',
      space: 'dino',
      pool: 'T',
      weights: {},
      concepts: [{ name: '人物运动', pos: '🧑🏃🚶', neg: '🚗🏠★', weight: 80 }],
    },
  ];

  function buildPresets() {
    const nav = $('presets');
    for (const pr of PRESETS) {
      const btn = el('button', pr.label);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        state.space = pr.space;
        $('space').value = pr.space;
        state.pool = pr.pool;
        state.weights.fill(0);
        for (const [k, v] of Object.entries(pr.weights)) state.weights[Number(k)] = v;
        state.concepts = pr.concepts.map((c) => ({
          id: 'c' + state.nextConceptSeq++,
          name: c.name,
          pos: c.pos,
          neg: c.neg,
          weight: c.weight,
        }));
        state.activeConceptId = state.concepts.length ? state.concepts[0].id : null;
        state.page = 1;
        updateSourceText();
        updatePoolActive();
        syncAxisControls();
        refreshAll();
        renderConcepts();
        flash(`已应用预设「${pr.label}」`);
      });
      nav.appendChild(btn);
    }
  }

  function refreshAll(customNotice) {
    computeRanking();
    renderResults(customNotice);
    renderDetail();
    renderConceptDiagnosticsOnly();
  }

  function addConcept(name, pos, neg, weight) {
    const c = {
      id: 'c' + state.nextConceptSeq++,
      name: name || `自定义特征 ${state.concepts.length + 1}`,
      pos: pos || '',
      neg: neg || '',
      weight: weight === undefined ? 60 : weight,
    };
    state.concepts.push(c);
    state.activeConceptId = c.id;
    computeRanking();
    renderConcepts();
    renderResults();
    renderDetail();
    return c;
  }

  function appendCharToActiveConcept(side) {
    if (state.selectedRow < 0) return;
    const ch = rows[state.selectedRow][1];
    let target = state.concepts.find((c) => c.id === state.activeConceptId);
    if (!target) {
      target = addConcept('自定义特征 1', side === 'pos' ? ch : '', side === 'neg' ? ch : '', 60);
      flash(`已新建特征并加入${side === 'pos' ? '正例' : '反例'}：${rows[state.selectedRow][0]}`);
      return;
    }
    const cur = target[side] || '';
    const existing = parseExamples(cur);
    const cp = cps[state.selectedRow];
    const hasAlready = [...(cur.replace(/(?:U\+|u\+|0[xX])[0-9a-fA-F]{1,6}/g, (m) => {
      return String.fromCodePoint(parseInt(m.replace(/^(?:U\+|u\+|0[xX])/, ''), 16));
    }))].some((x) => x.codePointAt(0) === cp);
    if (hasAlready && existing.totalTokens > 0) {
      flash(`该字已在${side === 'pos' ? '正例' : '反例'}中`);
      return;
    }
    const sep = /(?:U\+|u\+|0[xX])[0-9a-fA-F]{1,6}$/.test(cur.trim()) ? ' ' : '';
    target[side] = cur + sep + ch;
    state.page = 1;
    computeRanking();
    renderConcepts();
    renderResults();
    renderDetail();
    flash(`已加入「${target.name}」${side === 'pos' ? '正例' : '反例'}：${rows[state.selectedRow][0]}`);
  }

  function parseSeekInput(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    const hexMatch = s.match(/^(?:U\+|u\+|0[xX])?([0-9a-fA-F]{4,6})$/);
    if (hexMatch) {
      const cp = parseInt(hexMatch[1], 16);
      if (cp >= 0 && cp <= 0x10ffff) return cp;
    }
    const chars = [...s];
    if (chars.length === 1) return chars[0].codePointAt(0);
    return null;
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function validateRecipe(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return '配方 JSON 必须是对象。';
    }
    if (obj.space !== 'shape' && obj.space !== 'dino') {
      return '字段 space 必须是 "shape" 或 "dino"。';
    }
    if (typeof obj.pool !== 'string' || !POOL_MAP.has(obj.pool)) {
      return '字段 pool 无效。';
    }
    if (!Array.isArray(obj.weights) || obj.weights.length !== 16) {
      return '字段 weights 必须是长度为 16 的数值数组。';
    }
    for (let i = 0; i < 16; i++) {
      const v = obj.weights[i];
      if (typeof v !== 'number' || !Number.isFinite(v) || v < -100 || v > 100) {
        return `weights[${i}] 必须是 -100 到 100 之间的有限数值。`;
      }
    }
    if (!Array.isArray(obj.concepts)) {
      return '字段 concepts 必须是数组。';
    }
    for (let i = 0; i < obj.concepts.length; i++) {
      const c = obj.concepts[i];
      if (!c || typeof c !== 'object' || Array.isArray(c)) {
        return `concepts[${i}] 必须是对象。`;
      }
      if (typeof c.name !== 'string' || typeof c.pos !== 'string' || typeof c.neg !== 'string') {
        return `concepts[${i}] 的 name、pos、neg 必须是字符串。`;
      }
      if (typeof c.weight !== 'number' || !Number.isFinite(c.weight) || c.weight < -100 || c.weight > 100) {
        return `concepts[${i}].weight 必须是 -100 到 100 之间的有限数值。`;
      }
    }
    return null;
  }

  function csvEscape(s) {
    const str = String(s);
    if (/[",\r\n]/.test(str)) return '"' + str.replace(/"/g, '""') + '"';
    return str;
  }

  // 事件绑定
  $('clear').addEventListener('click', () => {
    state.weights.fill(0);
    state.page = 1;
    syncAxisControls();
    refreshAll();
    flash('16 项形态权重已归零');
  });

  $('add').addEventListener('click', () => {
    addConcept(`自定义特征 ${state.concepts.length + 1}`, '', '', 60);
    flash('已新增自定义特征');
  });

  $('space').addEventListener('change', () => {
    state.space = $('space').value;
    state.page = 1;
    updateSourceText();
    refreshAll();
    renderConcepts();
  });

  $('plus').addEventListener('click', () => appendCharToActiveConcept('pos'));
  $('minus').addEventListener('click', () => appendCharToActiveConcept('neg'));
  $('copy').addEventListener('click', async () => {
    if (state.selectedRow < 0) return;
    const ch = rows[state.selectedRow][1];
    try {
      await navigator.clipboard.writeText(ch);
      flash(`已复制 ${rows[state.selectedRow][0]}`);
    } catch {
      flash(`字符：${ch}（${rows[state.selectedRow][0]}，当前环境不支持剪贴板写入）`);
    }
  });

  $('seek').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const q = $('jump').value;
    const cp = parseSeekInput(q);
    if (cp === null) {
      renderResults(`无法解析定位输入「${q}」：请输入单字或 U+XXXX 编号。`);
      return;
    }
    const r = cpToRow.get(cp);
    if (r === undefined) {
      renderResults(`全库未收录 ${formatCp(cp)}。`);
      return;
    }
    state.selectedRow = r;
    const rankIdx = lastResult.rankByRow[r];
    if (rankIdx >= 0) {
      state.page = Math.floor(rankIdx / PAGE_SIZE) + 1;
      renderResults();
      flash(`已定位 ${formatCp(cp)}：第 ${(rankIdx + 1).toLocaleString('en-US')} 名`);
    } else {
      let why = `该字属于 ${LAYER_NAMES[rows[r][2]] || rows[r][2]}，不在当前筛选分区。`;
      if (!valid[r]) why = `${formatCp(cp)} 无有效图形，未参与评分。`;
      else if (lastResult.dinoOnlyMode && rowToDino[r] < 0) why = `${formatCp(cp)} 无 DINOv2 向量，未混入当前子集排名。`;
      renderResults(why);
    }
    renderDetail();
  });

  $('prev').addEventListener('click', () => {
    if (state.page > 1) {
      state.page--;
      renderResults();
    }
  });
  $('next').addEventListener('click', () => {
    const totalPages = Math.max(1, Math.ceil(lastResult.rows.length / PAGE_SIZE));
    if (state.page < totalPages) {
      state.page++;
      renderResults();
    }
  });
  $('page').addEventListener('change', () => {
    const totalPages = Math.max(1, Math.ceil(lastResult.rows.length / PAGE_SIZE));
    const n = parseInt($('page').value, 10);
    if (Number.isFinite(n)) state.page = Math.max(1, Math.min(totalPages, n));
    renderResults();
  });

  $('save').addEventListener('click', () => {
    const recipe = {
      version: 1,
      space: state.space,
      pool: state.pool,
      weights: Array.from(state.weights),
      concepts: state.concepts.map((c) => ({
        name: c.name,
        pos: c.pos,
        neg: c.neg,
        weight: c.weight,
      })),
    };
    downloadFile('glyph-recipe.json', JSON.stringify(recipe, null, 2) + '\n', 'application/json;charset=utf-8');
    flash('已导出配方 JSON');
  });

  $('load').addEventListener('click', () => {
    $('file').value = '';
    $('file').click();
  });

  $('file').addEventListener('change', async () => {
    const file = $('file').files && $('file').files[0];
    if (!file) return;
    let parsed;
    try {
      const text = await file.text();
      parsed = JSON.parse(text);
    } catch (e) {
      $('notice').textContent = `配方载入失败：JSON 语法无效（${e.message}）。当前配方未改动。`;
      return;
    }
    const err = validateRecipe(parsed);
    if (err) {
      $('notice').textContent = `配方载入失败：${err} 当前配方未改动。`;
      return;
    }
    state.space = parsed.space;
    $('space').value = parsed.space;
    state.pool = parsed.pool;
    for (let i = 0; i < 16; i++) state.weights[i] = Math.round(parsed.weights[i]);
    state.concepts = parsed.concepts.map((c) => ({
      id: 'c' + state.nextConceptSeq++,
      name: c.name.slice(0, 60),
      pos: c.pos,
      neg: c.neg,
      weight: Math.round(c.weight),
    }));
    state.activeConceptId = state.concepts.length ? state.concepts[0].id : null;
    state.page = 1;
    updateSourceText();
    updatePoolActive();
    syncAxisControls();
    refreshAll();
    renderConcepts();
    flash(`已载入配方：${file.name}`);
  });

  $('export').addEventListener('click', () => {
    const lines = ['rank,cp,char,layer,v8_code,score,details'];
    const m = lastResult.rows.length;
    const totalW = lastResult.totalWeight;
    for (let k = 0; k < m; k++) {
      const r = lastResult.rows[k];
      const [cpStr, ch, layer, code] = rows[r];
      const scoreStr = lastResult.unscoredMode ? '' : lastResult.scores[k].toFixed(4);
      let detailStr = '';
      if (!lastResult.unscoredMode) {
        const parts = [];
        for (const item of lastResult.activeAttrs) {
          const ms = attrMatchScore(item.idx, item.weight, r);
          parts.push(`${item.axis.name}:${ms.toFixed(1)}(w=${item.weight})`);
        }
        for (const proj of lastResult.activeConcepts) {
          const ms = conceptMatchScore(proj, r);
          parts.push(`${proj.concept.name}:${ms.toFixed(1)}(w=${proj.weight})`);
        }
        detailStr = parts.join('; ');
      }
      lines.push([
        k + 1,
        cpStr,
        csvEscape(ch),
        layer,
        code,
        scoreStr,
        csvEscape(detailStr),
      ].join(','));
    }
    downloadFile('glyph-ranking.csv', '\uFEFF' + lines.join('\n') + '\n', 'text/csv;charset=utf-8');
    flash(`已导出全部 ${m.toLocaleString('en-US')} 项排名 CSV`);
  });

  // 暴露最小只读调试入口（供自动化验收与排查使用，不改变正常交互）
  window.__GLYPH_LAB = {
    getState: () => ({
      space: state.space,
      pool: state.pool,
      weights: Array.from(state.weights),
      concepts: state.concepts.map((c) => ({ ...c })),
      page: state.page,
      selectedRow: state.selectedRow,
    }),
    getResultMeta: () => ({
      unscoredMode: lastResult.unscoredMode,
      dinoOnlyMode: lastResult.dinoOnlyMode,
      count: lastResult.rows.length,
      excludedUnscored: lastResult.excludedUnscored,
      excludedNoDino: lastResult.excludedNoDino,
      elapsedMs: lastResult.elapsedMs,
      top20: Array.from(lastResult.rows.slice(0, 20)).map((r, i) => ({
        rank: i + 1,
        cp: rows[r][0],
        char: rows[r][1],
        layer: rows[r][2],
        score: lastResult.unscoredMode ? null : Number(lastResult.scores[i].toFixed(4)),
      })),
      rankOfCp: (cpStr) => {
        const cp = parseInt(cpStr.replace(/^U\+/i, ''), 16);
        const r = cpToRow.get(cp);
        if (r === undefined) return null;
        const idx = lastResult.rankByRow[r];
        return idx < 0 ? { rank: -1, score: null } : {
          rank: idx + 1,
          score: lastResult.unscoredMode ? null : Number(lastResult.scores[idx].toFixed(4)),
        };
      },
      unscoredList: report.unscored,
      mismatchList: report.mismatch,
    }),
  };

  // 初始化
  buildAxes();
  buildPoolButtons();
  buildPresets();
  updateSourceText();
  renderConcepts();
  refreshAll();
})();
