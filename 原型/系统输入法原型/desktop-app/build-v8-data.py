"""Build the desktop overlay data from the accepted v8 84,403-character baseline."""
import argparse
import collections
import hashlib
import json
import re
from pathlib import Path

DESKTOP = Path(__file__).resolve().parent
BASELINE_SHA256 = "8e2cd21ad08531ad3d6acbcfc6ea6fc15c6333fc68e34e5dae101180aba0135f"
ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
OLD_B = [
    ("初", "原始初声"),
    ("中", "原始中声"),
    ("终", "原始终声"),
    ("辅", "兼容辅音"),
    ("元", "兼容元音"),
    ("古", "古字母扩展"),
    ("填", "填充符"),
]
V_REST_B = [
    ("㆒", "训读声调", "余项·汉文训读与声调"),
    ("㊀", "带圈日韩", "余项·带圈日韩记号"),
    ("㈠", "括号表意", "余项·括号韩文与表意符号"),
    ("㍉", "方框复合", "余项·方框复合词"),
    ("ｱ", "半角假名", "余项·半角片假名及其标点"),
    ("ﾡ", "半角谚文", "余项·半角谚文字母"),
    ("仮", "假名扩展B", "余项·假名扩展 B"),
    ("夏", "西夏补充", "余项·西夏补充构件"),
    ("。", "表意标点", "余项·表意标点与重复记号"),
    ("︒", "其他余项", "余项·其他余项"),
]
L_KEYS = list("ᄀᄁᄂᄃᄄᄅᄆᄇᄈᄉᄊᄋᄌᄍᄎᄏᄐᄑᄒ")
M_KEYS = list("ᅡᅢᅣᅤᅥᅦᅧᅨᅩᅪᅫᅬᅭᅮᅯᅰᅱᅲᅳᅴᅵ")
T_KEYS = [
    "∅", "ᆨ", "ᆩ", "ᆪ/ᆳ", "ᆫ", "ᆬ", "ᆭ", "ᆮ", "ᆯ", "ᆰ",
    "ᆱ", "ᆲ", "ᆴ/ᆵ", "ᆶ", "ᆷ", "ᆸ", "ᆹ", "ᆺ", "ᆻ", "ᆼ",
    "ᆽ", "ᆾ", "ᆿ", "ᇀ", "ᇁ", "ᇂ",
]


def read_js_data(path):
    return json.JSONDecoder().raw_decode(path.read_text(encoding="utf-8").split(" = ", 1)[1])[0]


def primary_weight(row, is_representative):
    if row["layer"] != "Z":
        return 200 if is_representative else 100
    ch = row["char"]
    gb = ch.encode("gb2312", errors="ignore")
    if len(gb) == 2 and 0xB0 <= gb[0] <= 0xD7:
        weight = 150
    elif len(gb) == 2 and 0xD8 <= gb[0] <= 0xF7:
        weight = 120
    else:
        weight = 70 if 0xF900 <= ord(ch) <= 0xFAFF else 90
    return weight + 5 * is_representative


def build_ywv_semantics(key_design):
    y_b = {}
    for i, k in enumerate(ABC):
        if i < len(L_KEYS):
            y_b[k] = [L_KEYS[i], "初声 " + L_KEYS[i], "谚文初声 " + L_KEYS[i]]
        else:
            sym, lbl = OLD_B[i - len(L_KEYS)]
            y_b[k] = [sym, lbl, "谚文·" + lbl]
    y_c = {ABC[i]: [M_KEYS[i], "中声 " + M_KEYS[i], "谚文中声 " + M_KEYS[i]] for i in range(len(M_KEYS))}
    y_d = {ABC[i]: [T_KEYS[i].split("/")[0], T_KEYS[i], "谚文终声 " + T_KEYS[i]] for i in range(len(T_KEYS))}

    w_b = {}
    for item in key_design["W"]["B"]:
        ch = chr(int(item["component"][2:], 16))
        rad = item["officialRadical"]
        w_b[item["key"]] = [ch, f"部首#{rad}", f"西夏部首 #{rad}（{ch} {item['component']}）"]

    v_b = {}
    khitan = key_design["V"]["khitan"]
    for i, k in enumerate(ABC):
        if i < 16:
            rep = chr(int(khitan[k][0][2:], 16))
            v_b[k] = [rep, f"契丹 {k}簇", f"契丹小字几何簇 {k}（代表 {rep}）"]
        else:
            sym, short, full = V_REST_B[i - 16]
            v_b[k] = [sym, short, full]

    return {
        "Y": {"B": y_b, "C": y_c, "D": y_d},
        "W": {"B": w_b},
        "V": {"B": v_b},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    args = parser.parse_args()
    baseline_bytes = args.baseline.read_bytes()
    if hashlib.sha256(baseline_bytes).hexdigest() != BASELINE_SHA256:
        raise ValueError("The baseline does not match the accepted v8 84,403 SHA-256.")
    data = json.loads(baseline_bytes)
    key_design = json.loads((args.baseline.parent / "key-design.json").read_text(encoding="utf-8"))
    batch3_baseline = json.loads((args.baseline.resolve().parent.parent.parent / "整体重规划-20261203-v8-Z批次导入/batch3/baseline.json").read_text(encoding="utf-8"))

    sprite_manifest = json.loads((DESKTOP.parent / "data/v8-sprites/manifest.json").read_text(encoding="utf-8"))
    sprite_entries = sprite_manifest["entries"]
    compat_doc = json.loads((DESKTOP.parent / "data/compat-cmaps.json").read_text(encoding="utf-8"))
    compat_masks = compat_doc["masks"]
    rows = []
    for cp, row in data["rows"].items():
        codepoint = int(cp[2:], 16)
        char = row["char"]
        bcda = row["BCDA"]
        d3 = row["secondaryPaths"]
        assert char == chr(codepoint) and re.fullmatch("[A-Z]{4}", bcda)
        assert row["ABCD"] == bcda[-1] + bcda[:3]
        assert all(re.fullmatch("[A-Z]{3}", code) for code in d3)
        representative = data["buckets"][bcda]["representativeChar"] == char
        sheet, slot = sprite_entries.get(f"{cp}\t{char}", (-1, -1))
        rows.append([cp, char, row["layer"], bcda, d3, sheet, slot,
                     primary_weight(row, representative)])
    rows.sort(key=lambda row: (row[3], -row[7], ord(row[1])))
    compat_chars = [str(compat_masks[row[0]]) for row in rows]
    compat_str = "".join(compat_chars)
    assert len(compat_str) == len(rows) and all(ch in "01234567" for ch in compat_str)
    assert collections.Counter(row[2] for row in rows) == {
        "G": 29372, "T": 4975, "X": 2269, "Z": 28056,
        "Y": 11620, "W": 6959, "V": 1152,
    }
    assert sum(len(row[4]) for row in rows) == 28152
    buckets = {}
    for code, bucket in data["buckets"].items():
        char = bucket["representativeChar"]
        sprite = sprite_entries.get(f"U+{ord(char):04X}\t{char}", (-1, -1)) if len(char) == 1 else (-1, -1)
        buckets[code] = [char, bucket["count"], *sprite]
    payload = {
        "version": data["version"],
        "spriteCount": sprite_manifest["sheetCount"],
        "bNames": batch3_baseline["bNames"],
        "cells": batch3_baseline["cells"],
        "dKeys": batch3_baseline["dKeys"],
        "zSemantics": batch3_baseline["zSemantics"],
        "ywvSemantics": build_ywv_semantics(key_design),
        "compat": compat_str,
        "rows": rows,
        "buckets": buckets,
    }
    dest = DESKTOP / "web/data/v8-batch3.js"
    dest.parent.mkdir(exist_ok=True)
    dest.write_text("window.V8_SHAPE_DATA = " + json.dumps(
        payload, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"{len(rows)} primary rows, {len(buckets)} buckets, {dest.stat().st_size} bytes")


if __name__ == "__main__":
    main()
