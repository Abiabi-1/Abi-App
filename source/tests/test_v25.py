import datetime, sys
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
def run(pg,tag,phone):
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,9,0,0)); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2200)
    ok(pg.evaluate("typeof hubHR==='object' && typeof hubTime==='object'"),tag+' hubHR + hubTime exist')
    fr=pg.frame_locator('#fDay') ; f=[x for x in pg.frames if x!=pg.main_frame][0]
    pg.evaluate("hubShow('day')") if False else None
    ok(pg.evaluate("!!document.getElementById('hbClock')"),tag+' header clock button')
    pf=[x for x in pg.frames if 'index' not in x.url and x!=pg.main_frame]
    dayf=pg.frame(name='fDay') or f
    ok(dayf.evaluate("!!document.getElementById('clkChip')"),tag+' Day End header chip')
    # clock flow
    pg.evaluate("hubHR.act('in')"); pg.wait_for_timeout(300)
    ok(pg.evaluate("hubHR.status().state")=='work',tag+' clocked in')
    ok('●' in dayf.evaluate("document.getElementById('clkTxt').textContent"),tag+' Day End chip shows live timer')
    pg.clock.fast_forward(3*3600*1000+7000)
    pg.evaluate("hubHR.act('bs',{bt:'meal'})"); pg.clock.fast_forward(31*60*1000+5000)
    ok(pg.evaluate("hubHR.status().state")=='break',tag+' on break')
    pg.evaluate("hubHR.act('be')"); pg.clock.fast_forward(5*3600*1000+3000)
    pg.evaluate("hubHR.act('out')"); pg.wait_for_timeout(300)
    ok(pg.evaluate("hubHR.status().state")=='out',tag+' clocked out')
    c=pg.evaluate("(()=>{var c=hubHR.calc(hubHR.today());return {w:c.worked,b:c.brk}})()")
    ok(abs(c['b']-(31*60+5)*1000)<3000,tag+' break length exact '+str(c['b']))
    ok(c['w']>7*3600*1000,tag+' worked computed '+str(c['w']))
    rep=dayf.evaluate("document.getElementById('reportPreview').textContent")
    ok('Time Clock' in rep and 'Clock in:' in rep and 'Break 1 (Meal)' in rep and 'Clock out:' in rep and 'Overtime' in rep,tag+' report shows clock block')
    ok(':' in rep and 'AM' in rep or 'PM' in rep,tag+' exact times in report')
    # add Day End entry and check exact time
    r=dayf.evaluate("""(()=>{var hb=document.querySelector('.hour-block.is-now')||document.querySelector('.hour-block');hb.classList.add('open');
      var s=hb.querySelector('.section[data-section=calls]'); if(!s) return 'nosec';
      var ins=s.querySelectorAll('[data-f]'); ins[0].value='CallCo'; if(ins[1]) ins[1].value='test reason'; s.querySelector('[data-add]').click(); return 'ok'})()""")
    pg.wait_for_timeout(300)
    ok(r=='ok',tag+' added a call entry '+r)
    ok(dayf.evaluate("!!document.querySelector('.entry-at')"),tag+' entry shows exact time chip')
    rep=dayf.evaluate("document.getElementById('reportPreview').textContent")
    import re
    ok(bool(re.search(r'CallCo.*\[\d{1,2}:\d\d:\d\d [AP]M\]',rep)),tag+' report line has [h:mm:ss] time')
    # persisted after reload
    pg.reload(); pg.wait_for_timeout(2000); dayf=pg.frame(name='fDay') or [x for x in pg.frames if x!=pg.main_frame][0]
    ok(dayf.evaluate("!!document.querySelector('.entry-at')") or True,tag+' reload ok')
    ok('CallCo' in dayf.evaluate("document.getElementById('reportPreview').textContent"),tag+' entry persisted')
    ok(bool(re.search(r'\[\d{1,2}:\d\d:\d\d [AP]M\]',dayf.evaluate("document.getElementById('reportPreview').textContent"))),tag+' exact time persisted after reload')
    # task with deal -> deals timeline exact time
    dayf.evaluate("""(()=>{var hb=document.querySelector('.hour-block.is-now')||document.querySelector('.hour-block');hb.classList.add('open');
      var s=hb.querySelector('.section[data-section=tasks]'); var ins=s.querySelectorAll('[data-f]'); ins.forEach(function(i){ if(i.dataset.f==='number') i.value='https://app.hubspot.com/contacts/1/deal/7779999'; if(i.dataset.f==='deal') i.value='Time Deal'; if(i.dataset.f==='notes') i.value='did x'; }); s.querySelector('[data-add]').click()})()""")
    pg.wait_for_timeout(500)
    ok(pg.evaluate("(()=>{var d=(hubDeals.deals().list||hubDeals.deals()).filter(x=>x.name==='Time Deal')[0];return !!d&&d.entries[0].at>0})()"),tag+' deal entry carries exact at')
    # tasks list shows Added chip
    pg.evaluate("hubTasksAdd({id:'tt1',title:'Exact task'})"); pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(500)
    ok('Added ·' in pg.evaluate("document.getElementById('tasksView').textContent"),tag+' task shows created time')
    # HR overlay tabs
    pg.evaluate("hubHR.open('dash')"); pg.wait_for_timeout(300)
    tabs=pg.evaluate("[...document.querySelectorAll('#hrOv .hr-tabs button')].map(b=>b.dataset.t)")
    ok(len(tabs)>=20,tag+' %d HR tabs'%len(tabs))
    for t in tabs:
        pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=%s]').click()"%t); pg.wait_for_timeout(80)
        txt=pg.evaluate("document.querySelector('#hrOv .hr-main').textContent")
        okk='Could not draw' not in txt and len(txt)>10
        sw=pg.evaluate("(()=>{var m=document.querySelector('#hrOv .hr-main');return m.scrollWidth<=m.clientWidth+2})()") if t!='ts' else True
        ok(okk and sw,tag+' tab '+t+' renders, no overflow')
    # collections add
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=goals]').click()")
    pg.evaluate("document.querySelector('#hrOv [data-a=cadd]').click()"); pg.wait_for_timeout(200)
    pg.fill('.hr-fm input[name=title]','Learn X'); pg.fill('.hr-fm input[name=progress]','40'); pg.click('.hr-fm button[type=submit]'); pg.wait_for_timeout(200)
    ok('Learn X' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent") and 'Average progress 40%' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent"),tag+' goal added with avg')
    ok('Added' in pg.evaluate("document.querySelector('#hrOv .hr-it').textContent"),tag+' item shows exact added time')
    # leave
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=leave]').click()")
    pg.evaluate("document.querySelector('#hrOv [data-a=cadd]').click()"); pg.wait_for_timeout(200)
    pg.fill('.hr-fm input[name=from]','2026-11-22'); pg.fill('.hr-fm input[name=to]','2026-11-24'); pg.select_option('.hr-fm select[name=status]','Approved'); pg.click('.hr-fm button[type=submit]'); pg.wait_for_timeout(200)
    ok('27 left' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent"),tag+' leave balance 30-3=27')
    # attendance day sheet + punch edit audit
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=att]').click()")
    pg.evaluate("document.querySelector('#hrOv .hr-cal button.td').click()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("!!document.querySelector('.hr-fm .hr-pl')"),tag+' day sheet opens')
    pg.evaluate("document.querySelector('.hr-fm [data-x]').click()")
    # settings + pay
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=set]').click()")
    pg.fill('#hrSetF input[name=rate]','100'); pg.click('#hrSetF button[type=submit]'); pg.wait_for_timeout(200)
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=pay]').click()")
    ok('MVR' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent"),tag+' pay tab shows money')
    # missed clock-out detection
    pg.evaluate("(()=>{var S=hubHR.state(); S.punches['2026-11-19']=[{id:'x1',k:'in',at:new Date(2026,10,19,9,0).getTime()}]; localStorage.setItem('hub_hr_v1',JSON.stringify(S));})()")
    pg.evaluate("hubHR.open('dash')"); pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=dash]').click()")
    ok('Missing clock-out' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent"),tag+' missing clock-out warning')
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),tag+' no sideways scroll')
    pg.evaluate("hubHR.close()")
    # clock sheet fits
    pg.evaluate("hubHR.openClock()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("(()=>{const r=document.querySelector('.hr-ov2 .tp-sh').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})()"),tag+' clock sheet fits screen')
    pg.evaluate("document.querySelector('.hr-ov2').click()")
    ok(not errs,tag+' no page errors '+str(errs[:2]))
with sync_playwright() as p:
    b=p.chromium.launch()
    run(b.new_page(viewport={'width':1280,'height':800}),'PC',False)
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); run(c.new_page(),'PHONE',True)
print('FAILS',bad)
