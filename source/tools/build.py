#!/usr/bin/env python3
"""Assemble src/ back into the single-file app.

Usage: python3 tools/build.py [out.html]      (default: dist/index.html)

src/index.template.html            page shell (top bar + the two iframes + hub scripts)
src/<iframe>/index.template.html   skeleton of an embedded page (Day End Report, Deals Tracker)
src/**/style-*.css, script-*.js    every style / script block, in page order
src/manifest.json                  order of pieces and the quote escaping each piece uses
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
INC = re.compile(r'@@INCLUDE:([^@]+)@@')


def read(rel):
    with open(os.path.join(SRC, rel), encoding='utf8', newline='') as f:
        return f.read()


def esc(t, mode):
    t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
    return t.replace("'", '&#x27;') if mode == 'x27' else t


def build_iframe(fr):
    skel = read(fr['skeleton'])
    modes = {b['path']: b['mode'] for b in fr['blocks']}
    out, pos, gi = [], 0, 0
    for m in INC.finditer(skel):
        out.append(esc(skel[pos:m.start()], fr['gap_modes'][gi])); gi += 1
        out.append(esc(read(m.group(1)), modes[m.group(1)]))
        pos = m.end()
    out.append(esc(skel[pos:], fr['gap_modes'][gi])); gi += 1
    assert gi == len(fr['gap_modes']), 'gap count mismatch in ' + fr['name']
    return ''.join(out)


def build():
    man = json.load(open(os.path.join(SRC, 'manifest.json'), encoding='utf8'))
    top = read(man['top']['skeleton'])
    for fr in man['iframes']:
        top = top.replace('@@IFRAME:%s@@' % fr['name'], build_iframe(fr))   # str.replace: no escape surprises
    return INC.sub(lambda m: read(m.group(1)), top)


HEAD_ADD = (
    '<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#000000">\n'
    '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-title" content="Day End"><link rel="apple-touch-icon" href="icon-180.png?v=2"><link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png?v=2"><link rel="icon" type="image/png" sizes="16x16" href="favicon-16.png?v=2"><link rel="shortcut icon" href="favicon.ico?v=2">\n'
    '<script src="config.js"></script>\n'
    '<script>if("serviceWorker"in navigator&&location.protocol!=="file:")addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});</script>\n')


def deploy(outdir):
    """deploy folder: the app + installable-app files + config.js. (dist/index.html itself stays untouched.)"""
    import shutil
    from PIL import Image, ImageDraw
    os.makedirs(outdir, exist_ok=True)
    html = build()
    marker = '</title>\n'
    assert html.count(marker) >= 1
    i = html.index(marker) + len(marker)
    html = html[:i] + HEAD_ADD + html[i:]
    with open(os.path.join(outdir, 'index.html'), 'w', encoding='utf8', newline='') as f:
        f.write(html)
    for n in ('sw.js', 'manifest.webmanifest', 'config.js'):
        dst = os.path.join(outdir, n)
        if n == 'config.js' and (os.path.exists(dst) or '--with-config' not in sys.argv):
            continue                      # Round 48: config.js is NOT shipped any more (it would overwrite the user's saved keys on upload); the app also remembers the keys in the browser
        shutil.copy(os.path.join(ROOT, 'cloud', n), dst)
    if not os.path.exists(os.path.join(ROOT, 'cloud', 'logo.png')): return   # icons already in the site are kept
    # Round 44: the app icon is Abi's own artwork (cloud/logo.png)
    logo = Image.open(os.path.join(ROOT, 'cloud', 'logo.png')).convert('RGB')
    for size, name in ((16, 'favicon-16.png'), (32, 'favicon-32.png'), (48, 'favicon-48.png'), (180, 'icon-180.png'), (192, 'icon-192.png'), (512, 'icon-512.png')):
        logo.resize((size, size), Image.LANCZOS).save(os.path.join(outdir, name), optimize=True)
    mk = Image.new('RGB', (512, 512), (0, 0, 0)); inner = logo.resize((400, 400), Image.LANCZOS); mk.paste(inner, (56, 56))   # maskable: keep the art inside the safe zone
    mk.save(os.path.join(outdir, 'icon-maskable-512.png'), optimize=True)
    logo.resize((48, 48), Image.LANCZOS).save(os.path.join(outdir, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
    shutil.copy(os.path.join(ROOT, 'cloud', 'schema.sql'), os.path.join(outdir, 'schema.sql'))
    print('deploy folder', outdir)


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--deploy':
        deploy(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'deploy'))
        sys.exit(0)
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'dist', 'index.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    data = build()
    if '--nocloud' not in sys.argv and out.replace('\\','/').endswith('dist/index.html') and '</title>\n' in data:   # Round 51: the test copy never asks to sign in (the cloud keys are built in now); the deploy copy does
        i = data.index('</title>\n') + len('</title>\n'); data = data[:i] + '<script>window.CLOUD_CONFIG={disabled:true};</script>\n' + data[i:]
    with open(out, 'w', encoding='utf8', newline='') as f:
        f.write(data)
    print('built', out, len(data.encode('utf8')), 'bytes')
