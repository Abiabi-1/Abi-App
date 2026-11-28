import json, os, sys, tempfile
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import autopen
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, 'dist', 'index.html')
D = json.load(open(os.path.join(ROOT, 'tests', 'test_data_days.json'), encoding='utf8'))
days = D['days'] if 'days' in D else D
# add a Churn task on the first day
k = sorted(days)[0]; hk = sorted(days[k]['hours'])[0]
days[k]['hours'][hk]['tasks'].append({'number': '+9607771234', 'deal': 'Churned Cafe', 'notes': 'Left for competitor', 'stage': 'Churn', 'plan': 'Starter', 'billing': 'Monthly', 'price': '30'})
data = json.dumps({'v': 6, 'days': days})
res = []
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True); pg = ctx.new_page(); autopen(pg)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept())
    pg.add_init_script("try{if(!localStorage.getItem('dayEndReport_v6'))localStorage.setItem('dayEndReport_v6',%r)}catch(e){}" % data)
    pg.goto('file://' + APP); pg.wait_for_timeout(1800)
    check('tab exists with badge', pg.inner_text('.tab[data-t=lost]').startswith('Lost Deals') and pg.inner_text('#lostBadge') == '1', pg.inner_text('.tab[data-t=lost]'))
    pg.evaluate("hubShow('lost')"); pg.wait_for_timeout(500)
    check('lost view visible, others hidden', pg.is_visible('#lostView') and not pg.is_visible('#fDay') and not pg.is_visible('#fDeals'))
    check('one lost deal listed', pg.locator('#lostView .ld-card').count() == 1, pg.locator('#lostView .ld-card').count())
    pg.click('#lostView [data-v=churn]'); pg.wait_for_timeout(300)
    check('churn subsection lists churn task', pg.locator('#lostView .ld-card').count() == 1 and 'Churned Cafe' in pg.inner_text('#lostView .ld-list'))
    pg.click('#lostView [data-v=lost]'); pg.wait_for_timeout(300)
    pg.click('#lostView [data-a=edit]'); pg.select_option('.ld-modal [name=reason]', 'Too expensive'); pg.select_option('.ld-modal [name=plan]', 'Professional'); pg.select_option('.ld-modal [name=billing]', 'Monthly'); pg.click('.ld-modal [data-r="1"]'); pg.click('.ld-modal [data-r="1"]'); pg.wait_for_timeout(200)
    check('auto price: Professional monthly + 2 registers = 99 USD / 1509.78 MVR', pg.input_value('.ld-modal [name=price]') == '99' and pg.input_value('.ld-modal [name=mvr]') == '1509.78', (pg.input_value('.ld-modal [name=price]'), pg.input_value('.ld-modal [name=mvr]')))
    pg.click('.ld-modal button[type=submit]'); pg.wait_for_timeout(300)
    st = json.loads(pg.evaluate("localStorage.getItem('lostDeals_v1')"))
    mm = list(st['meta'].values())[0]
    check('reason, plan, registers, price saved', mm['reason'] == 'Too expensive' and mm['plan'] == 'Professional' and mm['regs'] == '2' and mm['price'] == '99' and 'Too expensive' in pg.inner_text('#lostView .ld-bd'), mm)
    # manual add
    pg.click('#lostView [data-a=add]'); pg.fill('.ld-modal [name=number]', '+9607000000'); pg.fill('.ld-modal [name=deal]', 'Manual Shop'); pg.click('.ld-modal button[type=submit]'); pg.wait_for_timeout(300)
    check('manual lost deal added', pg.locator('#lostView .ld-card').count() == 2 and 'Manual Shop' in pg.inner_text('#lostView .ld-list'))
    # quick add
    pg.click('#ldQaTab'); pg.fill('#ldQaForm [name=number]', '+9607555555'); pg.fill('#ldQaForm [name=deal]', 'Quick Shop'); pg.select_option('#ldQaForm [name=plan]', 'Starter'); pg.select_option('#ldQaForm [name=billing]', 'Annual'); pg.wait_for_timeout(200)
    check('quick add auto price Starter annual 350', pg.input_value('#ldQaForm [name=price]') == '350')
    pg.click('#ldQaGo'); pg.wait_for_timeout(400)
    check('quick add entry listed', 'Quick Shop' in pg.inner_text('#lostView .ld-list') and pg.locator('#lostView .ld-card').count() == 3)
    pg.click('#ldQa [data-q=close]')
    # excel export + re-import elsewhere (round trip)
    with pg.expect_download() as dx: pg.click('#lostView [data-a=xlsx]')
    fx = os.path.join(tmp, 'x.xlsx'); dx.value.save_as(fx)
    check('xlsx downloaded', os.path.getsize(fx) > 1000 and dx.value.suggested_filename.endswith('.xlsx'))
    with pg.expect_download() as dh: pg.click('#lostView [data-a=html]')
    fh = os.path.join(tmp, 'x.html'); dh.value.save_as(fh); html = open(fh, encoding='utf8').read()
    check('html report has entries', 'Lost Deals Report' in html and 'Quick Shop' in html and 'Starter (Annual)' in html)
    # import the html report back after deleting the manual entries -> restored
    for _ in range(2):
        pg.click('#lostView [data-a=del]'); pg.wait_for_timeout(250)
    check('manual entries deleted', pg.locator('#lostView .ld-card').count() == 1)
    pg.set_input_files('input[type=file]', fh) if pg.locator('input[type=file]').count() else None
    with pg.expect_file_chooser() as fc: pg.click('#lostView [data-a=impf]')
    fc.value.set_files(fh); pg.wait_for_timeout(600)
    check('html report import restores entries', pg.locator('#lostView .ld-card').count() == 3 and 'Quick Shop' in pg.inner_text('#lostView .ld-list'), pg.locator('#lostView .ld-card').count())
    for _ in range(2):
        pg.click('#lostView [data-a=del]'); pg.wait_for_timeout(250)
    with pg.expect_file_chooser() as fc2: pg.click('#lostView [data-a=impf]')
    fc2.value.set_files(fx); pg.wait_for_timeout(900)
    check('excel import restores entries', pg.locator('#lostView .ld-card').count() == 3, pg.locator('#lostView .ld-card').count())
    # paste report
    rep = pg.evaluate("window.hubLost.report()")
    check('report text parses back', len(pg.evaluate("(t)=>window.hubLost.fromText(t).items", rep)) == 3, rep)
    # live update: change the stage of the lost task in day data -> disappears
    pg.evaluate("""(function(){var d=JSON.parse(localStorage.getItem('dayEndReport_v6'));Object.keys(d.days).forEach(function(k){var h=d.days[k].hours;Object.keys(h).forEach(function(x){(h[x].tasks||[]).forEach(function(t){if(t.stage==='Closed Lost All')t.stage='Interested'})})});localStorage.setItem('dayEndReport_v6',JSON.stringify(d))})()""")
    pg.click('.tab[data-t=tasks]'); pg.wait_for_timeout(500); pg.evaluate("hubShow('lost')"); pg.wait_for_timeout(500)
    check('task stage change removes it from Lost Deals', pg.locator('#lostView .ld-card').count() == 2 and 'Manual Shop' in pg.inner_text('#lostView .ld-list'))
    # switching away hides it, other tabs still work
    pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(400)
    check('switching away hides lost view', not pg.is_visible('#lostView') and pg.is_visible('#ticketsView'))
    pg.click('.tab[data-t=day]'); pg.wait_for_timeout(1200)
    check('day tab shows again', pg.is_visible('#fDay') and not pg.is_visible('#crmView') and not pg.is_visible('#lostView'))
    # backup includes the key
    snap = pg.evaluate("window.hubBackup.snapshot()")
    check('backup includes lostDeals_v1', 'lostDeals_v1' in json.dumps(snap))
    check('no script errors', not errs, errs)
print('ALL LOST TESTS PASSED' if all(res) else 'FAILED'); sys.exit(0 if all(res) else 1)
