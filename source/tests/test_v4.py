import os, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = 'file://' + os.path.join(ROOT, 'dist', 'index.html')
res = []
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
def order(pg): return pg.eval_on_selector_all('#tabScroll .tab', 'e=>e.map(x=>x.dataset.t)')
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort())
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept()); pg.goto(APP); pg.wait_for_timeout(2200)
    o0 = order(pg); check('default order', [x for x in o0 if x!='analytics'][:3] == ['day', 'dashboard', 'deals'], o0)
    # customize with arrows
    pg.click('#hbTools'); pg.click('#toolsMenu button:has-text("Customize sections")'); pg.wait_for_timeout(300)
    pg.click('.kt-pop [data-z=down][data-i="0"]'); pg.wait_for_timeout(300)
    o1 = order(pg); check('arrow moves Day End down', o1[0] == 'dashboard' and o1[1] == 'day', o1)
    pg.evaluate("(()=>{const i=document.querySelector('.kt-pop [data-z=vt][data-k=tasks]');i.checked=false;i.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(200)
    check('hidden section disappears from the bar', pg.evaluate("getComputedStyle(document.querySelector('#tabScroll .tab[data-t=tasks]')).display") == 'none')
    pg.click('.kt-pop [data-z=done]'); pg.wait_for_timeout(300)
    # persists after reload
    pg.reload(); pg.wait_for_timeout(2200); o2 = order(pg)
    check('order persists after reload', o2[0] == 'dashboard' and o2[1] == 'day', o2)
    check('hidden persists', pg.evaluate("getComputedStyle(document.querySelector('#tabScroll .tab[data-t=tasks]')).display") == 'none')
    # drag with the mouse
    a = pg.locator('#tabScroll .tab[data-t=dashboard]').bounding_box(); t = pg.locator('#tabScroll .tab[data-t=day]').bounding_box()
    pg.mouse.move(a['x'] + a['width'] / 2, a['y'] + a['height'] / 2); pg.mouse.down()
    for i in range(1, 25): pg.mouse.move(a['x'] + a['width'] / 2 - i * ((a['x'] - t['x']) / 24 + 4), a['y'] + a['height'] / 2)
    pg.mouse.up(); pg.wait_for_timeout(500)
    o3 = order(pg); check('drag moved Dashboard before Day End', o3.index('dashboard') < o3.index('day'), o3)
    check('drag did not switch section', pg.evaluate("window.current") != 'dashboard')
    pg.reload(); pg.wait_for_timeout(2200); check('drag order persists', order(pg).index('dashboard') < order(pg).index('day'))
    # reset
    pg.click('#hbTools'); pg.click('#toolsMenu button:has-text("Customize sections")'); pg.wait_for_timeout(300); pg.click('.kt-pop [data-z=reset]'); pg.wait_for_timeout(300); pg.click('.kt-pop [data-z=done]')
    check('reset restores default', [x for x in order(pg) if x!='analytics'][:3] == ['day', 'dashboard', 'deals'] and pg.evaluate("getComputedStyle(document.querySelector('#tabScroll .tab[data-t=tasks]')).display") != 'none', order(pg))
    # switching still works and indicator follows
    pg.evaluate("hubShow('lost')"); pg.wait_for_timeout(1200)
    ind = pg.evaluate("(()=>{const i=document.getElementById('tabInd').getBoundingClientRect(),a=document.querySelector('#tabScroll .tab.active').getBoundingClientRect();return Math.abs(i.left-a.left)<3&&Math.abs(i.width-a.width)<3})()")
    check('highlight follows the active tab', ind)

    # ---- Deals board parity with Contacts + real stage move ----
    import datetime
    today = datetime.date.today().isoformat()
    stages = ['Lead', 'Interested', 'Interested', 'Demo Completed', 'Closed Won All', 'Closed Lost All', 'Churn', 'No response']
    tasks = [{'number': '+96077700%02d' % i, 'deal': 'Deal %d' % i, 'notes': 'n%d' % i, 'stage': st, 'plan': 'Starter' if st == 'Closed Won All' else '', 'billing': 'Monthly' if st == 'Closed Won All' else '', 'price': '39' if st == 'Closed Won All' else ''} for i, st in enumerate(stages)]
    day = {'date': today, 'shiftStart': '09:00', 'shiftEnd': '17:00', 'hours': {'10:00': {'tasks': tasks, 'calls': [], 'whatsapp': [], 'tickets': [], 'other': []}}}
    pg.evaluate("d=>{localStorage.setItem('dayEndReport_v6',JSON.stringify({v:6,days:{[d.date]:d}}));localStorage.removeItem('crm_v1')}", day)
    pg.reload(); pg.wait_for_timeout(2500)
    def deals_counts():
        pg.click('.tab[data-t=dealboard]'); pg.wait_for_timeout(1200)
        return pg.evaluate("Object.fromEntries([...document.querySelectorAll('#dlMain .cm-col')].map(c=>[c.dataset.col,c.querySelectorAll('.cm-pc').length]))")
    dc = deals_counts()
    check('Deals board has deals in the right stages', dc.get('Interested') == 2 and dc.get('Lead') == 1 and dc.get('Closed Won All') == 1, dc)
    pg.click('.tab[data-t=dashboard]'); pg.wait_for_timeout(1000)
    dash = pg.evaluate("hubDash.data().stages")
    check('Dashboard stage counts equal the board', all(dash.get(k, 0) == dc.get(k, 0) for k in dc if dc[k]), (dash, dc))
    dc = deals_counts()
    check('board fills the page height', pg.evaluate("(()=>{const b=document.querySelector('#dealsView .cm-board').getBoundingClientRect();return b.height>400})()"))
    pg.select_option('#dlMain .cm-pc:has-text("Deal 0") .dl-mv', 'Interested'); pg.wait_for_timeout(700)
    dc2 = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#dlMain .cm-col')].map(c=>[c.dataset.col,c.querySelectorAll('.cm-pc').length]))")
    check('Move to… changed the stage', dc2.get('Interested') == 3 and dc2.get('Lead', 0) == 0, dc2)
    pg.click('.tab[data-t=dealboard]'); pg.wait_for_timeout(900)
    pg.click('.kt-undo button'); pg.wait_for_timeout(700)
    dc3 = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#dlMain .cm-col')].map(c=>[c.dataset.col,c.querySelectorAll('.cm-pc').length]))")
    check('Undo put it back', dc3.get('Lead') == 1 and dc3.get('Interested') == 2, dc3)
    check('no page errors', not errs, errs)
print('ALL V4 TESTS PASSED' if all(res) else 'SOME FAILED')
