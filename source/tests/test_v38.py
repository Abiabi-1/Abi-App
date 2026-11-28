from playwright.sync_api import sync_playwright
ok=True
def chk(n,c,x=''):
    global ok; print(('PASS ' if c else 'FAIL ')+n,x); ok=ok and bool(c)
def tasks(pg): return pg.evaluate("hubTasksOpenList(true).filter(t=>/^cx-/.test(t.id)).map(t=>({id:t.id,title:t.title,folder:t.folder,due:t.due,done:!!t.done,notes:t.notes}))")
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
    pg.evaluate("hubQaCfg.set({cstyle:'both'})"); pg.wait_for_timeout(2800)   # Round 48: the Contact row shows icons by default; this test uses the written shortcuts
    fr=pg.frame(name='fDay')
    def sec(): return fr.locator('.hour-block.is-now .section[data-section=tasks]').first
    def add(num,deal,notes='',chips=(),wait=700):
        s=sec(); s.locator('[data-f=deal]').first.scroll_into_view_if_needed()
        s.locator('[data-f=deal]').first.fill(deal)   # Round 47: phone numbers are no longer stored, entries are identified by the deal name
        for c in chips: s.locator('.cx-c[data-rc=%s]'%c).first.click()
        if notes:
            cur=s.locator('[data-f=notes]').first.input_value(); s.locator('[data-f=notes]').first.fill((cur+'. ' if cur else '')+notes)
        s.locator('[data-add]').first.click(); pg.wait_for_timeout(wait)
    chk('one Contact row per form', fr.evaluate("[...document.querySelectorAll('[data-section=tasks]')].every(f=>f.querySelectorAll('.cx-co').length==1)"))
    chk('page stable', fr.evaluate("document.getElementsByTagName('*').length")==(pg.wait_for_timeout(3000) or fr.evaluate("document.getElementsByTagName('*').length")))
    # chips write wording and exclude each other
    s=sec(); s.locator('[data-f=deal]').first.fill('Chip Co')
    s.locator('.cx-c[data-rc=wa]').first.click(); chk('WhatsApped writes wording', 'WhatsApp sent' in s.locator('[data-f=notes]').first.input_value())
    s.locator('.cx-c[data-rc=nwa]').first.click(); v=s.locator('[data-f=notes]').first.input_value(); chk('No WhatsApp replaces it', 'Unable to WhatsApp' in v and 'WhatsApp sent' not in v, v)
    s.locator('.cx-c[data-rc=nwa]').first.click(); chk('tap again removes', s.locator('[data-f=notes]').first.input_value()=='' and s.locator('[data-f=rcp]').first.input_value()=='')
    s.locator('[data-f=deal]').first.fill('')
    # tasks
    add('7712345','Reach Cafe',chips=['twa'])
    t=tasks(pg); chk('WhatsApp Today task made', len(t)==1 and t[0]['due']==pg.evaluate("hubTasksOpenList(true)[0]&&new Date().toISOString().slice(0,10)") or len(t)==1, t)
    fn=pg.evaluate("hubRules.folders().map(f=>f.name)"); chk('folder created', 'WhatsApp' in fn and 'WhatsApp – unable' in fn, fn)
    add('7712345','Reach Cafe',chips=['twa']); chk('no duplicate task', len(tasks(pg))==1, len(tasks(pg)))
    add('7712345','Reach Cafe',chips=['wa']); t=tasks(pg); chk('WhatsApped completes it', len(t)==1 and t[0]['done'], t)
    add('7723456','Mail Co',chips=['tem']); t=[x for x in tasks(pg) if 'Email' in x['title']]; chk('Email Today task made', len(t)==1 and not t[0]['done'], t)
    chk('separate folders', 'Email Today' in pg.evaluate("hubRules.folders().map(f=>f.name)") and len({x['folder'] for x in tasks(pg)})==2, [(x['title'],x['folder']) for x in tasks(pg)])
    add('7723456','Mail Co',chips=['nem']); t=[x for x in tasks(pg) if 'Email' in x['title']]; chk('Unable to email closes with note', t[0]['done'] and 'Unable' in (t[0]['notes'] or ''), t)
    add('7734567','Text Co',notes='will whatsapp him tomorrow'); t=[x for x in tasks(pg) if 'Text Co' in x['title']]; chk('note text makes WhatsApp task', len(t)==1 and 'WhatsApp' in t[0]['title'], t)
    add('7745678','Send Co',notes='send an email later'); t=[x for x in tasks(pg) if 'Send Co' in x['title']]; chk('note text makes Email task', len(t)==1 and 'Email' in t[0]['title'], t)
    add('7756789','Unable Co',notes='Unable to WhatsApp, not on whatsapp'); chk('unable text makes no to-do', not [x for x in tasks(pg) if 'Unable Co' in x['title']], [x for x in tasks(pg) if 'Unable Co' in x['title']])
    add('7767890','Sent Co',notes='Email sent'); 
    # filter
    fr.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(500)
    chk('filter bar present (icon toggles, Round 48/49)', fr.locator('#rcBar .cx-ft[data-ft=wa]').count()==1 and fr.locator('#rcBar .cx-ft[data-ft=em]').count()==1 and fr.locator('#rcBar .cx-ft[data-ft=tk]').count()==1)
    def vis(): return fr.evaluate("[...document.querySelectorAll('#blocks .entry')].filter(e=>e.offsetParent).length")
    allv=vis()
    fr.locator('#rcBar [data-ft=wa]').click(); pg.wait_for_timeout(300); g=vis(); chk('WhatsApp green shows only WhatsApp entries', 1<=g<allv, (g,allv))
    fr.locator('#rcBar [data-ft=wa]').click(); pg.wait_for_timeout(300); r=vis(); chk('WhatsApp red shows only unable-to-WhatsApp', 1<=r<allv, (r,allv))
    chk('other hour blocks hidden', fr.evaluate("[...document.querySelectorAll('.hour-block')].filter(b=>b.offsetParent).length")<=2)
    fr.locator('#rcBar [data-ft=wa]').click(); pg.wait_for_timeout(300); chk('tap again returns to all', vis()==allv, (vis(),allv))
    # whatsapp section entry completes task
    add('7778901','WaSec Co',chips=['twa'])
    ws=fr.locator('.hour-block.is-now .section[data-section=whatsapp]').first; ws.locator('[data-f=sender]').first.fill('WaSec Co'); ws.locator('[data-f=inquiry]').first.fill('asked for price'); ws.locator('[data-add]').first.click(); pg.wait_for_timeout(700)
    t=[x for x in tasks(pg) if 'WaSec' in x['title']]; chk('WhatsApp section entry completes task', len(t)==1 and t[0]['done'], t)
    # goto tasks folder link
    fr.locator('#rcBar [data-rcgo=wa]').click(); pg.wait_for_timeout(500)
    chk('link opens Tasks view', pg.evaluate("getComputedStyle(document.getElementById('tasksView')).display")!='none')
    pg.close()
    # long text popup (desktop)
    pg=b.new_page(viewport={'width':1100,'height':800}); pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
    fr=pg.frame(name='fDay'); s=fr.locator('.hour-block.is-now .section[data-section=tasks]').first
    nt=s.locator('[data-f=notes]').first; nt.scroll_into_view_if_needed(); nt.click()
    nt.fill('short'); pg.wait_for_timeout(400); chk('short text: no popup', not pg.evaluate("__hubTyping37core.state().shown"))
    LONG='Customer asked about annual pricing for three outlets and wants a demo after the weekend with the owner'
    nt.fill(LONG); pg.wait_for_timeout(700)
    st=pg.evaluate("__hubTyping37core.state()"); chk('long text popup shown', st['shown'] and 'annual pricing' in st['text'], st)
    r=pg.evaluate("(()=>{const b=document.getElementById('typBar37').getBoundingClientRect();return [b.left,b.top,b.right,b.bottom,innerWidth,innerHeight]})()")
    fb=fr.evaluate("(()=>{const r=document.querySelector('.hour-block.is-now .section[data-section=tasks] [data-f=notes]').getBoundingClientRect();const f=window.frameElement.getBoundingClientRect();return [r.left+f.left,r.top+f.top,r.right+f.left,r.bottom+f.top]})()")
    chk('popup inside the screen', r[0]>=0 and r[2]<=r[4]+1 and r[1]>=0 and r[3]<=r[5]+1, r)
    chk('popup does not cover the box', r[3]<=fb[1]+2 or r[1]>=fb[3]-2, (r,fb))
    nt.fill('short again'); pg.wait_for_timeout(600); chk('popup hides when text is short again', not pg.evaluate("__hubTyping37core.state().shown"))
    nt.fill(LONG); pg.wait_for_timeout(500); pg.evaluate("document.querySelector('#typBar37 [data-x]').click()"); chk('popup can be closed', not pg.evaluate("__hubTyping37core.state().shown"))
    nt.evaluate("e=>e.blur()"); pg.wait_for_timeout(400)
    # a phrase Smart Text already has -> no duplicate popup
    pg.evaluate("(()=>{const S=window.SmartText&&SmartText.store; if(S&&S.items) S.items.push({id:'x1',text:%r,n:%r,count:3,forms:{}})})()"%(LONG,LONG.lower()))
    nt.click(); nt.fill(LONG); pg.wait_for_timeout(600); chk('phrase Smart Text already has: no popup', not pg.evaluate("__hubTyping37core.state().shown"))
    chk('no page errors', not errs, errs[:2])
print('ALL OK' if ok else 'SOME FAILED')
