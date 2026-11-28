import datetime, json
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':900,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(2500)
    fr=pg.frame(name='fDay')
    # ---- HR page: scroll button is on top and works ----
    pg.evaluate("hubHR.open('dash')"); pg.clock.run_for(600)
    hb=pg.locator('#hrOv .hr-tabs').bounding_box(); pg.mouse.move(hb['x']+50,hb['y']+hb['height']/2); pg.wait_for_timeout(300)
    ok(pg.locator('#hsR.show').count()==1,'HR scroll button shown')
    bb=pg.locator('#hsR').bounding_box()
    top=pg.evaluate("(b)=>{const e=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return !!(e&&e.closest('.hs-b'))}",bb); ok(top,'HR scroll button not covered (%s)'%top)
    s0=pg.evaluate("document.querySelector('#hrOv .hr-tabs').scrollLeft"); pg.locator('#hsR').click(); pg.wait_for_timeout(700)
    s1=pg.evaluate("document.querySelector('#hrOv .hr-tabs').scrollLeft"); ok(s1>s0,'HR button scrolls (%s→%s)'%(s0,s1))
    # ---- side menu from HR ----
    ok(pg.locator('#hrOv .hr-menu').count()==1,'menu button in HR top bar')
    pg.locator('#hrOv .hr-menu').click(); pg.wait_for_timeout(500)
    zi=pg.evaluate("[+getComputedStyle(document.getElementById('navDrawer')).zIndex,+getComputedStyle(document.getElementById('hrOv')).zIndex]")
    ok(zi[0]>zi[1],'drawer above HR %s'%zi)
    ok(pg.evaluate("document.getElementById('navDrawer').classList.contains('open')"),'drawer open')
    pg.locator('#navDrawer [data-nv=deals]').first.click(); pg.wait_for_timeout(500)
    ok(pg.evaluate("!document.getElementById('hrOv').classList.contains('open')"),'navigating closes HR')
    pg.evaluate("hubShow('day')"); pg.clock.run_for(800)
    # ---- Round 47: phone formatting (MDV) was removed together with the phone-number boxes ----
    sec=fr.locator('.hour-block.is-now .section[data-section=tasks]'); num=sec.locator('[data-f=number]').first
    num.fill(''); num.press_sequentially('7777777'); ok(num.input_value()!='+960-777-7777','typed digits are not formatted any more (%s)'%num.input_value())
    ok(sec.locator('.mdv-b').count()==0 and fr.locator('#hubPhFmt').count()==0,'no MDV button')
    ok(pg.evaluate("(window.hubToolsItems.filter(x=>/MDV/.test(typeof x.label=='function'?x.label():x.label)).length)")==0,'no MDV tool entry')
    num.fill('')
    # ---- clock strip ----
    fr.evaluate("document.querySelector('.shift-card').scrollIntoView()"); pg.wait_for_timeout(300)
    ok(fr.locator('.clk-pk').count()==0 or fr.locator('.clk-pk').first.evaluate("e=>getComputedStyle(e).display")=='none','no clock-pick icons')
    cs=fr.locator('#clkStrip').evaluate("e=>{const c=getComputedStyle(e);return [c.backgroundColor,c.borderTopWidth]}"); ok(cs[1]=='0px' and 'rgba(0, 0, 0, 0)' in cs[0],'strip has no rectangle/divider %s'%cs)
    ok(fr.locator('.clk-t').first.evaluate("e=>getComputedStyle(e).borderTopWidth")=='0px','time chips borderless')
    pg.evaluate("hubHR.open('dash')"); pg.evaluate("hubHR.close()")
    # ---- 4 copy icons ----
    sec.locator('[data-f=number]').first.fill('https://app.hubspot.com/contacts/1/deal/7771234'); sec.locator('[data-f=deal]').first.fill('Acme'); sec.locator('[data-f=notes]').first.fill('wants quote')
    sec.locator('[data-add],.add-btn,button[type=submit]').first.click(); pg.clock.run_for(500)
    en=fr.locator('.hour-block.is-now .section[data-section=tasks] .entry').first
    cp=en.locator('.entry-cp'); ok(cp.evaluate("e=>getComputedStyle(e).opacity")=='0','copy icons invisible until hover')
    en.hover(); pg.wait_for_timeout(300); ok(cp.evaluate("e=>getComputedStyle(e).opacity")=='1','copy icons visible on hover')
    ok(en.locator('.cp-chip svg').count()>=3,'3 icons (no number chip) (%d)'%en.locator('.cp-chip svg').count())
    eb=en.bounding_box(); cb=cp.bounding_box(); ok(cb['y']>=eb['y'] and cb['y']+cb['height']<=eb['y']+eb['height']+0.5 and cb['x']>=eb['x'] and cb['x']+cb['width']<=eb['x']+eb['width'],'icons inside box %s %s'%(eb,cb))
    ok(en.locator('.cp-chip').first.inner_text().strip()=='','icons carry no text')
    # ---- smart text learns from existing data ----
    n=pg.evaluate("SmartText.store.items.length"); ok(n>10,'smart text learned existing data (%d)'%n)
    txt=pg.evaluate("SmartText.store.items.filter(x=>x.text.length>25&&x.count>=1)[0].text"); print('sample:',txt)
    pg.evaluate("localStorage.setItem('followTasks_v1',JSON.stringify({tasks:[{id:'zz1',title:'Call the Zanzibar resort about invoice',notes:'Zanzibar resort wants a revised invoice before Friday'}]}))")
    pg.evaluate("window.SmartText.backfill()"); ok(pg.evaluate("SmartText.store.items.some(x=>/Zanzibar resort wants a revised/.test(x.text))"),'new saved data learned on backfill')
    nf=sec.locator('[data-f=notes]').first; nf.fill(''); nf.focus(); nf.press_sequentially('Zanzibar res',delay=20); pg.wait_for_timeout(400)
    ok(fr.locator('.st-pop.show .st-it').count()>=1,'suggestion appears from existing data (%d)'%fr.locator('.st-pop.show .st-it').count())
    nf.fill('')
    # ---- message templates ----
    pg.evaluate("(window.hubToolsItems.filter(x=>x.label=='Message templates')[0]).fn()"); pg.wait_for_timeout(500)
    ok(pg.evaluate('hubTplPage.isOpen()'),'Tools > Message templates opens the templates page (Round 41; the old small panel is retired)'); pg.evaluate('hubTplPage.close()')
    # ---- icon audit: no emoji glyph icons left in tools menu / header ----
    pg.keyboard.press('Escape'); pg.evaluate("document.querySelectorAll('.tc-ov').forEach(e=>e.remove())")
    pg.locator('#hbTools').click(); pg.wait_for_timeout(300)
    import re
    tx=pg.evaluate("document.getElementById('toolsMenu').innerHTML"); ok(not re.search('[\U0001F300-\U0001FAFF☀-⛿⬆⬇⧉]',tx),'tools menu has no emoji icons')
    ok(pg.locator('#toolsMenu svg.gi').count()>=5,'tools menu uses line icons (%d)'%pg.locator('#toolsMenu svg.gi').count())
    print('errs',errs); ok(not errs,'no page errors')
    b.close()
print('FAILS',bad)
