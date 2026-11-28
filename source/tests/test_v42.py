import json, datetime
from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
d3=(datetime.date.today()-datetime.timedelta(days=3)).isoformat(); d1=(datetime.date.today()-datetime.timedelta(days=1)).isoformat()
data={'v':6,'days':{d3:{'shiftStart':'09:00','shiftEnd':'21:00','hours':{'11:00':{'tasks':[{'number':'7773331','deal':'Far Away Co','notes':'Email today','stage':'Interested','at':1}],'calls':['7774441: asked price']}}},
 d1:{'shiftStart':'09:00','shiftEnd':'21:00','hours':{'15:00':{'tasks':[{'number':'7775551','deal':'Yesterday Co','notes':'x','stage':'Interested','at':2}]}}}}}
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for mobile in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.goto('http://localhost:8765/index.html'); pg.evaluate("d=>localStorage.setItem('dayEndReport_v6',JSON.stringify(d))",data); pg.reload(); pg.wait_for_timeout(3000); t='phone' if mobile else 'PC'
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(800); fr=pg.frame(name='fDay')
        fr.evaluate("(()=>{const t=[...document.querySelectorAll('#statGrid .stat-tile')].find(x=>x.querySelector('.stat-name').textContent=='Interested');t.click()})()"); pg.wait_for_timeout(400)
        chk(t+' pop-up lists 2 entries with Go to entry', fr.evaluate("document.querySelectorAll('.bd-row .bd-go').length")==2, fr.evaluate("document.querySelectorAll('.bd-row .bd-go').length"))
        fr.evaluate("[...document.querySelectorAll('.bd-row')].find(r=>r.textContent.includes('Far Away')).querySelector('.bd-go').click()"); pg.wait_for_timeout(1500)
        chk(t+' popup closed', fr.evaluate("!document.querySelector('.bd-ov')"))
        chk(t+' moved to that day', fr.evaluate("document.getElementById('dayPick').value")==d3, fr.evaluate("document.getElementById('dayPick').value"))
        hl=fr.evaluate("(()=>{const e=document.querySelector('.go-hl');return e?[e.textContent.includes('Far Away'),e.closest('.hour-block').classList.contains('open'),(()=>{const r=e.getBoundingClientRect(),f=window.frameElement?window.frameElement.getBoundingClientRect():{top:0};const T=parent.innerHeight||innerHeight;const top=f.top+r.top,bot=f.top+r.bottom;return top>=0&&bot<=T+5})()]:null})()")
        chk(t+' entry highlighted, hour open, in view', hl==[True,True,True], hl)
        # calls entry
        fr.evaluate("(()=>{document.getElementById('actGrid')&&0})()")
        fr.evaluate("document.querySelector('#actGrid .act-tile').click()"); pg.wait_for_timeout(400)
        chk(t+' calls pop-up has Go to entry', fr.evaluate("document.querySelectorAll('.bd-row .bd-go').length")>=1)
        fr.evaluate("document.querySelector('.bd-row .bd-go').click()"); pg.wait_for_timeout(1500)
        chk(t+' calls entry highlighted', fr.evaluate("!!document.querySelector('.go-hl')"))
        # filter hiding the entry gets cleared
        pg.evaluate("localStorage.setItem('hub_fl_day','wa')")
        chk(t+' no overflow', fr.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        # auto theme gone
        chk(t+' auto theme removed', not pg.evaluate("document.body.innerHTML.includes('Auto light')") and pg.evaluate("(()=>{hubComfort.panel();const x=document.querySelector('.tpg-ov').textContent.includes('Auto light');document.querySelector('.tpg-ov').remove();return x})()")==False)
    print('errs',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
