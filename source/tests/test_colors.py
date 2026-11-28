import json
from playwright.sync_api import sync_playwright
from datetime import date
k=date.today().isoformat()
seed=json.dumps([{"id":"a1","ts":1,"day":"2020-01-01","deal":"Cafe A","plan":"Starter","billing":"Monthly","price":"39","number":"7771111"}])
BAD=['rgb(58, 166, 107)','rgb(229, 72, 77)','rgb(75, 123, 236)','rgb(217, 162, 27)','rgb(138, 99, 210)','rgb(47, 181, 168)','rgb(240, 140, 58)','rgb(214, 87, 155)']
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in ('dark','light'):
        ctx=b.new_context(viewport={'width':1280,'height':800},color_scheme=scheme)
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:','data:','about:','blob:')) else r.abort())
        ctx.add_init_script("if(!localStorage.getItem('dealsTracker_v1'))localStorage.setItem('dealsTracker_v1',%s);localStorage.setItem('hub_theme','%s')"%(json.dumps(seed),scheme))
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/crm-app/dist/index.html'); pg.wait_for_timeout(1500)
        def bad(sel,props=('borderTopColor','borderLeftColor','color','backgroundColor')):
            return pg.evaluate("""([sel,props,BAD])=>{const o=[];document.querySelectorAll(sel).forEach(e=>{const c=getComputedStyle(e);props.forEach(p=>{if(BAD.includes(c[p]))o.push(sel+' '+p+' '+c[p])})});return o}""",[sel,list(props),BAD])
        out=[]
        pg.evaluate("hubRules.addFolder('Pay');hubRules.saveRule(Object.assign(hubRules.blank(),{name:'R',folder:hubRules.folders()[0].id}))")
        pg.evaluate("hubShow('dashboard')"); pg.wait_for_timeout(300)
        pg.evaluate("(()=>{const S=hubDashBuilder.get();S.widgets=[{id:'w1',title:'W',source:'deals',f:{},measure:'count',shape:'number',group:'none',color:'#e5484d'}]})()"); pg.evaluate("hubDash.render()"); pg.wait_for_timeout(300)
        out+=bad('#dashView .db-tile')+bad('.dbw')+bad('.dbw-n b')
        pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(300); out+=bad('#ticketsView .tc-col')+bad('#ticketsView .cm-colh')
        pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(400); out+=bad('#dealsView .cm-col')
        pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(300); out+=bad('#tkFolders .tk-dot',('backgroundColor',))
        pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(500)
        f=[x for x in pg.frames if x.name=='fDeals'][0]
        out+=f.evaluate("""(BAD)=>{const o=[];document.querySelectorAll('.bl-chip,.bl-t b').forEach(e=>{const c=getComputedStyle(e);['color','backgroundColor','borderTopColor'].forEach(p=>{if(BAD.includes(c[p]))o.push('bl '+p+' '+c[p])})});return o}""",BAD)
        print(scheme,'colour issues:',out); assert not out and not errs, errs
        ctx.close()
    print('ALL COLOR TESTS PASSED'); b.close()
