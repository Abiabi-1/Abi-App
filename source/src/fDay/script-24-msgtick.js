// ===== Round 48 (was Round 45): the WhatsApp / Email confirmation buttons beneath the icons of an entry =====
// One small button under each icon: not toggled (default) -> ✓ -> ✗ -> not toggled. ✓ completes the matching to-do, anything else reopens it.
(function () {
  'use strict';
  if (window.__hubMsgTick) return; window.__hubMsgTick = true;
  function P() { try { return window.parent && window.parent !== window ? window.parent : null; } catch (e) { return null; } }
  var T = 0, busy = false, TXT = { y: '✓', n: '✗', '': '' };
  function paint(b, s) { b.setAttribute('data-s', s); b.textContent = TXT[s]; }
  function scan() {
    // an entry whose to-do was ticked in Tasks shows a tick even if the button itself was never pressed
    T = 0; var p = P(), M = p && p.hubMsgAuto; if (!M || typeof selDay === 'undefined') return;
    var blocks = document.getElementById('blocks'); if (!blocks) return;
    var map = {}; try { if (selDay >= M.minDay() && selDay <= todayKey()) map = M.refs(selDay); } catch (e) {}
    busy = true;
    try {
      blocks.querySelectorAll('.entry-tk').forEach(function (b) {
        if (b.getAttribute('data-s')) return; var r = map[b.dataset.hk + '|' + b.dataset.sk + '|' + b.dataset.i + '|' + b.dataset.tk];
        if (r && r.done && r.state !== 'inbound') paint(b, 'y');
      });
    } finally { setTimeout(function () { busy = false; }, 0); }
  }
  function soon() { if (busy) return; if (!T) T = setTimeout(scan, 160); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.entry-tk'); if (!b) return; e.preventDefault(); e.stopPropagation();
    var hk = b.dataset.hk, sk = b.dataset.sk, i = parseInt(b.dataset.i, 10), k = b.dataset.tk, cur = b.getAttribute('data-s') || '', next = cur === '' ? 'y' : cur === 'y' ? 'n' : '';
    var arr = ((state.hours || {})[hk] || {})[sk]; if (!arr || arr[i] == null) return; var en = arr[i];
    if (typeof en === 'string') { en = taskFromString(en); arr[i] = en; }
    en.tk = en.tk || {}; if (next) en.tk[k] = next; else delete en.tk[k]; if (!Object.keys(en.tk).length) delete en.tk;
    saveState();
    var p = P(), M = p && p.hubMsgAuto;
    try { if (M) { var r = M.refs(selDay)[hk + '|' + sk + '|' + i + '|' + k]; if (r && ((next === 'y') !== !!r.done)) M.toggle(r.id); } } catch (x) {}
    renderBlocks();
  }, true);
  try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { setInterval(soon, 900); }
  window.addEventListener('storage', soon); setInterval(soon, 4000); soon();
  var st = document.createElement('style');
  st.textContent = '.entry-mkw{display:inline-flex;flex-direction:column;align-items:center;gap:2px;flex:0 0 auto}' +
    '.entry-tk{box-sizing:border-box;flex:0 0 auto;width:24px;height:13px;padding:0;border-radius:7px;border:1px solid var(--border,rgba(128,128,128,.45));background:transparent;color:var(--text3,#9a8f92);font-weight:700;font-size:.58rem;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:background .15s,border-color .15s,color .15s}' +
    '.entry-tk:hover{border-color:var(--accent,#e11d2e)}.entry-tk[data-s="y"]{color:var(--green,#4ade80);border-color:rgba(74,222,128,.6);background:rgba(74,222,128,.14)}.entry-tk[data-s="n"]{color:var(--rose,#f87171);border-color:rgba(248,113,113,.6);background:rgba(248,113,113,.14)}';
  document.head.appendChild(st);
  window.hubMsgTick = { scan: scan };
})();
