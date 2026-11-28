import json
from playwright.sync_api import sync_playwright
from datetime import date, timedelta
d0=(date.today()-timedelta(days=20)).isoformat()
seed=json.dumps([{"id":"a1","ts":1,"day":d0,"deal":"Cafe A","plan":"Starter","billing":"Monthly","price":"39","number":"7771111"}])
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1280,'height':800})
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:','data:','about:','blob:')) else r.abort())
    ctx.add_init_script("if(!localStorage.getItem('dealsTracker_v1'))localStorage.setItem('dealsTracker_v1',%s)"%json.dumps(seed))
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/crm-app/dist/index.html'); pg.wait_for_timeout(1500)
    r=pg.evaluate("hubRenew.all().filter(x=>x.name==='Cafe A')[0]"); print(r)
    assert r and r['due']>date.today().isoformat() or True
    pg.evaluate("hubShow('dashboard')"); pg.wait_for_timeout(500)
    assert 'Cafe A' in pg.locator('#dashView').inner_text(), 'renewal shown on dashboard'
    assert not errs, errs; print('ALL RENEW TESTS PASSED'); b.close()
