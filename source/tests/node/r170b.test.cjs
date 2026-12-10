// R170b: a new account starts with the owner's Quick Add / feature / tab-order defaults; saved settings are never overridden.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const OWN = '{"rows":{"recent":false,"notes":true,"tpl":false,"outcome":false,"contact":false},"outcomes":[{"v":"Answered","l":"Answered","on":false},{"v":"No answer","l":"No answer","on":false},{"v":"Busy","l":"Busy","on":false},{"v":"Voicemail","l":"Voicemail","on":false},{"v":"Call back","l":"Call back","on":false},{"v":"Wrong number","l":"Wrong number","on":false}],"contacts":[{"k":"wa","l":"WhatsApp","on":true},{"k":"nwa","l":"No WhatsApp","on":true},{"k":"twa","l":"WhatsApp today","on":true},{"k":"em","l":"Email","on":true},{"k":"nem","l":"No email","on":true},{"k":"tem","l":"Email today","on":true}],"compact":true,"cstyle":"icons","labels":true,"maxOut":2,"sugg":"chips","last":"rows","typing":"near"}';
async function run(seed) {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { supabase: H.fakeSupabase(), init: { fn: s => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); for (const k in (s || {})) localStorage.setItem(k, s[k]); }, arg: seed || {} } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000); await p.waitForFunction(() => window.hubQaCfg && window.hubFeat, null, { timeout: 30000 }); await p.waitForTimeout(3500);
  const r = await p.evaluate(() => { const c = hubQaCfg.get(); return { c: JSON.stringify({ rows: c.rows, outcomes: c.outcomes.map(o => [o.v, o.on]), contacts: c.contacts.map(o => [o.k, o.on]), compact: c.compact, cstyle: c.cstyle, labels: c.labels, maxOut: c.maxOut, sugg: c.sugg, last: c.last, typing: c.typing }), calltile: hubFeat.on('calltile'), msgtick: hubFeat.on('msgtick'), css: (document.getElementById('hubUi46') || {}).textContent || '', order: [...document.querySelectorAll('#tabScroll .tab')].map(t => t.dataset.t).join(',') }; });
  r.errs = errs; await b.close(); return r;
}
(async () => {
  const fresh = await run(null);
  const own = await run({ hub_qa_cfg_v1: OWN, hub_feat_v1: '{"calltile":false}', hub_order_v1: '{"v":1,"order":["deals","lost","tickets","dashboard","day","dealboard","tasks","analytics"],"hidden":[]}' });
  check('new account Quick Add settings = owner settings', fresh.c === own.c, fresh.c + '\n' + own.c);
  check('new account hides the same Quick Add rows (same CSS)', fresh.css === own.css, fresh.css.slice(0, 300) + ' | ' + own.css.slice(0, 300));
  check('call-outcome tile off by default, others on', fresh.calltile === false && fresh.msgtick === true);
  check('tab order = owner order', fresh.order.split(',').slice(0, 8).join(',') === own.order.split(',').slice(0, 8).join(','), fresh.order + ' vs ' + own.order);
  const saved = await run({ hub_qa_cfg_v1: '{"rows":{"recent":true,"outcome":true,"contact":true,"notes":true,"tpl":true},"compact":false,"maxOut":0}', hub_feat_v1: '{"calltile":true}' });
  check('saved settings still win (Recent/Outcome/Contact on, compact off)', /"recent":true,"notes":true,"tpl":(true|false),"outcome":true,"contact":true/.test(saved.c) && /"compact":false/.test(saved.c) && /"maxOut":0/.test(saved.c) && saved.calltile === true, saved.c.slice(0, 200));
  check('no page errors', !fresh.errs.length && !own.errs.length && !saved.errs.length, fresh.errs.concat(own.errs, saved.errs).join(' | '));
  console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
