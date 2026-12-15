// R192: phone Day End full screen – no dock, search icon, time left on moon, shift times, page titles, fit without scrolling, dark borderless boxes.
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 400))); if (!ok) fails++; };
const sleep = (p, t) => p.waitForTimeout(t);
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vh of [844, 740]) {
    const ctx = await H.context(b, { hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await p.setViewportSize({ width: 390, height: vh }); await p.goto('http://legacy.local/index.html'); await sleep(p, 9000);
    const F = fn => p.evaluate(fn);
    const day = expr => p.evaluate(`(function(){var d=document.getElementById('fDay').contentDocument,w=document.getElementById('fDay').contentWindow;return (${expr})})()`);
    const t = vh + ': ';
    const top = await F(() => { const g = i => { const e = document.getElementById(i); return e ? getComputedStyle(e).display : 'none'; }; const f = document.getElementById('frames').getBoundingClientRect(); const s = document.getElementById('r191Search').getBoundingClientRect(); const m = document.getElementById('r191Menu').getBoundingClientRect(); return { dock: g('dock49'), fb: Math.round(f.bottom), vh: innerHeight, sr: Math.round(s.right), sl: Math.round(s.left), st: Math.round(s.top), ml: Math.round(m.left), left: document.querySelector('#r191Moon .r191-left b').textContent, lab: document.querySelector('#r191Moon .r191-left small').textContent }; });
    ck(t + 'no dock, frames reach the bottom', top.dock === 'none' && top.fb >= top.vh - 1, top);
    ck(t + 'search icon top right, menu top left', top.sr > 340 && top.st < 30 && top.ml < 20, top);
    const pl = await F(() => { const e = document.querySelector('#r191Moon .r191-pill'), s = getComputedStyle(e), r = e.getBoundingClientRect(), l = document.querySelector('#r191Moon .r191-left').getBoundingClientRect(); return { bg: s.backgroundColor, bw: s.borderTopWidth, rad: s.borderRadius, ov: r.top < l.bottom && r.bottom > l.top, fr: Math.round(document.getElementById('frames').getBoundingClientRect().top), pb: Math.round(r.bottom) }; });
    ck(t + 'clock status on the moon: no pill, no border, no overlap, inside the moon', /rgba\(0, 0, 0, 0\)|transparent/.test(pl.bg) && pl.bw === '0px' && pl.rad === '0px' && !pl.ov && pl.pb <= pl.fr, pl);
    ck(t + 'time left shown on the moon', /\d\d:\d\d:\d\d/.test(top.left) && /left|to start|standby/.test(top.lab), top);
    await F(() => { window.__searchOpened = 0; const o = window.hubSearch.open; window.hubSearch.open = function () { window.__searchOpened++; return o.apply(this, arguments); }; document.getElementById('r191Search').click(); });
    await sleep(p, 400); ck(t + 'search icon opens search', await F(() => window.__searchOpened === 1));
    await p.keyboard.press('Escape'); await sleep(p, 300);
    // shift times from the moon pop-up
    await F(() => document.getElementById('r191Moon').click()); await sleep(p, 500);
    await F(() => { const set = (w, v) => { const i = document.querySelector('#r191Clk [data-w=' + w + ']'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }; set('shiftStart', '06:00'); set('shiftEnd', '23:30'); });
    await sleep(p, 600);
    const sv = await day("[d.getElementById('shiftStart').value,d.getElementById('shiftEnd').value,w.eval('state.shiftStart+\"|\"+state.shiftEnd')].join(' ')");
    ck(t + 'shift start/end set from the moon pop-up (saved in the day)', sv === '06:00 23:30 06:00|23:30', sv);
    const bd = await F(() => { const s = getComputedStyle(document.querySelector('#r191Clk .r191-b')); return { b: s.borderTopWidth, sh: s.boxShadow }; });
    ck(t + 'pop-up buttons borderless, no light edge', bd.b === '0px' && !/inset/.test(bd.sh), bd);
    await F(() => document.querySelector('#r191Clk .r191-x').click()); await sleep(p, 400);
    await day("w.__r191go.page(0)"); await sleep(p, 500);
    const ur = await day("(function(){var u=d.querySelector('.r128-ur'),a=d.getElementById('qaAdd'),rc=d.querySelector('.r128-recent');var ub=u.getBoundingClientRect(),ab=a.getBoundingClientRect();return {ub:Math.round(ub.bottom),at:Math.round(ab.top),uh:Math.round(ub.height),rc:rc?getComputedStyle(rc).display:'none'}})()");
    ck(t + 'Undo/Redo small row right above Add, Recent deals not shown', ur.ub <= ur.at + 1 && ur.uh <= 30 && ur.rc === 'none', ur);
    // every page fits
    const cols = { tasks: '74, 222, 128', whatsapp: '251, 191, 36', tickets: '167, 139, 250', other: '236, 72, 153' };
    for (let i = 0; i < 8; i++) {
      await day("w.__r191go.page(" + i + ")"); await sleep(p, 500);
      const r = await day(`(function(){var k=w.__r191go.pages[${i}],H=innerHeight,bad=[];var q=[...d.querySelectorAll('#qaForm input[data-f],#qaForm select,#qaForm textarea,#qaAdd,#r191Ctl button,#r191Bar')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed');q.forEach(e=>{var r=e.getBoundingClientRect();if(r.width>0&&(r.bottom>H+0.5||r.right>innerWidth+0.5||r.left<-0.5))bad.push((e.id||e.dataset.f||e.tagName)+':'+Math.round(r.bottom))});var pb=d.querySelector('#qaPanel .qa-body'),box=d.querySelector('#qaForm input[data-f]'),t=d.getElementById('r191T');var st=d.getElementById('statsCard');var wr=box&&(box.closest('.qa-inline')||box);var cs=wr&&getComputedStyle(wr);return {k:k,bad:bad,docScroll:d.documentElement.scrollHeight-H,bodyScroll:pb?pb.scrollHeight-pb.clientHeight:0,over:d.documentElement.scrollWidth-innerWidth,title:getComputedStyle(t).color,tw:t.textContent,border:cs&&cs.borderTopWidth,boxsh:cs&&cs.boxShadow,bg:cs&&cs.backgroundColor,statsH:st?Math.round(st.getBoundingClientRect().bottom):0,H:H}})()`);
      const k = r.k;
      if (k !== 'log' && k !== 'rep') { ck(t + k + ': nothing off-screen, no scroll in the panel/page', r.bad.length === 0 && r.bodyScroll <= 2 && r.over <= 1 && (k === 'bd' || k === 'hrs' || r.docScroll <= 2), r); }
      else ck(t + k + ' page opens (scrolls by design)', r.over <= 1, r);
      if (cols[k]) ck(t + k + ': title in its colour', r.title === 'rgb(' + cols[k] + ')', r.title);
      if (k === 'bd') ck(t + 'breakdown tiles end above the screen bottom', r.statsH <= r.H, r);
      if (!['bd', 'log'].includes(k)) ck(t + k + ': boxes dark, transparent, borderless', r.border === '0px' && /rgba\(0, 0, 0, 0\.\d+\)/.test(r.bg) && !/inset/.test(r.boxsh), r);
      if (vh === 844) await p.screenshot({ path: '/tmp/r192_' + k + '.png' });
    }
    await ctx.close();
  }
  ck('no page errors', errs.length === 0, errs);
  console.log('FAILS ' + fails); await b.close(); process.exit(fails ? 1 : 0);
})();
