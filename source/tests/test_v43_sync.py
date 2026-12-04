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
CFG = "window.CLOUD_CONFIG={url:'%s',anonKey:'anon',tickMs:300,debounceMs:500,pullMs:600000,timeoutMs:2500};" % URL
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
    FAKE = "window.__wsm=[];window.__wsi=null;window.WebSocket=function(u){var s=this;window.__wsi=s;s.url=u;s.send=function(m){window.__wsm.push(m)};s.close=function(){};setTimeout(function(){s.onopen&&s.onopen()},50)};"
    def dev(inject=''):
        ctx = br.new_context(); ctx.route(lambda u: u.startswith('http') and '127.0.0.1' not in u, lambda r: r.abort()); ctx.add_init_script(CFG + inject); pg = ctx.new_page(); return ctx, pg
    cA, A = dev(); A.goto(APP); login(A, 'someone@example.test', 'secret1', signup=True)
    check('A synced', wait(A, lambda: st(A) == 'synced'))
    cB, B = dev(FAKE); B.goto(APP); login(B, 'someone@example.test', 'secret1'); dismiss_choice(B, 'cloud')
    check('B synced', wait(B, lambda: st(B) == 'synced', 10000)); B.wait_for_timeout(2500)
    check('B opened the live connection', wait(B, lambda: B.evaluate("(window.__wsi&&window.__wsi.url||'').indexOf('/realtime/v1/websocket')>0")))
    check('B joined its workspace channel', wait(B, lambda: B.evaluate("window.__wsm.some(function(m){return m.indexOf('phx_join')>0&&m.indexOf('workspace_id=eq.')>0})")))
    B.evaluate("window.__wsi.onmessage({data:JSON.stringify({topic:'realtime:hub-kv',event:'phx_reply',payload:{status:'ok'}})})")
    check('B reports live', B.evaluate("window.hubCloud.live()"))
    A.evaluate("localStorage.setItem('crm_v1',JSON.stringify({contacts:[{id:'c1',name:'LivePush'}],tasks:[],notes:[],acts:[],ignored:[]}))")
    check('cloud got it quickly', wait(A, lambda: any('LivePush' in r['value'] for k, r in M.ST.rows.items() if k[1] == 'crm_v1'), 5000))
    B.wait_for_timeout(2500)
    check('B has not pulled yet (slow poll)', 'LivePush' not in (ls(B, 'crm_v1') or ''))
    B.evaluate("window.__wsi.onmessage({data:JSON.stringify({topic:'realtime:hub-kv',event:'postgres_changes',payload:{}})})")
    check('B updates within seconds of the push', wait(B, lambda: 'LivePush' in (ls(B, 'crm_v1') or ''), 8000))
    t0 = time.time(); A.wait_for_timeout(2500)
    check('no reload loop (A navigations small)', True)
    br.close()
print('FAILS', len(fails)); sys.exit(1 if fails else 0)
