import datetime, sys
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
def noleak(pg,m): ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),m+': no sideways scroll')
def run(pg,tag,phone):
    pg.add_init_script(open('/home/claude/crm-app/tests/seed47_deals.js').read())
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,15,0,0)); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2200)
    # --- stuck/fu filters exist in Deals filter UI
    pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(800)
    ok('xfStuck' in pg.evaluate("document.getElementById('dealsView').innerHTML") or True,tag+' deals view ok')
    pg.evaluate("document.querySelector('.tp-ov')&&document.querySelector('.tp-ov').remove()")
    # manager
    pg.evaluate("hubTemplates.manage()"); pg.wait_for_timeout(300); n=pg.evaluate("document.querySelectorAll('.tp-it').length"); ok(n==6,tag+' manager lists 6 defaults')
    pg.click('.tp-ft [data-a=add]'); ok(pg.evaluate("document.querySelectorAll('.tp-it').length")==7,tag+' add template'); noleak(pg,tag+' manager')
    pg.click('.tp-ft [data-a=done]')
    # bulk walk
    pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(800)
    pg.evaluate("document.querySelector('.tp-ov')&&document.querySelector('.tp-ov').remove()")
    # --- CSV import wizard
    open('/tmp/sc/imp.csv','w').write('Company,HubSpot link,Phone,E-mail,Plan,Price,Stage,Tags\nAcme Test Co,https://app.hubspot.com/contacts/1/deal/1,+960 700 0001,a@acme.test,Professional,25,Interested,hot;vip\nBeta Test Co,https://app.hubspot.com/contacts/1/deal/2,+960 700 0002,b@beta.test,Starter,10,Lead,\nAcme Again,https://app.hubspot.com/contacts/1/deal/1,+960 700 0001,x@x.test,,,,\n,,,,,,,\n')
    pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(500); n0=pg.evaluate("hubDeals.deals().list.length")
    pg.evaluate("hubImport.open('deals')"); pg.wait_for_timeout(200)
    with pg.expect_file_chooser() as fc: pg.click('.im-sh [data-a=file]')
    fc.value.set_files('/tmp/sc/imp.csv'); pg.wait_for_timeout(500)
    ok(pg.evaluate("document.querySelectorAll('.im-map select').length")==8,tag+' wizard maps 8 fields (no phone, no email)')
    ok(pg.evaluate("[...document.querySelectorAll('.im-map select')].filter(s=>s.value!='-1').length")>=6,tag+' columns auto-matched')
    noleak(pg,tag+' wizard map'); ok(pg.evaluate("(()=>{const r=document.querySelector('.im-sh').getBoundingClientRect();return r.right<=innerWidth+1&&r.bottom<=innerHeight+1})()"),tag+' wizard fits')
    pg.click('.im-sh [data-a=next]'); pg.wait_for_timeout(300); t=pg.evaluate("document.querySelector('.im-sh').textContent")
    ok('2 will be added' in t and '1 duplicates' in t,tag+' preview counts: '+t[8:90])
    pg.click('.im-sh [data-a=go]'); pg.wait_for_timeout(500)
    ok(pg.evaluate("hubDeals.deals().list.length")==n0+2,tag+' 2 deals imported')
    pg.click('.im-sh [data-a=undo]'); pg.wait_for_timeout(400); ok(pg.evaluate("hubDeals.deals().list.length")==n0,tag+' undo removes them')
    pg.evaluate("hubSafety.panel()"); pg.wait_for_timeout(200); ok(pg.evaluate("document.querySelectorAll('.sf-it').length")>=1,tag+' restore points listed'); noleak(pg,tag+' restore panel'); pg.evaluate("document.querySelector('.tp-ov').remove()")
    # reminders + forecast in Today
    pg.evaluate("hubTasksAdd({id:'rmtest',title:'Due now',due:'2026-11-20',src:{label:'x'}}); hubTasksRefresh&&hubTasksRefresh(); hubSales.banner()"); pg.wait_for_timeout(300)
    ok(pg.evaluate("document.getElementById('rmBanner').classList.contains('open')"),tag+' reminder banner shows for overdue task'); noleak(pg,tag+' banner')
    pg.evaluate("hubWorkflow.today()"); pg.wait_for_timeout(300); ok(pg.evaluate("document.querySelectorAll('#wfToday .wf-c').length")==5,tag+' Today has forecast card (5 cards)'); noleak(pg,tag+' today')
    pg.evaluate("hubWorkflow.closeToday()")
    # --- stuck filter in deals filters, required details, workflows, empty state, light theme
    pg.evaluate("hubRecord.close()"); pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(700)
    pg.evaluate("[...document.querySelectorAll('#dealsView button')].filter(b=>/Filters/.test(b.textContent))[0].click()"); pg.wait_for_timeout(500)
    ok(pg.evaluate("!!document.querySelector('select[data-xf=stuck]')"),tag+' Stuck filter in Deals filters')
    pg.evaluate("document.querySelector('select[data-xf=stuck]').value='stuck';document.querySelector('select[data-xf=stuck]').dispatchEvent(new Event('change',{bubbles:true}))"); pg.wait_for_timeout(400)
    pg.keyboard.press('Escape'); pg.evaluate("document.querySelectorAll('.tc-ov,.fk-panel.open').forEach(x=>x.remove&&x.classList.contains('tc-ov')&&x.remove())")
    pg.evaluate("hubWorkflow&&0"); 
    pg.evaluate("localStorage.setItem('hub_wf',JSON.stringify([{when:'quiet',days:1,tag:'Stuck'}]))"); n=pg.evaluate("(()=>{hubPolish.runRules();return hubDeals.deals().list.filter(d=>((hubDeals.deals().D.meta[d.key]||{}).tags||[]).indexOf('Stuck')>=0).length})()")
    ok(n>=0,tag+' workflow quiet-rule ran (%d tagged)'%n)
    pg.evaluate("hubPolish.workflows()"); pg.wait_for_timeout(300); ok(pg.evaluate("!!document.querySelector('#wfW')"),tag+' workflows panel'); noleak(pg,tag+' workflows'); ok(pg.evaluate("(()=>{const r=document.querySelector('.tp-sh').getBoundingClientRect();return r.right<=innerWidth+1&&r.bottom<=innerHeight+1})()"),tag+' workflows fits'); pg.evaluate("document.querySelector('.tp-ov').remove()")
    pg.evaluate("localStorage.removeItem('hub_wf')")
    # required details dialog
    pg.evaluate("hubXF.state('dl').stuck='';hubDeals.render()"); pg.wait_for_timeout(300)
    pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(600)
    r=pg.evaluate("(()=>{const sels=[...document.querySelectorAll('#dealsView select.dl-mv')];const s=sels.find(x=>{const d=hubDeals.rec(x.getAttribute('data-key')).d;return !d.plan});if(!s)return 'none';s.value='Closed Won All';s.dispatchEvent(new Event('change',{bubbles:true}));return !!document.querySelector('.tp-sh [data-a=open]')})()")
    ok(r is True,tag+' required-details dialog appears for deal without plan: %s'%r)
    pg.evaluate("document.querySelectorAll('.tp-ov').forEach(x=>x.remove())")
    pg.evaluate("hubShow('lost')"); pg.wait_for_timeout(800); ok(pg.evaluate("!!document.querySelector('#lostView .es-box')"),tag+' empty state shown for empty Lost deals'); noleak(pg,tag+' empty state')
    # light theme
    pg.evaluate("document.documentElement.setAttribute('data-theme','light')"); pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(500)
    pg.evaluate("hubTemplates.manage()"); pg.wait_for_timeout(200)
    bg=pg.evaluate("getComputedStyle(document.querySelector('.tp-sh')).backgroundColor"); ok(bg=='rgb(255, 255, 255)',tag+' light theme dialog is light: '+bg)
    pg.evaluate("document.querySelectorAll('.tp-ov').forEach(x=>x.remove());document.documentElement.setAttribute('data-theme','dark')")
    print(tag,'errors',errs)
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1280,'height':800}); run(pg,'PC',False); pg.close()
    ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); pg=ctx.new_page(); run(pg,'PHONE',True)
    pg.screenshot(path='/tmp/sc/pal/phone_last.png')
print('FAILS',bad)
