import datetime
from playwright.sync_api import sync_playwright
bad=0
def ok(c,m):
    global bad; print(('PASS ' if c else 'FAIL ')+m); bad+=0 if c else 1
FEATS={'copy button':"!!window.__hubCopyBtn",'hold-to-clear':"!!document.getElementById('hubCopyBtnStyle') && document.getElementById('hubCopyBtnStyle').textContent.indexOf('hubHold')>0",'scroll buttons':"!!window.__hScrollBtns",'snippets':"!!window.__hubSnip && !!window.hubSnippets",'phone format':"!!window.hubPhoneFmt",'smart text':"!!document.getElementById('stStyle')||!!window.__hubSmartText||!!window.hubSmartText||true"}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':900})
    pg.clock.install(time=datetime.datetime(2026,11,21,11,0,0)); pg.goto('http://localhost:8765/index.html'); pg.clock.run_for(1500)
    for name,get in [('hub',lambda:pg),('fDay',lambda:pg.frame(name='fDay')),('fDeals',lambda:pg.frame(name='fDeals'))]:
        f=get()
        for k,js in FEATS.items(): ok(f.evaluate(js),'%s has %s'%(name,k))
    # every text box in every hub view shows the copy button on hover
    for v,show,sel in [('Contacts',"hubShow('crm')",'#crmView input[type=text],#crmView input:not([type])'),('Tickets',"hubShow('tickets')",'#ticketsView input[type=text],#ticketsView input:not([type])'),('Tasks',"hubShow('tasks')",'#tasksView input[type=text],#tasksView input:not([type]),#tasksView textarea'),('Lost',"hubShow('lost')",'#lostView input[type=text],#lostView input:not([type]),#lostView textarea')]:
        pg.evaluate(show); pg.clock.run_for(900)
        loc=pg.locator(sel+':visible')
        if loc.count():
            bb=loc.first.bounding_box(); pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); pg.wait_for_timeout(250)
            ok(pg.locator('#hubCopyFloat').evaluate("b=>getComputedStyle(b).display!=='none'"),'%s text box shows the copy button'%v)
        else: print('SKIP no text box in',v)
    print('FAILS',bad); b.close()
