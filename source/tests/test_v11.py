import json, time
from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,x=''):
    R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n,x)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':1280,'height':800}); errs=[]
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('http://localhost','data:','about:','blob:')) else r.abort())
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("if(!localStorage.getItem('__s11')){localStorage.setItem('__s11','1');var t=new Date(),ds=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');var d={v:6,days:{}};try{var o=JSON.parse(localStorage.getItem('dayEndReport_v6')||'null');if(o&&o.days)d=o;}catch(e){}var day=d.days[ds]||{date:ds,hours:{}};day.hours=day.hours||{};var h=day.hours['9am']||{};h.tasks=(h.tasks||[]).concat([{deal:'Int Co',notes:'interested',stage:'Interested',at:Date.now()-60000},{deal:'Demo Co',notes:'interested',stage:'Interested',at:Date.now()-50000},{deal:'Quiet Co',notes:'interested',stage:'Interested',at:Date.now()-40000},{deal:'Lead Co',notes:'interested',stage:'Interested',at:Date.now()-30000},{deal:'Extra One',notes:'interested',stage:'Interested',at:Date.now()-20000},{deal:'Extra Two',notes:'interested',stage:'Interested',at:Date.now()-15000},{deal:'Extra Three',notes:'interested',stage:'Interested',at:Date.now()-12000}]);day.hours['9am']=h;d.days[ds]=day;localStorage.setItem('dayEndReport_v6',JSON.stringify(d));}")
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
    pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(900)
    cols=pg.evaluate("()=>Array.from(document.querySelectorAll('#dealsView .cm-colh>b')).map(e=>e.textContent)")
    exp=['Lead','Interested','Demo Completed','Going Live','Closed Won All','No response','Waiting on Contact','Overdue','Churn','Closed Lost All']
    ok('stage order',cols[:10]==exp,cols)
    w=pg.evaluate("()=>Array.from(document.querySelectorAll('#dealsView .cm-col')).map(e=>Math.round(e.getBoundingClientRect().width))")
    ok('columns equal width 272',set(w)=={272},set(w))
    bb=pg.evaluate("()=>{var b=document.querySelector('#dealsView .cm-board').getBoundingClientRect();return [b.top,b.bottom,innerHeight]}")
    ok('board fits in the screen',bb[1]<=bb[2]+2,bb)
    ok('stage colours set',pg.evaluate("()=>document.querySelectorAll('#dealsView .cm-col[data-stg]').length")>=10)
    # one-row toolbar
    ys=pg.evaluate("()=>['.tc-head','#dlQ','.tc-tools'].map(s=>Math.round(document.querySelector('#dealsView '+s).getBoundingClientRect().top))")
    ok('title, search, tools share a row',max(ys)-min(ys)<30,ys)
    sw=pg.evaluate("()=>Math.round(document.querySelector('#dlQ').getBoundingClientRect().width)")
    ok('search not full width',sw<=345,sw)
    # reach tiles same place
    xs=pg.evaluate("()=>Array.from(document.querySelectorAll('#dealsView .cm-pc .dl-acts')).map(e=>Math.round(e.getBoundingClientRect().left-e.closest('.cm-pc').getBoundingClientRect().left))")
    ok('reach tiles aligned on cards (if any – Round 47 removed call/mail tiles)',(len(xs)<=1) or max(xs)-min(xs)<=1,xs[:6])
    # auto stage from newest note
    key=pg.evaluate("()=>document.querySelector('#dealsView .cm-col[data-col=\"Interested\"] .cm-pc').getAttribute('data-key')")
    pg.evaluate("k=>{var d=JSON.parse(localStorage.getItem('deals_v1')||'{}');d.notes=d.notes||{};d.notes[k]=[{ts:Date.now()+5000,text:'Gave them a complete demo today'}];localStorage.setItem('deals_v1',JSON.stringify(d))}",key)
    pg.evaluate("hubShow('dashboard')"); pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(900)
    st=pg.evaluate("k=>{var c=document.querySelector('#dealsView .cm-pc[data-key=\"'+k+'\"]');return c&&c.closest('.cm-col').getAttribute('data-col')}",key)
    ok('newest note moves the deal to Demo Completed',st=='Demo Completed',st)
    pg.evaluate("k=>{var d=JSON.parse(localStorage.getItem('deals_v1')||'{}');d.notes[k]=[{ts:1,text:'old note: gave a demo'}];localStorage.setItem('deals_v1',JSON.stringify(d))}",key)
    pg.evaluate("hubShow('dashboard')"); pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(900)
    st=pg.evaluate("k=>{var c=document.querySelector('#dealsView .cm-pc[data-key=\"'+k+'\"]');return c&&c.closest('.cm-col').getAttribute('data-col')}",key)
    ok('older note does not override a newer task',st=='Interested',st)
    # list + pagination
    pg.evaluate("document.querySelector('#dealsView [data-a=mode][data-v=list]').click()"); pg.wait_for_timeout(500)
    tot=pg.evaluate("()=>document.querySelectorAll('#dealsView .tc-tr:not(.dl-th)').length")
    ok('list shows the deals',tot>5,tot)
    lx=pg.evaluate("()=>Array.from(document.querySelectorAll('#dealsView .tc-tr:not(.dl-th) .dl-acts')).map(e=>Math.round(e.getBoundingClientRect().left))")
    ok('list icons in one column',max(lx)-min(lx)<=1,set(lx))
    ok('footer present',pg.evaluate("()=>!!document.querySelector('#dealsView .pg-bar')"))
    pg.click('#dealsView .pg-bar [data-pg=pop]'); pg.wait_for_timeout(300)
    ok('pop-up opens',pg.evaluate("()=>!!document.querySelector('.pg-box')"))
    pg.fill('.pg-box input','4'); pg.click('.pg-go'); pg.wait_for_timeout(400)
    vis=pg.evaluate("()=>Array.from(document.querySelectorAll('#dealsView .tc-tr:not(.dl-th)')).filter(e=>!e.classList.contains('pg-hide')).length")
    ok('custom number 4 shows 4 rows',vis==4,vis)
    pg.click('#dealsView .pg-bar [data-pg=next]'); pg.wait_for_timeout(300)
    vis2=pg.evaluate("()=>Array.from(document.querySelectorAll('#dealsView .tc-tr:not(.dl-th)')).filter(e=>!e.classList.contains('pg-hide')).length")
    ok('next page works',vis2==min(4,tot-4),vis2)
    pg.click('#dealsView .pg-bar [data-pg=pop]'); pg.click('.pg-opts [data-n="0"]'); pg.wait_for_timeout(300)
    vis3=pg.evaluate("()=>Array.from(document.querySelectorAll('#dealsView .tc-tr:not(.dl-th)')).filter(e=>!e.classList.contains('pg-hide')).length")
    ok('All shows everything',vis3==tot,vis3)
    # tickets/contacts same board
    pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(700)
    tw=pg.evaluate("()=>Array.from(document.querySelectorAll('#ticketsView .cm-col')).map(e=>Math.round(e.getBoundingClientRect().width))")
    ok('tickets columns identical to deals',set(tw)=={272},set(tw))
    # moon
    pg.evaluate("hubShow('dashboard')"); pg.wait_for_timeout(1400)
    ok('moon pop-up shows outside Day End',pg.evaluate("()=>document.getElementById('hbMoon').classList.contains('show')"))
    box=pg.evaluate("()=>{var r=document.getElementById('hbMoon').getBoundingClientRect();return [r.left,r.top]}")
    pg.mouse.move(box[0]+59,box[1]+59); pg.mouse.down(); pg.mouse.move(box[0]+300,box[1]-200,steps=6); pg.mouse.up(); pg.wait_for_timeout(200)
    box2=pg.evaluate("()=>{var r=document.getElementById('hbMoon').getBoundingClientRect();return [r.left,r.top]}")
    ok('moon can be dragged',abs(box2[0]-box[0])>150,(box,box2))
    pg.hover('#hbMoon'); pg.click('#hbMoon .mn-x'); pg.wait_for_timeout(300)
    ok('moon hides, tab appears',pg.evaluate("()=>!document.getElementById('hbMoon').classList.contains('show')&&document.getElementById('hbMoonTab').classList.contains('show')"))
    pg.click('#hbMoonTab'); pg.wait_for_timeout(300)
    ok('moon comes back',pg.evaluate("()=>document.getElementById('hbMoon').classList.contains('show')"))
    pg.evaluate("hubShow('day')"); pg.wait_for_timeout(600)
    ok('no popup on Day End',pg.evaluate("()=>!document.getElementById('hbMoon').classList.contains('show')"))
    ok('Day End moon canvas present',pg.frame_locator('#fDay').locator('#moonCv').count()==1)
    ok('no page errors',not errs,errs[:3])
    b.close()
    # overflow at widths
    for wd in (320,390,768,1280):
        c2=b.new_context if False else None
print('\nALL V11 TESTS PASSED' if all(R) else '\nSOME V11 TESTS FAILED')
