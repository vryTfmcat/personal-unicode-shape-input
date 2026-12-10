"""Scan candidate static assets and the public Rime archive without printing matches."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import zipfile

p = argparse.ArgumentParser()
p.add_argument('--site-dir', type=Path, required=True)
p.add_argument('--zip', type=Path, required=True)
p.add_argument('--report', type=Path, required=True)
a = p.parse_args()
patterns = {
    'absoluteUserPath': re.compile(r'''(?i)(?:[a-z]:[\\/](?:Users|Documents)|/(?:Users|home)/|AppData[\\/])'''),
    'privateKey': re.compile(r'-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----'),
    'credentialAssignment': re.compile(r'''(?i)(?:storePassword|keyPassword|access_token|api_key)\s*[:=]\s*["'][^"']+["']'''),
}
text_suffixes = {'.html', '.js', '.css', '.json', '.svg', '.txt', '.yaml', '.md'}
hits = []
site_files = []
manifest = (a.site_dir/'precache-manifest.js').read_text(encoding='utf-8')
assets = json.loads(manifest.split('=', 1)[1].strip().removesuffix(';'))
assert len(assets) == len(set(assets))
assert not any(any(token in n.lower() for token in ('codebooks', 'user-data', 'personal', '收藏', '备注', '.key', '.p12', '.jks')) for n in assets)
for n in assets + ['sw.js', 'precache-manifest.js']:
    f = a.site_dir/n
    assert f.is_file(), n
    if f.suffix.lower() in text_suffixes:
        text = f.read_text(encoding='utf-8-sig')
        for label, pattern in patterns.items():
            if pattern.search(text): hits.append({'file': n, 'kind': label})
    site_files.append(n)
with zipfile.ZipFile(a.zip) as z:
    assert z.testzip() is None
    names = z.namelist()
    assert len(names) == 23 and all('/' not in n and '\\' not in n for n in names)
    assert all(n.endswith(('.dict.yaml', '.schema.yaml')) or n in ('README.md', 'manifest.json', 'default.custom.example.yaml') for n in names)
    public_manifest = json.loads(z.read('manifest.json'))
    for n in names:
        text = z.read(n).decode('utf-8-sig')
        for label, pattern in patterns.items():
            if pattern.search(text): hits.append({'file': 'rime/'+n, 'kind': label})
assert not hits, hits
report = {'status':'PASS', 'pwaAssetsScanned':len(site_files), 'rimeFilesScanned':len(names),
          'sensitivePathCredentialMatches':0, 'privateFilesCached':False,
          'rimeSha256':hashlib.sha256(a.zip.read_bytes()).hexdigest(),
          'boundary':'Rime entries separately matched against the accepted public v8 baseline; no personal codebooks read or exported.'}
a.report.write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=True))
