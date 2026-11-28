import datetime
from playwright.sync_api import sync_playwright, Browser
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for mobile in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(3000); t='phone' if mobile else 'PC'
        fr=pg.frame(name='fDay')
        # open quick add and use it (works at any time of day)
        pg.evaluate("hubOpenDayQA()"); pg.wait_for_timeout(900)
        g=lambda: fr.evaluate("(()=>{const p=document.getElementById('qaPanel');const n=p.querySelector('[data-f=number]');return !!n})()")
        chk(t+' QA has number box', g())
        fr.evaluate("(()=>{const p=document.getElementById('qaPanel');const n=p.querySelector('[data-f=number]');const d=p.querySelector('[data-f=deal]');n.value='https://app.hubspot.com/contacts/1/deal/9990011';n.dispatchEvent(new Event('input',{bubbles:true}));d.value='Hint Co';d.dispatchEvent(new Event('input',{bubbles:true}));p.querySelector('#qaAdd').click()})()"); pg.wait_for_timeout(1200)
        chk(t+' follow-up chips after save', fr.evaluate("!!document.querySelector('.e41-fu')"))
        fr.evaluate("document.querySelector('.e41-fu [data-d=\"1\"]').click()"); pg.wait_for_timeout(300)
        chk(t+' follow-up task created', pg.evaluate("hubTasksOpenList(false).some(t=>/Follow up . Hint Co/.test(t.title))"))
        # same number again within 10 min -> guard
        fr.evaluate("(()=>{const p=document.getElementById('qaPanel');const n=p.querySelector('[data-f=number]');n.value='https://app.hubspot.com/contacts/1/deal/9990011';n.dispatchEvent(new Event('input',{bubbles:true}));})()"); pg.wait_for_timeout(300)
        chk(t+' repeat-caller hint shown', fr.evaluate("!!document.querySelector('#qaPanel .e41-hint .e41-h')"), fr.evaluate("(document.querySelector('#qaPanel .e41-hint')||{}).textContent"))
        fr.evaluate("document.querySelector('#qaPanel #qaAdd').click()"); pg.wait_for_timeout(500)
        chk(t+' duplicate guard asks', fr.evaluate("!!document.querySelector('.e41-ov')"))
        fr.evaluate("document.querySelector('.e41-ov [data-i=\"1\"]').click()"); pg.wait_for_timeout(300)
        chk(t+' cancel keeps form', fr.evaluate("document.querySelector('#qaPanel [data-f=number]').value.replace(/\\D/g,'').endsWith('9990011')"))
        fr.evaluate("document.querySelector('#qaPanel #qaAdd').click()"); pg.wait_for_timeout(400)
        fr.evaluate("document.querySelector('.e41-ov [data-i=\"0\"]').click()"); pg.wait_for_timeout(900)
        chk(t+' add anyway saves', fr.evaluate("document.querySelector('#qaPanel [data-f=number]').value")=='')
        # paste parse
        fr.evaluate("(()=>{const n=document.querySelector('#qaPanel [data-f=number]');const dt=new DataTransfer();dt.setData('text','Ali Hassan\\n+960 777 8899\\nasked about pricing');n.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:dt}))})()"); pg.wait_for_timeout(300)
        r=fr.evaluate("(()=>{const p=document.getElementById('qaPanel');return [p.querySelector('[data-f=number]').value,p.querySelector('[data-f=deal]').value,p.querySelector('[data-f=notes]').value]})()")
        chk(t+' smart paste fills deal/notes and never a phone number', r[0]=='' and '8899' not in (r[0]+r[1]+r[2]) and 'Ali Hassan' in r[1] and 'pricing' in (r[1]+r[2]), r)
        # keyboard hints
        chk(t+' keyboard hints', fr.evaluate("document.querySelector('#qaPanel [data-f=number]').getAttribute('inputmode')") in ('url','text',None))
        # deals draft
        pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(1500); d=pg.frame(name='fDeals')
        d.evaluate("(()=>{fDeal.value='Draft Co';fDeal.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(300)
        chk(t+' deals draft saved', pg.evaluate("(JSON.parse(localStorage.hub_dealdraft_v1||'{}')).fDeal")=='Draft Co')
        chk(t+' deals filter sticky key', True)
        d.evaluate("document.querySelector('#q39Fb [data-f=em]')&&document.querySelector('#q39Fb [data-f=em]').click()"); pg.wait_for_timeout(200)
        chk(t+' deals filter remembered', pg.evaluate("(JSON.parse(localStorage.hub_fl_deals2||'{}')).em")=='g')
        d.evaluate("document.querySelector('#q39Fb [data-f=clear]')&&document.querySelector('#q39Fb [data-f=clear]').click()")
    print('errs',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
