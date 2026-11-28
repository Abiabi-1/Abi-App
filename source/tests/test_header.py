import os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = 'file://' + os.path.join(ROOT, 'dist', 'index.html')
res = []
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (320, 390, 768, 1024, 1280, 1600):
        ctx = b.new_context(viewport={'width': w, 'height': 800}, device_scale_factor=1)
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort())
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(APP); pg.wait_for_timeout(2200)
        r = pg.evaluate("""()=>{const bar=document.getElementById('bar').getBoundingClientRect(),vw=innerWidth;
          const out=[...document.querySelectorAll('#bar > *, #barRight > *')].filter(e=>{const s=getComputedStyle(e);if(s.display==='none'||s.position==='absolute')return false;const r=e.getBoundingClientRect();return r.right>vw+1||r.left<-1}).map(e=>e.id||e.className);
          return {sw:document.documentElement.scrollWidth,vw,out,barH:Math.round(bar.height),tools:!!document.getElementById('hbTools'),scroll:document.getElementById('tabScroll').scrollWidth>document.getElementById('tabScroll').clientWidth}}""")
        if w <= 820:   # Round 49: phones use the bottom dock instead of the top bar
            d = pg.evaluate("(()=>{const e=document.getElementById('dock49');return !!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().right<=innerWidth+1})()")
            check('w%d phone: dock fits, no horizontal leak' % w, d and r['sw'] <= r['vw'], r)
            pg.evaluate("hubShow('lost')"); pg.wait_for_timeout(900)
            check('w%d switch works' % w, pg.evaluate("window.current")=='lost'); check('w%d no errors' % w, not errs, errs); ctx.close(); continue
        check('w%d no horizontal leak' % w, r['sw'] <= r['vw'] and not r['out'] and r['tools'], r)
        pg.click('#hbTools'); pg.wait_for_timeout(250)
        vis = pg.evaluate("(()=>{const m=document.getElementById('toolsMenu').getBoundingClientRect();return m.right<=innerWidth+1&&m.left>=-1&&m.bottom<=innerHeight+1})()")
        n = pg.locator('#toolsMenu button').count()
        check('w%d tools menu fits, %d items' % (w, n), vis and n >= 1)
        pg.keyboard.press('Escape'); pg.evaluate("hubShow('lost')"); pg.wait_for_timeout(1200)
        check('w%d switch works, active tab visible' % w, pg.evaluate("(()=>{const a=document.querySelector('#tabScroll .tab.active'),s=document.getElementById('tabScroll').getBoundingClientRect(),r=a.getBoundingClientRect();return a.dataset.t==='dealboard'&&window.current==='lost'&&r.left>=s.left-2&&r.right<=s.right+2})()"))
        if w in (390, 1280): pg.screenshot(path='/tmp/h%d.png' % w)
        check('w%d no errors' % w, not errs, errs); ctx.close()
print('ALL HEADER TESTS PASSED' if all(res) else 'SOME FAILED')
