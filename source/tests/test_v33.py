import datetime
from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800}); pg.add_init_script(open('/home/claude/crm-app/tests/seed47.js').read()); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(3000)
    fr=pg.frame(name='fDay'); sec=fr.locator('.hour-block.is-now .section[data-section=tasks]')
    pg.clock.run_for(1000)
    chk('note chips drawn', sec.locator('.qn-chip').count()>=6, sec.locator('.qn-chip').count())
    ch=sec.locator('.qn-chip:not([data-qnadd])').first; tx=ch.inner_text(); ch.click(); chk('chip fills notes', sec.locator('[data-f=notes]').first.input_value()==tx or tx.startswith('[SIGNUP]'), tx)
    # use last details
    sec.locator('[data-f=number]').first.fill('https://app.hubspot.com/contacts/1/deal/101'); pg.clock.run_for(700)
    chk('use-last button', sec.locator('.dp-use').count()==1)
    sec.locator('.dp-use').click(); pg.clock.run_for(300)
    chk('use-last fills deal+stage', sec.locator('[data-f=deal]').first.input_value()!='' and sec.locator('[data-f=stage]').first.input_value()!='', sec.locator('[data-f=deal]').first.input_value())
    # time-aware note
    n0=pg.evaluate("JSON.parse(localStorage.getItem('followTasks_v1')).tasks.length")
    sec.locator('[data-f=number]').first.fill('7665544'); sec.locator('[data-f=deal]').first.fill('TimeCo'); sec.locator('[data-f=notes]').first.fill('call tomorrow at 3pm')
    sec.locator('[data-add],.add-btn,button[type=submit]').first.click(); pg.clock.run_for(1200)
    t=pg.evaluate("JSON.parse(localStorage.getItem('followTasks_v1')).tasks.filter(t=>t.id.startsWith('tp-')).map(t=>t.due+' '+t.time)")
    chk('note -> task with date/time', t==['2026-11-22 15:00'], t)
    # screens
    pg.evaluate("hubEff2.today()"); chk('today opens', pg.locator('.ef-box').count()==1 and pg.locator('.ef-bar').count()>=1); pg.locator('[data-e2=close]').click()
    pg.evaluate("hubEff2.insights()"); chk('insights svg', pg.locator('.ef-box svg rect').count()>=14); 
    chk('month report', 'Month-end' in pg.evaluate("hubEff2.monthReport()")); pg.locator('[data-e2=close]').click()
    # queue with seeded follow-up
    k=pg.evaluate("hubDeals.deals().list[0].key"); pg.evaluate("hubDeals.setFollow(%r,'2026-11-20','')"%k)
    pg.evaluate("hubEff2.queue()"); chk('queue opens', 'Call-back queue' in pg.locator('.ef-h b').inner_text())
    pg.locator('[data-e2=out][data-o=noans]').click(); pg.clock.run_for(200)
    f=pg.evaluate("hubDeals.deals().list.filter(d=>d.key==%r)[0].meta.follow"%k); chk('no-answer snoozes to tomorrow', f=='2026-11-22', f)
    pg.evaluate("hubEff2.timeline(%r)"%k); chk('timeline', pg.locator('.ef-box .ef-row').count()>=1); pg.locator('[data-e2=close]').click()
    chk('health fn', pg.evaluate("['r','y','g'].includes(hubEff2.health(hubDeals.deals().list[0]))"))
    chk('tools entries', pg.evaluate("hubToolsItems.filter(i=>['Today','Call-back queue','Insights'].includes(i.label)).length")==3)
    # shortcut
    pg.keyboard.press('Alt+t'); chk('Alt+T opens Today', pg.locator('.ef-h b',has_text='Today').count()==1)
    chk('no page errors', not errs, errs); b.close()
print('ALL OK' if ok else 'SOME FAILED')
