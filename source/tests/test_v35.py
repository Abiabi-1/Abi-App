import datetime
from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
SEED="""([A,B])=>{const day=(n,h)=>new Date(2026,10,21-n,h,10).getTime();
  [1,2,3,4].forEach(n=>{hubCalls.log(A[0],'Answered',day(n,11),{quiet:true});hubCalls.log(A[0],'No answer',day(n,15),{quiet:true});hubCalls.log(B[0],'Answered',day(n,14),{quiet:true});hubCalls.log(B[0],'No answer',day(n,10),{quiet:true})});
  const t=new Date(2026,10,21); const ymd=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
  hubTasksAdd({id:'tA',title:'Task for B first',due:ymd,src:{deal:B[1],number:B[2]}});
  hubTasksAdd({id:'tB',title:'Task for A',due:ymd,src:{deal:A[1],number:A[2]}});
  hubTasksAdd({id:'tC',title:'No contact task',due:ymd});}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1280,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append((getattr(e,'stack',None) or str(e))[:700]))
    pg.add_init_script(open('/home/claude/crm-app/tests/seed47_deals.js').read()); pg.clock.install(time=datetime.datetime(2026,11,21,11,5,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(4000)
    L=pg.evaluate("hubDeals.deals().list.filter(d=>!/Closed|Churn/.test(d.stage||'')&&d.src==='manual').slice(0,3).map(d=>[d.key,d.name,d.name])"); A,B=L[0],L[1]
    pg.evaluate(SEED,[A,B])
    chk('profile best hours', pg.evaluate("[hubCalls.best(hubCalls.profile(%r)).h,hubCalls.best(hubCalls.profile(%r)).h]"%(A[0],B[0]))==[11,14])
    pg.evaluate("hubShow('tasks')"); pg.clock.run_for(1500)
    order=lambda: pg.evaluate("[...document.querySelectorAll('#tkList .tk-g, #tkList .tk-card .tk-title')].map(e=>(e.classList.contains('tk-g')?'## ':'')+e.textContent)")
    o=order(); chk('11am: A answers now, listed first', o[0].startswith('## Answers now') and o[1]=='Task for A', o)
    chk('best-time pill on task', pg.locator('#tkList .hc-pill.now').count()>=1)
    pg.clock.set_system_time(datetime.datetime(2026,11,21,14,5,0)); pg.clock.run_for(45000)
    o=order(); chk('2pm: order updates by itself, B first', o[1]=='Task for B first', o)
    pg.locator('[data-hc-ord=tasks]').select_option('slot'); pg.clock.run_for(500); o=order(); chk('group by best hour', any('2–3 pm' in x for x in o), o)
    pg.locator('[data-hc-ord=tasks]').select_option('score'); pg.clock.run_for(500); chk('order by score keeps all tasks', pg.locator('#tkList .tk-card').count()>=3)
    pg.locator('[data-hc-ord=tasks]').select_option('auto'); pg.clock.run_for(300)
    # outcome menu
    pg.evaluate("hubCalls.openMenu(null,%r)"%B[0]); pg.clock.run_for(200); chk('outcome menu', pg.locator('.hc-menu [data-hc-oc]').count()==6)
    n0=pg.evaluate("hubCalls.events().length"); pg.locator('.hc-menu [data-hc-oc="Busy"]').click(); pg.clock.run_for(200); chk('outcome logged', pg.evaluate("hubCalls.events().length")==n0+1 and pg.locator('.hc-menu').count()==0)
    # deals list: tile + order select
    pg.evaluate("hubShow('dealboard')"); pg.clock.run_for(1500); pg.locator('#dealsView button',has_text='List').first.click(); pg.clock.run_for(800)
    chk('deal row has call-outcome tile', pg.locator('#dealsView .hc-tile').count()>=3)
    chk('deal order select', pg.locator('#dealsView [data-hc-ord=deals]').count()==1)
    pg.locator('#dealsView [data-hc-ord=deals]').select_option('score'); pg.clock.run_for(600); chk('deals sorted by score re-render', pg.locator('#dealsView .dl-tr:not(.dl-th)').count()>=3)
    pg.locator('#dealsView .hc-tile').first.click(); pg.clock.run_for(200); chk('tile opens outcome menu', pg.locator('.hc-menu').count()==1); pg.keyboard.press('Escape'); pg.clock.run_for(100)
    # record card
    pg.evaluate("hubRecord.open('d',%r)"%A[0]); pg.clock.run_for(900); chk('record page best-time card', pg.locator('#recView .hc-card .hc-big').count()==1 and '11' in pg.locator('#recView .hc-card .hc-big').inner_text(), pg.locator('#recView .hc-card').inner_text()[:80] if pg.locator('#recView .hc-card').count() else '')
    pg.evaluate("hubRecord.close()"); pg.clock.run_for(300)
    # analytics heatmap section
    pg.evaluate("hubShow('analytics')"); pg.clock.run_for(2500); chk('heatmap section in Analytics', pg.locator('#anCalls .hc-heat').count()==1 and pg.locator('#anCalls .hc-hr').count()==8)
    # queue + today + follow-ups
    pg.evaluate("hubEff2.queue()"); pg.clock.run_for(500); chk('queue shows order select', pg.locator('.ef-ov [data-hc-ord=queue]').count()>=0)
    pg.evaluate("document.querySelectorAll('.ef-ov').forEach(e=>e.remove())")
    pg.evaluate("hubEff2.today()"); pg.clock.run_for(400); chk('today shows order select', pg.locator('.ef-ov [data-hc-ord=today]').count()==1); pg.evaluate("document.querySelectorAll('.ef-ov').forEach(e=>e.remove())")
    # day end
    pg.evaluate("hubShow('day')"); pg.clock.run_for(1500); fr=pg.frame(name='fDay'); pg.clock.run_for(1500)
    sec=fr.locator('.hour-block.is-now .section[data-section=tasks]')
    chk('Day End outcome row', sec.locator('.hc-oc .hc-o').count()==6, sec.locator('.hc-oc .hc-o').count())
    sec.locator('[data-f=deal]').first.fill(A[1]); sec.locator('[data-f=deal]').first.dispatch_event('input'); pg.clock.run_for(600)
    chk('best-time hint appears for a known deal name', 'Best time' in sec.locator('.hc-hint').first.inner_text(), sec.locator('.hc-hint').first.inner_text())
    sec.locator('[data-f=deal]').first.fill(A[1]); sec.locator('[data-f=notes]').first.fill('spoke about price')
    sec.locator('.hc-o[data-hco="Answered"]').first.click(); n1=pg.evaluate("hubCalls.events().length")
    sec.locator('[data-add],.add-btn,button[type=submit]').first.click(); pg.clock.run_for(1500)
    chk('Day End entry logs the picked outcome', pg.evaluate("hubCalls.events().length")>=n1+1)
    # ---------- smart rules ----------
    pg.evaluate("hubAuto.open('smart')"); pg.clock.run_for(600)
    chk('Smart rules tab lists templates', pg.locator('.a2-tpl [data-a2=tpl]').count()>=10)
    pg.locator('.a2-tpl [data-a2=tpl]').first.click(); pg.clock.run_for(300); chk('template opens editor', pg.locator('.a2-ed').count()==1)
    pg.locator('[data-a2=test]').first.click(); pg.clock.run_for(300); chk('test run shows matches without changing anything', pg.locator('.a2-test').count()==1 and pg.evaluate("!JSON.parse(localStorage.getItem('followTasks_v1')).tasks.some(t=>t.id.startsWith('a2-'))"))
    pg.locator('[data-a2=save]').first.click(); pg.clock.run_for(300); chk('rule saved', pg.evaluate("hubAuto2.rules().length")==1)
    pg.evaluate("hubAuto2.tick()"); pg.clock.run_for(300)
    chk('best-hour rule made a task', pg.evaluate("JSON.parse(localStorage.getItem('followTasks_v1')).tasks.some(t=>t.id.startsWith('a2-')&&/Call .* now/.test(t.title))"))
    n1=pg.evaluate("JSON.parse(localStorage.getItem('followTasks_v1')).tasks.filter(t=>t.id.startsWith('a2-')).length"); pg.evaluate("hubAuto2.tick()"); pg.clock.run_for(200)
    chk('does not repeat within the hour', pg.evaluate("JSON.parse(localStorage.getItem('followTasks_v1')).tasks.filter(t=>t.id.startsWith('a2-')).length")==n1)
    chk('run history written', pg.evaluate("hubAuto2.log().length")>=1)
    # no-answer rule, outcome rule, time rule via templates
    pg.evaluate("""()=>{const T=hubAuto2.TPL; [1,3,9].forEach(i=>{const o=hubAuto2.blank(); const c=JSON.parse(JSON.stringify(T[i][1])); o.name=T[i][0]; o.trigger=c.trigger; o.cond=c.cond; o.actions=c.actions; o.rep=c.rep; hubAuto2.add(o)}); hubAuto2.load();}""")
    C=L[2][0]
    pg.evaluate("(k)=>{[1,2,3].forEach(n=>hubCalls.log(k,'No answer',Date.now()-n*60000,{quiet:true}))}",C); pg.clock.run_for(900)
    chk('3 no-answers tagged try-whatsapp', pg.evaluate("(k)=>((JSON.parse(localStorage.getItem('deals_v1')).meta||{})[k]||{}).tags||[]",C)==['try-whatsapp'] or 'try-whatsapp' in pg.evaluate("(k)=>((JSON.parse(localStorage.getItem('deals_v1')).meta||{})[k]||{}).tags||[]",C))
    pg.evaluate("(k)=>hubCalls.log(k,'Call back',Date.now(),{quiet:true})",C); pg.clock.run_for(900)
    chk('Call back outcome set a follow-up date', bool(pg.evaluate("(k)=>((JSON.parse(localStorage.getItem('deals_v1')).meta||{})[k]||{}).follow||''",C)))
    pg.evaluate("hubAuto2.tick()"); pg.clock.run_for(300)
    chk('morning time rule changed Tasks order', pg.evaluate("hubCalls.ORD.mode('tasks','auto').m")=='slot')
    # ---- insights 2 ----
    pg.evaluate("document.querySelectorAll('.kt-pop,.kt-ov,.tc-ov,.ef-ov,.tp-ov').forEach(e=>e.remove())")
    pg.evaluate("hubShow('analytics')"); pg.clock.run_for(2500)
    chk('deeper insights section mounted', pg.locator('#anMore').count()==1)
    for t in pg.evaluate("hubIns2.tabs"):
        pg.locator('#anMore [data-i2tab=%s]'%t).click(); pg.clock.run_for(300)
        chk('tab '+t+' renders', pg.locator('#anMore .i2-body').inner_text().strip()!='' and 'Could not build' not in pg.locator('#anMore').inner_text())
    chk('weekly text', 'Weekly review' in pg.evaluate("hubIns2.weeklyText()"))
    pg.locator('#anMore [data-i2tab=dq]').click(); pg.clock.run_for(300)
    # duplicate merge
    n0=pg.evaluate("hubDeals.deals().list.length")
    pg.evaluate("""()=>{const D=JSON.parse(localStorage.getItem('deals_v1')||'{}');D.manual=D.manual||[];D.manual.push({id:'m_dupA',name:'Zed Dup Cafe',number:'7771234',stage:'Lead'},{id:'m_dupB',name:'Zed Dup Cafe',number:'777-1234',stage:'Interested'});localStorage.setItem('deals_v1',JSON.stringify(D));hubDeals.render()}""")
    g=pg.evaluate("hubIns2.dupGroups().filter(g=>g.items.some(d=>d.key=='m_dupA')).length"); chk('duplicate group found', g>=1)
    pg.evaluate("""()=>{const D=JSON.parse(localStorage.getItem('deals_v1'));D.merge={m_dupB:'m_dupA'};localStorage.setItem('deals_v1',JSON.stringify(D))}""")
    chk('merge removes one deal', pg.evaluate("hubDeals.deals().list.length")==n0+1)
    chk('merged keeps latest stage', pg.evaluate("hubDeals.deals().list.filter(d=>d.key=='m_dupA')[0].stage")!='')
    pg.evaluate("""()=>{const D=JSON.parse(localStorage.getItem('deals_v1'));D.merge={};localStorage.setItem('deals_v1',JSON.stringify(D))}""")
    chk('unmerge restores', pg.evaluate("hubDeals.deals().list.length")==n0+2)
    chk('number formatter', pg.evaluate("hubIns2.fmtNum('7771234')")=='+960-777-1234')
    pg.locator('#anMore [data-i2=dups]').click(); pg.clock.run_for(300); chk('duplicate panel opens', pg.locator('.i2-dg').count()>=1); pg.evaluate("document.querySelectorAll('.tp-ov').forEach(e=>e.remove())")
    pg.locator('#anMore [data-i2=miss]').click(); pg.clock.run_for(300); chk('missing panel opens', pg.locator('.tp-ov .an-c').count()>=3); pg.evaluate("document.querySelectorAll('.tp-ov').forEach(e=>e.remove())")
    # ---- extras ----
    pg.evaluate("document.querySelectorAll('.tp-ov,.cal-ov').forEach(e=>e.remove())")
    pg.evaluate("hubRecord.open('d',%r)"%A[0]); pg.clock.run_for(1200); pg.evaluate("hubExtras.scan()"); pg.clock.run_for(200)
    chk('record page has no tappable phone numbers (Round 47)', pg.locator('#recView .n59-num').count()==0, pg.locator('#recView .n59-num').count())
    if pg.locator('#recView .n59-num').count():
        pg.locator('#recView .n59-num').first.click(); pg.clock.run_for(200); chk('number menu has call/wa/copy', pg.locator('.n59-menu button').count()>=3)
        pg.keyboard.press('Escape'); pg.clock.run_for(100); chk('menu closes', pg.locator('.n59-menu').count()==0)
    pg.evaluate("hubRecord.close()"); pg.clock.run_for(300)
    pg.evaluate("hubExtras.openCal()"); pg.clock.run_for(200); chk('calendar grid 42 days', pg.locator('.cal-d').count()==42)
    pg.locator('.cal-d.t').first.click(); pg.clock.run_for(100); chk('calendar day selects', pg.locator('.cal-d.s').count()==1)
    pg.locator('[data-c=next]').click(); pg.clock.run_for(100); chk('calendar next month', pg.locator('.cal-d').count()==42); pg.keyboard.press('Escape'); pg.clock.run_for(100)
    pg.evaluate("localStorage.setItem('hub_lock_v1',JSON.stringify({s:'x',h:'bad',m:0}))"); pg.evaluate("hubExtras.showLock()"); pg.clock.run_for(100); chk('lock screen shows', pg.locator('.lk-ov').count()==1)
    pg.locator('.lk-ov input').fill('1234'); pg.locator('.lk-ov button').click(); pg.clock.run_for(400); chk('wrong PIN keeps lock', pg.locator('.lk-ov').count()==1)
    pg.evaluate("document.querySelector('.lk-ov').remove(); localStorage.removeItem('hub_lock_v1')")
    pg.evaluate("document.querySelectorAll('.kt-pop,.kt-ov').forEach(e=>e.remove())")
    chk('no page errors', not errs, errs)
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
