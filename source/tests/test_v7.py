import json, subprocess, time, sys
from playwright.sync_api import sync_playwright
from datetime import date, timedelta
srv = subprocess.Popen([sys.executable,'-m','http.server','8771','--directory','/home/claude/crm-app/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
def ok(c,m): print(('PASS ' if c else 'FAIL ')+m); assert c,m
try:
  with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1280,'height':850})
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('http://localhost','data:','about:','blob:')) else r.abort())
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept('Test report'))
    pg.add_init_script("localStorage.setItem('hub_record_off','1')"); pg.add_init_script(open('/home/claude/crm-app/tests/seed47_deals.js').read())
    U='http://localhost:8765/index.html'
    pg.goto(U); pg.wait_for_timeout(2500)
    # (Round 47: contact merge / associations / ticket-contact checks removed – Contacts no longer exist)
    # --- analytics + drawer + widget types
    pg.evaluate("hubShow('analytics')"); pg.wait_for_timeout(600)
    ok(pg.locator('#analyticsView .an-bar').count()>=1,'analytics view renders')
    pg.click('[data-an=rep][data-id=pipe]'); pg.wait_for_timeout(300); ok(pg.locator('#analyticsView .hc-b').count()>=1,'pipeline report shows bars')
    pg.click('[data-an=shape][data-s=donut]'); pg.wait_for_timeout(300); ok(pg.locator('#analyticsView .hc-do').count()>=1,'donut chart')
    pg.click('.an-ft'); pg.wait_for_timeout(600); pg.click('[data-an=save]'); pg.wait_for_timeout(300); ok(pg.evaluate("JSON.parse(localStorage.getItem('dash_v1')).reports.length")==1,'report saved')
    pg.click('#navBtn'); pg.wait_for_timeout(400); ok(pg.locator('#navDrawer.open .nv-i').count()>=8,'nav drawer lists sections')
    pg.click('[data-nv=dashboard]'); pg.wait_for_timeout(500); ok(pg.evaluate("current")=='dashboard','drawer navigates')
    ws=[{'id':'w%d'%i,'title':s,'source':'deals','f':{'period':'all'},'measure':'count','shape':s,'group':'stage' if s not in ('number','ring','compare','list') else 'none','size':'m','sort':'value','limit':10} for i,s in enumerate(['number','bars','cols','line','area','donut','ring','table','compare','list'])]
    pg.evaluate("w=>localStorage.setItem('dash_v1',JSON.stringify({v:1,widgets:w,hidden:[],period:'all'}))", ws); pg.reload(); pg.wait_for_timeout(2500)
    pg.evaluate("hubShow('dashboard')"); pg.wait_for_timeout(600)
    ok(pg.locator('.dbw').count()==10,'all ten widget display types render')
    pg.click('[data-w=custom]'); pg.locator('.dbw[data-id=w1] [data-w=dup]').click(); pg.wait_for_timeout(300)
    ok(pg.locator('.dbw').count()==11,'widget duplicated')
    # --- automations: renewal rule + undo
    pg.evaluate("s=>localStorage.setItem('dealsTracker_v1',s)", json.dumps([{"id":"r1","ts":1,"day":(date.today()-timedelta(days=25)).isoformat(),"deal":"Renew Cafe","plan":"Starter","billing":"Monthly","price":"39","number":"https://app.hubspot.com/contacts/1/deal/5555"}])); pg.reload(); pg.wait_for_timeout(2500)
    made=pg.evaluate("(()=>{const t=hubRules.templates().filter(x=>x[0].indexOf('Renewal due')==0)[0][1];hubRules.saveRule(t);return hubRules.run(t,{silent:true})})()")
    ok(made==1,'renewal-due rule made a task')
    undone=pg.evaluate("hubRules.undo(hubRules.get().rules[0].id)"); ok(undone==1,'undo removed the task')
    ok(not errs,str(errs)); b.close()
  print('ALL V7 TESTS PASSED')
finally: srv.terminate()
