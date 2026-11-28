import datetime, sys, colorsys, re
from playwright.sync_api import sync_playwright
SECT=['day','dashboard','analytics','dealboard','tickets','crm','tasks','lost','deals']
PALS=['grey','blue','purple','green','yellow','pink']
if len(sys.argv)>1: PALS=sys.argv[1:]
JS="""(hueMode)=>{
 const out={};
 function scan(doc,tag){
  const w=doc.defaultView, els=doc.querySelectorAll('body *'); let n=0;
  for(const e of els){ if(n>6000)break; n++;
   const cs=w.getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden')continue;
   for(const p of ['color','backgroundColor','borderTopColor','borderBottomColor','boxShadow','backgroundImage']){
    const v=cs[p]; if(!v||v==='none')continue;
    const m=v.match(/rgba?\\(\\s*(\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?/g); if(!m)continue;
    for(const c of m){const q=c.match(/(\\d+)/g).map(Number);const a=c.split(',')[3]; if(a!==undefined&&parseFloat(a)<0.12)continue; const [r,g,b]=q;
     const mx=Math.max(r,g,b),mn=Math.min(r,g,b); if(mx-mn<60)continue; // low saturation ignore
     const h=(mx===r? ((g-b)/(mx-mn)+(g<b?6:0)) : mx===g? (b-r)/(mx-mn)+2 : (r-g)/(mx-mn)+4)*60;
     if((h<14||h>348) && r>120 && g<110 && b<120){ const k=tag+' '+e.tagName+'.'+(e.className&&e.className.baseVal===undefined?String(e.className).slice(0,30):'')+' '+p+' '+c; out[k]=(out[k]||0)+1; }
    }}
  }}
 scan(document,'hub');
 for(const id of ['fDay','fDeals']){const f=document.getElementById(id); try{scan(f.contentDocument,id)}catch(e){out['ERR '+id]=1}}
 return out;}"""
with sync_playwright() as p:
    b=p.chromium.launch(); bad=0
    pg=b.new_page(viewport={'width':1280,'height':800}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,15,0,0))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2000)
    assert pg.evaluate("!!document.getElementById('hbPal')"),'no hub button'
    for fid in ('fDay','fDeals'):
        assert pg.evaluate("!!document.getElementById('%s').contentDocument.getElementById('hbPalF')"%fid),'no frame button '+fid
    for pal in PALS:
        pg.evaluate("hubPalette.apply('%s')"%pal); pg.wait_for_timeout(900)
        for s in SECT:
            pg.evaluate("hubShow('%s')"%s); pg.clock.run_for(1200); pg.wait_for_timeout(350)
            r=pg.evaluate(JS,None)
            if r:
                bad+=1; print(pal,s,len(r),list(r.items())[:6])
            if s in('day','dealboard','deals','crm'): pg.screenshot(path='/tmp/sc/pal/%s_%s.png'%(pal,s))
    pg.evaluate("hubPalette.apply('red')"); pg.wait_for_timeout(500)
    print('pageerrors',errs,'bad',bad)
