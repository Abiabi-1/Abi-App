import json
from playwright.sync_api import sync_playwright
from datetime import date
k=date.today().isoformat()
seed=json.dumps([{"id":"a1","ts":1,"day":k,"deal":"Cafe A with a very long business name that keeps going and going","plan":"Starter","billing":"Monthly","price":"39","mvr":"600","number":"7771111","notes":"x"*120},{"id":"a2","ts":2,"day":k,"deal":"Shop B","plan":"Professional","billing":"Annual","price":"584"}])
SECT=['day','dashboard','analytics','deals','dealboard','lost','tickets','crm','tasks']
JS="""()=>{const out=[];const W=innerWidth;
 const vis=[...document.querySelectorAll('#frames > *')].filter(e=>e.offsetParent!==null&&e.id!=='noticeBar');
 vis.forEach(v=>{if(v.tagName==='IFRAME'){try{const d=v.contentDocument.documentElement;if(d.scrollWidth>d.clientWidth+2)out.push(v.id+' iframe hscroll '+d.scrollWidth+'>'+d.clientWidth)}catch(e){}return}
  if(v.scrollWidth>v.clientWidth+2)out.push(v.id+' hscroll '+v.scrollWidth+'>'+v.clientWidth);
  v.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&r.right>W+2&&!e.closest('.tc-board,.cm-board,[style*="overflow"],.tk-folders,#tabScroll')&&getComputedStyle(e).position!=='fixed')out.push(v.id+' '+e.tagName+'.'+String(e.className).slice(0,30)+' right='+Math.round(r.right))})});
 if(document.documentElement.scrollWidth>W+2)out.push('PAGE hscroll');return out.slice(0,6)}"""
with sync_playwright() as p:
    b=p.chromium.launch(); bad=0
    for scheme in ('dark','light'):
      for w in (320,390,768,1280):
        ctx=b.new_context(viewport={'width':w,'height':800},color_scheme=scheme)
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:','data:','about:','blob:')) else r.abort())
        ctx.add_init_script("if(!localStorage.getItem('dealsTracker_v1'))localStorage.setItem('dealsTracker_v1',%s)"%json.dumps(seed))
        pg=ctx.new_page(); pg.add_init_script(open('/home/claude/crm-app/tests/seed47.js').read()); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('hub_record_off','1')")
        pg.goto('file:///home/claude/crm-app/dist/index.html'); pg.wait_for_timeout(1500)
        for s in SECT:
            pg.evaluate(f"hubShow('{s}')"); pg.wait_for_timeout(350)
            r=pg.evaluate(JS)
            if r: bad+=1; print(scheme,w,s,r)
        pg.evaluate("hubShow('tasks')"); pg.evaluate("hubAuto.open('rules')"); pg.wait_for_timeout(300)
        r=pg.evaluate("(()=>{const p=document.querySelector('.kt-pop');return p.scrollWidth>p.clientWidth+2?['popup hscroll']:[]})()")
        if r: bad+=1; print(scheme,w,'automations',r)
        # more popups: widget editor, manage associations, nav drawer
        pg.evaluate("document.querySelectorAll('.kt-ov').forEach(o=>o.remove())")
        pg.evaluate("hubShow('dashboard')"); pg.wait_for_timeout(900); pg.evaluate("document.querySelector('[data-w=custom]').click()"); pg.evaluate("document.querySelector('[data-w=add]').click()"); pg.wait_for_timeout(300)
        r=pg.evaluate("(()=>{const p=document.querySelector('.kt-pop');return p.scrollWidth>p.clientWidth+2?['editor hscroll']:[]})()")
        if r: bad+=1; print(scheme,w,'widget editor',r)
        pg.evaluate("document.querySelectorAll('.kt-ov').forEach(o=>o.remove())")
        pg.evaluate("hubLinks.manage('d:'+hubDeals.deals().list[0].key)"); pg.wait_for_timeout(300)
        r=pg.evaluate("(()=>{const p=document.querySelector('.kt-pop');return p.scrollWidth>p.clientWidth+2?['manage hscroll']:[]})()")
        if r: bad+=1; print(scheme,w,'manage',r)
        pg.evaluate("document.querySelectorAll('.kt-ov').forEach(o=>o.remove())")
        if errs: bad+=1; print(scheme,w,'ERR',errs)
        ctx.close()
    print('SWEEP ISSUES:',bad); b.close()
