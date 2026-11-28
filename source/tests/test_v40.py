from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for mobile in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500); t='phone' if mobile else 'PC'
        fr=pg.frame(name='fDay')
        r=fr.evaluate("""()=>{const g=document.getElementById('actGrid');const k=[...g.children].map(e=>{const b=e.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height)]});return {k,sw:g.scrollWidth,cw:g.clientWidth,ox:getComputedStyle(g).overflowX,pageOver:document.documentElement.scrollWidth>innerWidth+1}}""")
        chk(t+' 4 equal tiles', len(r['k'])==4 and len(set(map(tuple,r['k'])))==1, r['k'])
        chk(t+' scrolls sideways when needed', r['ox']=='auto' and (r['sw']>r['cw'] or not mobile), (r['sw'],r['cw']))
        chk(t+' no page overflow', not r['pageOver'])
        if mobile:
            fr.evaluate("document.getElementById('actGrid').scrollLeft=400"); chk(t+' tiles scroll', fr.evaluate("document.getElementById('actGrid').scrollLeft")>100)
        g=pg.evaluate("[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>/scrollbar-thumb/.test(r.cssText)&&/min-height: 36px/.test(r.cssText))}catch(e){return false}})")
        chk(t+' glass bars in hub', g)
        for fn in ('fDay','fDeals'):
            chk(t+' glass bars in '+fn, pg.frame(name=fn).evaluate("[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>/scrollbar-thumb/.test(r.cssText)&&/min-height: 36px/.test(r.cssText))}catch(e){return false}})"))
        chk(t+' light theme token', pg.evaluate("document.documentElement.setAttribute('data-theme','light');getComputedStyle(document.documentElement).getPropertyValue('--sb-thumb').includes('20,30,60')"))
        pg.evaluate("document.documentElement.setAttribute('data-theme','dark')")
    print('errs',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
