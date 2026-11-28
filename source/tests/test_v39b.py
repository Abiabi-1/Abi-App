from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for mobile in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.add_init_script(open('/home/claude/crm-app/tests/seed47.js').read()); pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
        tag='phone' if mobile else 'PC'
        pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(1500)
        fr=pg.frame(name='fDeals')
        chk(tag+' form has 1 chips/templates/contact rows', fr.evaluate("document.querySelectorAll('[data-q39=f] .q39-row').length")==3 and fr.evaluate("document.querySelectorAll('[data-q39=f]').length")==1, fr.evaluate("document.querySelectorAll('[data-q39=f] .q39-row').length"))
        fr.evaluate("document.querySelector('[data-q39=f] [data-q=chip]').click()")
        chk(tag+' chip fills notes', fr.evaluate("document.getElementById('fNotes').value")=='No answer')
        fr.evaluate("document.querySelector('[data-q39=f] [data-k=tem]').click()")
        chk(tag+' contact adds phrase', 'Email today' in fr.evaluate("document.getElementById('fNotes').value"))
        fr.evaluate("document.getElementById('fNumber').value='7771234';document.getElementById('fDeal').value='QN Test Co'")
        fr.evaluate("document.getElementById('addBtn').click()"); pg.wait_for_timeout(800)
        t=pg.evaluate("hubTasksOpenList(false).filter(t=>/Email . QN Test/.test(t.title)).length")
        chk(tag+' Email Today task created from deals form', t==1, t)
        chk(tag+' overflow none', fr.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        # editor opens and closes
        fr.evaluate("document.querySelector('[data-q39=f] [data-q=edchips]').click()")
        chk(tag+' editor open in frame', fr.evaluate("!!document.querySelector('.qe-ov')"))
        fr.evaluate("document.querySelector('.qe-ov [data-a=cancel]').click()")
        # quick add
        fr.evaluate("document.getElementById('qaTab')&&document.getElementById('qaTab').click()"); pg.wait_for_timeout(600)
        chk(tag+' quick add rows', fr.evaluate("document.querySelectorAll('[data-q39=q] .q39-row').length")==3)
        # hub record composer
        pg.evaluate("hubRecord.open('d', hubDeals.deals().list[0].key)"); pg.wait_for_timeout(900)
        pg.evaluate("document.querySelector('.rc-wrap [data-a=comp][data-v=note], [data-a=comp][data-v=note]').click()"); pg.wait_for_timeout(700)
        chk(tag+' record composer chips', pg.evaluate("document.querySelectorAll('[data-q39=rc] .q39-row').length")==2, pg.evaluate("document.querySelectorAll('[data-q39=rc] .q39-row').length"))
    print('errs',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
