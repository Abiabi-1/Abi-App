import datetime, json
from playwright.sync_api import sync_playwright
ok=True; errs=[]
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
def key(): d=datetime.date.today(); return d.isoformat()
with sync_playwright() as p:
    b=p.chromium.launch()
    for mobile in (False,True):
        t='phone' if mobile else 'PC'
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(3000)
        fr=pg.frame(name='fDay')
        # ---- split double numbers
        pg.evaluate("""(k)=>{const o=JSON.parse(localStorage.getItem('dayEndReport_v6')||'{"v":6,"days":{}}');o.days=o.days||{};const d=o.days[k]=o.days[k]||{hours:{}};
          d.hours['10:00']={tasks:[{number:'7771234 / 7775678',deal:'Two Co',notes:'a',stage:'Demo'},{number:'7771111, 7772222',deal:'Comma Co'},{number:'77733447775566',deal:'Joined Co'},{number:'+960 777 9999',deal:'Single Co'},{number:'7778888',deal:'Has Extra',phones:['7779999']}],calls:[],whatsapp:[],tickets:[],other:[]};
          localStorage.setItem('dayEndReport_v6',JSON.stringify(o))}""", key())
        sc=pg.evaluate("hubSplitNums.scan().map(x=>[x.deal,x.first,x.phones])")
        chk(t+' scan finds the 3 double entries only', len(sc)==3 and {x[0] for x in sc}=={'Two Co','Comma Co','Joined Co'}, sc)
        chk(t+' unit: separators', pg.evaluate("[hubSplitNums.split('777 1234 & 999 5678'),hubSplitNums.split('+960 777 1234'),hubSplitNums.split('7771234'),hubSplitNums.split('+9607771234 +9607775678')].map(x=>x?x.length:0)")==[2,0,0,2])
        n=pg.evaluate("hubSplitNums.apply()"); pg.wait_for_timeout(2500)
        res=pg.evaluate("(k)=>{const h=JSON.parse(localStorage.getItem('dayEndReport_v6')).days[k].hours['10:00'].tasks;return h.map(e=>[e.deal,e.number,e.phones||[]])}", key())
        chk(t+' split applied: first stays, second becomes an extra number of the same entry', n==3 and res[0][1].replace('-','').replace('+960','').endswith('7771234') and any('7775678' in x.replace('-','') for x in res[0][2]) and res[0][0]=='Two Co', res)
        chk(t+' existing extra numbers kept, single untouched', res[4][2]==['7779999'] and res[3][1].endswith('9999'), res[3:])
        chk(t+' scan is clean afterwards', pg.evaluate("hubSplitNums.scan().length")==0)
        chk(t+' a restore point was saved first', pg.evaluate("hubSafety.list().some(s=>/splitting double/i.test(s.label))"))
        # history now finds either number
        fr=pg.frame(name='fDay'); pg.evaluate("hubOpenDayQA()"); pg.wait_for_timeout(1500)
        # ---- 'Use last details' bar is inline (never over the text boxes)
        num=pg.evaluate("(()=>{const L=hubDeals.deals().list.filter(d=>(d.numbers||[])[0]);return L.length?L[0].numbers[0]:null})()")
        chk(t+' have a saved deal number to test with', bool(num), num)
        RECTS="(()=>{const f=document.querySelector('#qaPanel');const h=f.querySelector('.dp-hint');if(!h)return null;const hb=h.getBoundingClientRect();const o=[...f.querySelectorAll('input,textarea,select')].filter(i=>i.offsetParent).some(i=>{const b=i.getBoundingClientRect();return !(b.right<=hb.left||hb.right<=b.left||b.bottom<=hb.top||hb.bottom<=b.top)});return {pos:getComputedStyle(h).position,over:o,cls:h.className,w:hb.width}})()"
        SETN="(n)=>{const x=document.querySelector('#qaPanel [data-f=number]');x.focus();x.value='';x.dispatchEvent(new Event('input',{bubbles:true}));x.value=n;x.dispatchEvent(new Event('input',{bubbles:true}))}"
        fr.evaluate(SETN, num); pg.wait_for_timeout(1300)
        r=fr.evaluate(RECTS); chk(t+' bar appears inline (static, covers no box)', r and r['pos']=='static' and not r['over'], r)
        inrows=fr.evaluate("(()=>{const h=document.querySelector('#qaPanel .dp-hint');return !!h&&!!h.nextElementSibling&&/hc-oc|cx-co|qn-tpl/.test(h.nextElementSibling.className)})()")
        chk(t+' ...in the rows zone (just above Call outcome / Contact)', inrows)
        pg.evaluate("hubQaCfg.set({last:'under'})"); pg.wait_for_timeout(300); fr.evaluate("document.querySelectorAll('.dp-hint').forEach(h=>h.remove())"); fr.evaluate(SETN, num); pg.wait_for_timeout(1300)
        r=fr.evaluate(RECTS); chk(t+' option: right under the box (still no cover)', r and r['pos']=='static' and not r['over'], r)
        pg.evaluate("hubQaCfg.set({last:'float'})"); pg.wait_for_timeout(300); fr.evaluate("document.querySelectorAll('.dp-hint').forEach(h=>h.remove())"); fr.evaluate(SETN, num); pg.wait_for_timeout(1300)
        r=fr.evaluate(RECTS); chk(t+' option: floating (old) still available', r and r['pos']=='fixed', r)
        pg.evaluate("hubQaCfg.set({last:'rows'})")
        # ---- typing preview: beside the box, proportional, only when Smart Text has nothing
        fr.evaluate("(()=>{const x=document.querySelector('#qaPanel [data-f=number]');x.value='';x.dispatchEvent(new Event('input',{bubbles:true}));document.querySelectorAll('.dp-hint').forEach(h=>h.remove())})()")
        LONG='zzqx wholly unmatched sentence that goes on and on and on for a good while to be long enough'
        TYPE="(t)=>{const x=document.querySelector('#qaPanel [data-f=notes]');x.focus();x.value=t;x.dispatchEvent(new Event('input',{bubbles:true}))}"
        fr.evaluate(TYPE, LONG); pg.wait_for_timeout(900)
        GEO="(()=>{const bar=document.getElementById('typBar37');if(!bar||bar.style.display==='none')return null;const f=document.getElementById('fDay').getBoundingClientRect();const x=document.getElementById('fDay').contentDocument.querySelector('#qaPanel [data-f=notes]').getBoundingClientRect();const r=bar.getBoundingClientRect();return {bw:Math.round(r.width),fw:Math.round(x.width),bTop:Math.round(r.top),fBottom:Math.round(f.top+x.bottom),fTop:Math.round(f.top+x.top),bBottom:Math.round(r.bottom),h:Math.round(r.height)}})()"
        g=pg.evaluate(GEO)
        chk(t+' long text: preview is as wide as the box, not a full-width bar', g and g['bw']<=max(g['fw'],280)+2 and g['bw']>=270, g)
        chk(t+' ...under the box (or above only when no room), never over it', g and (g['bTop']>=g['fBottom']-1 or g['bBottom']<=g['fTop']+1), g)
        chk(t+' ...max ~3 lines tall', g and g['h']<=120, g)
        fr.evaluate("(()=>{const x=document.querySelector('#qaPanel [data-f=notes]');x.value='';x.dispatchEvent(new Event('input',{bubbles:true}));x.blur()})()"); pg.wait_for_timeout(500)
        pg.evaluate("hubFeat.set('typing',false)")
        fr.evaluate(TYPE, LONG); pg.wait_for_timeout(700)
        chk(t+' typing preview switch off = no preview', pg.evaluate("(()=>{const b=document.getElementById('typBar37');return !b||b.style.display==='none'})()"))
        pg.evaluate("hubFeat.set('typing',true)")
        fr.evaluate("(()=>{const x=document.querySelector('#qaPanel [data-f=notes]');x.value='';x.dispatchEvent(new Event('input',{bubbles:true}));x.blur()})()")
    b.close()
print('pageerrors',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
