import sys, json
sys.path.insert(0,'tests')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1280,'height':900})
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:','data:','about:','blob:')) else r.abort())
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    from datetime import date
    k=date.today().isoformat()
    seed=json.dumps([{"id":"a1","ts":1,"day":k,"deal":"Cafe A","plan":"Starter","billing":"Monthly","price":"39","mvr":"600","number":"7771111"},{"id":"a2","ts":2,"day":k,"deal":"Shop B","plan":"Professional","billing":"Annual","price":"584","mvr":"9000"}])
    ctx.add_init_script("if(!localStorage.getItem('dealsTracker_v1'))localStorage.setItem('dealsTracker_v1',%s)"%json.dumps(seed))
    pg.goto('file:///home/claude/crm-app/dist/index.html'); pg.wait_for_timeout(1500)
    pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(600)
    f=pg.frame_locator('#fDeals')
    assert f.locator('#blPanel .bl-t').count()==5
    txt=f.locator('#blPanel').inner_text(); print(txt.replace('\n',' | ')[:300])
    assert '$' in txt and 'MRR' in txt
    assert f.locator('#entries .bl-act').count()==2
    f.locator('#entries .bl-act input[type=date]').first.fill('2020-01-01'); pg.wait_for_timeout(300)
    assert 'Overdue' in f.locator('#entries').inner_text()
    f.locator('#entries .icon-btn:has-text("Mark renewed")').first.click(); pg.wait_for_timeout(300)
    bl=json.loads(pg.evaluate("localStorage.getItem('billing_v1')")); print(bl)
    assert any(v.get('renewedOn') for v in bl.values())
    f.locator('.bl-t[data-k=mrr]').click(); pg.wait_for_timeout(400)
    assert pg.locator('.kt-list').count()>=1
    assert not errs, errs
    print('ALL BILLING TESTS PASSED'); b.close()
