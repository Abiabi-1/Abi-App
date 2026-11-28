#!/usr/bin/env python3
"""Generates the Round 11 files that embed your artwork crops (tools/assets/*.jpg) as data URIs."""
import base64, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def uri(n): return 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(R, 'tools', 'assets', n), 'rb').read()).decode()
def rd(p): return open(os.path.join(R, p), encoding='utf8').read()
def wr(p, t): open(os.path.join(R, p), 'w', encoding='utf8').write(t)
import json, urllib.parse
IC = json.load(open(os.path.join(R, 'tools', 'icons.json')))
def mask(d): return 'url("data:image/svg+xml,' + urllib.parse.quote("<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><path d='" + d + "'/></svg>", safe="/:=' ") .replace(' ', '%20') + '")'
ICOCSS = '\n/* Round 12: one simple icon set for every section */\n'
for sel, k in (('#dashView :is(.tc-head,.ld-head,.an-head)', 'dashboard'), ('#analyticsView :is(.tc-head,.ld-head,.an-head)', 'analytics'), ('#dealsView :is(.tc-head,.ld-head,.an-head)', 'dealboard'), ('#lostView :is(.tc-head,.ld-head,.an-head)', 'lost'), ('#ticketsView :is(.tc-head,.ld-head,.an-head)', 'tickets')):
    ICOCSS += 'html body %s{--dv-ico:%s}\n' % (sel, mask(IC[k]))
ICOCSS += 'html body .dv-logo.crm{--dv-ico:%s}\nhtml body #tasksView .tk-top>div:first-child{--dv-ico:%s}\n' % (mask(IC['crm']), mask(IC['tasks']))
core = rd('tools/moon.core.js').replace('@@MOON@@', uri('moon.jpg'))
wr('src/hub/style-09-hubspot.css', (rd('tools/style09.tpl.css') + ICOCSS).replace('@@FIL@@', uri('fil.jpg')).replace('@@GLY@@', uri('glyph.jpg')))
wr('src/hub/script-28-hubspot.js', rd('tools/script28.tpl.js'))
wr('src/hub/script-29-moon.js', rd('tools/script29.tpl.js').replace('@@CORE@@', core))
wr('src/fDay/script-12-moon.js', rd('tools/script12moon.tpl.js').replace('@@CORE@@', core))
T = rd('tools/tex_iframe.tpl.css').replace('@@FIL@@', uri('fil.jpg')).replace('@@GLY@@', uri('glyph.jpg'))
wr('src/fDay/style-11-tex.css', T.replace('@@BOX@@', '.date-pill,.day-card,.hour-block,.section,.report-card,.stat-tile,.act-tile,.act-row,.qa-panel,.card'))
wr('src/fDeals/style-11-tex.css', T.replace('@@BOX@@', '.day-card,.deals-card,.form,.stat-tile,.report-card,.card,.section'))
D = json.load(open(os.path.join(R, 'tools', 'palette_defaults.json')))
def hx(c): return '#%02x%02x%02x' % tuple(c)
P0 = rd('tools/palette0.tpl.css')
for i in range(5): P0 = P0.replace('@@T%dH@@' % i, hx(D[str(i)])).replace('@@T%d@@' % i, ','.join(map(str, D[str(i)])))
for f in ('hub', 'fDay', 'fDeals'): wr('src/%s/style-00-palette.css' % f, P0)
wr('src/hub/script-31-palette.js', rd('tools/script31.tpl.js').replace('@@FIL@@', uri('fil.jpg')).replace('@@GLY@@', uri('glyph.jpg')).replace('@@MOON@@', uri('moon.jpg')).replace('@@DEFAULTS@@', json.dumps([D[str(i)] for i in range(5)])))
print('assets written')

# Round 29: Maldives phone format (same script in the hub and both frames)
PF = rd('tools/phonefmt.tpl.js')
wr('src/hub/script-43-phonefmt.js', PF)
wr('src/fDay/script-16-phonefmt.js', PF)
wr('src/fDeals/script-11-phonefmt.js', PF)
HS = rd('tools/hscroll.tpl.js')
wr('src/hub/script-45-hscroll.js', HS)
wr('src/fDay/script-18-hscroll.js', HS)
wr('src/fDeals/script-13-hscroll.js', HS)
SN = rd('tools/snippets.tpl.js')
wr('src/hub/script-46-snippets.js', SN)
wr('src/fDay/script-19-snippets.js', SN)
wr('src/fDeals/script-14-snippets.js', SN)

# Round 37: typing helper (same script in the hub and both frames)
TY = rd('tools/typing37.tpl.js')
wr('src/hub/script-62-typing.js', TY)
wr('src/fDay/script-20-typing.js', TY)
wr('src/fDeals/script-16-typing.js', TY)

# Round 39: moon hold (hub + Day End frame)
MH = rd('tools/moonhold.tpl.js')
wr('src/hub/script-63-moonhold.js', MH)
wr('src/fDay/script-22-moonhold.js', MH)

# Round 39: shared quick notes / templates / Contact row for Won Deals and the hub record note box
QN = rd('tools/qn39.tpl.js')
wr('src/hub/script-64-qn39.js', QN)
wr('src/fDeals/script-17-qn39.js', QN)

# Round 40: glass scrollbars in all three documents
G = rd('tools/glass40.tpl.css')
wr('src/hub/style-15-glass.css', G)
wr('src/fDay/style-13-glass.css', G)
wr('src/fDeals/style-13-glass.css', G)

# Round 41: entry helpers for Day End + Won Deals
E41 = rd('tools/entry41.tpl.js')
wr('src/fDay/script-23-entry41.js', E41)
wr('src/fDeals/script-18-entry41.js', E41)

# Round 47: privacy layer (same script in the hub and both frames, first thing that runs)
PR = rd('tools/privacy.tpl.js')
wr('src/hub/script-70-privacy.js', PR)
wr('src/fDay/script-26-privacy.js', PR)
wr('src/fDeals/script-19-privacy.js', PR)

# Round 55: HubSpot link helper (clean ?taskId, same-deal matching) – after the privacy layer in all three documents
L55 = rd('tools/links55.tpl.js')
wr('src/hub/script-74-links55.js', L55)
wr('src/fDay/script-28-links55.js', L55)
wr('src/fDeals/script-21-links55.js', L55)

# Round 47: calm watcher layer (same script in the hub and both frames, runs before everything else)
CALM = rd('tools/calm.tpl.js')
wr('src/hub/script-71-calm.js', CALM)
wr('src/fDay/script-27-calm.js', CALM)
wr('src/fDeals/script-20-calm.js', CALM)

# Round 47: theme fixes (same CSS in the hub and both frames)
TH = rd('tools/theme47.tpl.css')
wr('src/hub/style-16-theme47.css', TH)
wr('src/fDay/style-15-theme47.css', TH)
wr('src/fDeals/style-14-theme47.css', TH)
