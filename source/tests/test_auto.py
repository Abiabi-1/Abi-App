import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (390,1280):
        ctx=b.new_context(viewport={'width':w,'height':850})
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:','data:','about:','blob:')) else r.abort())
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/crm-app/dist/index.html'); pg.wait_for_timeout(1200)
        def ok(c,m):
            print(('PASS ' if c else 'FAIL ')+f'w{w} '+m); assert c,m
        pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(400)
        ok(pg.locator('#tkFolders .tk-fm').count()==2,'folders bar has Folders + Automations buttons')
        pg.locator('[data-a=fmanage]').click(); pg.wait_for_timeout(300)
        pg.fill('#auFn','Payments'); pg.click('[data-a=addf]'); pg.wait_for_timeout(200)
        ok('Payments' in pg.locator('#auBody').inner_text(),'folder added')
        pg.click('.au-tabs [data-t=rules]'); pg.wait_for_timeout(150)
        pg.select_option('select[data-a=tpl]','1'); pg.wait_for_timeout(200)
        ok('Paid but no stage' in pg.locator('#auBody').inner_text(),'template rule added')
        pg.locator('.au-card [data-a=edit]').first.click(); pg.wait_for_timeout(200)
        pg.select_option('select[data-p=folder]', label='Payments'); pg.click('[data-a=test]'); pg.wait_for_timeout(200)
        ok(pg.locator('.au-t').count()==1,'test rule shows matches box')
        pg.click('[data-a=save]'); pg.wait_for_timeout(200)
        pg.click('.au-tabs [data-t=nr]'); pg.fill('[data-s=nrValue]','12'); pg.select_option('[data-s=nrUnit]','hours'); pg.wait_for_timeout(100)
        st=pg.evaluate("hubRules.settings()"); ok(st['nrValue']==12 and st['nrUnit']=='hours','No response time saved')
        # no overflow in popup
        ov=pg.evaluate("(()=>{const p=document.querySelector('.kt-pop');return p.scrollWidth<=p.clientWidth+1})()"); ok(ov,'popup has no horizontal overflow')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        pg.evaluate("hubRules.runAll({force:true,silent:true})"); pg.wait_for_timeout(200)
        ok(w<=820 or pg.locator('#tkFolders .tk-fo',has_text='Payments').count()==1,'custom folder shown in Tasks')
        if w<=820:   # Round 49: on a phone the folders are a pop-down
            ok('Payments' in pg.evaluate("[...document.querySelectorAll('select[data-tkfolder] option')].map(o=>o.textContent).join('|')"),'custom folder in the phone folder pop-down')
            pg.evaluate("(()=>{const s=document.querySelector('select[data-tkfolder]');const o=[...s.options].find(o=>/Payments/.test(o.textContent));s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))})()")
        else: pg.locator('#tkFolders .tk-fo',has_text='Payments').click()
        pg.wait_for_timeout(200)
        ok(pg.evaluate("document.getElementById('tkList').scrollWidth<=document.getElementById('tkList').clientWidth+1"),'folder list no overflow')
        ok(not errs, str(errs)); ctx.close()
    print('ALL AUTOMATION UI TESTS PASSED'); b.close()
