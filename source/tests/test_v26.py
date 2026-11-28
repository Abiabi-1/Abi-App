import datetime
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
def run(pg,tag):
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,10,0,0)); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2200)
    f=pg.frame(name='fDay') or [x for x in pg.frames if x!=pg.main_frame][0]
    # seed deal via Day End task
    f.evaluate("""(()=>{var hb=document.querySelector('.hour-block.is-now')||document.querySelector('.hour-block');hb.classList.add('open');
      var s=hb.querySelector('.section[data-section=tasks]'); s.querySelectorAll('[data-f]').forEach(function(i){ if(i.dataset.f==='deal') i.value='Dup Co'; }); s.querySelector('[data-add]').click()})()""")
    pg.wait_for_timeout(500)
    # duplicate hint on calls number
    f.evaluate("""(()=>{var hb=document.querySelector('.hour-block.is-now')||document.querySelector('.hour-block');hb.classList.add('open');
      var s=hb.querySelector('.section[data-section=calls]'); var i=s.querySelector('[data-f=number]'); i.value='Dup Co'; i.dispatchEvent(new Event('input',{bubbles:true}))})()""")
    ok(f.evaluate("!!document.querySelector('.hour-block.is-now .section[data-section=calls] .dup-hint')"),tag+' duplicate hint shows for a known deal name')
    f.evaluate("(()=>{var s=document.querySelector('.hour-block.is-now .section[data-section=calls]');var i=s.querySelector('[data-f=number]');i.value='5550000';i.dispatchEvent(new Event('input',{bubbles:true}))})()")
    ok(f.evaluate("!document.querySelector('.hour-block.is-now .section[data-section=calls] .dup-hint')"),tag+' hint hides for new number')
    # outcome chip
    ok(f.evaluate("document.querySelectorAll('.hour-block.is-now .section[data-section=calls] .oc-chip').length")==6,tag+' 6 outcome chips')
    f.evaluate("""(()=>{var s=document.querySelector('.hour-block.is-now .section[data-section=calls]');s.querySelector('.oc-chip[data-oc="No answer"]').click();var r=s.querySelector('[data-f=reason]');r.value='rang twice';s.querySelector('[data-add]').click()})()""")
    pg.wait_for_timeout(300)
    rep=f.evaluate("document.getElementById('reportPreview').textContent")
    ok('[No answer] rang twice' in rep,tag+' call outcome saved in report')
    # search HR rows + chips
    pg.evaluate("(()=>{var S=hubHR.state(); S.col.goals=[{id:'g1',title:'Zebra goal',at:Date.now()}]; localStorage.setItem('hub_hr_v1',JSON.stringify(S))})()")
    pg.evaluate("hubSearch.open()"); pg.fill('#gsQ','zebra'); pg.wait_for_timeout(200)
    ok('HR · Goals' in pg.evaluate("document.getElementById('gsR').textContent"),tag+' search finds HR goal')
    ok(pg.evaluate("!!document.querySelector('.gs-chips button')"),tag+' search has group chips')
    pg.keyboard.press('Escape'); pg.evaluate("document.querySelectorAll('.tc-ov,.gs-ov').forEach(x=>x.remove())")
    # swipe to complete
    pg.evaluate("hubTasksAdd({id:'sw1',title:'Swipe me'})"); pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(500)
    done=pg.evaluate("""(()=>{var c=document.querySelector('#tkList .tk-card[data-id=sw1]'); if(!c) return 'nocard';
      var r=c.querySelector('.tk-main').getBoundingClientRect(); function T(type,x){var t=new Touch({identifier:1,target:c.querySelector('.tk-main'),clientX:x,clientY:r.top+10}); c.querySelector('.tk-main').dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}))}
      T('touchstart',r.left+10);T('touchmove',r.left+60);T('touchmove',r.left+160);T('touchend',r.left+160); return 'sent'})()""")
    pg.wait_for_timeout(500)
    ok(done=='sent',tag+' swipe dispatched '+done)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('followTasks_v1')).tasks.filter(t=>t.id==='sw1')[0].done===true"),tag+' swipe right completes the task')
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),tag+' no sideways scroll')
    ok(not errs,tag+' no page errors '+str(errs[:2]))
with sync_playwright() as p:
    b=p.chromium.launch()
    run(b.new_page(viewport={'width':1280,'height':800}),'PC')
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); run(c.new_page(),'PHONE')
print('FAILS',bad)
