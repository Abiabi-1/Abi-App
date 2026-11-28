from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
def qa_open(pg):
    return pg.frame(name='fDay').evaluate("document.getElementById('qaPanel').classList.contains('open')")
def close_qa(pg):
    pg.evaluate("document.querySelectorAll('.tp-ov,.hr-ov2,.hr-fm,.kt-ov').forEach(e=>e.remove())")
    pg.frame(name='fDay').evaluate("document.getElementById('qaPanel').classList.contains('open')&&document.getElementById('qaTab').click()"); pg.wait_for_timeout(700)
def hold(pg, box, ms=1150, dx=0):
    if box.get('sel'): box=pg.frame(name='fDay').locator(box['sel']).bounding_box()
    x=box['x']+box['width']/2; y=box['y']+box['height']/2
    pg.mouse.move(x,y); pg.mouse.down(); first=150 if dx else ms//2; pg.wait_for_timeout(first)
    if dx: pg.mouse.move(x+dx,y+dx,steps=4)
    pg.wait_for_timeout(ms-first); pg.mouse.up(); pg.wait_for_timeout(500)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for mobile in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
        tag='phone' if mobile else 'PC'
        # moon inside Day End
        fr=pg.frame(name='fDay'); close_qa(pg)
        bx=fr.locator('#countdownWrap').bounding_box(); bx['sel']='#countdownWrap'; chk(tag+' Day End moon found', bx and bx['width']>40, bx)
        hold(pg,bx,200); chk(tag+' short press does not open Quick Add', not qa_open(pg)); chk(tag+' short tap still opens the Time clock', pg.evaluate("!!document.querySelector('.tp-ov')")); close_qa(pg)
        hold(pg,bx,1150); chk(tag+' hold does not also open the Time clock', not pg.evaluate("!!document.querySelector('.tp-ov')")); close_qa(pg)
        hold(pg,bx,1150); chk(tag+' hold on Day End moon opens Quick Add', qa_open(pg))
        close_qa(pg)
        hold(pg,bx,1300,dx=40); chk(tag+' moving cancels the hold', not qa_open(pg))
        # other sections: hub moon
        for sec in ('tasks','dealboard','crm','dashboard','lost','tickets','deals'):
            try: pg.evaluate("hubShow(%r)"%sec)
            except Exception: continue
            pg.wait_for_timeout(1300); close_qa(pg)
            m=pg.locator('#hbMoon'); 
            if not pg.evaluate("document.getElementById('hbMoon').classList.contains('show')"): chk(tag+' moon visible in '+sec, False); continue
            bb=m.bounding_box(); hold(pg,bb,1150)
            chk(tag+' hold on hub moon in '+sec+' opens Day End Quick Add (over the page you are on)', qa_open(pg), pg.evaluate("window.current"))
        # tab when hidden
        pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(800); close_qa(pg)
        pg.evaluate("localStorage.setItem('hub_moon_hide','true')"); pg.wait_for_timeout(1500)
        tb=pg.locator('#hbMoonTab'); vis=pg.evaluate("document.getElementById('hbMoonTab').classList.contains('show')")
        chk(tag+' moon tab shown when hidden', vis)
        if vis:
            hold(pg,tb.bounding_box(),1150); chk(tag+' hold on ☾ tab opens Quick Add', qa_open(pg))
            chk(tag+' hold did not bring the moon back', pg.evaluate("localStorage.getItem('hub_moon_hide')")=='true')
        pg.evaluate("localStorage.setItem('hub_moon_hide','false')")
        # HR lock screen / tools: moon still floats
        pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(1500); close_qa(pg)
        # plain tap still works (double tap hides)
        bb=pg.locator('#hbMoon').bounding_box(); x=bb['x']+bb['width']/2; y=bb['y']+bb['height']/2
        pg.mouse.click(x,y); pg.wait_for_timeout(100); pg.mouse.click(x,y); pg.wait_for_timeout(600)
        chk(tag+' double tap still hides moon and does not open Quick Add', pg.evaluate("localStorage.getItem('hub_moon_hide')")=='true' and not qa_open(pg))
        pg.evaluate("localStorage.setItem('hub_moon_hide','false')")
        ctx.close()
    # ---- copy saved entries (Round 47: no phone numbers / extra numbers any more – notes + deal only) ----
    ctx=b.new_context(viewport={'width':1200,'height':900},permissions=['clipboard-read','clipboard-write'])
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
    fr=pg.frame(name='fDay'); s=fr.locator('.hour-block.is-now .section[data-section=tasks]').first
    s.locator('[data-f=number]').first.scroll_into_view_if_needed()
    s.locator('[data-f=number]').first.fill('https://app.hubspot.com/contacts/1/deal/7905511'); s.locator('[data-f=deal]').first.fill('Copy Cafe'); s.locator('[data-f=notes]').first.fill('main note')
    s.locator('[data-add]').first.click(); pg.wait_for_timeout(800)
    ent=fr.locator('.hour-block.is-now .entry').first
    def clip(sel):
        fr.evaluate("document.querySelectorAll('.hour-block.is-now .entry')[0].classList.add('cp-open')")
        ent.hover(); ent.locator(sel).first.click(force=True); pg.wait_for_timeout(300); return pg.evaluate("navigator.clipboard.readText()")
    t=clip('.cp-chip[data-cp=notes]'); chk('saved entry: Notes chip copies the note', 'main note' in t and '960' not in t, repr(t))
    t=clip('.cp-chip[data-cp=all]'); chk('saved entry: Everything copies deal + note, no number', 'Copy Cafe' in t and 'main note' in t and '7905511' not in t, repr(t))
    ctx.close()
    chk('no page errors', not errs, errs[:2])
print('ALL OK' if ok else 'SOME FAILED')
