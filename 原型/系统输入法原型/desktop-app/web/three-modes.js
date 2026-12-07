(function (root) {
  'use strict';

  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  function invisibleTag(cpInt) {
    if (cpInt === 0x0020) return 'SP 空格';
    if (cpInt === 0x00A0) return 'NBSP 不换行空格';
    if (cpInt === 0x200B) return 'ZWSP 零宽空格';
    if (cpInt === 0x200C) return 'ZWNJ 零宽不连字符';
    if (cpInt === 0x200D) return 'ZWJ 零宽连字符';
    if (cpInt === 0x200E) return 'LRM 左至右标记';
    if (cpInt === 0x200F) return 'RLM 右至左标记';
    if (cpInt >= 0x202A && cpInt <= 0x202E) return 'BIDI 方向控制符';
    if (cpInt >= 0x2066 && cpInt <= 0x2069) return 'BIDI 隔离控制符';
    if (cpInt >= 0xFE00 && cpInt <= 0xFE0F) return 'VS 变体选择符';
    if (cpInt >= 0xE0100 && cpInt <= 0xE01EF) return 'VS 补充变体选择符';
    if (cpInt < 0x20 || (cpInt >= 0x7F && cpInt <= 0x9F)) return 'CTRL 控制符';
    return '';
  }

  function createThreeModesEngine(v7Engine, threeData, v7Data) {
    const blockNames = threeData?.blockNames || [];
    const prefixes = threeData?.prefixes || {};
    const metaMap = threeData?.meta || {};

    // Index block entries
    const blockEntries = (threeData?.blockEntries || []).map(([cpInt, code, pfx]) => ({
      cpInt,
      text: String.fromCodePoint(cpInt),
      code: code.toUpperCase(),
      pfx: pfx.toUpperCase(),
    }));
    const blockCodesByText = new Map();
    for (const e of blockEntries) {
      let arr = blockCodesByText.get(e.text);
      if (!arr) {
        arr = [];
        blockCodesByText.set(e.text, arr);
      }
      arr.push(e.code);
    }

    // Index v7-A1 / v8 rows by text for enrichment & cross-lookup
    const shapeRowByText = new Map();
    if (v7Data?.rows) {
      const compatStr = typeof v7Data.compat === 'string' ? v7Data.compat : '';
      for (let i = 0; i < v7Data.rows.length; i++) {
        const r = v7Data.rows[i];
        const ch = r[1];
        if (!shapeRowByText.has(ch)) {
          const compat = i < compatStr.length ? parseInt(compatStr[i], 10) : 7;
          shapeRowByText.set(ch, {
            cp: r[0],
            cpInt: parseInt(r[0].slice(2), 16),
            ch,
            layer: r[2],
            bcda: r[3],
            abcd: r[3][3] + r[3].slice(0, 3),
            d3: r[4] || [],
            sheet: r[5],
            slot: r[6],
            compat,
            tier: compat === 7 ? 1 : compat === 0 ? 3 : 2,
          });
        }
      }
    }

    function passesTextCompat(text, compatFilter, platformBit) {
      if (!compatFilter || compatFilter === 'all') return true;
      const sr = shapeRowByText.get(text) || v7Engine.getRowByChar(text);
      if (!sr) return true;
      if (compatFilter === 'universal') return sr.tier === 1;
      if (compatFilter === 'local') return (sr.compat & (platformBit || 1)) !== 0;
      return true;
    }

    function getMetaForCodepoint(cpInt) {
      const m = metaMap[String(cpInt)];
      if (!m) return { name: '', block: '' };
      return {
        name: m[0] || '',
        block: m[1] >= 0 ? (blockNames[m[1]] || '') : '',
      };
    }

    function getDetailsForText(text, favorites) {
      const chars = Array.from(text || '');
      const scalarList = chars.map((ch) => {
        const cpInt = ch.codePointAt(0);
        const cp = 'U+' + cpInt.toString(16).toUpperCase().padStart(4, '0');
        const m = getMetaForCodepoint(cpInt);
        const tag = invisibleTag(cpInt);
        return { ch, cp, cpInt, name: m.name, block: m.block, tag };
      });
      const shapeRow = shapeRowByText.get(text) || v7Engine.getRowByChar(text) || null;
      const blockCodes = blockCodesByText.get(text) || [];
      const fav = (favorites || []).find((f) => f.text === text) || null;
      return {
        text,
        scalars: scalarList,
        primary: scalarList[0] || null,
        shapeRow,
        blockCodes,
        favorite: fav,
      };
    }

    function isOnlyShape(sources) {
      return !sources.block && sources.shape && !sources.personal;
    }

    function queryPersonal(seqStr, favorites) {
      const out = [];
      const list = favorites || [];
      for (const f of list) {
        const matchedAliases = [];
        let exact = false;
        for (const alias of f.aliases || []) {
          const ua = alias.toUpperCase();
          if (!seqStr || ua.startsWith(seqStr)) {
            matchedAliases.push(ua);
            if (ua === seqStr) exact = true;
          }
        }
        if (matchedAliases.length) {
          out.push({
            text: f.text,
            exact,
            code: matchedAliases[0],
            allCodes: matchedAliases,
            note: f.note || '',
          });
        }
      }
      return out;
    }

    function queryBlock(seqStr) {
      const out = [];
      if (!seqStr) return out;
      for (let i = 0; i < blockEntries.length; i++) {
        const e = blockEntries[i];
        if (e.code.startsWith(seqStr)) {
          out.push({
            text: e.text,
            cpInt: e.cpInt,
            exact: e.code === seqStr,
            code: e.code,
            pfx: e.pfx,
          });
        }
      }
      return out;
    }

    function queryCombined(state, favorites) {
      const { sources, layer, order, seq, groupMode, compatFilter = 'all', platformBit = 1 } = state;
      if (isOnlyShape(sources)) {
        const res = v7Engine.getCandidates({ layer, order, seq, groupMode, compatFilter, platformBit });
        return {
          ...res,
          pureShape: true,
          items: res.items.map((item) => ({
            ...item,
            compat: item.compat ?? item.row?.compat ?? 7,
            tier: item.tier ?? item.row?.tier ?? 1,
            sources: ['S'],
            text: item.type === 'bucket' ? item.repChar : item.row.ch,
          })),
        };
      }

      const seqStr = seq.join('');
      if (!seqStr) {
        return { total: 0, mode: 'empty', items: [], pureShape: false, exactBucket: null };
      }

      // Collect hits per enabled source: P -> B -> S
      const map = new Map();
      function upsert(text, src, code, exact, extra = {}) {
        let entry = map.get(text);
        if (!entry) {
          const shapeRow = extra.shapeRow || shapeRowByText.get(text) || null;
          const cpInt = text.codePointAt(0);
          entry = {
            type: 'char',
            text,
            cpInt,
            row: shapeRow || {
              cp: 'U+' + cpInt.toString(16).toUpperCase().padStart(4, '0'),
              cpInt,
              ch: text,
              layer: src,
              bcda: code,
              abcd: code,
              d3: [],
              sheet: -1,
              slot: -1,
              compat: 7,
              tier: 1,
            },
            compat: shapeRow?.compat ?? 7,
            tier: shapeRow?.tier ?? 1,
            sources: [],
            sourceCodes: {},
            bestExact: false,
            bestRank: 99,
            displayCode: code,
          };
          map.set(text, entry);
        }
        if (!entry.sources.includes(src)) entry.sources.push(src);
        (entry.sourceCodes[src] ||= []).push(code);
        const rank = src === 'P' ? 0 : src === 'B' ? 1 : 2;
        if (exact && !entry.bestExact) {
          entry.bestExact = true;
          entry.bestRank = rank;
          entry.displayCode = code;
        } else if (exact === entry.bestExact && rank < entry.bestRank) {
          entry.bestRank = rank;
          entry.displayCode = code;
        }
      }

      if (sources.personal) {
        for (const p of queryPersonal(seqStr, favorites)) {
          upsert(p.text, 'P', p.code, p.exact);
        }
      }
      if (sources.block) {
        for (const b of queryBlock(seqStr)) {
          if (!passesTextCompat(b.text, compatFilter, platformBit)) continue;
          upsert(b.text, 'B', b.code, b.exact);
        }
      }
      if (sources.shape) {
        const sRes = v7Engine.getCandidates({ layer, order, seq, groupMode: 'flat', compatFilter, platformBit });
        for (const item of sRes.items) {
          const r = item.row;
          upsert(r.ch, 'S', item.displayCode, item.displayCode === seqStr, { shapeRow: r });
        }
      }

      const items = Array.from(map.values());
      items.sort((a, b) => {
        if (a.bestExact !== b.bestExact) return a.bestExact ? -1 : 1;
        if (a.bestRank !== b.bestRank) return a.bestRank - b.bestRank;
        return a.displayCode.localeCompare(b.displayCode) || a.cpInt - b.cpInt;
      });

      return {
        total: items.length,
        mode: seq.length >= 4 ? 'exact' : 'flat',
        pureShape: false,
        exactBucket: null,
        items,
      };
    }

    function getStageKeys(state, favorites) {
      const { sources, layer, order, seq, compatFilter = 'all', platformBit = 1 } = state;
      if (isOnlyShape(sources)) {
        return v7Engine.getStageKeys({ layer, order, seq, compatFilter, platformBit });
      }

      const seqStr = seq.join('');
      const idx = seq.length;
      const shapeStage = sources.shape ? v7Engine.getStageKeys({ layer, order, seq, compatFilter, platformBit }) : null;

      // Count block & personal next keys
      const blockCounts = Object.create(null);
      const blockSamples = Object.create(null);
      let blockTotal = 0;
      if (sources.block) {
        for (let i = 0; i < blockEntries.length; i++) {
          const e = blockEntries[i];
          if ((!seqStr || e.code.startsWith(seqStr)) && passesTextCompat(e.text, compatFilter, platformBit)) {
            blockTotal++;
            if (idx < e.code.length) {
              const nextKey = e.code[idx];
              blockCounts[nextKey] = (blockCounts[nextKey] || 0) + 1;
              if (!blockSamples[nextKey]) {
                const pfxInfo = prefixes[(idx === 1 ? seqStr + nextKey : e.pfx).toLowerCase()];
                blockSamples[nextKey] = pfxInfo ? pfxInfo[0] : e.text;
              }
            }
          }
        }
      }

      const personalCounts = Object.create(null);
      const personalSamples = Object.create(null);
      let personalTotal = 0;
      if (sources.personal) {
        for (const f of favorites || []) {
          let hitThisFav = false;
          for (const alias of f.aliases || []) {
            const ua = alias.toUpperCase();
            if (!seqStr || ua.startsWith(seqStr)) {
              hitThisFav = true;
              if (idx < ua.length) {
                const nk = ua[idx];
                personalCounts[nk] = (personalCounts[nk] || 0) + 1;
                if (!personalSamples[nk]) personalSamples[nk] = f.text;
              }
            }
          }
          if (hitThisFav) personalTotal++;
        }
      }

      const keys = Object.create(null);
      for (const k of ALPHABET) {
        const sk = shapeStage?.keys?.[k];
        const sCnt = sk?.count || 0;
        const bCnt = blockCounts[k] || 0;
        const pCnt = personalCounts[k] || 0;
        const total = pCnt + bCnt + sCnt;

        let sym = k;
        let short = '';
        let full = '';
        let sprite = null;
        if (sk && sCnt > 0) {
          sym = sk.sym;
          short = sk.short;
          full = sk.full;
          sprite = sk.sprite;
        } else if (pCnt > 0) {
          sym = personalSamples[k] || '★';
          short = '收藏 ' + pCnt;
          full = `收藏别名分支（代表 ${sym}，${pCnt} 项）`;
        } else if (bCnt > 0) {
          const sample = blockSamples[k] || k;
          sym = idx === 1 ? (prefixes[(seqStr + k).toLowerCase()] ? sample.slice(0, 2) : k) : k;
          if (idx === 0) {
            const pfxSample = Object.entries(prefixes).find(([pk]) => pk.startsWith(k.toLowerCase()));
            short = pfxSample ? pfxSample[1][0].slice(0, 6) : '区块';
            full = `区块前缀 ${k}*（${bCnt} 字）`;
          } else if (idx === 1) {
            const pfxInfo = prefixes[(seqStr + k).toLowerCase()];
            short = pfxInfo ? pfxInfo[0].slice(0, 6) : '区块';
            full = `区块 ${(seqStr + k).toLowerCase()} · ${pfxInfo ? pfxInfo[0] : ''}（${bCnt} 字）`;
          } else {
            short = '区块 ' + bCnt;
            full = `区块编码 ${seqStr + k}*（${bCnt} 字）`;
          }
        }

        keys[k] = {
          key: k,
          enabled: total > 0,
          active: sk?.active || false,
          count: total,
          sym,
          short: short || (sources.block ? '区' : sources.personal ? '藏' : ''),
          full: full || `${k} · ${total} 字`,
          sprite,
          repChar: sk?.repChar || null,
          nextSeq: total > 0 ? seqStr + k : null,
        };
      }

      const activeLabels = [
        sources.personal ? '收藏' : '',
        sources.block ? '区块' : '',
        sources.shape ? '全形' : '',
      ].filter(Boolean).join('+');

      return {
        stageIndex: Math.min(idx, 3),
        stageTitle: `${activeLabels} · 第 ${Math.min(idx + 1, 4)} 键`,
        totalMatches: idx === 0
          ? (personalTotal + blockTotal + (shapeStage?.totalMatches || 0))
          : (personalTotal + blockTotal + (shapeStage?.totalMatches || 0)),
        keys,
      };
    }

    function inspectCodepointQuery(raw) {
      const q = (raw || '').trim();
      if (!q) return null;
      const parts = q.split(/[\s,;]+/).filter(Boolean);
      if (!parts.length) return null;

      // Require explicit U+ or at least one digit 0-9 to avoid colliding with pure A-F 4-letter codes like AAAA/DEAF
      const hasExplicitHex = parts.every((t) => /^(?:U\+|0x)?[0-9A-F]{1,8}$/i.test(t))
        && (parts.some((t) => /^U\+|^0x/i.test(t)) || parts.some((t) => /\d/.test(t) && t.length >= 2));
      if (!hasExplicitHex) return null;

      const items = [];
      let hasError = false;
      const outChars = [];
      for (const tok of parts) {
        const clean = tok.replace(/^(?:U\+|0x)/i, '').toUpperCase();
        const cpInt = parseInt(clean, 16);
        if (!Number.isFinite(cpInt) || cpInt < 0 || cpInt > 0x10FFFF) {
          hasError = true;
          items.push({ raw: tok, cp: 'U+' + clean, ok: false, error: '超出 Unicode 标量范围（最大 U+10FFFF）' });
          continue;
        }
        if (cpInt >= 0xD800 && cpInt <= 0xDFFF) {
          hasError = true;
          items.push({ raw: tok, cp: 'U+' + clean.padStart(4, '0'), ok: false, error: 'UTF-16 代理区码点（D800–DFFF），不能作为独立字符上屏' });
          continue;
        }
        const ch = String.fromCodePoint(cpInt);
        outChars.push(ch);
        const m = getMetaForCodepoint(cpInt);
        items.push({
          raw: tok,
          cp: 'U+' + cpInt.toString(16).toUpperCase().padStart(4, '0'),
          cpInt,
          ch,
          ok: true,
          name: m.name || '(未收录名称)',
          block: m.block || '(未知区块)',
          tag: invisibleTag(cpInt),
          combining: /^\p{M}/u.test(ch),
        });
      }

      return {
        text: outChars.join(''),
        hasError,
        items,
      };
    }

    function reverseLookupAll(query, favorites) {
      const q = (query || '').trim();
      if (!q) return [];
      const uq = q.toUpperCase();
      const lq = q.toLowerCase();
      const hits = [];
      const seen = new Set();

      const addText = (text) => {
        if (!text || seen.has(text)) return;
        seen.add(text);
        hits.push(getDetailsForText(text, favorites));
      };

      // 1. Direct character(s)
      for (const ch of Array.from(q)) {
        const cpInt = ch.codePointAt(0);
        if (cpInt > 127 || shapeRowByText.has(ch) || blockCodesByText.has(ch) || (favorites || []).some((f) => f.text === ch)) {
          addText(ch);
          if (hits.length >= 60) return hits;
        }
      }

      // 2. Favorite alias / note match
      for (const f of favorites || []) {
        if ((f.aliases || []).some((a) => a.includes(lq)) || (f.note || '').toLowerCase().includes(lq)) {
          addText(f.text);
          if (hits.length >= 60) return hits;
        }
      }

      // 3. v7-A1 reverseSearch (cp / shape code / Chinese rule keywords)
      for (const r of v7Engine.reverseSearch(q)) {
        addText(r.ch);
        if (hits.length >= 60) return hits;
      }

      // 4. Block code prefix match
      if (/^[a-z]{2,4}$/i.test(q)) {
        for (let i = 0; i < blockEntries.length; i++) {
          if (blockEntries[i].code.startsWith(uq)) {
            addText(blockEntries[i].text);
            if (hits.length >= 60) return hits;
          }
        }
      }

      // 5. Official Unicode name or Block name search (substring)
      if (q.length >= 2) {
        for (const [cpStr, pair] of Object.entries(metaMap)) {
          const uname = pair[0] || '';
          const bname = pair[1] >= 0 ? (blockNames[pair[1]] || '') : '';
          if (uname.includes(uq) || bname.toUpperCase().includes(uq)) {
            addText(String.fromCodePoint(Number(cpStr)));
            if (hits.length >= 60) return hits;
          }
        }
      }

      return hits;
    }

    return {
      getMetaForCodepoint,
      getDetailsForText,
      isOnlyShape,
      getStageKeys,
      queryCombined,
      inspectCodepointQuery,
      reverseLookupAll,
      invisibleTag,
      blockCount: blockEntries.length,
      metaCount: Object.keys(metaMap).length,
      seedFavorites: threeData?.seedFavorites || [],
    };
  }

  root.ThreeModesEngine = { createThreeModesEngine, invisibleTag };
})(typeof window !== 'undefined' ? window : globalThis);
