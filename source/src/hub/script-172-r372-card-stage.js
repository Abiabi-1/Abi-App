// ===== Round 372: item quality brief 201-280, card finish. Every Legendary / Mythic card shows its selected cosmetic stage as a small chip under the rarity line ("Stage 3 of 5" + one pip per stage: filled = unlocked, ring = selected, dim = locked), separate from the asteroid tier badge (items 238, 261, 262), and every card carries the full name, rarity and stage as its title text for touch / keyboard users (278). The chip sits in the text row, never over the art (260). Nothing is saved; nothing in the card art changes.
(function () {
  var W = window, D = document; if (W.hubR372) return;
  var ov = null, busy = false, st = D.createElement('style'); st.id = 'hubR372st';
  st.textContent = '.r372-st{display:flex;align-items:center;gap:6px;margin:2px 0 0;font-size:10.5px;line-height:1.2;color:rgba(var(--c,200,200,200),.95);white-space:nowrap;overflow:hidden}.r372-st b{font-weight:600}.r372-pp{display:inline-flex;gap:3px}.r372-pp i{width:6px;height:6px;border-radius:50%;background:rgba(var(--c,200,200,200),.9);display:block}.r372-pp i.lk{background:rgba(255,255,255,.14)}.r372-pp i.sl{box-shadow:0 0 0 1.5px #000,0 0 0 2.5px rgba(var(--c,200,200,200),.95)}';
  (D.head || D.documentElement).appendChild(st);
  function info(id) { var L = W.hubR351l; if (!L || !L.count || !L.count[id]) return null; var n = L.count[id]; return { n: n, u: L.unlocked(id), s: L.cur(id) }; }
  function decorate() {
    if (!ov) return; var state=W.hubR312.shop(), cards = ov.querySelectorAll('.r312-c[data-r349]'), i;
    for (i = 0; i < cards.length; i++) {
      var c = cards[i], id = c.getAttribute('data-r349'), f = info(id); if (!f) continue;
      var nm = (c.querySelector('.r312-t') || {}).textContent || id, rar = (c.querySelector('.r312-r') || {}).textContent || '';
      var lab = nm + ', ' + rar.replace(/\s+/g, ' ').trim() + ', stage ' + f.s + ' of ' + f.n + (f.u < f.n ? ', stages ' + (f.u + 1) + ' to ' + f.n + ' locked' : '');
      c.setAttribute('title', lab); c.setAttribute('aria-label', lab);
      var owned=!!state.own[id], count=state.ep?.[id]||0, stage=W.hubR351l.stages[id][f.s-1].split(':')[0];
      if(!owned) f.u=0;
      var name=stage.length>26?'Stage '+f.s:stage;
      var ch=c.querySelector('.r372-st'),html='<b>'+['','I','II','III','IV','V'][f.s]+' · '+name.replace(/</g,'&lt;')+'</b><span class="r372-pp">';
      for (var k = 1; k <= f.n; k++) html += '<i class="' + (k > f.u ? 'lk' : '') + (k === f.s && owned ? ' sl' : '') + '" style="--pc:'+(k<=f.u?100:owned&&k===f.u+1?count%200/2:0)+'%"></i>';
      html += '</span>'+(owned?'<small>'+(f.u===f.n?'Fully evolved':count+' / '+(f.u*200)+' entries')+'</small>':'');
      if (ch) { if (ch.getAttribute('data-k') !== f.s + '/' + f.u + '/' + count) { ch.innerHTML = html; ch.setAttribute('data-k', f.s + '/' + f.u + '/' + count); } continue; }
      ch = D.createElement('div'); ch.className = 'r372-st'; ch.setAttribute('data-k', f.s + '/' + f.u + '/' + count); ch.innerHTML = html;
      var r = c.querySelector('.r312-r'); if (r && r.parentNode) r.parentNode.insertBefore(ch, r.nextSibling);
    }
  }
  function find() {
    var o = D.getElementById('r312Shop'); if (!o) { setTimeout(find, 500); return; }
    if (ov === o) return; ov = o;
    new MutationObserver(function (changes) { if (busy || changes.every(m=>m.target.closest?.('.r349-disp'))) return; busy = true; setTimeout(function () { busy = false; try { decorate(); } catch (e) {} }, 60); }).observe(ov, { childList: true, subtree: true });
    try { decorate(); } catch (e) {}
  }
  find();
  W.hubR372 = { decorate: decorate, version: 1 };
})();
