"""Build relative PWA metadata/precache from an explicit static-site checkout."""
import argparse
import hashlib
import json
from pathlib import Path
import re
from PIL import Image

def build(site, icon):
    icons = site / 'pwa-icons'
    icons.mkdir(exist_ok=True)
    image = Image.open(icon).convert('RGBA')
    for name, size in [('icon-192.png', 192), ('icon-512.png', 512),
                       ('icon-maskable-512.png', 512), ('apple-touch-icon.png', 180)]:
        image.resize((size, size), Image.Resampling.LANCZOS).save(icons / name)
    manifest = {
        'id': './', 'name': 'Unicode 形符输入法', 'short_name': 'UniShape',
        'description': '离线 Unicode 形符查码与试打工具 · v8 七层 84,403 字',
        'lang': 'zh-CN', 'start_url': './keyboard-text.html', 'scope': './',
        'display': 'standalone', 'background_color': '#0c1614', 'theme_color': '#0c1614',
        'icons': [{'src': 'pwa-icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
                  {'src': 'pwa-icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                  {'src': 'pwa-icons/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]
    }
    (site / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    for html in site.rglob('*.html'):
        if '.git' in html.parts or html.relative_to(site).as_posix() == 'privacy.html':
            continue
        rel = '../' * len(html.parent.relative_to(site).parts)
        text = html.read_text(encoding='utf-8-sig')
        if 'name="apple-mobile-web-app-capable"' not in text:
            meta = f'''  <link rel="manifest" href="{rel}manifest.json">
  <meta name="theme-color" content="#0c1614">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="UniShape">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <link rel="apple-touch-icon" sizes="180x180" href="{rel}pwa-icons/apple-touch-icon.png">
  <script defer src="{rel}pwa-register.js"></script>
'''
            text = text.replace('</head>', meta + '</head>', 1)
            html.write_text(text, encoding='utf-8')
    files = sorted(p for p in site.rglob('*') if p.is_file()
                   and '.git' not in p.parts and p.name not in ('sw.js', 'precache-manifest.js', '.nojekyll')
                   and p.suffix.lower() in ('.html', '.css', '.js', '.json', '.png', '.svg', '.ttf', '.txt', '.woff2'))
    digest = hashlib.sha256()
    for p in files:
        digest.update(p.relative_to(site).as_posix().encode())
        digest.update(p.read_bytes())
    version = '0.2.2-' + digest.hexdigest()[:12]
    (site / 'precache-manifest.js').write_text('self.UNISHAPE_PRECACHE = ' + json.dumps(
        [p.relative_to(site).as_posix() for p in files], ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
    sw = site / 'sw.js'
    source = re.sub(r"const VERSION = '[^']+';", "const VERSION = '" + version + "';", sw.read_text(encoding='utf-8'))
    sw.write_text(source, encoding='utf-8')
    return {'version': version, 'assets': len(files), 'bytes': sum(p.stat().st_size for p in files)}

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--site-dir', type=Path, required=True)
    parser.add_argument('--icon-source', type=Path, required=True)
    args = parser.parse_args()
    print(json.dumps(build(args.site_dir.resolve(), args.icon_source.resolve()), ensure_ascii=True))
