// Round 112: small Closed Won All toggle (all sections, Day End + Quick Add, survives rebuilds), glow on toggled buttons. Usage: node r100.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const seed = () => { const days = {}, now = new Date(); for (let i = 0; i < 12; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const k = ymd(d), tasks = []; for (let j = 0; j < 4; j++) tasks.push({ id: 'e' + i + j, deal: 'Cafe ' + ((i * 4 + j) % 9), number: 'https://app.hubspot.com/contacts/1/deal/' + (700 + (i * 4 + j) % 9), notes: 'x', stage: 'Interested' }); if (i === 0) { tasks.push({ id: 'ns1', deal: 'NoStage Co', number: 'https://app.hubspot.com/contacts/1/deal/9100', notes: 'x', stage: '' }); tasks.push({ id: 'nl1', deal: 'NoLink Co', number: '', notes: 'x', stage: 'Lead' }); } days[k] = { date: k, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks, calls: [{ deal: 'C' + i, notes: 'y' }], whatsapp: [], tickets: [], other: [] } } }; } return JSON.stringify({ v: 6, days }); };
const won = () => JSON.stringify([0, 1, 2, 3, 4].map(i => ({ day: ymd(new Date(Date.now() - i * 864e5)), deal: 'Won ' + i, number: '', notes: '', plan: i % 2 ? 'Starter' : 'Pro', billing: '', price: String(100 + i) })));
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('dealsTracker_v1', a.w); }, arg: { d: seed(), w: won() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1500);
    const blk = `(d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'))`;
    const DE = (sk, code) => p.evaluate(({ sk, code }) => { const d = document.getElementById('fDay').contentDocument, w = document.getElementById('fDay').contentWindow, b = d.querySelector('.hour-block.is-now') || d.querySelector('.hour-block'); b.classList.add('open'); const sec = b.querySelector('.section[data-section="' + sk + '"]'); return eval(code); }, { sk, code });
    const info = sec => DE(sec, `(function(){var a=sec.querySelector('[data-aw]'),w=sec.querySelector('[data-aw-wrap]'),r=a.getBoundingClientRect(),cs=getComputedStyle(a);return {txt:a.textContent.trim(),w:Math.round(r.width),h:Math.round(r.height),title:a.title,label:a.getAttribute('aria-label'),pressed:a.getAttribute('aria-pressed'),s:a.getAttribute('data-s'),shadow:cs.boxShadow,hidden:w.classList.contains('hide'),val:sec.querySelector('[data-f=aw]').value}})()`);
    for (const sk of ['tasks', 'calls', 'whatsapp', 'tickets']) {
      await DE(sk, `(function(){var st=sec.querySelector('[data-f=stage]');st.value='';st.dispatchEvent(new Event('change',{bubbles:true}))})()`);
      const h0 = await info(sk);
      check(name + ': ' + sk + ' – the tile is hidden until the stage is Closed Won All', h0.hidden, JSON.stringify(h0));
      await DE(sk, `(function(){var st=sec.querySelector('[data-f=stage]');st.value='Closed Won All';st.dispatchEvent(new Event('change',{bubbles:true}))})()`);
      const off0 = await info(sk);
      check(name + ': ' + sk + ' – small tile, no words, tooltip "Already in Closed Won All"', !off0.hidden && off0.txt === '' && off0.w <= 44 && off0.h <= 44 && off0.title === 'Already in Closed Won All' && off0.label === 'Already in Closed Won All' && off0.pressed === 'false', JSON.stringify(off0));
      await DE(sk, `sec.querySelector('[data-aw]').click()`);
      const on0 = await info(sk);
      check(name + ': ' + sk + ' – toggled on: pressed, glowing, value set', on0.pressed === 'true' && on0.s === 'y' && on0.val === '1' && /rgba\(74, 222, 128/.test(on0.shadow), JSON.stringify(on0));
      // a rebuild of the blocks (like an hour change) keeps it
      await DE(sk, `w.renderBlocks()`); await p.waitForTimeout(300);
      const kept = await info(sk);
      check(name + ': ' + sk + ' – still on after the blocks are rebuilt', kept.pressed === 'true' && kept.val === '1' && !kept.hidden, JSON.stringify(kept));
      // changing the plan does not drop it; leaving Closed Won All does
      await DE(sk, `(function(){var pl=sec.querySelector('[data-f=plan]');if(pl.options.length>1){pl.value=pl.options[1].value;pl.dispatchEvent(new Event('change',{bubbles:true}))}})()`);
      check(name + ': ' + sk + ' – changing the plan keeps it on', (await info(sk)).val === '1');
      await DE(sk, `(function(){var st=sec.querySelector('[data-f=stage]');st.value='Interested';st.dispatchEvent(new Event('change',{bubbles:true}))})()`);
      const gone = await info(sk);
      check(name + ': ' + sk + ' – another stage hides and clears it', gone.hidden && gone.val === '' && gone.pressed === 'false', JSON.stringify(gone));
      await DE(sk, `(function(){var st=sec.querySelector('[data-f=stage]');st.value='';st.dispatchEvent(new Event('change',{bubbles:true}))})()`);
    }
    // save with the tile on / off, calls section
    const saveCall = async (deal, on) => {
      await DE('calls', `(function(){var set=function(f,v){var e=sec.querySelector('[data-f='+f+']');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};set('deal','${deal}');set('number','https://app.hubspot.com/contacts/1/deal/9${deal.length}01');set('reason','r');set('stage','Closed Won All');var pl=sec.querySelector('[data-f=plan]');pl.value=pl.options[1].value;pl.dispatchEvent(new Event('change',{bubbles:true}));${on ? "sec.querySelector('[data-aw]').click();" : ''}sec.querySelector('[data-add]').click()})()`);
      await p.waitForTimeout(500);
    };
    await saveCall('Tile On Co', true); await saveCall('Tile Off Co!', false);
    const sv = await p.evaluate(() => { const days = JSON.parse(localStorage.getItem('dayEndReport_v6')).days; const o = {}; Object.values(days).forEach(d => Object.values(d.hours || {}).forEach(h => (h.calls || []).forEach(e => { if (e && e.deal) o[e.deal] = e.aw || 0; }))); return o; });
    check(name + ': saved with the tile on keeps aw; saved with it off has none', sv['Tile On Co'] === 1 && !sv['Tile Off Co!'], JSON.stringify(sv));
    // ---- Quick Add: all four types, tile survives switching type and back
    await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500);
    for (const sk of ['calls', 'whatsapp', 'tickets', 'tasks']) {
      const r = await p.evaluate(sk => { const d = document.getElementById('fDay').contentDocument; const tb = [...d.querySelectorAll('#qaPanel button, #qaTypes button')].find(x => (x.getAttribute('data-t') || x.getAttribute('data-type') || x.getAttribute('data-k')) === sk); if (tb) tb.click(); const f = d.getElementById('qaForm'); if (!f || f.getAttribute('data-section') !== sk) return { err: 'form ' + (f && f.getAttribute('data-section')) }; const st = f.querySelector('[data-f=stage]'); st.value = 'Closed Won All'; st.dispatchEvent(new Event('change', { bubbles: true })); f.querySelector('[data-aw]').click(); return { pressed: f.querySelector('[data-aw]').getAttribute('aria-pressed'), val: f.querySelector('[data-f=aw]').value }; }, sk);
      check(name + ': Quick Add ' + sk + ' – the tile toggles on', r.pressed === 'true' && r.val === '1', JSON.stringify(r));
    }
    const back = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const sw = k => { const tb = [...d.querySelectorAll('#qaPanel button, #qaTypes button')].find(x => (x.getAttribute('data-t') || x.getAttribute('data-type') || x.getAttribute('data-k')) === k); if (tb) tb.click(); }; sw('calls'); const f = d.getElementById('qaForm'); const st = f.querySelector('[data-f=stage]'); st.value = 'Closed Won All'; st.dispatchEvent(new Event('change', { bubbles: true })); if (!f.querySelector('[data-f=aw]').value) f.querySelector('[data-aw]').click(); sw('whatsapp'); sw('calls'); const g = d.getElementById('qaForm'); return { val: g.querySelector('[data-f=aw]').value, pressed: g.querySelector('[data-aw]').getAttribute('aria-pressed'), stage: g.querySelector('[data-f=stage]').value }; });
    check(name + ': Quick Add – the tile is still on after switching type and coming back', back.val === '1' && back.pressed === 'true' && back.stage === 'Closed Won All', JSON.stringify(back));
    await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(600);
    // ---- glow on the ticks / marks
    const glow = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const tk = d.querySelector('.entry-tk[data-tk="wa"]'); if (!tk) return null; const off = getComputedStyle(tk).boxShadow; tk.click(); const t2 = d.querySelector('.entry-tk[data-tk="wa"][data-s="y"]'); const on = t2 ? getComputedStyle(t2).boxShadow : ''; return { off, on, s: t2 && t2.getAttribute('data-s') }; });
    check(name + ': a confirmed WhatsApp tick glows green (off state does not)', glow && glow.s === 'y' && /rgba\(74, 222, 128/.test(glow.on) && !/rgba\(74, 222, 128/.test(glow.off), JSON.stringify(glow));
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
