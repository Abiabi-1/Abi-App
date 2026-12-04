import json, re
from playwright.sync_api import sync_playwright
ok = True; errs = []
def chk(n, c, x=''):
    global ok; print(('PASS ' if c else 'FAIL ') + n, x); ok = ok and bool(c)
TODAY = __import__('datetime').date.today().isoformat()
SEED = {
 'dayEndReport_v6': {'v': 6, 'days': {TODAY: {'shiftStart': '09:00', 'shiftEnd': '21:00', 'hours': {'10:00': {
     'tasks': [{'number': '', 'deal': 'Zed Cafe', 'notes': 'asked price', 'phones': ['999 5678'], 'stage': 'Demo Completed'}],
     'calls': ['777 1234: asked about the plan', '555 0000: stranger asked something', 'Ali: follow up on invoice'],
     'whatsapp': ['999 5678: sent the brochure'], 'tickets': [], 'other': []}}}}},
 'dealsTracker_v1': [{'id': 'a1', 'day': TODAY, 'number': '888 1111', 'email': 'someone@example.test', 'deal': 'Ali Shop', 'notes': 'won', 'phones': []}],
 'crm_v1': {'v': 1, 'contacts': {'c1': {'id': 'c1', 'phones': ['888 1111'], 'first': 'Ali', 'last': '', 'company': 'Ali Shop', 'emails': ['someone@example.test']}}, 'tasks': {}, 'notes': {}, 'acts': {}, 'ignored': []},
 'tickets_v1': {'v': 1, 'tickets': [{'id': 't1', 'no': 1, 'subject': 'Printer', 'contact': 'Ali', 'number': '888 1111', 'email': 'someone@example.test', 'desc': 'broken', 'notes': [], 'deal': ''}]},
}
_PH = re.compile(r'(?<![\d,.A-Za-z_-])\+?\d[\d \-().]{6,}\d(?![\d,])')
class PHONE:
    @staticmethod
    def search(t):
        for m in _PH.finditer(t):
            if not re.match(r'^\d{4}-\d{2}-\d{2}', m.group(0)): return m
        return None
with sync_playwright() as p:
    b = p.chromium.launch()
    for mobile in (False, True):
        t = 'phone' if mobile else 'PC'
        ctx = b.new_context(viewport={'width': 390, 'height': 760} if mobile else {'width': 1200, 'height': 800}, has_touch=mobile, is_mobile=mobile)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        init = "if(!localStorage.getItem('__seeded')){" + ";".join("localStorage.setItem(%s,%s)" % (json.dumps(k), json.dumps(json.dumps(v))) for k, v in SEED.items()) + ";localStorage.setItem('__seeded','1')}"
        pg.add_init_script(init)
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(4500)
        d = pg.evaluate("JSON.parse(localStorage.getItem('dayEndReport_v6'))")
        h = list(list(d['days'].values())[0]['hours'].values())[0]
        chk(t + ' call with known number -> deal name', h['calls'][0] == 'Zed Cafe: asked about the plan', h['calls'])
        chk(t + ' unknown number: entry kept, number cut', len(h['calls']) == 3 and '555' not in h['calls'][1] and 'stranger asked something' in h['calls'][1], h['calls'])
        chk(t + ' contact name -> deal name in a call', h['calls'][2] == 'Ali Shop: follow up on invoice', h['calls'])
        chk(t + ' whatsapp (number on a second phone) -> deal', h['whatsapp'][0] == 'Zed Cafe: sent the brochure', h['whatsapp'])
        tk = pg.evaluate("JSON.parse(localStorage.getItem('tickets_v1')).tickets[0]")
        chk(t + ' ticket gets the deal, no contact/number/email', tk.get('deal') == 'Ali Shop' and not any(k in tk for k in ('contact', 'number', 'email')), tk)
        raw = pg.evaluate("Object.keys(localStorage).filter(k=>!/^(hub_|cloud|__)/.test(k)).map(k=>localStorage.getItem(k)).join('\\n')")
        chk(t + ' storage has no phone/email', not PHONE.search(raw) and not re.search(r'[\w.+-]+@[\w-]+\.[\w.]+', raw), (PHONE.search(raw) or re.search(r'[\w.+-]+@[\w-]+\.[\w.]+', raw) or ['']) and (PHONE.search(raw).group(0) if PHONE.search(raw) else ''))
        # deal side
        sup = pg.evaluate("hubDeals.support({name:'Zed Cafe'}).map(x=>x.kind+':'+x.text)")
        chk(t + ' deal has support entries', sorted(sup) == ['calls:asked about the plan', 'whatsapp:sent the brochure'], sup)
        key = pg.evaluate("hubDeals.deals().list.filter(d=>d.name==='Zed Cafe')[0].key")
        pg.evaluate("hubShow('dealboard')"); pg.wait_for_timeout(900)
        n_ic = pg.evaluate("document.querySelectorAll('.rx-p .dl-ic.wa').length")
        chk(t + ' deal cards show WhatsApp + Email icons', n_ic > 0 and pg.evaluate("document.querySelectorAll('.rx-p .dl-ic.mail').length") == n_ic, n_ic)
        chk(t + ' icons are not links / not written', pg.evaluate("![...document.querySelectorAll('.rx-p a')].length && ![...document.querySelectorAll('.rx-p .dl-ic')].some(e=>e.textContent.trim())"))
        # tri-state confirmation beneath
        st = pg.evaluate("""(k)=>{const out=[];const get=()=>hubDeals.rxState(k,'wa');out.push(get());hubDeals.rxCycle(k,'wa');out.push(get());hubDeals.rxCycle(k,'wa');out.push(get());hubDeals.rxCycle(k,'wa');out.push(get());return out}""", key)
        chk(t + ' confirm cycles none -> tick -> cross -> none', st == ['', 'y', 'n', ''], st)
        b0 = pg.query_selector('.rx-t[data-k="wa"]')
        chk(t + ' confirm button default not toggled', b0 and b0.get_attribute('data-s') == '')
        if b0:
            bb = b0.bounding_box(); ic = b0.evaluate("e=>e.closest('.rx-p').querySelector('.dl-ic').getBoundingClientRect().bottom")
            chk(t + ' button sits beneath the icon and is small', bb and bb['y'] >= ic - 1 and bb['width'] <= 30 and bb['height'] <= 16, bb)
            b0.scroll_into_view_if_needed(); b0.evaluate('e=>e.click()') if mobile else b0.click(force=True); pg.wait_for_timeout(200)
            chk(t + ' tap -> tick (icon green)', b0.get_attribute('data-s') == 'y' and pg.evaluate("document.querySelector('.rx-t[data-k=\"wa\"]').closest('.rx-p').querySelector('.dl-ic').classList.contains('st-sent')"))
            b0.evaluate('e=>e.click()') if mobile else b0.click(force=True); pg.wait_for_timeout(200)
            chk(t + ' tap again -> cross (icon red)', b0.get_attribute('data-s') == 'n' and pg.evaluate("document.querySelector('.rx-t[data-k=\"wa\"]').closest('.rx-p').querySelector('.dl-ic').classList.contains('st-bad')"))
            b0.evaluate('e=>e.click()') if mobile else b0.click(force=True); pg.wait_for_timeout(200)
            chk(t + ' third tap -> not toggled', b0.get_attribute('data-s') == '')
        ov = pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        chk(t + ' no horizontal overflow (deal board)', ov)
        # record page
        pg.evaluate("hubRecord.open('d', %s)" % json.dumps(key)); pg.wait_for_timeout(900)
        txt = pg.evaluate("document.body.innerText")
        chk(t + ' record timeline shows linked call + WhatsApp', 'asked about the plan' in txt and 'sent the brochure' in txt)
        chk(t + ' record has WhatsApp/Email icons with confirm', pg.evaluate("document.querySelectorAll('.rc-acts .rx-p .rx-t').length") == 2)
        pg.evaluate("hubRecord.close()")
        # Day End entries
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(1200)
        fr = [f for f in pg.frames if 'index' not in f.url and f != pg.main_frame]
        day = pg.frame_locator('#fDay')
        n_tk = pg.evaluate("document.getElementById('fDay').contentDocument.querySelectorAll('.entry-mkw .entry-tk').length")
        chk(t + ' Day End entries: confirm under both icons', n_tk >= 2 and n_tk % 2 == 0, n_tk)
        st0 = pg.evaluate("[...document.getElementById('fDay').contentDocument.querySelectorAll('.entry-tk')].every(b=>b.getAttribute('data-s')==='')")
        chk(t + ' Day End confirm default not toggled', st0)
        pg.evaluate("document.getElementById('fDay').contentDocument.querySelector('.entry-tk[data-tk=\"wa\"]').click()"); pg.wait_for_timeout(500)
        v1 = pg.evaluate("document.getElementById('fDay').contentDocument.querySelector('.entry-tk[data-tk=\"wa\"]').getAttribute('data-s')")
        pg.evaluate("document.getElementById('fDay').contentDocument.querySelector('.entry-tk[data-tk=\"wa\"]').click()"); pg.wait_for_timeout(500)
        v2 = pg.evaluate("document.getElementById('fDay').contentDocument.querySelector('.entry-tk[data-tk=\"wa\"]').getAttribute('data-s')")
        pg.evaluate("document.getElementById('fDay').contentDocument.querySelector('.entry-tk[data-tk=\"wa\"]').click()"); pg.wait_for_timeout(500)
        v3 = pg.evaluate("document.getElementById('fDay').contentDocument.querySelector('.entry-tk[data-tk=\"wa\"]').getAttribute('data-s')")
        chk(t + ' Day End confirm tick / cross / none', (v1, v2, v3) == ('y', 'n', ''), (v1, v2, v3))
        # Contact row in the Day End form
        cx = pg.evaluate("(()=>{const d=document.getElementById('fDay').contentDocument;const r=d.querySelector('.cx-co');return r?{pairs:r.querySelectorAll('.cx-pr').length,tk:r.querySelectorAll('.cx-tk').length,chipsHidden:getComputedStyle(r.querySelector('.cx-chips')).display==='none'}:null})()")
        chk(t + ' Contact row = 2 icons with confirm, written chips hidden by default', cx and cx['pairs'] == 2 and cx['tk'] == 2 and cx['chipsHidden'], cx)
        res = pg.evaluate("""(()=>{const d=document.getElementById('fDay').contentDocument;const f=d.querySelector('[data-section="tasks"]');const nt=f.querySelector('[data-f="notes"]');const tk=f.querySelector('.cx-tk[data-ch="wa"]');tk.click();const a=[tk.getAttribute('data-s'),nt.value,f.querySelector('[data-f="rcp"]').value];tk.click();a.push(tk.getAttribute('data-s'),nt.value,f.querySelector('[data-f="rcp"]').value);tk.click();a.push(tk.getAttribute('data-s'),nt.value,f.querySelector('[data-f="rcp"]').value);return a})()""")
        chk(t + ' Contact icon: tick = WhatsApp sent, cross = Unable, off = clear', res[0] == 'y' and 'WhatsApp sent' in res[1] and res[2] == 'wa' and res[3] == 'n' and 'Unable to WhatsApp' in res[4] and res[5] == 'nwa' and res[6] == '' and res[8] == '', res)
        # settings
        pg.evaluate("hubQaCfg.set({cstyle:'text'})"); pg.wait_for_timeout(2900)
        vis = pg.evaluate("(()=>{const d=document.getElementById('fDay').contentDocument;const r=d.querySelector('.cx-co');return [getComputedStyle(r.querySelector('.cx-chips')).display,getComputedStyle(r.querySelector('.cx-pairs')).display]})()")
        chk(t + ' setting Written: chips back, icons hidden', vis[0] != 'none' and vis[1] == 'none', vis)
        pg.evaluate("hubQaCfg.set({cstyle:'both'})"); pg.wait_for_timeout(2900)
        vis = pg.evaluate("(()=>{const d=document.getElementById('fDay').contentDocument;const r=d.querySelector('.cx-co');return [getComputedStyle(r.querySelector('.cx-chips')).display,getComputedStyle(r.querySelector('.cx-pairs')).display]})()")
        chk(t + ' setting Both shows both', vis[0] != 'none' and vis[1] != 'none', vis)
        pg.evaluate("hubQaCfg.set({cstyle:'icons'})")
        # call outcome everywhere off
        pg.evaluate("hubQaCfg.set({rows:{outcome:false}}); hubFeat.set('calltile', false)"); pg.wait_for_timeout(2900)
        r2 = pg.evaluate("(()=>{const d=document.getElementById('fDay').contentDocument;const o=d.querySelector('.hc-oc');return [o?getComputedStyle(o).display:'none', document.querySelectorAll('.hc-tile').length?getComputedStyle(document.querySelector('.hc-tile')).display:'none']})()")
        chk(t + ' call outcome row + tile fully off', r2 == ['none', 'none'], r2)
        pg.evaluate("hubQaCfg.set({rows:{outcome:true}}); hubFeat.set('calltile', true)"); pg.wait_for_timeout(2900)
        r3 = pg.evaluate("(()=>{const d=document.getElementById('fDay').contentDocument;const o=d.querySelector('.hc-oc');return o?getComputedStyle(o).display:'missing'})()")
        chk(t + ' call outcome back on', r3 not in ('none', 'missing'), r3)
        pg.evaluate("hubQaCfg.set({maxOut:3}); "); pg.wait_for_timeout(2900)
        r4 = pg.evaluate("(()=>{const d=document.getElementById('fDay').contentDocument;return [...d.querySelector('.hc-oc').querySelectorAll('.hc-o')].filter(b=>getComputedStyle(b).display!=='none').length})()")
        chk(t + ' shortcuts shown per row limit', r4 == 3, r4)
        pg.evaluate("hubQaCfg.set({maxOut:0})")
        # settings page has the controls
        pg.evaluate("hubSettings.open()"); pg.wait_for_timeout(700)
        stt = pg.evaluate("[...document.querySelectorAll('.st6-main')].map(e=>e.textContent).join(' ')")
        chk(t + ' Settings shows Call outcome switch + contact style', 'Call outcome shortcuts' in stt and 'Contact buttons' in stt and 'Shortcuts shown per row' in stt)
        pg.evaluate("hubSettings.close()")
        ctx.close()
    # ---- sync: remembered keys / setup button
    for mobile in (False, True):
        t = 'phone' if mobile else 'PC'
        ctx = b.new_context(viewport={'width': 390, 'height': 760} if mobile else {'width': 1200, 'height': 800}, has_touch=mobile, is_mobile=mobile)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/config.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body='window.CLOUD_CONFIG={url:"",anonKey:""};'))
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
        pill = pg.evaluate("(()=>{const p=document.getElementById('cloudPill');if(!p)return null;const r=p.getBoundingClientRect();return {t:p.textContent.trim(),w:r.width,h:r.height,vis:r.width>0&&r.height>0&&getComputedStyle(p).display!=='none'}})()")
        if mobile:   # Round 49: on a phone the Sync button lives in the side menu header (and the dock's Menu icon shows its status dot)
            pg.evaluate("hubNav.open()"); pg.wait_for_timeout(500)
            pill = pg.evaluate("(()=>{const p=document.querySelector('.nv-sy');if(!p)return null;const r=p.getBoundingClientRect();return {t:p.textContent.trim(),w:r.width,h:r.height,vis:r.width>0&&r.height>0}})()")
        chk(t + ' blank config: a Sync button is shown', pill and pill['vis'] and 'Sync' in pill['t'], pill)
        chk(t + ' no login screen without keys', pg.evaluate("!document.querySelector('#cloudLogin.on, #cloudLogin .cl-card')") or not pg.evaluate("!!document.querySelector('#cloudLogin .cl-card') && getComputedStyle(document.querySelector('#cloudLogin')).display!=='none'"))
        pg.click('.nv-sy' if mobile else '#cloudPill'); pg.wait_for_timeout(500)
        chk(t + ' Sync button opens the key dialog', pg.evaluate("!!document.getElementById('clCfgUrl') && !!document.getElementById('clCfgKey')"))
        pg.fill('#clCfgUrl', 'https://abcd.supabase.co'); pg.fill('#clCfgKey', 'x' * 40)
        with pg.expect_navigation():
            pg.evaluate("[...document.querySelectorAll('#cloudLogin button')].filter(b=>/save|connect/i.test(b.textContent))[0].click()")
        pg.wait_for_timeout(2000)
        mem = pg.evaluate("localStorage.getItem('hub_cloud_cfg_v1')")
        chk(t + ' keys remembered on this browser', mem and 'abcd.supabase.co' in mem, mem)
        chk(t + ' after reload the login screen is offered', pg.evaluate("!!document.getElementById('cloudLogin') && !document.getElementById('clCfgUrl')"))
        ctx.close()
    b.close()
chk('no page errors', not errs, errs[:3])
print('ALL OK' if ok else 'SOME FAILED')
