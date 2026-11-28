import datetime, json, sys
from playwright.sync_api import sync_playwright
HD="""(root,tag)=>{const out=[];const doc=root;const w=doc.defaultView;
 const sel='h1,h2,h3,h4,.tp-h b,.hr-top b,.hr-sec,.hr-mo,[class*=title],[class*=ttl],[class*=heading],[class$=-h],.sec-title,.card-title,.rc-t,.cm-t,.pg-h';
 doc.querySelectorAll(sel).forEach(e=>{const cs=w.getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;const r=e.getBoundingClientRect();if(r.width<4||r.height<4)return;
  if(e.closest('#bar')||e.closest('#cloudPill'))return;const t=(e.textContent||'').trim().replace(/\\s+/g,' ');if(!t||t.length>60)return;
  out.push({tag,el:e.tagName+'.'+String(e.className).slice(0,26)+(e.id?'#'+e.id:''),text:t.slice(0,24),fs:cs.fontSize,fw:cs.fontWeight,ff:cs.fontFamily.split(',')[0].replace(/"/g,'').slice(0,14),col:cs.color,tt:cs.textTransform,ls:cs.letterSpacing,top:Math.round(r.top)})});
 return out}"""
STAGES=[('Day End',"hubShow('day')"),('Tasks',"hubShow('tasks')"),('Lost',"hubShow('lost')"),('Tickets',"hubShow('tickets')"),('Deal board',"hubShow('dealboard')"),('Deals',"hubShow('deals')"),('Contacts',"hubShow('crm')"),('Dashboard',"hubShow('dashboard')"),('Analytics',"hubShow('analytics')"),
 ('Record',"hubShow('crm');hubCRM.open(hubCRM.all()[0].id)"),('Today',"hubShow('crm');hubWorkflow.today()"),('HR dash',"hubHR.open('dash')"),('HR att',"hubHR.open('att')"),('HR leave',"hubHR.open('leave')"),('HR goals',"hubHR.open('goals')"),('HR pay',"hubHR.open('pay')"),('Search',"hubSearch.open()"),('Call log',"hubReports.callLog(30)"),('Renewals',"hubReports.board()"),('Speed',"hubReports.speed()")]
pal=sys.argv[1] if len(sys.argv)>1 else 'red'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800}); pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0))
    allr=[]
    for nm,js in STAGES:
        pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500); pg.evaluate("hubPalette.apply('%s')"%pal)
        pg.evaluate("if(!hubCRM.all().length)hubCRM.create({name:'Hdr Test',number:'7771234'})")
        try: pg.evaluate(js)
        except Exception as e: print('ERR',nm,str(e)[:60]); continue
        pg.clock.run_for(900); pg.wait_for_timeout(300)
        rows=pg.evaluate(HD,None) if False else pg.evaluate("(()=>{const f="+HD+";return f(document,'hub')})()")
        for fr in ('fDay','fDeals'):
            try: rows+=pg.evaluate("(n)=>{const f="+HD+";const d=document.getElementById(n).contentDocument;return d?f(d,n):[]}",fr) if nm in('Day End','Deals','Deal board') else []
            except Exception: pass
        for r in rows: r['stage']=nm
        allr+=rows
    json.dump(allr,open('/tmp/sc/hdr_%s.json'%pal,'w'))
    print(len(allr),'heading-like elements')
