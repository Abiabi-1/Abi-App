import json, os, sys
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import autopen
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, 'dist', 'index.html')
res = []
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True).new_page(); autopen(pg)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept('1'))
    pg.add_init_script("localStorage.setItem('hub_record_off','1')")
    pg.goto('file://' + APP); pg.wait_for_timeout(1500)
    pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(700)
    cols = pg.eval_on_selector_all('.cm-colh', 'e=>e.map(x=>x.querySelector("b").textContent.trim())')
    check('default columns', cols == ['Today', 'Pending', 'Waiting on us', 'Waiting on contact', 'Closed all', 'Closed this month'], cols)
    AUTO = pg.locator('.tc-col[data-col=s4] .tc-card').count()
    check('Day End Tickets Attended entries became closed tickets', AUTO >= 1, AUTO)
    def new(subj, **kw):
        pg.click('#ticketsView [data-a=new]'); pg.fill('.tc-modal [name=subject]', subj);
        for k, v in kw.items(): pg.select_option('.tc-modal [name=%s]' % k, label=v)
        pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(300)
    new('Printer broken', priority='High', category='Hardware')
    check('ticket created in Pending and Today', pg.locator('.tc-col[data-col=s1] .tc-card').count() == 1 and pg.locator('.tc-col[data-col=__today] .tc-card').count() == 1)
    check('badge counts open', pg.inner_text('#ticketBadge') == '1')
    # move via drag
    pg.drag_and_drop('.tc-col[data-col=s1] .tc-card', '.tc-col[data-col=s3] .cm-cards'); pg.wait_for_timeout(400)
    check('drag to Waiting on contact', pg.locator('.tc-col[data-col=s3] .tc-card').count() == 1)
    # closing requires resolution
    pg.click('.tc-card:has-text("Printer broken")'); pg.select_option('.tc-modal [name=stage]', label='Closed all'); pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(300)
    check('closing needs resolution', pg.locator('.tc-modal').count() == 1)
    pg.fill('.tc-modal [name=resolution]', 'Replaced cable'); pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(400)
    check('closed: in Closed all + Closed this month, badge 0', pg.locator('.tc-col[data-col=s4] .tc-card').count() == AUTO + 1 and pg.inner_text('#ticketBadge') == '0')
    # timeline note
    pg.click('.tc-col[data-col=s4] .tc-card:has-text("Printer broken")'); pg.fill('.tc-modal [name=newnote]', 'Called back'); pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(300)
    pg.click('.tc-col[data-col=s4] .tc-card:has-text("Printer broken")'); check('note + stage history in timeline', 'Called back' in pg.inner_text('.tc-hist') and 'Closed all' in pg.inner_text('.tc-hist')); pg.click('.tc-modal [data-x]')
    # list view + search
    pg.click('#ticketsView [data-v=list]'); pg.wait_for_timeout(300); pg.fill('#tcQ', 'Printer'); pg.wait_for_timeout(300)
    check('list view + search by subject', pg.locator('.tc-tr[data-id]').count() == 1, pg.locator('.tc-tr[data-id]').count())
    pg.fill('#tcQ', 'zzz'); pg.wait_for_timeout(300); check('search filters out', pg.locator('.tc-tr[data-id]').count() == 0); pg.fill('#tcQ', ''); pg.wait_for_timeout(200)
    # new pipeline
    pg.click('#ticketsView [data-a=newpipe]'); pg.fill('.tc-modal [name=n]', 'Billing'); pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(300)
    check('new pipeline selected with stages', pg.locator('.tc-seg button.on').first.inner_text() == 'Billing')
    pg.click('#ticketsView [data-v=board]'); pg.click('#ticketsView [data-a=stages]'); pg.click('.tc-modal [data-m=add]'); pg.wait_for_timeout(300)
    check('stage added', pg.locator('.tc-st').count() == 5)
    pg.fill('.tc-modal [name=sn4]', 'Escalated'); pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(300)
    check('stage appears as column', 'Escalated' in pg.inner_text('#ticketsView .cm-board'))
    # remove the stage again (no tickets)
    pg.click('#ticketsView [data-a=stages]'); pg.locator('.tc-modal [data-m=rm]').nth(4).click(); pg.wait_for_timeout(300); pg.click('.tc-modal button[type=submit]'); pg.wait_for_timeout(300)
    check('stage removed', 'Escalated' not in pg.inner_text('#ticketsView .cm-board'))
    # delete pipeline
    pg.click('#ticketsView [data-a=stages]'); pg.click('.tc-modal [data-m=delpipe]'); pg.wait_for_timeout(400)
    check('pipeline removed, Support remains', pg.locator('.tc-seg button').first.inner_text() == 'Support' and 'Billing' not in pg.inner_text('.tc-bar'))
    # persistence + csv
    st = json.loads(pg.evaluate("localStorage.getItem('tickets_v1')")); check('saved in tickets_v1', any(t.get('resolution') == 'Replaced cable' for t in st['tickets']))
    with pg.expect_download() as dl: pg.click('#ticketsView [data-a=xlsx]')
    import tempfile; tmp = tempfile.mkdtemp(); fx = os.path.join(tmp, 't.xlsx'); dl.value.save_as(fx)
    check('excel download', dl.value.suggested_filename.endswith('.xlsx') and os.path.getsize(fx) > 1000)
    with pg.expect_download() as dh: pg.click('#ticketsView [data-a=html]')
    fh = os.path.join(tmp, 't.html'); dh.value.save_as(fh); html = open(fh, encoding='utf8').read()
    check('report html', 'Tickets Report' in html and 'Printer broken' in html)
    # delete the manual ticket, import the html report -> back
    pg.click('#ticketsView [data-a=open]:has-text("Printer broken")'); pg.click('.tc-modal button:has-text("Delete ticket")'); pg.wait_for_timeout(300)
    check('ticket deleted', 'Printer broken' not in pg.inner_text('#ticketsView'))
    with pg.expect_file_chooser() as fc: pg.click('#ticketsView [data-a=impf]')
    fc.value.set_files(fh); pg.wait_for_timeout(700)
    check('html import brings the ticket back', 'Printer broken' in pg.inner_text('#ticketsView'))
    pg.click('#ticketsView [data-a=open]:has-text("Printer broken")'); pg.click('.tc-modal button:has-text("Delete ticket")'); pg.wait_for_timeout(300)
    with pg.expect_file_chooser() as fc2: pg.click('#ticketsView [data-a=impf]')
    fc2.value.set_files(fx); pg.wait_for_timeout(900)
    check('excel import brings the ticket back', 'Printer broken' in pg.inner_text('#ticketsView'))
    # quick add
    pg.click('#tcQaTab'); pg.fill('#tcQaForm [name=subject]', 'Quick ticket'); pg.click('#tcQaForm button[type=submit]'); pg.wait_for_timeout(400)
    check('quick add ticket', 'Quick ticket' in pg.inner_text('#ticketsView'))
    # deleting an auto ticket keeps it deleted; editing Day End removes untouched auto ticket
    d = json.loads(pg.evaluate("localStorage.getItem('dayEndReport_v6')")); n0 = AUTO
    for k, day in d['days'].items():
        for hk, h in day['hours'].items(): h['tickets'] = []
    pg.evaluate("(v)=>localStorage.setItem('dayEndReport_v6',v)", json.dumps(d)); pg.click('#ticketsView [data-v=list]'); pg.click('#ticketsView [data-v=board]'); pg.wait_for_timeout(600)
    pg.evaluate("window.hubTickets.syncDayEnd(); window.hubTickets.render()"); pg.wait_for_timeout(300)
    check('removing Day End entries removes untouched auto tickets', pg.locator('.tc-col[data-col=s4] .tc-card').count() < n0 + 1, pg.locator('.tc-col[data-col=s4] .tc-card').count())
    pg.click('.tab[data-t=day]'); pg.wait_for_timeout(1200)
    check('leaving hides tickets', not pg.is_visible('#ticketsView') and pg.is_visible('#fDay'))
    check('no script errors', not errs, errs)
print('ALL TICKET TESTS PASSED' if all(res) else 'FAILED'); sys.exit(0 if all(res) else 1)
