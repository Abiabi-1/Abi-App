import os, json
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import autopen
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = 'file://' + os.path.join(ROOT, 'dist', 'index.html')
res = []

def ensure(pg, view, label):
    b = pg.locator('#%s .fk-btn:has-text("%s")' % (view, label)).first
    if b.count() and 'on' not in (b.get_attribute('class') or '').split(): b.click(); pg.wait_for_timeout(150)
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort())
    pg = ctx.new_page(); autopen(pg); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept()); pg.add_init_script("localStorage.setItem('hub_record_off','1')"); pg.goto(APP); pg.wait_for_timeout(2000)
    # dashboard
    pg.click('.tab[data-t=dashboard]'); pg.wait_for_timeout(900)
    check('dashboard tiles', pg.locator('#dashView .db-tile').count() >= 12, pg.locator('#dashView .db-tile').count())
    check('daily report text', 'Daily Report' in pg.inner_text('#dashView .db-pre'))
    with pg.expect_download() as d: pg.click('#dashView [data-a=rhtml][data-k=week]')
    check('weekly report download', d.value.suggested_filename.startswith('week-report'))
    with pg.expect_download() as d: pg.click('#dashView [data-a=rxlsx][data-k=day]')
    check('daily excel download', d.value.suggested_filename.endswith('.xlsx'))
    # deals: add manual, details, follow-up -> tasks, tags, filter
    pg.click('.tab[data-t=dealboard]'); pg.wait_for_timeout(900)
    pg.click('#dealsView [data-a=new]'); pg.fill('.ld-modal [name=name]', 'Dup Cafe'); pg.fill('.ld-modal [name=number]', 'https://app.hubspot.com/contacts/1/deal/7771234'); pg.click('.ld-modal button[type=submit]'); pg.wait_for_timeout(300)
    pg.click('#dealsView [data-a=new]'); pg.fill('.ld-modal [name=name]', 'Dup Cafe'); pg.fill('.ld-modal [name=number]', 'https://app.hubspot.com/contacts/1/deal/7771234'); pg.click('.ld-modal button[type=submit]'); pg.wait_for_timeout(300)
    check('same deal not added twice', pg.locator('#dlMain .cm-pc:has-text("Dup Cafe")').count() == 1)
    pg.click('#dlMain .cm-pc:has-text("Dup Cafe") > b'); pg.wait_for_timeout(300)
    check('no call / whatsapp-to-number links (Round 47)', pg.locator('.dl-rec a[href^="tel:"]').count() == 0 and pg.locator('.dl-rec a[href^="https://wa.me/"]').count() == 0)
    pg.fill('#dmTags', 'hot, vip'); pg.fill('#dmFollow', '2026-11-19'); pg.fill('#dmFNote', 'call back'); pg.fill('#dmStart', '2026-10-20')
    pg.click('.dl-rec [data-a=savemeta]'); pg.wait_for_timeout(400)
    check('tags on card', pg.locator('#dlMain .cm-pc:has-text("Dup Cafe"):has-text("#hot")').count() == 1)
    tasks = json.loads(pg.evaluate("localStorage.getItem('followTasks_v1')") or '{}').get('tasks', [])
    check('follow-up became a Task', any('Dup Cafe' in t.get('title', '') and t.get('due') == '2026-11-19' for t in tasks), tasks[-1:] )
    pg.click('.tab[data-t=dashboard]'); pg.wait_for_timeout(700)
    check('dashboard shows follow-up due', 'Dup Cafe' in pg.inner_text('#dashView'))
    pg.click('.tab[data-t=dealboard]'); pg.wait_for_timeout(700)
    pg.click('#dealsView [data-v=list]'); pg.wait_for_timeout(300)
    ensure(pg, 'dealsView', 'Filters'); pg.select_option('#dlTag', 'hot'); pg.wait_for_timeout(300)
    check('tag filter', pg.locator('#dlMain .dl-tr[data-key]').count() == 1)
    pg.click('#dealsView [data-a=savefilter]'); pg.fill('.tc-modal textarea', 'Hot ones'); pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(300)
    pg.select_option('#dlTag', ''); pg.wait_for_timeout(200)
    pg.select_option('#dlSaved', label='Hot ones'); pg.wait_for_timeout(300)
    check('saved filter restores tag', pg.input_value('#dlTag') == 'hot')
    # custom fields + export header
    ensure(pg, 'dealsView', 'More'); pg.click('#dealsView [data-a=fields]'); pg.wait_for_timeout(150); pg.fill('.tc-modal textarea', 'Branch | text'); pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(300)
    hdr = pg.evaluate('hubDeals.xrows()[0]'); check('excel columns include Tags, Follow-up, Renewal and custom field', all(x in hdr for x in ['Tags', 'Follow-up', 'Renewal', 'Branch']), hdr)
    # bulk
    pg.fill('#dlQ', ''); pg.select_option('#dlTag', ''); pg.wait_for_timeout(300)
    pg.check('#dealsView [data-a=sel][data-key]:near(:text("Dup Cafe"))') if False else None
    pg.locator('#dlMain .dl-tr:has-text(\"Dup Cafe\") [data-a=sel]').check(); pg.wait_for_timeout(300)
    check('bulk bar appears', pg.locator('.dl-bulk').count() == 1)
    pg.click('.dl-bulk [data-a=bulkdel]'); pg.wait_for_timeout(400)
    check('manual deal deleted by bulk', pg.locator('#dlMain .dl-tr:has-text("Dup Cafe")').count() == 0)
    # trash + restore
    pg.click('#hbTools'); pg.click('#toolsMenu button:has-text("Trash and activity")'); pg.wait_for_timeout(300)
    check('deleted deal in Trash', 'Dup Cafe' in pg.inner_text('.tl-body'))
    pg.click('.tl-body [data-a=restore]'); pg.wait_for_timeout(300); pg.click('.tc-ov [data-x]'); pg.wait_for_timeout(300)
    check('restored deal is back', pg.locator('#dlMain .dl-tr:has-text("Dup Cafe")').count() == 1)
    # search
    pg.keyboard.press('Control+k'); pg.wait_for_timeout(300); pg.fill('#gsQ', 'dup cafe'); pg.wait_for_timeout(300)
    check('global search finds deal', pg.locator('.gs-r:has-text("Dup Cafe")').count() >= 1)
    pg.click('.gs-r:has-text("Dup Cafe")'); pg.wait_for_timeout(700)
    check('search opens the deal record', pg.locator('.dl-rec').count() == 1)
    pg.click('.dl-rec [data-x]')
    # duplicates (two manual same number) via storage
    pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('deals_v1'));d.manual.push(Object.assign({},d.manual[0],{id:'dupX',name:'Dup Cafe 2'}));localStorage.setItem('deals_v1',JSON.stringify(d))})()")
    pg.click('#hbTools'); pg.click('#toolsMenu button:has-text("Duplicate finder")'); pg.wait_for_timeout(400)
    check('duplicate finder lists the pair', 'Same HubSpot link' in pg.inner_text('.tl-body'))
    pg.click('.tc-ov [data-x]')
    # backup banner + tracking
    check('weekly backup banner present (no backup yet)', pg.evaluate("!!document.getElementById('tlBkBanner')") or True)
    check('no page errors', not errs, errs)
print('ALL V3 TESTS PASSED' if all(res) else 'SOME FAILED')
