// ===== Round 312 (stage 7, first four themes): shape-only themes. Colours stay the app palette, the base stays pitch black, layout never changes: only corner shapes, inner frames and outlines of the boxes. Applied to the hub and both frames. Preview 10 s via the shop. =====
(function () {
  var W = window, D = document; if (W.hubR312th) return;
  var BOX = '.db-card,.an-c,.an-k,.cm-stat,.r86-card,.r88-card,.r105-card,.r105-g,.hr-card,.dbw,.deals-card,#statsCard,#periodCard,.r118-box,.db-tile,.ld-tile,.ld-card,.cm-pc,.cm-card,.tk-card,.tc-card,.shift-card,.day-card,.stat-tile';
  function sel(id) { return BOX.split(',').map(function (b) { return 'html[data-r312th="' + id + '"] ' + b; }).join(','); }
  var CSS = {
    th_minimal: sel('th_minimal') + '{border-radius:10px!important}',
    th_crystal: sel('th_crystal') + '{border-radius:3px!important;outline:1px solid rgba(255,255,255,.08);outline-offset:-4px}',
    th_deco: sel('th_deco') + '{border-radius:4px!important;outline:1px solid rgba(var(--t2-rgb,255,200,205),.3);outline-offset:-7px}',
    th_cyber: sel('th_cyber') + '{border-radius:2px 14px 2px 14px!important;outline:1px solid rgba(var(--t2-rgb,255,200,205),.35);outline-offset:-3px}',
    th_organic: sel('th_organic') + '{border-radius:34px 10px 34px 10px!important}',
    th_obs: sel('th_obs') + '{border-radius:18px!important;outline:1px dashed rgba(255,255,255,.14);outline-offset:-5px}',
    th_gothic: sel('th_gothic') + '{border-radius:44px 44px 12px 12px / 30px 30px 12px 12px!important;outline:1px solid rgba(var(--t2-rgb,255,200,205),.18);outline-offset:-6px}'
  };
  var ITEMS = [
    { id: 'th_minimal', s: 'thm', n: 'Minimal', r: 'c', p: 400, lore: 'Smaller corners. Nothing to look at but the work.' },
    { id: 'th_crystal', s: 'thm', n: 'Crystal', r: 'r', p: 900, lore: 'Sharp corners and a thin facet line inside every box.' },
    { id: 'th_deco', s: 'thm', n: 'Art Deco', r: 'e', p: 2800, lore: 'Square shoulders and a stepped inner frame.' },
    { id: 'th_organic', s: 'thm', n: 'Organic', r: 'r', p: 1200, lore: 'Leaf-shaped corners, one long and one short.' },
    { id: 'th_obs', s: 'thm', n: 'Observatory', r: 'r', p: 1500, lore: 'A dotted ring inside every box, like a star chart.' },
    { id: 'th_cyber', s: 'thm', n: 'Cyber', r: 'e', p: 3200, lore: 'Cut corners and a thin circuit line.' },
    { id: 'th_gothic', s: 'thm', n: 'Gothic', r: 'l', p: 7000, lore: 'Arched tops, like the windows of a cathedral.' }
  ];
  function reg() { if (W.hubR312) W.hubR312.addItems(ITEMS); else setTimeout(reg, 300); } reg();
  var applied = '', docs = [];
  function allDocs() { var a = [D]; ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id), d = f && f.contentDocument; if (d && d.documentElement) a.push(d); } catch (e) {} }); return a; }
  function setDoc(d, id) {
    var h = d.documentElement; if (id) h.setAttribute('data-r312th', id); else h.removeAttribute('data-r312th');
    var prism=d.getElementById('prism430');
    if(!prism){
      prism=d.createElement('style');prism.id='prism430';
      prism.textContent='html[data-r312th="th_prism"] :is(.shift-card,.day-card,.r118-box){animation:none!important;outline:1px solid #7edbff40;outline-offset:-3px;box-shadow:inset 3px 0 9px -5px #ff6fa6,inset -3px 0 9px -5px #6fd0ff,inset 0 3px 9px -5px #ffe08a,inset 0 -3px 9px -5px #a98bff!important}'+
        'html[data-prism430="3"] :is(.shift-card,.day-card,.r118-box){outline:3px double #9faaff5c}'+
        'html:is([data-prism430="4"],[data-prism430="5"]) :is(.shift-card,.day-card,.r118-box){outline:2px solid #a5e8ff5c;outline-offset:-5px}'+
        'html[data-prism430="5"] :is(.shift-card,.day-card,.r118-box){outline:4px double #b6bcfd73}'+
        'html[data-prism430]:not([data-prism430="1"]) :is(button[aria-selected=true],.r312-tb.on){border-bottom:2px solid #94eaff;transition:border-color .24s}';
      (d.head||h).appendChild(prism);
    }
    var st = d.getElementById('r312thCss'); if (!st) { st = d.createElement('style'); st.id = 'r312thCss'; st.textContent = Object.keys(CSS).map(function (k) { return CSS[k]; }).join('\n'); (d.head || h).appendChild(st); }
  }
  function apply() { var id = ''; try { id = (W.hubR312 && W.hubR312.eqId('thm')) || ''; } catch (e) {} allDocs().forEach(function (d) { if(id==='th_prism'){
      var n=String(W.hubR351l?.cur(id)||1);
      if(d.documentElement.dataset.prism430!==n)d.documentElement.dataset.prism430=n;
    }else if(d.documentElement.dataset.prism430)delete d.documentElement.dataset.prism430;
    if (d.documentElement.getAttribute('data-r312th') !== id || !d.getElementById('r312thCss')) setDoc(d, id); }); applied = id; }
  apply(); setInterval(apply, 1500);
  W.hubR312th = { apply: apply, current: function () { return applied; }, ids: Object.keys(CSS) };
})();
