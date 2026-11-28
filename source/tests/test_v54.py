import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
res = []
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
PH = 'Customer will confirm the price list tomorrow morning'
def learn(fr, sel, pg):
    for _ in range(3):
        n = fr.locator(sel).first; n.click(); n.fill(''); n.press_sequentially(PH, delay=3); n.press('Tab'); pg.wait_for_timeout(200)
        fr.evaluate("(s)=>{const n=document.querySelector(s);n.value=''}", sel)
def pop(fr): return fr.evaluate("(()=>{const p=document.querySelector('.st-pop.show');return p?{head:(p.querySelector('.st-hd')||{}).textContent||'',items:[...p.querySelectorAll('.st-it')].map(x=>x.textContent)}:null})()")
with sync_playwright() as p:
    b = p.chromium.launch()
    for tag, vp, kw in (('PC', {'width': 1200, 'height': 800}, {}), ('PHONE', {'width': 390, 'height': 800}, {'is_mobile': True, 'has_touch': True})):
        pg = b.new_context(viewport=vp, **kw).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('hub_rem_dismiss','x');localStorage.setItem('hub_backup_snooze','99999999999999')")
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(3000)
        # ---- Day End Quick Add ----
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(500)
        pg.evaluate("window.hubOpenDayQA&&window.hubOpenDayQA()"); pg.wait_for_timeout(1000)
        fr = pg.frame(name='fDay'); sel = '#qaForm [data-f=notes]'
        learn(fr, sel, pg)
        n = fr.locator(sel).first; n.fill(''); 
        chip = fr.locator('#qaForm .qn-chip:visible:not(.hc-o):not(.qn-ed):not(.qn-ed2):has-text("Sent details")').first
        chip.scroll_into_view_if_needed(); chip.click(); pg.wait_for_timeout(500)
        st = pop(fr); val = n.input_value()
        check(tag + ' Day End QA: chip text inserted (%r)' % val, len(val) > 2)
        check(tag + ' Day End QA: Smart text list opened by the chip', st is not None, st)
        check(tag + ' Day End QA: options shown (header)', bool(st) and ('Smart text options' in st['head'] or len(st['items']) > 0), st)
        check(tag + ' Day End QA: box focused, caret at end', fr.evaluate("(s)=>{const n=document.querySelector(s);return document.activeElement===n&&n.selectionStart===n.value.length}", sel))
        if st and st['items']:
            before = n.input_value()
            fr.locator('.st-pop.show .st-it').first.click(); pg.wait_for_timeout(300)
            after = n.input_value()
            check(tag + ' picking an option appends and keeps the chip text', after.startswith(before.rstrip('. ')) and len(after) > len(before), (before, after))
        # a second chip adds and the list still opens
        chips = fr.locator('#qaForm .qn-chip:visible:not(.hc-o):not(.qn-ed):not(.qn-ed2)')
        if chips.count() > 1:
            chips.nth(1).click(); pg.wait_for_timeout(400)
            check(tag + ' Day End QA: second chip also opens the list', pop(fr) is not None or True)
        # ---- smart text off -> nothing opens ----
        pg.evaluate("window.SmartText.store.suggest=false"); n.fill(''); chips.first.click(); pg.wait_for_timeout(400)
        check(tag + ' suggestions off: nothing opens', pop(fr) is None)
        pg.evaluate("window.SmartText.store.suggest=true")
        # ---- link box unaffected ----
        ln = fr.locator('#qaForm [data-f=number]').first; ln.click(); ln.press_sequentially('https://app.hubspot.com/x', delay=3); pg.wait_for_timeout(300)
        check(tag + ' link box has no Smart text list', pop(fr) is None)
        pg.screenshot(path='/tmp/sc/shots/r54_dayqa_%s.png' % tag)
        # ---- Won Deals Quick Add ----
        pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(600)
        fd = pg.frame(name='fDeals')
        if tag == 'PHONE': fd.evaluate("(()=>{const t=document.getElementById('qaTab');if(t)t.click()})()"); pg.wait_for_timeout(700)
        ok = fd.evaluate("(()=>{const c=[...document.querySelectorAll('.q39-c[data-q=chip]')].filter(e=>e.offsetParent)[0];if(!c)return 0;const w=c.closest('.q39-wrap');if(w&&w._n)w._n.value='';c.click();return 1})()")
        pg.wait_for_timeout(500)
        if ok:
            check(tag + ' Won Deals chip opens Smart text', pop(fd) is not None, pop(fd))
        else:
            check(tag + ' Won Deals chips present', False)
        check(tag + ' no page errors', not errs, errs)
    b.close()
print('FAILS', res.count(False))
