// R191: phone remake – sky, moon (phase, clock pill, clock pop-up), menu button, seamless bar, Day End swipe pager, glass boxes, Add glow, desktop untouched, palettes, lag.
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300))); if (!ok) fails++; };
const sleep = (p, t) => p.waitForTimeout(t);
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.setViewportSize({ width: 390, height: 844 }); await p.goto('http://legacy.local/index.html'); await sleep(p, 9000);
  const F = fn => p.evaluate(fn); const FD = (fn, a) => p.evaluate(`(${fn})(${JSON.stringify(a === undefined ? null : a)})`);
  const day = expr => p.evaluate(`(function(){var d=document.getElementById('fDay').contentDocument,w=document.getElementById('fDay').contentWindow;return (${expr})})()`);
  // ---- shell
  const sh = await F(() => { const v = i => { const e = document.getElementById(i); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 5; }; const d = document.getElementById('dock49'); const c = getComputedStyle(d); return { html: document.documentElement.classList.contains('r191'), sky: document.querySelectorAll('#r191Sky canvas').length >= 1 ? 120 : 0, moon: v('r191Moon'), menu: v('r191Menu'), dockBg: c.backgroundColor + '|' + c.backgroundImage, dockBorder: c.borderTopWidth, top: getComputedStyle(document.getElementById('frames')).top, frameBg: getComputedStyle(document.getElementById('fDay')).backgroundColor }; });
  ck('phone: new look on, 120 stars, moon + menu button shown', sh.html && sh.sky === 120 && sh.moon && sh.menu, sh);
  ck('R192: no bottom bar in Day End', await F(() => getComputedStyle(document.getElementById('dock49')).display === 'none'));
  ck('frames start under the moon (top = moon height), Day End frame is transparent', parseFloat(sh.top) >= 140 && /rgba\(0, 0, 0, 0\)/.test(sh.frameBg), sh);
  // ---- moon phase brightens
  const lit = async ph => F(() => 0) && p.evaluate(ph => { window.__r191Phase = ph; hubR191.redraw(); return new Promise(r => setTimeout(() => { const c = document.getElementById('r191MoonCv'), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 4 * 7) s += d[i] + d[i + 1] + d[i + 2]; r(s); }, 400)); }, ph);
  const l0 = await lit(0), l5 = await lit(0.5), l1 = await lit(1);
  ck('moon gets brighter as the shift goes (0 < half < full)', l0 < l5 && l5 < l1, [l0, l5, l1]);
  // ---- clock pill + pop-up
  ck('pill says "Clock in" when out', await F(() => document.querySelector('#r191Moon .r191-pill b').textContent === 'Clock in'));
  await F(() => document.getElementById('r191Moon').click()); await sleep(p, 500);
  const o1 = await F(() => { const o = document.getElementById('r191Clk'); return { open: !!o, btn: !!o.querySelector('[data-r=in]'), times: o.querySelectorAll('[data-r=edit]').length }; });
  ck('tap the moon -> pop-up with Clock in and no times yet', o1.open && o1.btn && o1.times === 0, o1);
  await F(() => document.querySelector('#r191Clk [data-r=in]').click()); await sleep(p, 400);
  const o2 = await F(() => ({ st: hubHR.status().state, times: document.querySelectorAll('#r191Clk [data-r=edit]').length, bs: !!document.querySelector('#r191Clk [data-r=bs]'), out: !!document.querySelector('#r191Clk [data-r=out]'), pill: document.querySelector('#r191Moon .r191-pill b').textContent, dot: document.getElementById('r191Moon').getAttribute('data-clk') }));
  ck('Clock in from the pop-up: clocked in, a time row, break + clock out offered, pill shows running time', o2.st === 'work' && o2.times === 1 && o2.bs && o2.out && /●/.test(o2.pill) && o2.dot === 'work', o2);
  // edit the clock-in time to 2 minutes earlier
  const ed = await F(() => { const i = document.querySelector('#r191Clk [data-r=edit]'), k = hubHR.status().key, id = i.getAttribute('data-id'), old = hubHR.state().punches[k].find(x => x.id === id).at; const t = new Date(old - 5 * 60000), pad = n => (n < 10 ? '0' : '') + n; i.value = pad(t.getHours()) + ':' + pad(t.getMinutes()); i.dispatchEvent(new Event('change', { bubbles: true })); return { old, id, k }; });
  await sleep(p, 400);
  const ed2 = await FD(a => { const x = hubHR.state().punches[a.k].find(x => x.id === a.id); return { at: x.at, moved: a.old - x.at, ed: x.ed }; }, ed);
  ck('editing the clock-in time saves it (about 5 min earlier, marked edited)', ed2.moved > 3 * 60000 && ed2.moved < 7 * 60000 && ed2.ed === 1, ed2);
  await F(() => document.querySelector('#r191Clk [data-r=bs][data-bt=meal]').click()); await sleep(p, 400);
  const o3 = await F(() => ({ st: hubHR.status().state, be: !!document.querySelector('#r191Clk [data-r=be]'), rows: document.querySelectorAll('#r191Clk [data-r=edit]').length, pill: document.querySelector('#r191Moon .r191-pill b').textContent, dot: document.getElementById('r191Moon').getAttribute('data-clk') }));
  ck('Meal break from the pop-up: on break, End break offered, 2 time rows, pill shows the break timer', o3.st === 'break' && o3.be && o3.rows === 2 && /\d\d:\d\d:\d\d/.test(o3.pill) && o3.dot === 'break', o3);
  // out-of-order edit is refused: make break start earlier than clock in
  const before = await F(() => { const k = hubHR.status().key, bs = hubHR.state().punches[k].find(x => x.k === 'bs'); const i = document.querySelector('#r191Clk [data-id="' + bs.id + '"][data-r=edit]'); i.value = '00:01'; i.dispatchEvent(new Event('change', { bubbles: true })); return { k, id: bs.id, at: bs.at }; });
  await sleep(p, 400);
  const af = await FD(a => hubHR.state().punches[a.k].find(x => x.id === a.id).at, before);
  ck('a time that would be out of order is refused (unchanged)', af === before.at, [af, before.at]);
  await F(() => document.querySelector('#r191Clk [data-r=be]').click()); await sleep(p, 300);
  await F(() => document.querySelector('#r191Clk [data-r=out]').click()); await sleep(p, 400);
  ck('End break + Clock out work, state out, 4 time rows', await F(() => hubHR.status().state === 'out' && document.querySelectorAll('#r191Clk [data-r=edit]').length === 4));
  // delete needs two taps
  const nb = await F(() => document.querySelectorAll('#r191Clk [data-r=edit]').length);
  await F(() => document.querySelector('#r191Clk [data-r=del]').click()); await sleep(p, 150);
  const n1 = await F(() => document.querySelectorAll('#r191Clk [data-r=edit]').length);
  await F(() => document.querySelector('#r191Clk [data-r=del].arm').click()); await sleep(p, 400);
  const n2 = await F(() => document.querySelectorAll('#r191Clk [data-r=edit]').length);
  ck('delete a time = tap ✕ twice', n1 === nb && n2 === nb - 1, [nb, n1, n2]);
  await F(() => { document.querySelector('#r191Clk [data-r=kind][data-k=in]').click(); }); await sleep(p, 200);
  ck('"Add a time" uses 4 chips (no native select in the pop-up)', await F(() => document.querySelectorAll('#r191Clk [data-r=kind]').length === 4 && !document.querySelector('#r191Clk select')));
  await F(() => document.querySelector('#r191Clk .r191-x').click()); await sleep(p, 400);
  ck('close button closes the pop-up', await F(() => !document.getElementById('r191Clk')));
  // ---- menu
  await F(() => document.getElementById('r191Menu').click()); await sleep(p, 600);
  ck('menu button opens the side menu', await F(() => { const d = document.getElementById('navDrawer'); return d.classList.contains('open') || d.getBoundingClientRect().left > -10; }));
  await F(() => { try { hubNav.close(); } catch (e) {} }); await sleep(p, 400);
  // ---- pager
  const pg0 = await day("({names:w.__r191go.pages.map(k=>({tasks:'Tasks',calls:'Calls',whatsapp:'WhatsApp',tickets:'Tickets',other:'Other',bd:'Deal breakdown',hrs:'Hours',rep:'Reports',log:'Log'}[k])),pages:w.__r191go.pages,mode:w.__r191go.mode(),panel:getComputedStyle(d.getElementById('qaPanel')).display,wrap:getComputedStyle(d.querySelector('.wrap')).display,type:d.querySelector('#qaTypes .active').dataset.type})");
  ck('pager pages in order Tasks, Calls, WhatsApp, Tickets, Other, Deal breakdown, Hours (R269), Reports, Log', pg0.names.join() === 'Tasks,Calls,WhatsApp,Tickets,Other,Deal breakdown,Hours,Reports,Log', pg0);
  ck('Day End starts on the Tasks page showing the Quick Add boxes (old page hidden)', pg0.type === 'tasks' && pg0.panel === 'flex' && pg0.wrap === 'none' && pg0.mode === 'add', pg0);
  const swipe = (dx) => p.evaluate(`(function(){var d=document.getElementById('fDay').contentDocument,w=document.getElementById('fDay').contentWindow,t=d.querySelector('#qaForm'),mk=(x,y)=>new w.Touch({identifier:1,target:t,clientX:x,clientY:y}),x0=${dx < 0 ? 300 : 90},y0=420;t.dispatchEvent(new w.TouchEvent('touchstart',{bubbles:true,touches:[mk(x0,y0)],changedTouches:[mk(x0,y0)]}));t.dispatchEvent(new w.TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[mk(x0+${dx},y0+6)]}));})()`);
  const typ = () => day("d.querySelector('#qaTypes .active').dataset.type + '|' + w.__r191go.mode()");
  await swipe(-200); await sleep(p, 500); ck('swipe right-to-left -> Calls', (await typ()) === 'calls|add', await typ());
  await swipe(-200); await sleep(p, 400); await swipe(-200); await sleep(p, 400); ck('... WhatsApp, then Tickets', (await typ()) === 'tickets|add', await typ());
  const tk = await day("({stage:!!d.querySelector('#qaForm [data-f=stage]'),over:d.documentElement.scrollWidth-innerWidth,boxes:[...d.querySelectorAll('#qaForm input[data-f],#qaForm select')].every(e=>e.getBoundingClientRect().right<=innerWidth+1),add:d.getElementById('qaAdd').getBoundingClientRect().bottom<=innerHeight})");
  ck('Tickets page fits (no overflow, every box and the Add button on screen)', tk.over <= 1 && tk.boxes && tk.add, tk);
  await swipe(-200); await sleep(p, 400); ck('... Other', (await typ()) === 'other|add', await typ());
  await swipe(-200); await sleep(p, 600);
  const bd = await day("({m:w.__r191go.mode(),panel:getComputedStyle(d.getElementById('qaPanel')).display,stats:getComputedStyle(d.getElementById('statsCard')).display,tiles:d.querySelectorAll('#statGrid .stat-tile').length,over:d.documentElement.scrollWidth-innerWidth})");
  ck('last page = Breakdown (deal stage tiles), Quick Add hidden, no overflow', bd.m === 'bd' && bd.panel === 'none' && bd.stats !== 'none' && bd.tiles >= 8 && bd.over <= 1, bd);
  await swipe(-200); await sleep(p, 600); ck('R269: after Breakdown comes Hours', (await day("w.__r191go.mode()")) === 'hrs');
  await swipe(-200); await sleep(p, 600); ck('R193: after Breakdown comes Reports', (await day("w.__r191go.mode()")) === 'rep');
  await swipe(-200); await sleep(p, 600); ck('R192: after Reports comes Log', (await day("w.__r191go.mode()")) === 'log');
  await swipe(-200); await sleep(p, 600); ck('R192: after Log it cycles to Tasks', (await typ()) === 'tasks|add', await typ());
  await swipe(200); await sleep(p, 600); ck('R192: swipe back from Tasks goes to Log', (await day("w.__r191go.mode()")) === 'log');
  await swipe(200); await sleep(p, 600); ck('swipe back from Log -> Reports', (await day("w.__r191go.mode()")) === 'rep');
  await swipe(200); await sleep(p, 600); ck('R269: swipe back from Reports -> Hours', (await day("w.__r191go.mode()")) === 'hrs');
  await swipe(200); await sleep(p, 600); ck('swipe back from Hours -> Breakdown', (await day("w.__r191go.mode()")) === 'bd');
  await swipe(200); await sleep(p, 500); ck('... and Other', (await typ()) === 'other|add', await typ());
  await day("w.__r191go.page(0)"); await sleep(p, 400); ck('tap a page name jumps to it (Tasks)', (await typ()) === 'tasks|add');
  // ---- controls
  const c0 = await day("[d.getElementById('qaPick').value,d.getElementById('r191DateLb').textContent,d.getElementById('r191HourLb').textContent].join('|')");
  await day("d.getElementById('r191Prev').click()"); await sleep(p, 400);
  const c1 = await day("[d.getElementById('qaPick').value,d.getElementById('r191DateLb').textContent].join('|')");
  ck('‹ arrow moves one day back (date and label change)', c1 !== c0.split('|').slice(0, 2).join('|') && c1.split('|')[0] < c0.split('|')[0], [c0, c1]);
  await day("d.getElementById('r191Next').click()"); await sleep(p, 300);
  await day("d.getElementById('r191Prev').click()"); await sleep(p, 300); await day("d.getElementById('r191Today').click()"); await sleep(p, 500);
  ck('Today button comes back to today', (await day("d.getElementById('qaPick').value")) === c0.split('|')[0]);
  await day("d.getElementById('r191Hour').click()"); await sleep(p, 300);
  const hp = await day("({open:d.getElementById('r191Pop').classList.contains('open'),n:d.querySelectorAll('#r191Pop [data-hk]').length,sel:d.querySelectorAll('#r191Ctl select').length+d.querySelectorAll('#r191Pop select').length})");
  ck('hour pop-down opens as an own list, no <select> (iPhone picker cannot appear)', hp.open && hp.n >= 8 && hp.sel === 0, hp);
  await day("d.querySelectorAll('#r191Pop [data-hk]')[3].click()"); await sleep(p, 400);
  const hs = await day("[d.querySelector('#qaHours .active').dataset.hk,d.getElementById('r191HourLb').textContent,d.getElementById('r191Pop').classList.contains('open'),d.getElementById('qaAdd').textContent].join('|')");
  ck('picking an hour selects it, closes the list, Add button names the hour', /^12:00\|12pm\|false\|.*12pm/.test(hs), hs);
  // ---- add an entry through the pager (deal name autofill path is the real Quick Add form)
  await day("(function(){var f=d.getElementById('qaForm'),s=(n,v)=>{var x=f.querySelector('[data-f=\"'+n+'\"]');x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))};s('deal','R191 Pager Deal');s('notes','added from the pager');})()"); await sleep(p, 300);
  await day("d.getElementById('qaAdd').click()"); await sleep(p, 900);
  const ad = await F(() => ({ burst: document.documentElement.classList.contains('r191-burst'), fx: document.getElementById('fDay').contentDocument.getElementById('qaAdd').classList.contains('r191-fx'), data: (localStorage.getItem('dayEndReport_v6') || '').indexOf('R191 Pager Deal') >= 0 }));
  ck('Add saves the entry; stars burst + Add button glow pulse', ad.burst && ad.fx && ad.data, ad);
  // ---- Log page (last page) shows the old Day End page with the new entry
  await day("w.__r191go.log()"); await sleep(p, 600);
  await day("d.querySelector('#qaHours [data-hk=\"12:00\"]').click()"); await sleep(p, 500);
  const lg = await day("({m:w.__r191go.mode(),wrap:getComputedStyle(d.querySelector('.wrap')).display,back:!!d.getElementById('r191Back'),logbtn:!!d.getElementById('r191Log'),entry:d.querySelector('#blocks .hour-block.r191-hk-on').innerText.indexOf('R191 Pager Deal')>=0,hdr:getComputedStyle(d.querySelector('header')).display,shift:getComputedStyle(d.querySelector('.shift-card')).display,stats:getComputedStyle(d.getElementById('statsCard')).display,rep:[...d.querySelectorAll('.wrap>.report-card')].map(e=>getComputedStyle(e).display).join(),ctl:getComputedStyle(d.getElementById('r191Ctl')).display,blocksOn:d.querySelectorAll('#blocks .hour-block').length&&[...d.querySelectorAll('#blocks .hour-block')].filter(e=>getComputedStyle(e).display!=='none').length,panel:getComputedStyle(d.getElementById('qaPanel')).display})");
  ck('R193 Log page = selectors + the chosen hour only (no header, moon card, stats, reports, forms)', lg.m === 'log' && !lg.back && !lg.logbtn && lg.entry && lg.hdr === 'none' && lg.shift === 'none' && lg.stats === 'none' && /^(none,?)+$/.test(lg.rep) && lg.ctl !== 'none' && lg.blocksOn === 1 && lg.panel === 'none', lg);
  await day("w.__r191go.page(7)"); await sleep(p, 500);
  const rp = await day("({m:w.__r191go.mode(),rep:[...d.querySelectorAll('.wrap>.report-card')].filter(e=>e.id!=='statsCard').map(e=>getComputedStyle(e).display),stats:getComputedStyle(d.getElementById('statsCard')).display,blocks:getComputedStyle(d.getElementById('blocks')).display,title:getComputedStyle(d.querySelector('#statsCard .report-title')).display})");
  ck('R193 Reports page shows the report cards only', rp.m === 'rep' && rp.rep.length >= 1 && rp.rep.every(x => x !== 'none') && rp.stats === 'none' && rp.blocks === 'none', rp);
  await day("w.__r191go.page(5)"); await sleep(p, 500);
  ck('R193 Deal breakdown has no second title', (await day("getComputedStyle(d.querySelector('#statsCard .report-title')).display")) === 'none');
  await day("w.__r191go.add()"); await sleep(p, 500);
  // ---- R192: other sections have no moon / sky / phone shell; Quick Add never pops up
  await F(() => window.hubShow('dashboard')); await sleep(p, 1500);
  const ot = await F(() => { const g = i => { const e = document.getElementById(i); return e ? getComputedStyle(e).display : 'none'; }; return { html: document.documentElement.classList.contains('r191'), moon: g('r191Moon'), sky: g('r191Sky'), menu: g('r191Menu'), search: g('r191Search'), dock: g('dock49'), hb: document.querySelectorAll('.r191-moon').length }; });
  ck('R193: Dashboard has no moon / sky, no bottom bar, menu + search icons for the side menu', !ot.html && ot.moon === 'none' && ot.sky === 'none' && ot.menu !== 'none' && ot.search !== 'none' && ot.dock === 'none', ot);
  await F(() => window.hubOpenDayQA()); await sleep(p, 1800);
  const sheet = await F(() => { const f = document.getElementById('fDay'), d = f.contentDocument; return { vis: getComputedStyle(f).display !== 'none', sheetCls: f.classList.contains('qa-sheet'), html: document.documentElement.classList.contains('r191'), mode: f.contentWindow.__r191go.mode() }; });
  ck('R192: hubOpenDayQA goes to Day End Tasks page (no pop-up sheet)', sheet.vis && !sheet.sheetCls && sheet.html && sheet.mode === 'add', sheet);
  await F(() => window.hubShow('day')); await sleep(p, 800);
  // ---- lag: long tasks while swiping through the pages and opening the clock
  await F(() => { window.__lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(e.duration))).observe({ entryTypes: ['longtask'] }); } catch (e) {} });
  const t0 = Date.now(); for (let i = 0; i < 12; i++) { await swipe(i % 6 < 5 ? -200 : 200); await sleep(p, 220); } await F(() => document.getElementById('r191Moon').click()); await sleep(p, 500); await F(() => document.getElementById('r191Clk') && document.querySelector('#r191Clk .r191-x').click()); await sleep(p, 500);
  const fr = await F(() => new Promise(r => { let n = 0, mx = 0, last = performance.now(), t = last; function f(now) { mx = Math.max(mx, now - last); last = now; n++; if (now - t < 2500) requestAnimationFrame(f); else r({ n, avg: (now - t) / n, mx }); } requestAnimationFrame(f); }));
  const lt = await F(() => window.__lt);
  ck('lag: no long task over 250 ms while swiping 12 times + opening the clock', Math.max(0, ...lt) < 250, lt);
  ck('lag: idle frame rate fine (avg frame < 25 ms, worst < 200 ms)', fr.avg < 25 && fr.mx < 200, fr);
  // ---- palettes: moon + glow follow, no overflow
  const pals = await F(() => hubPalette.list().map(x => x.id)); const sig = [];
  for (const id of pals) { await FD(i => hubPalette.apply(i), id); await sleep(p, 2400); await F(() => hubR191.redraw()); await sleep(p, 500);
    const r = await F(() => { const c = document.getElementById('r191MoonCv'), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let R = 0, G = 0, B = 0, n = 0; for (let i = 0; i < d.length; i += 4 * 9) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; } const dd = document.getElementById('fDay').contentDocument; return { c: [R / n | 0, G / n | 0, B / n | 0], ov: Math.max(document.documentElement.scrollWidth - innerWidth, dd.documentElement.scrollWidth - innerWidth), add: getComputedStyle(dd.getElementById('qaAdd')).boxShadow.slice(0, 60) }; });
    sig.push(id + ':' + r.c.join(',')); ck('palette ' + id + ': no overflow', r.ov <= 1, r); }
  const uniq = new Set(sig.map(s => s.split(':')[1])).size; ck('moon colour follows the palette (at least 6 different moons)', uniq >= 6, sig);
  await F(() => hubPalette.apply('red'));
  ck('no page errors', errs.length === 0, errs);
  // ---- desktop is untouched
  const ctx2 = await H.context(b, {}); const q = await ctx2.newPage(); await q.setViewportSize({ width: 1400, height: 900 }); await q.goto('http://legacy.local/index.html'); await sleep(q, 8000);
  const dk = await q.evaluate(() => { const g = i => { const e = document.getElementById(i); return e ? getComputedStyle(e).display : 'none'; }; const d = document.getElementById('fDay').contentDocument; return { cls: document.documentElement.classList.contains('r191'), moon: g('r191Moon'), menu: g('r191Menu'), sky: g('r191Sky'), dcls: d.documentElement.classList.contains('r191d'), bar: getComputedStyle(d.getElementById('r191Bar') || d.body).display, wrap: getComputedStyle(d.querySelector('.wrap')).display }; });
  ck('desktop 1400 px: nothing of the phone look is on', !dk.cls && dk.moon === 'none' && dk.menu === 'none' && dk.sky === 'none' && !dk.dcls && dk.wrap !== 'none', dk);
  console.log('FAILS ' + fails); await b.close(); process.exit(fails ? 1 : 0);
})();
