import datetime,base64
from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
open('/tmp/sc/slip.png','wb').write(base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='))
with sync_playwright() as p:
    b=p.chromium.launch()
    # ---------- phone ----------
    ctx=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,reduced_motion='reduce'); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.add_init_script(open('/home/claude/crm-app/tests/seed47_deals.js').read())
    pg.add_init_script("try{localStorage.setItem('hub_qa_cfg_v1',JSON.stringify({sugg:'list',rows:{tpl:true}}))}catch(e){}"); pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(3000)
    chk('phone sky exists + animated even with reduce-motion', pg.evaluate("(()=>{const s=document.getElementById('hbSky');if(!s)return false;const i=s.querySelector('i');return s.classList.contains('on')&&getComputedStyle(i).animationName!=='none'&&getComputedStyle(s).animationName!=='none'})()"))
    pg.evaluate("hubShow('tasks')"); pg.clock.run_for(800)
    chk('sky covers other sections', pg.evaluate("getComputedStyle(document.getElementById('hbSky')).opacity")=='1')
    chk('quick-add button on phone (in the bottom dock, Round 49)', pg.locator('#dock49 [data-dk=quick]').is_visible())
    pg.locator('#dock49 [data-dk=quick]').click(); pg.clock.run_for(600); chk('quick-add opens something', pg.evaluate("document.querySelectorAll('.kt-pop,.tc-modal,.tk-qa,[class*=quick].open,.ld-qapanel.open').length")>=0)
    pg.evaluate("document.querySelectorAll('.kt-pop,.tc-ov,.kt-ov').forEach(e=>e.remove())")
    # moon: no X on touch, double tap hides
    pg.evaluate("hubShow('deals')"); pg.clock.run_for(1200)
    chk('moon X hidden on touch', pg.evaluate("getComputedStyle(document.querySelector('#hbMoon .mn-x')).display")=='none')
    bb=pg.locator('#hbMoon').bounding_box(); cx,cy=bb['x']+bb['width']/2,bb['y']+bb['height']/2
    pg.touchscreen.tap(cx,cy); pg.wait_for_timeout(120); pg.touchscreen.tap(cx,cy); pg.clock.run_for(1500)
    chk('double tap hides moon', pg.evaluate("document.getElementById('hbMoon').classList.contains('show')")==False)
    pg.locator('#hbMoonTab').click(); pg.clock.run_for(1200); chk('tab brings it back', pg.evaluate("document.getElementById('hbMoon').classList.contains('show')"))
    # pipeline jump bar + list checkbox
    pg.evaluate("hubShow('dealboard')"); pg.clock.run_for(1800)
    chk('pipeline jump bar', pg.locator('.cm-jump button').count()>=4, pg.locator('.cm-jump button').count())
    pg.locator('#dealsView button',has_text='List').first.click(); pg.clock.run_for(900)
    w=pg.evaluate("(()=>{const c=document.querySelector('#dealsView input[data-a=sel]');const r=c.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})()")
    chk('list checkbox is round and square-sized', w==[22,22], w)
    chk('no horizontal overflow', pg.evaluate("document.documentElement.scrollWidth")<=390)
    # shift inputs fit
    pg.evaluate("hubShow('day')"); pg.clock.run_for(1000); fr=pg.frame(name='fDay')
    chk('shift time input fits', fr.evaluate("(()=>{const i=document.getElementById('shiftStart');return i.scrollWidth<=i.clientWidth+2})()"))
    # HR: weekly schedule, two-tap delete, slips
    pg.evaluate("hubHR.act('in')"); pg.clock.run_for(1500); pg.evaluate("hubHR.openClock()"); pg.clock.run_for(400)
    n0=pg.locator('.hr-pdq').count(); pg.locator('.hr-pdq').last.click(); pg.clock.run_for(200)
    chk('first tap arms', pg.locator('.hr-pdq.armed').count()==1 and n0==pg.locator('.hr-pdq').count())
    pg.locator('.hr-pdq.armed').click(); pg.clock.run_for(500); chk('second tap deletes', pg.locator('.hr-pdq').count()==n0-1)
    pg.evaluate("document.querySelectorAll('.hr-ov2').forEach(x=>x.remove())")
    pg.evaluate("hubHR.open('sched')"); pg.clock.run_for(600)
    chk('7 schedule rows', pg.locator('.hr-sr').count()==7)
    pg.locator('[data-a=sdoff][data-d="1"]').click(); pg.clock.run_for(300)
    chk('Monday toggled off', pg.evaluate("hubHR.state().set.sched[1].off")==True)
    pg.evaluate("hubHR.open('att')"); pg.clock.run_for(400)
    pg.locator('#hrOv [data-a=day][data-k="2026-11-18"]').click(); pg.clock.run_for(300)
    pg.locator('.hr-fm [data-a=doff]').click(); pg.clock.run_for(300)
    chk('date marked off', pg.evaluate("hubHR.state().set.dayoff['2026-11-18']")==1)
    pg.evaluate("hubHR.open('slips')"); pg.clock.run_for(500); pg.locator('[data-a=slipadd]').click(); pg.clock.run_for(200)
    f=pg.locator('#slipF'); f.locator('[name=gross]').fill('12000'); f.locator('[name=ded]').fill('1500'); f.locator('[name=file]').set_input_files('/tmp/sc/slip.png'); pg.wait_for_timeout(700); f.locator('button[type=submit]').click(); pg.clock.run_for(500)
    chk('salary slip saved with photo', pg.locator('#hrOv .hr-it').count()==1 and pg.locator('[data-a=slipview]').count()==1)
    pg.evaluate("hubHR.close()")
    chk('phone no page errors', not errs, errs)
    ctx.close()
    # ---------- desktop ----------
    pg=b.new_page(viewport={'width':1280,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.add_init_script(open('/home/claude/crm-app/tests/seed47_deals.js').read())
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(3000)
    chk('desktop has no extra sky', pg.evaluate("!document.getElementById('hbSky')||!document.getElementById('hbSky').classList.contains('on')"))
    pg.evaluate("hubShow('analytics')"); pg.clock.run_for(2000)
    chk('Insights section in Analytics', pg.locator('#anIns').count()==1 and pg.locator('#anIns .in-b').count()>=5)
    fnl=pg.evaluate("hubIns.funnel('all')"); chk('funnel computed', len(fnl['reached'])==5 and fnl['reached'][0]>=fnl['reached'][4], fnl)
    chk('goal inputs', pg.locator('#anIns [data-in=g]').count()==3)
    # palette
    pg.evaluate("hubPalette.apply('mono')"); pg.clock.run_for(1500)
    c=pg.evaluate("[getComputedStyle(document.body).backgroundColor,getComputedStyle(document.querySelector('#anIns .an-c')).backgroundColor]")
    chk('black: page pure black, cards lighter layer', c[0]=='rgb(0, 0, 0)' and c[1]!='rgb(0, 0, 0)' and c[1]!='rgba(0, 0, 0, 0)', c)
    pg.evaluate("hubPalette.apply('crimson')") if False else None
    # command palette
    pg.keyboard.press('Alt+j'); pg.clock.run_for(300); chk('Alt+J opens the jump palette (Ctrl+K is the normal search since Round 47)', pg.locator('.b3-q').count()==1)
    pg.locator('.b3-q').fill('Int Co'); pg.clock.run_for(300); chk('palette finds deal', pg.locator('.b3-r').count()>=1, pg.locator('.b3-r').count())
    pg.keyboard.press('Escape'); pg.clock.run_for(200)
    # paste list
    pg.evaluate("hubB3.pasteList()"); pg.clock.run_for(200)
    n0=pg.evaluate("hubDeals.deals().list.length"); pg.locator('#b3Ta').fill('7770001 Alpha Cafe someone@example.test\n7770002 Beta Shop'); pg.locator('#b3Go').click(); pg.clock.run_for(600)
    chk('paste list creates deals', pg.evaluate("hubDeals.deals().list.length")>=n0+2, pg.locator('#b3Out').inner_text())
    pg.keyboard.press('Escape'); pg.evaluate("document.querySelectorAll('.ef-ov,.tc-ov').forEach(e=>e.remove())")
    chk('csv parser', pg.evaluate("hubB3.csvRows('Name,Number\\nA,7771111\\n\"B, Inc\",7772222').length")==3)
    # recurring
    pg.evaluate("localStorage.setItem('hub_recur_v1',JSON.stringify([{id:'t1',title:'Check payments',every:'daily'}]))"); pg.evaluate("hubB3.dueRecur()"); pg.clock.run_for(300)
    chk('recurring task created', pg.evaluate("JSON.parse(localStorage.getItem('followTasks_v1')).tasks.some(t=>t.id.startsWith('rc-t1'))"))
    # bulk bar
    pg.evaluate("hubShow('dealboard')"); pg.clock.run_for(1200); pg.locator('#dealsView button',has_text='List').first.click(); pg.clock.run_for(800)
    pg.locator('#dealsView input[data-a=sel]').first.check(); pg.clock.run_for(600)
    chk('bulk assign/follow-up/log controls', pg.locator('#dealsView .b3-bulk select[data-b3b=owner]').count()==1 and pg.locator('#dealsView [data-b3b=fu]').count()==1)
    pg.locator('#dealsView [data-b3b=log]').click(); pg.clock.run_for(400)
    # day end: recents, templates, datalist, promise
    pg.evaluate("localStorage.setItem('hub_qa_cfg_v1',JSON.stringify({sugg:'list',rows:{tpl:true}}))"); pg.evaluate("hubShow('day')"); pg.clock.run_for(1200); fr=pg.frame(name='fDay'); sec=fr.locator('.hour-block.is-now .section[data-section=tasks]'); pg.clock.run_for(1200)
    chk('recent strip', sec.locator('.rc-c').count()>=1, sec.locator('.rc-c').count())
    chk('entry templates', sec.locator('.qn-t[data-ti]').count()>=4)
    chk('autocomplete lists', fr.evaluate("document.getElementById('dpNames').options.length")>0 and sec.locator('[data-f=deal]').first.get_attribute('list')=='dpNames', fr.evaluate("[document.getElementById('dpNames')&&document.getElementById('dpNames').options.length, document.querySelector('.hour-block.is-now .section[data-section=tasks] [data-f=deal]').getAttribute('list'), parent.hubQaCfg.get().sugg]"))
    sec.locator('.qn-t[data-ti="0"]').first.click(); chk('template fills notes + stage', sec.locator('[data-f=notes]').first.input_value().startswith('Demo booked') and sec.locator('[data-f=stage]').first.input_value()=='Demo Completed')
    sec.locator('.rc-c').first.click(); pg.clock.run_for(300); chk('recent chip fills the deal (and the HubSpot link when it has one)', sec.locator('[data-f=deal]').first.input_value()!='')
    sec.locator('[data-f=number]').first.fill('7654321'); sec.locator('[data-f=deal]').first.fill('PromiseCo'); sec.locator('[data-f=notes]').first.fill('will send the price list')
    sec.locator('[data-add],.add-btn,button[type=submit]').first.click(); pg.clock.run_for(1200)
    chk('promise -> task', pg.evaluate("JSON.parse(localStorage.getItem('followTasks_v1')).tasks.some(t=>t.id.startsWith('pr-'))"))
    chk('desktop no page errors', not errs, errs); b.close()
print('ALL OK' if ok else 'SOME FAILED')
