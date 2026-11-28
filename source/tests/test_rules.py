import json
from playwright.sync_api import sync_playwright
from datetime import date
k=date.today().isoformat()
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1280,'height':900})
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:','data:','about:','blob:')) else r.abort())
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/crm-app/dist/index.html'); pg.wait_for_timeout(1200)
    M=lambda t,ph: pg.evaluate("([t,p])=>hubRules.matchPhrase(t,p,true)",[t,ph])
    def ok(c,m):
        print(('PASS ' if c else 'FAIL ')+m); assert c,m
    ok(M("Customer did not pick up the call",{"text":"didnt pick up","mode":"similar","sim":80}),'similar: synonym/negation spelling')
    ok(M("no answer from him",{"text":"did not pick up","mode":"similar"}),'similar: synonym group')
    ok(M("he is makng bills now",{"text":"making bills","mode":"similar","sim":80}),'similar: typo tolerant')
    ok(not M("he has not paid yet",{"text":"paid","mode":"contains"}),'negated hit ignored')
    ok(M("he paid today",{"text":"paid","mode":"contains"}),'plain hit')
    ok(M("bills are made, no issues",{"text":"issues no","mode":"words"}),'words any order')
    ok(M("Phone switched off",{"text":"^phone","mode":"regex"}),'regex')
    ok(M("Phone switched off",{"text":"phone sw","mode":"starts"}),'starts')
    ok(not M("hello world",{"text":"price","mode":"similar"}),'no false positive')
    # rule run creates tasks once, in folder
    pg.evaluate("""(k)=>{const d=readDays();d[k]=d[k]||{hours:{}};d[k].hours['10:00']={tasks:[{number:'7771234',deal:'Cafe Z',notes:'did not pick up twice',stage:''},{number:'7775555',deal:'Shop Q',notes:'paid and happy',stage:'Closed Won All'}],calls:[],whatsapp:[],tickets:[],other:[]};writeDays(d)}""",k)
    r=pg.evaluate("""()=>{const f=hubRules.addFolder('Chase');const r=hubRules.blank();r.name='T1';r.folder=f.id;r.phrases=[{text:'did not pick up',mode:'similar'}];r.stageMode='none';hubRules.saveRule(r);
      const a=hubRules.run(r,{silent:true});const b=hubRules.run(r,{silent:true});
      const t=JSON.parse(localStorage.getItem('followTasks_v1')).tasks.filter(x=>x.rule===r.id);return [a,b,t.length,t[0]&&t[0].folder===f.id,t[0]&&t[0].title]}""")
    print(r); ok(r[0]>=1 and r[1]==0 and r[2]==r[0] and r[3],'rule creates one task in folder, never twice')
    ok(not errs, str(errs)); print('ALL RULES ENGINE TESTS PASSED'); b.close()
