import json
from playwright.sync_api import sync_playwright
from datetime import date
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1280,'height':900})
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:','data:','about:','blob:')) else r.abort())
    k=date.today().isoformat()
    seed=json.dumps([{"id":"a1","ts":1,"day":k,"deal":"Cafe A","plan":"Starter","billing":"Monthly","price":"39","number":"7771111"}])
    ctx.add_init_script("if(!localStorage.getItem('dealsTracker_v1'))localStorage.setItem('dealsTracker_v1',%s)"%json.dumps(seed))
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/crm-app/dist/index.html'); pg.wait_for_timeout(1500)
    pg.evaluate("hubShow('dashboard')"); pg.wait_for_timeout(600)
    n=0
    for lab in ['Deals','MRR (won deals)','Calls today','Win rate, all time']:
        pg.locator('.db-tile',has_text=lab).first.click(); pg.wait_for_timeout(300)
        assert pg.locator('.kt-list').count()>=1, lab
        if lab=='Deals': assert 'Cafe A' in pg.locator('.kt-list').inner_text()
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        if pg.locator('.kt-list').count(): pg.locator('.kt-x,[data-k=close],.kt-close').first.click(); pg.wait_for_timeout(200)
    assert not errs, errs
    print('ALL DASH DRILL TESTS PASSED'); b.close()
