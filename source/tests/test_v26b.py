import datetime
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
def run(pg,tag):
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,10,0,0)); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2200)
    f=pg.frame(name='fDay') or [x for x in pg.frames if x!=pg.main_frame][0]
    # moon-card clock strip
    ok(f.evaluate("!!document.querySelector('.shift-card #clkStrip')"),tag+' clock strip on moon card')
    f.evaluate("document.querySelector('#clkStrip [data-ca=in]').click()"); pg.wait_for_timeout(700)
    ok(pg.evaluate("hubHR.status().state")=='work',tag+' clock in from moon card')
    ok(f.evaluate("document.querySelectorAll('#clkStrip .clk-t:not(.none)').length")>=1,tag+' strip shows exact in-time')
    # adjust punch time from Day End
    f.evaluate("document.querySelector('#clkStrip [data-pt]').click()"); pg.wait_for_timeout(200)
    f.evaluate("(()=>{var i=document.querySelector('.clk-ov input');i.value='09:15:30';document.querySelector('.clk-ov [data-ok]').click()})()"); pg.wait_for_timeout(500)
    ok('9:15:30' in pg.evaluate("hubHR.time.t(hubHR.lastBy(hubHR.today()).in.at)"),tag+' punch adjusted to 9:15:30')
    ok(any('Adjusted' in a['what'] for a in pg.evaluate("hubHR.state().audit")),tag+' adjustment audited')
    # add entry and adjust its time
    f.evaluate("""(()=>{var hb=document.querySelector('.hour-block.is-now')||document.querySelector('.hour-block');hb.classList.add('open');var s=hb.querySelector('.section[data-section=whatsapp]');var ins=s.querySelectorAll('[data-f]');ins[0].value='5551234';if(ins[1])ins[1].value='hello';s.querySelector('[data-add]').click()})()""")
    pg.wait_for_timeout(300)
    f.evaluate("document.querySelector('.entry-at[data-edat]').click()"); pg.wait_for_timeout(200)
    f.evaluate("(()=>{var i=document.querySelector('.clk-ov input');i.value='09:45:10';document.querySelector('.clk-ov [data-ok]').click()})()"); pg.wait_for_timeout(300)
    rep=f.evaluate("document.getElementById('reportPreview').textContent")
    ok('[9:45:10 AM]' in rep,tag+' entry time adjusted and in report')
    pg.evaluate("hubHR.act('out')")
    # HR new features
    pg.evaluate("hubHR.open('trk')"); pg.wait_for_timeout(200)
    pg.evaluate("document.querySelector('#hrOv [data-a=trkstart]').click()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("!!document.getElementById('hrTrkLive')"),tag+' tracker running')
    pg.clock.fast_forward(65000); pg.evaluate("document.querySelector('#hrOv [data-a=trkstop]').click()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("hubHR.state().col.tracker.length")==1,tag+' tracked entry saved')
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=leave]').click()")
    ok('Leave year 2026' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent"),tag+' leave year shown')
    pg.evaluate("document.querySelector('#hrOv [data-a=ly][data-d=\"1\"]').click()")
    ok('Leave year 2027' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent"),tag+' leave year next')
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=onb]').click()"); pg.evaluate("document.querySelector('#hrOv [data-a=tpl][data-t=on]').click()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("hubHR.state().col.onboarding.length")>=6,tag+' onboarding template loaded')
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=pol]').click()"); pg.evaluate("document.querySelector('#hrOv [data-a=cadd]').click()"); pg.wait_for_timeout(150)
    pg.fill('.hr-fm input[name=title]','Conduct'); pg.click('.hr-fm button[type=submit]'); pg.wait_for_timeout(150)
    pg.evaluate("document.querySelector('#hrOv [data-a=sign]').click()"); pg.wait_for_timeout(150); pg.fill('.hr-fm input[name=n]','Abi'); pg.click('.hr-fm button[type=submit]'); pg.wait_for_timeout(200)
    ok('Signed by Abi' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent"),tag+' policy e-sign with exact time')
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=sur]').click()"); pg.evaluate("document.querySelector('#hrOv [data-a=cadd]').click()"); pg.wait_for_timeout(150)
    pg.fill('.hr-fm input[name=title]','Pulse'); pg.fill('.hr-fm textarea[name=questions]','Workload\nSupport'); pg.click('.hr-fm button[type=submit]'); pg.wait_for_timeout(150)
    pg.evaluate("document.querySelector('#hrOv [data-a=respond]').click()"); pg.wait_for_timeout(150); pg.fill('.hr-fm input[name=q0]','4'); pg.fill('.hr-fm input[name=q1]','5'); pg.click('.hr-fm button[type=submit]'); pg.wait_for_timeout(200)
    ok('Workload: 4.0' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent"),tag+' survey response averaged')
    pg.evaluate("hubHR.close()")
    # reports
    for name,fn in [('Call log','callLog(30)'),('Renewals board','board()'),('Speed report','speed()')]:
        pg.evaluate("hubReports."+fn); pg.wait_for_timeout(150)
        ok(pg.evaluate("!!document.querySelector('.hr-wide')"),tag+' '+name+' opens')
        ok(pg.evaluate("(()=>{const r=document.querySelector('.hr-wide').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1})()"),tag+' '+name+' fits screen')
        pg.evaluate("document.querySelector('.hr-fm [data-x]').click()")
    # sort + views on contacts
    pg.evaluate("hubCRM.create && hubCRM.create({first:'Zed',company:'Zed Co',phones:['7770001']})"); pg.evaluate("hubCRM.create && hubCRM.create({first:'Amy',company:'Amy Co',phones:['7770002']})")
    pg.evaluate("hubShow('crm')"); pg.wait_for_timeout(900)
    ok(pg.evaluate("!!document.querySelector('#crmView table thead th[data-sorth]')"),tag+' contact headers sortable')
    pg.evaluate("document.querySelector('#crmView table thead th[data-sorth]').click()"); pg.wait_for_timeout(300)
    first=pg.evaluate("document.querySelector('#crmView table tbody tr td b').textContent")
    pg.evaluate("document.querySelector('#crmView table thead th[data-sorth]').click()"); pg.wait_for_timeout(300)
    second=pg.evaluate("document.querySelector('#crmView table tbody tr td b').textContent")
    ok(first!=second,tag+' sort toggles order '+first+' / '+second)
    ok(pg.evaluate("!!document.querySelector('#crmView .col-pick [data-cp]')"),tag+' column picker present')
    pg.evaluate("document.querySelector('#crmView [data-cp]').click()"); pg.wait_for_timeout(150)
    pg.evaluate("document.querySelector('.hr-fm [data-ci=\"1\"]').click()"); pg.evaluate("document.querySelector('.hr-fm [data-ok]').click()"); pg.wait_for_timeout(300)
    ok(pg.evaluate("getComputedStyle(document.querySelector('#crmView table thead th:nth-child(2)')).display")=='none',tag+' column hidden')
    ok(pg.evaluate("!!document.querySelector('#crmView .vw-bar [data-vw=menu]')"),tag+' saved views button')
    pg.evaluate("document.querySelector('#crmView [data-vw=menu]').click()"); pg.wait_for_timeout(150)
    pg.fill('.hr-fm input','My view'); pg.evaluate("document.querySelector('.hr-fm [data-ok]').click()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('hub_views')).crmView.length")==1,tag+' view saved')
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),tag+' no sideways scroll')
    ok(not errs,tag+' no page errors '+str(errs[:2]))
with sync_playwright() as p:
    b=p.chromium.launch()
    run(b.new_page(viewport={'width':1280,'height':800}),'PC')
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); run(c.new_page(),'PHONE')
print('FAILS',bad)
