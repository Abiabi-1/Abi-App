# Design-base audit (DESIGN_BASE.md): scans every screen for off-base styles.
import re, sys
from playwright.sync_api import sync_playwright
JS = r"""(doc)=>{
 const out=[]; const vis=e=>{const r=e.getBoundingClientRect();const c=getComputedStyle(e);return r.width>2&&r.height>2&&c.visibility!='hidden'&&c.display!='none'&&c.opacity!='0'};
 const rgb=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(',').map(x=>parseFloat(x));return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}};
 const name=e=>(e.id?'#'+e.id:'')+(e.className&&e.className.baseVal===undefined?'.'+String(e.className).trim().split(/\s+/).slice(0,2).join('.'):e.tagName.toLowerCase());
 document.querySelectorAll('button,input,select,textarea,[class*=chip],[class*=-c ],.q39-c,.tile,.act-tile,.stat-tile,[class$=-box],[class*=popup],[class*=-ov]>div').forEach(e=>{
   if(!vis(e))return; const c=getComputedStyle(e); const n=name(e);
   const ff=c.fontFamily.split(',')[0].replace(/"/g,'').trim();
   if(!/^(Sora|JetBrains Mono|Inter)$/.test(ff)&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) out.push(['font',n,ff]);
   if(c.borderTopStyle!='none'&&parseFloat(c.borderTopWidth)>0){const b=rgb(c.borderTopColor); if(b&&b.a>=.99&&b.r==b.g&&b.g==b.b&&b.r>25&&b.r<215) out.push(['grayborder',n,c.borderTopColor]);}
   if(document.documentElement.getAttribute('data-theme')!='light'){const b=rgb(c.borderTopColor); if(b&&b.a>.2&&b.b>b.r+60&&b.b>150&&c.borderTopStyle!='none') out.push(['blueinDark',n,c.borderTopColor]);}
 });
 // overflow
 if(document.documentElement.scrollWidth>innerWidth+1) out.push(['overflow','page',document.documentElement.scrollWidth+'>'+innerWidth]);
 // scrollbar color must be glass or auto
 document.querySelectorAll('*').forEach(e=>{const c=getComputedStyle(e);if(/auto|scroll/.test(c.overflowY+c.overflowX)&&vis(e)){const sc=c.scrollbarColor; if(sc&&sc!='auto'&&!/rgba?\((255, 255, 255|20, 30, 60)/.test(sc)) out.push(['scrollbar',name(e),sc]);}});
 return out;}"""
bad=0
def report(tag,res):
    global bad
    seen={}
    for k,n,v in res: seen.setdefault((k,n,v),0); seen[(k,n,v)]+=1
    for (k,n,v),c in sorted(seen.items()):
        bad+=1; print('OFF',tag,k,n,v,'x%d'%c)
with sync_playwright() as p:
    b=p.chromium.launch()
    for mobile in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
        t='phone' if mobile else 'PC'
        for sec in ('day','deals','dealboard','tasks','crm','tickets','lost','dashboard','rules'):
            try: pg.evaluate("hubShow(%r)"%sec)
            except Exception: continue
            pg.wait_for_timeout(1200)
            report(t+' hub:'+sec, pg.evaluate(JS,None))
            for fn in ('fDay','fDeals'):
                f=pg.frame(name=fn)
                if f: report(t+' '+fn+':'+sec, f.evaluate(JS,None))
        # quick add open
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(800)
        pg.frame(name='fDay').evaluate("document.getElementById('qaTab').click()"); pg.wait_for_timeout(700)
        report(t+' QuickAdd', pg.frame(name='fDay').evaluate(JS,None))
        print(t,'pageerrors',errs)
print('OFF count',bad)

POP = r"""()=>{const o=[];['.qe-box','.qn-ed-box','.dp-hint','.q39-pop','.tp-box','.tp-ov > div','.hr-fm','.ty-pop','#tyNear','.ty-bar'].forEach(s=>document.querySelectorAll(s).forEach(e=>{const r=e.getBoundingClientRect();if(r.width<5)return;const c=getComputedStyle(e);o.push([s,c.borderRadius,c.borderTopColor,c.backgroundColor,c.zIndex,c.position,Math.round(r.right)<=innerWidth+1&&r.left>=-1])}));return o}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for mobile in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
        t='phone' if mobile else 'PC'
        pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(1200); f=pg.frame(name='fDeals')
        f.evaluate("document.querySelector('[data-q=edchips]').click()")
        for r in f.evaluate(POP): print(t,'POPUP deals',r); 
        f.evaluate("document.querySelector('.qe-ov [data-a=cancel]').click()")
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(1000); d=pg.frame(name='fDay')
        d.evaluate("document.getElementById('qaTab').click()"); pg.wait_for_timeout(700)
        d.evaluate("var e=document.querySelector('#qaPanel .qn-ed'); e&&e.click()"); pg.wait_for_timeout(300)
        for r in d.evaluate(POP): print(t,'POPUP day',r)
