// ===== Round 373: item quality brief 201-280, round 2. (277) the shop says plainly when the normal / default look is in use for a slot; (279) every card states its own state in words: Equipped / Owned / Not enough points / Available / Crate only; (278) every card (not only staged ones) carries its full name, rarity, kind and state as title / aria-label text and keeps its flavour line; (260) the state word sits in the rarity text row, never over the art. Draws and labels only; nothing is saved, bought or changed. =====
(function () {
  var W = window, D = document; if (W.hubR373) return;
  var ov = null, busy = false, st = D.createElement('style'); st.id = 'hubR373st';
  st.textContent = '.r373-sv{font-weight:600;white-space:nowrap}.r373-sv[data-s="eq"]{color:rgba(var(--c,200,200,200),1)}.r373-sv[data-s="no"],.r373-sv[data-s="cr"]{opacity:.7}.r373-df{margin:6px 0 8px;padding:7px 10px;border-radius:12px;font-size:12px;line-height:1.35;background:rgba(255,255,255,.04);color:rgba(255,255,255,.82)}.r373-df b{font-weight:600}';
  (D.head || D.documentElement).appendChild(st);
  var KIND = { ast: 'Asteroid', liv: 'Rocket', mlt: 'Moonlet', gate: 'Portal' };
  function state(c) {
    if (c.querySelector('[data-a="un"]')) return ['eq', 'Equipped'];
    if (c.querySelector('[data-a="eq"]')) return ['ow', 'Owned'];
    var b = c.querySelector('[data-a="dl_item"]');
    if (b) { var short = parseInt(b.textContent,10)-W.hubR312.balance(); return ['daily',short>0 ? short+' short':'Daily offer']; }
    if (c.querySelector('[data-a="claim"]')) return ['earned','Earned'];
    if (!c.querySelector('[data-crates430]') && c.querySelector('.r312-lock')) return ['other',''];
    b = c.querySelector('[data-a="buy"]'); if (b) return b.disabled ? ['no', 'Not enough points'] : ['av', 'Available'];
    return ['cr', 'Crate only'];
  }
  function cards() {
    var cs = ov.querySelectorAll('.r312-c[data-r349]'), i;
    for (i = 0; i < cs.length; i++) {
      var c = cs[i], r = c.querySelector('.r312-r'); if (!r) continue;
      var s = state(c), sp = r.querySelector('.r373-sv');
      if (!sp) { sp = D.createElement('span'); sp.className = 'r373-sv'; r.appendChild(sp); }
      if (sp.getAttribute('data-s') !== s[0]) { sp.setAttribute('data-s', s[0]); sp.textContent = s[1]?' · '+s[1]:''; }
      if (c.querySelector('.r372-st')) continue; /* staged cards: R372 writes their title */
      var fl = c.getAttribute('data-r373fl'); if (fl === null) { fl = c.getAttribute('title') || ''; c.setAttribute('data-r373fl', fl); }
      var nm = ((c.querySelector('.r312-t b') || c.querySelector('.r312-t') || {}).textContent || c.getAttribute('data-r349'));
      var it = W.hubR312 && W.hubR312.byId && W.hubR312.byId[c.getAttribute('data-r349')], kd = it && KIND[it.s] ? KIND[it.s] + ', ' : '', lab = nm + ', ' + kd + (r.textContent || '').replace(/\s+/g, ' ').trim();
      if (c.getAttribute('aria-label') !== lab) { c.setAttribute('aria-label', lab); c.setAttribute('title', fl ? lab + '. ' + fl : lab); }
    }
  }
  function dflt() {
    var H = W.hubR312, g = ov.querySelector('.r312-cg'), old = ov.querySelector('.r373-df'); if (!H || !g || !g.parentNode) return;
    var on = ov.querySelector('.r312-ct.on'), cat = on ? on.getAttribute('data-i') : 'all', tb = ov.querySelector('.r312-tb.on'), tab = tb ? (tb.getAttribute('data-i') || tb.getAttribute('data-t') || 'looks') : 'looks', txt = '';
    if (tab && tab !== 'looks') { if (old) old.remove(); return; }
    function empty(s) { try { return !H.eqId(s); } catch (e) { return false; } }
    if (ov.querySelector('#find430')?.value)txt='';
    else if (KIND[cat]) { if (empty(cat)) txt = 'Default '+KIND[cat].toLowerCase()+' equipped'; }
    else if (cat === 'all') { var e = Object.keys(KIND).filter(empty).map(function (k) { return KIND[k].toLowerCase(); }); if (e.length) txt = '<b>Default looks in use</b> for: ' + e.join(', ') + '. Equip an item to replace one.'; }
    if (!txt) { if (old) old.remove(); return; }
    if (!old) { old = D.createElement('div'); old.className = 'r373-df'; g.parentNode.insertBefore(old, g); }
    if (old.innerHTML !== txt) old.innerHTML = txt;
  }
  function run() { if (!ov) return; cards(); dflt(); }
  function find() {
    var o = D.getElementById('r312Shop'); if (!o) { setTimeout(find, 500); return; }
    if (ov === o) return; ov = o;
    new MutationObserver(function (changes) { if (busy || changes.every(m=>m.target.closest?.('.r349-disp'))) return; busy = true; setTimeout(function () { busy = false; try { run(); } catch (e) {} }, 70); }).observe(ov, { childList: true, subtree: true });
    try { run(); } catch (e) {}
  }
  find();
  W.hubR373 = { run: run, ov: function () { return ov; },  state: function (c) { return state(c)[0]; }, version: 1 };
})();
