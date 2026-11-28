import time
from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,x=''):
    R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n,x)
def vis(pg): return pg.evaluate("()=>{var h=document.getElementById('recView');return !!h&&h.style.display!=='none'}")
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in ((1280,800),(390,844)):
        ctx=b.new_context(viewport={'width':w,'height':h}); errs=[]
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('http://localhost','data:','about:','blob:')) else r.abort())
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.add_init_script(open('/home/claude/crm-app/tests/seed47_deals.js').read()); pg.add_init_script("if(!localStorage.getItem('__st12')){localStorage.setItem('__st12','1');localStorage.setItem('tickets_v1',JSON.stringify({v:1,tickets:[{id:'t1',no:1,subject:'Printer broken',desc:'',priority:'Medium',category:'',stage:'s1',notes:[],created:Date.now(),ts:Date.now()}]}));}")
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
        t='@%d '%w
        # deals
        pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(900)
        pg.click('#dealsView .cm-pc[data-a=open] b'); pg.wait_for_timeout(500)
        ok(t+'deal card opens full page',vis(pg) and pg.evaluate("document.querySelectorAll('.tc-ov').length")==0)
        ok(t+'deal tabs',pg.locator('#recView [data-a=tab]').count()>=2)
        pg.click('#recView [data-a=comp][data-v=note]'); pg.fill('#rcT','round12 note'); pg.click('#recView [data-a=savenote]'); pg.wait_for_timeout(400)
        pg.click('#recView [data-a=tab][data-v=activities]'); pg.wait_for_timeout(300)
        ok(t+'note shows in Activities','round12 note' in pg.inner_text('#recView'))
        pg.click('#recView [data-a=comp][data-v=task]'); pg.fill('#rcT','call back'); pg.fill('#rcD','2030-01-02'); pg.click('#recView [data-a=savetask]'); pg.wait_for_timeout(400)
        ok(t+'follow-up saved','call back' in pg.inner_text('#recView') or 'Jan' in pg.inner_text('#recView'))
        ok(t+'no horizontal overflow',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        pg.click('#recView [data-a=back]'); pg.wait_for_timeout(400)
        ok(t+'back returns to board',not vis(pg) and pg.locator('#dealsView .cm-pc').count()>0)
        # tickets
        pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(900)
        pg.click('#ticketsView [data-a=open]'); pg.wait_for_timeout(500)
        ok(t+'ticket opens full page, no pop-up',vis(pg) and pg.evaluate("document.querySelectorAll('.tc-ov').length")==0)
        pg.click('#recView [data-a=back]'); pg.wait_for_timeout(300)
        # theme & moon
        ok(t+'moon light layer',pg.evaluate("!!document.getElementById('hbMoonLight')"))
        pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(1200)
        ok(t+'Won Deals follows app theme',pg.evaluate("document.documentElement.getAttribute('data-theme')")==pg.evaluate("document.getElementById('fDeals').contentDocument.documentElement.getAttribute('data-theme')"))
        ok(t+'Won Deals textured',pg.evaluate("!!document.getElementById('fDeals').contentDocument.getElementById('hubTexStyle')"))
        ok(t+'no page errors',not errs,errs[:2])
        ctx.close()
print('ALL PASS' if all(R) else 'SOME FAILED', sum(R),'/',len(R))
