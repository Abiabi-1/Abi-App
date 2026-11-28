import datetime, json
from playwright.sync_api import sync_playwright
ok=True; errs=[]
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch()
    for mobile in (False,True):
        t='phone' if mobile else 'PC'
        ctx=b.new_context(viewport={'width':390,'height':760} if mobile else {'width':1200,'height':800},has_touch=mobile,is_mobile=mobile)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(3000)
        fr=pg.frame(name='fDay')
        # ---- Settings hub
        pg.evaluate("hubSettings.open('qa')"); pg.wait_for_timeout(500)
        chk(t+' settings: 8 groups', pg.evaluate("document.querySelectorAll('.st6-nav button').length")==8)
        for sec in ('qa','feat','tools','menus','sync','auto','look','data'):
            pg.evaluate("hubSettings.open('%s')"%sec); pg.wait_for_timeout(250)
            chk(t+' settings group '+sec+' fits', pg.evaluate("(()=>{const p=document.querySelector('.kt-pop'),m=document.querySelector('.st6-main');return p.scrollWidth<=p.clientWidth+1&&m.scrollWidth<=m.clientWidth+1&&m.innerText.length>40})()"))
        pg.evaluate("hubSettings.close()")
        # ---- tools menu: Settings item, pin, most-used
        pg.evaluate("document.getElementById('hbTools')&&document.getElementById('hbTools').click()"); pg.wait_for_timeout(300)
        labs=lambda: pg.evaluate("[...document.querySelectorAll('#toolsMenu button[data-tl]')].map(b=>b.textContent.trim())")
        L=labs(); chk(t+' tools menu has Settings', any('Settings' in x for x in L), L[:4])
        pg.evaluate("document.getElementById('toolsMenu').classList.remove('open')")
        second=[x for x in L if 'Settings' not in x][3]
        nm=pg.evaluate("(l)=>hubNavCfg.itemLabel(hubToolsItems.filter(i=>hubNavCfg.itemLabel(i)&&l.indexOf(hubNavCfg.itemLabel(i))>=0)[0])", second)
        pg.evaluate("l=>hubToolsCfg.pin(l,true)", nm); pg.evaluate("document.getElementById('hbTools').click()"); pg.wait_for_timeout(300)
        L2=labs(); chk(t+' pinned tool first', nm in L2[0], (nm,L2[:2]))
        pg.evaluate("document.getElementById('toolsMenu').classList.remove('open')"); pg.evaluate("l=>hubToolsCfg.pin(l,false)", nm)
        # ---- feature switch
        pg.evaluate("hubFeat.set('hint',false)"); pg.wait_for_timeout(2800)
        chk(t+' feature off hides call hints', fr.evaluate("getComputedStyle((()=>{const e=document.createElement('div');e.className='hc-hint';e.textContent='x';document.body.appendChild(e);return e})()).display")=='none')
        pg.evaluate("hubFeat.set('hint',true)")
        # ---- quick add rows
        pg.evaluate("hubOpenDayQA()"); pg.wait_for_timeout(1500)
        has=lambda sel: fr.evaluate("(s)=>{const e=document.querySelector('#qaPanel '+s);return !!e&&getComputedStyle(e).display!=='none'&&e.offsetParent!==null}", sel)
        chk(t+' QA rows all there by default', has('.qn-tpl') and has('.hc-oc') and has('.cx-co') and has('.rc-row'))
        pg.evaluate("hubQaCfg.set({rows:{tpl:false}})"); pg.wait_for_timeout(800)
        chk(t+' Templates row can be hidden', not has('.qn-tpl') and has('.hc-oc'))
        pg.evaluate("hubQaCfg.set({rows:{tpl:true}})")
        # outcomes: rename + hide + reorder, applies to every form
        pg.evaluate("(()=>{const c=hubQaCfg.get();c.outcomes.forEach(o=>{if(o.v==='Busy')o.on=false;if(o.v==='No answer')o.l='Not picking up'});const i=c.outcomes.findIndex(o=>o.v==='Voicemail');c.outcomes.unshift(c.outcomes.splice(i,1)[0]);localStorage.setItem('hub_qa_cfg_v1',JSON.stringify(c));window.dispatchEvent(new StorageEvent('storage',{key:'hub_qa_cfg_v1'}))})()"); pg.wait_for_timeout(1500)
        txt=lambda: fr.evaluate("[...document.querySelectorAll('#qaPanel .hc-oc .hc-o')].map(b=>b.textContent+'='+b.dataset.hco)")
        o=txt(); chk(t+' outcome renamed/hidden/reordered in QA', o[0].startswith('Voicemail') and 'Not picking up=No answer' in o and not any('Busy' in x for x in o), o)
        chk(t+' ...and in the Day End hour forms', fr.evaluate("(()=>{const f=document.querySelector('#blocks [data-section=tasks] .hc-oc');return !f||(!/Busy/.test(f.textContent)&&/Not picking up/.test(f.textContent))})()"))
        # contact shortcuts
        pg.evaluate("(()=>{const c=hubQaCfg.get();c.contacts.forEach(o=>{if(o.k==='tem')o.on=false;if(o.k==='wa')o.l='Done WhatsApp'});localStorage.setItem('hub_qa_cfg_v1',JSON.stringify(c));window.dispatchEvent(new StorageEvent('storage',{key:'hub_qa_cfg_v1'}))})()"); pg.wait_for_timeout(1500)
        cc=fr.evaluate("[...document.querySelectorAll('#qaPanel .cx-co .cx-c')].map(b=>b.textContent+'='+b.dataset.rc)")
        chk(t+' contact shortcut renamed + one hidden', 'Done WhatsApp=wa' in cc and not any('=tem' in x for x in cc), cc)
        # a hidden contact is still detected from wording (R38 untouched)
        chk(t+' pencil buttons present', fr.evaluate("!!document.querySelector('#qaPanel [data-qed=outcome]')&&!!document.querySelector('#qaPanel [data-qed=contact]')"))
        fr.evaluate("document.querySelector('#qaPanel [data-qed=contact]').click()"); pg.wait_for_timeout(600)
        chk(t+' pencil opens Settings > Quick Add', pg.evaluate("!!document.querySelector('.st6-main #st6-con')"))
        pg.evaluate("hubSettings.close(); hubQaCfg.reset()"); pg.wait_for_timeout(1200)
        o=txt(); chk(t+' reset restores the originals', len(o)==6 and o[0].startswith('Answered'), o)
        # ---- recents one line + matching
        rr=fr.evaluate("(()=>{const r=document.querySelector('#qaPanel .rc-row');if(!r)return null;const cs=getComputedStyle(r);return [cs.flexWrap,cs.overflowX,r.offsetHeight,r.children.length]})()")
        chk(t+' Recent is one scrolling line', rr and rr[0]=='nowrap' and rr[1]=='auto' and rr[2]<60, rr)
        before=fr.evaluate("document.querySelectorAll('#qaPanel .rc-row .rc-c').length")
        fr.evaluate("(()=>{const d=document.querySelector('#qaPanel [data-f=deal]');d.focus();d.value='zzqq';d.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(700)
        chk(t+' typing filters the Recent row (no matches)', fr.evaluate("document.querySelectorAll('#qaPanel .rc-row .rc-c').length")==0 and fr.evaluate("document.querySelector('#qaPanel .rc-row').textContent.indexOf('Matches')>=0"))
        nm1=fr.evaluate("document.querySelector('#qaPanel .rc-row .rc-c')&&1") 
        fr.evaluate("(()=>{const d=document.querySelector('#qaPanel [data-f=deal]');d.value='';d.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(700)
        chk(t+' clearing brings Recent back', fr.evaluate("document.querySelectorAll('#qaPanel .rc-row .rc-c').length")>=min(before,1))
        chk(t+' no native drop-down on number box', fr.evaluate("!document.querySelector('#qaPanel [data-f=number]').hasAttribute('list')"))
        pg.evaluate("hubQaCfg.set({sugg:'list'})"); pg.wait_for_timeout(2200)
        chk(t+' old drop-down can be turned back on', fr.evaluate("document.querySelector('#qaPanel [data-f=number]').getAttribute('list')=='dpNums'"))
        pg.evaluate("hubQaCfg.set({sugg:'chips'})")
        # ---- hold a type -> scroll to its section in the chosen hour
        fr.evaluate("document.querySelector('#qaPanel [data-f=deal]').value=''")
        info=fr.evaluate("(()=>{const h=document.querySelector('#qaHours [data-hk].active');return h?h.dataset.hk:null})()")
        fr.evaluate("document.querySelector('#blocks .hour-block[data-hk=\"%s\"]').classList.remove('open')"%info)
        hold=lambda ms: fr.evaluate("(ms)=>new Promise(r=>{const b=document.querySelector('#qaTypes [data-type=whatsapp]');const q=b.getBoundingClientRect();const o={bubbles:true,pointerType:'touch',clientX:q.x+q.width/2,clientY:q.y+q.height/2,button:0};b.dispatchEvent(new PointerEvent('pointerdown',o));setTimeout(()=>{const s=document.querySelector('#blocks .section.qa-flash');const out=s?[s.dataset.section,s.closest('.hour-block').dataset.hk,s.closest('.hour-block').classList.contains('open')]:null;b.dispatchEvent(new PointerEvent('pointerup',o));r(out)},ms)})", ms)
        flashed=hold(900); pg.wait_for_timeout(300)
        chk(t+' holding WhatsApp jumps to the WhatsApp section of the hour', flashed and flashed[0]=='whatsapp' and flashed[1]==info and flashed[2], flashed)
        chk(t+' holding did not change the type', fr.evaluate("document.querySelector('#qaTypes .qa-type.active').dataset.type")=='tasks')
        pg.evaluate("hubFeat.set('hold',false)"); fr.evaluate("document.querySelectorAll('#blocks .section.qa-flash').forEach(s=>s.classList.remove('qa-flash'))")
        off=hold(800); chk(t+' hold switch off = no jump', off is None, off); pg.evaluate("hubFeat.set('hold',true)")
        pg.evaluate("document.querySelector('#fDay').contentDocument.getElementById('qaPanel').classList.remove('open')")
    b.close()
print('pageerrors',errs); print('ALL OK' if ok and not errs else 'SOME FAILED')
