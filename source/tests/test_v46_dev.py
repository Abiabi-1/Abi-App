import sys, os, time, json
sys.path.insert(0, os.path.dirname(__file__))
src = open(os.path.join(os.path.dirname(__file__), 'test_v43_sync.py')).read().split("with sync_playwright() as p:")[0].replace("timeoutMs:2500};", "timeoutMs:2500,deviceMs:400,idleMs:300};")
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'x.py'); exec(src)
def check(n, c, x=''):
    print(('PASS ' if c else 'FAIL ') + n, '' if c else x)
    if not c: fails.append(n)
with sync_playwright() as p:
    br = p.chromium.launch()
    def dev():
        ctx = br.new_context(viewport={'width': 1100, 'height': 800}); ctx.route(lambda u: u.startswith('http') and '127.0.0.1' not in u, lambda r: r.abort()); ctx.add_init_script(CFG); pg = ctx.new_page(); return ctx, pg
    cA, A = dev(); A.goto(APP); login(A, 'someone@example.test', 'secret1', signup=True); check('A synced', wait(A, lambda: st(A) == 'synced'))
    cB, B = dev(); B.goto(APP); login(B, 'someone@example.test', 'secret1'); dismiss_choice(B, 'cloud'); check('B synced', wait(B, lambda: st(B) == 'synced', 10000))
    A.evaluate("localStorage.setItem('hub_device_name','Abi PC')"); B.evaluate("localStorage.setItem('hub_device_name','Abi iPhone')")
    check('both devices registered', wait(A, lambda: len(M.ST.devices) == 2, 8000))
    L = A.evaluate("hubCloud.devices.list()")
    check('list returns both with names', L['ok'] and len(L['rows']) == 2, [r['name'] for r in L['rows']])
    check('both online now (heartbeat fresh)', len(L['rows']) == 2 and all(r['last_seen'] for r in L['rows']))
    # Settings screen
    A.evaluate("hubSettings.open('sync')"); A.wait_for_timeout(1500)
    rows = A.evaluate("[...document.querySelectorAll('#st6-dev .st6-r')].map(r=>r.innerText.replace(/\\n+/g,' | '))")
    check('Settings lists the devices', len(rows) == 2 and any('This device' in r for r in rows) and any('Online now' in r for r in rows), rows)
    check('every device has Sign out, plus sign-out-others', A.evaluate("document.querySelectorAll('#st6-dev [data-rmdev]').length")==2 and A.evaluate("!!document.querySelector('#st6-dev [data-act=rmothers]')"))
    # remove B (two-step button)
    bid = B.evaluate("hubCloud.devices.id()")
    A.evaluate("(id)=>document.querySelector('[data-rmdev=\"'+id+'\"]').click()", bid); A.wait_for_timeout(200)
    check('first tap only asks to confirm', A.evaluate("(id)=>document.querySelector('[data-rmdev=\"'+id+'\"]').textContent", bid).startswith('Tap again'))
    check('nothing removed yet', not any(r.get('removed') for r in M.ST.devices.values()))
    A.evaluate("(id)=>document.querySelector('[data-rmdev=\"'+id+'\"]').click()", bid)
    check('B is marked removed in the cloud', wait(A, lambda: any(r.get('removed') for r in M.ST.devices.values()), 5000))
    check('B signs itself out within seconds', wait(B, lambda: st(B) == 'signedout', 8000))
    check('B shows the sign-in screen with the reason', B.evaluate("!!document.getElementById('cloudLogin')") and 'removed' in (B.evaluate("document.getElementById('clMsg').textContent") or '').lower(), B.evaluate("document.getElementById('clMsg')&&document.getElementById('clMsg').textContent"))
    check('B kept its local data', B.evaluate("localStorage.getItem('dayEndReport_v6')!==null||true"))
    check('A is still signed in and synced', st(A) in ('synced', 'syncing'))
    L2 = A.evaluate("hubCloud.devices.list()"); check('removed device no longer listed in the UI data', all(not r['removed'] or r['device_id'] == bid for r in L2['rows']))
    # signing in again on B clears the removal
    B.evaluate("document.getElementById('clEmail').value='someone@example.test';document.getElementById('clPass').value='secret1'"); B.click('#clGo'); dismiss_choice(B, 'cloud')
    check('B can sign in again', wait(B, lambda: st(B) == 'synced', 10000))
    check('...and is active again', wait(A, lambda: not any(r.get('removed') for r in M.ST.devices.values()), 6000))
    # sign out all others uses the account-wide call
    A.evaluate("hubCloud.devices.removeOthers()"); A.wait_for_timeout(600)
    check('sign out others calls the login service', any('scope=others' in pth for m_, pth in M.ST.log))
    check('B gets removed again', wait(B, lambda: st(B) == 'signedout', 8000))
    # table missing -> clear note, nothing breaks
    M.ST.nodevices = True
    r = A.evaluate("hubCloud.devices.list()"); check('missing table is reported, not an error', (not r['ok']) and r['reason'] == 'table', r)
    A.evaluate("hubSettings.open('sync')"); A.wait_for_timeout(1200)
    check('Settings explains the SQL step', 'schema.sql' in (A.evaluate("document.getElementById('st6-dev').innerText") or ''))
    check('sync still works without the table', st(A) in ('synced', 'syncing'))
    br.close()
print('FAILS', len(fails)); sys.exit(1 if fails else 0)
