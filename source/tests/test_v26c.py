import datetime, sys
from playwright.sync_api import sync_playwright
PALS=['red','grey','blue','purple','green','yellow','pink']
SCAN="""(pal)=>{
 const out={};
 function scan(doc,tag){ const w=doc.defaultView;
  for(const e of doc.querySelectorAll('body *')){ const cs=w.getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden')continue;
   for(const p of ['color','backgroundColor','borderTopColor','borderBottomColor','boxShadow','backgroundImage']){ const v=cs[p]; if(!v||v==='none')continue;
    const m=v.match(/rgba?\\(\\s*(\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?/g); if(!m)continue;
    for(const c of m){const q=c.match(/(\\d+)/g).map(Number);const a=c.split(',')[3]; if(a!==undefined&&parseFloat(a)<0.12)continue; const [r,g,b]=q; const mx=Math.max(r,g,b),mn=Math.min(r,g,b); if(mx-mn<60)continue;
     const h=(mx===r? ((g-b)/(mx-mn)+(g<b?6:0)) : mx===g? (b-r)/(mx-mn)+2 : (r-g)/(mx-mn)+4)*60;
     if((h<14||h>348)&&r>120&&g<110&&b<120){ const k=tag+' '+e.tagName+'.'+String(e.className&&e.className.baseVal===undefined?e.className:'').slice(0,30)+' '+p+' '+c; out[k]=1; } }}}}
 scan(document,'hub'); try{scan(document.getElementById('fDay').contentDocument,'fDay')}catch(e){}
 return out;}"""
CONTRAST="""()=>{
 function lum(c){const m=c.match(/[\\d.]+/g).map(Number);const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])}
 function bgOf(e){while(e){const cs=getComputedStyle(e);const m=cs.backgroundColor.match(/[\\d.]+/g);if(m&&(m.length<4||parseFloat(m[3])>.9))return cs.backgroundColor;e=e.parentElement}return 'rgb(255,255,255)'}
 const bad=[];document.querySelectorAll('#hrOv .hr-main *, #hrOv .hr-top *, .hr-fm .tp-sh *').forEach(e=>{if(!e.childNodes.length)return;let t='';e.childNodes.forEach(n=>{if(n.nodeType===3)t+=n.textContent});if(!t.trim())return;const cs=getComputedStyle(e);if(cs.display==='none')return;if(cs.backgroundImage&&cs.backgroundImage!=='none')return;const a=lum(cs.color),b=lum(bgOf(e));const L=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(L<2.6)bad.push(e.tagName+'.'+String(e.className).slice(0,20)+' '+cs.color+' on '+bgOf(e)+' '+L.toFixed(1)+' "'+t.trim().slice(0,20)+'"')});return bad.slice(0,8)}"""
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
def prep(pg):
    pg.evaluate("(()=>{var S=hubHR.state();S.col.goals=[{id:'a',title:'G1',progress:40,at:Date.now(),status:'On track',kind:'Goal'}];S.col.docs=[{id:'b',title:'Passport',expires:'2026-12-01',at:Date.now()}];S.col.directory=[{id:'c',name:'Sam',role:'Lead',at:Date.now()}];localStorage.setItem('hub_hr_v1',JSON.stringify(S))})()")
def run(pg,tag,phone):
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,10,0,0)); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2000)
    pg.evaluate("hubHR.act('in')"); pg.clock.fast_forward(3600000); pg.evaluate("hubHR.act('bs',{bt:'meal'})"); pg.clock.fast_forward(900000); pg.evaluate("hubHR.act('be')"); prep(pg)
    pg.reload(); pg.wait_for_timeout(1800)
    for pal in (PALS if not phone else ['red','blue','pink']):
        pg.evaluate("hubPalette.apply('%s')"%pal); pg.wait_for_timeout(500)
        pg.evaluate("hubHR.open('dash')"); pg.wait_for_timeout(200)
        tabs=pg.evaluate("[...document.querySelectorAll('#hrOv .hr-tabs button')].map(b=>b.dataset.t)")
        found={}
        for t in tabs:
            pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=%s]').click()"%t); pg.wait_for_timeout(40)
            if pal!='red': found.update(pg.evaluate(SCAN,pal))
        # dialogs
        pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=goals]').click()"); pg.evaluate("document.querySelector('#hrOv [data-a=cadd]').click()"); pg.wait_for_timeout(100)
        if pal!='red': found.update(pg.evaluate(SCAN,pal))
        pg.evaluate("document.querySelector('.hr-fm [data-x]').click()")
        pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=att]').click()"); pg.evaluate("document.querySelector('#hrOv .hr-cal button.td').click()"); pg.wait_for_timeout(100)
        if pal!='red': found.update(pg.evaluate(SCAN,pal))
        pg.evaluate("document.querySelector('.hr-fm [data-x]').click()")
        pg.evaluate("hubHR.close()"); pg.evaluate("hubHR.openClock()"); pg.wait_for_timeout(100)
        if pal!='red': found.update(pg.evaluate(SCAN,pal))
        pg.evaluate("document.querySelector('.hr-ov2 [data-a=cx]').click()")
        pg.evaluate("hubReports.board()"); pg.evaluate("hubReports.callLog(30)")
        if pal!='red': found.update(pg.evaluate(SCAN,pal))
        pg.evaluate("document.querySelectorAll('.hr-fm').forEach(x=>x.remove())")
        # frame strip + dialog
        f=pg.frame(name='fDay'); f.evaluate("document.querySelector('#clkStrip [data-pt]')&&document.querySelector('#clkStrip [data-pt]').click()"); pg.wait_for_timeout(100)
        if pal!='red': found.update(pg.evaluate(SCAN,pal))
        f.evaluate("document.querySelectorAll('.clk-ov').forEach(x=>x.remove())")
        ok(not found,tag+' '+pal+' no leftover red in HR/clock/dialogs '+str(list(found)[:3]))
    # palette button inside HR overlay, popup visible above overlay
    pg.evaluate("hubHR.open('dash')"); pg.wait_for_timeout(150)
    pg.evaluate("document.getElementById('hrPalBtn').click()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("(()=>{var p=document.getElementById('hbPalPop');if(!p||!p.classList.contains('open'))return false;var r=p.getBoundingClientRect();var e=document.elementFromPoint(r.left+r.width/2,r.top+30);return !!(e&&e.closest('#hbPalPop'))})()"),tag+' palette popup opens above the HR overlay')
    pg.evaluate("document.querySelector('#hbPalPop [data-pal=green]').click()"); pg.wait_for_timeout(300)
    ok(pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()")!='' and pg.evaluate("hubPalette.current()")=='green',tag+' palette changed from inside HR')
    # moon above overlay
    ok(pg.evaluate("(()=>{var m=document.getElementById('hbMoon');var o=document.getElementById('hrOv');return !m||(+getComputedStyle(m).zIndex>+getComputedStyle(o).zIndex)})()"),tag+' moon stays visible over HR')
    # light theme contrast
    pg.evaluate("document.documentElement.setAttribute('data-theme','light')"); pg.wait_for_timeout(200)
    allbad=[]
    for t in ['dash','att','ts','trk','leave','pay','goals','docs','dir','an','set']:
        pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=%s]').click()"%t); pg.wait_for_timeout(40)
        allbad+=pg.evaluate(CONTRAST)
    ok(not allbad,tag+' light theme contrast ok '+str(allbad[:3]))
    pg.evaluate("document.documentElement.setAttribute('data-theme','dark')")
    pg.evaluate("hubHR.close()")
    # shortcuts
    pg.mouse.click(5,5)
    pg.keyboard.press('g'); pg.keyboard.press('r'); pg.wait_for_timeout(200)
    ok(pg.evaluate("document.getElementById('hrOv').classList.contains('open')"),tag+' G then R opens HR')
    pg.evaluate("hubHR.close()"); pg.mouse.click(5,5); pg.keyboard.press('g'); pg.keyboard.press('k'); pg.wait_for_timeout(200)
    ok(pg.evaluate("!!document.querySelector('.hr-ov2')"),tag+' G then K opens clock')
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),tag+' no sideways scroll')
    ok(not errs,tag+' no page errors '+str(errs[:2]))
with sync_playwright() as p:
    b=p.chromium.launch()
    run(b.new_page(viewport={'width':1280,'height':800}),'PC',False)
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); run(c.new_page(),'PHONE',True)
print('FAILS',bad)
