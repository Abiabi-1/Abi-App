import json, datetime
from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
T=datetime.date.today(); t0=T.isoformat(); t1=(T-datetime.timedelta(days=1)).isoformat(); t2=(T-datetime.timedelta(days=2)).isoformat()
def day(h): return {'shiftStart':'09:00','shiftEnd':'21:00','hours':h}
data={'v':6,'days':{
 t0:day({'11:00':{'tasks':[
   {'number':'7771111','deal':'Alpha Co','notes':'will whatsapp him the price','stage':'Interested','at':1},
   {'number':'7772222','deal':'Beta Co','notes':'sending email tomorrow','stage':'Interested','at':2},
   {'number':'7773333','deal':'Gamma Co','notes':'no whatsapp','stage':'Lead','at':3},
   {'number':'7774444','deal':'Delta Co','notes':'no email','stage':'Lead','at':4},
   {'number':'7775555','deal':'Plain Co','notes':'asked about price','stage':'Lead','at':5}],
   'whatsapp':['7776666: hello is this open']}}),
 t1:day({'15:00':{'tasks':[{'number':'7771111','deal':'Alpha Co','notes':'to email the quote','stage':'Interested','at':6}]}}),
 t2:day({'10:00':{'tasks':[{'number':'7779999','deal':'Old Co','notes':'will whatsapp him','stage':'Lead','at':7}]}})}}
legacy={'v':1,'folders':[{'id':'cf_old','name':'WhatsApp Today','color':'#3aa66b','icon':'💬'}],'rules':[],'settings':{},'seen':{},'history':{}}
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for mobile in (False,True):
        t='phone' if mobile else 'PC'
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.goto('http://localhost:8765/index.html')
        pg.evaluate("([d,l,c])=>{localStorage.setItem('dayEndReport_v6',JSON.stringify(d));localStorage.setItem('rules_v1',JSON.stringify(l));localStorage.setItem('hub_msgauto_v1',JSON.stringify(c))}",[data,legacy,{'start':t0,'min':t1}])
        pg.reload(); pg.wait_for_timeout(4500)
        tasks=pg.evaluate("hubTasksOpenList(true)"); folders=pg.evaluate("hubRules.folders()")
        names=sorted(f['name'] for f in folders)
        chk(t+' four folders, legacy renamed, no duplicates', names==['Email','Email – unable','WhatsApp','WhatsApp – unable'], names)
        chk(t+' legacy folder kept its id', any(f['id']=='cf_old' and f['name']=='WhatsApp' for f in folders))
        fn={f['id']:f['name'] for f in folders}
        by={}
        for x in tasks:
            if x.get('msg'): by.setdefault(fn.get(x['folder']),[]).append(x['title'])
        chk(t+' WhatsApp task for Alpha', by.get('WhatsApp')==['WhatsApp – Alpha Co'], by)
        chk(t+' Email task for Beta', by.get('Email')==['Email – Beta Co'], by)
        chk(t+' unable tasks', by.get('WhatsApp – unable')==['No WhatsApp – Gamma Co'] and by.get('Email – unable')==['No email – Delta Co'], by)
        chk(t+' nothing for the day before the start (t1) or older', not any(x['id'].endswith(t1) or x['id'].endswith(t2) for x in tasks))
        chk(t+' due = entry day', all(x['due']==t0 for x in tasks if x.get('msg')))
        # idempotent
        pg.evaluate("hubMsgAuto.ensure();hubMsgAuto.ensure()"); pg.wait_for_timeout(300)
        chk(t+' no duplicates after re-run', len([x for x in pg.evaluate("hubTasksOpenList(true)") if x.get('msg')])==4)
        # day end ticks
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(900); fr=pg.frame(name='fDay')
        fr.evaluate("document.querySelector('.hour-block[data-hk=\"11:00\"]').classList.add('open')"); pg.wait_for_timeout(900)
        info=fr.evaluate("[...document.querySelectorAll('.entry')].map(e=>[e.querySelector('.entry-text').textContent.slice(0,12),[...e.querySelectorAll('.entry-tk')].map(b=>b.dataset.tk+b.textContent)])")
        chk(t+' tick buttons on the right entries', info[0][1]==['wa✗'] and info[1][1]==['em✗'] and info[2][1]==['wa✗'] and info[3][1]==['em✗'] and info[4][1]==[], info)
        if not mobile:
            op0=fr.evaluate("(()=>{const b=document.querySelector('.entry-tk');return getComputedStyle(b).opacity})()")
            chk('PC hidden until hover', op0=='0', op0)
            fr.hover('.entry:nth-of-type(1)'); pg.wait_for_timeout(300)
            chk('PC visible on hover', fr.evaluate("getComputedStyle(document.querySelector('.entry-tk')).opacity")=='1')
        else:
            chk('phone faintly visible', float(fr.evaluate("getComputedStyle(document.querySelector('.entry-tk')).opacity"))>=0.4)
        fr.evaluate("document.querySelector('.entry-tk[data-tk=wa]').click()"); pg.wait_for_timeout(500)
        st=pg.evaluate("hubTasksOpenList(true).filter(x=>x.id.startsWith('cx-wa-'+'7771111'.slice(-9)+'-"+t0+"'))[0].done")
        chk(t+' tick completes the task', st is True, st)
        chk(t+' chip shows tick', fr.evaluate("document.querySelector('.entry-tk[data-tk=wa]').textContent")=='✓')
        fr.evaluate("document.querySelector('.entry-tk[data-tk=wa]').click()"); pg.wait_for_timeout(500)
        st=pg.evaluate("hubTasksOpenList(true).filter(x=>x.id.startsWith('cx-wa-7771111-"+t0+"'))[0].done")
        chk(t+' untick reopens', st is False, st)
        # existing buttons still there
        chk(t+' old WhatsApp/Email buttons still there', fr.evaluate("document.querySelectorAll('.entry-mk').length")>=10)
        # tasks page
        pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(700)
        chk(t+' Messages by day button', pg.evaluate("!!document.querySelector('#maBar [data-ma=open]')"))
        pg.evaluate("document.querySelector('#maBar [data-ma=open]').click()"); pg.wait_for_timeout(500)
        chk(t+' day bar shows today', pg.evaluate("document.querySelector('#maBar .ma-d').textContent").startswith('Today'))
        chk(t+' next disabled today', pg.evaluate("document.querySelector('#maBar [data-ma=next]').disabled"))
        cards=pg.evaluate("[...document.querySelectorAll('#tkList .ma-card')].map(c=>c.querySelector('.tk-title').textContent)")
        chk(t+' lists 4 message items + inquiry', len(cards)==5, cards)
        pg.evaluate("document.querySelector('#maBar [data-ma=f][data-f=unable]').click()"); pg.wait_for_timeout(300)
        chk(t+' Unable chip', pg.evaluate("document.querySelectorAll('#tkList .ma-card').length")==2)
        pg.evaluate("document.querySelector('#maBar [data-ma=f][data-f=all]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('#tkList .ma-card .tk-chk[data-ma=tick]').click()"); pg.wait_for_timeout(400)
        chk(t+' tick from Tasks completes', pg.evaluate("hubTasksOpenList(true).filter(x=>x.msg&&x.done).length")==1)
        pg.evaluate("document.querySelector('#maBar [data-ma=prev]').click()"); pg.wait_for_timeout(400)
        cards=pg.evaluate("[...document.querySelectorAll('#tkList .ma-card')].map(c=>c.querySelector('.tk-title').textContent)")
        chk(t+' previous day (22nd) shows its message', len(cards)==1 and 'Alpha' in cards[0], cards)
        chk(t+' no task made for the 22nd', not any(x['id'].endswith(t1) for x in pg.evaluate("hubTasksOpenList(true)")))
        chk(t+' prev disabled at the first day', pg.evaluate("document.querySelector('#maBar [data-ma=prev]').disabled"))
        pg.evaluate("document.querySelector('#tkList .ma-card .tk-chk[data-ma=tick]').click()"); pg.wait_for_timeout(300)
        chk(t+' 22nd can be ticked (no task)', pg.evaluate("hubMsgAuto.items('"+t1+"')[0].done"))
        chk(t+' no horizontal overflow', pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        # go to entry from the 22nd card
        pg.evaluate("document.querySelector('#tkList .ma-card [data-ma=goto]').click()"); pg.wait_for_timeout(2200)
        fr=pg.frame(name='fDay')
        chk(t+' go to entry opened the 22nd and highlighted', fr.evaluate("document.getElementById('dayPick').value")==t1 and fr.evaluate("!!document.querySelector('.go-hl')"))
        # user deletes a task: it does not come back
        pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(300)
        pg.evaluate("(()=>{const t=hubTasksOpenList(true).find(x=>x.msg&&x.title.includes('Beta'));hubTasksAdd({id:t.id},true)})()"); pg.wait_for_timeout(200)
        pg.evaluate("hubMsgAuto.ensure()"); pg.wait_for_timeout(300)
        chk(t+' deleted task stays deleted', not any('Beta' in x['title'] and x.get('msg') for x in pg.evaluate("hubTasksOpenList(true)")))
        pg.evaluate("document.querySelector('#maBar [data-ma=close]')&&document.querySelector('#maBar [data-ma=close]').click()"); pg.wait_for_timeout(300)
        chk(t+' back to all tasks', pg.evaluate("!!document.querySelector('#maBar [data-ma=open]')"))
        # folder view still works
        pg.evaluate("hubTasksFilter('f','all');hubTasksFilter('folder',hubMsgAuto.folderId('wa'))"); pg.wait_for_timeout(300)
        chk(t+' folder view shows WhatsApp tasks', pg.evaluate("document.querySelectorAll('#tkList .tk-card').length")>=1)
    print('errs',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
