#!/usr/bin/env python3
"""One-time (idempotent) pass: brand-red colours in source -> palette variables (--t0..--t4, with -rgb versions).
Semantic reds (lost / overdue / error) are left alone. Writes tools/palette_defaults.json (the default token values)."""
import re, glob, json, colorsys, os, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEM_HEX = {'f87171', 'ef5b5b', 'e5484d', 'ff6b6b', 'c0392b', 'ef4444', 'dc2626', 'b91c1c'}
SEM_RGB = {(248, 113, 113), (239, 91, 91), (229, 72, 77), (255, 107, 107), (192, 57, 43)}
def hsl(r, g, b): h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255); return h * 360, s, l
def is_brand(r, g, b):
    if (r, g, b) in SEM_RGB: return False
    h, s, l = hsl(r, g, b)
    return (h <= 14 or h >= 345) and s >= 0.5 and r >= 90 and r > g * 1.7 and r > b * 1.5
def cls(r, g, b):
    l = hsl(r, g, b)[2]
    return 0 if l < 0.20 else 3 if l < 0.36 else 1 if l < 0.58 else 2 if l < 0.72 else 4
acc = collections.defaultdict(list)
FILES = [f for f in glob.glob(os.path.join(R, 'src/**/*.css'), recursive=True) + glob.glob(os.path.join(R, 'src/**/*.js'), recursive=True) + glob.glob(os.path.join(R, 'src/**/*.html'), recursive=True) + [os.path.join(R, 'tools/style09.tpl.css'), os.path.join(R, 'tools/tex_iframe.tpl.css'), os.path.join(R, 'tools/script28.tpl.js'), os.path.join(R, 'tools/script29.tpl.js'), os.path.join(R, 'tools/script12moon.tpl.js')]]
GEN = {'src/hub/style-09-hubspot.css', 'src/hub/script-28-hubspot.js', 'src/hub/script-29-moon.js', 'src/fDay/script-12-moon.js', 'src/fDay/style-11-tex.css', 'src/fDeals/style-11-tex.css'}
SKIP = GEN | {'src/hub/script-30-record.js.bak'}
DATA = re.compile(r'url\(\s*["\']?data:[^)]*\)', re.I)
RGBA = re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([^)]*))?\)')
HEX = re.compile(r'(?<![&\w%])#([0-9a-fA-F]{6})\b')
def process(text, count=None):
    spans = [(m.start(), m.end()) for m in DATA.finditer(text)]
    def masked(i): return any(a <= i < b for a, b in spans)
    def rg(m):
        if masked(m.start()): return m.group(0)
        r, g, b = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if not is_brand(r, g, b): return m.group(0)
        c = cls(r, g, b); acc[c].append((r, g, b))
        a = m.group(4)
        return 'rgba(var(--t%d-rgb),%s)' % (c, a.strip()) if a is not None else 'rgb(var(--t%d-rgb))' % c
    def hx(m):
        if masked(m.start()): return m.group(0)
        h = m.group(1); r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
        if h.lower() in SEM_HEX or not is_brand(r, g, b): return m.group(0)
        c = cls(r, g, b); acc[c].append((r, g, b)); return 'var(--t%d)' % c
    t = RGBA.sub(rg, text); t = HEX.sub(hx, t)
    # text on a brand-coloured button: use the palette's "on" colour (dark on fluorescent yellow)
    def blk(m):
        b = m.group(0)
        if re.search(r'background[^;{}]*var\(--(t[0-4]|btn1|btn2|accent2?)\b', b) and re.search(r'(?<![-\w])color\s*:\s*(#fff|#ffffff|white)\b', b):
            b = re.sub(r'((?<![-\w])color\s*:\s*)(#fff|#ffffff|white)\b', r'\1var(--on-t,#fff)', b)
        return b
    return re.sub(r'\{[^{}]*\}', blk, t)
changed = 0
for f in sorted(set(FILES)):
    rel = os.path.relpath(f, R)
    if rel in SKIP or not os.path.exists(f): continue
    s = open(f, encoding='utf8').read(); n = process(s)
    if n != s: open(f, 'w', encoding='utf8').write(n); changed += 1; print('palettized', rel)
print('files changed', changed)
# default token values (averages of what was replaced; keep earlier values if this run found nothing)
p = os.path.join(R, 'tools', 'palette_defaults.json')
d = json.load(open(p)) if os.path.exists(p) else {}
for c, v in acc.items():
    if v: d[str(c)] = [round(sum(x[i] for x in v) / len(v)) for i in range(3)]
d.setdefault('0', [110, 8, 22]); d.setdefault('3', [140, 12, 30]); d.setdefault('1', [229, 48, 63]); d.setdefault('2', [255, 98, 112]); d.setdefault('4', [255, 138, 149])
json.dump(d, open(p, 'w'))
print(d)
