import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
LINK = 'https://app.hubspot.com/contacts/1/deal/7777777'
res = []
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
M = """(sel)=>{const L=document.querySelector(sel);L.scrollIntoView({block:'center'});const b=L.getBoundingClientRect();const h=L.parentNode.querySelector(':scope > .e41-hint');const hb=h&&h.getBoundingClientRect();return {w:Math.round(b.width),bottom:b.bottom,hint:hb?{top:hb.top,left:hb.left,w:hb.width}:null,ov:document.documentElement.scrollWidth<=innerWidth+1}}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for tag, vp, kw in (('PC', {'width': 1200, 'height': 800}, {}), ('PHONE', {'width': 390, 'height': 800}, {'is_mobile': True, 'has_touch': True})):
        pg = b.new_context(viewport=vp, **kw).new_page()
        pg.add_init_script("localStorage.setItem('hub_rem_dismiss','x');localStorage.setItem('hub_backup_snooze','99999999999999')")
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(3000)
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(600)
        fr = pg.frame(name='fDay'); fr.evaluate("document.querySelectorAll('.hour-block').forEach(b=>b.classList.add('open'))"); pg.wait_for_timeout(300)
        sec = fr.locator('[data-section=tasks]').first
        n0 = sec.locator('[data-f=number]').first; n0.scroll_into_view_if_needed()
        w0 = fr.evaluate("(%s)('[data-section=tasks] [data-f=number]')" % M)['w']
        n0.fill(LINK); sec.locator('[data-f=deal]').first.fill('Seen Shop'); sec.locator('[data-add]').first.click(); pg.wait_for_timeout(800)
        n = fr.locator('[data-section=tasks] [data-f=number]').first; n.scroll_into_view_if_needed(); n.click(); n.fill(''); n.press_sequentially(LINK, delay=5); pg.wait_for_timeout(800)
        r = fr.evaluate("(%s)('[data-section=tasks] [data-f=number]')" % M)
        check(tag + ' entry: hint shown', r['hint'] is not None)
        check(tag + ' entry: link box keeps its width (%s -> %s)' % (w0, r['w']), abs(r['w'] - w0) <= 2, r)
        check(tag + ' entry: hint is under the box', r['hint'] and r['hint']['top'] >= r['bottom'] - 2, r)
        pg.screenshot(path='/tmp/sc/shots/r53_entry_%s.png' % tag)
        pg.evaluate("window.hubOpenDayQA&&window.hubOpenDayQA()"); pg.wait_for_timeout(1000)
        q = fr.locator('#qaForm [data-f=number]').first
        wq0 = fr.evaluate("(%s)('#qaForm [data-f=number]')" % M)['w']
        q.click(); q.fill(''); q.press_sequentially(LINK, delay=5); pg.wait_for_timeout(800)
        r = fr.evaluate("(%s)('#qaForm [data-f=number]')" % M)
        check(tag + ' Quick Add: hint shown', r['hint'] is not None)
        check(tag + ' Quick Add: link box keeps its width (%s -> %s)' % (wq0, r['w']), abs(r['w'] - wq0) <= 2, r)
        check(tag + ' Quick Add: hint under the box', r['hint'] and r['hint']['top'] >= r['bottom'] - 2, r)
        check(tag + ' no overflow', r['ov'])
        pg.screenshot(path='/tmp/sc/shots/r53_qa_%s.png' % tag)
    b.close()
print('FAILS', res.count(False))
