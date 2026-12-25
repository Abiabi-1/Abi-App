// R455: phones draw the PC pictures as moving 2D models; section-switch stars read no layout; the Windows app keeps a change made right before closing.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const DESK = () => { const d = JSON.parse(window.name || '{"disk":{}}'), save = () => { window.name = JSON.stringify(d); }; window.abiDesktop = { isDesktop: true, save() {}, list() { return Promise.resolve([]); }, openFolder() {}, kv: { load: () => ({ ok: true, data: Object.assign({}, d.disk), fresh: false }), set(o) { Object.assign(d.disk, o); save(); }, del(ks) { ks.forEach(k => delete d.disk[k]); save(); }, clear() { d.disk = {}; save(); }, ready() {}, folder() {} } }; };
(async () => {
  const b = await H.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const open = async (opts, init) => { const c = await H.context(b, opts); if (init) await c.addInitScript(init); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message.slice(0, 200))); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000); const s = p.getByText('Use this device only for now'); if (await s.count()) await s.first().click().catch(() => {}); return p; };
  const draw = () => new Promise(done => { const ids = ['sr_world', 'cg_m2', 'lg_harrier', 'ml_tide', 'lg_emberphoenix', 'lg_frost'], c = document.createElement('canvas'); c.width = c.height = 300; const x = c.getContext('2d'); let live = 0; const G = window.hubGL, L = G.live; G.live = function () { const r = L.apply(this, arguments); if (r) live++; return r; };
    const shot = (id, t) => { x.clearRect(0, 0, 300, 300); G.drawOn(x, id, 150, 150, 70, t, { preview: true }, G.looks[id].slot, 3); return c.toDataURL(); };
    ids.forEach(id => shot(id, 0)); setTimeout(() => { const moved = ids.filter(id => shot(id, .3) !== shot(id, .8)); live = 0; const card = G.drawOn(x, 'cg_m2', 150, 150, 70, 0, { pic: true }, 'ast', 3); G.live = L; done({ moved: moved.length, of: ids.length, cardLive: live, card, on: G.on() }); }, 2500); });
  const phone = await open({ viewport: { width: 390, height: 844 }, device: { hasTouch: true, isMobile: true, userAgent: IPH } });
  const A = await phone.evaluate(draw); ck('phone: the PC pictures move as 2D models, no 3D', A.moved === A.of && !A.on, A); ck('phone: shop cards stay still pictures', A.card && A.cardLive === 0, A);
  const reads = await phone.evaluate(async () => { let n = 0; const P = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { if (this.parentNode && this.parentNode.id === 'r347Stars') n++; return P.apply(this, arguments); }; await new Promise(r => setTimeout(r, 2000)); window.dispatchEvent(new PointerEvent('pointerdown', { clientX: 100, clientY: 300 })); await new Promise(r => setTimeout(r, 600)); Element.prototype.getBoundingClientRect = P; return { n, stars: document.querySelectorAll('#r347Stars i').length, moved: [...document.querySelectorAll('#r347Stars i')].some(i => /translate\((?!0\.00px, 0\.00px)/.test(i.style.transform)) }; });
  ck('stars still move and read no layout', reads.n === 0 && reads.stars > 0 && reads.moved, reads);
  const pc = await open({ viewport: { width: 1366, height: 800 } }, () => { window.__r437soft = 1; });
  const B = await pc.evaluate(draw); ck('PC: not changed, the phone 2D models are not used', B.cardLive === 0 && B.on && B.of > 0, B);
  const desk = await open({ viewport: { width: 1366, height: 800 } }, DESK);
  const C = await desk.evaluate(() => { localStorage.setItem('zz_last', 'kept'); const before = JSON.parse(window.name).disk.zz_last || null; window.dispatchEvent(new Event('pagehide')); return { before, after: JSON.parse(window.name).disk.zz_last || null }; });
  ck('Windows app: closing right after a change writes it', C.after === 'kept', C);
  ck('no page errors', !errs.length, errs);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
