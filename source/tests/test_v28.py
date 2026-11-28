import datetime, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
LEVELS={'H1':('24px','800',"#wfToday h2,#tasksView .tk-h,#lostView .ld-head h1,#ticketsView .tc-head h1,#dealsView .tc-head h1,#dashView .tc-head h1,#analyticsView .an-head h1,#crmView .dv-title,.brand h1"),
        'H2':('16.8px','800',"#hrOv .hr-top>b,.tp-sh .tp-h>b,.hr-fm .tp-h>b,.wf-hp h3"),
        'H3':('15.2px','700',"#wfToday h3,#dashView h3,#hrOv .hr-sec,#hrOv .hr-mo,.section-title")}
CHK="""(L)=>{const out=[];function lum(c){const m=c.match(/[\\d.]+/g).map(Number);const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])}
 const docs=[[document,'hub']];['fDay','fDeals'].forEach(n=>{try{const d=document.getElementById(n).contentDocument;if(d)docs.push([d,n])}catch(e){}});
 const light=document.documentElement.getAttribute('data-theme')==='light';
 docs.forEach(([d,tag])=>{const w=d.defaultView;Object.keys(L).forEach(lv=>{d.querySelectorAll(L[lv][2]).forEach(e=>{const cs=w.getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;const r=e.getBoundingClientRect();if(r.width<4||r.height<4)return;
   const clip=cs.backgroundImage!=='none';const transparent=cs.webkitTextFillColor==='rgba(0, 0, 0, 0)'||cs.color==='rgba(0, 0, 0, 0)';
   const bad=[];if(cs.fontSize!==L[lv][0])bad.push('size '+cs.fontSize);if(cs.fontWeight!==L[lv][1])bad.push('weight '+cs.fontWeight);if(cs.textTransform!=='none')bad.push('uppercase');
   if(!(clip&&transparent)){ if(light? lum(cs.color)>.55 : lum(cs.color)<.18) bad.push('unreadable solid '+cs.color) }
   if(bad.length)out.push(tag+' '+lv+' '+e.tagName+'.'+String(e.className).slice(0,20)+' "'+(e.textContent||'').trim().slice(0,16)+'" '+bad.join(','))})})});return out}"""
STG=[('Day End',"hubShow('day')"),('Tasks',"hubShow('tasks')"),('Lost',"hubShow('lost')"),('Tickets',"hubShow('tickets')"),('Deal board',"hubShow('dealboard')"),('Deals',"hubShow('deals')"),('Contacts',"hubShow('crm')"),('Dashboard',"hubShow('dashboard')"),('Analytics',"hubShow('analytics')"),
 ('Today',"hubShow('crm');hubWorkflow.today()"),('HR dash',"hubHR.open('dash')"),('HR attendance',"hubHR.open('att')"),('HR leave',"hubHR.open('leave')"),('HR goals',"hubHR.open('goals')"),('HR dialog',"hubHR.open('goals');document.querySelector('#hrOv [data-a=cadd]').click()"),('Search',"hubSearch.open()"),('Call log',"hubReports.callLog(30)"),('Renewals',"hubReports.board()"),('Speed',"hubReports.speed()"),('Help',"hubWorkflow.help()")]
def reset(pg):
    pg.evaluate("""(()=>{try{hubHR.close()}catch(e){}try{hubWorkflow.close&&hubWorkflow.close()}catch(e){}document.querySelectorAll('.tp-ov,.tc-ov,.bk-ov,.hr-fm').forEach(x=>x.remove());['wfHelp','wfToday'].forEach(i=>{var e=document.getElementById(i);e&&e.classList.remove('open')});document.body.classList.remove('wf-open')})()""")
def diff(a,b):
    A=Image.open(io.BytesIO(a)).convert('RGB'); B=Image.open(io.BytesIO(b)).convert('RGB'); d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>25 else 0); return sum(1 for v in d.getdata() if v)
def headings(pg,tag,pals,theme):
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500)
    pg.evaluate("if(!hubCRM.all().length)hubCRM.create({name:'Hdr Test',number:'7771234'})")
    pg.evaluate("document.documentElement.setAttribute('data-theme','%s')"%theme)
    for pal in pals:
        pg.evaluate("hubPalette.apply('%s')"%pal); allbad=[]; seen=0
        for nm,js in STG:
            reset(pg)
            try: pg.evaluate("(()=>{"+js+"})()")
            except Exception as e: allbad.append(nm+' ERR '+str(e)[:40]); continue
            pg.clock.run_for(700); pg.wait_for_timeout(120)
            allbad+= [nm+': '+x for x in pg.evaluate(CHK,LEVELS)]
        reset(pg); ok(not allbad,'%s %s %s headings follow the contract %s'%(tag,theme,pal,allbad[:3]))
    ok(not errs,tag+' no page errors '+str(errs[:2]))
def sky(pg,tag):
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500)
    FULL=[('view tasks',"hubShow('tasks')"),('view deals',"hubShow('deals')"),('view crm',"hubShow('crm')"),('view dashboard',"hubShow('dashboard')"),('view analytics',"hubShow('analytics')"),('Today panel',"hubShow('crm');hubWorkflow.today()"),('HR page',"hubShow('crm');hubHR.open('dash')"),('HR page over Day End',"hubShow('day');hubHR.open('dash')"),('Today over Day End',"hubShow('day');hubWorkflow.today()")]
    for nm,js in FULL:
        pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500); pg.evaluate("(()=>{"+js+"})()"); pg.clock.run_for(8000); pg.wait_for_timeout(2900)   # the sky fades in over ~2.5 s of real time
        i=pg.evaluate("""(()=>{const m=document.getElementById('hbMoon'),n=document.getElementById('hbNight');const r=m.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {shown:m.classList.contains('show'),top:!!(e&&e.closest('#hbMoon')),night:n.classList.contains('on'),stars:n.querySelectorAll('i.on').length}})()""")
        a=pg.screenshot(); pg.evaluate("document.getElementById('hbNight').style.display='none'"); b=pg.screenshot(); pix=diff(a,b)
        ok(i['shown'] and i['top'] and i['night'] and i['stars']>=5 and (pix>=10 or (tag=='PHONE' and 'over Day End' in nm)),   # Round 49: on a phone the stars live inside the Day End box only
           '%s %s: moon visible+on top, stars drawn (%s, %d px)'%(tag,nm,i,pix))
    pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(9500)
    f=pg.frame(name='fDay'); d=f.evaluate("(()=>{const s=document.querySelector('.ns-sky');return {stars:s?s.querySelectorAll('i').length:0,moon:!!document.getElementById('moonCv')}})()")
    ok(d['stars']>50 and d['moon'],tag+' Day End has its star card and moon '+str(d))
def light_fixes(pg):
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500)
    pg.evaluate("document.documentElement.setAttribute('data-theme','light')"); pg.evaluate("hubHR.open('leave')"); pg.wait_for_timeout(300)
    r=pg.evaluate("""(()=>{const on=document.querySelector('#hrOv .hr-tabs button.on'),q=document.querySelector('#hrOv .hr-q');const t=document.createElement('i');t.style.color='var(--on-t,#fff)';document.body.appendChild(t);const want=getComputedStyle(t).color;t.remove();return {tab:getComputedStyle(on).color,want,border:getComputedStyle(q).borderTopColor,bw:getComputedStyle(q).borderTopWidth}})()""")
    ok(r['tab']==r['want'],'light: active HR tab uses the on-colour '+str(r)); ok(r['bw']!='0px' and 'rgba(0, 0, 0, 0)' not in r['border'],'light: HR search box has a visible border')
with sync_playwright() as p:
    b=p.chromium.launch()
    headings(b.new_page(viewport={'width':1280,'height':800}),'PC',['red','grey','blue','purple','green','yellow','pink'],'dark')
    headings(b.new_page(viewport={'width':1280,'height':800}),'PC',['red','blue'],'light')
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); headings(c.new_page(),'PHONE',['red','pink'],'dark')
    sky(b.new_page(viewport={'width':1280,'height':800}),'PC'); sky(c.new_page(),'PHONE')
    light_fixes(b.new_page(viewport={'width':1280,'height':800}))
print('FAILS',bad)
