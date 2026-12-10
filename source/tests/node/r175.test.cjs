// R175: Close tab kept (R176), "Already in Closed Won All" written out, WhatsApp / Email ticks switch on from the note
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  const go = async k => { await p.evaluate(k => document.querySelector('#navDrawer .nv-i[data-nv="' + k + '"]').click(), k); await p.waitForTimeout(1500); };
  // 1. close bars
  for (const k of ['day', 'dealboard', 'lost', 'tickets']) {
    await go(k);
    if (k === 'day') await p.evaluate(() => window.hubOpenDayQA()); else await p.evaluate(() => { const t = [...document.querySelectorAll('.ld-qatab')].find(e => e.getBoundingClientRect().width > 0); t && t.click(); });
    await p.waitForTimeout(1200);
    const r = await p.evaluate(k => { if (k === 'day') { const d = document.getElementById('fDay').contentDocument; return { tab: getComputedStyle(d.getElementById('qaTab')).display, x: getComputedStyle(d.getElementById('qaClose')).display }; } const q = document.querySelector('.ld-qa.open'); return q ? { tab: getComputedStyle(q.querySelector('.ld-qatab')).display, x: getComputedStyle(q.querySelector('[data-q=close]')).display } : { none: 1 }; }, k);
    ck(k + ': Close tab shown while Quick Add is open (R176)', r.none ? false : r.tab !== 'none', r);
    if (k === 'day') await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaClose').click()); else await p.evaluate(() => { const c = document.querySelector('.ld-qa.open [data-q=close]'); c && c.click(); });
    await p.waitForTimeout(500);
  }
  // 2. Quick Add: already-in-closed-won-all + auto ticks
  await go('day'); await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(2000);
  const fr = () => p.evaluate(() => 0);
  const r2 = await p.evaluate(async () => {
    const d = document.getElementById('fDay').contentDocument, f = d.getElementById('qaForm'), nt = f.querySelector('[data-f="notes"]');
    const set = async v => { nt.value = v; nt.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 300)); };
    const st = ch => f.querySelector('.cx-tk[data-ch="' + ch + '"]').getAttribute('data-s'), ic = ch => f.querySelector('.cx-pr[data-ch="' + ch + '"] .cx-pi').getAttribute('data-m') || '';
    const o = {}; await set('sent whatsapp to client'); o.wa1 = ic('wa'); o.em1 = ic('em'); o.tk1 = st('wa') + st('em');
    await set('sending them an email'); o.wa2 = ic('wa'); o.em2 = ic('em'); o.tk2 = st('wa') + st('em');
    await set('sent a message'); o.wa3 = ic('wa');
    await set(''); o.cleared = ic('wa') + '|' + ic('em');
    await set('sent whatsapp'); f.querySelector('.cx-tk[data-ch="wa"]').click(); await new Promise(r => setTimeout(r, 200)); o.manual = st('wa'); o.manualIcon = ic('wa');
    await set(''); const pi = ch => f.querySelector('.cx-pr[data-ch="' + ch + '"] .cx-pi'), ck1 = async el => { el.click(); await new Promise(r => setTimeout(r, 200)); };
    await ck1(pi('em')); o.i1 = ic('em'); await ck1(pi('em')); o.i2 = ic('em'); await ck1(pi('em')); o.i3 = ic('em'); o.tkAfter = st('em');
    await set('sent whatsapp'); o.a1 = ic('wa'); await ck1(pi('wa')); o.a2 = ic('wa'); await ck1(pi('wa')); o.a3 = ic('wa'); await ck1(pi('wa')); o.a4 = ic('wa');
    const aw = f.querySelector('.aw-btn'); o.awText = aw && aw.textContent.trim(); return o;
  });
  ck('WhatsApp icon lights from "sent whatsapp", Email does not', r2.wa1 === 'g' && r2.em1 === '', r2);
  ck('Email icon lights from "sending them an email", WhatsApp goes off', r2.em2 === 'g' && r2.wa2 === '', r2);
  ck('"sent a message" lights WhatsApp', r2.wa3 === 'g', r2);
  ck('clearing the note switches the icons off', r2.cleared === '|', r2);
  ck('ticks stay empty by themselves (R176)', r2.tk1 === '' && r2.tk2 === '', r2);
  ck('a tick can be set by hand', r2.manual === 'y', r2);
  ck('icon cycles by hand: off -> green -> red -> off, tick untouched', r2.i1 === 'g' && r2.i2 === 'r' && r2.i3 === '' && r2.tkAfter === '', r2);
  ck('auto green icon can be tapped to red, then off, then green again', r2.a1 === 'g' && r2.a2 === 'r' && r2.a3 === '' && r2.a4 === 'g', r2);
  const r4 = await p.evaluate(async () => { const d = document.getElementById('fDay').contentDocument, f = d.getElementById('qaForm'), w = d.defaultView, nt = f.querySelector('[data-f="notes"]'); nt.value = ''; nt.dispatchEvent(new Event('input', { bubbles: true })); f.__cxIc = {}; f.querySelector('.cx-pr[data-ch="em"] .cx-pi').click(); const en = { deal: 'x' }; w.__r134Tk(f, 'tasks', en); return { en, after: JSON.stringify(f.__cxIc) }; });
  ck('manual icon state is written to the entry and then reset', r4.en.em === 'g' && r4.after === '{}', r4);
  const r5 = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; const em = ['sent them an email.', 'Sent them an email.', 'Sent them. Email.x'].slice(0, 2).concat(['Spoke to them. Sent them an email.']), wa = ['sent them a whatsapp.', 'Sent them a WhatsApp message.'], no = ['will whatsapp tomorrow', 'call back later']; const d = document.getElementById('fDay').contentDocument, f = d.getElementById('qaForm'), nt = f.querySelector('[data-f="notes"]'); nt.value = 'sent them an email.'; nt.dispatchEvent(new Event('input', { bubbles: true })); return { em: em.filter(x => w.mkAuto(x, 'em') !== 'g'), wa: wa.filter(x => w.mkAuto(x, 'wa') !== 'g'), no: no.filter(x => w.mkAuto(x, 'em') || w.mkAuto(x, 'wa')), col: getComputedStyle(f.querySelector('.cx-pr[data-ch="em"] .cx-pi')).color }; });
  await new Promise(r => setTimeout(r, 600));
  ck('full-stop wordings switch the icons on, plans stay off', !r5.em.length && !r5.wa.length && !r5.no.length, r5);
  ck('"Already in Closed Won All" is written on the button', r2.awText === 'Already in Closed Won All', r2);
  const r3 = await p.evaluate(async () => {
    const hd = window.hubDeals; hd.create({ name: 'Zeta Test Deal', stage: 'Closed Won All', link: 'https://app-na2.hubspot.com/contacts/1/record/0-3/9876543210' });
    await new Promise(r => setTimeout(r, 800));
    const d = document.getElementById('fDay').contentDocument, f = d.getElementById('qaForm'), dn = f.querySelector('[data-f="deal"]'), sb = f.querySelector('[data-f="stage"]');
    sb.value = ''; sb.removeAttribute('data-auto'); dn.value = 'Zeta Test Deal'; dn.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 1500));
    const aw = f.querySelector('[data-f="aw"]'), b = f.querySelector('.aw-btn');
    return { stage: sb.value, aw: aw && aw.value, on: b && b.getAttribute('data-s') };
  });
  ck('a known deal already in Closed Won All fills the stage and switches "Already in Closed Won All" on', r3.stage === 'Closed Won All' && r3.aw === '1' && r3.on === 'y', r3);
  ck('no page errors', errs.length === 0, errs);
  console.log('FAILS ' + fails); await b.close();
})();
