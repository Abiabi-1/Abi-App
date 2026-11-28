import json
from playwright.sync_api import sync_playwright
from datetime import date
k=date.today().isoformat()
seed=json.dumps([{"id":"a1","ts":1,"day":k,"deal":"Cafe A","plan":"Starter","billing":"Monthly","price":"39","number":"7771111"},{"id":"a2","ts":2,"day":k,"deal":"Shop B","plan":"Professional","billing":"Annual","price":"584"}])
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (390,1280):
        ctx=b.new_context(viewport={'width':w,'height':850})
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:','data:','about:','blob:')) else r.abort())
        ctx.add_init_script("if(!localStorage.getItem('dealsTracker_v1'))localStorage.setItem('dealsTracker_v1',%s)"%json.dumps(seed))
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('hub_record_off','1')")
        pg.goto('file:///home/claude/crm-app/dist/index.html'); pg.wait_for_timeout(1500)
        def ok(c,m): print(('PASS ' if c else 'FAIL ')+f'w{w} '+m); assert c,m
        pg.evaluate("hubShow('dashboard')"); pg.wait_for_timeout(500)
        pg.click('[data-w=custom]'); pg.wait_for_timeout(200)
        pg.click('[data-w=add]'); pg.wait_for_timeout(200)
        pg.fill('[data-k=title]','Won revenue by plan'); pg.select_option('[data-k=source]','won'); pg.select_option('[data-k=measure]','sum'); pg.select_option('[data-k=group]','plan'); pg.click('[data-shape=bars]')
        pg.click('[data-x=save]'); pg.wait_for_timeout(400)
        ok(pg.locator('.dbw',has_text='Won revenue by plan').count()==1,'widget added')
        ok(pg.evaluate("JSON.parse(localStorage.getItem('dash_v1')).widgets.length")==1,'widget stored')
        pg.locator('.db-tile').first.locator('.dbw-eye').click(); pg.wait_for_timeout(200)
        ok(len(json.loads(pg.evaluate("localStorage.getItem('dash_v1')"))['hidden'])==1,'tile hidden saved')
        pg.click('[data-w=custom]'); pg.wait_for_timeout(300)
        ok(pg.locator('.dbw-eye').count()==0,'edit mode off')
        pg.locator('.dbw .dbw-b').first.click(); pg.wait_for_timeout(300)
        ok(pg.locator('.kt-list').count()>=1,'bar press opens detail list')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        pg.select_option('[data-w=period]','month'); pg.wait_for_timeout(300)
        ok(pg.locator('.dbw').count()==1,'widget survives re-render')
        ok(pg.evaluate("document.getElementById('dashView').scrollWidth<=document.getElementById('dashView').clientWidth+1"),'no horizontal overflow')
        ok(not errs,str(errs)); ctx.close()
    print('ALL DASH BUILDER TESTS PASSED'); b.close()
