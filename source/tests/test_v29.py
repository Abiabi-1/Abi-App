import datetime
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500)
    fr=pg.frame(name='fDay')
    # Round 47: no e-mail box; copy chips = HubSpot link, deal name, notes, everything
    sec=fr.locator('.hour-block.is-now .section[data-section=tasks]')
    ok(sec.locator('.mail-btn').count()==0 and sec.locator('[data-f=email]').count()==0,'no e-mail box / mail button on the task form')
    sec.locator('[data-f=number]').first.fill('https://app.hubspot.com/contacts/1/deal/777'); sec.locator('[data-f=deal]').first.fill('Acme'); sec.locator('[data-f=notes]').first.fill('wants quote')
    sec.locator('[data-add],.add-btn,button[type=submit]').first.click(); pg.clock.run_for(500)
    en=fr.locator('.hour-block.is-now .section[data-section=tasks] .entry').first
    ok(en.count()==1,'entry added')
    en.hover(); chips=en.locator('.cp-chip')
    ok(chips.count()>=3,'copy chips (%d)'%chips.count()); print([chips.nth(i).inner_text() for i in range(chips.count())])
    ok('someone@example.test' not in en.inner_text() and '@' not in en.inner_text(),'no e-mail shown')
    # moon clock state
    pg.evaluate("hubShow('deals')"); pg.clock.run_for(1500)
    pg.evaluate("hubHR.act('in')"); pg.clock.run_for(3000)
    ok(pg.locator('#hbMoon').get_attribute('data-clk')=='work','moon work state')
    ok(pg.locator('#hbMoon .mn-l').text_content()=='left' and pg.locator('#hbMoon .mn-s').text_content().startswith('in'),'moon: time left + small clocked-in line: '+pg.locator('#hbMoon .mn-s').text_content())
    # HR
    pg.evaluate("hubHR.open('dash')"); pg.clock.run_for(500)
    ok(pg.locator('#hrOv .hr-more').count()==1,'tabs overflow button'); pg.locator('#hrOv .hr-more').click()
    ok(pg.locator('.hr-tmenu button').count()>10,'tabs menu lists all'); pg.locator('.hr-tmenu button[data-t=pay]').click(); 
    ok(pg.locator('#hrOv .hr-tabs button.on').inner_text().startswith('Pay'),'tab switched')
    pg.evaluate("hubHR.close()")
    # delete punch via dblclick in clock sheet
    pg.evaluate("hubHR.openClock()"); pg.clock.run_for(300)
    d=pg.locator('.hr-pdq').first; ok(d.count()==1,'delete btn present')
    d.evaluate("b=>b.click()"); ok(pg.evaluate("hubHR.lastBy(hubHR.today()).in!=null"),'single click does not delete')
    d.evaluate("b=>b.click()"); pg.clock.run_for(300)  # Round 34: two taps delete (first arms, second confirms)
    ok(pg.evaluate("hubHR.lastBy(hubHR.today()).in==null"),'double click deletes')
    pg.evaluate("document.querySelectorAll('.hr-ov2').forEach(x=>x.remove())")
    # pick a time (forgotten clock-in) – via the API and the fDay hover button
    pg.evaluate("hubHR.actAt('out', new Date('2026-11-20T18:05:00').getTime(), {why:'forgot'})")
    ok(pg.evaluate("(hubHR.lastBy('2026-11-20').out||{}).ed===1"),'actAt stamps a past day, marked edited')
    pg.evaluate("hubHR.pick('bs')"); ok(pg.locator('.hr-fm input[type=time]').count()==1,'pick dialog opens'); pg.evaluate("document.querySelectorAll('.hr-fm').forEach(x=>x.remove())")
    pg.clock.run_for(1500); fr.locator('#clkStrip [data-ca]').first.dispatch_event('contextmenu'); ok(pg.locator('.hr-fm').count()==1,'fDay right-click on clock button opens picker'); pg.evaluate("document.querySelectorAll('.hr-fm').forEach(x=>x.remove())")
    # ---- stage logic: only the latest entry decides; soft stages become a flag ----
    pg.evaluate("""(()=>{const d={days:{'2026-11-18':{date:'2026-11-18',hours:{'9am':{tasks:[{number:'7771111',deal:'StageCo',notes:'interested wants demo',stage:'Interested',at:Date.parse('2026-11-18T09:30:00')}]}}},
      '2026-11-19':{date:'2026-11-19',hours:{'9am':{tasks:[{number:'7771111',deal:'StageCo',notes:'no answer, did not pick up',at:Date.parse('2026-11-19T09:30:00')}]}}},
      '2026-11-20':{date:'2026-11-20',hours:{'9am':{tasks:[{number:'7771111',deal:'StageCo',notes:'sent them the price list',at:Date.parse('2026-11-20T09:30:00')}]}}},
      '2026-11-21':{date:'2026-11-21',hours:{'9am':{tasks:[{number:'7772222',deal:'FlagCo',notes:'unable to send email, bounced; no answer',at:Date.parse('2026-11-21T09:30:00')}]}}}}};
      localStorage.setItem('dayEndReport_v6',JSON.stringify(d)); })()""")
    pg.reload(); pg.clock.run_for(1500)
    r=pg.evaluate("""(()=>{const L=hubDeals.deals().list;const f=n=>L.filter(d=>d.name===n)[0]||{};return [f('StageCo').stage,f('StageCo').flag,f('FlagCo').stage,f('FlagCo').flag,hubDeals.reachState(f('FlagCo'),'mail'),hubDeals.reachState(f('StageCo'),'mail'),hubDeals.reachState(f('StageCo'),'wa')]})()""")
    print(r)
    ok(r[0]=='Interested','old No response text no longer overrides: stage stays %s'%r[0])
    ok(r[3]=='No response' and r[2]!='No response','soft stage from note becomes flag only')
    ok(r[4]=='bad','email red when latest note says unable'); ok(r[5]=='none','email neutral otherwise (no email saved)'); ok(r[6]=='none','WhatsApp neutral by default')
    # ---- black palette ----
    ok(pg.evaluate("hubPalette.list().map(x=>x.id).slice(0,3).join()")=='red,mono,grey','Black is second in the palette list')
    pg.evaluate("hubPalette.apply('mono')"); pg.wait_for_timeout(1500)
    ok(pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--t0').trim()")=='#000000','black t0 is pure black')
    ok(pg.evaluate("(window.__palRGB||[[0]])[0][0]")==255,'moon/stars glow is white')
    # ---- automations: quick rule, folder icon/rename of built-in ----
    pg.evaluate("hubAuto.open('rules')")
    ok(pg.locator('.au-q').count()==1,'quick rule panel'); 
    pg.evaluate("hubPalette.apply('red')")
    # hub deals row hover chips
    pg.keyboard.press('Escape'); pg.clock.run_for(400)
    pg.evaluate("hubShow('dealboard')"); pg.clock.run_for(1500)
    row=pg.locator('#dealsView .dl-tr:not(.dl-th)[data-key], #dealsView .cm-pc[data-key]').first
    print('rows',pg.locator('#dealsView [data-key]').count(), pg.evaluate("document.querySelector('#dealsView [data-key]').outerHTML.slice(0,160)"))
    bb=row.bounding_box(); print(bb); bb=row.locator('b').first.bounding_box(); pg.mouse.move(bb['x']+5,bb['y']+5); pg.wait_for_timeout(300)
    if not pg.locator('#hubRowCopy.show').count(): row.evaluate("r=>r.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}))"); print('manual dispatch', pg.locator('#hubRowCopy.show').count(), pg.evaluate("(()=>{const r=document.querySelector('#dealsView .cm-pc[data-key]').getBoundingClientRect();return [r.top,r.right,innerWidth]})()"))
    print(pg.evaluate("(()=>{const e=document.elementFromPoint(%d,%d);return e&&(e.outerHTML.slice(0,200)+' || '+e.parentElement.outerHTML.slice(0,120))})()"%(bb['x']+30,bb['y']+10)+""))
    print(pg.evaluate("document.getElementById('hubRowCopy').outerHTML.slice(0,200)"))
    ok(pg.locator('#hubRowCopy.show button').count()>=2,'hub deals row shows copy chips')
    fr=pg.frame(name='fDay')
    pg.evaluate("document.querySelectorAll('.hr-fm,.hr-ov2').forEach(x=>x.remove())")
    pg.evaluate("hubShow('day')"); pg.clock.run_for(500)
    pg.evaluate("hubHR.act('in')"); pg.clock.run_for(2500)
    pid=pg.evaluate("hubHR.lastBy(hubHR.today()).in.id")
    pg.evaluate("hubHR.adjust(hubHR.today(),'%s',Date.now()-3*3600*1000,'t')"%pid); pg.clock.run_for(2500)
    ok(':' in fr.locator('#countdownTime').inner_text(),'Day End moon keeps time left: '+fr.locator('#countdownTime').inner_text())
    ok(fr.locator('#clkSmall').count()==1 and fr.locator('#clkSmall').text_content().startswith('in'),'Day End moon small clocked-in line')
    pg.evaluate("hubHR.act('out')"); pg.clock.run_for(2500)
    ok(fr.locator('#countdownLabel').text_content() in ('left','to start','overtime','standby'),'Day End moon returns to shift countdown after clock-out: '+fr.locator('#countdownLabel').text_content())
    # auto stage from the latest previous note
    pg.evaluate("hubShow('day')"); pg.clock.run_for(500); fr=pg.frame(name='fDay')
    sec=fr.locator('.hour-block.is-now .section[data-section=tasks]')
    sec.locator('[data-f=deal]').first.fill('StageCo'); sec.locator('[data-f=notes]').first.fill('called again')
    sec.locator('[data-add],.add-btn,button[type=submit]').first.click(); pg.clock.run_for(500)
    ok(pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('dayEndReport_v6')).days;let r=null;Object.values(s).forEach(d=>Object.values(d.hours||{}).forEach(h=>(h.tasks||[]).forEach(t=>{if(t.notes==='called again')r=t})));return r&&r.stage+'|'+r.stageAuto})()")=='Interested|1','forgotten stage filled from the latest earlier stage (Interested)')
    # hold copy button -> clear
    pg.evaluate("hubShow('day')"); pg.clock.run_for(500); fr=pg.frame(name='fDay')
    inp=fr.locator('.hour-block.is-now .section[data-section=tasks] [data-f=deal]').first; inp.fill('to be cleared'); inp.scroll_into_view_if_needed(); pg.wait_for_timeout(500); inp.hover(); pg.wait_for_timeout(500); inp.hover(); pg.wait_for_timeout(300)
    cb=fr.locator('#hubCopyFloat'); ok(cb.is_visible(),'copy button visible on hover')
    cb.dispatch_event('pointerdown',{'button':0}); pg.wait_for_timeout(900)
    ok(cb.evaluate("b=>b.classList.contains('clr')"),'holding turns the copy button into ✕'); cb.dispatch_event('pointerup'); cb.dispatch_event('click'); pg.wait_for_timeout(200)
    ok(inp.input_value()=='','hold + release clears the box')
    inp.fill('keep me'); inp.hover(); pg.wait_for_timeout(300); bb=cb.bounding_box(); pg.mouse.move(bb['x']+10,bb['y']+10); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(200)
    ok(inp.input_value()=='keep me','a quick tap only copies')
    pg.evaluate("hubNav.open()"); ok(pg.locator('#navDrawer [data-nv=hr]').count()==1,'nav drawer HR entry')
    ok(not errs,'no page errors %s'%errs[:2]); b.close()
print('FAILS',bad)
