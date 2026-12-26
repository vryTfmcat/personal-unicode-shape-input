# UniShape IME (Unicode 型符输入法) — Full v8 Taxonomy (EN / 中文)

- Version: `v8-YWV-84403` (Unicode 17)
- Total characters: **84,403** across **27,653** 4-key `BCDA` buckets
- Reversible orders: `BCDA` (rule-first) ↔ `ABCD` (visual/category-first)
- Machine-readable JSON: https://vrytfmcat.github.io/personal-unicode-shape-input/ai/taxonomy.json
- Shard manifest: https://vrytfmcat.github.io/personal-unicode-shape-input/ai/manifest.json
- Entry point for LLMs: https://vrytfmcat.github.io/personal-unicode-shape-input/llms.txt
- License: Free prebuilt packages for evaluation; no open-source license has been granted.

## 1. Seven Layers

| Layer | English | 中文 | Chars | Shard URL Pattern | Code Pattern |
| --- | --- | --- | ---: | --- | --- |
| `G` | Geometric | 几何 | 29,372 | `by-B (G-A..Z.tsv)` | BCDA = Family(B) + Cell(C) + Attr/Dir(D) + VisualBucket(A); reversible to ABCD |
| `T` | Pictographic | 拟像 | 4,975 | `single (T.tsv)` | BCDA = Key1(B) + Group(C) + SubBucket(D) + Fixed T(A) |
| `X` | Diacritics | 附标 | 2,269 | `single (X.tsv)` | BCDA = Key1(B) + Group(C) + SubBucket(D) + Fixed X(A) |
| `Z` | CJK Han | 汉字 | 28,056 | `by-B (Z-A..Z.tsv)` | BCDA = Radical(B) + Radical(C) + Radical(D) + Fixed Z(A) |
| `Y` | Hangul | 谚文 | 11,620 | `by-B (Y-A..Z.tsv)` | BCDA = Key1(B) + Group(C) + SubBucket(D) + Fixed Y(A) |
| `W` | Tangut | 西夏 | 6,959 | `by-B (W-A..Z.tsv)` | BCDA = Key1(B) + Group(C) + SubBucket(D) + Fixed W(A) |
| `V` | Khitan & Misc | 契丹与余项 | 1,152 | `single (V.tsv)` | BCDA = Key1(B) + Group(C) + SubBucket(D) + Fixed V(A) |

## 2. Layer G — Geometric Main Families (`B`, 26 keys)

| B | Sym | English | 中文 | Shard |
| --- | --- | --- | --- | --- |
| `A` | ○ | Circles & ellipses | 圆与椭圆 | `ai/buckets/G-A.tsv` |
| `B` | ∟ | Angles & corners | 折角与方折 | `ai/buckets/G-B.tsv` |
| `C` | ⊂ | Open single arcs | 开口单弧 | `ai/buckets/G-C.tsv` |
| `D` | ◌ | Compact single-hole loops | 紧凑单孔环 | `ai/buckets/G-D.tsv` |
| `E` | ※ | Three or more holes | 三孔及以上 | `ai/buckets/G-E.tsv` |
| `F` | þ | Straight stem with loop | 直干附圈 | `ai/buckets/G-F.tsv` |
| `G` | ∿ | S-curves & waves | S 弯与波浪 | `ai/buckets/G-G.tsv` |
| `H` | ɾ | Straight stem with hook | 直干弧钩 | `ai/buckets/G-H.tsv` |
| `I` | ⅄ | Single forked curves | 单叉曲线 | `ai/buckets/G-I.tsv` |
| `J` | ǫ | Single hole with tail | 单孔带尾 | `ai/buckets/G-J.tsv` |
| `K` | ⚯ | Double holes | 双孔 | `ai/buckets/G-K.tsv` |
| `L` | △ | Triangles & polygons | 三角与多边形 | `ai/buckets/G-L.tsv` |
| `M` | ║ | Multiple vertical stems | 多竖干 | `ai/buckets/G-M.tsv` |
| `N` | ╞ | Branches & comb teeth | 横枝与梳齿 | `ai/buckets/G-N.tsv` |
| `O` | ⊕ | Cross & radial rays | 交叉放射 | `ai/buckets/G-O.tsv` |
| `P` | → | Arrows | 箭头 | `ai/buckets/G-P.tsv` |
| `Q` | ─ | Single lines & dots | 单线点线 | `ai/buckets/G-Q.tsv` |
| `R` | ⊤ | Top horizontal bar | 贯通顶线 | `ai/buckets/G-R.tsv` |
| `S` | ‖ | Left/right & nested parts | 左右内外件 | `ai/buckets/G-S.tsv` |
| `T` | · | Small detached marks | 小附标 | `ai/buckets/G-T.tsv` |
| `U` | ═ | Top/bottom stacked parts | 上下成件 | `ai/buckets/G-U.tsv` |
| `V` | ⋯ | Repeated scattered parts | 重复散件 | `ai/buckets/G-V.tsv` |
| `W` | ▢ | Framed characters | 字符外框 | `ai/buckets/G-W.tsv` |
| `X` | ▣ | Framed geometric shapes | 几何外框 | `ai/buckets/G-X.tsv` |
| `Y` | ≋ | Complex holeless curves | 复杂无孔曲线 | `ai/buckets/G-Y.tsv` |
| `Z` | ∅ | Missing glyph evidence | 缺证 | `ai/buckets/G-Z.tsv` |

## 3. Layer G — Attributes & Directions (`D`, 25 keys)

| D | Sym | English | 中文 |
| --- | --- | --- | --- |
| `A` | ← | Left | 正左 |
| `B` | ● | Solid / filled (regular) | 实心常规 |
| `C` | ◦ | Hollow (small) | 空心小巧 |
| `D` | → | Right | 正右 |
| `E` | ◎ | Double-line hollow | 双线空心 |
| `F` | ◇ | Regular / neutral | 常规 |
| `G` | ❖ | Biaxially symmetric | 双轴对称 |
| `H` | ○ | Hollow (regular) | 空心常规 |
| `I` | ◌ | Dashed / dotted | 虚线 |
| `J` | ↖ | Upper-left | 左上 |
| `K` | ↗ | Upper-right | 右上 |
| `L` | ◫ | Left-right symmetric | 左右对称 |
| `M` | ↘ | Lower-right | 右下 |
| `N` | ↙ | Lower-left | 左下 |
| `P` | • | Solid (small) | 实心小巧 |
| `Q` | ∷ | Four or more parts | 四件及以上 |
| `R` | ↻ | Rotationally symmetric | 旋转对称 |
| `S` | ↓ | Down | 正下 |
| `T` | ⟋ | Tilted / slanted | 斜倾 |
| `U` | ⬓ | Top-bottom symmetric | 上下对称 |
| `V` | ∶ | Two parts | 两件 |
| `W` | ↑ | Up | 正上 |
| `X` | ∴ | Three parts | 三件 |
| `Y` | ◯ | Frozen O-class anchor | 冻结 O 类 |
| `Z` | ∅ | Missing evidence | 缺证 |

## 4. Layer G — All Fine Structure Cells (`C`, 324 keys grouped by `B`)

### G · B=`A` — ○ Circles & ellipses (圆与椭圆)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `AA` | ○ | Pure circle / O anchor (no inner or outer marks) | 纯正圆 / O 类锚点（单圆无内画无外附饰；O 类 20 字全部在此） |
| `AB` | ⬭ | Tall vertical ellipse | 纵长椭圆（明显高大于宽的纯圆润闭环） |
| `AC` | ⬬ | Wide horizontal ellipse | 扁宽椭圆（明显宽大于高的纯圆润闭环） |
| `AD` | ◐ | Half-filled circle | 半实半空圆（一半填充一半留白） |
| `AE` | ◔ | Sector or partially filled circle | 扇形与部分填充圆（四分圆/缺角圆饼） |
| `AF` | ◌ | Dashed or dotted circle | 虚线/点状圆环（由虚线或点阵围成的圆） |
| `AG` | ȯ | Circle with detached outer mark | 圆带离散外附标（圆形主体加独立小点/音符，如 ö ộ 主路径） |
| `AH` | ǭ | Circle with short attached stub or hook | 圆带连体短出头/小钩（圆外接出极短角/撇/环标，未成独立长尾） |
| `AI` | ⚯ | Intersecting or tangent double circles | 相交或相切双圆（两个圆贴合或套叠未分离） |

### G · B=`B` — ∟ Angles & corners (折角与方折)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `BA` | └ | Single right angle L opening upper-right | 单直角 L · 开口向右上 |
| `BB` | ┘ | Single right angle L opening upper-left | 单直角 L · 开口向左上 |
| `BC` | ┌ | Single right angle L opening lower-right | 单直角 L · 开口向右下 |
| `BD` | ┐ | Single right angle L opening lower-left | 单直角 L · 开口向左下 |
| `BE` | ∨ | Single V corner opening up | 单尖角 V · 开口向上 |
| `BF` | ∧ | Single V corner opening down | 单尖角 V · 开口向下 |
| `BG` | < | Single V corner opening right | 单尖角 V · 开口向右 |
| `BH` | > | Single V corner opening left | 单尖角 V · 开口向左 |
| `BI` | ⚡ | Double zigzag bend (Z / N / step) | 双折反弯 Z / N / 阶梯折 |
| `BJ` | ⊔ | Same-direction double bend (U / gate) | 双折同向 U / 门框（三边直角未封） |
| `BK` | ∠ | Obtuse or slanted single bend | 钝折或直斜拼接单折 |
| `BL` | 〰 | 3+ continuous zigzag / square wave | ≥3 折连续锯齿/方波折线 |
| `BM` | ∟̇ | Angle with detached dot | 折角带离散附点 |

### G · B=`C` — ⊂ Open single arcs (开口单弧)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `CA` | ( | Standard single arc opening right | 标准单弧 · 开口向右 |
| `CB` | ) | Standard single arc opening left | 标准单弧 · 开口向左 |
| `CC` | ∪ | Standard single arc opening up | 标准单弧 · 开口向上 |
| `CD` | ∩ | Standard single arc opening down | 标准单弧 · 开口向下 |
| `CE` | ⊂ | Deep near-closed arc opening right | 深卷/近闭弧 · 开口向右（豁口深窄、接近合环） |
| `CF` | ⊃ | Deep near-closed arc opening left | 深卷/近闭弧 · 开口向左 |
| `CG` | ◡ | Deep near-closed arc opening up | 深卷/近闭弧 · 开口向上 |
| `CH` | ◠ | Deep near-closed arc opening down | 深卷/近闭弧 · 开口向下 |
| `CI` | ☪ | Narrow arc with end ornament | 单弧连体端饰·窄高或近方 |
| `CJ` | ◡̇ | Wide arc with end ornament | 单弧连体端饰·扁宽 |
| `CK` | Ƈ | Arc with attached fork or bar | 单弧带连体分叉或贯穿短笔 |
| `CL` | ċ | Arc with top/bottom detached mark | 单弧带离散附画·上下为主 |
| `CM` | Ͼ | Arc with side detached mark | 单弧带离散附画·左右或多方 |

### G · B=`D` — ◌ Compact single-hole loops (紧凑单孔环)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `DA` | ◉ | Centered single hole | 单孔居中 · 近圆/标准体（孔位于整字中央） |
| `DB` | ⚲ | Upper single hole | 单孔明显偏上（上方成孔、下方收拢或底弧） |
| `DC` | ⏀ | Lower single hole | 单孔明显偏下（下方成孔、上方顶弯） |
| `DD` | ◐ | Left-shifted single hole | 单孔明显偏左 |
| `DE` | ◑ | Right-shifted single hole | 单孔明显偏右 |
| `DF` | ⬬ | Wide horizontal single hole | 扁宽单孔（整体横向拉宽的紧凑单孔） |
| `DG` | ⬭ | Tall vertical single hole | 纵长单孔（整体纵向拉高的紧凑单孔） |
| `DH` | ℇ | Single hole with gap or inner curl (e/ə style) | 单孔带短弧缺口或内折卷舌（如 e/ə 类内带横/螺旋收口） |
| `DI` | ỏ | Compact single hole with detached mark | 紧凑单孔带离散外附标 |
| `DJ` | ⊙ | Centered single hole with side part | 居中单孔带副件 |
| `DK` | ▣ | Centered single hole with straight frame | 居中单孔直折外框 |
| `DL` | ⊕ | Centered single hole with forked frame | 居中单孔带叉骨架 |

### G · B=`E` — ※ Three or more holes (三孔及以上)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `EA` | ஃ | Three holes, compact square | 三孔方正紧凑 |
| `EB` | ⋮ | Three holes in a row or column | 恰好 3 孔 · 横排或纵排展开 |
| `EC` | ☍ | Three holes with long tail or arm | 恰好 3 孔 · 带明显长尾或枝臂 |
| `ED` | ⊞ | Four holes, compact square | 四孔方正紧凑 |
| `EE` | ▦ | 6–7 hole tall grid | 六七孔纵方网格 |
| `EF` | 𝔻 | 3–4 holes with parallel double lines | 三四孔平行双线 |
| `EG` | ※ | Multi-hole grid with detached dot | 多孔网带离散外附标 |
| `EH` | 目 | Three holes, tall compact | 三孔纵长紧凑 |
| `EI` | 罒 | Three holes, wide compact | 三孔宽扁紧凑 |
| `EJ` | 品 | Three holes, multi-part | 三孔多部件 |
| `EK` | ◫ | Four holes, tall compact | 四孔纵长紧凑 |
| `EL` | ⊟ | Four holes, wide compact | 四孔宽扁紧凑 |
| `EM` | ⊠ | Five holes, tall square | 五孔纵方紧凑 |
| `EN` | ⊡ | Five holes, wide compact | 五孔宽扁紧凑 |
| `EO` | ❖ | 4–5 holes, multi-part | 四五孔多部件 |
| `EP` | ▤ | 6–7 hole wide grid | 六七孔宽扁网格 |
| `EQ` | ▥ | 8+ hole tall grid | 八孔+纵方网格 |
| `ER` | ▦· | Multi-hole with detached part | 多孔+带分离副件 |
| `ES` | ▧ | 8+ hole wide grid | 八孔+宽扁网格 |
| `ET` | ╬ | 5+ holes with parallel double lines | 五孔+平行双线 |

### G · B=`F` — þ Straight stem with loop (直干附圈)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `FA` | Þ | Left stem with upper-right loop | 左直干 + 右上附圈 |
| `FB` | þ | Left stem with lower-right loop | 左直干 + 右下附圈 |
| `FC` | P | Left stem with full/middle right loop | 左直干 + 右侧居中/整高半圈 |
| `FD` | q | Right stem with upper-left loop | 右直干 + 左上附圈 |
| `FE` | d | Right stem with lower-left loop | 右直干 + 左下附圈 |
| `FF` | ɖ | Right stem with full/middle left loop | 右直干 + 左侧居中附圈 |
| `FG` | Φ | Center stem piercing a circle/hole | 中直干贯通整圆/单孔 |
| `FH` | Đ | Stem + upper loop with cross bar | 直干上圈横枝 |
| `FI` | ᶈ | Stem with loop and detached mark | 直干附圈带离散外附标 |
| `FJ` | ├○ | Stem + mid loop with single bar | 直干中圈单横枝 |
| `FK` | þ─ | Stem + lower loop with cross bar | 直干下圈横枝 |
| `FL` | ╞○ | Stem + mid loop with multiple branches | 直干中圈多叉横枝 |
| `FM` | Đ· | Stem with loop, bar, and side part | 直干附圈横枝带副件 |
| `FN` | Þ+ | Right upper loop with multi-fork | 右圈上多叉复合 |
| `FO` | q+ | Left upper loop with multi-fork | 左圈上多叉复合 |
| `FP` | P· | Right loop stem with side part | 右圈直干带副件 |
| `FQ` | q· | Left loop stem with side part | 左圈直干带副件 |
| `FR` | ρ | Right mid loop with curved stem | 右中圈曲柔干 |
| `FS` | ○│ | Left mid loop with straight stem | 左中圈刚直干 |
| `FT` | þ+ | Right lower loop with multi-fork | 右圈下多叉复合 |
| `FU` | P+ | Right mid loop with multi-fork | 右圈中多叉复合 |
| `FV` | d+ | Left lower loop with multi-fork | 左圈下多叉复合 |
| `FW` | ɖ+ | Left mid loop with multi-fork | 左圈中多叉复合 |

### G · B=`G` — ∿ S-curves & waves (S 弯与波浪)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `GA` | S | Vertical standard S-curve | 竖向正 S 弯（无分叉反弯曲线） |
| `GB` | Ƨ | Vertical reversed S / 2-shape | 竖向反 S / 2 型弯 |
| `GC` | ∼ | Single horizontal wave | 横向单波浪（一升一落波线） |
| `GD` | ≋ | Multiple continuous waves (2+ crests) | 连续多波浪（≥2 个波峰） |
| `GE` | @ | Spiral or deep single-stroke coil | 螺旋与单笔深回卷单线（向心单螺旋未封孔） |
| `GF` | ∫ | Diagonal curved stroke | 斜向大曲度单弯曲线 |
| `GG` | ṩ | S-curve or wave with detached mark | S 弯或波浪带离散附标 |

### G · B=`H` — ɾ Straight stem with hook (直干弧钩)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `HA` | r | Left stem with upper-right hook | 左竖干 + 右上端出弧弯/小钩 |
| `HB` | h | Tall curved stem hook | 纵长曲弧直干钩 |
| `HC` | J | Right stem with lower-left J-hook | 右竖干 + 左下端出弧弯/J 钩 |
| `HD` | ɾ | Right stem with upper/mid-left hook | 右竖干 + 左上或中段弧钩 |
| `HE` | ʃ | Vertical stem hooked on both ends | 单竖干上下两端均弯钩 |
| `HF` | ↴ | Horizontal/slanted bar with hanging hook | 横干/斜干在端头接下垂弧或弯钩 |
| `HG` | m | Wide horizontal row of arches (m-like) | 连拱横排·横幅明显长于高度 |
| `HH` | ŕ | Stem hook with detached mark | 直干弧钩带离散附标 |
| `HI` | ⌈ | Tall rigid straight stem hook | 纵长刚直干钩 |
| `HJ` | ╭ | Square curved stem hook | 方正曲弧直干钩 |
| `HK` | ┐ | Square rigid straight stem hook | 方正刚直干钩 |
| `HL` | ╭─ | Wide flat stem arc hook | 宽扁直干弧钩 |
| `HM` | r╯ | Tall double-fork curved hook | 纵长双叉曲弧钩 |
| `HN` | ┌┐ | Tall double-fork straight hook | 纵长双叉刚直钩 |
| `HO` | ├┐ | Square double-fork straight hook | 方正双叉直干钩 |
| `HP` | r+ | Triple-fork stem arc hook | 三叉+直干弧钩 |
| `HQ` | r· | Stem hook with multiple parts | 直干弧钩多部件 |
| `HR` | ╥ | Wide double-fork straight hook | 宽扁双叉直干钩 |
| `HS` | ɛ | Tall vertical stacked arches | 连拱纵叠·纵向明显长于宽度 |
| `HT` | n | Square arches with low fork (n-like) | 近方连拱·低分叉 |
| `HU` | ω | Square arches with mid fork (ω-like) | 近方连拱·中腰分叉或多末端 |
| `HV` | m· | Arches with detached mark | 连拱带离散附画 |

### G · B=`I` — ⅄ Single forked curves (单叉曲线)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `IA` | Y | Curve forked at the top | 曲主体上方明显二分叉 |
| `IB` | ⅄ | Curve forked at the bottom | 曲主体下方明显二分叉 |
| `IC` | ⋲ | Diagonal curve fork pointing left | 左侧斜向伸出分叉曲线 |
| `ID` | ⋺ | Diagonal curve fork pointing right | 右侧斜向伸出分叉曲线 |
| `IE` | ⋈ | Waist micro-cross or dual-curve fork | 中腰微交叉或上下双曲分叉 |
| `IF` | ý | Forked curve with detached mark | 单叉曲线带离散外附标 |

### G · B=`J` — ǫ Single hole with tail (单孔带尾)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `JA` | Q | Single hole with downward tail (Q/R style) | 单孔 + 下伸明显尾/脚（如 Q R 系或下垂尾字母） |
| `JB` | b | Single hole with tall upper arch/stem | 单孔 + 上伸明显弯头/高冠 |
| `JC` | ə | Single hole with left tail | 单孔 + 向左伸尾/枝 |
| `JD` | ɐ | Single hole with right tail | 单孔 + 向右伸尾/臂 |
| `JE` | g | Single hole with curled hook or double tail | 单孔 + 向下弯卷回钩或双尾（如 g 类） |
| `JF` | ☧ | Single hole with multiple outer branches | 单孔 + 多条外伸叉枝 |
| `JG` | ∝ | Single hole with wide side wing/tail | 单孔 + 侧翼伸展或扁宽带尾 |
| `JH` | ǫ | Hole with tail and detached mark | 单孔带尾 + 离散外附标 |
| `JI` | b· | Upper-tail hole with side part | 上尾单孔带副件 |
| `JJ` | ☧· | 4-tip form with side part | 无孔/四末梢带副件 |
| `JK` | g+ | Tall multi-tip tail with hole | 纵长多末梢带尾孔 |

### G · B=`K` — ⚯ Double holes (双孔)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `KA` | 8 | Vertical double hole, curved/mixed | 双孔竖叠曲混 |
| `KB` | ∞ | Horizontal double hole, wide | 双孔横并方扁 |
| `KC` | % | Diagonal double hole, square | 双孔斜排方正 |
| `KD` | B | Vertical stem carrying two loops (B-like) | 竖干一侧挂双闭孔 |
| `KE` | ⊖ | Outer closed frame split into two holes | 大闭环/外框内分隔出双孔 |
| `KF` | ⚲ | Double hole with outer tail or branch | 双孔回环带明显外伸尾或枝 |
| `KG` | ‰ | Double hole with detached mark | 双孔回环带离散附标 |
| `KH` | 日 | Vertical double hole, straight angles | 双孔竖叠直折 |
| `KI` | 吕 | Vertical double hole, non-tall | 双孔竖叠非纵长 |
| `KJ` | 8· | Vertical double hole, multi-part | 双孔竖叠多部件 |
| `KK` | ◫ | Horizontal double hole, straight angles | 双孔横并直折 |
| `KL` | ▯▯ | Horizontal double hole, tall | 双孔横并纵长 |
| `KM` | ∞· | Horizontal double hole, multi-part | 双孔横并多部件 |
| `KN` | ⚯ | Diagonal double hole, elongated | 双孔斜排长宽 |
| `KO` | %· | Diagonal double hole, multi-part | 双孔斜排多部件 |

### G · B=`L` — △ Triangles & polygons (三角与多边形)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `LA` | △ | Triangle pointing up | 三角 · 顶尖向上（底平顶尖的空/实三角） |
| `LB` | ▽ | Triangle pointing down | 三角 · 顶尖向下（顶平底尖的空/实三角） |
| `LC` | ◁ | Triangle pointing left | 三角 · 顶尖向左（空/实左指三角，含 🭮） |
| `LD` | ▷ | Triangle pointing right | 三角 · 顶尖向右（空/实右指三角） |
| `LE` | □ | Square or near-square box/block | 近正方形（四直角近等边闭框或实块） |
| `LF` | ▯ | Tall vertical rectangle | 竖长矩形（四直角明显竖长闭框或实块） |
| `LG` | ▬ | Wide horizontal rectangle / bar | 扁宽矩形/粗条（四直角明显扁宽闭框或实块） |
| `LH` | ◇ | Diamond (rhombus) | 菱形（四尖角对称菱形，空/实一体） |
| `LI` | ▱ | Parallelogram or trapezoid | 斜平行四边形或梯形（倾斜四边/上短下长等） |
| `LJ` | ⬠ | Pentagon, hexagon, octagon, or higher | 五边及以上正/凸多边形（5/6/8 边形等） |
| `LK` | ☆ | Concave polygon or straight-edged star | 凹多边形与直边星形（含星角或内凹直边多边形） |
| `LL` | ◩ | Half-filled polygon | 半实半空多边形（斜分或平分一半实心） |
| `LM` | ⍋ | Box/diamond with handle or legs | 非三角闭孔多边形·方框或菱框外带柄脚 |
| `LN` | ⊡ | Polygon with detached dot/mark | 多边形带外附点/离散附标 |
| `LO` | ⧉ | Joined double polygons or stepped tiles | 相贴合双多边形/阶梯拼块 |
| `LP` | A | Upward triangle hole with two legs (A-like) | 上尖三角孔带双脚·A 型 |
| `LQ` | ⊔· | Open or solid straight outline with leg/notch | 开口或实心直边轮廓·外伸脚、尾或缺口 |
| `LR` | ◿ | Slanted, inverted, or asymmetric triangle | 三角闭孔·斜置、倒置或非双脚外伸 |
| `LS` | ⊞ | Complex straight frame with holes/branches | 复杂直边框形·多孔、斜框或复杂折边外枝 |

### G · B=`M` — ║ Multiple vertical stems (多竖干)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `MA` | ‖ | Two unlinked parallel vertical stems | 平行无连接双竖干 |
| `MB` | H | Two vertical stems with cross bridge (H) | 双竖干 + 横向连桥（工/H/门架） |
| `MC` | N | Two vertical stems with diagonal link (N/И) | 双竖干 + 斜线连接（N/И/斜门架） |
| `MD` | ⊔ | Two vertical stems with bottom/open bar | 双竖干 + 底部/双横架但未封孔 |
| `ME` | ⦀ | Three or more vertical stems / fence | 3 条及以上多竖干/栅栏 |
| `MF` | Ĥ | Multiple stems with detached mark or hook | 多竖干带离散附标或外伸小钩 |

### G · B=`N` — ╞ Branches & comb teeth (横枝与梳齿)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `NA` | ├ | Left stem with 1 right horizontal branch | 左干 + 向右伸出 1 条横枝 |
| `NB` | ┤ | Right stem with 1 left horizontal branch | 右干 + 向左伸出 1 条横枝 |
| `NC` | E | Left stem with 2+ right branches (E/F/comb) | 左干 + 向右伸出 2 条以上横枝（E/F/梳齿） |
| `ND` | Ǝ | Right stem with 2+ left branches | 右干 + 向左伸出 2 条以上横枝 |
| `NE` | ┼ | Center stem/axis with side branches | 中竖干/中横轴两侧挂单横枝 |
| `NF` | Є | Curved back with side horizontal branch | 弧背干 + 向内/侧伸出横枝 |
| `NG` | Ễ | Comb branches with detached mark | 横枝梳齿带离散附标 |
| `NH` | ├· | Right branches with side part | 右出横枝带副件 |
| `NI` | ┤· | Left branches with side part | 左出横枝带副件 |
| `NJ` | ╠ | Right multi-fork branches | 右出横枝多叉 |
| `NK` | ╣ | Left multi-fork branches | 左出横枝多叉 |

### G · B=`O` — ⊕ Cross & radial rays (交叉放射)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `OA` | + | Orthogonal cross (+, 4 arms) | 正交十字（4 臂，横竖十字） |
| `OB` | × | Diagonal X cross (4 arms) | 斜向 X 交叉（4 臂，两斜线相交） |
| `OC` | ⛛ | Three-arm radial fork | 三臂辐射星叉（中心向外张开 3 路臂，无单侧纵干） |
| `OD` | ✶ | 5–6 arm star burst | 5–6 臂星芒放射 |
| `OE` | ✺ | 8+ arm dense radial burst | 8 臂及以上密集全向放射 |
| `OF` | ❖ | Radial cross with tips, petals, or center dot | 带端饰/膨胀瓣或中心带点的十字放射 |

### G · B=`P` — → Arrows (箭头)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `PA` | → | Single straight orthogonal arrow (D: W/A/S/D) | 单直箭 · 正交四向（方向交 D 位 W/A/S/D） |
| `PB` | ↗ | Single straight diagonal arrow (D: J/K/N/M) | 单直箭 · 斜向四向（方向交 D 位 J/K/N/M，拦截 🡕） |
| `PC` | ↔ | Two-way straight arrow | 双向直箭（单线） |
| `PD` | ⇨ | Hollow, double-line, or thick wide arrow | 空心/双线/粗描边宽箭（拦截 ➲） |
| `PE` | ↳ | Right-angle bent arrow | 直角折箭（干与箭头呈直转折） |
| `PF` | ↷ | Curved, U-turn, or circular arrow | 弧弯与回旋箭（弯干、U 型回转或闭环箭头） |
| `PG` | ⇉ | Parallel or multi-direction arrows | 成对平行箭与多向复合箭（双箭同向或反向并行） |
| `PH` | ↦ | Barred, dotted, or solid-head arrow | 带尾杠/带点/双头箭头与实心三角尖簇箭（拦截 ⮞） |

### G · B=`Q` — ─ Single lines & dots (单线点线)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `QA` | ─ | Single horizontal line or dash | 水平单一横线（短横/连字符/长横线） |
| `QB` | │ | Single vertical line or bar | 竖直单一竖线（竖线/l/I 极简竖） |
| `QC` | ╱ | Single right-leaning slash (/) | 右倾单斜线（左下到右上 /） |
| `QD` | ╲ | Single left-leaning backslash (\) | 左倾单斜线（左上到右下 \） |
| `QE` | · | Isolated single dot or short tick | 孤立单点/短撇（单个圆点或实心极小块） |
| `QF` | ¨ | Minimal pair of two dots | 极简双点/双短撇（两颗独立小点，区别于 ≥3 件的 V） |
| `QG` | ┈ | Dashed or serifed single line | 虚断/带端饰单线（断续单线、加短衬端竖横） |
| `QH` | ‖ | Twin thin vertical bars | 竖直双件细条 |
| `QI` | ∫ | Slightly curved vertical line | 微弯竖直细线 |

### G · B=`R` — ⊤ Top horizontal bar (贯通顶线)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `RA` | T | Top bar with tall single vertical stem | 贯通顶线纵长单叉 |
| `RB` | π | Top bar with two or more vertical stems | 贯通顶线 + 双竖或多竖垂落 |
| `RC` | τ | Top bar with single lower arc/curl | 贯通顶线 + 单弧/卷曲下方笔画 |
| `RD` | क | Top bar with single hole and 3-fork | 贯通顶线单孔三叉 |
| `RE` | ऋ | Top bar with complex lower strokes | 贯通顶线 + 下方多笔交错/繁复垂画 |
| `RF` | Ť | Top bar with upper dot or mark | 贯通顶线上方再加顶饰、圆点或元音弧 |
| `RG` | ⊤ | Top bar with square single stem | 贯通顶线方宽单叉 |
| `RH` | ╦ | Top bar with double+ forks | 贯通顶线双叉+ |
| `RI` | T· | Top bar with multiple parts | 贯通顶线多部件 |
| `RJ` | ┬○ | Top bar with non-square single hole | 贯通顶线非方单孔 |
| `RK` | ┬⊕ | Top bar with single hole and 4+ forks | 贯通顶线单孔四叉+ |
| `RL` | ┬日 | Top bar with double hole, square | 贯通顶线双孔+方正 |
| `RM` | ┬∞ | Top bar with double hole, non-square | 贯通顶线双孔+非方 |

### G · B=`S` — ‖ Left/right & nested parts (左右内外件)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `SA` | ‖ | Left/right simple bars or columns | 左右分离双简线或柱状件 |
| `SB` | () | Symmetric left/right arcs or brackets | 左右对称开闭弧或双括号 |
| `SC` | ▯▯ | Balanced left/right angular parts | 左右均衡直折双件 |
| `SD` | ▫□ | Small left + large right | 左小右大分离组合（左边为小点/短附符） |
| `SE` | □▫ | Large left + small right | 左大右小分离组合（右边为小点/短附符） |
| `SF` | ┌· | Angular half-enclosure with 2 parts | 直折半包围双件 |
| `SG` | )( | Balanced left/right curved-mixed parts | 左右均衡曲混双件 |
| `SH` | ╭· | Tall curved half-enclosure, 2 parts | 纵长曲弧半包围双件 |
| `SI` | ⊂· | Wide curved half-enclosure, 2 parts | 方宽曲弧半包围双件 |
| `SJ` | ┌: | Angular half-enclosure, multi-part | 直折半包围多件 |
| `SK` | ╭: | Tall curved half-enclosure, multi-part | 纵长曲弧半包围多件 |
| `SL` | ⊂: | Wide curved half-enclosure, multi-part | 方宽曲弧半包围多件 |
| `SM` | ▣ | Single-hole square enclosing 1 part | 单孔方折包单件 |
| `SN` | ◉ | Single-hole round enclosing 1 part | 单孔圆曲包单件 |
| `SO` | 回 | Single-hole square enclosing multi-parts | 单孔方折包多件 |
| `SP` | ◎ | Single-hole round enclosing multi-parts | 单孔圆曲包多件 |
| `SQ` | ◫· | Double hole enclosing 2 parts | 双孔包双件 |
| `SR` | 日· | Tall double hole enclosing multi-parts | 双孔纵长包多件 |
| `SS` | ∞: | Wide double hole enclosing multi-parts | 双孔方宽包多件 |
| `ST` | 目· | Three-hole compound enclosure | 三孔复合包内件 |
| `SU` | 田· | Four-hole compound enclosure | 四孔复合包内件 |
| `SV` | ▦· | 5+ hole complex enclosure | 五孔+繁复包内件 |

### G · B=`T` — · Small detached marks (小附标)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `TA` | i | Main body with single top dot/mark | 主体 + 正上方单一小点或短附标（Ť、i 次/主路径） |
| `TB` | ç | Main body with single bottom dot/mark | 主体 + 正下方单一小点或短撇 |
| `TC` | ộ | Main body with top and bottom dots | 主体 + 上下双分离小附标（ộ 次路径） |
| `TD` | ŕ | Main body with off-center upper mark | 主体 + 左上或右上偏位附标 |
| `TE` | ų | Main body with off-center lower mark | 主体 + 左下或右下偏位附标 |
| `TF` | ت | Main body with 2+ detached dots | 主体 + ≥2 颗离散小点群（如阿拉伯多点字母） |

### G · B=`U` — ═ Top/bottom stacked parts (上下成件)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `UA` | ═ | Two stacked horizontal bars | 上下双横直条 |
| `UB` | ≈ | Two balanced stacked arcs | 上下均衡曲弧双件 |
| `UC` | ÷ | Top/bottom containing circles or dots | 上下含闭圆/多边形或对称点阵组合 |
| `UD` | ☰ | Two complex stacked parts | 上下两独立件均呈复杂多笔 |
| `UE` | ⋍ | Two flat curved stacked parts | 上下双扁曲件 |
| `UF` | ┴ | Small top over large bottom | 上小下大双件 |
| `UG` | ┬ | Large top over small bottom | 上大下小双件 |
| `UH` | ⊟ | Balanced angular stacked pair | 上下均衡直折双件 |
| `UI` | ≡ | Three or more stacked parts | 上下三件+叠排 |

### G · B=`V` — ⋯ Repeated scattered parts (重复散件)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `VA` | ||| | Horizontal row of 3 straight parts | 横排三直折件 |
| `VB` | ⋮ | Vertical stack of 3 curved/dot parts | 竖排三曲点件 |
| `VC` | ⋰ | Diagonal scattered 3+ parts | 斜向排布 3+ 散件（% 的 D3 次路径） |
| `VD` | ∴ | Three scattered dots/pieces | 三件散点块 |
| `VE` | ⠿ | Regular grid or Braille dot matrix (4+) | 规则矩阵或盲文点阵（≥4 格阵列感） |
| `VF` | ⁙ | Five scattered dots | 五件散点阵 |
| `VG` | ⋯· | Horizontal row of 4+ parts | 横排四件+ |
| `VH` | ⋯ | Horizontal row of 3 curved/dot parts | 横排三曲点件 |
| `VI` | ≣ | Vertical stack of 4+ parts | 竖排四件+ |
| `VJ` | ☰ | Vertical stack of 3 straight bars | 竖排三直条件 |
| `VK` | ⚍ | Three scattered line segments | 三件散线段 |
| `VL` | ∴+ | Three scattered parts with crosses | 三件带叉散件 |
| `VM` | ∷ | Four scattered dots/pieces | 四件散点块 |
| `VN` | ☰· | Four scattered line segments | 四件散线段 |
| `VO` | ∷+ | Four scattered parts with crosses | 四件带叉散件 |
| `VP` | ⁙+ | Five line segments or crossed parts | 五件线段或带叉群 |
| `VQ` | ⁘ | Six tall scattered dots | 六件纵长散点阵 |
| `VR` | ⡯ | Six wide dots or line segments | 六件方宽或线段群 |
| `VS` | ※ | Seven or more dense scattered parts | 七件+密集散件群 |

### G · B=`W` — ▢ Framed characters (字符外框)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `WA` | ⓐ | Circled single char/letter/digit | 圆框内包单个简单字符/字母/数字 |
| `WB` | ㉆ | Circled multi-char or complex glyph | 圆框内包多字或繁复汉字/图标 |
| `WC` | 🄰 | Boxed single char/letter/digit | 方框内包单个简单字符/字母/数字 |
| `WD` | 回 | Box with 2–3 inner parts | 方框单孔双三内件 |
| `WE` | ◈ | Diamond/triangle/polygon framing a char | 菱形/三角/多边形外框包字符 |
| `WF` | ⑴ | Parenthesized or bracketed char | 圆括号/方括号外包字符（可视作框式包夹的规范归口） |
| `WG` | ▣ | Box with 4+ inner parts | 方框单孔四件+内件 |
| `WH` | 田 | Multi-hole box framing inner parts | 方框多孔复合内件 |
| `WI` | ㊽ | Multi-hole circle framing inner parts | 圆框多孔复合内件 |

### G · B=`X` — ▣ Framed geometric shapes (几何外框)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `XA` | ⊙ | Circle containing dot or inner circle | 圆框内含点或同心小圆 |
| `XB` | ⊖ | Circle containing line(s) | 圆框内含单线或平行线（横/竖/斜） |
| `XC` | ⊕ | Circle containing cross, X, or star | 圆框内含十字、叉或星芒放射（典型“外圆+内放射”） |
| `XD` | ⟐ | Circle containing triangle/square/arrow | 圆框内含三角/小方/折角或箭头 |
| `XE` | ▣ | Square containing dot or small core | 方框内含点或小方/小圆芯 |
| `XF` | ⊟ | Square containing line(s) or grid | 方框内含单线、斜线或平行格 |
| `XG` | ⊞ | Square containing cross, X, or star | 方框内含十字、叉或星放射 |
| `XH` | ⧄ | Square containing triangle or diagonals | 方框内含三角、对角块或多简单几何件 |
| `XI` | ◈ | Diamond/triangle containing dot/line/cross | 菱/三角外框内含点、线或简单十字 |

### G · B=`Y` — ≋ Complex holeless curves (复杂无孔曲线)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `YA` | ⏣ | Square complex curve, top-heavy | 近方整字（高宽接近） · 偏上重 |
| `YB` | ⏢ | Square complex curve, bottom-heavy | 近方整字（高宽接近） · 偏下重 |
| `YC` | ⊑ | Square complex curve, left-heavy | 近方整字（高宽接近） · 偏左重/口 |
| `YD` | ⊒ | Square complex curve, right-heavy | 近方整字（高宽接近） · 偏右重/口 |
| `YE` | ⌘ | Square complex curve, balanced | 近方整字（高宽接近） · 均衡密集 |
| `YF` | ⟑ | Tall complex curve, top-heavy | 纵长整字（高明显大于宽） · 偏上重 |
| `YG` | ⟇ | Tall complex curve, bottom-heavy | 纵长整字（高明显大于宽） · 偏下重 |
| `YH` | ⋖ | Tall complex curve, left-heavy | 纵长整字（高明显大于宽） · 偏左重/口 |
| `YI` | ⋗ | Tall complex curve, right-heavy | 纵长整字（高明显大于宽） · 偏右重/口 |
| `YJ` | ⍿ | Tall complex curve, balanced | 纵长整字（高明显大于宽） · 均衡密集 |
| `YK` | ⏠ | Wide complex curve, top-heavy | 扁宽整字（宽明显大于高） · 偏上重 |
| `YL` | ⏡ | Wide complex curve, bottom-heavy | 扁宽整字（宽明显大于高） · 偏下重 |
| `YM` | ⋳ | Wide complex curve, left-heavy | 扁宽整字（宽明显大于高） · 偏左重/口 |
| `YN` | ⋻ | Wide complex curve, right-heavy | 扁宽整字（宽明显大于高） · 偏右重/口 |
| `YO` | ≋ | Wide complex curve, balanced | 扁宽整字（宽明显大于高） · 均衡密集 |
| `YP` | ỹ | Complex holeless curve with detached mark | 繁复无孔曲线 + 离散附标 |
| `YQ` | ⚡ | Square holeless zigzag curve | 方正无孔曲折 |
| `YR` | ※ | Square multi-fork complex curve | 方正多叉繁复曲线 |
| `YS` | ⌘· | Square complex multi-part glyph | 方正繁复多部件 |
| `YT` | ∫· | Tall forkless bent curve | 纵长无叉折弯曲线 |
| `YU` | ⅄· | Tall forked curved glyph | 纵长带叉曲弧曲线 |
| `YV` | Ψ | Tall 3+ fork straight curve | 纵长三叉+刚直曲线 |
| `YW` | ║· | Tall complex multi-part glyph | 纵长繁复多部件 |
| `YX` | ∿· | Wide multi-fork complex curve | 宽扁多叉繁复曲线 |
| `YY` | ≋· | Wide complex multi-part glyph | 宽扁繁复多部件 |

### G · B=`Z` — ∅ Missing glyph evidence (缺证)

| BC | Sym | English | 中文 |
| --- | --- | --- | --- |
| `ZA` | ∅ | No locked or rendered glyph source | 无可用锁定/渲染图源 |
| `ZB` | ? | Rule threshold conflict / undecided | 三阈值剧烈冲突或规则暂无法判定 |

## 5. Layer T — Pictographic Categories (`B`, 24 keys; shard `ai/buckets/T.tsv`)

| B | Sym | English | 中文 |
| --- | --- | --- | --- |
| `A` | 🏃 | People & actions | 人动作 |
| `B` | 🧝 | People & deities | 人神形 |
| `C` | ✋ | Body parts | 身体 |
| `D` | 🐾 | Animals | 动物 |
| `E` | 🐦 | Birds | 鸟类 |
| `F` | 🐟 | Fish | 鱼类 |
| `G` | 🐝 | Insects | 昆虫 |
| `H` | 🦴 | Animal parts | 动部位 |
| `I` | 🌿 | Plants | 植物 |
| `J` | 🔧 | Tools & objects | 工具物 |
| `K` | 🍵 | Food & drink | 饮食 |
| `L` | 🏠 | Buildings | 建筑 |
| `M` | 🚗 | Vehicles & transport | 交通 |
| `N` | 🚀 | Rockets & tech | 火箭物 |
| `O` | 🗿 | Unclassified pictograms | 待辨象 |
| `P` | 🎮 | UI & game icons | 界面戏 |
| `Q` | ⚠ | Badges & warnings | 徽标 |
| `R` | 🔤 | Letter & symbol badges | 字符标 |
| `S` | ♠ | Cards & chess | 棋牌 |
| `T` | ♈ | Zodiac & astrology | 星座 |
| `U` | ☀ | Nature & weather | 自然象 |
| `V` | ☺ | Faces & florals | 脸花饰 |
| `W` | 🧩 | Puzzle & mosaic tiles | 拼块 |
| `X` | ❄ | Ornaments & snowflakes | 装饰 |

## 6. Layer X — Diacritic / Combining Mark Positions (`B`, 11 keys; shard `ai/buckets/X.tsv`)

| B | Sym | English | 中文 |
| --- | --- | --- | --- |
| `A` | ◌̂ | Combining mark above | 上附标 |
| `B` | ◌̤ | Combining mark below | 下附标 |
| `C` | ◌̵ | Center short overlay/strike | 居中短穿附标 |
| `D` | ◌⃤ | Compound / wide enclosing mark | 复合/宽跨附标 |
| `O` | ◌̸ | Tall overlay/enclosure | 高跨穿罩附标 |
| `Q` | ◌̲ | Wide mark below | 宽展下附标 |
| `T` | ◌̅ | Wide mark above | 宽展上附标 |
| `U` | ◌̣ | Compact mark below | 紧凑下附标 |
| `W` | ◌́ | Compact mark above | 紧凑上附标 |
| `X` | ◌⃞ | Wide enclosing mark | 宽跨包络附标 |
| `Z` | ∅ | No image / pending check | 无图待核 |

## 7. Layer Z — CJK Han Radical Groups (`B`/`C`/`D`, 26 keys; shards `ai/buckets/Z-A..Z.tsv`)

| Key | Rep | English | 中文 | Sample Roots |
| --- | --- | --- | --- | --- |
| `A` | 日 | Sun/Eye/Self | 日目白自 | 日 曰 目 白 自 首 鼻 艮 臣 頁 页 見 |
| `B` | 月 | Meat/Moon/Bone | 肉月骨角 | 月 肉 骨 角 夕 歹 鱼 魚 色 肖 |
| `C` | 金 | Metal/Jade/Shell | 金玉贝 | 金 钅 釒 玉 王 貝 贝 缶 皿 血 酉 豆 |
| `D` | 木 | Wood/Branch | 木与枝干 | 木 未 末 本 朿 耒 束 |
| `E` | 水 | Water/Ice/Rain | 水冰雨川 | 水 氵 氺 冫 巛 川 雨 气 風 风 |
| `F` | 火 | Fire/Black/Red | 火灬黑赤 | 火 灬 黑 赤 光 |
| `G` | 土 | Earth/Stone/Hill | 土石丘 | 土 士 石 里 高 黃 黄 面 瓦 |
| `H` | 禾 | Grain/Bamboo/Claw | 禾竹爪毛 | 禾 竹 米 釆 爪 爫 毛 彡 斤 香 麥 麦 |
| `I` | 戈 | Spear/Bug/Ghost | 戈矛厶虫 | 戈 弋 矛 厶 虫 禸 鬼 龍 龙 |
| `J` | 十 | Cross/Work/Old | 十工干交叉 | 十 干 工 廾 卅 爻 父 井 丰 耂 老 支 |
| `K` | 大 | Big/Dog/Cow/Horse | 大天夭犬 | 大 天 夭 夫 太 矢 犬 犭 牛 牜 羊 豕 |
| `L` | 中 | Vert/Knife/Cloth | 中竖刀巾 | 丨 中 巾 片 爿 丬 刀 刂 力 聿 肀 隶 |
| `M` | 一 | Horz/One/Frame | 横线与横架 | 一 二 三 丌 兀 而 牙 亞 亚 丙 不 丁 |
| `N` | 弓 | Bow/Hook/Child | 弓折钩子 | 乙 亅 弓 己 已 巳 巴 乃 了 子 孑 孓 |
| `O` | 人 | Person/Enter/Eight | 人入八儿 | 人 亻 入 八 儿 身 欠 令 |
| `P` | 心 | Heart/Small/Dot | 心小示点 | 心 忄 㣺 小 ⺌ ⺍ 示 礻 甘 忝 丶 𣥂 |
| `Q` | 手 | Hand/Again | 手扌又 | 手 扌 又 殳 爭 争 |
| `R` | 口 | Mouth/Box | 口与口框 | 口 囗 可 古 舌 占 合 各 台 召 句 吾 |
| `S` | 尸 | Cliff/Door/Roof | 尸户厂广 | 尸 戶 户 厂 广 疒 虍 尺 辰 皮 𠃜 |
| `T` | 艹 | Grass/Plant | 草叶繁枝 | 艸 艹 卄 屮 生 青 靑 韭 龷 |
| `U` | 山 | Mountain/Stop | 山出凵止 | 山 凵 出 止 齒 齿 臼 齊 齐 屯 屰 凹 |
| `V` | 女 | Woman/Silk/Cloth | 女丝衣 | 女 毋 母 糸 糹 纟 幺 玄 衣 衤 麻 黹 |
| `W` | 田 | Field/Net/Cart | 田网用车 | 田 甲 申 由 电 用 网 罒 車 车 舟 黽 |
| `X` | 足 | Foot/Walk/Hill | 足走辶阜 | 足 𧾷 疋 走 辵 辶 ⻌ 廴 彳 行 夂 夊 |
| `Y` | 言 | Speech/Stand/Text | 言立文辛 | 言 讠 訁 文 辛 立 方 亠 卜 ⺊ 音 亡 |
| `Z` | 门 | Gate/Roof/Bird/Food | 门盖包围鸟 | 門 门 宀 冖 穴 冂 勹 匚 匸 鳥 鸟 隹 |

## 8. Layer Y — Hangul & Old Jamo (`B` initial/class, `C` medial, `D` final; shards `ai/buckets/Y-A..Z.tsv`)

| B | Sym | English | 中文 |
| --- | --- | --- | --- |
| `A` | ᄀ | Hangul initial ᄀ | 谚文初声 ᄀ |
| `B` | ᄁ | Hangul initial ᄁ | 谚文初声 ᄁ |
| `C` | ᄂ | Hangul initial ᄂ | 谚文初声 ᄂ |
| `D` | ᄃ | Hangul initial ᄃ | 谚文初声 ᄃ |
| `E` | ᄄ | Hangul initial ᄄ | 谚文初声 ᄄ |
| `F` | ᄅ | Hangul initial ᄅ | 谚文初声 ᄅ |
| `G` | ᄆ | Hangul initial ᄆ | 谚文初声 ᄆ |
| `H` | ᄇ | Hangul initial ᄇ | 谚文初声 ᄇ |
| `I` | ᄈ | Hangul initial ᄈ | 谚文初声 ᄈ |
| `J` | ᄉ | Hangul initial ᄉ | 谚文初声 ᄉ |
| `K` | ᄊ | Hangul initial ᄊ | 谚文初声 ᄊ |
| `L` | ᄋ | Hangul initial ᄋ | 谚文初声 ᄋ |
| `M` | ᄌ | Hangul initial ᄌ | 谚文初声 ᄌ |
| `N` | ᄍ | Hangul initial ᄍ | 谚文初声 ᄍ |
| `O` | ᄎ | Hangul initial ᄎ | 谚文初声 ᄎ |
| `P` | ᄏ | Hangul initial ᄏ | 谚文初声 ᄏ |
| `Q` | ᄐ | Hangul initial ᄐ | 谚文初声 ᄐ |
| `R` | ᄑ | Hangul initial ᄑ | 谚文初声 ᄑ |
| `S` | ᄒ | Hangul initial ᄒ | 谚文初声 ᄒ |
| `T` | 初 | Initial Jamo (archaic/base) | 谚文·原始初声 |
| `U` | 中 | Medial vowel (archaic/base) | 谚文·原始中声 |
| `V` | 终 | Final Jamo (archaic/base) | 谚文·原始终声 |
| `W` | 辅 | Compat consonant | 谚文·兼容辅音 |
| `X` | 元 | Compat vowel | 谚文·兼容元音 |
| `Y` | 古 | Old Hangul extension | 谚文·古字母扩展 |
| `Z` | 填 | Hangul filler | 谚文·填充符 |

## 9. Layer W — Tangut Primary Radicals (`B`, 26 keys; shards `ai/buckets/W-A..Z.tsv`)

| B | Sym | English | 中文 |
| --- | --- | --- | --- |
| `A` | 𘢌 | Tangut Radical #141 (𘢌 U+1888C) | 西夏部首 #141（𘢌 U+1888C） |
| `B` | 𘡩 | Tangut Radical #106 (𘡩 U+18869) | 西夏部首 #106（𘡩 U+18869） |
| `C` | 𘡊 | Tangut Radical #75 (𘡊 U+1884A) | 西夏部首 #75（𘡊 U+1884A） |
| `D` | 𘠣 | Tangut Radical #36 (𘠣 U+18823) | 西夏部首 #36（𘠣 U+18823） |
| `E` | 𘦳 | Tangut Radical #436 (𘦳 U+189B3) | 西夏部首 #436（𘦳 U+189B3） |
| `F` | 𘠁 | Tangut Radical #2 (𘠁 U+18801) | 西夏部首 #2（𘠁 U+18801） |
| `G` | 𘠐 | Tangut Radical #17 (𘠐 U+18810) | 西夏部首 #17（𘠐 U+18810） |
| `H` | 𘢸 | Tangut Radical #185 (𘢸 U+188B8) | 西夏部首 #185（𘢸 U+188B8） |
| `I` | 𘤃 | Tangut Radical #260 (𘤃 U+18903) | 西夏部首 #260（𘤃 U+18903） |
| `J` | 𘡯 | Tangut Radical #112 (𘡯 U+1886F) | 西夏部首 #112（𘡯 U+1886F） |
| `K` | 𘡒 | Tangut Radical #83 (𘡒 U+18852) | 西夏部首 #83（𘡒 U+18852） |
| `L` | 𘤆 | Tangut Radical #263 (𘤆 U+18906) | 西夏部首 #263（𘤆 U+18906） |
| `M` | 𘠛 | Tangut Radical #28 (𘠛 U+1881B) | 西夏部首 #28（𘠛 U+1881B） |
| `N` | 𘤊 | Tangut Radical #267 (𘤊 U+1890A) | 西夏部首 #267（𘤊 U+1890A） |
| `O` | 𘣍 | Tangut Radical #206 (𘣍 U+188CD) | 西夏部首 #206（𘣍 U+188CD） |
| `P` | 𘨷 | Tangut Radical #568 (𘨷 U+18A37) | 西夏部首 #568（𘨷 U+18A37） |
| `Q` | 𘫿 | Tangut Radical #768 (𘫿 U+18AFF) | 西夏部首 #768（𘫿 U+18AFF） |
| `R` | 𘢦 | Tangut Radical #167 (𘢦 U+188A6) | 西夏部首 #167（𘢦 U+188A6） |
| `S` | 𘡢 | Tangut Radical #99 (𘡢 U+18862) | 西夏部首 #99（𘡢 U+18862） |
| `T` | 𘫽 | Tangut Radical #766 (𘫽 U+18AFD) | 西夏部首 #766（𘫽 U+18AFD） |
| `U` | 𘥇 | Tangut Radical #328 (𘥇 U+18947) | 西夏部首 #328（𘥇 U+18947） |
| `V` | 𘠀 | Tangut Radical #1 (𘠀 U+18800) | 西夏部首 #1（𘠀 U+18800） |
| `W` | 𘠨 | Tangut Radical #41 (𘠨 U+18828) | 西夏部首 #41（𘠨 U+18828） |
| `X` | 𘤅 | Tangut Radical #262 (𘤅 U+18905) | 西夏部首 #262（𘤅 U+18905） |
| `Y` | 𘨝 | Tangut Radical #542 (𘨝 U+18A1D) | 西夏部首 #542（𘨝 U+18A1D） |
| `Z` | 𘠡 | Tangut Radical #34 (𘠡 U+18821) | 西夏部首 #34（𘠡 U+18821） |

## 10. Layer V — Khitan Small Script & Misc (`B`, 26 keys; shard `ai/buckets/V.tsv`)

| B | Sym | English | 中文 |
| --- | --- | --- | --- |
| `A` | 𘮑 | Khitan Small Script cluster A (rep 𘮑) | 契丹小字几何簇 A（代表 𘮑） |
| `B` | 𘬁 | Khitan Small Script cluster B (rep 𘬁) | 契丹小字几何簇 B（代表 𘬁） |
| `C` | 𘳿 | Khitan Small Script cluster C (rep 𘳿) | 契丹小字几何簇 C（代表 𘳿） |
| `D` | 𘮔 | Khitan Small Script cluster D (rep 𘮔) | 契丹小字几何簇 D（代表 𘮔） |
| `E` | 𘬘 | Khitan Small Script cluster E (rep 𘬘) | 契丹小字几何簇 E（代表 𘬘） |
| `F` | 𘰘 | Khitan Small Script cluster F (rep 𘰘) | 契丹小字几何簇 F（代表 𘰘） |
| `G` | 𘰷 | Khitan Small Script cluster G (rep 𘰷) | 契丹小字几何簇 G（代表 𘰷） |
| `H` | 𘬓 | Khitan Small Script cluster H (rep 𘬓) | 契丹小字几何簇 H（代表 𘬓） |
| `I` | 𘬾 | Khitan Small Script cluster I (rep 𘬾) | 契丹小字几何簇 I（代表 𘬾） |
| `J` | 𘱺 | Khitan Small Script cluster J (rep 𘱺) | 契丹小字几何簇 J（代表 𘱺） |
| `K` | 𘯥 | Khitan Small Script cluster K (rep 𘯥) | 契丹小字几何簇 K（代表 𘯥） |
| `L` | 𘮷 | Khitan Small Script cluster L (rep 𘮷) | 契丹小字几何簇 L（代表 𘮷） |
| `M` | 𘰖 | Khitan Small Script cluster M (rep 𘰖) | 契丹小字几何簇 M（代表 𘰖） |
| `N` | 𘯍 | Khitan Small Script cluster N (rep 𘯍) | 契丹小字几何簇 N（代表 𘯍） |
| `O` | 𘬱 | Khitan Small Script cluster O (rep 𘬱) | 契丹小字几何簇 O（代表 𘬱） |
| `P` | 𘮚 | Khitan Small Script cluster P (rep 𘮚) | 契丹小字几何簇 P（代表 𘮚） |
| `Q` | ㆒ | Misc · Kanbun & tone marks | 余项·汉文训读与声调 |
| `R` | ㊀ | Misc · Circled CJK marks | 余项·带圈日韩记号 |
| `S` | ㈠ | Misc · Parenthesized Hangul/CJK | 余项·括号韩文与表意符号 |
| `T` | ㍉ | Misc · Squared words/units | 余项·方框复合词 |
| `U` | ｱ | Misc · Halfwidth Katakana | 余项·半角片假名及其标点 |
| `V` | ﾡ | Misc · Halfwidth Hangul | 余项·半角谚文字母 |
| `W` | 仮 | Misc · Kana Extended-B | 余项·假名扩展 B |
| `X` | 夏 | Misc · Tangut components | 余项·西夏补充构件 |
| `Y` | 。 | Misc · CJK punctuation & marks | 余项·表意标点与重复记号 |
| `Z` | ︒ | Misc · Other leftovers | 余项·其他余项 |
