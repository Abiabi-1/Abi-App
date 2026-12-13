#!/usr/bin/env python3
"""Assemble src/ back into the single-file app.

Usage: python3 tools/build.py [out.html]      (default: dist/index.html)

src/index.template.html            page shell (top bar + the two iframes + hub scripts)
src/<iframe>/index.template.html   skeleton of an embedded page (Day End Report, Deals Tracker)
src/**/style-*.css, script-*.js    every style / script block, in page order
src/manifest.json                  order of pieces and the quote escaping each piece uses
"""
import json
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
INC = re.compile(r'@@INCLUDE:([^@]+)@@')


def read(rel):
    with open(os.path.join(SRC, rel), encoding='utf8', newline='') as f:
        t = f.read()
    if '@@MOONSRC@@' in t:   # R191: the phone moon uses the same artwork as the Day End moon
        import re as _re
        src = open(os.path.join(SRC, 'fDay', 'script-12-moon.js'), encoding='utf-8').read()
        mm = _re.search(r"'(data:image/jpeg;base64,[A-Za-z0-9+/=]+)'", src)
        t = t.replace('@@MOONSRC@@', mm.group(1) if mm else '')
    return t


def esc(t, mode):
    t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
    return t.replace("'", '&#x27;') if mode == 'x27' else t


FRAME_SHIM = '<script>try{parent.__hubKV&&parent.__hubKV.install(window)}catch(e){}</script>'   # Round 135: the frame's localStorage spills to IndexedDB like the hub's


def build_iframe(fr):
    skel = read(fr['skeleton'])
    skel = skel.replace('<head>', '<head>' + FRAME_SHIM, 1)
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
    # Round 135: every inline app script waits for window.__hubGo (runs them in order, after the spilled data is back); the two pages load after it
    # calm / privacy / links scripts read no saved data and must run at parse time (delaying them started a re-draw storm), so they stay ungated
    top = re.sub(r'<script((?:\s+id="[^"]*")?)>(?!window\.__r88e=|@@INCLUDE:hub/script-7[014]-)', r'<script type="text/hub-gate"\1>', top)   # also the ones with an id: left ungated they ran at parse time, before the gated ones they wrap
    top = top.replace(' srcdoc="@@IFRAME:', ' data-srcdoc="@@IFRAME:')
    top = top.replace('<head>', '<head>\n<script>' + read('hub/shim-idb.js') + '</script>', 1)
    top = top.replace('</body>', '<script>window.__hubGo&&window.__hubGo()</script>\n</body>', 1) if '</body>' in top else top
    for fr in man['iframes']:
        top = top.replace('@@IFRAME:%s@@' % fr['name'], build_iframe(fr))   # str.replace: no escape surprises
    return INC.sub(lambda m: read(m.group(1)), top)



def _r152_css():
    import re as _re
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'fDay', 'script-12-moon.js'), encoding='utf-8').read()
    m = _re.search(r"'(data:image/jpeg;base64,[A-Za-z0-9+/=]+)'", src)
    img = m.group(1) if m else ''
    # R152: opening screen = the Day End moon (same artwork, blood-red glow) on pure black; the phase fills with real loading steps (--r152p 0..1)
    import random as _rd
    rr = _rd.Random(168)
    stars = []
    # R168: stars around the moon (fixed spots, mostly close) + two drifting tiles of far stars
    for i in range(46):
        ang = rr.random() * 6.2832; dist = 85 + rr.random() * 300 * (rr.random() ** 1.2)
        import math as _m
        x = int(_m.cos(ang) * dist); y = int(_m.sin(ang) * dist * 0.8); sz = 1.3 + rr.random() * 1.9
        col = '255,255,255' if i % 3 else '255,170,180'
        stars.append('radial-gradient(%.1fpx %.1fpx at calc(50%% + %dpx) calc(46%% + %dpx),rgba(%s,.95),rgba(%s,0) 100%%)' % (sz, sz, x, y, col, col))
    tiles = []
    for (T, n) in ((240, 7), (330, 6)):
        for i in range(n):
            sz = 0.9 + rr.random() * 1.3
            tiles.append('radial-gradient(%.1fpx %.1fpx at %dpx %dpx,rgba(255,235,238,.9),rgba(255,235,238,0) 100%%)' % (sz, sz, rr.randint(5, T - 5), rr.randint(5, T - 5)))
    nF, nA = len(stars), 7
    bg = ','.join(stars + tiles)
    size = ','.join(['100% 100%'] * nF + ['240px 240px'] * 7 + ['330px 330px'] * 6)
    pos0 = ','.join(['0 0'] * (nF + 13))
    pos1 = ','.join(['0 0'] * nF + ['-240px 240px'] * 7 + ['330px -330px'] * 6)
    sky = ('html:not(.r128-ready)::before{background-color:#000;background-image:' + bg + ';background-size:' + size + ';background-repeat:no-repeat,' + ','.join(['no-repeat'] * (nF - 1)) + ',' + ','.join(['repeat'] * 13) + '}'
      '#r170ld{position:fixed;inset:0;z-index:2147483646;pointer-events:none;overflow:hidden}html.r128-ready #r170ld{display:none}'
      '#r170ld i{position:absolute;border-radius:50%;background:#fff;opacity:clamp(0,calc((var(--r152s,0.04) - var(--k,0))*30),1);transition:opacity 1s}'
      '#r170ld b{display:block;width:100%;height:100%;border-radius:50%;background:inherit;box-shadow:0 0 6px rgba(255,200,208,.9);opacity:0;animation:r170ld var(--d,4s) ease-in-out infinite;animation-delay:var(--l,0s)}'
      '@keyframes r170ld{0%,100%{opacity:0}35%,60%{opacity:1}}'
      '@media (prefers-reduced-motion:reduce){#r170ld b{animation:none;opacity:.7}}')
    r256 = ('#r256s{position:fixed;inset:0;z-index:2147483646;pointer-events:none;overflow:hidden}html.r128-ready #r256s{display:none}'
      '#r256s div{position:absolute;left:50%;top:46%;border-radius:50%;will-change:transform}'
      '#r170ld{overflow:visible}html.r256-on:not(.r128-ready)::before{background-image:none}'
      '#r256{--H:calc(var(--S)*.27);--W:calc(var(--H)*.7857);--Ro:calc(var(--S)*.8);position:fixed;left:50%;top:46%;width:0;height:0;z-index:2147483647;pointer-events:none}'
      'html.r128-ready #r256{opacity:0;transition:opacity .35s ease}'
      '#r256 .o{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}'
      '#r256 .tr{position:absolute;display:block;left:calc(var(--Ro)*-1 - 2px);top:calc(var(--Ro)*-1 - 2px);width:calc(var(--Ro)*2 + 4px);height:calc(var(--Ro)*2 + 4px);border-radius:50%;opacity:0;'
      'background:conic-gradient(from 280deg,rgba(255,60,80,0),rgba(255,70,90,.5) 66deg,rgba(255,225,228,.9) 79deg,rgba(255,225,228,0) 79.5deg,rgba(255,60,80,0));'
      '-webkit-mask:radial-gradient(closest-side,transparent calc(100% - 4px),#000 calc(100% - 3px),#000 calc(100% - 1px),transparent 100%);mask:radial-gradient(closest-side,transparent calc(100% - 4px),#000 calc(100% - 3px),#000 calc(100% - 1px),transparent 100%)}'
      '#r256 .r{position:absolute;left:calc(var(--W)*-.5);top:calc(var(--H)*-.5);width:var(--W);height:var(--H);opacity:0;transform:translateY(calc(var(--Ro)*-1)) rotate(90deg);will-change:transform,opacity}'
      '#r256 .r svg{display:block;overflow:visible;filter:drop-shadow(0 0 6px rgba(255,60,80,.45))}'
      '#r256 .w{opacity:.55}#r256.lit .w{opacity:1;transition:opacity .4s}'
      '#r256 .f{position:absolute;left:25%;top:95%;width:50%;height:62%;transform-origin:50% 0;will-change:transform}'
      '#r256 .f::before{content:"";position:absolute;inset:-30% -80% -10%;background:radial-gradient(closest-side,rgba(255,70,60,.5),rgba(255,70,60,0))}'
      '#r256 .f i{position:absolute;inset:0;display:block;border-radius:50% 50% 50% 50%/18% 18% 82% 82%;transform-origin:50% 0;animation:r256fl .11s ease-in-out infinite alternate;'
      'background:radial-gradient(ellipse 60% 70% at 50% 18%,#fff 0,#ffe9a8 22%,#ff8a3d 52%,rgba(255,40,60,.85) 78%,rgba(255,40,60,0) 100%)}'
      '@keyframes r256fl{from{transform:scaleY(.82) scaleX(.94)}to{transform:scaleY(1.12) scaleX(1.04)}}'
      '#r256 .d{position:absolute;display:block;left:-7px;top:calc(var(--S)*-.5 - 5px);width:14px;height:9px;border-radius:50%;opacity:0;background:radial-gradient(closest-side,rgba(255,215,220,.85),rgba(255,215,220,0))}'
      '@keyframes r256Fl{0%{filter:brightness(1)}30%{filter:brightness(1.5) saturate(1.2)}100%{filter:brightness(1)}}'
      '@media (prefers-reduced-motion:no-preference){html.r256-td:not(.r128-ready)::after{animation:r152pu 2.6s ease-in-out infinite,r256Fl .9s ease-out 1}}'
      '@media (prefers-reduced-motion:reduce){#r256 .f i{animation:none}}')
    css = ('@property --r152p{syntax:"<number>";inherits:false;initial-value:0.04}'
      'html{--r152p:0.04;--S:clamp(150px,44vmin,280px);transition:--r152p .9s ease-out}'
      'html:not(.r128-ready)::before{content:"";position:fixed;inset:0;z-index:2147483646;background:#000;pointer-events:auto}'
      'html:not(.r128-ready)::after,html.r128-ready::after{content:"";position:fixed;left:50%;top:46%;width:var(--S);height:var(--S);margin:calc(var(--S)/-2) 0 0 calc(var(--S)/-2);border-radius:50%;z-index:2147483646;pointer-events:none;'
      'background:radial-gradient(circle calc(var(--S)*.5833) at calc(var(--S)*(.5 - 1.0667*var(--r152p))) calc(var(--S)*.5),rgba(2,0,1,.96) 0 calc(var(--S)*.4333),rgba(2,0,1,0) calc(var(--S)*.5667)),radial-gradient(circle at 46% 47%,rgba(8,0,2,0) 45%,rgba(8,0,2,.62) 100%),url("' + img + '") center/100% 100% no-repeat,#120004;'
      'box-shadow:0 0 calc(var(--S)*(.15 + .383*var(--r152p))) rgba(205,22,40,calc(.18 + .42*var(--r152p))),0 0 calc(var(--S)*.75) rgba(150,10,28,calc(.08 + .22*var(--r152p)));'
      'will-change:transform;animation:r152pu 2.6s ease-in-out infinite}'
      '@keyframes r152pu{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}'
      '@media (prefers-reduced-motion:reduce){html:not(.r128-ready)::after{animation:none}html{transition:none}}'
      'html.r128-ready::after{opacity:0;transition:opacity .35s ease}'
      + sky + r256 +
      'html.r128-ready::before{opacity:0;pointer-events:none;transition:opacity .35s ease;content:"";position:fixed;inset:0;z-index:2147483647;background:#000}')
    return css
R152_CSS = _r152_css()
R256_JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r256_loader.js'), encoding='utf-8').read()

HEAD_ADD = (
    '<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#000000">\n'
    '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-title" content="Day End"><link rel="apple-touch-icon" href="icon-180.png?v=3"><link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png?v=3"><link rel="icon" type="image/png" sizes="16x16" href="favicon-16.png?v=3"><link rel="shortcut icon" href="favicon.ico?v=3">\n'
    '<meta name="app-build" content="@@BUILD@@">\n'
    '<style id="r128Splash">' + R152_CSS + '</style>\n'
    '<script data-boot>(function(){if(location.protocol==="file:")return;var d=document.documentElement,w=document.createElement("div"),q=String.fromCharCode(34);w.id="r170ld";w.setAttribute("aria-hidden","true");var sd=170,r=function(){sd=(sd*1664525+1013904223)%4294967296;return sd/4294967296},h="";for(var i=0;i<90;i++){var z=1.4+r()*2.2,a=r()*6.2832,ds=60+Math.pow(r(),.8)*Math.max(innerWidth,innerHeight)*.55,x=50+Math.cos(a)*ds/innerWidth*100,y=46+Math.sin(a)*ds/innerHeight*100;if(x<0||x>100||y<0||y>100){x=r()*100;y=r()*100}h+="<i style="+q+"left:"+x.toFixed(1)+"%;top:"+y.toFixed(1)+"%;width:"+z.toFixed(1)+"px;height:"+z.toFixed(1)+"px;--k:"+(i<24?0:(r()*.9)).toFixed(2)+q+"><b style="+q+"--d:"+(2.2+r()*4).toFixed(1)+"s;--l:-"+(r()*5).toFixed(1)+"s"+q+"></b></i>"}w.innerHTML=h;d.appendChild(w)})();</script>\n'

    '<script data-boot>' + R256_JS + '</script>\n'
    '<script data-boot>(function(){var d=document.documentElement;if(location.protocol==="file:"){d.classList.add("r128-ready");return}var done=0,t0=Date.now();var pm=0.04,pc=0.04;function setP(v){d.style.setProperty("--r152p",v);var l=document.getElementById("r170ld");if(l)l.style.setProperty("--r152s",v)}function sp(v){if(v>pm){pm=v;if(pc<pm)pc=pm;setP(pc.toFixed(3))}}window.__r152P=sp;function go(){if(done)return;done=1;setP("1");var rd=0,fin=function(){if(rd)return;rd=1;d.classList.add("r128-ready")};if(window.__r256Land){try{window.__r256Land(fin)}catch(e){setTimeout(fin,450)}setTimeout(fin,9000)}else setTimeout(fin,Math.max(450,700-(Date.now()-t0)))}setTimeout(go,45000);var iv=setInterval(function(){if(done){clearInterval(iv);return}fin();var cap=Math.min(0.92,pm+0.12);if(pc<cap){pc=Math.min(cap,pc+0.006);setP(pc.toFixed(3))}},200);var me=null,chk=0,loaded=0;function fin(){if(chk&&loaded&&(!window.__hubGo||(window.__r151Ran&&Date.now()-window.__r151Ran>500)))go()}addEventListener("load",function(){loaded=1;sp(0.2);setTimeout(fin,260)});function upd(){var m=document.querySelector("meta[name=app-build]");if(!m){chk=1;return fin()}try{var lc=+localStorage.getItem("r153_chk")||0;if(lc&&Date.now()-lc>=0&&Date.now()-lc<600000){chk=1;sp(0.12);return fin()}}catch(e){}var tried=0;try{tried=+sessionStorage.getItem("r128_upd")||0}catch(e){}fetch("index.html",{cache:"no-store"}).then(function(r){return r.ok?r.text():""}).then(function(t){var x=/name="app-build" content="([a-f0-9]+)"/.exec(t);if(x&&x[1]!==m.content&&tried<1){try{sessionStorage.setItem("r128_upd","1")}catch(e){}done=1;Promise.resolve(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations?navigator.serviceWorker.getRegistrations():[]).then(function(rs){return Promise.all(rs.map(function(r){return r.unregister().catch(function(){})}))}).then(function(){return window.caches?caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}):0}).then(function(){location.reload()},function(){location.reload()});return}chk=1;try{localStorage.setItem("r153_chk",String(Date.now()))}catch(e){}sp(0.12);fin()}).catch(function(){chk=1;fin()})}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",upd);else upd();setTimeout(function(){chk=1;fin()},1500)})();</script>\n'
    '<script data-boot>(function(){var me=document.querySelector("meta[name=app-build]");if(!me||location.protocol==="file:")return;var mine=me.content,last=0,shown=0;function chk(){var n=Date.now();if(n-last<120000)return;last=n;fetch("index.html",{cache:"no-store"}).then(function(r){return r.ok?r.text():""}).then(function(t){var m=/name="app-build" content="([a-f0-9]+)"/.exec(t);if(!m||m[1]===mine||shown)return;shown=1;var b=document.createElement("div");b.id="appUpdBar";b.style.cssText="position:fixed;left:12px;right:12px;bottom:76px;z-index:2147483000;background:#111;color:#fff;border:1px solid #e0364b;border-radius:14px;padding:12px 14px;font:600 14px system-ui,sans-serif;display:flex;gap:12px;align-items:center;justify-content:space-between";b.innerHTML="<span>A new version of the app is ready.</span><button type=\\"button\\" class=\\"upd-btn\\" style=\\"background:#e0364b;color:#fff;border:0;border-radius:14px;padding:11px 18px;font:800 14px system-ui,sans-serif;cursor:pointer\\">Update now</button>";document.body.appendChild(b);b.querySelector("button").onclick=function(){var bt=this;if(bt.disabled)return;bt.disabled=true;bt.classList.add("upd-busy");bt.textContent="Updating\u2026";b.classList.add("upd-on");try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}var done=0,t0=Date.now(),go=function(){if(done)return;done=1;setTimeout(function(){bt.classList.remove("upd-busy");bt.classList.add("upd-done");bt.textContent="Updated \u2713";setTimeout(function(){location.reload()},600)},Math.max(0,800-(Date.now()-t0)))};setTimeout(go,9000);Promise.resolve(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations?navigator.serviceWorker.getRegistrations():[]).then(function(rs){return Promise.all(rs.map(function(r){return r.update().catch(function(){})}))}).then(function(){return window.caches?caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}):0}).then(go,go)}}).catch(function(){})}setTimeout(chk,8000);addEventListener("focus",chk);document.addEventListener("visibilitychange",function(){if(!document.hidden)chk()});setInterval(chk,600000)})();</script>\n'
    '<script src="config.js"></script>\n'
    '<script data-boot>if("serviceWorker"in navigator&&location.protocol!=="file:")addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});</script>\n')



# ---------------------------------------------------------------- Round 145: the file split
# The scripts move out of index.html into content-hashed files the browser can keep, so a deploy
# re-fetches only what changed instead of the whole 3.92 MB, and so the app no longer has to run
# top-to-bottom as it downloads (which is what blocks moving the data stores into IndexedDB).
#
# Order and position are what matter for scripts. Blocks are grouped ONLY where they are already
# adjacent with nothing between them: a <style> or any markup between two scripts ends the group, and
# the group's file is written back exactly where the run was. So no script runs earlier or later
# relative to anything else than it does today. Plain <script src> with no defer/async keeps the
# execution point too. Styles are left alone: they are 12% of the bytes and reordering stylesheets
# would disturb the cascade this app relies on, and 16 of them are read out of the DOM by id by
# script-84 to style the two embedded pages, so they could not move regardless.
SCRIPT_RE = re.compile(r'<script(?![^>]*\bsrc=)(?![^>]*\bdata-boot\b)([^>]*)>(.*?)</script>', re.S)
GATE = 'type="text/hub-gate"'   # R147: gated runs stay gated: <script type="text/hub-gate" data-src=...>, loaded in order by __hubGo


def split_scripts(html, outdir, min_bytes=4096):
    """Replace runs of adjacent inline <script> blocks with hashed external files. Returns the new html."""
    import hashlib
    blocks = list(SCRIPT_RE.finditer(html))
    if not blocks:
        return html, []
    runs, cur = [], [blocks[0]]
    for b in blocks[1:]:
        if html[cur[-1].end():b.start()].strip() == '' and (GATE in b.group(1)) == (GATE in cur[-1].group(1)):      # only whitespace between them, same gate state
            cur.append(b)
        else:
            runs.append(cur); cur = [b]
    runs.append(cur)

    written, out, pos, n = [], [], 0, 0
    for run in runs:
        body = '\n;\n'.join(m.group(2) for m in run)
        if len(body.encode('utf8')) < min_bytes:
            continue                                          # too small to be worth a request
        n += 1
        name = 'app-%02d.%s.js' % (n, hashlib.sha1(body.encode('utf8')).hexdigest()[:10])
        with open(os.path.join(outdir, name), 'w', encoding='utf8', newline='') as f:
            f.write(body)
        written.append((name, len(body.encode('utf8'))))
        out.append(html[pos:run[0].start()])
        out.append('<script %s data-src="%s"></script>' % (GATE, name) if GATE in run[0].group(1) else '<script src="%s"></script>' % name)
        pos = run[-1].end()
    out.append(html[pos:])
    return ''.join(out), written


def check_bundles(outdir, written):
    """A syntax error used to kill one inline block; in a bundle it kills the file. Catch it here."""
    import subprocess
    for name, _ in written:
        r = subprocess.run(['node', '--check', os.path.join(outdir, name)], capture_output=True, text=True)
        if r.returncode != 0:
            raise SystemExit('bundle %s does not parse:\n%s' % (name, (r.stderr or '')[:2000]))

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
    import hashlib
    html = html.replace('@@BUILD@@', hashlib.sha1(html.replace('@@BUILD@@', 'x').encode('utf8')).hexdigest()[:12])   # Round 69: build stamp, so an open app can tell a newer version is online
    # Round 145: the full single-file copy is kept as a backup you can email yourself or open from
    # file:, and the site is served the split version. The build stamp is computed above, over the
    # whole inlined html, so it still changes whenever any script changes and still raises the
    # "Update now" bar; both copies carry the same stamp.
    with open(os.path.join(outdir, 'index.full.html'), 'w', encoding='utf8', newline='') as f:
        f.write(html)
    split_html, written = split_scripts(html, outdir)
    check_bundles(outdir, written)
    with open(os.path.join(outdir, 'index.html'), 'w', encoding='utf8', newline='') as f:
        f.write(split_html)
    kb = sum(n for _, n in written) / 1024.0
    print('split: %d script files, %.0f KB moved out; index.html %.2f MB -> %.2f MB; index.full.html kept'
          % (len(written), kb, len(html.encode('utf8')) / 1048576.0, len(split_html.encode('utf8')) / 1048576.0))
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
