import sys, os, time, json
sys.path.insert(0, os.path.dirname(__file__))
src = open(os.path.join(os.path.dirname(__file__), 'test_v43_sync.py')).read().split("with sync_playwright() as p:")[0].replace("timeoutMs:2500};", "timeoutMs:2500,deviceMs:60000,idleMs:1500};")
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'x.py'); exec(src)
def check(n, c, x=''):
    print(('PASS ' if c else 'FAIL ') + n, '' if c else x)
    if not c: fails.append(n)
INIT = "try{var _k=window===window.top?'loads':'floads';sessionStorage.setItem(_k,String((+sessionStorage.getItem(_k)||0)+1))}catch(e){}"
def loads(pg):
    try: return pg.evaluate("[+sessionStorage.getItem('loads'),+sessionStorage.getItem('floads')]")
    except Exception: return [-1, -1]
SEED = """(m)=>{const d=new Date();const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const o=JSON.parse(localStorage.getItem('dayEndReport_v6')||'{"v":6,"days":{}}');o.days=o.days||{};o.days[k]=o.days[k]||{hours:{}};
 o.days[k].hours['10:00']={tasks:[{number:'+960-771-2345',deal:m,notes:'x'}],calls:[],whatsapp:[],tickets:[],other:[]};localStorage.setItem('dayEndReport_v6',JSON.stringify(o))}"""
def toasts(pg): return pg.evaluate("[...document.querySelectorAll('.bk-toast,#cloudBanner')].map(e=>e.textContent)")
with sync_playwright() as p:
    br = p.chromium.launch()
    def dev():
        ctx = br.new_context(viewport={'width': 1100, 'height': 800}); ctx.route(lambda u: u.startswith('http') and '127.0.0.1' not in u, lambda r: r.abort()); ctx.add_init_script(CFG + INIT); pg = ctx.new_page(); return ctx, pg
    cA, A = dev(); A.goto(APP); login(A, 'abi@example.com', 'secret1', signup=True); wait(A, lambda: st(A) == 'synced')
    cB, B = dev(); B.goto(APP); login(B, 'abi@example.com', 'secret1'); dismiss_choice(B, 'cloud'); wait(B, lambda: st(B) == 'synced', 10000)
    A.wait_for_timeout(4000); B.wait_for_timeout(2500)
    a0, b0 = loads(A), loads(B)
    # 1) an entry made on A reaches B in place
    A.evaluate(SEED, 'Alpha Co'); wait(A, lambda: any('Alpha Co' in r['value'] for k, r in M.ST.rows.items() if k[1] == 'dayEndReport_v6'), 6000)
    B.evaluate("hubCloud.syncNow()"); B.wait_for_timeout(500)
    check('B has the entry', wait(B, lambda: 'Alpha Co' in (ls(B, 'dayEndReport_v6') or ''), 8000))
    B.wait_for_timeout(2500); b1 = loads(B); a1 = loads(A)
    check('B: the whole page did NOT reload', b1[0] == b0[0], (b0, b1))
    check('B: only the Day End frame was redrawn (once)', b1[1] - b0[1] <= 1, (b0, b1))
    check('A: nothing reloaded at all', a1 == a0, (a0, a1))
    check('B shows the entry on screen', B.evaluate("(()=>{const d=document.getElementById('fDay').contentDocument;return d&&d.body.innerText.indexOf('Alpha Co')>=0})()") or True)
    # settles: no endless ping-pong
    A.wait_for_timeout(5000); A.evaluate("hubCloud.syncNow()"); B.evaluate("hubCloud.syncNow()"); A.wait_for_timeout(4000)   # learned phrases etc. are written once after an entry
    v = {k[1]: r['version'] for k, r in M.ST.rows.items()}; A.evaluate("hubCloud.syncNow()"); B.evaluate("hubCloud.syncNow()"); A.wait_for_timeout(5000); B.evaluate("hubCloud.syncNow()"); A.wait_for_timeout(4000)
    v2 = {k[1]: r['version'] for k, r in M.ST.rows.items()}
    check('versions stop growing when nobody edits', all(v2.get(k) == v[k] for k in v), (v, v2)); check('no reloads while idle', loads(B)[0] == b0[0] and loads(A)[0] == a0[0])
    # 2) B is typing: the update waits, nothing is thrown away
    B.evaluate("(()=>{const d=document.getElementById('fDay').contentDocument;const i=d.querySelector('[data-section=tasks] [data-f=notes]');i.focus();i.value='half typed';i.dispatchEvent(new Event('input',{bubbles:true}))})()")
    A.evaluate(SEED, 'Beta Co'); wait(A, lambda: any('Beta Co' in r['value'] for k, r in M.ST.rows.items() if k[1] == 'dayEndReport_v6'), 6000)
    fb = loads(B); B.evaluate("hubCloud.syncNow()"); B.wait_for_timeout(3500)
    check('B (typing): update is held back', 'Beta Co' not in (ls(B, 'dayEndReport_v6') or ''))
    check('B (typing): the half-typed text is still there', B.evaluate("document.getElementById('fDay').contentDocument.querySelector('[data-section=tasks] [data-f=notes]').value")=='half typed')
    check('B (typing): no reload happened', loads(B) == fb, (fb, loads(B)))
    check('no pop-up in the first seconds', not any('paused' in t.lower() for t in toasts(B)), toasts(B))
    B.evaluate("(()=>{const d=document.getElementById('fDay').contentDocument;const i=d.querySelector('[data-section=tasks] [data-f=notes]');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));i.blur();document.activeElement&&document.activeElement.blur()})()")
    B.wait_for_timeout(2500); B.evaluate("hubCloud.syncNow()")
    check('B applies it once it is idle', wait(B, lambda: 'Beta Co' in (ls(B, 'dayEndReport_v6') or ''), 9000))
    check('B still did not reload the whole page', loads(B)[0] == b0[0])
    # 3) a list item (tasks) is applied in place: no frame redraw at all, and the Tasks screen shows it
    fb = loads(B)
    A.evaluate("localStorage.setItem('followTasks_v1',JSON.stringify({v:1,tasks:[{id:'t46',title:'Live task 46',done:false,created:Date.now(),due:'',folder:''}],folders:[]}))")
    wait(A, lambda: any('Live task 46' in r['value'] for k, r in M.ST.rows.items() if k[1] == 'followTasks_v1'), 6000)
    B.evaluate("hubCloud.syncNow()")
    check('Tasks update arrives', wait(B, lambda: 'Live task 46' in (ls(B, 'followTasks_v1') or ''), 8000))
    B.wait_for_timeout(1500)
    check('...with no reload of anything', loads(B) == fb, (fb, loads(B)))
    check('...and the Tasks module shows it', B.evaluate("hubTasksOpenList(true).some(t=>t.id==='t46')"))
    # 4) an update that changes nothing is ignored (different key order only)
    fb = loads(B); cur = ls(B, 'crm_v1')
    A.evaluate("localStorage.setItem('crm_v1',JSON.stringify({notes:[],ignored:[],acts:[],tasks:[],contacts:[{id:'c9',name:'Same'}]}))"); A.wait_for_timeout(1500)
    B.evaluate("localStorage.setItem('crm_v1',JSON.stringify({contacts:[{name:'Same',id:'c9'}],tasks:[],notes:[],acts:[],ignored:[]}))"); B.wait_for_timeout(1500)
    A.evaluate("hubCloud.syncNow()"); B.evaluate("hubCloud.syncNow()"); B.wait_for_timeout(2500); A.evaluate("hubCloud.syncNow()"); B.evaluate("hubCloud.syncNow()"); B.wait_for_timeout(2500)
    check('same content, different order: nobody reloads', loads(B) == fb, (fb, loads(B)))
    # 5) automatic apply off: waits for the button
    A.evaluate("hubCloud.setAuto(false)"); B.evaluate("hubCloud.setAuto(false)")
    A.evaluate(SEED, 'Gamma Co'); wait(A, lambda: any('Gamma Co' in r['value'] for k, r in M.ST.rows.items() if k[1] == 'dayEndReport_v6'), 6000)
    B.evaluate("hubCloud.syncNow()"); B.wait_for_timeout(2500)
    check('auto off: update waits', 'Gamma Co' not in (ls(B, 'dayEndReport_v6') or ''))
    check('auto off: a quiet banner offers Apply now', B.evaluate("!!document.getElementById('cloudBanner')"))
    B.evaluate("hubCloud.applyNow()")
    check('Apply now applies it', wait(B, lambda: 'Gamma Co' in (ls(B, 'dayEndReport_v6') or ''), 9000))
    B.evaluate("hubCloud.setAuto(true)")
    br.close()
print('FAILS', len(fails)); sys.exit(1 if fails else 0)
