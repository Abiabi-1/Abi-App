// Round 155: pasting an OLD-format Day End report links entries to their HubSpot deal by deal name and uses the latest stage.
// Usage: node r155.test.cjs <build dir>   (dummy contact heads only: 0000000 / x@example.test)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const L = 'https://app.hubspot.com/contacts/1/record/0-3/';
const seed = { dayEndReport_v6: JSON.stringify({ v: 6, days: {
  '2026-12-01': { shiftStart: '11:00', shiftEnd: '19:00', hours: { '11:00': { tasks: [
    { id: 's1', deal: 'Snapbite', number: L + '111111111', stage: 'Interested', notes: 'first call' },
    { id: 's2', deal: 'House of Cakes', number: L + '222222222', stage: 'Demo Completed', notes: 'demo' },
    { id: 's5', deal: 'Gold Mart Male', number: L + '444444444', stage: 'Closed Won All', notes: 'won', plan: 'Starter', billing: 'Monthly', price: '39' },
    { id: 's6', deal: 'Blue Cafe North', number: L + '555555555', stage: 'Lead', notes: 'x' },
    { id: 's7', deal: 'Blue Cafe South', number: L + '666666666', stage: 'Lead', notes: 'x' } ] } } },
  '2026-12-05': { shiftStart: '11:00', shiftEnd: '19:00', hours: { '11:00': { tasks: [
    { id: 's3', deal: 'House of Cakes', number: L + '222222222', stage: 'Going Live', notes: 'training booked' },
    { id: 's4', deal: 'Ahmed Ibrahim Didi', number: L + '333333333', stage: 'Demo Completed', notes: 'x' } ] } } } } }) };
const OLD = `Day End Report — Tuesday, 8 December 2026
Shift: 11am – 7pm

11am - 12pm
Tasks Completed: 3
  • x@example.test: [SIGNUP] Snapbite, Edit the following text: Called for followup, he will call
  • 0000000: [Training] House of Cakes, Called for update rescheduled for today 4pm
  • 0000000: [Renewal] Gold Mart Male, asked for the new invoice
Support Calls: 1
  • 0000000: asked about the price list
Whatsapp Inquiries: 0
  • —
Tickets Attended: 0
  • —
Other: 0
  • —

12pm - 1pm
Tasks Completed: 3
  • 0000000: [Physical Demo] Ahmed Ibrahim Didi, called to confirm
  • 0000000: [Quote] Blue Cafe, wants a quote
  • 0000000: [Lead] Fresh Corner, asked for a call
Support Calls: 0
  • —
Whatsapp Inquiries: 0
  • —
Tickets Attended: 2
  • [[PHYSICAL DEMO] AHMED IBRAHIM DIDI] Edit the following text: We discussed the setup
  • [[PRINTER SETUP] SANDY SIPS BY DUAL FORCE] His printer is wireless only
Other: 1
  • updating tickets from prev meetings

─────────────────────
Totals
Tasks Completed: 5`;
const NEW = `Day End Report — Wednesday, 9 December 2026
Shift: 11am – 7pm

11am - 12pm
Tasks Completed: 1
  • ${L}999999999: Zed Deal, new style note | Stage: Lead
Support Calls: 0
  • —
Whatsapp Inquiries: 0
  • —
Tickets Attended: 0
  • —
Other: 0
  • —
─────────────────────`;
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); await ctx.addInitScript(s => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); for (const k in s) localStorage.setItem(k, s[k]); }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(4000);
  const imp = text => p.evaluate(async t => { const w = document.getElementById('fDay').contentWindow; w.importReportText(w.pasteReportClean(t)); await new Promise(r => setTimeout(r, 700)); const toast = (w.document.getElementById('toast') || {}).textContent || ''; return { toast, days: JSON.parse(localStorage.getItem('dayEndReport_v6')).days, raw: localStorage.getItem('dayEndReport_v6') }; }, text);
  let r = await imp(OLD); const d = r.days['2026-12-08'], h1 = d.hours['11:00'], h2 = d.hours['12:00'];
  const t = h1.tasks, t2 = h2.tasks;
  check('day, shift and hours imported', d.shiftStart === '11:00' && d.shiftEnd === '19:00' && !!h1 && !!h2, JSON.stringify(Object.keys(d.hours)));
  check('counts: 6 tasks, 1 call, 2 tickets, 1 other', t.length + t2.length === 6 && h1.calls.length === 1 && h2.tickets.length === 2 && h2.other.length === 1);
  check('task with e-mail head is split into deal + notes and linked', t[0].deal === 'Snapbite' && t[0].number === L + '111111111' && t[0].stage === 'Interested' && t[0].notes === '[SIGNUP] Called for followup, he will call', JSON.stringify(t[0]));
  check('latest stage is used (not the older Demo Completed)', t[1].deal === 'House of Cakes' && t[1].stage === 'Going Live' && t[1].number === L + '222222222', JSON.stringify(t[1]));
  check('tag kept in the notes', t[1].notes === '[Training] Called for update rescheduled for today 4pm', t[1].notes);
  check('deal already Closed Won All: marked already-won, no plan', t[2].stage === 'Closed Won All' && t[2].aw === 1 && !t[2].plan && !t[2].price, JSON.stringify(t[2]));
  check('name found in capitals-insensitive way for tickets: deal, link, stage, text', typeof h2.tickets[0] === 'object' && h2.tickets[0].deal === 'Ahmed Ibrahim Didi' && h2.tickets[0].number === L + '333333333' && h2.tickets[0].stage === 'Demo Completed' && h2.tickets[0].text === '[PHYSICAL DEMO] We discussed the setup', JSON.stringify(h2.tickets[0]));
  check('unknown deal: imported as written, no link, no stage', typeof h2.tickets[1] === 'object' && h2.tickets[1].deal === 'SANDY SIPS BY DUAL FORCE' && !h2.tickets[1].number && !h2.tickets[1].stage && h2.tickets[1].text === '[PRINTER SETUP] His printer is wireless only', JSON.stringify(h2.tickets[1]));
  check('two deals fit "Blue Cafe": not linked (never guess)', t2[1].deal === 'Blue Cafe' && !t2[1].number && !t2[1].stage && t2[1].notes === '[Quote] wants a quote', JSON.stringify(t2[1]));
  check('a tag that is a stage name ([Lead]) becomes the stage', t2[2].deal === 'Fresh Corner' && t2[2].stage === 'Lead' && t2[2].notes === 'asked for a call', JSON.stringify(t2[2]));
  check('"Edit the following text:" dropped', !/Edit the following text/i.test(r.raw));
  check('call line keeps text, contact dropped', h1.calls[0] === 'asked about the price list', JSON.stringify(h1.calls));
  check('no phone / e-mail stored', !/0000000|x@example/.test(r.raw));
  check('message says how many were linked', /Linked 5 to a HubSpot deal, 3 deals not found/.test(r.toast), r.toast);
  const n0 = JSON.stringify(r.days['2026-12-08']);
  r = await imp(OLD);
  check('pasting the same report again adds nothing', JSON.stringify(r.days['2026-12-08']) === n0 && /already here/.test(r.toast), r.toast);
  r = await imp(NEW); const nt = ((r.days['2026-12-09'] || {}).hours || {})['11:00'];
  check('new-format report still imports as before', nt && nt.tasks[0] && nt.tasks[0].deal === 'Zed Deal' && nt.tasks[0].number === L + '999999999' && nt.tasks[0].stage === 'Lead', JSON.stringify(nt && nt.tasks[0]));
  check('no page errors', !errs.length, errs.join(' | '));
  await p.screenshot({ path: '/tmp/r155_day.png' });
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
