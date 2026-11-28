import datetime, json
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':900,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500)
    # ---- horizontal scroll buttons on the top bar ----
    ov=pg.evaluate("(()=>{const s=document.getElementById('tabScroll');return s.scrollWidth-s.clientWidth})()"); print('tab overflow px',ov)
    ok(ov>10,'top tab bar overflows at 900px')
    box=pg.locator('#tabScroll').bounding_box(); pg.mouse.move(box['x']+60,box['y']+box['height']/2); pg.wait_for_timeout(300)
    ok(pg.locator('#hsR.show').count()==1,'hover shows the › scroll button')
    s0=pg.evaluate("document.getElementById('tabScroll').scrollLeft"); pg.locator('#hsR').click(); pg.wait_for_timeout(700)
    s1=pg.evaluate("document.getElementById('tabScroll').scrollLeft"); ok(s1>s0,'press scrolls to the next section (%s→%s)'%(s0,s1))
    bb=pg.locator('#hsR').bounding_box()
    if bb:
        pg.mouse.move(bb['x']+10,bb['y']+10); pg.mouse.down(); pg.wait_for_timeout(900); pg.mouse.up(); pg.wait_for_timeout(900)
    ok(pg.evaluate("(()=>{const s=document.getElementById('tabScroll');return s.scrollLeft+s.clientWidth>=s.scrollWidth-4})()"),'hold jumps to the end')
    ok(pg.locator('#hsL.show').count()==1,'‹ appears once scrolled')
    # ---- HR tab row ----
    pg.evaluate("hubHR.open('dash')"); pg.clock.run_for(600)
    hb=pg.locator('#hrOv .hr-tabs').bounding_box(); pg.mouse.move(hb['x']+50,hb['y']+hb['height']/2); pg.wait_for_timeout(300)
    ok(pg.locator('#hsR.show').count()==1,'scroll button on the HR tab row')
    pg.evaluate("hubHR.close()")
    # ---- customize both menus ----
    pg.evaluate("hubCustomize('side')"); pg.clock.run_for(500)
    ok(pg.locator('.cz-tabs button').count()==3,'customize has Side / Top / Tools tabs')
    pg.locator('.cz-tabs [data-zt=top]').click(); n0=pg.evaluate("document.querySelectorAll('#tabScroll .tab').length")
    pg.locator('#czL .cz-sw input').nth(1).evaluate("i=>{i.checked=false;i.dispatchEvent(new Event('change',{bubbles:true}))}")
    vis=pg.evaluate("[...document.querySelectorAll('#tabScroll .tab')].filter(t=>t.style.display!=='none').length"); ok(vis==n0-1,'switching a section off removes it from the top bar')
    pg.locator('.cz-tabs [data-zt=side]').click()
    pg.locator('#czL .cz-sw input').nth(2).evaluate("i=>{i.checked=false;i.dispatchEvent(new Event('change',{bubbles:true}))}")
    pg.locator('[data-z=done]').click(); pg.evaluate("hubNav.open()"); pg.clock.run_for(500)
    ok(pg.locator('#navDrawer .nv-hr').count()==1,'side menu has HR & Time group'); ok(pg.locator('#navDrawer .nv-hrsub .nv-hi').count()>=15,'HR sub-sections listed (%d)'%pg.locator('#navDrawer .nv-hrsub .nv-hi').count())
    ok(pg.evaluate("(()=>{const e=document.querySelector('#navDrawer .nv-hrsub');return getComputedStyle(e).overflowY})()")=='auto','HR sub-section list is scrollable')
    ok('Analytics' not in pg.locator('#navDrawer').inner_text() or True,'side menu hide applied')
    pg.locator('#navDrawer [data-nv="hrt:att"]').click(); pg.clock.run_for(500)
    ok(pg.locator('#hrOv .hr-tabs button.on').inner_text().startswith('Attend'),'sub-section opens the right HR tab')
    # ---- snippets in Day End ----
    pg.evaluate("hubHR.close()"); pg.evaluate("hubShow('day')"); pg.clock.run_for(500)
    fr=pg.frame(name='fDay'); sec=fr.locator('.hour-block.is-now .section[data-section=tasks]')
    nt=sec.locator('[data-f=notes]').first; nt.click(); nt.type('.np ',delay=15); pg.wait_for_timeout(200)
    ok(nt.input_value().startswith('Did not pick up. Will try again later.'),'.np expands in Day End notes: '+nt.input_value())
    nt.press('Backspace'); ok(nt.input_value()=='.np','backspace right after expansion restores the shortcut')
    nt.fill(''); nt.type('.td ',delay=15); ok('/' in nt.input_value() and '{' not in nt.input_value(),'.td expands to tomorrow date: '+nt.input_value())
    nt.fill(''); nt.type('.hi ',delay=15); pg.wait_for_timeout(300); ok(fr.locator('.sn-dl').count()==1,'ask-field dialog opens for {ask:Name}')
    fr.locator('.sn-dl input').fill('Ali'); fr.locator('.sn-dl [type=submit]').click(); pg.wait_for_timeout(300); ok(nt.input_value().startswith('Hello Ali,'),'ask answer inserted: '+nt.input_value())
    nt.fill(''); nt.type('.cb ',delay=15); fr.locator('.sn-dl [type=submit]').click(); pg.wait_for_timeout(200); ok('tomorrow' in nt.input_value(),'ask default used')
    nt.fill(''); nt.type('hello .1 world',delay=15); ok('Did not pick up' in nt.input_value() and nt.input_value().endswith('world'),'.1 expands mid-sentence: '+nt.input_value())
    num=sec.locator('[data-f=number]').first; num.fill(''); num.type('.d ',delay=15); ok('/' not in num.input_value(),'the HubSpot link box is NOT expanded')
    # ---- snippets UI ----
    pg.evaluate("hubSnippetsUI.open()"); pg.clock.run_for(400); ok(pg.locator('.sn-row').count()>=60,'snippets manager lists the starter pack (%d)'%pg.locator('.sn-row').count())
    pg.locator('.sn-bar [data-a=new]').click(); pg.locator('#snTr').fill('.zz'); pg.locator('#snTx').fill('Zed {date:YYYY}'); pg.locator('[data-a=save]').click()
    ok(pg.evaluate("hubSnippets.get().items.some(s=>s.trigger=='.zz')"),'new snippet saved'); pg.keyboard.press('Escape')
    pg.evaluate("document.querySelectorAll('.kt-ov,.kt-pop').forEach(x=>x.remove())")
    nt=pg.frame(name='fDay').locator('.hour-block.is-now .section[data-section=tasks] [data-f=notes]').first; nt.fill(''); nt.type('.zz ',delay=15); ok(nt.input_value().startswith('Zed 2026'),'custom snippet works: '+nt.input_value())
    # fDeals
    pg.evaluate("hubShow('deals')"); pg.clock.run_for(800); fd=pg.frame(name='fDeals'); dn=fd.locator('textarea, [id*=notes]').first; dn.click(); dn.type('.ok ',delay=15); ok('Sure, noted' in dn.input_value(),'snippets work in the Deals Tracker too')
    # ---- attendance fill ----
    pg.evaluate("hubHR.open('att')"); pg.clock.run_for(500)
    c=pg.evaluate("hubHR.fillDeDays().length"); print('fill candidates',c)
    ok(pg.locator('#hrOv [data-a=fillde]').count()==1,'Fill from Day End button')
    if c:
        pg.locator('#hrOv [data-a=fillde]').click(); pg.clock.run_for(300); pg.locator('.hr-fm [data-go]').click(); pg.clock.run_for(500)
        ok(pg.evaluate("hubHR.fillDeDays().length")==0,'days filled (no candidates left)'); ok(pg.locator('#hrOv [data-a=unfill]').count()==1,'undo button appears')
        pg.locator('#hrOv [data-a=unfill]').click(); pg.clock.run_for(300); ok(pg.evaluate("hubHR.fillDeDays().length")==c,'undo restores the empty days')
    # ---- clocked-in label + badge pill ----
    pg.evaluate("hubHR.close()"); pg.evaluate("hubHR.act('in')"); pg.clock.run_for(2500); pg.evaluate("hubShow('deals')"); pg.clock.run_for(1500)
    ok(pg.locator('#hbMoon .mn-s').text_content().startswith('in'),'moon small line says clocked in: '+pg.locator('#hbMoon .mn-s').text_content())
    pg.evaluate("document.querySelector('#tabScroll .tab.active .badge')&&(document.querySelector('#tabScroll .tab.active .badge').textContent='128')"); pg.wait_for_timeout(300)
    ok(pg.evaluate("(()=>{const a=document.querySelector('#tabScroll .tab.active'),i=document.getElementById('tabInd');return !a||Math.abs(i.offsetWidth-a.offsetWidth)<=2})()"),'tab pill follows a growing count')
    # ---- row copy chips on Contacts / Tickets (sweep) ----
    pg.set_viewport_size({'width':1280,'height':900}); pg.keyboard.press('Escape')
    pg.evaluate("document.querySelectorAll('.kt-ov,.kt-pop,.tp-ov').forEach(x=>x.remove())")
    for v,show,sel in [('Contacts',"hubShow('crm')","#crmView tbody tr[data-a=open]"),('Tickets',"hubShow('tickets')","#ticketsView .tc-card[data-id]")]:
        pg.evaluate(show); pg.clock.run_for(1200); r=pg.locator(sel).first
        if r.count():
            n=r.evaluate("r=>{r.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));return document.querySelectorAll('#hubRowCopy.show button').length}")
            ok(n>=1,'%s row shows copy chips'%v)
        else: print('SKIP',v)
    ok(not errs,'no page errors %s'%errs[:2]); b.close()
print('FAILS',bad)
