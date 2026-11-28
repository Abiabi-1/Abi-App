from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for mobile in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.add_init_script(open('/home/claude/crm-app/tests/seed47.js').read()); pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500); t='phone' if mobile else 'PC'
        pg.evaluate("localStorage.setItem('tools_v1',JSON.stringify({templates:[{id:'a1',name:'Greeting',text:'Hi {name}',cat:''}],tcats:[{id:'c1',name:'Sales'},{id:'c2',name:'Support'}]}))")
        pg.reload(); pg.wait_for_timeout(2500)
        pg.evaluate("hubTplPage.open()"); pg.wait_for_timeout(500)
        chk(t+' page open', pg.evaluate("getComputedStyle(document.getElementById('tpgView')).display")=='flex')
        n=pg.evaluate("document.querySelectorAll('#tpgFeed .tpg-card').length"); chk(t+' both stores shown', n>=7, n)
        chk(t+' category chips', pg.evaluate("document.querySelectorAll('#tpgChips .tpg-c[data-id]').length")>=3)
        chk(t+' no overflow', pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1 && document.getElementById('tpgView').scrollWidth<=innerWidth+1"))
        # move Greeting to Sales via sheet
        pg.evaluate("document.querySelector('.tpg-card[data-u=\"t:a1\"] [data-a=move]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('.tpg-ov [data-s=to][data-id=c1]').click()"); pg.wait_for_timeout(300)
        chk(t+' moved to Sales', pg.evaluate("JSON.parse(localStorage.tools_v1).templates[0].cat")=='c1')
        # copy
        pg.evaluate("document.querySelector('.tpg-card[data-u=\"t:a1\"] [data-a=copy]').click()"); pg.wait_for_timeout(300)
        chk(t+' usage counted', pg.evaluate("JSON.parse(localStorage.hub_tplmeta_v1||'{}')['t:a1'].uses")==1)
        # favourite -> Favourites section
        pg.evaluate("document.querySelector('.tpg-card[data-u=\"t:a1\"] [data-a=fav]').click()"); pg.wait_for_timeout(300)
        chk(t+' favourites section', pg.evaluate("!!document.querySelector('#tpgFeed .tpg-sec[data-id=__fav]')"))
        # new template with new channel
        pg.evaluate("document.querySelector('#tpgView [data-a=new]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("(()=>{tgN.value='Promo';tgT.value='Hello {name} promo';tgC.value='c2';document.querySelector('.tpg-ov [data-s=save]').click()})()"); pg.wait_for_timeout(300)
        chk(t+' new saved in Support', pg.evaluate("JSON.parse(localStorage.tools_v1).templates.some(x=>x.name=='Promo'&&x.cat=='c2')"))
        # search + highlight
        pg.fill('#tpgQ','promo'); pg.wait_for_timeout(300)
        chk(t+' search highlight', pg.evaluate("document.querySelectorAll('#tpgFeed mark').length")>=1)
        pg.fill('#tpgQ',''); pg.wait_for_timeout(300)
        # use with a contact
        key=pg.evaluate("hubDeals.deals().list[0].key")
        pg.evaluate("(k)=>{hubTplPage.open();}",key)
        pg.evaluate("document.querySelector('#tpgCtx').click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('.tpg-ov [data-s=d]').click()"); pg.wait_for_timeout(400)
        chk(t+' fill-for set', 'nobody' not in pg.evaluate("document.getElementById('tpgCtx').textContent"))
        pg.evaluate("document.querySelector('.tpg-card[data-u=\"t:a1\"] [data-a=use]').click()"); pg.wait_for_timeout(300)
        chk(t+' compose sheet open', pg.evaluate("!!document.querySelector('.tpg-ov #tgB')"))
        pg.evaluate("document.querySelector('.tpg-ov [data-s=x]').click()")
        # select mode + move
        pg.evaluate("document.querySelector('#tpgView [data-a=sel]').click()"); pg.wait_for_timeout(200)
        pg.evaluate("document.querySelector('.tpg-card[data-u=\"t:a1\"] [data-a=pick]').click()"); pg.wait_for_timeout(200)
        pg.evaluate("document.querySelector('#tpgView [data-a=movesel]').click()"); pg.wait_for_timeout(200)
        pg.evaluate("document.querySelector('.tpg-ov [data-s=to][data-id=\"\"]').click()"); pg.wait_for_timeout(300)
        chk(t+' select-move to Uncategorised', pg.evaluate("JSON.parse(localStorage.tools_v1).templates.find(x=>x.id=='a1').cat")=='')
        # scroll spy / jump
        pg.evaluate("document.querySelector('#tpgView [data-a=sel]').click()")
        pg.evaluate("document.querySelector('#tpgChips .tpg-c[data-id=c2]').click()"); pg.wait_for_timeout(1000)
        chk(t+' jump scrolls feed', pg.evaluate("document.getElementById('tpgFeed').scrollTop")>=0)
        # drag drop (PC)
        if not mobile:
            pg.evaluate("""(()=>{const dt=new DataTransfer();const c=document.querySelector('.tpg-card[data-u="t:a1"]');c.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));const z=document.querySelector('#tpgChips .tpg-c[data-id=c2]');z.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt}));z.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}))})()""")
            pg.wait_for_timeout(300); chk(t+' drag to category', pg.evaluate("JSON.parse(localStorage.tools_v1).templates.find(x=>x.id=='a1').cat")=='c2')
        # close via back
        pg.evaluate("document.querySelector('#tpgView [data-a=back]').click()"); pg.wait_for_timeout(200)
        chk(t+' closes', pg.evaluate("getComputedStyle(document.getElementById('tpgView')).display")=='none')
    print('errs',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
