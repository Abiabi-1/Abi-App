import json, re
from playwright.sync_api import sync_playwright
ok = True; errs = []
def chk(n, c, x=''):
    global ok; print(('PASS ' if c else 'FAIL ') + n, x); ok = ok and bool(c)

TODAY = __import__('datetime').date.today().isoformat()
SEED = {
 'dayEndReport_v6': {'v': 6, 'days': {TODAY: {'shiftStart': '09:00', 'shiftEnd': '21:00', 'hours': {'10:00': {
     'tasks': [{'number': '', 'deal': 'Zed Cafe', 'notes': 'call 7771234 mail someone@example.test wants price', 'phones': ['7775678'], 'stage': 'Demo Completed'}],
     'calls': [{'number': '7771234', 'deal': 'Ali Shop', 'notes': 'asked about 12,500 plan'}], 'whatsapp': [{'number': '999 5678', 'deal': 'Hi'}], 'tickets': [], 'other': []}}}}},
 'dealsTracker_v1': [{'id': 'a1', 'day': TODAY, 'number': '7771234', 'email': 'someone@example.test', 'deal': 'Zed Cafe', 'notes': 'x 999 5678 y', 'phones': ['999 5678']}],
 'crm_v1': {'v': 1, 'contacts': {'c1': {'id': 'c1', 'phones': ['7771234'], 'first': 'Ali', 'emails': ['someone@example.test']}}, 'tasks': {}, 'notes': {}, 'acts': {}, 'ignored': []},
 'tickets_v1': {'v': 1, 'tickets': [{'id': 't1', 'no': 1, 'subject': 'Printer', 'contact': 'Ali', 'number': '7771234', 'email': 'someone@example.test', 'desc': 'call 7771234', 'notes': []}]},
 'lostDeals_v1': {'v': 1, 'list': [{'id': 'l1', 'deal': 'Old Co', 'number': '7771234', 'email': 'someone@example.test', 'reason': 'price 7771234'}]},
}
PHONE = re.compile(r'(?<![\d,.])\+?\d[\d \-().]{6,}\d(?![\d,])')
EMAIL = re.compile(r'[\w.+-]+@[\w-]+\.[\w.]+')

with sync_playwright() as p:
    b = p.chromium.launch()
    for mobile in (False, True):
        t = 'phone' if mobile else 'PC'
        ctx = b.new_context(viewport={'width': 390, 'height': 760} if mobile else {'width': 1200, 'height': 800}, has_touch=mobile, is_mobile=mobile)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        init = "if(!localStorage.getItem('__seeded')){" + ";".join("localStorage.setItem(%s,%s)" % (json.dumps(k), json.dumps(json.dumps(v))) for k, v in SEED.items()) + ";localStorage.setItem('__seeded','1')}"
        pg.add_init_script(init)
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(4000)
        # ---- storage clean
        raw = pg.evaluate("Object.keys(localStorage).filter(k=>k!=='__seeded').map(k=>k+'='+localStorage.getItem(k)).join('\\n')")
        bad = [l[:80] for l in raw.split('\n') if EMAIL.search(l) or re.search(r'(?<![\d,.A-Za-z_-])(\+?960[ -]?)?\d{3}[ -]?\d{4}(?![\d,])', l.split('=', 1)[-1]) and 'hub_cloud' not in l]
        bad = [x for x in bad if not x.startswith(('hub_', 'cloud', 'sb', 'supabase'))]
        chk(t + ' storage has no phone/email', not bad, bad[:3])
        chk(t + ' contacts erased', pg.evaluate("JSON.parse(localStorage.getItem('crm_v1')).contacts && Object.keys(JSON.parse(localStorage.getItem('crm_v1')).contacts).length")==0)
        chk(t + ' kept deal + notes', 'Zed Cafe' in raw and 'wants price' in raw and '12,500' in raw)
        # ---- nav
        chk(t + ' no Contacts tab', pg.evaluate("![...document.querySelectorAll('#bar .tab')].some(b=>/contact/i.test(b.textContent))"))
        views = ['day', 'dashboard', 'analytics', 'deals', 'dealboard', 'lost', 'tickets', 'tasks']
        for v in views:
            try: pg.evaluate("hubShow('%s')" % v)
            except Exception as e: chk(t + ' show ' + v, False, str(e)[:80]); continue
            pg.wait_for_timeout(600)
            txt = pg.evaluate("document.body.innerText")
            ph = [m.group(0) for m in PHONE.finditer(txt) if not re.match(r'^\d{4}-\d{2}-\d{2}', m.group(0)) and not re.match(r'^[\d:]+$', m.group(0))]
            ph = [x for x in ph if len(re.sub(r'\D', '', x)) >= 7 and not re.search(r'\d{1,2}:\d{2}', x)]
            em = EMAIL.findall(txt)
            chk(t + ' view ' + v + ' no phone/email text', not ph and not em, (ph[:3], em[:2]))
            hr = pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>/^(tel:|mailto:|https?:\\/\\/wa\\.me\\/\\d)/i.test(h))")
            chk(t + ' view ' + v + ' no tel/mail/wa links', not hr, hr[:2])
        pg.evaluate("hubShow('crm')"); pg.wait_for_timeout(500)
        chk(t + " hubShow('crm') does not show a contacts page", pg.evaluate("getComputedStyle(document.getElementById('crmView')).display")=='none')
        # ---- frames
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(800)
        fr = pg.frame(name='fDay')
        chk(t + ' Day End: HubSpot link box', fr.evaluate("!!document.querySelector('[data-f=number][placeholder*=HubSpot i]')"))
        chk(t + ' Day End: open button', fr.evaluate("!!document.querySelector('.input-row [data-openlink]')"))
        chk(t + ' Day End: no phone inputs', fr.evaluate("!document.querySelector('input[type=tel],.phone-row,[data-addphone]')"))
        fb = fr.evaluate("[...document.querySelectorAll('input,textarea')].map(i=>(i.placeholder||'')).filter(x=>/phone|e-?mail|mobile/i.test(x))")
        chk(t + ' Day End: no phone/email placeholders', not fb, fb)
        # add an entry with a link + phone in the notes
        fr.evaluate("""()=>{const s=document.querySelector('.section[data-section=tasks]');
          s.querySelector('[data-f=number]').value='https://app.hubspot.com/contacts/123456/deal/987654';
          s.querySelector('[data-f=deal]').value='Link Test Co';
          const n=s.querySelector('[data-f=notes]'); n.value='ring 7779999 or someone@example.test, 12,500 plan'; s.querySelector('[data-add]').click();}""")
        pg.wait_for_timeout(700)
        st = pg.evaluate("localStorage.getItem('dayEndReport_v6')")
        chk(t + ' new entry keeps link + deal', 'deal/987654' in st and 'Link Test Co' in st)
        chk(t + ' new entry notes cleaned', '7779999' not in st and 'someone@example.test' not in st and '12,500' in st)
        # ---- Won Deals frame
        pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(800)
        fd = pg.frame(name='fDeals')
        chk(t + ' Won Deals: link box + open button', fd.evaluate("!!document.querySelector('#fNumber')&&/HubSpot/i.test(document.querySelector('#fNumber').placeholder)&&!!document.querySelector('#openLinkBtn')"))
        vis = fd.evaluate("['fEmail','qEmail'].map(i=>{const e=document.getElementById(i);return !e||e.type==='hidden'||e.offsetParent===null})")
        chk(t + ' Won Deals: no email box', all(vis), vis)
        # ---- Ctrl+K = normal search only
        pg.evaluate("document.activeElement&&document.activeElement.blur&&document.activeElement.blur()")
        if not mobile:
            pg.keyboard.press('Control+k'); pg.wait_for_timeout(700)
            chk(t + ' Ctrl+K opens normal search', pg.evaluate("!!document.querySelector('#gsQ,.hs-ov,.hs-box,[data-hs]')||!!document.querySelector('input[placeholder^=\"Search\"]')"))
            chk(t + ' Ctrl+K does NOT open jump pop-up', pg.evaluate("!document.querySelector('.b3-q')"))
            pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            pg.keyboard.press('Alt+j'); pg.wait_for_timeout(500)
            chk(t + ' Alt+J opens jump pop-up (themed)', pg.evaluate("!!document.querySelector('.b3-q')"))
            pg.evaluate("document.querySelector('.ef-ov')&&document.querySelector('.ef-ov').remove()")
        # ---- Settings → Privacy
        pg.evaluate("hubSettings.open('priv')"); pg.wait_for_timeout(500)
        chk(t + ' settings has Privacy group', pg.evaluate("[...document.querySelectorAll('.st6-nav button')].some(b=>b.textContent.trim()==='Privacy')"))
        chk(t + ' settings Privacy shows switches', pg.evaluate("document.querySelectorAll('.st6-main [data-sw^=\"priv|\"]').length")==2)
        chk(t + ' Split double numbers is gone', pg.evaluate("!/Split double/i.test(document.querySelector('.st6-main').textContent)"))
        pg.evaluate("document.querySelector('[data-act=privscan]').click()"); pg.wait_for_timeout(400)
        chk(t + ' Privacy scan reports clean', pg.evaluate("/Nothing found/.test(document.querySelector('.st6-main').textContent)"))
        pg.evaluate("hubSettings.close()")
        # ---- Templates row default
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(800)
        def tplvis(): return fr.evaluate("[...document.querySelectorAll('.q39-tpl,.qn-tpl')].filter(e=>e.offsetParent!==null).length")
        chk(t + ' Templates row hidden by default', tplvis() == 0, tplvis())
        pg.evaluate("hubQaCfg.set({rows:{tpl:true}})"); pg.wait_for_timeout(3200)
        chk(t + ' Templates row back when switched on', tplvis() > 0, tplvis())
        pg.evaluate("hubQaCfg.set({rows:{tpl:false}})"); pg.wait_for_timeout(3200)
        chk(t + ' Templates row hidden again', tplvis() == 0)
        ctx.close()
    chk('no page errors', not errs, errs[:4])
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
