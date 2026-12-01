"""Build compact three-modes-data.js (block codes, Unicode names/blocks, seed favorites) for the overlay."""
import csv
import json
from pathlib import Path

PROTO_DIR = Path(__file__).resolve().parent
WORKTREE = PROTO_DIR.parents[1]

DICT_YAML = WORKTREE / "原型" / "rime" / "personal_unicode_symbols.dict.yaml"
PREFIX_TSV = WORKTREE / "数据" / "Unicode全码表" / "unicode-17-前缀页.tsv"
FULL_TSV = WORKTREE / "数据" / "Unicode全码表" / "unicode-17-全字符编码.tsv"
CODEBOOKS_JSON = WORKTREE / "数据" / "三模式" / "codebooks.json"
V7_DATA_JS = PROTO_DIR / "data" / "v7-a1" / "keymap-data.js"
OUT_JS = PROTO_DIR / "data" / "three-modes-data.js"


def parse_cp_int(cp_str: str) -> int:
    s = cp_str.strip().upper()
    if s.startswith("U+"):
        s = s[2:]
    return int(s, 16)


def main():
    # 1. Load v7-A1 codepoints so we ensure metadata covers all v7-A1 characters too
    v7_txt = V7_DATA_JS.read_text(encoding="utf-8")
    v7_obj = json.loads(v7_txt[v7_txt.index("{"):v7_txt.rindex("}") + 1])
    v7_cps = {parse_cp_int(r[0]) for r in v7_obj["rows"]}

    # 2. Load block prefix catalog
    block_names = []
    block_idx_map = {}

    def get_block_idx(name: str) -> int:
        n = name.strip()
        if n not in block_idx_map:
            block_idx_map[n] = len(block_names)
            block_names.append(n)
        return block_idx_map[n]

    prefixes = {}
    with PREFIX_TSV.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f, delimiter="\t")
        for row in reader:
            pfx = row["prefix"].strip().lower()
            name = row["name"].strip()
            block = row["block"].strip() or name
            cnt = int(row["character_count"] or 0)
            prefixes[pfx] = [name, get_block_idx(block), cnt]

    # 3. Load personal_unicode_symbols.dict.yaml (non-CJK block dictionary)
    block_entries = []
    block_cps = set()
    with DICT_YAML.open("r", encoding="utf-8") as f:
        in_body = False
        for line in f:
            s = line.strip()
            if s == "...":
                in_body = True
                continue
            if not in_body or not s or s.startswith("#"):
                continue
            parts = s.split("\t")
            if len(parts) < 2:
                continue
            ch, code = parts[0], parts[1].strip().lower()
            if not ch or not code:
                continue
            cp_int = ord(ch[0]) if len(ch) == 1 else -1
            if cp_int < 0:
                continue
            pfx = code[:2]
            block_entries.append([cp_int, code, pfx])
            block_cps.add(cp_int)

    # Sort blockEntries by code then codepoint
    block_entries.sort(key=lambda x: (x[1], x[0]))

    # 4. Extract official unicode_name + block metadata for union(block_cps, v7_cps)
    needed_cps = block_cps | v7_cps
    meta = {}
    with FULL_TSV.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f, delimiter="\t")
        for row in reader:
            cp_int = parse_cp_int(row["codepoint"])
            if cp_int not in needed_cps:
                continue
            uname = (row.get("unicode_name") or "").strip()
            bname = (row.get("block") or "").strip()
            bidx = get_block_idx(bname) if bname else -1
            meta[str(cp_int)] = [uname, bidx]

    # 5. Extract seed favorites from codebooks.json
    cb = json.loads(CODEBOOKS_JSON.read_text(encoding="utf-8"))
    personal = cb.get("personal", {})
    metadata = cb.get("metadata", {})
    common_order = cb.get("commonOrder", [])

    fav_map = {}

    def ensure_fav(uid: str):
        if not uid.startswith("u-"):
            return None
        cp_int = int(uid[2:], 16)
        ch = chr(cp_int)
        if ch not in fav_map:
            fav_map[ch] = {"text": ch, "aliases": [], "note": "", "order": 9999}
        return fav_map[ch]

    for idx, uid in enumerate(common_order):
        item = ensure_fav(uid)
        if item:
            item["order"] = idx

    for uid, m in metadata.items():
        if m.get("favorite"):
            item = ensure_fav(uid)
            if item and m.get("note"):
                item["note"] = m["note"]

    for uid, entries in personal.items():
        m = metadata.get(uid, {})
        # Include entries marked favorite OR manually confirmed entries without favorite=false
        if m.get("favorite") is False:
            continue
        if not m.get("favorite") and uid not in common_order:
            # Keep user-confirmed personal entries (origin == 旧人工码)
            if not any(e.get("origin") == "旧人工码" for e in entries):
                continue
        item = ensure_fav(uid)
        if not item:
            continue
        for e in entries:
            code = (e.get("code") or "").strip().lower()
            if code and code not in item["aliases"]:
                item["aliases"].append(code)
            if not item["note"] and e.get("note"):
                item["note"] = e["note"]

    seed_favorites = [
        {"text": v["text"], "aliases": v["aliases"], "note": v["note"]}
        for v in sorted(fav_map.values(), key=lambda x: (x["order"], ord(x["text"][0])))
        if v["aliases"]
    ]

    payload = {
        "version": "three-modes-v1",
        "blockNames": block_names,
        "prefixes": prefixes,
        "blockEntries": block_entries,
        "meta": meta,
        "seedFavorites": seed_favorites,
    }
    OUT_JS.write_text(
        "window.THREE_MODES_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    size_mb = OUT_JS.stat().st_size / (1024 * 1024)
    print(
        f"OK: wrote {OUT_JS.name} ({size_mb:.2f} MB) | "
        f"blocks={len(block_names)} prefixes={len(prefixes)} blockEntries={len(block_entries)} "
        f"meta={len(meta)} seedFavorites={len(seed_favorites)}"
    )


if __name__ == "__main__":
    main()
