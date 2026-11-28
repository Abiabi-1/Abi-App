from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for mobile in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(3000); t='phone' if mobile else 'PC'
        vis=pg.evaluate("(()=>{const d=document.getElementById('dock49');return !!d&&getComputedStyle(d).display!=='none'})()")
        chk(t+' bottom bar (Round 49 dock) '+('shown' if mobile else 'hidden'), vis==mobile, vis)
        chk(t+' manifest + meta', pg.evaluate("!!document.querySelector('link[rel=manifest]')&&!!document.querySelector('meta[name=apple-mobile-web-app-capable]')"))
        chk(t+' no page overflow', pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        pr=pg.evaluate("hubComfort.parseVoice('add call from 777 12 34, interested, follow up tomorrow')")
        chk(t+' voice parse', pr['num']=='7771234' and 'interested' in pr['notes'] and pr['days']==1, pr)
        pg.evaluate("hubComfort.panel()"); pg.wait_for_timeout(300)
        chk(t+' comfort panel', pg.evaluate("!!document.querySelector('.tpg-ov .m41-r')"))
        pg.evaluate("document.querySelector('.tpg-ov [data-k=calm]').click()"); pg.wait_for_timeout(300)
        chk(t+' reduce motion applied to hub + frames', pg.evaluate("document.documentElement.classList.contains('m41-calm')") and pg.frame(name='fDay').evaluate("!!document.getElementById('m41Style')&&document.getElementById('m41Style').textContent.includes('canvas')"))
        pg.evaluate("document.querySelector('.tpg-ov [data-x]').click(); hubComfort.set('calm',false); hubComfort.set('sound',true)")
        pg.evaluate("hubTick()")
        # bar actions
        if mobile:
            pg.evaluate("document.querySelector('#m41Bar [data-m=tpl]').click()"); pg.wait_for_timeout(300)
            chk(t+' bar opens templates', pg.evaluate("hubTplPage.isOpen()")); pg.evaluate("hubTplPage.close()")
            pg.evaluate("document.querySelector('#m41Bar [data-m=qa]').click()"); pg.wait_for_timeout(900)
            chk(t+' bar opens Quick Add', pg.frame(name='fDay').evaluate("document.getElementById('qaPanel').classList.contains('open')"))
        # keyboard
        if not mobile:
            pg.keyboard.press('Alt+m'); pg.wait_for_timeout(300); chk(t+' Alt+M opens templates', pg.evaluate("hubTplPage.isOpen()")); pg.evaluate("hubTplPage.close()")
        # hash route
        pg2=ctx.new_page(); pg2.goto('http://localhost:8765/index.html#templates'); pg2.wait_for_timeout(3500)
        chk(t+' #templates route', pg2.evaluate("hubTplPage.isOpen()"))
    print('errs',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
