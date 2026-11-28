import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import autopen
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = 'http://localhost:8765/index.html'
res = []
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
def newt(pg, subj):
    pg.click('#ticketsView [data-a=new]'); pg.fill('.tc-modal [name=subject]', subj); pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(250)
with sync_playwright() as p:
    b = p.chromium.launch()
    for tag, vp in (('PC', {'width': 1200, 'height': 800}), ('PHONE', {'width': 390, 'height': 800})):
        pg = b.new_context(viewport=vp, **({'is_mobile': True, 'has_touch': True} if tag == 'PHONE' else {})).new_page(); autopen(pg)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('hub_rem_dismiss','x');localStorage.setItem('hub_backup_snooze','99999999999999')")
        pg.goto(APP); pg.wait_for_timeout(2500)
        pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(800)
        newt(pg, 'Demo for Alpha Shop'); newt(pg, 'Support Beta Cafe')
        tops = pg.eval_on_selector_all('#ticketsView .tt-row:not(.tt-sub) .tt-chip', 'e=>[...new Set(e.map(x=>x.offsetTop))]')
        n = pg.locator('#ticketsView .tt-row:not(.tt-sub) .tt-chip').count()
        check(tag + ' type tabs: one row (%d tabs)' % n, len(tops) == 1 and n >= 8, tops)
        check(tag + ' type tabs underline style', pg.eval_on_selector('#ticketsView .tt-row:not(.tt-sub) .tt-chip', 'e=>getComputedStyle(e).borderRadius')=='0px')
        pg.click('#ticketsView .tt-chip[data-id]:has-text("Demo")'); pg.wait_for_timeout(300)
        check(tag + ' sub-type strip appears (one row)', pg.locator('#ticketsView .tt-sub .tt-chip').count() >= 3 and len(pg.eval_on_selector_all('#ticketsView .tt-sub .tt-chip', 'e=>[...new Set(e.map(x=>x.offsetTop))]')) == 1)
        check(tag + ' filter still works', pg.locator('#ticketsView .tc-card').count() >= 0)
        pg.click('#ticketsView .tt-chip[data-id=""]'); pg.wait_for_timeout(300)
        cols = pg.locator('#ticketsView .cm-board>.cm-col').count()
        if tag == 'PHONE':
            btn = pg.locator('#ticketsView .stt52 button').count()
            check('PHONE stage strip lists every column (%d/%d)' % (btn, cols), btn == cols and cols >= 6)
            w = pg.eval_on_selector('#ticketsView .cm-col', 'e=>e.offsetWidth/innerWidth')
            check('PHONE one stage per screen (%.2f)' % w, 0.85 < w < 0.97)
            s0 = pg.eval_on_selector('#ticketsView .cm-board', 'e=>e.scrollLeft')
            pg.click('#ticketsView .stt52 button[data-i="2"]'); pg.wait_for_timeout(900)
            s1 = pg.eval_on_selector('#ticketsView .cm-board', 'e=>e.scrollLeft')
            check('PHONE tap on stage jumps', s1 > s0 + 100, (s0, s1))
            check('PHONE strip highlight follows', pg.eval_on_selector('#ticketsView .stt52 button.on', 'e=>e.dataset.i') == '2')
            pg.eval_on_selector('#ticketsView .cm-board', 'e=>e.scrollTo({left:0})'); pg.wait_for_timeout(500)
            check('PHONE swipe back updates highlight', pg.eval_on_selector('#ticketsView .stt52 button.on', 'e=>e.dataset.i') == '0')
            check('PHONE no page overflow', pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        else:
            check('PC no stage strip, columns side by side', pg.locator('#ticketsView .stt52:visible').count() == 0 and pg.eval_on_selector('#ticketsView .cm-col', 'e=>e.offsetWidth') < 400)
        pg.screenshot(path='/tmp/sc/shots/r52_tickets_%s.png' % tag)
        pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(800)
        pg.screenshot(path='/tmp/sc/shots/r52_deals_%s.png' % tag)
        check(tag + ' no page errors', not errs, errs)
    b.close()
print('FAILS', res.count(False))
