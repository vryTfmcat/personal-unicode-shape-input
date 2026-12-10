"""Export only accepted v8 tables and portable schemas; never read personal codebooks."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import tempfile
import zipfile
import yaml

SCHEMAS = ['unicode_shape_v8', 'unicode_shape_v8_abcd', 'unicode_shape_v8_all_abcd',
           'unicode_shape_v8_z', 'unicode_shape_v8_yw']

README = '''# Unicode 形符输入法（UniShape IME）· 公开 v8 Rime 方案

七层 84,403 字：G 几何 / T 拟像 / X 附标 / Z 汉字 / Y 谚文 / W 西夏 / V 契丹与余项。
这是纯公开规则词典，不附个人别名、私人备注、符号档案、用户词库、安装记录或实验草稿。

## 包内方案

| ID | 内容 |
| --- | --- |
| unicode_shape_v8 | BCDA 非汉字符号 GTXV，37,768 字，0 汉字 |
| unicode_shape_v8_abcd | ABCD 非汉字符号 GTXV，37,768 字，0 汉字 |
| unicode_shape_v8_all_abcd | ABCD 七层全集，84,403 字 |
| unicode_shape_v8_z | BCDA 汉字 Z，28,056 BMP 汉字 |
| unicode_shape_v8_yw | BCDA 谚文与西夏 YW，18,579 字 |

保留已验收码表中公开的 D3 次路径；它们不来自个人收藏。为跨客户端兼容，移除了 Windows 专用皮肤、图标设置及 Lua 提示/展开依赖，核心四码和候选权重不改。此包无需 Lua 插件；原 Windows Ctrl+Shift+E 特制展开功能不在本通用包中。用户词典学习与提交历史编码已禁用，不等于第三方客户端完全不保存本地状态。

## 导入与启用

1. 先备份自己现有的 Rime 配置与收藏。解压，将本包的 schema 和 dict YAML 文件复制进客户端的 Rime 用户目录，保持原目录结构。
2. 本包仅附 `default.custom.example.yaml`，不会自动覆盖你已有的 `default.custom.yaml`。参照示例把需要的 schema 条目追加到你现有配置的 `schema_list`，不要复制覆盖其他设置。
3. 使用客户端的“重新部署”功能，等待词典编译完成，再从方案菜单选择上述方案。

| 平台 | 客户端与操作 |
| --- | --- |
| iOS / iPadOS | 仓输入法 Hamster：在文件管理中将方案放入 Rime 目录，或将 ZIP 通过系统分享导入仓；在 RIME 设置执行重新部署，再启用对应键盘。以已安装版本的界面为准。 |
| macOS | 鼠须管 Squirrel：从输入法菜单打开用户文件夹，导入文件与方案列表配置后重新部署。 |
| Linux | 安装 Fcitx5-Rime 或 IBus-Rime，将文件放进对应 Rime 用户数据目录，在输入法配置中启用 Rime 并重新部署；两种前端的数据目录不同，不要混用。 |
| Windows | 小狼毫 Weasel：从托盘菜单打开用户文件夹，导入后重新部署，从方案选单选择。 |
| Android | 同文 Trime：在同文指定的 Rime 用户目录导入并重新部署；根据 Android 版本使用文件选择器或客户端授予的目录权限。 |

## 试打

- 符号 BCDA：AAHA → ○；PBKA → ↗；YBAV → 。；DIAV → 𘬀。
- 七层全集 ABCD：ZABV → 明；YAAA → 가；WVYB → 𗀀。
- 汉字 BCDA：ABVZ → 明；YW BCDA：AAAY → 가；VYBW → 𗀀。
- 实际 Rime 输入使用小写英文字母，示例大写仅便于阅读。

字形能否显示取决于目标应用与客户端字体。此 ZIP 不捆绑字体；罕见字符可能显示方框，但提交的仍是原始 Unicode 字符。此通用包不将不同平台的 UI 或部署行为假装为已经逐机验收。

## 隐私与边界

词典在本机编译和查询，不连接开发者后台。第三方输入法客户端自身的同步、权限和数据保留规则请另行查看。不要把自己后来添加的私人收藏或同步文件打包公开。

隐私政策：https://vrytfmcat.github.io/personal-unicode-shape-input/privacy.html
反馈：https://github.com/vryTfmcat/personal-unicode-shape-input/issues

仓官方导入说明：https://ihsiao.com/apps/hamster/docs/guides/input_schema/
Rime 官方：https://rime.im/
'''

def parse_dictionary(path):
    source = path.read_text(encoding='utf-8-sig')
    end = source.index('\n...')
    start = source.index('---') + 3
    header = yaml.safe_load(source[start:end])
    entries = []
    for line in source[end+4:].splitlines():
        if not line or line.startswith('#'):
            continue
        parts = line.split('\t')
        if len(parts) != 3:
            raise ValueError('Unexpected dictionary row in ' + path.name)
        code, char, weight = parts
        assert re.fullmatch('[a-z]{3,4}', code) and len(char) == 1
        entries.append((code, char, int(weight)))
    return header, entries

def export(rime, baseline, output):
    raw = baseline.read_bytes()
    text = raw.decode('utf-8-sig')
    data = json.loads(re.fullmatch(r'\s*window\.V8_SHAPE_DATA\s*=\s*(\{.*\})\s*;?\s*',text,re.S)[1])
    rows = data['rows']
    assert len(rows) == 84403 and len({r[1] for r in rows}) == 84403
    full = {(r[3].lower(), r[1]) for r in rows}
    abcd = {(code[-1]+code[:-1], ch) for code,ch in full}
    d3 = {(code.lower(), r[1]) for r in rows for code in r[4]}
    names = set()
    queue = list(SCHEMAS)
    tables = {}
    while queue:
        name = queue.pop()
        if name in names:
            continue
        assert re.fullmatch('unicode_shape_v8[a-z_]*', name)
        names.add(name)
        header, entries = parse_dictionary(rime / (name+'.dict.yaml'))
        assert header['name'] == name and header.get('use_preset_vocabulary') is False
        for code, char, weight in entries:
            allowed = abcd if 'abcd' in name else full
            assert (code,char) in (d3 if len(code)==3 else allowed), (name, code, ord(char))
            assert weight >= 0
        tables[name] = (header, entries)
        queue.extend(header.get('import_tables', []))
    def combined(name):
        h, entries = tables[name]
        result = set(entries)
        for child in h.get('import_tables', []): result |= combined(child)
        return result
    all_rows = {(code,ch) for code,ch,_ in combined('unicode_shape_v8_all_abcd')}
    assert all_rows == abcd
    for name,count in [('unicode_shape_v8',37768),('unicode_shape_v8_abcd',37768),
                       ('unicode_shape_v8_z',28056),('unicode_shape_v8_yw',18579)]:
        assert len({char for _,char,_ in combined(name)}) == count
    with tempfile.TemporaryDirectory(prefix='unishape-public-rime-') as temporary:
        stage = Path(temporary)
        for name, (header, entries) in tables.items():
            # No source comments or user metadata are copied into the exported dictionaries.
            keep = {k:header[k] for k in ('name','version','sort','use_preset_vocabulary','columns','import_tables') if k in header}
            content = '---\n' + yaml.safe_dump(keep, allow_unicode=True, sort_keys=False) + '...\n'
            content += ''.join(f'{code}\t{char}\t{weight}\n' for code,char,weight in entries)
            (stage/(name+'.dict.yaml')).write_bytes(content.encode('utf-8'))
        for name in SCHEMAS:
            original = yaml.safe_load((rime/(name+'.schema.yaml')).read_text(encoding='utf-8-sig'))
            clean = {k:original[k] for k in ('schema','switches','engine','speller','translator','menu','ascii_composer','key_binder') if k in original}
            clean['schema'] = {k:original['schema'][k] for k in ('schema_id','name','version')}
            clean['engine']['processors'] = [p for p in clean['engine']['processors'] if not p.startswith('lua_')]
            clean['engine']['filters'] = [p for p in clean['engine'].get('filters', []) if not p.startswith('lua_')]
            (stage/(name+'.schema.yaml')).write_bytes(yaml.safe_dump(clean,allow_unicode=True,sort_keys=False).encode('utf-8'))
        (stage/'README.md').write_bytes(README.encode('utf-8'))
        example = {'patch':{'schema_list':[{'schema':name} for name in SCHEMAS]}}
        (stage/'default.custom.example.yaml').write_bytes(yaml.safe_dump(example,sort_keys=False).encode())
        hashes = {p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in stage.iterdir()}
        manifest = {'format':'unishape-v8-rime-public-v1','characters':84403,
                    'layerCounts':dict(Counter(r[2] for r in rows)), 'schemas':SCHEMAS,
                    'baselineSha256':hashlib.sha256(raw).hexdigest(), 'files':hashes,
                    'personalAliasesIncluded':0,'personalNotesIncluded':0,'luaRequired':False}
        (stage/'manifest.json').write_bytes((json.dumps(manifest,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
        for p in stage.iterdir():
            content = p.read_text(encoding='utf-8')
            assert not re.search(r'''(?i)((?:^|[\s"'=])[a-z]:[\\/]|/Users/|/home/|AppData|BEGIN .*PRIVATE KEY|storePassword|keyPassword)''', content), p.name
            assert p.suffix in ('.yaml','.md','.json')
        output.parent.mkdir(parents=True,exist_ok=True)
        with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
            for p in sorted(stage.iterdir()):
                info=zipfile.ZipInfo(p.name,(2026,12,10,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
                archive.writestr(info,p.read_bytes())
    digest=hashlib.sha256(output.read_bytes()).hexdigest()
    output.with_suffix('.zip.sha256').write_bytes(f'{digest}  {output.name}\n'.encode('utf-8'))
    return {'zip':output.name,'sha256':digest,'bytes':output.stat().st_size,'files':len(hashes)+1,
            'characters':84403,'privateAliases':0,'privateNotes':0,'dictionaryBaselineComparison':'PASS',
            'sourceDictionariesModified':False,'schemaIds':SCHEMAS}

if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--rime-dir',type=Path,required=True)
    parser.add_argument('--baseline-js',type=Path,required=True)
    parser.add_argument('--output',type=Path,default=Path('release/Unicode形符输入法-v8-rime-public.zip'))
    args=parser.parse_args()
    report=export(args.rime_dir,args.baseline_js,args.output)
    args.output.with_name('rime-public-verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps(report,ensure_ascii=True))
