import io, datetime, sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
res=[]
def rec(stage,**k): res.append((stage,k)); print(stage,k)
def diff(a,b):
    A=Image.open(io.BytesIO(a)).convert('RGB'); B=Image.open(io.BytesIO(b)).convert('RGB'); d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>25 else 0)
    return sum(1 for v in d.getdata() if v)
def run(pg,tag):
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500)
    pg.evaluate("hubCRM.create({name:'Star Test',number:'7771234'})")
    def settle(): pg.clock.run_for(8000); pg.wait_for_timeout(250)
    def fresh():
        pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500)
        pg.evaluate("if(!hubCRM.all().length)hubCRM.create({name:'Star Test',number:'7771234'})")
    def probe(stage, frame_day=False):
        settle()
        if frame_day:
            f=pg.frame(name='fDay')
            info=f.evaluate("""(()=>{const s=document.querySelector('.ns-sky');const on=s?s.querySelectorAll('i').length:0;const cv=document.getElementById('moonCv');const r=cv?cv.getBoundingClientRect():null;const cs=s?getComputedStyle(s):null;return {sky:!!s,stars:on,skyShown:cs?cs.display!=='none'&&cs.opacity!=='0':false,moon:!!cv&&r.width>20&&getComputedStyle(cv).display!=='none'}})()""")
            card=f.locator('.shift-card'); 
            try:
                a=card.screenshot(); f.evaluate("document.querySelector('.ns-sky').style.display='none'"); b=card.screenshot(); f.evaluate("document.querySelector('.ns-sky').style.display=''")
                info['pix']=diff(a,b)
            except Exception as e: info['pix']='err'
            rec(tag+' '+stage,**info); return info
        info=pg.evaluate("""(()=>{const m=document.getElementById('hbMoon'),n=document.getElementById('hbNight');const cs=m?getComputedStyle(m):null;const r=m.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
          return {moonShown:m.classList.contains('show')&&cs.display!=='none',moonTop:!!(e&&e.closest('#hbMoon')),night:n.classList.contains('on'),starsOn:n.querySelectorAll('i.on').length,zMoon:cs.zIndex,zNight:getComputedStyle(n).zIndex,view:window.current}})()""")
        a=pg.screenshot(); pg.evaluate("document.getElementById('hbNight').style.display='none'"); b=pg.screenshot(); pg.evaluate("document.getElementById('hbNight').style.display=''")
        info['pix']=diff(a,b); rec(tag+' '+stage,**info); return info
    probe('Day End (fDay card)',True)
    for v in ['tasks','lost','tickets','dealboard','deals','crm','dashboard','analytics']:
        fresh(); pg.evaluate("hubShow('%s')"%v); probe('view '+v)
    fresh(); pg.evaluate("hubShow('crm')"); pg.clock.run_for(500)
    try: pg.evaluate("hubCRM.open(hubCRM.all()[0].id)"); probe('record page (contact)')
    except Exception as e: rec('record page',err=str(e)[:60])
    for nm,js in [('Day End + HR page','hubShow("day");hubHR.open("dash")'),('Day End + Today panel','hubShow("day");hubWorkflow.today()'),('HR page','hubHR.open("dash")'),('HR attendance','hubHR.open("att")'),('clock sheet','hubHR.openClock()'),('search','hubSearch.open()'),('Today panel','hubWorkflow.today&&hubWorkflow.today()'),('help','hubWorkflow.help&&hubWorkflow.help()')]:
        fresh(); pg.evaluate("hubShow('crm')")
        try: pg.evaluate(js)
        except Exception as e: rec(nm,err=str(e)[:60]); continue
        probe(nm)
    pg.evaluate("(()=>{try{hubHR.close()}catch(e){}})()")
with sync_playwright() as p:
    b=p.chromium.launch()
    run(b.new_page(viewport={'width':1280,'height':800}),'PC')
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); run(c.new_page(),'PHONE')
print('\n--- PROBLEMS ---')
for s,k in res:
    if 'err' in k: print('ERR',s,k); continue
    if 'moonShown' in k:
        bad=[]
        if not k['moonShown']: bad.append('moon not shown')
        elif not k['moonTop']: bad.append('moon covered')
        if not k['night'] or k['starsOn']<5: bad.append('stars off (%s on)'%k['starsOn'])
        elif k['pix']<30: bad.append('stars not visible (pix %d)'%k['pix'])
        if bad: print(s,bad,k)
    else:
        if not k.get('moon') or not k.get('stars') or (isinstance(k['pix'],int) and k['pix']<80): print(s,k)
