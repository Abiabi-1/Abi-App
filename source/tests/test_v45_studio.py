import json, datetime, time
from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
T=datetime.date.today(); t0=T.isoformat()
def day(h): return {'shiftStart':'00:00','shiftEnd':'23:59','hours':h}
ents=[{'number':'7771111','deal':'Alpha Co','notes':'asked about price','stage':'Interested','at':1},
      {'number':'7772222','deal':'Beta Co','notes':'will whatsapp him the quote','stage':'Interested','at':2},
      {'number':'7773333','deal':'Gamma Co','notes':'no email','stage':'Lead','at':3},
      {'number':'7774444','deal':'Delta Co','notes':'hello','stage':'','at':4}]
many=[{'number':'777%04d'%i,'deal':'Many %d'%i,'notes':'price please','stage':'Lead','at':10+i} for i in range(120)]
data={'v':6,'days':{t0:day({'11:00':{'tasks':ents}})}}
old=int((time.time()-40*86400)*1000)
tasks={'v':1,'seen':{},'tasks':[
 {'id':'od1','title':'Old overdue task','notes':'','due':(T-datetime.timedelta(days=5)).isoformat(),'time':'','remind':None,'priority':'normal','done':False,'created':1,'folder':''},
 {'id':'dn1','title':'Ancient done','notes':'','due':'','done':True,'doneAt':old,'created':1,'folder':'','priority':'normal'},
 {'id':'dn2','title':'Recent done','notes':'','due':'','done':True,'doneAt':int(time.time()*1000)-1000,'created':1,'folder':'','priority':'normal'}]}
def setup(pg,d=data):
    pg.goto('http://localhost:8765/index.html')
    pg.evaluate("([d,t,c])=>{localStorage.setItem('dayEndReport_v6',JSON.stringify(d));localStorage.setItem('followTasks_v1',JSON.stringify(t));localStorage.setItem('hub_msgauto_v1',JSON.stringify(c))}",[d,tasks,{'start':t0,'min':t0}])
    pg.reload(); pg.wait_for_timeout(3500)
def mk(trigger,actions,**kw):
    f={'id':kw.pop('id','f'+str(abs(hash(json.dumps(trigger)+json.dumps(actions)))%99999)),'name':kw.pop('name','t'),'on':True,'section':'day','created':1,'trigger':trigger,'cond':kw.pop('cond',{}),'scope':kw.pop('scope','today'),'rep':kw.pop('rep','once'),'actions':actions}
    f.update(kw); return f
def task(title,**k): d={'type':'task','title':title,'notes':'','due':'today','priority':'normal','folder':''}; d.update(k); return d
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for mobile in (False,True):
        t='phone' if mobile else 'PC'
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        hooks=[]; ctx.route('https://hook.test/**',lambda r:(hooks.append(r.request.post_data),r.fulfill(status=200,body='ok')))
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        setup(pg)
        # ---- UI ----
        pg.evaluate("hubAuto.open('studio')"); pg.wait_for_timeout(500)
        tabs=pg.evaluate("[...document.querySelectorAll('.au-tabs button')].map(b=>b.textContent)")
        chk(t+' Studio tab first, old tabs kept', tabs[0]=='Studio' and 'Rules' in tabs and 'Smart rules' in tabs, tabs)
        chk(t+' 11 sections + message panel', pg.evaluate("document.querySelectorAll('.fl-sec').length")==11 and 'WhatsApp & Email message tasks' in pg.evaluate("document.querySelector('.fl-wrap').textContent"))
        chk(t+' no overflow', pg.evaluate("(()=>{const w=document.querySelector('.fl-wrap');return w.scrollWidth<=w.clientWidth+2})()"))
        pg.evaluate("document.querySelector('.fl-sec[data-s=day]').click()"); pg.wait_for_timeout(300)
        chk(t+' section shows templates', pg.evaluate("document.querySelectorAll('.a2-tpl label').length")>=5)
        pg.evaluate("[...document.querySelectorAll('.a2-tpl label')].find(l=>l.textContent.startsWith('Price mention')).click()"); pg.wait_for_timeout(300)
        chk(t+' editor opens with template', pg.evaluate("document.querySelector('[data-flf=name]').value")=='Price mention → task')
        pg.evaluate("document.querySelector('[data-fl=test]').click()"); pg.wait_for_timeout(300)
        chk(t+' test run shows match, changes nothing', 'Alpha Co' in pg.evaluate("document.querySelector('.a2-test').textContent") and not any(x['title'].startswith('Send price') for x in pg.evaluate("hubTasksOpenList(true)")))
        pg.evaluate("document.querySelector('[data-fl=save]').click()"); pg.wait_for_timeout(900)
        fl=pg.evaluate("hubFlows.flows()"); chk(t+' saved', len(fl)==1 and fl[0]['name']=='Price mention → task')
        tk=[x['title'] for x in pg.evaluate("hubTasksOpenList(true)") if x['title'].startswith('Send price')]
        chk(t+' ran on save: tasks for Alpha (price) and Beta (quote) only', sorted(tk)==['Send price – Alpha Co','Send price – Beta Co'], tk)
        pg.evaluate("hubFlows.run(hubFlows.flows()[0])"); 
        chk(t+' rerun does not duplicate', len([x for x in pg.evaluate("hubTasksOpenList(true)") if x['title'].startswith('Send price')])==2)
        pg.evaluate("document.querySelector('[data-fl=undo]').click()"); pg.wait_for_timeout(300)
        chk(t+' undo removes the task', not any(x['title'].startswith('Send price') for x in pg.evaluate("hubTasksOpenList(true)")))
        chk(t+' sentence readable', 'price' in pg.evaluate("hubFlows.sentence(hubFlows.flows()[0])"), pg.evaluate("hubFlows.sentence(hubFlows.flows()[0])"))
        # ---- engine checks via API ----
        def run(f): return pg.evaluate("f=>{hubFlows.add(f);const r=hubFlows.run(hubFlows.flows().find(x=>x.id===f.id),null,{silent:true});return r}",f)
        def titles(): return [x['title'] for x in pg.evaluate("hubTasksOpenList(true)")]
        run(mk({'type':'intent','intent':'will WhatsApp'},[task('Chase {name}')],id='i1'))
        chk(t+' intent trigger', 'Chase Beta Co' in titles() and 'Chase Alpha Co' not in titles())
        run(mk({'type':'intent','intent':'no email address'},[task('Email? {name} {channel}')],id='i2'))
        chk(t+' intent unable trigger', 'Email? Gamma Co Email' in titles(), titles())
        run(mk({'type':'rec','source':'dayend'},[task('NoStage {name}')],id='r1',cond={'noStage':True}))
        chk(t+' no stage condition', 'NoStage Delta Co' in titles() and 'NoStage Alpha Co' not in titles())
        run(mk({'type':'rec','source':'dayend'},[task('NotHello {name}')],id='r2',cond={'any':['price','quote'],'not':['whatsapp']}))
        chk(t+' any + not condition', 'NotHello Alpha Co' in titles() and 'NotHello Beta Co' not in titles(), [x for x in titles() if 'NotHello' in x])
        run(mk({'type':'interval','n':30},[task('Tick')],id='s1'));  chk(t+' interval', 'Tick' in titles())
        run(mk({'type':'monthly','dom':T.day,'at':'00:00'},[task('Monthly')],id='s2')); chk(t+' monthly', 'Monthly' in titles())
        run(mk({'type':'date','date':t0,'at':'00:00'},[task('OneDate')],id='s3')); chk(t+' date', 'OneDate' in titles())
        run(mk({'type':'time','at':'00:00','days':['0','1','2','3','4','5','6']},[task('Daily')],id='s4')); chk(t+' time (smart-rule trigger reused)', 'Daily' in titles())
        run(mk({'type':'overdue','n':2,'folder':''},[{'type':'prio','pri':'high'},task('Late: {title} {days}d')],id='o1'))
        chk(t+' overdue trigger + prio action', any(x['id']=='od1' and x['priority']=='high' for x in pg.evaluate("hubTasksOpenList(true)")) and 'Late: Old overdue task 5d' in titles(), [(x['id'],x['priority'],x['due']) for x in pg.evaluate("hubTasksOpenList(true)") if x['id']=='od1'])
        run(mk({'type':'pile','n':1},[task('Pile {count}')],id='p1')); chk(t+' pile trigger', any(x.startswith('Pile ') for x in titles()))
        run(mk({'type':'low','at':'00:00','n':99},[task('Low {count}')],id='l1')); chk(t+' low-entries trigger', 'Low 4' in titles(), [x for x in titles() if x.startswith('Low')])
        run(mk({'type':'gap','n':1},[task('Gap')],id='g1')); chk(t+' quiet-shift trigger doesn\'t crash', True)
        run(mk({'type':'time','at':'00:00','days':['0','1','2','3','4','5','6']},[{'type':'clear_done','n':30}],id='c1'))
        ids=[x['id'] for x in pg.evaluate("hubTasksOpenList(true)")]
        chk(t+' clear_done removes only old done', 'dn1' not in ids and 'dn2' in ids, ids[:8])
        run(mk({'type':'time','at':'00:00','days':['0','1','2','3','4','5','6']},[{'type':'snapshot'}],id='c2'))
        chk(t+' snapshot taken', pg.evaluate("hubSafety.list().some(s=>(s.label||'').startsWith('Automation'))"))
        run(mk({'type':'intent','intent':'will WhatsApp'},[{'type':'msgtask','chan':'WhatsApp','tpl':'','due':'tomorrow'}],id='m1'))
        mt=[x for x in pg.evaluate("hubTasksOpenList(true)") if x['id'].startswith('fl-')]
        chk(t+' message task into WhatsApp folder', len(mt)==1 and mt[0]['folder']=='cf_msg_wa' and mt[0]['title']=='WhatsApp – Beta Co', mt)
        run(mk({'type':'intent','intent':'will WhatsApp'},[{'type':'webhook','url':'https://hook.test/x'}],id='w1')); pg.wait_for_timeout(500)
        chk(t+' webhook sent', len(hooks)==1 and 'Beta Co' in hooks[0], hooks)
        run(mk({'type':'intent','intent':'will WhatsApp'},[{'type':'webhook','url':'http://insecure'}],id='w2'))
        chk(t+' insecure web address refused', len(hooks)==1)
        # wait + cancel
        pg.evaluate("f=>hubFlows.add(f)",mk({'type':'intent','intent':'will WhatsApp'},[{'type':'notify','text':'Still to WhatsApp {name}','wait':'15','cancel':True}],id='q1'))
        pg.evaluate("hubFlows.run(hubFlows.flows().find(x=>x.id==='q1'),null,{silent:true})")
        chk(t+' wait queues the step', pg.evaluate("hubFlows.queue().filter(q=>q.fid==='q1').length")==1)
        pg.evaluate("(()=>{const s=hubFlows.state();s.queue.forEach(q=>q.runAt=Date.now()-1);localStorage.setItem('hub_flows_v1',JSON.stringify(s));hubFlows.load();hubFlows.runQueue()})()"); pg.wait_for_timeout(300)
        lg=pg.evaluate("JSON.parse(localStorage.getItem('hub_runlog_v1')||'[]').filter(e=>e.name==='t'||e.rule==='q1').map(e=>e.trigger)")
        chk(t+' waiting step ran', 'Waiting step ran' in lg, lg)
        pg.evaluate("f=>hubFlows.add(f)",mk({'type':'intent','intent':'will WhatsApp'},[{'type':'notify','text':'x','wait':'15','cancel':True}],id='q2'))
        pg.evaluate("hubFlows.run(hubFlows.flows().find(x=>x.id==='q2'),null,{silent:true})")
        pg.evaluate("hubMsgAuto.toggle(hubMsgAuto.items('"+t0+"').find(i=>i.name==='Beta Co').id,true)")
        pg.evaluate("(()=>{const s=hubFlows.state();s.queue.forEach(q=>q.runAt=Date.now()-1);localStorage.setItem('hub_flows_v1',JSON.stringify(s));hubFlows.load();hubFlows.runQueue()})()"); pg.wait_for_timeout(300)
        lg=pg.evaluate("JSON.parse(localStorage.getItem('hub_runlog_v1')||'[]').filter(e=>e.rule==='q2').map(e=>e.trigger)")
        chk(t+' ticked message cancels the waiting step', any('Skipped' in x for x in lg), lg)
        run(mk({'type':'intent','intent':'any of these'},[{'type':'done_tasks','folder':''}],id='d1'))
        chk(t+' complete-this-contact action', all(x['done'] for x in pg.evaluate("hubTasksOpenList(true)") if x['id'].startswith('cx-')))
        # safety cap: 120 matches, run capped at 100
        pg.evaluate("d=>localStorage.setItem('dayEndReport_v6',JSON.stringify(d))",{'v':6,'days':{t0:day({'12:00':{'tasks':many}})}}); pg.wait_for_timeout(200)
        r=run(mk({'type':'rec','source':'dayend'},[task('Many {name}')],id='cap1',cond={'any':['price']}))
        chk(t+' per-run cap 100', r['n']==100, r['n'])
        r2=pg.evaluate("hubFlows.run(hubFlows.flows().find(x=>x.id==='cap1'),null,{silent:true}).n"); chk(t+' next run does the remaining 20', r2==20, r2)
        # import/export
        pg.evaluate("hubAuto.open('studio')"); pg.wait_for_timeout(300); pg.evaluate("(document.querySelector('[data-fl=home]')||{click(){}}).click()"); pg.wait_for_timeout(200); pg.evaluate("document.querySelector('[data-fl=io]').click()"); pg.wait_for_timeout(200)
        n0=pg.evaluate("hubFlows.flows().length"); pg.evaluate("(()=>{const ta=document.getElementById('flIo');ta.value=JSON.stringify([{name:'Imp',section:'day',trigger:{type:'pile',n:5},actions:[{type:'notify',text:'x'}]}]);document.querySelector('[data-fl=import]').click()})()"); pg.wait_for_timeout(300)
        chk(t+' import adds an automation', pg.evaluate("hubFlows.flows().length")==n0+1)
        # old tabs still work
        pg.evaluate("document.querySelector('.au-tabs button[data-t=smart]').click()"); pg.wait_for_timeout(300)
        chk(t+' Smart rules tab still works', pg.evaluate("!!document.querySelector('.a2-tpl')"))
        pg.evaluate("document.querySelector('.au-tabs button[data-t=rules]').click()"); pg.wait_for_timeout(300)
        chk(t+' Rules tab still works', pg.evaluate("!!document.querySelector('.au-q')"))
        # pause all
        pg.evaluate("document.querySelector('.au-tabs button[data-t=studio]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('[data-fl=pause]').click()"); pg.wait_for_timeout(200)
        chk(t+' pause all', pg.evaluate("hubFlows.state().paused")==True)
        chk(t+' no overflow end', pg.evaluate("(()=>{const w=document.querySelector('.fl-wrap');return !w||w.scrollWidth<=w.clientWidth+2})()"))
    print('errs',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
