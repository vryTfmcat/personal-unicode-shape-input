(function (root) {
  'use strict';

  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  function createEngine(data, symbolMap) {
    if (!data || !symbolMap) {
      throw new Error('缺少 V7_DATA 或 V7_SYMBOL_MAP');
    }

    const compatStr = typeof data.compat === 'string' ? data.compat : '';
    const rows = data.rows.map((r, idx) => {
      const compat = idx < compatStr.length ? parseInt(compatStr[idx], 10) : 7;
      return {
        id: idx,
        cp: r[0],
        cpInt: parseInt(r[0].slice(2), 16),
        ch: r[1],
        layer: r[2],
        bcda: r[3],
        abcd: r[3][3] + r[3].slice(0, 3),
        d3: r[4] || [],
        sheet: r[5],
        slot: r[6],
        compat,
        tier: compat === 7 ? 1 : compat === 0 ? 3 : 2,
      };
    });

    const v8 = Boolean(data.zSemantics);
    const hasYwv = Boolean(data.ywvSemantics);
    const byLayer = { G: [], T: [], X: [], ...(v8 ? { Z: [] } : {}), ...(hasYwv ? { Y: [], W: [], V: [] } : {}) };
    const d3Prefixes = Object.fromEntries(Object.keys(byLayer).map((layer) => [layer, new Map()]));
    const byBcda = Object.create(null);
    const byAbcd = Object.create(null);
    const byChar = Object.create(null);
    const byCp = Object.create(null);

    for (const r of rows) {
      if (byLayer[r.layer]) byLayer[r.layer].push(r);
      (byBcda[r.bcda] ||= []).push(r);
      (byAbcd[r.abcd] ||= []).push(r);
      (byChar[r.ch] ||= []).push(r);
      byCp[r.cp.toUpperCase()] = r;
      if (v8) {
        const prefixes = d3Prefixes[r.layer];
        for (const path of r.d3) {
          for (let length = 1; length <= 3; length++) {
            const prefix = path.slice(0, length);
            if (!prefixes.has(prefix)) prefixes.set(prefix, new Set());
            prefixes.get(prefix).add(r);
          }
        }
      }
    }

    function codeFor(row, order) {
      return order === 'ABCD' ? row.abcd : row.bcda;
    }

    function passesCompat(row, compatFilter, platformBit) {
      if (!compatFilter || compatFilter === 'all') return true;
      if (compatFilter === 'universal') return row.tier === 1;
      if (compatFilter === 'local') return (row.compat & (platformBit || 1)) !== 0;
      return true;
    }

    function filterByPrefix(layer, order, seqStr, compatFilter, platformBit) {
      const pool = byLayer[layer] || [];
      const checkCompat = Boolean(compatFilter && compatFilter !== 'all');
      if (!seqStr && !checkCompat) return pool;
      const out = [];
      for (let i = 0; i < pool.length; i++) {
        const r = pool[i];
        if ((!seqStr || codeFor(r, order).startsWith(seqStr)) && (!checkCompat || passesCompat(r, compatFilter, platformBit))) {
          out.push(r);
        }
      }
      return out;
    }

    function getBucketInfo(bcda) {
      const b = data.buckets[bcda];
      if (!b) return null;
      return { repChar: b[0], count: b[1], sheet: b[2], slot: b[3] };
    }

    function pickBestSpriteForGroup(list) {
      for (let i = 0; i < list.length; i++) {
        if (list[i].sheet >= 0 && list[i].slot >= 0) {
          return [list[i].sheet, list[i].slot];
        }
      }
      return [-1, -1];
    }

    function describeStage(layer, order, stepIdx, lang) {
      const enTitle = root.UNISHAPE_I18N?.translateStage(lang, layer, order, stepIdx, v8);
      if (enTitle) return enTitle;
      if (layer === 'Z') {
        if (!v8) return 'Z 层 · 远期汉字与谚文保留位';
        const slot = order[stepIdx];
        return 'Z 汉字 · ' + (slot === 'A' ? 'A 固定 Z' : slot + ' 字根');
      }
      if (layer === 'Y') {
        const names = order === 'ABCD'
          ? ['第 1 位 A · 固定谚文层 Y', '第 2 位 B · 初声或独立字母类', '第 3 位 C · 中声或形态', '第 4 位 D · 终声或形态']
          : ['第 1 位 B · 初声或独立字母类', '第 2 位 C · 中声或形态', '第 3 位 D · 终声或形态', '第 4 位 A · 固定谚文层 Y'];
        return names[stepIdx] || names[3];
      }
      if (layer === 'W') {
        const names = order === 'ABCD'
          ? ['第 1 位 A · 固定西夏层 W', '第 2 位 B · 西夏主部首锚点', '第 3 位 C · 次构件与结构', '第 4 位 D · 余笔与末区']
          : ['第 1 位 B · 西夏主部首锚点', '第 2 位 C · 次构件与结构', '第 3 位 D · 余笔与末区', '第 4 位 A · 固定西夏层 W'];
        return names[stepIdx] || names[3];
      }
      if (layer === 'V') {
        const names = order === 'ABCD'
          ? ['第 1 位 A · 固定契余层 V', '第 2 位 B · 契丹簇或余项大类', '第 3 位 C · 形态分位', '第 4 位 D · 末区形态分位']
          : ['第 1 位 B · 契丹簇或余项大类', '第 2 位 C · 形态分位', '第 3 位 D · 末区形态分位', '第 4 位 A · 固定契余层 V'];
        return names[stepIdx] || names[3];
      }
      if (v8 && order === 'ABCD' && (layer === 'T' || layer === 'X')) {
        const names = ['A 固定层键', 'B 类别', 'C 视觉粗簇', 'D 视觉细桶'];
        return layer + ' · ' + names[stepIdx];
      }
      if (layer === 'T') {
        const names = ['第 1 位 B · 拟像大类（24 行）', '第 2 位 C · 视觉粗簇', '第 3 位 D · 视觉细桶', '第 4 位 A · 固定拟像桶 T'];
        return names[stepIdx] || names[3];
      }
      if (layer === 'X') {
        const names = ['第 1 位 B · 附标位置（上/下/中/宽）', '第 2 位 C · 视觉粗簇', '第 3 位 D · 视觉细桶', '第 4 位 A · 固定附标桶 X'];
        return names[stepIdx] || names[3];
      }
      if (order === 'ABCD') {
        const names = ['第 1 位 A · 视觉/功能细分桶', '第 2 位 B · 几何主族', '第 3 位 C · 结构细格', '第 4 位 D · 属性与方向'];
        return names[stepIdx] || names[3];
      }
      const names = ['第 1 位 B · 几何主族', '第 2 位 C · 结构细格', '第 3 位 D · 属性与方向', '第 4 位 A · 纯视觉同形桶'];
      return names[stepIdx] || names[3];
    }

    function getStepMeta(layer, order, seqArr, key, lang = 'zh') {
      const meta = getStepMetaZh(layer, order, seqArr, key);
      return lang === 'en' && root.UNISHAPE_I18N
        ? root.UNISHAPE_I18N.translateStepMeta(lang, layer, order, seqArr, key, meta)
        : meta;
    }

    function getStepMetaZh(layer, order, seqArr, key) {
      const idx = seqArr.length;
      if (layer === 'Z') {
        if (!v8) return { sym: '汉', short: '远期汉字', full: 'Z 层远期汉字/谚文保留位', sprite: null };
        const slot = order[idx];
        const meta = data.zSemantics[slot]?.[key];
        const full = meta ? slot + ' · ' + meta.meaning : 'A 固定 Z（汉字）';
        return { sym: meta?.representative ?? (key === 'Z' ? '汉' : key),
          short: meta?.meaning ?? '汉字层', full, sprite: null };
      }

      if (v8 && order === 'ABCD' && (layer === 'T' || layer === 'X' || layer === 'Y' || layer === 'W' || layer === 'V')) {
        if (idx === 0) return getStepMeta(layer, 'BCDA', [null, null, null], key);
        return getStepMeta(layer, 'BCDA', seqArr.slice(1), key);
      }

      if (layer === 'Y') {
        if (idx === 3) return { sym: '한', short: 'Y 谚文', full: '第 4 位固定 Y（谚文与古字母）', sprite: null };
        const ySem = data.ywvSemantics?.Y;
        if (idx === 0) {
          const m = ySem?.B?.[key];
          return m ? { sym: m[0], short: m[1], full: m[2], sprite: null } : { sym: key, short: key, full: key, sprite: null };
        }
        const bKey = seqArr[0];
        if (!bKey || bKey <= 'S') {
          const m = idx === 1 ? ySem?.C?.[key] : ySem?.D?.[key];
          return m ? { sym: m[0], short: m[1], full: m[2], sprite: null } : { sym: key, short: key, full: key, sprite: null };
        }
        return { sym: key, short: idx === 1 ? 'C 形态' : 'D 形态', full: idx === 1 ? '古字母形态 C 格' : '古字母形态 D 格', sprite: null };
      }

      if (layer === 'W') {
        if (idx === 3) return { sym: '𘠀', short: 'W 西夏', full: '第 4 位固定 W（西夏文与构件）', sprite: null };
        if (idx === 0) {
          const m = data.ywvSemantics?.W?.B?.[key];
          return m ? { sym: m[0], short: m[1], full: m[2], sprite: null } : { sym: key, short: key, full: key, sprite: null };
        }
        return { sym: key, short: idx === 1 ? 'C 构件' : 'D 末区', full: idx === 1 ? '次构件与结构簇' : '余笔与末区形态', sprite: null };
      }

      if (layer === 'V') {
        if (idx === 3) return { sym: '契', short: 'V 契余', full: '第 4 位固定 V（契丹小字与余项）', sprite: null };
        if (idx === 0) {
          const m = data.ywvSemantics?.V?.B?.[key];
          return m ? { sym: m[0], short: m[1], full: m[2], sprite: null } : { sym: key, short: key, full: key, sprite: null };
        }
        return { sym: key, short: idx === 1 ? 'C 形态' : 'D 形态', full: idx === 1 ? '局部形态分位 C' : '末区形态分位 D', sprite: null };
      }

      if (layer === 'T') {
        if (idx === 0) {
          const m = symbolMap.T[key];
          return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: key, full: key, sprite: null };
        }
        if (idx === 3) {
          return { sym: '☀', short: 'T 拟像', full: '第 4 位固定 T（拟像与图标）', sprite: null };
        }
        return { sym: key, short: idx === 1 ? 'C 视觉簇' : 'D 细桶', full: idx === 1 ? '拟像视觉粗簇' : '拟像视觉细桶', sprite: null };
      }

      if (layer === 'X') {
        if (idx === 0) {
          const m = symbolMap.X[key];
          return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: key, full: key, sprite: null };
        }
        if (idx === 3) {
          return { sym: '◌́', short: 'X 附标', full: '第 4 位固定 X（附标与组合记号）', sprite: null };
        }
        return { sym: key, short: idx === 1 ? 'C 视觉簇' : 'D 细桶', full: idx === 1 ? '附标视觉粗簇' : '附标视觉细桶', sprite: null };
      }

      // 几何层 G
      if (order === 'BCDA') {
        if (idx === 0) {
          const m = symbolMap.B[key];
          return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: key, full: key, sprite: null };
        }
        if (idx === 1) {
          const bc = seqArr[0] + key;
          const m = symbolMap.C[bc];
          return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: bc, full: bc, sprite: null };
        }
        if (idx === 2) {
          const m = symbolMap.D[key];
          return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: key, full: key, sprite: null };
        }
        const m = symbolMap.AOrder[key];
        return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: 'A1桶', full: 'A1 视觉桶 ' + key, sprite: null };
      } else {
        // ABCD
        if (idx === 0) {
          const m = symbolMap.AOrder[key];
          return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: 'A1桶', full: 'A1 视觉桶 ' + key, sprite: null };
        }
        if (idx === 1) {
          const m = symbolMap.B[key];
          return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: key, full: key, sprite: null };
        }
        if (idx === 2) {
          const bc = seqArr[1] + key;
          const m = symbolMap.C[bc];
          return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: bc, full: bc, sprite: null };
        }
        const m = symbolMap.D[key];
        return m ? { sym: m.sym, short: m.short, full: m.full, sprite: null } : { sym: key, short: key, full: key, sprite: null };
      }
    }

    function getStageKeys(state) {
      const { order, layer, seq, compatFilter = 'all', platformBit = 1, lang = 'zh' } = state;
      const isEn = lang === 'en';
      const stepIdx = Math.min(seq.length, 3);
      const stageTitle = describeStage(layer, order, stepIdx, lang);

      if (layer === 'Z' && !v8) {
        return {
          stageIndex: 0,
          stageTitle,
          totalMatches: 0,
          keys: Object.fromEntries(ALPHABET.map((k) => [
            k,
            {
              key: k,
              enabled: false,
              count: 0,
              sym: k === 'Z' ? '汉' : '·',
              short: isEn ? (k === 'Z' ? 'Han Lyr' : 'Resvd') : (k === 'Z' ? '远期汉字' : '保留'),
              full: isEn
                ? (k === 'Z' ? 'Reserved CJK Han Z bucket (not included in this version)' : 'Reserved')
                : (k === 'Z' ? '远期汉字/谚文 Z 桶（本版暂未并入）' : '保留位'),
              sprite: null,
              repChar: null,
              nextSeq: null,
            },
          ])),
        };
      }

      const seqStr = seq.join('');
      const currentPool = filterByPrefix(layer, order, seqStr, compatFilter, platformBit);
      const isComplete = seq.length >= 4;

      // 按下一位字母分桶统计
      const groups = Object.create(null);
      if (!isComplete) {
        for (let i = 0; i < currentPool.length; i++) {
          const r = currentPool[i];
          const chKey = codeFor(r, order)[seq.length];
          (groups[chKey] ||= []).push(r);
        }
      }

      const resultKeys = Object.create(null);
      for (const k of ALPHABET) {
        if (isComplete) {
          const activeThis = seq[3] === k;
          const bcda = order === 'ABCD' ? (seqStr.slice(1) + seqStr[0]) : seqStr;
          const bi = activeThis ? getBucketInfo(bcda) : null;
          const repRow = activeThis ? (currentPool.find((x) => x.ch === bi?.repChar) || currentPool[0] || null) : null;
          const sp = repRow && repRow.sheet >= 0 ? [repRow.sheet, repRow.slot] : (bi && bi.sheet >= 0 ? [bi.sheet, bi.slot] : null);
          resultKeys[k] = {
            key: k,
            enabled: false,
            active: activeThis,
            count: activeThis ? currentPool.length : 0,
            sym: repRow ? repRow.ch : (bi ? bi.repChar : '·'),
            short: isEn ? (repRow ? 'Rep' : '4-Key') : (repRow ? '代表' : '已满4位'),
            full: isEn
              ? (repRow ? `Selected 4-key code ${seqStr} (${currentPool.length} chars)` : '4-key code entered; pick a char or backspace')
              : (repRow ? `当前已选中四码 ${seqStr}（${currentPool.length} 字）` : '已输入 4 位编码，请选字或退格'),
            sprite: sp,
            repChar: repRow ? repRow.ch : (bi ? bi.repChar : null),
            nextSeq: null,
          };
          continue;
        }

        const list = groups[k] || [];
        const prefix = seqStr + k;
        const secondary = d3Prefixes[layer]?.get(prefix);
        let secondaryCount = 0;
        let firstSec = null;
        if (secondary) {
          for (const row of secondary) {
            if (!passesCompat(row, compatFilter, platformBit)) continue;
            if (!codeFor(row, order).startsWith(prefix)) {
              if (!firstSec) firstSec = row;
              secondaryCount++;
            }
          }
        }
        const count = list.length + secondaryCount;
        const meta = getStepMeta(layer, order, seq, k, lang);
        let sym = meta.sym;
        let short = meta.short;
        let full = meta.full;
        let sprite = null;
        let repChar = null;

        if (!list.length && secondaryCount && firstSec) {
          sym = firstSec.ch;
          short = isEn ? 'D3 Alt' : 'D3 次路径';
          full = isEn ? prefix + ' · D3 alt path' : prefix + ' · D3 次路径';
          if (firstSec.sheet >= 0) sprite = [firstSec.sheet, firstSec.slot];
        }
        if (list.length > 0) {
          const nextSeqStr = prefix;
          if (seq.length === 3) {
            // 第 4 位直达具体四码桶：优先使用桶中心代表字形与雪碧图
            const bcda = order === 'ABCD' ? (nextSeqStr.slice(1) + nextSeqStr[0]) : nextSeqStr;
            const bi = getBucketInfo(bcda);
            if (bi) {
              const repRow = list.find((x) => x.ch === bi.repChar) || list[0];
              repChar = repRow.ch;
              if (repRow.sheet >= 0) sprite = [repRow.sheet, repRow.slot];
              else if (bi.sheet >= 0 && compatFilter === 'all') sprite = [bi.sheet, bi.slot];
              else {
                const sp = pickBestSpriteForGroup(list);
                if (sp[0] >= 0) sprite = sp;
              }
              if (layer !== 'G' || order === 'BCDA') {
                sym = repChar;
                short = layer === 'G' ? (isEn ? 'Rep' : '代表') : meta.short;
                full = isEn
                  ? `${nextSeqStr} (rep "${repChar}", ${list.length} chars)`
                  : `${nextSeqStr}（代表字形「${repChar}」，共 ${list.length} 字）`;
              } else {
                // ABCD 顺序第 4 位为 D 属性，保留清晰属性符号与语义，同时在详情提示代表字形
                full = isEn
                  ? `${meta.full} → ${nextSeqStr} (rep "${repChar}", ${list.length} chars)`
                  : `${meta.full} → ${nextSeqStr}（代表「${repChar}」，${list.length} 字）`;
              }
            }
          } else if ((layer === 'T' || layer === 'X' || layer === 'W' || layer === 'V' || (layer === 'Y' && seq[order === 'ABCD' ? 1 : 0] > 'S')) && (order === 'BCDA' ? (seq.length === 1 || seq.length === 2) : seq.length === 2)) {
            // T/X/W/V 层或古谚文第 2/3 位为视觉聚类子簇，展示该簇代表字形
            const firstBcda = list[0].bcda;
            const bi = getBucketInfo(firstBcda);
            const repRow = list.find((x) => x.ch === bi?.repChar) || list[0];
            const sp = repRow.sheet >= 0 ? [repRow.sheet, repRow.slot] : pickBestSpriteForGroup(list);
            const rep = repRow.ch;
            repChar = rep;
            sym = rep;
            if (sp[0] >= 0) sprite = sp;
            const isSecondStep = order === 'BCDA' ? seq.length === 1 : seq.length === 2;
            short = rep === ' '
              ? (isEn ? 'Blank' : '无图')
              : (layer === 'W'
                ? (isSecondStep ? (isEn ? 'Part' : '次构件') : (isEn ? 'End' : '末区'))
                : (isEn ? 'Grp' : '子簇'));
            full = isEn
              ? `Layer ${layer} group (rep "${rep}", ${count} chars)`
              : `${layer} 层子簇（代表「${rep}」，含 ${count} 字）`;
          } else if ((layer === 'W' || (layer === 'V' && k <= 'P')) && (order === 'BCDA' ? seq.length === 0 : seq.length === 1)) {
            const mr = byChar[meta.sym]?.[0];
            if (mr && mr.sheet >= 0) {
              sprite = [mr.sheet, mr.slot];
            } else {
              const sp = pickBestSpriteForGroup(list);
              if (sp[0] >= 0) sprite = sp;
            }
          } else if (layer === 'W' && k === 'W' && order === 'ABCD' && seq.length === 0) {
            const mr = byChar[meta.sym]?.[0];
            if (mr && mr.sheet >= 0) sprite = [mr.sheet, mr.slot];
          }
        }

        resultKeys[k] = {
          key: k,
          enabled: count > 0,
          active: false,
          count,
          sym,
          short,
          full,
          sprite,
          repChar,
          nextSeq: count > 0 ? seqStr + k : null,
        };
      }

      return {
        stageIndex: stepIdx,
        stageTitle,
        totalMatches: currentPool.length + (seqStr ? [...(d3Prefixes[layer]?.get(seqStr) || [])]
          .filter((row) => passesCompat(row, compatFilter, platformBit) && !codeFor(row, order).startsWith(seqStr)).length : 0),
        keys: resultKeys,
      };
    }

    function getCandidates(state) {
      const { order, layer, seq, groupMode, compatFilter = 'all', platformBit = 1 } = state;
      if ((layer === 'Z' && !v8) || seq.length === 0) {
        return { total: 0, mode: 'empty', items: [], exactBucket: null };
      }
      const seqStr = seq.join('');
      let matched = filterByPrefix(layer, order, seqStr, compatFilter, platformBit);
      const rawSecondaryRows = seq.length === 3 ? d3Prefixes[layer]?.get(seqStr) : null;
      const secondaryRows = rawSecondaryRows
        ? new Set([...rawSecondaryRows].filter((row) => passesCompat(row, compatFilter, platformBit)))
        : null;
      const secondary = Array.from(secondaryRows || [], (row) => ({
        type: 'char',
        row,
        displayCode: seqStr,
        compat: row.compat,
        tier: row.tier,
      }));
      secondary.sort((a, b) => a.row.cpInt - b.row.cpInt);
      if (!matched.length && !secondary.length) {
        return { total: 0, mode: 'empty', items: [], exactBucket: null };
      }

      // 如果已满 4 位，直接平铺桶内字符
      if (seq.length >= 4) {
        const bcda = order === 'ABCD' ? (seqStr.slice(1) + seqStr[0]) : seqStr;
        const bi = getBucketInfo(bcda);
        return {
          total: matched.length,
          mode: 'exact',
          exactBucket: {
            bcda,
            abcd: bcda[3] + bcda.slice(0, 3),
            repChar: bi ? bi.repChar : matched[0].ch,
            count: matched.length,
          },
          items: matched.map((r) => ({
            type: 'char',
            row: r,
            displayCode: codeFor(r, order),
            compat: r.compat,
            tier: r.tier,
          })),
        };
      }

      // 半码 1..3 位：支持 G8 按四码桶聚合代表字 或 平铺全部
      if (groupMode === 'grouped' && matched.length) {
        const bucketMap = Object.create(null);
        for (let i = 0; i < matched.length; i++) {
          const r = matched[i];
          const disp = codeFor(r, order);
          (bucketMap[disp] ||= []).push(r);
        }
        const groups = Object.entries(bucketMap).map(([dispCode, list]) => {
          const bcda = list[0].bcda;
          const bi = getBucketInfo(bcda);
          const repCandidate = bi ? bi.repChar : list[0].ch;
          const repRow = list.find((x) => x.ch === repCandidate) || list[0];
          const repChar = repRow.ch;
          return {
            type: 'bucket',
            displayCode: dispCode,
            remainingCode: dispCode.slice(seq.length),
            bcda,
            abcd: list[0].abcd,
            repChar,
            row: repRow,
            sheet: repRow.sheet >= 0 ? repRow.sheet : (bi && bi.sheet >= 0 ? bi.sheet : -1),
            slot: repRow.sheet >= 0 ? repRow.slot : (bi && bi.sheet >= 0 ? bi.slot : -1),
            compat: repRow.compat,
            tier: repRow.tier,
            count: list.length,
          };
        });
        groups.sort((a, b) => b.count - a.count || a.displayCode.localeCompare(b.displayCode));
        return {
          total: matched.length + secondary.filter(({ row }) => !codeFor(row, order).startsWith(seqStr)).length,
          bucketCount: groups.length,
          mode: 'grouped',
          exactBucket: null,
          items: [...secondary, ...groups],
        };
      }

      if (secondaryRows) matched = matched.filter((row) => !secondaryRows.has(row));
      return {
        total: matched.length + secondary.length,
        mode: 'flat',
        exactBucket: null,
        items: [...secondary, ...matched.map((r) => ({
          type: 'char',
          row: r,
          displayCode: codeFor(r, order),
          compat: r.compat,
          tier: r.tier,
        }))],
      };
    }

    function explainCode(row, lang = 'zh') {
      const zhParts = explainCodeZh(row);
      if (lang === 'en' && root.UNISHAPE_I18N) {
        return root.UNISHAPE_I18N.translateExplainParts(lang, row, zhParts, getBucketInfo(row.bcda));
      }
      return zhParts;
    }

    function explainCodeZh(row) {
      const parts = [];
      const b = row.bcda[0], c = row.bcda[1], d = row.bcda[2], a = row.bcda[3];
      if (row.layer === 'G') {
        const bMeta = symbolMap.B[b];
        const cMeta = symbolMap.C[b + c];
        const dMeta = symbolMap.D[d];
        parts.push({ key: b, sym: bMeta?.sym || b, label: 'B 主族', desc: bMeta?.full || b });
        parts.push({ key: c, sym: cMeta?.sym || c, label: 'C 细格', desc: cMeta?.full || b + c });
        parts.push({ key: d, sym: dMeta?.sym || d, label: 'D 属性', desc: dMeta?.full || d });
        const bi = getBucketInfo(row.bcda);
        parts.push({ key: a, sym: bi?.repChar || a, label: 'A1 视觉桶', desc: `纯视觉聚簇（代表「${bi?.repChar || ''}」，${bi?.count || 0} 字）` });
      } else if (row.layer === 'Z') {
        for (const [index, key] of [...row.bcda].entries()) {
          const slot = 'BCDA'[index];
          const meta = data.zSemantics?.[slot]?.[key];
          parts.push({ key, sym: meta?.representative ?? '汉',
            label: slot + (meta ? ' 字根' : ' 汉字层'), desc: meta?.meaning ?? '固定 Z' });
        }
      } else if (row.layer === 'Y') {
        const ySem = data.ywvSemantics?.Y;
        const bMeta = ySem?.B?.[b];
        parts.push({ key: b, sym: bMeta?.[0] || b, label: 'Y1 初声/类', desc: bMeta?.[2] || b });
        if (b <= 'S') {
          const cMeta = ySem?.C?.[c], dMeta = ySem?.D?.[d];
          parts.push({ key: c, sym: cMeta?.[0] || c, label: 'C 中声', desc: cMeta?.[2] || c });
          parts.push({ key: d, sym: dMeta?.[0] || d, label: 'D 终声', desc: dMeta?.[2] || d });
        } else {
          parts.push({ key: c, sym: c, label: 'C 形态', desc: '古字母形态特征 C' });
          parts.push({ key: d, sym: d, label: 'D 形态', desc: '古字母形态特征 D' });
        }
        parts.push({ key: 'Y', sym: '한', label: 'A 谚文层', desc: '固定 Y（谚文与古字母）' });
      } else if (row.layer === 'W') {
        const wMeta = data.ywvSemantics?.W?.B?.[b];
        parts.push({ key: b, sym: wMeta?.[0] || b, label: 'W1 部首', desc: wMeta?.[2] || b });
        parts.push({ key: c, sym: c, label: 'C 构件', desc: '西夏次构件与结构簇' });
        parts.push({ key: d, sym: d, label: 'D 末区', desc: '官方余笔与末区形态' });
        parts.push({ key: 'W', sym: '𘠀', label: 'A 西夏层', desc: '固定 W（西夏文与构件）' });
      } else if (row.layer === 'V') {
        const vMeta = data.ywvSemantics?.V?.B?.[b];
        parts.push({ key: b, sym: vMeta?.[0] || b, label: 'V1 簇/类', desc: vMeta?.[2] || b });
        parts.push({ key: c, sym: c, label: 'C 形态', desc: '局部形态分位 C' });
        parts.push({ key: d, sym: d, label: 'D 形态', desc: '末区形态分位 D' });
        parts.push({ key: 'V', sym: '契', label: 'A 契余层', desc: '固定 V（契丹小字与余项）' });
      } else if (row.layer === 'T') {
        const tMeta = symbolMap.T[b];
        parts.push({ key: b, sym: tMeta?.sym || b, label: 'T1 大类', desc: tMeta?.full || b });
        parts.push({ key: c, sym: c, label: 'C 视觉簇', desc: '拟像特征聚簇' });
        parts.push({ key: d, sym: d, label: 'D 细桶', desc: '拟像视觉子桶' });
        parts.push({ key: 'T', sym: '☀', label: 'A 拟像层', desc: '固定 T（拟像与图标层）' });
      } else {
        const xMeta = symbolMap.X[b];
        parts.push({ key: b, sym: xMeta?.sym || b, label: 'X 位置', desc: xMeta?.full || b });
        parts.push({ key: c, sym: c, label: 'C 视觉簇', desc: '附标视觉粗簇' });
        parts.push({ key: d, sym: d, label: 'D 细桶', desc: '附标视觉细桶' });
        parts.push({ key: 'X', sym: '◌́', label: 'A 附标层', desc: '固定 X（附标与组合记号）' });
      }
      return parts;
    }

    function reverseSearch(query) {
      const q = (query || '').trim();
      if (!q) return [];
      const uq = q.toUpperCase();
      const hexNoPrefix = uq.startsWith('U+') ? uq.slice(2) : uq;
      const hits = [];
      const seen = new Set();

      const addHit = (r) => {
        if (!seen.has(r.id)) {
          seen.add(r.id);
          hits.push(r);
        }
      };

      // 1. 精确字符匹配（如果输入多字符，按字符拆开查）
      for (const ch of Array.from(q)) {
        if (byChar[ch]) {
          for (const r of byChar[ch]) {
            addHit(r);
            if (hits.length >= 60) return hits;
          }
        }
      }

      // 2. 码点或编码前缀匹配
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const cpHex = r.cp.slice(2).toUpperCase();
        if (
          r.cp.toUpperCase() === uq ||
          cpHex === hexNoPrefix ||
          (/^[A-Z]{1,4}$/.test(uq) && (r.bcda.startsWith(uq) || r.abcd.startsWith(uq) || (v8 && r.d3.includes(uq))))
        ) {
          addHit(r);
          if (hits.length >= 60) return hits;
        }
      }

      // 3. 中英文键义关键词匹配（匹配 bNames / cells / dKeys / tLines / xLines 及 EN_B / EN_C / EN_T）
      if (hits.length === 0 && q.length >= 1) {
        const matchedBc = new Set();
        for (const [k, m] of Object.entries(symbolMap.C)) {
          if (m.short.includes(q) || m.full.includes(q)) matchedBc.add(k);
        }
        const matchedB = new Set();
        for (const [k, m] of Object.entries(symbolMap.B)) {
          if (m.short.includes(q) || m.full.includes(q)) matchedB.add(k);
        }
        const matchedT = new Set();
        for (const [k, m] of Object.entries(symbolMap.T)) {
          if (m.short.includes(q) || m.full.includes(q)) matchedT.add(k);
        }
        if (root.UNISHAPE_I18N && /^[a-z0-9 -]{3,}$/i.test(q)) {
          const enMatches = root.UNISHAPE_I18N.matchEnglishRuleKeys(q);
          for (const k of enMatches.matchedB) matchedB.add(k);
          for (const k of enMatches.matchedBc) matchedBc.add(k);
          for (const k of enMatches.matchedT) matchedT.add(k);
        }
        if (matchedBc.size || matchedB.size || matchedT.size) {
          for (let i = 0; i < rows.length; i++) {
            const r = rows[i];
            if (
              (r.layer === 'G' && (matchedBc.has(r.bcda.slice(0, 2)) || matchedB.has(r.bcda[0]))) ||
              (r.layer === 'T' && matchedT.has(r.bcda[0]))
            ) {
              addHit(r);
              if (hits.length >= 60) return hits;
            }
          }
        }
      }
      return hits;
    }

    return {
      totalRows: rows.length,
      counts: {
        G: byLayer.G.length,
        T: byLayer.T.length,
        X: byLayer.X.length,
        ...(v8 ? { Z: byLayer.Z.length } : {}),
        ...(hasYwv ? { Y: byLayer.Y.length, W: byLayer.W.length, V: byLayer.V.length } : {}),
      },
      getStageKeys,
      getCandidates,
      explainCode,
      reverseSearch,
      getBucketInfo,
      getStepMeta,
      passesCompat,
      getRowByChar: (ch) => byChar[ch]?.[0] || null,
    };
  }

  root.V7Engine = { createEngine, ALPHABET };
})(typeof window !== 'undefined' ? window : globalThis);
