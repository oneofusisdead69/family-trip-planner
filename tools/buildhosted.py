#!/usr/bin/env python3
"""Build the self-hosted planner (GitHub Pages + Firebase) into hosted/dist/.

Run from anywhere:  python3 tools/buildhosted.py
Idempotent: hosted/dist and hosted/build are rebuilt from scratch every time.

Outputs
  hosted/dist/                 the static site for GitHub Pages
    index.html                 root index.html + config/codec/shim script tags before the app script,
                               and the app's '/_blob/' photo prefix rewritten to 'data:,_blob/'
    config.js, fvp-codec.js, firebase-shim.js, import-data.html, 404.html, .nojekyll
    pc/                        postcards
    libdocs/                   lib-<slug>.json, libx-<slug>.json, libx-index.json ({slug: libx doc})
  hosted/build/firestore.rules, hosted/build/storage.rules   rules with the owner email filled in
  hosted/functions/.env        OWNER_EMAIL and DAILY_CAP for the Cloud Function
  hosted/.firebaserc           default project from config.js
"""
import glob
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOSTED = os.path.join(ROOT, 'hosted')
DIST = os.path.join(HOSTED, 'dist')
BUILD = os.path.join(HOSTED, 'build')


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)


def load_config():
    src = read(os.path.join(HOSTED, 'config.js'))
    a, z = src.index('{'), src.rindex('}')
    cfg = json.loads(src[a:z + 1])
    # CI fills in the Firebase web-app settings it read from the project (tools/firebase_setup.sh).
    web = os.environ.get('FIREBASE_WEB_CONFIG', '').strip()
    if web:
        w = json.loads(web)
        cfg['firebase'] = {k: w[k] for k in ('apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId') if w.get(k)}
    for k in ('ownerEmail', 'firebase'):
        if k not in cfg:
            sys.exit(f'hosted/config.js: missing "{k}"')
    return cfg


def build_version(cfg):
    # Changes whenever the scripts or settings change, so phones never keep an old copy (Cloudflare caches scripts for hours).
    import hashlib
    h = hashlib.sha256(json.dumps(cfg, sort_keys=True).encode())
    for f in ('fvp-codec.js', 'firebase-shim.js', 'import-data.html'):
        h.update(read(os.path.join(HOSTED, f)).encode())
    h.update(read(os.path.join(ROOT, 'index.html')).encode())
    return h.hexdigest()[:10]


def build_index(cfg):
    html = read(os.path.join(ROOT, 'index.html'))
    # The app script is the only bare <script> tag.
    bare = [m.start() for m in re.finditer(r'<script>', html)]
    if len(bare) != 1:
        sys.exit(f'expected exactly one bare <script> in index.html, found {len(bare)}')
    v = build_version(cfg)
    tags = (f'<script src="config.js?v={v}"></script>\n'
            f'<script src="fvp-codec.js?v={v}"></script>\n'
            f'<script src="firebase-shim.js?v={v}"></script>\n')
    html = html[:bare[0]] + tags + html[bare[0]:]
    # Photos: '/_blob/<id>' -> 'data:,_blob/<id>' (no network request); the shim swaps in the Storage URL.
    n_blob = html.count('/_blob/')
    if n_blob == 0:
        print('warning: no /_blob/ references found in index.html (photo display may need a new rewrite)')
    html = html.replace('/_blob/', 'data:,_blob/')
    html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">', 1)
    write(os.path.join(DIST, 'index.html'), html)
    return n_blob


def build_libdocs():
    src = os.path.join(ROOT, 'libdocs')
    out = os.path.join(DIST, 'libdocs')
    os.makedirs(out)
    index = {}
    for p in sorted(glob.glob(os.path.join(src, 'lib*-*.json'))):
        name = os.path.basename(p)
        shutil.copyfile(p, os.path.join(out, name))
        if name.startswith('libx-'):
            index[name[len('libx-'):-len('.json')]] = json.loads(read(p))
    write(os.path.join(out, 'libx-index.json'), json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    return len(index), len(glob.glob(os.path.join(out, 'lib-*.json')))


NOT_FOUND = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#e6d7bb;color:#2d2a26;font:17px/1.5 system-ui,sans-serif}
main{background:#fffdf7;padding:26px;border-radius:4px;box-shadow:0 6px 18px rgba(0,0,0,.18);max-width:380px;transform:rotate(-1deg)}
h1{font-family:Caveat,cursive,serif;font-size:38px;margin:0 0 6px}a{font-weight:700}</style></head>
<body><main><h1>Wrong turn</h1><p>This page does not exist.</p><p><a id="home" href="./">Open the family planner</a></p></main>
<script>/* project sites live under /<repo>/: point the link there */
var s=location.pathname.split('/').filter(Boolean);if(location.hostname.endsWith('github.io')&&s.length)document.getElementById('home').href='/'+s[0]+'/';</script>
</body></html>
"""


REDIRECT = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Family vacation planner</title><meta http-equiv="refresh" content="0;url=__URL__">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#efe3c8;font:18px/1.5 system-ui,sans-serif;color:#2c2620;text-align:center;padding:24px}a{color:#c23b6b;font-weight:700}</style>
</head><body><p>Opening the family vacation planner&hellip;<br><a href="__URL__">Tap here if it doesn't open</a></p>
<script>location.replace(document.querySelector('a').href)</script></body></html>
"""


def html_escape(v):
    import html
    return html.escape(v, quote=True)


def main():
    cfg = load_config()
    # The organizer's email comes from the OWNER_EMAIL environment variable (a GitHub secret), so it never
    # appears in the public repository or site; config.js may hold one for local builds only.
    owner = (os.environ.get('OWNER_EMAIL') or cfg.get('ownerEmail') or '').strip().lower()
    project = cfg['firebase'].get('projectId', '')
    placeholder = not owner or 'fill_me' in owner or 'FILL_ME' in json.dumps(cfg['firebase'])
    if not owner:
        owner = 'fill_me_owner@example.com'

    for d in (DIST, BUILD):
        shutil.rmtree(d, ignore_errors=True)
        os.makedirs(d)

    n_blob = build_index(cfg)
    for f in ('fvp-codec.js', 'firebase-shim.js'):
        shutil.copyfile(os.path.join(HOSTED, f), os.path.join(DIST, f))
    v = build_version(cfg)
    write(os.path.join(DIST, 'import-data.html'), re.sub(r'src="(config|fvp-codec)\.js"', lambda m: f'src="{m.group(1)}.js?v={v}"', read(os.path.join(HOSTED, 'import-data.html'))))
    # Public config: the organizer's email is replaced by its SHA-256.
    import hashlib
    pub = {k: v for k, v in cfg.items() if k != 'ownerEmail'}
    pub['ownerHash'] = hashlib.sha256(owner.encode()).hexdigest()
    if os.environ.get('FVP_TEST_KEEP_EMAIL'):
        pub['ownerEmail'] = owner
    write(os.path.join(DIST, 'config.js'), '// Built by tools/buildhosted.py from hosted/config.js\nwindow.FVP_CONFIG = ' + json.dumps(pub, indent=2) + ';\n')
    shutil.copytree(os.path.join(ROOT, 'pc'), os.path.join(DIST, 'pc'))
    n_libx, n_lib = build_libdocs()
    write(os.path.join(DIST, '404.html'), NOT_FOUND)
    write(os.path.join(DIST, '.nojekyll'), '')

    # Rules and function settings with the owner filled in.
    if not re.fullmatch(r"[^'\\\s]+@[^'\\\s]+", owner):
        sys.exit('ownerEmail / OWNER_EMAIL is not a valid email address')
    for name in ('firestore.rules', 'storage.rules'):
        write(os.path.join(BUILD, name), read(os.path.join(HOSTED, name)).replace('__OWNER_EMAIL__', owner))
    write(os.path.join(HOSTED, 'functions', '.env'),
          f'# Written by tools/buildhosted.py from hosted/config.js\nOWNER_EMAIL={owner}\nDAILY_CAP={int(cfg.get("dailyClaudeCap", 15))}\n')
    write(os.path.join(HOSTED, '.firebaserc'), json.dumps({'projects': {'default': project}}, indent=2) + '\n')

    print(f'built {os.path.relpath(DIST, ROOT)}: index.html ({n_blob} photo refs rewritten), '
          f'{n_lib} lib docs, {n_libx} libx docs, {len(os.listdir(os.path.join(DIST, "pc")))} postcards')
    print(f'rules for owner {"(not set)" if owner.startswith("fill_me") else "(set, hidden)"}; firebase project {project or "(none)"}')
    if (placeholder or not cfg.get('live')) and cfg.get('untilReadyUrl') and not os.environ.get('FVP_NO_REDIRECT'):
        # Not set up yet: send visitors (and the printed QR code) to the current planner instead.
        shutil.copyfile(os.path.join(DIST, 'index.html'), os.path.join(DIST, 'app-preview.html'))
        write(os.path.join(DIST, 'index.html'), REDIRECT.replace('__URL__', html_escape(cfg['untilReadyUrl'])))
        print(f'note: not live yet, so index.html forwards to {cfg["untilReadyUrl"]} (full build at app-preview.html)')
    elif placeholder:
        print('note: hosted/config.js still has FILL_ME placeholders; the site will show "Almost there" until they are filled in')


if __name__ == '__main__':
    main()
