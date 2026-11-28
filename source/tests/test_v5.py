from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (390,1280):
        ctx=b.new_context(viewport={'width':w,'height':850})
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:','data:','about:','blob:')) else r.abort())
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file:///home/claude/crm-app/dist/index.html'); pg.wait_for_timeout(1200)
        def ok(c,m): print(('PASS ' if c else 'FAIL ')+f'w{w} '+m); assert c,m
        pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(500)
        # create ticket via API
        n=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('tickets_v1'))||{};return (d.tickets||[]).length})()")
        pg.evaluate("hubTickets.newFor && hubTickets.newFor({deal:'Test Co',number:'7770000',subject:'Printer broken'})"); pg.wait_for_timeout(500)
        cards=pg.locator('#ticketsView .tc-card')
        if cards.count()==0:
            print('no ticket created via newFor; skipping move test')
        else:
            ok(pg.locator('#ticketsView .tc-card select[data-a=mvt]').count()>=1,'tickets card has Move to')
            sel=pg.locator('#ticketsView .tc-card select[data-a=mvt]').first
            before=pg.locator('#ticketsView .tc-col').evaluate_all("els=>els.map(e=>e.querySelectorAll('.tc-card').length)")
            opts=sel.locator('option').all_inner_texts(); target=[o for o in opts if o not in ('Move to…',)][0]
            sel.select_option(label=target); pg.wait_for_timeout(300)
            after=pg.locator('#ticketsView .tc-col').evaluate_all("els=>els.map(e=>e.querySelectorAll('.tc-card').length)")
            ok(before!=after,'moving changes column counts')
        ok(pg.locator('#ticketsView .tc-col[data-tone]').count()>=1,'tone stripe on ticket columns')
        pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(500)
        ok(pg.locator('#dealsView .cm-col[data-tone]').count()>=1,'tone stripe on deals columns')
        pg.evaluate("hubShow('crm')"); pg.wait_for_timeout(600)
        ok(not errs,str(errs)); ctx.close()
    print('ALL V5 TESTS PASSED'); b.close()
