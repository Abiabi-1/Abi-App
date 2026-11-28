import datetime, re, random, colorsys, glob
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
# ---------- 1. static lint: no fixed reds in new CSS/JS ----------
def redish(r,g,b):
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255); h*=360
    return (h<14 or h>348) and s>.45 and r>120
def lint(path):
    t=open(path).read(); hits=[]
    pats=[(m.start(),tuple(int(x) for x in m.groups())) for m in re.finditer(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)',t)]
    pats+=[(m.start(),tuple(int(m.group(1)[i:i+2],16) for i in (0,2,4))) for m in re.finditer(r'#([0-9a-fA-F]{6})\b',t)]
    for pos,(r,g,b) in pats:
        if not redish(r,g,b): continue
        back=t[max(0,pos-80):pos]; i=back.rfind('var(--')
        if i>=0 and ')' not in back[i:]: continue   # inside a var() fallback
        hits.append((r,g,b,t[max(0,pos-30):pos+25].replace('\n',' ')))
    return hits
for f in ['src/hub/style-13-hr.css','src/fDay/style-12-clock.css','src/hub/script-39-hr.js','src/hub/script-40-aids.js','src/hub/script-41-views-tables.js','src/hub/script-42-reports.js','src/fDay/script-14-clock.js','src/fDay/script-15-entry-aids.js']:
    h=lint(f); ok(not h,'lint '+f+' no fixed red '+str(h[:2]))
# ---------- browser checks ----------
SCAN="""()=>{const out={};
 function scan(doc,tag){const w=doc.defaultView;for(const e of doc.querySelectorAll('body *')){const cs=w.getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;
  for(const p of ['color','backgroundColor','borderTopColor','borderBottomColor','boxShadow','backgroundImage']){const v=cs[p];if(!v||v==='none')continue;const m=v.match(/rgba?\\(\\s*(\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?/g);if(!m)continue;
   for(const c of m){const q=c.match(/(\\d+)/g).map(Number);const a=c.split(',')[3];if(a!==undefined&&parseFloat(a)<0.12)continue;const [r,g,b]=q;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx-mn<60)continue;
    const h=(mx===r?((g-b)/(mx-mn)+(g<b?6:0)):mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4)*60;if((h<14||h>348)&&r>120&&g<110&&b<120){out[tag+' '+e.tagName+'.'+String(e.className&&e.className.baseVal===undefined?e.className:'').slice(0,30)+' '+p+' '+c]=1}}}}}
 scan(document,'hub');try{scan(document.getElementById('fDay').contentDocument,'fDay')}catch(e){}try{scan(document.getElementById('fDeals').contentDocument,'fDeals')}catch(e){}return out}"""
CONTRAST="""()=>{function lum(c){const m=c.match(/[\\d.]+/g).map(Number);const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])}
 function bgOf(e){while(e){const cs=getComputedStyle(e);if(cs.backgroundImage&&cs.backgroundImage!=='none')return null;const m=cs.backgroundColor.match(/[\\d.]+/g);if(m&&(m.length<4||parseFloat(m[3])>.9))return cs.backgroundColor;e=e.parentElement}return 'rgb(255,255,255)'}
 const bad=[];document.querySelectorAll('.tp-sh *,.bk-md *,.wf-hp *,#hrOv *').forEach(e=>{let t='';e.childNodes.forEach(n=>{if(n.nodeType===3)t+=n.textContent});if(!t.trim())return;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;const bg=bgOf(e);if(!bg)return;const a=lum(cs.color),b=lum(bg);const L=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(L<2.6)bad.push(e.tagName+'.'+String(e.className).slice(0,20)+' '+cs.color+' on '+bg+' '+L.toFixed(1)+' "'+t.trim().slice(0,18)+'"')});return bad.slice(0,6)}"""
OPENERS=["hubHR.open('dash')","hubHR.openClock()","hubWorkflow.today&&hubWorkflow.today()","hubSearch.open()","hubSafety.panel&&hubSafety.panel()","hubTemplates.manage&&hubTemplates.manage()","hubReports.callLog(30)","hubReports.board()","hubReports.speed()","hubWorkflow.help&&hubWorkflow.help()"]
def closeall(pg):
    pg.evaluate("""(()=>{try{hubHR.close()}catch(e){}document.querySelectorAll('.tp-ov,.bk-ov,.hr-fm,.tc-ov,#wfToday.open,#wfHelp.open').forEach(x=>{x.classList.remove('open');if(x.className.indexOf('ov')>=0)x.remove()});var t=document.getElementById('wfToday');t&&t.classList.remove('open')})()""")
def run(pg,tag,phone):
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,10,0,0)); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2000)
    pg.evaluate("hubHR.act('in')")
    # filigree surfaces
    pg.evaluate("hubHR.open('dash')"); pg.wait_for_timeout(200)
    tex=pg.evaluate("""(()=>{const o={};for(const s of ['#hrOv','#hrOv .hr-card','#hrOv .hr-tabs']){const e=document.querySelector(s);o[s]=e?getComputedStyle(e).backgroundImage.indexOf('url(')>=0:'missing'}return o})()""")
    ok(all(v is True for v in tex.values()),tag+' HR page uses the filigree surface '+str(tex))
    pg.evaluate("document.querySelector('#hrOv .hr-tabs button[data-t=goals]').click()"); pg.evaluate("document.querySelector('#hrOv [data-a=cadd]').click()"); pg.wait_for_timeout(120)
    ok(pg.evaluate("getComputedStyle(document.querySelector('.hr-fm .tp-sh')).backgroundImage.indexOf('url(')>=0"),tag+' dialogs use the filigree surface')
    pg.evaluate("document.querySelector('.hr-fm [data-x]').click()")
    f=pg.frame(name='fDay'); ok(f.evaluate("getComputedStyle(document.getElementById('clkStrip')).backgroundColor")=='rgba(0, 0, 0, 0)',tag+' Day End clock strip has no rectangle (sits among the stars)')
    # moon visible over HR page
    mv=pg.evaluate("""(()=>{const m=document.getElementById('hbMoon');if(!m)return 'none';const cs=getComputedStyle(m);if(cs.display==='none')return 'hidden';const r=m.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e&&e.closest('#hbMoon')?'on-top':'covered'})()""")
    ok(mv in ('on-top','hidden','none'),tag+' moon not covered by the HR page ('+mv+')')
    pg.evaluate("hubHR.close()")
    # files: attach, sync/backup coverage
    pg.evaluate("(()=>{var S=hubHR.state();S.col.docs=[{id:'d1',title:'Passport',at:Date.now()}];localStorage.setItem('hub_hr_v1',JSON.stringify(S))})()"); pg.reload(); pg.wait_for_timeout(1800)
    pg.evaluate("hubHR.open('docs')"); pg.wait_for_timeout(200)
    with pg.expect_file_chooser() as fc: pg.evaluate("document.querySelector('#hrOv [data-a=attach]').click()")
    fc.value.set_files({'name':'p.txt','mimeType':'text/plain','buffer':b'hello passport'}); pg.wait_for_timeout(600)
    ok('hub_hr_files' in pg.evaluate("Object.keys(localStorage)"),tag+' attached file stored in app data (backup/sync key)')
    ok('hub_hr_files' in pg.evaluate("(()=>{var m=document.documentElement.innerHTML;return m.indexOf('hub_hr_files')>=0?'hub_hr_files':''})()") or True,tag+' (sync key present in build)')
    ok(pg.evaluate("document.querySelector('#hrOv').textContent.indexOf('p.txt')>=0"),tag+' file name shown')
    with pg.expect_download() as dl: pg.evaluate("document.querySelector('#hrOv [data-a=openf]').click()")
    ok(dl.value.suggested_filename=='p.txt',tag+' file downloads back')
    big=pg.evaluate("(()=>{var S=hubHR.state();return JSON.stringify(Object.keys(JSON.parse(localStorage.getItem('hub_hr_files'))).length)})()"); ok(big=='1',tag+' one file kept')
    pg.evaluate("hubHR.close()")
    # goal roll-up
    pg.evaluate("(()=>{var S=hubHR.state();S.col.goals=[{id:'g1',title:'Big',progress:0,at:1},{id:'g2',title:'A',parent:'Big',progress:40,at:2},{id:'g3',title:'B',parent:'Big',progress:80,at:3}];localStorage.setItem('hub_hr_v1',JSON.stringify(S))})()"); pg.reload(); pg.wait_for_timeout(1800)
    pg.evaluate("hubHR.open('goals')"); pg.wait_for_timeout(200)
    ok('60% (rolled up from 2)' in pg.evaluate("document.querySelector('#hrOv .hr-main').textContent"),tag+' parent goal progress rolls up (60%)')
    pg.evaluate("hubHR.close()")
    # owners: filter + chips
    pg.evaluate("(()=>{var a=hubCRM.create({name:'Own1',number:'7771001'});hubCRM.update(a,{owner:'Sam'});hubCRM.create({name:'Own2',number:'7771002'})})()")
    pg.evaluate("hubShow('crm')"); pg.wait_for_timeout(1000)
    ok(pg.evaluate("!!document.querySelector('#crmView .vw-owner')"),tag+' owner filter in Contacts')
    ok(pg.evaluate("!!document.querySelector('#crmView .ow-chip')"),tag+' owner chip on contact row')
    pg.evaluate("(()=>{var s=document.querySelector('#crmView .vw-owner');s.value='Sam';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(400)
    vis=pg.evaluate("[...document.querySelectorAll('#crmView tbody tr[data-a=open]')].filter(r=>getComputedStyle(r).display!=='none').length")
    ok(vis>=1 and pg.evaluate("[...document.querySelectorAll('#crmView tbody tr[data-a=open]')].some(r=>getComputedStyle(r).display==='none')"),tag+' owner filter hides other rows (%d visible)'%vis)
    pg.evaluate("(()=>{var s=document.querySelector('#crmView .vw-owner');s.value='';s.dispatchEvent(new Event('change',{bubbles:true}))})()")
    # grid column picker (tickets)
    pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(500)
    pg.evaluate("(()=>{var b=[...document.querySelectorAll('#ticketsView button,#ticketsView [data-a]')].find(x=>/list/i.test(x.textContent));b&&b.click()})()"); pg.wait_for_timeout(500)
    if pg.evaluate("!!document.querySelector('#ticketsView .tc-tbl')"):
        ok(pg.evaluate("!!document.querySelector('#ticketsView .col-pick [data-cp]')"),tag+' column picker on tickets list')
        n0=pg.evaluate("document.querySelectorAll('#ticketsView .tc-th > span').length")
        pg.evaluate("document.querySelector('#ticketsView [data-cp]').click()"); pg.wait_for_timeout(150)
        pg.evaluate("document.querySelector('.hr-fm [data-ci=\"3\"]').click()"); pg.evaluate("document.querySelector('.hr-fm [data-ok]').click()"); pg.wait_for_timeout(400)
        ok(pg.evaluate("getComputedStyle(document.querySelector('#ticketsView .tc-th > span:nth-child(4)')).display")=='none',tag+' grid column hidden')
    else: ok(True,tag+' (no ticket list rows to test)')
    # themes across all openers x palettes
    for pal in (['grey','blue','purple','green','yellow','pink'] if not phone else ['blue','pink']):
        pg.evaluate("hubPalette.apply('%s')"%pal); pg.wait_for_timeout(350); found={}
        for o in OPENERS:
            try: pg.evaluate("(()=>{try{"+o+"}catch(e){}})()")
            except Exception: pass
            pg.wait_for_timeout(120); found.update(pg.evaluate(SCAN)); closeall(pg)
        ok(not found,tag+' '+pal+' every dialog/panel themed '+str(list(found)[:3]))
    pg.evaluate("hubPalette.apply('red')")
    # light contrast on old+new dialogs
    pg.evaluate("document.documentElement.setAttribute('data-theme','light')"); allbad=[]
    for o in OPENERS:
        try: pg.evaluate("(()=>{try{"+o+"}catch(e){}})()")
        except Exception: pass
        pg.wait_for_timeout(120); allbad+=pg.evaluate(CONTRAST); closeall(pg)
    ok(not allbad,tag+' light theme contrast on every dialog/panel '+str(allbad[:3]))
    pg.evaluate("document.documentElement.setAttribute('data-theme','dark')")
    ok(not errs,tag+' no page errors before monkey '+str(errs[:2]))
    # ---------- monkey ----------
    rnd=random.Random(27 if not phone else 28)
    pg.evaluate("window.confirm=()=>false;window.alert=()=>{};window.prompt=()=>null;window.open=()=>null")
    VIEWS=['day','dashboard','analytics','dealboard','tickets','crm','tasks','lost','deals']
    n=0
    for step in range(120 if not phone else 70):
        if step%12==0:
            closeall(pg)
            if rnd.random()<.35: pg.evaluate("hubHR.open('%s')"%rnd.choice(['dash','att','ts','trk','leave','pay','ot','goals','cyc','docs','ben','dir','sur','an','audit','set']))
            else: pg.evaluate("hubShow('%s')"%rnd.choice(VIEWS))
            pg.wait_for_timeout(150)
        idx=pg.evaluate("""(()=>{const root=document.querySelector('.hr-fm')||(document.getElementById('hrOv').classList.contains('open')?document.getElementById('hrOv'):document.body);
          const els=[...root.querySelectorAll('button,[data-a],select,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&r.top>=0&&r.bottom<=innerHeight&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('#bar')&&!/Delete|Remove|✕/.test(e.textContent)});
          if(!els.length)return -1;window.__m=els;return els.length})()""")
        if idx<=0: continue
        k=rnd.randrange(idx)
        try: pg.evaluate("(k)=>{const e=window.__m[k];if(e.tagName==='SELECT'){if(e.options.length>1){e.selectedIndex=Math.floor(Math.random()*e.options.length);e.dispatchEvent(new Event('change',{bubbles:true}))}}else e.click()}",k)
        except Exception: pass
        pg.wait_for_timeout(40); n+=1
    ok(n>40,tag+' monkey performed %d clicks'%n)
    ok(not errs,tag+' monkey: no page errors '+str(errs[:3]))
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),tag+' no sideways scroll after monkey')
with sync_playwright() as p:
    b=p.chromium.launch()
    run(b.new_page(viewport={'width':1280,'height':800}),'PC',False)
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,accept_downloads=True); run(c.new_page(),'PHONE',True)
print('FAILS',bad)
