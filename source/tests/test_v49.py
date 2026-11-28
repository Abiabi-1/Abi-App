import json, re, datetime
from playwright.sync_api import sync_playwright
ok = True; errs = []
def chk(n, c, x=''):
    global ok; print(('PASS ' if c else 'FAIL ') + n, x); ok = ok and bool(c)
TODAY = datetime.date.today().isoformat(); TOM = (datetime.date.today() + datetime.timedelta(days=1)).isoformat()
LINK = 'https://app.hubspot.com/contacts/123/record/0-3/456'
def E(deal, **k):
    d = {'deal': deal, 'notes': 'n ' + deal}; d.update(k); return d
SEED = {
 'dayEndReport_v6': {'v': 6, 'days': {TODAY: {'shiftStart': '09:00', 'shiftEnd': '21:00', 'hours': {'10:00': {
     'tasks': [E('E1 wa green', wa='g'), E('E2 wa red', wa='r'), E('E3 em green', em='g'), E('E4 wa g em r', wa='g', em='r'),
               E('E5 wa g ticked', wa='g', tk={'wa': 'y'}), E('E6 wa g crossed', wa='g', tk={'wa': 'n'}), E('E7 plain'),
               {'number': LINK, 'deal': 'Zed Cafe', 'notes': 'asked price', 'stage': 'Demo Completed'}],
     'calls': [], 'whatsapp': [], 'tickets': [], 'other': []}}}}},
 'tickets_v1': {'v': 1, 'pipelines': [{'id': 'p1', 'name': 'Support', 'stages': [{'id': 's1', 'name': 'Pending'}, {'id': 's4', 'name': 'Closed all', 'closed': True}]}], 'tickets': [
   {'id': 'a1', 'no': 1, 'pipeline': 'p1', 'stage': 's1', 'subject': 'Demo', 'desc': '', 'deal': '', 'priority': 'Medium', 'category': '', 'source': 'Call', 'created': 1, 'updated': 1, 'notes': [], 'history': []},
   {'id': 'a2', 'no': 2, 'pipeline': 'p1', 'stage': 's1', 'subject': 'Demo/Support for Reach Cafe', 'desc': '', 'deal': '', 'priority': 'Medium', 'category': '', 'source': 'Call', 'created': 1, 'updated': 1, 'notes': [], 'history': []},
   {'id': 'a3', 'no': 3, 'pipeline': 'p1', 'stage': 's1', 'subject': 'AnyDesk support Mail Co', 'desc': '', 'deal': '', 'priority': 'Medium', 'category': '', 'source': 'Call', 'created': 1, 'updated': 1, 'notes': [], 'history': []},
   {'id': 'a4', 'no': 4, 'pipeline': 'p1', 'stage': 's1', 'subject': 'Printer setup at Kebab House', 'desc': '', 'deal': '', 'priority': 'Medium', 'category': '', 'source': 'Call', 'created': 1, 'updated': 1, 'notes': [], 'history': []},
   {'id': 'a5', 'no': 5, 'pipeline': 'p1', 'stage': 's1', 'subject': 'Online training session', 'desc': '', 'deal': '', 'priority': 'Medium', 'category': '', 'source': 'Call', 'created': 1, 'updated': 1, 'notes': [], 'history': []},
   {'id': 'a6', 'no': 6, 'pipeline': 'p1', 'stage': 's1', 'subject': 'Zed Cafe printer broken', 'desc': '', 'deal': '', 'priority': 'Medium', 'category': 'Hardware', 'source': 'Call', 'created': 1, 'updated': 1, 'notes': [], 'history': []}],
   'cats': ['Hardware'], 'pris': ['Low', 'Medium', 'High', 'Urgent'], 'seq': 6},
}
INIT = "if(!localStorage.getItem('__seeded')){" + ";".join("localStorage.setItem(%s,%s)" % (json.dumps(k), json.dumps(json.dumps(v))) for k, v in SEED.items()) + ";localStorage.setItem('__seeded','1')}"
FRAME = "document.getElementById('fDay').contentDocument"
with sync_playwright() as p:
    b = p.chromium.launch()
    for mobile in (False, True):
        t = 'phone ' if mobile else 'PC '
        ctx = b.new_context(viewport={'width': 390, 'height': 780} if mobile else {'width': 1200, 'height': 800}, has_touch=mobile, is_mobile=mobile)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.add_init_script(INIT); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(4500)
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(1200)
        # ---------- Part 1: Day End icon filter, mixing and matching ----------
        def shown():
            return pg.evaluate("[...%s.querySelectorAll('.entry.cx-m')].map(e=>(e.textContent||'').match(/E\\d/)?.[0]).filter(Boolean).sort()" % FRAME)
        def flt(o): pg.evaluate("document.getElementById('fDay').contentWindow.hubReach38.filter(%s)" % json.dumps(o)); pg.wait_for_timeout(250)
        flt({'wa': 'g'}); chk(t + 'WhatsApp green -> green ones', shown() == ['E1', 'E4', 'E5', 'E6'], shown())
        flt({'wa': 'r'}); chk(t + 'WhatsApp red', shown() == ['E2'], shown())
        flt({'em': 'g'}); chk(t + 'Email green', shown() == ['E3'], shown())
        flt({'wa': 'g', 'em': 'r'}); chk(t + 'WhatsApp green + Email red', shown() == ['E4'], shown())
        flt({'tk': 'g'}); chk(t + 'Ticked green', shown() == ['E5'], shown())
        flt({'wa': 'g', 'tk': 'g'}); chk(t + 'WhatsApp green + ticked green', shown() == ['E5'], shown())
        flt({'wa': 'g', 'tk': 'r'}); chk(t + 'WhatsApp green + ticked red', shown() == ['E6'], shown())
        flt({}); chk(t + 'cleared -> filter off', pg.evaluate("!%s.getElementById('blocks').classList.contains('cx-on')" % FRAME))
        icons = pg.evaluate("[...%s.querySelectorAll('#rcBar .cx-ft')].map(b=>b.getAttribute('data-ft'))" % FRAME)
        chk(t + 'filter bar uses icon buttons wa / em / tk', icons[:3] == ['wa', 'em', 'tk'], icons)
        txt = pg.evaluate("%s.getElementById('rcBar').textContent" % FRAME)
        chk(t + 'no written "WhatsApped" wording on the filter buttons', 'WhatsApped' not in txt and 'Emailed' not in txt, txt[:80])
        # click cycle on the icon: off -> green -> red -> off
        pg.evaluate("%s.querySelector('#rcBar .cx-ft[data-ft=wa]').click()" % FRAME); pg.wait_for_timeout(200)
        s1 = pg.evaluate("%s.querySelector('#rcBar .cx-ft[data-ft=wa]').getAttribute('data-s')" % FRAME)
        pg.evaluate("%s.querySelector('#rcBar .cx-ft[data-ft=wa]').click()" % FRAME); pg.wait_for_timeout(200)
        s2 = pg.evaluate("%s.querySelector('#rcBar .cx-ft[data-ft=wa]').getAttribute('data-s')" % FRAME)
        pg.evaluate("%s.querySelector('#rcBar .cx-ft[data-ft=wa]').click()" % FRAME); pg.wait_for_timeout(200)
        s3 = pg.evaluate("%s.querySelector('#rcBar .cx-ft[data-ft=wa]').getAttribute('data-s')" % FRAME)
        chk(t + 'toggle cycles green -> red -> off', (s1, s2, s3) == ('g', 'r', ''), (s1, s2, s3))
        # ---------- ticked entries: no task, and a task that exists is completed ----------
        items = pg.evaluate("hubMsgAuto.items().map(x=>[x.key||x.id||'', !!x.done, x.kind||''])")
        chk(t + 'msg tasks built (no crash)', isinstance(items, list), len(items))
        pg.evaluate("hubMsgAuto.ensure && hubMsgAuto.ensure()"); pg.wait_for_timeout(300)
        tk = pg.evaluate("(JSON.parse(localStorage.getItem('followTasks_v1')||'{}').tasks||[]).map(x=>x.title)")
        chk(t + 'ticked entry (E5) made no task', not any('E5' in x for x in tk), tk)
        # ---------- Part 2: tasks by day ----------
        pg.evaluate("""([a,b])=>{hubTasksAdd({id:'tt-a',title:'Task today',due:a});hubTasksAdd({id:'tt-b',title:'Task tomorrow',due:b})}""", [TODAY, TOM])
        pg.evaluate("hubShow('tasks')"); pg.wait_for_timeout(900)
        n_all = pg.evaluate("document.querySelectorAll('#tkList .tk-card').length")
        chk(t + 'tasks day bar present', pg.evaluate("!!document.querySelector('#tkDays .tk-dp') && document.querySelectorAll('#tkDays .tk-dc').length>3"))
        pg.evaluate("[...document.querySelectorAll('#tkDays .tk-dn .tk-dx')].filter(b=>b.textContent.trim()==='\u203a')[0].click()"); pg.wait_for_timeout(500)
        titles = pg.evaluate("[...document.querySelectorAll('#tkList .tk-title')].map(e=>e.textContent.trim())")
        chk(t + 'next-day arrow shows only tomorrow\'s task', 'Task tomorrow' in titles and 'Task today' not in titles, titles)
        pg.evaluate("document.querySelector('#tkDays .tk-dn .tk-dc').click()"); pg.wait_for_timeout(400)
        titles = pg.evaluate("[...document.querySelectorAll('#tkList .tk-title')].map(e=>e.textContent.trim())")
        chk(t + 'All days shows both', 'Task tomorrow' in titles and 'Task today' in titles, titles)
        # round tick
        chk(t + 'task tick is a circle', pg.evaluate("(()=>{const c=document.querySelector('#tkList .tk-chk');if(!c)return false;const r=c.getBoundingClientRect(),s=getComputedStyle(c);return Math.abs(r.width-r.height)<1.5&&parseFloat(s.borderRadius)>=r.width/2-1})()"))
        # ---------- Part 3: Quick Add anywhere ----------
        for v in ['tasks', 'tickets', 'dealboard', 'lost', 'analytics', 'dashboard']:
            pg.evaluate("hubShow('%s')" % v); pg.wait_for_timeout(500)
            pg.evaluate("hubOpenDayQA()"); pg.wait_for_timeout(1100)
            st = pg.evaluate("""(()=>{const f=document.getElementById('fDay');const d=f.contentDocument;const p=d.getElementById('qaPanel');const r=p.getBoundingClientRect();return {cur:window.current,sheet:f.classList.contains('qa-sheet'),open:p.classList.contains('open'),vis:r.width>200&&r.right>0&&r.left<innerWidth}})()""")
            chk(t + 'Day End Quick Add opens over ' + v, st['sheet'] and st['open'] and st['vis'] and st['cur'] == v, st)
            pg.evaluate("document.getElementById('fDay').contentDocument.getElementById('qaClose').click()"); pg.wait_for_timeout(600)
        # known deal fills link + stage, hint under stage
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(500); pg.evaluate("hubOpenDayQA()"); pg.wait_for_timeout(1200)
        pg.evaluate("""(()=>{const d=%s;const f=d.getElementById('qaForm');const n=f.querySelector('[data-f=deal]');n.value='Zed Cafe';n.dispatchEvent(new Event('input',{bubbles:true}))})()""" % FRAME); pg.wait_for_timeout(900)
        r = pg.evaluate("""(()=>{const d=%s;const f=d.getElementById('qaForm');const l=f.querySelector('[data-f=number]');const s=f.querySelector('[data-f=stage]');const h=f.querySelector('.dp-hint');const sr=f.querySelector('.stage-row');return {link:l&&l.value,stage:s&&s.value,hint:!!h,after:!!(h&&sr&&sr.nextElementSibling===h)}})()""" % FRAME)
        chk(t + 'known deal fills HubSpot link', r['link'] == LINK, r)
        chk(t + 'known deal fills stage', r['stage'] == 'Demo Completed', r)
        chk(t + 'Use last details sits under the stage in Quick Add', r['hint'] and r['after'], r)
        pg.evaluate("document.getElementById('fDay').contentDocument.getElementById('qaClose').click()"); pg.wait_for_timeout(500)
        # hold time
        src = pg.evaluate("document.documentElement.innerHTML.indexOf('hubOpenDayQA')>0")
        ms = pg.evaluate("window.hubMoonHoldMs||0"); chk(t + 'moon hold is 400 ms', ms == 400, ms)
        # ---------- Part 6: ticket types ----------
        pg.evaluate("hubShow('tickets')"); pg.wait_for_timeout(900)
        lab = pg.evaluate("Object.fromEntries(hubTickets.all().map(t=>[t.id,hubTickets.typeLabels(t)]))")
        chk(t + 'plain Demo -> Physical Demo', lab['a1'] == ['Physical Demo'], lab['a1'])
        chk(t + 'demo/support under both', sorted(lab['a2']) == ['Physical Demo', 'Physical Support'], lab['a2'])
        chk(t + 'AnyDesk support', lab['a3'] == ['AnyDesk Support'], lab['a3'])
        chk(t + 'printer setup is one type', lab['a4'] == ['Physical Printer Setup'], lab['a4'])
        chk(t + 'Online training', lab['a5'] == ['Online Training'], lab['a5'])
        chk(t + 'anything else is filed under a main type', len(lab['a6']) >= 1, lab['a6'])
        chk(t + 'ticket linked to deal by name', pg.evaluate("hubTickets.get('a6').deal") == 'Zed Cafe', pg.evaluate("hubTickets.get('a6').deal"))
        chips = pg.evaluate("[...document.querySelectorAll('#ticketsView .tt-row:first-child .tt-chip')].map(b=>b.textContent.trim().replace(/\\s+\\d+$/,''))")
        chk(t + 'type chips', chips[1:] == ['Demo', 'Support', 'Product List', 'Setup', 'Hardware Delivery', 'Printer Setup', 'Training'], chips)
        pg.click("#ticketsView .tt-chip[data-id='ty-support']"); pg.wait_for_timeout(300)
        subs = pg.evaluate("[...document.querySelectorAll('#ticketsView .tt-sub .tt-chip')].map(b=>b.textContent.trim().replace(/\\s+\\d+$/,''))")
        chk(t + 'sub-type chips for Support', subs[1:] == ['Online Support', 'Physical Support', 'AnyDesk Support'], subs)
        pg.click("#ticketsView .tt-sub .tt-chip[data-id='AnyDesk']"); pg.wait_for_timeout(300)
        n = pg.evaluate("document.querySelectorAll('#ticketsView .tc-col:not(.smart) .tc-card').length")
        chk(t + 'AnyDesk Support filter -> 1', n == 1, n)
        pg.click("#ticketsView .tt-chip[data-id='']"); pg.wait_for_timeout(200)
        pg.evaluate("hubTickets.openOld(null)"); pg.wait_for_timeout(300)
        pg.fill(".tc-ov [name=subject]", "Online demo for Foo Bar"); pg.wait_for_timeout(200)
        chk(t + 'type auto-ticks while typing', pg.evaluate("document.querySelector('.tc-ov [name=tt_ty-demo]').checked&&document.querySelector('.tc-ov [name=ts_ty-demo]').value==='Online'"))
        pg.evaluate("document.querySelector('.tc-ov form').requestSubmit()"); pg.wait_for_timeout(300)
        chk(t + 'new ticket saved with its type', pg.evaluate("hubTickets.all().filter(t=>t.subject==='Online demo for Foo Bar')[0].tt[0].s") == 'Online')
        pg.evaluate("hubTickets.editTypes()"); pg.wait_for_timeout(300)
        pg.click(".tc-ov [data-m=tadd]"); pg.wait_for_timeout(300)
        k = pg.evaluate("document.querySelectorAll('.tc-ov .tt-er').length")
        pg.fill(".tc-ov [name=tn%d]" % (k - 1), "Menu Edit"); pg.fill(".tc-ov [name=tr%d]" % (k - 1), "menu edit, edit menu")
        pg.evaluate("document.querySelector('.tc-ov form').requestSubmit()"); pg.wait_for_timeout(300)
        names = pg.evaluate("hubTickets.types().map(x=>x.name)")
        chk(t + 'new type can be added', 'Menu Edit' in names, names)
        nid = pg.evaluate("hubTickets.classify('Please edit menu for the cafe').map(x=>hubTickets.types().filter(y=>y.id===x.t)[0].name)")
        chk(t + 'phrase automation files a new ticket under the new type', nid == ['Menu Edit'], nid)
        # board looks the same as deals
        geo = pg.evaluate("(()=>{const v=document.getElementById('ticketsView');return {dl:v.classList.contains('dl-board'),sw:document.documentElement.scrollWidth,iw:innerWidth}})()")
        chk(t + 'tickets board uses the deals board layout, no sideways page scroll', geo['dl'] and geo['sw'] <= geo['iw'] + 1, geo)
        # ---------- checkbox theme baseline ----------
        pg.evaluate("hubTickets.openOld(null)"); pg.wait_for_timeout(250)
        cb = pg.evaluate("(()=>{const c=document.querySelector('.tc-ov .tt-fr input[type=checkbox]');const s=getComputedStyle(c);return {app:s.appearance||s.webkitAppearance,w:parseFloat(s.width),br:parseFloat(s.borderRadius)}})()")
        chk(t + 'checkbox is themed (no native box)', cb['app'] == 'none' and cb['w'] >= 16, cb)
        pg.evaluate("document.querySelector('.tc-ov [data-x]').click()")
        # ---------- Settings position ----------
        pg.evaluate("document.getElementById('hbTools').click()"); pg.wait_for_timeout(300)
        labels = pg.evaluate("[...document.querySelectorAll('#toolsMenu>button')].map(b=>b.textContent.trim())")
        si = [i for i, x in enumerate(labels) if x.endswith('Settings')]
        chk(t + 'Settings is a single entry at the top of the Tools menu', len(si) == 1 and si[0] <= 6, labels[:8])
        if mobile:
            ci = [i for i, x in enumerate(labels) if 'Colours' in x]
            chk(t + 'Settings sits directly under Colours', ci and si and si[0] == ci[0] + 1, labels[:8])
        else:
            chk(t + 'Settings button in the top bar after Colours', pg.evaluate("(()=>{const p=document.getElementById('hbPal'),s=document.getElementById('hbSettings');return !!(p&&s&&p.nextElementSibling===s)})()"))
        pg.keyboard.press('Escape'); pg.evaluate("document.getElementById('toolsMenu').classList.remove('open')")
        # ---------- navigation bar ----------
        if mobile:
            vis = pg.evaluate("(()=>{const d=document.getElementById('dock49');return !!d&&getComputedStyle(d).display!=='none'&&d.getBoundingClientRect().bottom>=innerHeight-1})()")
            chk(t + 'bottom bar at the bottom', vis)
            chk(t + 'old bottom bar and top bar are gone', pg.evaluate("getComputedStyle(document.getElementById('m41Bar')||document.body).display") != 'flex' and pg.evaluate("getComputedStyle(document.getElementById('bar')).display")=='none')
            ids = pg.evaluate("[...document.querySelectorAll('#dock49 .dk-i')].map(b=>b.getAttribute('data-dk'))")
            chk(t + 'default items end with Search', ids[-1] == 'search' and 'quick' in ids and 'secs' not in ids, ids)
            top = pg.evaluate("[...document.querySelectorAll('#tabScroll .tab')].filter(t=>t.style.display!=='none').map(t=>t.dataset.t)")
            bar = pg.evaluate("[...document.querySelectorAll('#dock49 .dk-sc .dk-i')].map(b=>b.getAttribute('data-dk').replace('sec:',''))")
            chk(t + 'Round 50: every top-bar section is in the bottom bar, same order', top == bar and len(bar) >= 6, (top, bar))
            chk(t + 'Round 50: Quick Add, Menu, Search pinned at the right end', pg.evaluate("[...document.querySelectorAll('#dock49 .dk-pn .dk-i')].map(b=>b.getAttribute('data-dk')).join()") == 'quick,menu,search')
            pg.evaluate("document.querySelector('#dock49 .dk-sc').scrollLeft=9999"); pg.wait_for_timeout(200)
            chk(t + 'Round 50: pinned buttons stay on screen while the sections scroll', pg.evaluate("(()=>{const r=document.querySelector('#dock49 [data-dk=search]').getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=0&&document.documentElement.scrollWidth<=innerWidth})()"))
            pg.evaluate("hubShow('lost')"); pg.wait_for_timeout(500)
            chk(t + 'Round 50: active section scrolled into view', pg.evaluate("(()=>{const a=document.querySelector('#dock49 .dk-sc .dk-i.on'),s=document.querySelector('#dock49 .dk-sc').getBoundingClientRect(),r=a&&a.getBoundingClientRect();return !!a&&r.left>=s.left-2&&r.right<=s.right+2})()"))
            pg.evaluate("hubShow('day')")
            hgt = pg.evaluate("document.getElementById('dock49').getBoundingClientRect().height")
            chk(t + 'bar is bigger than the old 56px bar', hgt >= 64, hgt)
            pg.evaluate("hubDock.set(['sec:tasks','sec:tickets','tool:Today','search'],true)"); pg.wait_for_timeout(300)
            ids = pg.evaluate("[...document.querySelectorAll('#dock49 .dk-i')].map(b=>b.getAttribute('data-dk'))")
            chk(t + 'bar is customizable (sections and tools)', ids == ['sec:tasks', 'sec:tickets', 'tool:Today', 'search'] or ids[:2] == ['sec:tasks', 'sec:tickets'], ids)
            pg.evaluate("hubDock.customize(true)"); pg.wait_for_timeout(400)
            chk(t + 'customise pop-up opens', pg.evaluate("!!document.querySelector('.dk-body .dk-r')"))
            pg.evaluate("document.querySelector('.dk-ft .p').click()"); pg.wait_for_timeout(300)
            pg.evaluate("localStorage.removeItem('hub_dock_phone_v1');hubDock.draw()"); pg.wait_for_timeout(200)
            # drawer
            pg.evaluate("hubNav.open()"); pg.wait_for_timeout(500)
            foot = pg.evaluate("[...document.querySelectorAll('#navDrawer .nv-f button')].map(b=>b.textContent.trim())")
            chk(t + 'side menu footer: Settings (no Customize sections / Search)', any('Settings' in x for x in foot) and not any(('Customize' in x or x == 'Search') for x in foot), foot)
            pg.evaluate("hubNav.close()")
            # stars
            chk(t + 'stars everywhere layer is gone', pg.evaluate("(()=>{const e=document.getElementById('hbSky');return !e||getComputedStyle(e).display==='none'})()"))
            # per-device quick add toggles
            pg.evaluate("hubDevQa.set('outcome', false)"); pg.wait_for_timeout(2800)
            hid = pg.evaluate("(()=>{const e=%s.querySelector('.hc-oc');return !e||getComputedStyle(e).display==='none'})()" % FRAME)
            chk(t + 'Call outcome row can be turned off on the phone alone', hid)
            dev = pg.evaluate("JSON.parse(localStorage.getItem('hub_qa_dev_v1')||'{}')")
            chk(t + 'stored under phone only', 'phone' in dev and 'computer' not in dev, dev)
        else:
            chk(t + 'no bottom bar on the computer', pg.evaluate("(()=>{const d=document.getElementById('dock49');return !d||getComputedStyle(d).display==='none'})()"))
            chk(t + 'top bar still has the tabs', pg.evaluate("document.querySelectorAll('#tabScroll .tab').length>=7"))
            pg.evaluate("hubDock.set(['tool:Today','search'],false)"); pg.wait_for_timeout(300)
            chk(t + 'top bar accepts extra tools (computer)', pg.evaluate("document.querySelectorAll('#dk49pc [data-dk]').length")==2)
            pg.evaluate("localStorage.removeItem('hub_dock_pc_v1');hubDock.draw()")
            pg.evaluate("hubShow('day')"); pg.wait_for_timeout(300)
        ctx.close()
    chk('no page errors', not errs, errs)
    b.close()
print('ALL V49 TESTS PASSED' if ok else 'SOME FAILED')
