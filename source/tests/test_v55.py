import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
res = []
def check(n, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + ((' - ' + str(extra)) if extra and not ok else ''))
B = 'https://app.hubspot.com/contacts/1234567/deal/98765432100'
today = '2026-11-25'
seed = {'days': {today: {'hours': {'09:00': {'tasks': [
  {'number': B + '?taskId=111', 'deal': 'Alpha Cafe', 'notes': 'sent details', 'stage': 'Demo', 'at': 1764060000000},
  {'number': B + '?taskid=222&x=1', 'deal': 'Alpha Cafe', 'notes': 'followed up', 'stage': 'Demo', 'at': 1764063600000}], 'calls': [], 'whatsapp': []}}}}}
with sync_playwright() as p:
    b = p.chromium.launch()
    for tag, vp, kw in (('PC', {'width': 1200, 'height': 800}, {}), ('PHONE', {'width': 390, 'height': 800}, {'is_mobile': True, 'has_touch': True})):
        ctx = b.new_context(viewport=vp, **kw); pg = ctx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("if(!localStorage.getItem('__seeded55')){localStorage.setItem('__seeded55','1');localStorage.setItem('hub_rem_dismiss','x');localStorage.setItem('hub_backup_snooze','99999999999999');localStorage.setItem('dayEndReport_v6',%s);}" % json.dumps(json.dumps(seed)))
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(3000)
        # unit cases
        cases = [(B + '?taskId=123', B), (B + '?taskid=1', B), (B + '?TASKID=1&a=b', B), (B + '?a=1&taskId=9', B + '?a=1'), (B + '?task_id=5', B), (B, B), ('notes text https://x.com/a?taskId=4 more', 'notes text https://x.com/a more'), ('hello', 'hello')]
        ok = all(pg.evaluate("([a])=>hubLink.clean(a)", [a]) == w for a, w in cases)
        check(tag + ' clean(): all cases', ok, [pg.evaluate("([a])=>hubLink.clean(a)", [a]) for a, w in cases])
        check(tag + ' same(): slash/http/www/other query/taskId ignored', pg.evaluate("([b])=>hubLink.same(b+'?taskId=1','http://www.'+b.replace('https://','')+'/?eschref=x#y')", [B]))
        check(tag + ' same(): different deal ids differ', not pg.evaluate("([b])=>hubLink.same(b,b.replace('98765432100','98765432101'))", [B]))
        # stored data cleaned by the one-time pass
        raw = pg.evaluate("localStorage.getItem('dayEndReport_v6')")
        check(tag + ' saved data: no taskid left', 'taskid' not in raw.lower() and B in raw, raw[:200])
        # deals: one deal, one link
        n = pg.evaluate("hubDeals.deals().list.filter(d=>d.name==='Alpha Cafe').length"); lk = pg.evaluate("(hubDeals.deals().list.find(d=>d.name==='Alpha Cafe')||{}).links")
        check(tag + ' deals: one deal with one clean link', n == 1 and lk == [B], (n, lk))
        # later saves are cleaned
        pg.evaluate("([b])=>localStorage.setItem('deals_v1',JSON.stringify({manual:[{id:'m1',name:'Beta',number:b+'?taskId=77',stage:'Demo',ts:1}]}))", [B + '2'])
        check(tag + ' later save is cleaned', 'taskid' not in pg.evaluate("localStorage.getItem('deals_v1')").lower())
        # Day End Quick Add: typing and pasting
        pg.evaluate("hubShow('day')"); pg.wait_for_timeout(500)
        pg.evaluate("window.hubOpenDayQA&&window.hubOpenDayQA()"); pg.wait_for_timeout(1000)
        fr = pg.frame(name='fDay'); num = fr.locator('#qaForm [data-f=number]').first
        num.click(); num.fill(''); num.press_sequentially(B + '/?taskId=555', delay=2); pg.wait_for_timeout(1800)
        v = num.input_value()
        check(tag + ' Quick Add: typed link loses ?taskId (%r)' % v, 'taskid' not in v.lower())
        num.fill(''); fr.evaluate("(s)=>{const n=document.querySelector(s);n.focus();const dt=new DataTransfer();dt.setData('text','%s?taskId=999');n.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true}));n.value='%s?taskId=999';n.dispatchEvent(new Event('input',{bubbles:true}))}" % (B, B), '#qaForm [data-f=number]'); pg.wait_for_timeout(500)
        v = num.input_value()
        check(tag + ' Quick Add: pasted link cleaned (%r)' % v, v == B)
        # Use last details for the same deal with another task id and trailing slash
        num.fill(''); num.press_sequentially(B + '/?taskId=31337', delay=2); pg.wait_for_timeout(1800)
        hint = fr.locator('#qaForm .dp-hint:visible, .dp-hint:visible').first
        txt = hint.inner_text() if hint.count() else ''
        check(tag + ' Use last details shown for same deal, different task id (%r)' % txt[:60], 'Alpha Cafe' in txt and 'Use last details' in txt)
        # Seen N× line
        seen = fr.evaluate("(()=>{const h=document.querySelector('.e41-hint .e41-h');return h?h.textContent:''})()")
        check(tag + ' Seen N× line shown (%r)' % seen, 'Seen' in seen and '2' in seen)
        # entry form (not Quick Add)
        other = fr.locator('[data-section="tasks"] [data-f=number]:visible').first
        if other.count():
            fr.evaluate("(B)=>{const n=document.querySelector('[data-section=\"tasks\"] [data-f=number]');n.value=B+'?taskId=4242';n.dispatchEvent(new Event('input',{bubbles:true}))}", B); pg.wait_for_timeout(900)
            check(tag + ' normal entry link box cleaned', 'taskid' not in other.input_value().lower(), other.input_value())
        check(tag + ' no page errors', not errs, errs[:2])
        ctx.close()
    b.close()
print('%d/%d passed' % (sum(res), len(res))); sys.exit(0 if all(res) else 1)
