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


def _tr_sel(sel):
    """same rules as scopeCss() in src/hub/script-00-vframe.js: html / :root -> .vf-html, body -> .vf-body"""
    sel = re.sub(r'(^|[\s>+~,(])(?:html|:root)(?![\w-])', r'\1.vf-html', sel)
    sel = re.sub(r'(^|[^\w.#-])body(?![\w-])', r'\1.vf-body', sel)
    sel = re.sub(r'(^|,)(\s*)(\[data-(?:theme|pal|calm)[^\]]*\])', lambda m: m.group(1) + m.group(2) + '.vf-html' + m.group(3), sel)
    return sel


def scope_css(css):
    out, pos = [], 0
    for m in re.finditer(r'/\*[\s\S]*?\*/|[{}]|"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'', css):
        tok = m.group(0)
        if tok[0] in '/"\'': continue
        chunk = css[pos:m.start()]
        if tok == '{':
            clean = re.sub(r'/\*[\s\S]*?\*/', '', chunk)
            k = max(clean.rfind(';'), clean.rfind('}'))
            head, sel = (clean[:k + 1], clean[k + 1:]) if k >= 0 else ('', clean)
            out.append(head + (sel if re.match(r'^\s*@', sel) else _tr_sel(sel)) + '{')
        else:
            out.append(re.sub(r'/\*[\s\S]*?\*/', '', chunk) + '}')
        pos = m.end()
    out.append(css[pos:])
    return ''.join(out)


def build_vframe(fr):
    """Round 64 (one whole app): a section that used to be an embedded page becomes data (its HTML + CSS) and code that
    runs in the main page (see src/hub/script-00-vframe.js). Returns (data_json_script, code_script)."""
    import subprocess
    skel = INC.sub(lambda m: read(m.group(1)), read(fr['skeleton']))
    attrs = lambda t: dict((a, (v1 if v1 is not None else v2)) for a, v1, v2 in re.findall(r'([\w:-]+)(?:="([^"]*)"|=\'([^\']*)\')?', t) if a)
    mh = re.search(r'<html([^>]*)>', skel, re.I); html_attrs = {k: (v or '') for k, v in attrs(mh.group(1)).items()} if mh else {}
    hb = skel.split('<body', 1)
    head, rest = hb[0], '<body' + hb[1]
    mb = re.match(r'<body([^>]*)>', rest, re.I); body_attrs = {k: (v or '') for k, v in attrs(mb.group(1)).items()} if mb else {}
    body = rest[mb.end():]
    body = re.sub(r'</body>\s*</html>\s*$', '', body.strip(), flags=re.I)
    css, scripts = [], []
    def take(m):
        tag_attrs, inner = m.group(1), m.group(2)
        if re.search(r'type=["\'](?!text/javascript)', tag_attrs): return m.group(0)
        scripts.append(inner)
        mid = re.search(r'id="([^"]+)"', tag_attrs)
        return '<script type="text/x-vf"%s></script>' % (' id="%s"' % mid.group(1) if mid else '')
    head = re.sub(r'<script([^>]*)>([\s\S]*?)</script>', take, head)
    for m in re.finditer(r'<style([^>]*)>([\s\S]*?)</style>', head): css.append(m.group(2))
    body = re.sub(r'<script([^>]*)>([\s\S]*?)</script>', take, body)
    # body <style> blocks stay in place (they are scoped at run time)
    prep = subprocess.run(['node', os.path.join(ROOT, 'tools', 'vframe_prep.js')], input=json.dumps({'scripts': scripts}).encode(), capture_output=True)
    if prep.returncode: raise SystemExit(prep.stderr.decode())
    res = json.loads(prep.stdout)
    data = {'css': scope_css('\n'.join(css)), 'cssScoped': True, 'html': body, 'htmlAttrs': html_attrs, 'bodyAttrs': body_attrs, 'names': res['names']}
    js_data = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    data_tag = '<script type="application/json" id="vfData-%s">%s</script>' % (fr['name'], js_data)
    code = '\n;\n'.join(res['code'])
    assert '</script' not in code.lower(), 'a script of ' + fr['name'] + ' contains </script'
    code_tag = ('<script>(window.__vfCode = window.__vfCode || {})[%s] = function (__W, __D, __X) {\nwith (__W) {\n%s\n;__X.ev = function (__s) { return eval(__s); };\n}\n};</script>'
                % (json.dumps(fr['name']), code))
    return data_tag, code_tag


def build():
    man = json.load(open(os.path.join(SRC, 'manifest.json'), encoding='utf8'))
    top = read(man['top']['skeleton'])
    tail = []
    for fr in man['iframes']:
        if '@@VFRAME:%s@@' % fr['name'] in top:
            data_tag, code_tag = build_vframe(fr)
            top = top.replace('@@VFRAME:%s@@' % fr['name'], '')
            tail += [data_tag, code_tag]
        else:
            top = top.replace('@@IFRAME:%s@@' % fr['name'], build_iframe(fr))   # str.replace: no escape surprises
    top = top.replace('@@VFRAME_CODE@@', '\n'.join(tail))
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
    # Round 44: the app icon is Abi's own artwork (cloud/logo.png)
    if not os.path.exists(os.path.join(ROOT, 'cloud', 'logo.png')):   # Round 64: the icons already in the site are kept
        return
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
