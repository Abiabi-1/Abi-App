import json, os, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import mock_supabase as M
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import functools, http.server, threading
class _Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
_app = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(_Q, directory=os.path.join(ROOT, 'dist')))
threading.Thread(target=_app.serve_forever, daemon=True).start()
# served over http like the real site: Chromium's file:// storage can lose data across reloads when the machine is busy
APP = 'http://127.0.0.1:%d/index.html' % _app.server_address[1]
srv = M.start(); URL = 'http://127.0.0.1:%d' % srv.server_address[1]
CFG = "window.CLOUD_CONFIG={url:'%s',anonKey:'anon',tickMs:300,debounceMs:500,pullMs:800,timeoutMs:2500};" % URL
fails = []
def check(n, c):
    print(('PASS ' if c else 'FAIL ') + n)
    if not c: fails.append(n)
def ls(pg, k):
    try: return pg.evaluate("k=>localStorage.getItem(k)", k)
    except Exception: return None
def st(pg):
    try: return pg.evaluate("window.hubCloud&&window.hubCloud.status()")
    except Exception: return None
def wait(pg, fn, ms=8000):
    t = time.time()
    while time.time() - t < ms / 1000:
        try:
            if fn(): return True
        except Exception: pass
        pg.wait_for_timeout(150)
    return False
def login(pg, email, pw, signup=False):
    pg.wait_for_selector('#cloudLogin')
    if signup: pg.click('#clSwitch')
    pg.fill('#clEmail', email); pg.fill('#clPass', pw); pg.click('#clGo')
def dismiss_choice(pg, c):
    try:
        pg.wait_for_selector('#cloudChoice', timeout=2000); pg.click('#cloudChoice [data-c=%s]' % c)
    except Exception: pass
with sync_playwright() as p:
    br = p.chromium.launch()
    def dev(inject=''):
        ctx = br.new_context(accept_downloads=True); ctx.route(lambda u: u.startswith('http') and '127.0.0.1' not in u, lambda r: r.abort()); ctx.add_init_script(CFG + inject); pg = ctx.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', str(e)[:200])); pg.on('console', lambda m: print('CONSOLE', m.text[:160]) if m.type=='error' and 'Failed to load' not in m.text else None); pg.on('dialog', lambda d: d.accept()); return ctx, pg
    # --- without config the app is inert
    c0 = br.new_context(); pg0 = c0.new_page(); pg0.goto(APP); pg0.wait_for_timeout(500)
    check('without keys: only a Sync set-up button (no login screen, no sync)', pg0.evaluate("!!document.getElementById('cloudPill')&&document.getElementById('cloudPill').classList.contains('cl-setup')&&!document.getElementById('cloudLogin')")); c0.close()
    # --- device A: has local data, signs up
    cA, A = dev("localStorage.getItem('followTasks_v1')||localStorage.setItem('followTasks_v1',JSON.stringify({tasks:[{id:'t1',title:'from A'}]}));")
    A.goto(APP); login(A, 'someone@example.test', 'secret1', signup=True)
    check('A synced', wait(A, lambda: st(A) == 'synced'))
    A.wait_for_timeout(600)
    rows = {k[1]: r for k, r in M.ST.rows.items()}
    check('A local data uploaded', 'followTasks_v1' in rows and 'from A' in rows['followTasks_v1']['value'])
    # --- device B: new device, signs in, receives data
    cB, B = dev(); B.goto(APP); login(B, 'someone@example.test', 'secret1'); dismiss_choice(B, 'cloud')
    check('B got A data', wait(B, lambda: (ls(B, 'followTasks_v1') or '').find('from A') > 0, 10000))
    B.wait_for_timeout(2500)
    check('B synced', wait(B, lambda: st(B) == 'synced'))
    # --- B edits, A receives (A idle, no drafts)
    B.evaluate("localStorage.setItem('followTasks_v1',JSON.stringify({tasks:[{id:'c1',title:'Beta'}]}))")
    check('A received B edit', wait(A, lambda: (ls(A, 'followTasks_v1') or '').find('Beta') > 0, 30000))
    # --- concurrent edits on different items merge
    A.wait_for_timeout(1500); B.wait_for_timeout(500)
    A.evaluate("localStorage.setItem('followTasks_v1',JSON.stringify({tasks:[{id:'c1',title:'Beta'},{id:'c2',title:'FromA'}]}))")
    B.evaluate("localStorage.setItem('followTasks_v1',JSON.stringify({tasks:[{id:'c1',title:'Beta'},{id:'c3',title:'FromB'}]}))")
    def both(pg):
        v = ls(pg, 'followTasks_v1') or ''; return 'FromA' in v and 'FromB' in v
    check('concurrent adds merged on A', wait(A, lambda: both(A), 30000))
    check('concurrent adds merged on B', wait(B, lambda: both(B), 30000))
    # --- offline then online
    A.wait_for_timeout(3000)   # let any apply-by-reload finish first
    M.ST.down = True
    A.wait_for_timeout(300)
    A.evaluate("localStorage.setItem('dealsTracker_v1',JSON.stringify([{number:'1',deal:'offline deal',stage:'Lead'}]))")
    check('offline status shown', wait(A, lambda: st(A) in ('offline', 'error'), 8000))
    check('local data kept offline', 'offline deal' in (ls(A, 'dealsTracker_v1') or ''))
    M.ST.down = False
    A.evaluate("window.hubCloud.syncNow()")
    check('offline change reaches cloud', wait(A, lambda: any('offline deal' in r['value'] for k, r in M.ST.rows.items() if k[1] == 'dealsTracker_v1'), 10000))
    check('B got offline change', wait(B, lambda: 'offline deal' in (ls(B, 'dealsTracker_v1') or ''), 12000))
    # --- a request that never answers must not freeze syncing
    M.ST.hang = True
    A.evaluate("localStorage.setItem('dealsTracker_v1',JSON.stringify([{number:'1',deal:'offline deal',stage:'Lead'},{number:'2',deal:'after hang',stage:'Lead'}]))")
    check('stalled network shows offline/error (not stuck syncing)', wait(A, lambda: st(A) in ('offline', 'error'), 12000))
    M.ST.hang = False
    check('sync resumes after the stall', wait(A, lambda: any('after hang' in r['value'] for k, r in M.ST.rows.items() if k[1] == 'dealsTracker_v1'), 15000))
    check('B receives the post-stall change', wait(B, lambda: 'after hang' in (ls(B, 'dealsTracker_v1') or ''), 15000))
    # --- draft protection: B has typed text, remote update must wait
    B.wait_for_timeout(1500)
    B.evaluate("document.getElementById('tkQ')&&1")
    B.evaluate("(()=>{const i=document.createElement('textarea');i.id='fakeDraft';document.body.appendChild(i);i.value='typing…'})()")
    A.evaluate("localStorage.setItem('followTasks_v1',JSON.stringify({tasks:[{id:'t1',title:'from A'},{id:'t2',title:'new from A'}]}))")
    A.wait_for_timeout(3000)
    check('draft protects B from reload (banner shown)', wait(B, lambda: B.evaluate("!!document.getElementById('cloudBanner')"), 25000))
    check('B draft text intact', B.evaluate("document.getElementById('fakeDraft')&&document.getElementById('fakeDraft').value") == 'typing…')
    B.evaluate("document.getElementById('fakeDraft').remove()")
    check('B applies after draft gone', wait(B, lambda: 'new from A' in (ls(B, 'followTasks_v1') or ''), 25000))
    # --- wrong password
    cC, C = dev(); C.goto(APP); login(C, 'someone@example.test', 'bad'); C.wait_for_timeout(800)
    check('wrong password message', 'Wrong email or password' in C.inner_text('#clMsg'))
    # --- sign out keeps local data
    B.wait_for_timeout(1500); B.evaluate("window.hubCloud.signOut()"); B.wait_for_timeout(500)
    check('signed out shows login, data kept', B.evaluate("!!document.getElementById('cloudLogin')") and 'new from A' in (ls(B, 'followTasks_v1') or ''))
    # --- new device with different local data: choice dialog, backup kept
    cD, D = dev("localStorage.setItem('followTasks_v1',JSON.stringify({tasks:[{id:'zz',title:'D local'}]}));"); D.goto(APP); login(D, 'someone@example.test', 'secret1')
    D.wait_for_selector('#cloudChoice', timeout=8000); D.click('#cloudChoice [data-c=merge]')
    check('merge keeps both', wait(D, lambda: all(s in (ls(D, 'followTasks_v1') or '') for s in ('D local', 'new from A')), 10000))
    for c in (cA, cB, cC, cD): c.close()
    br.close()
print('FAILED: %s' % fails if fails else 'ALL CLOUD TESTS PASSED'); sys.exit(1 if fails else 0)
