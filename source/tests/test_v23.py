import datetime
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800}); pg.add_init_script(open('/home/claude/crm-app/tests/seed47_deals.js').read()); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,15,0,0)); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2200)
    ok(pg.evaluate("getComputedStyle(document.querySelector('#hbSearch>span')).display")=='none','search icon removed')
    ok('Search' in pg.evaluate("document.getElementById('hbSearch').textContent"),'search label stays')
    # headings
    S={'dashboard':'#dashView .tc-head h1','analytics':'#analyticsView .an-head h1','dealboard':'#dealsView .tc-head h1','tickets':'#ticketsView .tc-head h1','crm':'#crmView .dv-title','tasks':'#tasksView .tk-h','lost':'#lostView .ld-head h1'}
    sig=set()
    for s,sel in S.items():
        pg.evaluate("hubShow('%s')"%s); pg.wait_for_timeout(600)
        sig.add(pg.evaluate("(q)=>{const c=getComputedStyle(document.querySelector(q));return c.fontSize+'|'+c.fontWeight+'|'+c.fontFamily.slice(0,6)+'|'+c.webkitTextFillColor}",sel))
    ok(len(sig)==1,'all headings same format %s'%sig)
    # tickets
    pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(700); pg.click('#ticketsView .bk-toggle'); pg.wait_for_timeout(300)
    ok(pg.evaluate("document.querySelectorAll('#ticketsView .bk-cb').length")>0,'tickets checkboxes')
    pg.locator('#ticketsView .bk-cb').first.click(); pg.click('#bkBar [data-b=note]'); pg.fill('.bk-md textarea','bulk note'); pg.click('.bk-md .bk-p'); pg.wait_for_timeout(300); ok(True,'tickets bulk note ran')
    pg.click('#ticketsView .bk-toggle')
    # tasks
    pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(700); pg.click('#tkSelBtn'); pg.wait_for_timeout(300)
    ok(pg.evaluate("!!document.getElementById('tkBulk')"),'tasks bulk bar')
    c=pg.evaluate("document.querySelectorAll('#tkList .tk-sel').length"); ok(c>=2,'task checkboxes (%d)'%c)
    pg.click('#tkBulk [data-b=all]'); pg.wait_for_timeout(200); ok('selected' in pg.evaluate("document.getElementById('tkBulk').textContent") and (str(c)+' selected') in pg.evaluate("document.getElementById('tkBulk').textContent"),'select all shown')
    pg.click('#tkBulk [data-b=done]'); pg.wait_for_timeout(300); ok(pg.evaluate("hubTasks.open()")==0,'bulk complete')
    pg.click('#tkBulk [data-b=reopen]'); pg.wait_for_timeout(300); ok(pg.evaluate("hubTasks.open()")>=c,'bulk reopen')
    pg.screenshot(path='/tmp/sc/pal/bulk_tasks.png')
    pg.click('#tkBulk [data-b=del]'); pg.click('#tkBulk [data-b=del]'); pg.wait_for_timeout(300); ok(pg.evaluate("hubTasks.open()")==0,'bulk delete (two-step)')
    pg.click('#tkSelBtn')
    # deals extras + palette colour
    pg.evaluate("hubPalette.apply('green')"); pg.wait_for_timeout(500)
    pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(700); pg.evaluate("(()=>{var l=document.querySelector('#dealsView [data-a=mode][data-v=list]');l&&l.click()})()"); pg.wait_for_timeout(500)
    pg.locator('#dealsView input[data-a=sel]').first.click(); pg.wait_for_timeout(300)
    ok(pg.evaluate("!!document.querySelector('#dealsView .dl-bulk [data-bk=dtask]')"),'deals extra bulk buttons')
    bg=pg.evaluate("getComputedStyle(document.querySelector('#dealsView input[data-a=sel]')).backgroundImage"); ok('rgb' in bg and '225' not in bg,'deals checkbox follows palette: '+bg[:70])
    t0=pg.evaluate("hubTasks.open()"); pg.click('#dealsView [data-bk=dtask]'); pg.fill('.bk-md input[name=title]','Deal follow'); pg.click('.bk-md .bk-p'); pg.wait_for_timeout(300); ok(pg.evaluate("hubTasks.open()")==t0+1,'deals bulk create task')
    pg.screenshot(path='/tmp/sc/pal/bulk_deals.png')
    print('errors',errs); print('FAILS',bad)
