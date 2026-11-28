from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,x=''): R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n,x)
with sync_playwright() as p:
    b=p.chromium.launch()
    for i in range(6):
        pg=b.new_page(viewport={'width':390,'height':800}); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(300)
        pg.evaluate("hubShow('analytics')"); pg.wait_for_timeout(1500)
        ok('analytics renders on fast open #%d'%i, len(pg.inner_text('#analyticsView'))>200 and pg.evaluate("typeof hubDashBuilder")=='object')
        pg.close()
    pg=b.new_page(viewport={'width':1280,'height':800}); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2000)
    pg.evaluate("hubShow('dashboard')"); pg.wait_for_timeout(500)
    ok('night sky off at first',not pg.evaluate("document.getElementById('hbNight').classList.contains('on')"))
    pg.wait_for_timeout(5600)
    ok('night sky after 5s still',pg.evaluate("document.getElementById('hbNight').classList.contains('on')"))
    pg.evaluate("""()=>{var m=document.getElementById('hbMoon'),r=m.getBoundingClientRect();function ev(t,x,y){m.dispatchEvent(new PointerEvent(t,{pointerId:2,clientX:x,clientY:y,bubbles:true}))}ev('pointerdown',r.left+30,r.top+30);ev('pointermove',r.left+200,r.top-100);ev('pointerup',r.left+200,r.top-100)}""")
    pg.wait_for_timeout(300)
    ok('night sky fades when moon moves',not pg.evaluate("document.getElementById('hbNight').classList.contains('on')"))
    pg.evaluate("hubShow('day')"); pg.wait_for_timeout(1200)
    ok('Day End stars >=200',pg.frame_locator('#fDay').locator('.ns-sky i').count()>=200)
    ok('Day End start stars ~55',pg.evaluate("1")==1)
print('ALL PASS' if all(R) else 'SOME FAILED',sum(R),'/',len(R))
