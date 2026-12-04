import datetime
from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(open('/home/claude/crm-app/tests/seed47.js').read()); pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(3000)
    fr=pg.frame(name='fDay'); sec=fr.locator('.hour-block.is-now .section[data-section=tasks]')
    # stage auto-pick
    st=sec.locator('[data-f=stage]').first
    # Round 47: matched by HubSpot link (seeded Won Deal 'Seed Cafe', stage Closed Won All) instead of a phone number
    sec.locator('[data-f=number]').first.fill('https://app.hubspot.com/contacts/1/deal/101'); pg.clock.run_for(700)
    chk('stage auto by link', st.input_value()=='Closed Won All', st.input_value())
    chk('duplicate hint', sec.locator('.dp-hint').count()==1)
    # smart paste: link kept, phone + e-mail dropped, name goes to the deal box
    sec.locator('[data-f=number]').first.fill(''); sec.locator('[data-f=deal]').first.fill('')
    sec.locator('[data-f=number]').first.evaluate("el=>{const d=new DataTransfer();d.setData('text','Zed Cafe https://app.hubspot.com/contacts/1/deal/555 7771234 someone@example.test');el.focus();el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))}")
    pg.clock.run_for(500)
    nv=sec.locator('[data-f=number]').first.input_value(); dv=sec.locator('[data-f=deal]').first.input_value()
    chk('smart paste keeps only the link', nv.endswith('/deal/555') and '7771234' not in nv, nv)
    chk('smart paste name goes to deal box', dv=='Zed Cafe' and '7771234' not in dv and '@' not in dv, dv)
    chk('no e-mail box', sec.locator('[data-f=email]').count()==0)
    # dashboard
    pg.evaluate("hubEff.dashboard()"); chk('dashboard opens', pg.locator('.ef-box').count()==1)
    chk('goals bars', pg.locator('.ef-bar').count()==2)
    pg.locator('[data-ef=gsave]').click(); chk('goals save', 'day' in pg.evaluate("localStorage.getItem('hub_goals_v1')"))
    pg.locator('[data-ef=close]').click()
    chk('summary text', 'summary' in pg.evaluate("hubEff.summary('week')"))
    # backups
    pg.clock.run_for(7000); chk('auto backup', len(pg.evaluate("hubAutoBackups.list()"))>=1)
    # offline pill
    pg.context.set_offline(True); pg.evaluate("window.dispatchEvent(new Event('offline'))"); chk('offline pill', pg.locator('#efOff').count()==1)
    pg.context.set_offline(False); pg.evaluate("window.dispatchEvent(new Event('online'))"); chk('online removes pill', pg.locator('#efOff').count()==0)
    # tools menu entries
    chk('tools items', pg.evaluate("hubToolsItems.filter(i=>/Follow-ups|Weekly|automatic backup|Voice/.test(typeof i.label=='function'?i.label():i.label)).length")==4)
    # automation templates + folder enter
    pg.evaluate("hubAuto.folders()"); pg.locator('#auFn').fill('Zeta'); pg.keyboard.press('Enter')
    chk('folder via Enter', 'Zeta' in pg.evaluate("hubRules.folders().map(f=>f.name)"))
    chk('more templates', pg.evaluate("hubRules.templates().length")>=18)
    chk('no page errors', not errs, errs)
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
