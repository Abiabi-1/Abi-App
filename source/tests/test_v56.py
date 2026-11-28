import os, sys
from playwright.sync_api import sync_playwright
res = []
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
def st(pg): return pg.evaluate("""()=>{const m=document.getElementById('hbMoon'),t=document.getElementById('hbMoonTab'),b=m.getBoundingClientRect(),tb=t.getBoundingClientRect();return {moon:getComputedStyle(m).display!=='none',tab:getComputedStyle(t).display!=='none',r:[b.left,b.top,b.width,b.height],tr:[tb.left,tb.top,tb.width,tb.height],hide:localStorage.getItem('hub_moon_hide')}}""")
with sync_playwright() as p:
    b = p.chromium.launch()
    for tag, vp, kw in (('PC', {'width': 1300, 'height': 800}, {}), ('PHONE', {'width': 390, 'height': 800}, {'is_mobile': True, 'has_touch': True})):
        ctx = b.new_context(viewport=vp, **kw); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("if(!sessionStorage.getItem('s56')){sessionStorage.setItem('s56','1');localStorage.setItem('hub_rem_dismiss','x');localStorage.setItem('hub_backup_snooze','99999999999999');localStorage.setItem('hub_moon_hide','true');}")
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500); pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(1500)
        s = st(pg)
        check(tag + ' hidden: moon off, restore tab shown', (not s['moon']) and s['tab'], s)
        check(tag + ' restore tab is wide enough to see (>=64px) and fully on screen', s['tr'][2] >= 64 and s['tr'][1] > 0 and s['tr'][1] + s['tr'][3] < 800, s['tr'])
        check(tag + ' tab has a label', pg.evaluate("document.getElementById('hbMoonTab').textContent.includes('Moon')"))
        if tag == 'PC': pg.screenshot(path='/tmp/moon56_tab.png', clip={'x': 0, 'y': 650, 'width': 260, 'height': 150})
        pg.evaluate("document.getElementById('hbMoonTab').click()"); pg.wait_for_timeout(600); s = st(pg)
        check(tag + ' click tab: moon back, tab gone, flag false', s['moon'] and not s['tab'] and s['hide'] == 'false', s)
        if tag == 'PC':
            pg.keyboard.press('Alt+m'); pg.wait_for_timeout(600); s = st(pg); check('PC Alt+M hides the moon', (not s['moon']) and s['tab'], s)
            pg.keyboard.press('Alt+m'); pg.wait_for_timeout(600); s = st(pg); check('PC Alt+M shows it again', s['moon'] and not s['tab'], s)
        pg.evaluate("localStorage.setItem('hub_moon_pos',JSON.stringify({x:5000,y:5000}))"); pg.set_viewport_size({'width': vp['width'], 'height': vp['height'] - 100}); pg.wait_for_timeout(700)
        s = st(pg); r = s['r']; vw = vp['width']; vh = vp['height'] - 100
        check(tag + ' off-screen saved position is pulled back after a resize', r[0] >= 0 and r[1] >= 0 and r[0] + r[2] <= vw + 1 and r[1] + r[3] <= vh + 1, r)
        pg.evaluate("hubMoon.hide()"); pg.wait_for_timeout(300); pg.evaluate("hubMoon.reset()"); pg.wait_for_timeout(700); s = st(pg)
        check(tag + ' hubMoon.reset() brings moon back at its home spot', s['moon'] and s['r'][0] < 40, s)
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(800)
        check(tag + ' Day End still has no floating moon (shift-box moon is used there)', not st(pg)['moon'])
        check(tag + ' no page errors', not errs, errs[:2]); ctx.close()
    b.close()
print('%d/%d' % (sum(res), len(res))); sys.exit(0 if all(res) else 1)
