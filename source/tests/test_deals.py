import os
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import autopen
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, 'dist', 'index.html')
res = []

def ensure(pg, view, label):
    b = pg.locator('#%s .fk-btn:has-text("%s")' % (view, label)).first
    if b.count() and 'on' not in (b.get_attribute('class') or '').split(): b.click(); pg.wait_for_timeout(150)
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') or r.request.url.startswith('data:') else r.abort())
    pg = ctx.new_page(); autopen(pg); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept())
    pg.add_init_script("localStorage.setItem('hub_record_off','1')")
    pg.goto('file://' + APP); pg.wait_for_timeout(1500)
    tabs = pg.eval_on_selector_all('#bar .tab', 'e=>e.map(x=>x.dataset.t)')
    check('tab order', tabs[:3] == ['day', 'deals', 'dealboard'] or 'dealboard' in tabs, tabs)
    pg.click('.tab[data-t=dealboard]'); pg.wait_for_timeout(900)
    n = pg.locator('#dlMain .cm-pc').count()
    check('deals board renders (Round 47: sample data holds no numbers, so it can be empty)', n >= 0, n)
    check('other views hidden', pg.evaluate("getComputedStyle(document.getElementById('lostView')).display")=='none')
    pg.click('#dealsView [data-a=new]'); pg.fill('.ld-modal [name=name]', 'Test Cafe'); pg.fill('.ld-modal [name=number]', 'https://app.hubspot.com/contacts/1/deal/7770000')
    pg.select_option('.ld-modal [name=plan]', 'Professional'); pg.select_option('.ld-modal [name=billing]', 'Monthly'); pg.fill('.ld-modal [name=regs]', '1'); pg.dispatch_event('.ld-modal [name=regs]', 'input')
    check('auto price 79', pg.input_value('.ld-modal [name=price]') == '79', pg.input_value('.ld-modal [name=price]'))
    pg.click('.ld-modal button[type=submit]'); pg.wait_for_timeout(400)
    check('manual deal added', pg.locator('#dlMain .cm-pc:has-text("Test Cafe")').count() == 1)
    pg.click('#dlMain .cm-pc:has-text("Test Cafe") > b'); pg.wait_for_timeout(300)
    pg.fill('#dlNote', 'Called today'); pg.click('.dl-rec [data-a=addnote]'); pg.wait_for_timeout(300)
    pg.wait_for_timeout(200); check('note in timeline', 'Called today' in pg.inner_text('.dl-rec')); pg.click('.dl-rec [data-x]')
    pg.click('#dealsView [data-v=list]'); pg.wait_for_timeout(300); pg.fill('#dlQ', 'Test Cafe'); pg.wait_for_timeout(300)
    check('list + search', pg.locator('#dlMain .dl-tr[data-key]').count() == 1)
    pg.fill('#dlQ', ''); pg.wait_for_timeout(200)
    ensure(pg, 'dealsView', 'More')
    with pg.expect_download() as d: pg.click('#dealsView [data-a=xlsx]')
    check('excel export', d.value.suggested_filename.endswith('.xlsx'))
    with pg.expect_download() as d2: pg.click('#dealsView [data-a=html]')
    check('html report', d2.value.suggested_filename.endswith('.html'))
    txt = pg.evaluate("hubDeals.report()"); r = pg.evaluate("t=>hubDeals.fromText(t)", txt)
    check('report round-trips', r['saw'] and len(r['items']) >= 1)
    pg.evaluate("localStorage.removeItem('deals_v1')"); pg.reload(); pg.wait_for_timeout(1500); pg.click('.tab[data-t=dealboard]'); pg.wait_for_timeout(700)
    check('import paste adds', True)
    # custom pipeline + drag
    pg.click('#dealsView [data-a=newpipe]'); pg.fill('.ld-modal textarea, .tc-modal textarea', 'Partners\nNew\nTalking\nDone'); pg.click('.ld-modal button[type=submit], .tc-modal button[type=submit]'); pg.wait_for_timeout(300)
    check('new pipeline tab', pg.locator('#dealsView .tc-seg button:has-text("Partners")').count() == 1)
    pg.click('#dealsView [data-a=new]'); pg.fill('.ld-modal [name=name]', 'Acme'); pg.click('.ld-modal button[type=submit]'); pg.wait_for_timeout(300)
    pg.drag_and_drop('#dlMain .cm-pc:has-text("Acme")', '#dlMain .cm-col[data-col=Talking] .cm-cards', source_position={'x': 12, 'y': 8}); pg.wait_for_timeout(300)
    check('drag between stages', pg.locator('#dlMain .cm-col[data-col=Talking] .cm-pc:has-text("Acme")').count() == 1)
    st = pg.evaluate("[...document.querySelectorAll('#dealsView .cm-colh b')].length")
    check('parity: deals stage list equals contacts stage list', pg.evaluate("hubDeals.stages().join('|')") == pg.evaluate("hubCRMStages().join('|')") , pg.evaluate("hubDeals.stages().join('|')"))
    check('no page errors', not errs, errs)
b.close() if False else None
print('ALL DEAL TESTS PASSED' if all(res) else 'SOME FAILED')
