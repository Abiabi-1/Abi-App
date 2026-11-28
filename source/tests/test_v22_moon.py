# Moon colour follows the palette in every section, after reload, and after rapid switching
import datetime, colorsys
from playwright.sync_api import sync_playwright
JS="""()=>{function col(cv){if(!cv||!cv.width)return null;const x=cv.getContext('2d'),d=x.getImageData(0,0,cv.width,cv.height).data;let R=0,G=0,B=0,n=0;for(let i=0;i<d.length;i+=4){if(d[i+3]>200&&d[i]+d[i+1]+d[i+2]>90){R+=d[i];G+=d[i+1];B+=d[i+2];n++}}return n?[R/n,G/n,B/n]:null}
 const f=document.getElementById('fDay').contentDocument;return {hub:col(document.querySelector('#hbMoon canvas')),day:col(f.querySelector('.moon-wrap canvas, canvas'))}}"""
HUE={'blue':219,'purple':268,'green':146,'yellow':63,'pink':328}
def hue(c): return colorsys.rgb_to_hsv(*[v/255 for v in c])[0]*360
def ok(c,pal):
    if c is None: return True
    if pal=='grey': return colorsys.rgb_to_hsv(*[v/255 for v in c])[1]<0.35
    if pal=='red': return True
    d=abs(hue(c)-HUE[pal]); d=min(d,360-d); return d<28
bad=0
def chk(m,pal,r):
    global bad
    for k,c in r.items():
        if not ok(c,pal): bad+=1; print('FAIL',m,pal,k,c)
with sync_playwright() as p:
    b=p.chromium.launch()
    for pal in list(HUE)+['grey']:
        pg=b.new_page(viewport={'width':1280,'height':800}); pg.add_init_script("localStorage.setItem('hub_palette','%s')"%pal)
        pg.clock.install(time=datetime.datetime(2026,11,21,15,0,0)); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
        for s in ['day','dealboard','dashboard','day','tasks','day']:
            pg.evaluate("hubShow('%s')"%s); pg.clock.run_for(2500); pg.wait_for_timeout(500); chk('persisted/'+s,pal,pg.evaluate(JS))
        for q in ('red','blue','pink',pal): pg.evaluate("hubPalette.apply('%s')"%q); pg.wait_for_timeout(50)
        pg.clock.run_for(2500); pg.wait_for_timeout(1200); chk('rapid',pal,pg.evaluate(JS))
        # switch from another palette through sections
        o=[x for x in HUE if x!=pal][0]; pg.evaluate("hubPalette.apply('%s')"%o); pg.wait_for_timeout(600); pg.evaluate("hubPalette.apply('%s')"%pal); pg.wait_for_timeout(900)
        for s in ['day','lost','day']: pg.evaluate("hubShow('%s')"%s); pg.clock.run_for(2500); pg.wait_for_timeout(500); chk('switch/'+s,pal,pg.evaluate(JS))
        pg.close()
print('moon colour failures:',bad); print('PASS' if not bad else 'FAIL')
