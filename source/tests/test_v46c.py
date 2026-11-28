from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1200,'height':800}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(3000)
    shape=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('dealsTracker_v1')||'null');return Array.isArray(d)?'array:'+d.length:(d&&Array.isArray(d.list)?'list:'+d.list.length:typeof d)})()"); print('dealsTracker shape',shape)
    pg.evaluate("""()=>{let d=JSON.parse(localStorage.getItem('dealsTracker_v1')||'[]');const arr=Array.isArray(d)?d:d.list;arr.push({id:'x1',deal:'Won Two',number:'7771234 & 7775678',stage:'Demo Completed'});localStorage.setItem('dealsTracker_v1',JSON.stringify(d))}""")
    sc=pg.evaluate("hubSplitNums.scan().filter(x=>x.src==='deals').map(x=>[x.deal,x.first,x.phones])"); chk('Won Deals double number found', len(sc)==1 and sc[0][0]=='Won Two', sc)
    n=pg.evaluate("hubSplitNums.apply()"); pg.wait_for_timeout(1500)
    r=pg.evaluate("(()=>{let d=JSON.parse(localStorage.getItem('dealsTracker_v1'));const a=Array.isArray(d)?d:d.list;const e=a.filter(x=>x.deal==='Won Two')[0];return [e.number,e.phones]})()")
    chk('Won Deals entry split', n==1 and r[0].replace('-','').endswith('7771234') and r[1][0].replace('-','').endswith('7775678'), r)
    # tools: most used first
    labs=lambda: pg.evaluate("[...document.querySelectorAll('#toolsMenu button[data-tl]')].map(b=>b.textContent.trim())")
    pg.evaluate("document.getElementById('hbTools').click()"); pg.wait_for_timeout(250); L=labs(); pg.evaluate("document.getElementById('toolsMenu').classList.remove('open')")
    target=[x for x in L if 'Settings' not in x][5]
    lab=pg.evaluate("(t)=>hubToolsItems.map(i=>hubNavCfg.itemLabel(i)).filter(l=>l&&t.indexOf(l)>=0)[0]", target)
    for i in range(4): pg.evaluate("l=>hubToolsCfg.bump(l)", lab)
    pg.evaluate("hubToolsCfg.setByUse(true)"); pg.evaluate("document.getElementById('hbTools').click()"); pg.wait_for_timeout(250); L2=labs()
    chk('most-used tool moves to the top', lab in L2[0], (lab,L2[:2])); pg.evaluate("document.getElementById('toolsMenu').classList.remove('open')")
    pg.evaluate("hubToolsCfg.setByUse(false)"); pg.evaluate("document.getElementById('hbTools').click()"); pg.wait_for_timeout(250)
    chk('switch off = original order', labs()==L, (labs()[:3],L[:3])); pg.evaluate("document.getElementById('toolsMenu').classList.remove('open')")
    chk('Settings cannot be hidden', pg.evaluate("(()=>{hubNavCfg.toolsHidden;localStorage.setItem('hub_tools_hidden_v1',JSON.stringify(['Settings']));document.getElementById('hbTools').click();const r=[...document.querySelectorAll('#toolsMenu button')].some(b=>/Settings/.test(b.textContent));document.getElementById('toolsMenu').classList.remove('open');localStorage.removeItem('hub_tools_hidden_v1');return r})()"))
    pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(1500); fd=pg.frame(name='fDeals')
    pg.evaluate("hubQaCfg.set({rows:{contact:true}})")
    pg.evaluate("(()=>{const c=hubQaCfg.get();c.contacts.forEach(o=>{if(o.k==='em')o.l='Mailed it';if(o.k==='nem')o.on=false});localStorage.setItem('hub_qa_cfg_v1',JSON.stringify(c));window.dispatchEvent(new StorageEvent('storage',{key:'hub_qa_cfg_v1'}))})()"); pg.wait_for_timeout(1800)
    cc=fd.evaluate("[...document.querySelectorAll('.q39-cx .q39-c[data-k]')].map(b=>b.textContent+'='+b.dataset.k)")
    chk('Won Deals Contact row follows the shared setting', 'Mailed it=em' in cc and not any(x.endswith('=nem') for x in cc), cc[:7])
    pg.evaluate("hubQaCfg.reset()"); pg.wait_for_timeout(1500)
    cc=fd.evaluate("[...document.querySelectorAll('.q39-cx .q39-c[data-k]')].map(b=>b.textContent)"); chk('...and goes back on reset', 'Emailed' in cc, cc[:7])
    print('errs',errs); print('OK' if ok and not errs else 'FAILED')
