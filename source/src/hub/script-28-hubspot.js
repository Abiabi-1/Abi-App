// ===== Round 11: stage colours, board height, rows-per-page pop-up (Deals, Tickets, Contacts) =====
(function () {
  'use strict';
  var LS = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  function slug(t) {
    t = String(t || '').toLowerCase().trim();
    if (/lost/.test(t)) return 'lost'; if (/^closed won|^won/.test(t)) return 'won'; if (/^closed/.test(t) || /resolved|done/.test(t)) return 'won';
    if (/demo/.test(t)) return 'demo'; if (/going live|^live/.test(t)) return 'live'; if (/interest/.test(t)) return 'interested'; if (/^lead/.test(t)) return 'lead';
    if (/no response|no reply/.test(t)) return 'noresp'; if (/waiting on us/.test(t)) return 'waitus'; if (/waiting/.test(t)) return 'waiting';
    if (/overdue/.test(t)) return 'overdue'; if (/churn/.test(t)) return 'churn'; if (/pending/.test(t)) return 'pending'; return '';
  }
  function tint() {
    Array.prototype.forEach.call(document.querySelectorAll('.tc-col,.cm-col'), function (c) {
      var b = c.querySelector('.cm-colh>b,.tc-ch'); if (!b) return; var s = slug(b.textContent);
      if (s) { if (c.getAttribute('data-stg') !== s) c.setAttribute('data-stg', s); } else c.removeAttribute('data-stg');
    });
  }
  function short() { Array.prototype.forEach.call(document.querySelectorAll('#dealsView .tc-sub2'), function (e) { var t = e.textContent; if (t.indexOf(' · ') > 0) { e.title = t; e.textContent = t.split(' · ')[0]; } }); }
  function fit() {
    var wide = window.innerWidth >= 761;
    Array.prototype.forEach.call(document.querySelectorAll('#dealsView .cm-board,#ticketsView .cm-board,#crmView .cm-board'), function (b) {
      var v = b.closest('#dealsView,#ticketsView,#crmView'); if (!wide || !v || v.offsetParent === null) { b.style.removeProperty('--bh'); return; }
      var top = b.getBoundingClientRect().top + (v.scrollTop || 0), h = Math.max(320, window.innerHeight - top - 18);
      if (b.style.getPropertyValue('--bh') !== h + 'px') b.style.setProperty('--bh', h + 'px');
    });
  }
  // ---- rows per page ----
  var CFG = [
    { view: 'dealsView', key: 'deals', box: '.tc-tbl', rows: '.tc-tr:not(.dl-th)' },
    { view: 'ticketsView', key: 'tickets', box: '.tc-tbl', rows: '.tc-tr:not(.tc-th):not(.dl-th)' },
    { view: 'crmView', key: 'contacts', box: '#crmBody table', rows: 'tbody tr' }
  ];
  var PRESETS = [25, 50, 100, 250, 0];
  function st(k) { var o = LS('hub_pg_' + k) || {}; return { n: typeof o.n === 'number' ? o.n : 0, p: o.p || 0 }; }
  function put(k, o) { try { localStorage.setItem('hub_pg_' + k, JSON.stringify(o)); } catch (e) {} }
  function pages() {
    CFG.forEach(function (c) {
      var v = document.getElementById(c.view), old = v && v.querySelector('.pg-bar'); if (!v) return;
      var box = v.offsetParent === null ? null : v.querySelector(c.box);
      if (!box) { if (old) old.remove(); return; }
      var rows = Array.prototype.slice.call(box.querySelectorAll(c.rows)), s = st(c.key), tot = rows.length, per = s.n > 0 ? s.n : (tot || 1), np = Math.max(1, Math.ceil(tot / per));
      if (s.p >= np) { s.p = np - 1; put(c.key, s); } if (s.p < 0) s.p = 0;
      var a = s.p * per, z = a + per;
      rows.forEach(function (r, i) { var hide = s.n > 0 && (i < a || i >= z); if (r.classList.contains('pg-hide') !== hide) r.classList.toggle('pg-hide', hide); });
      var sig = s.n + '|' + s.p + '|' + tot;
      if (old && old.getAttribute('data-sig') === sig && old.previousElementSibling === box.closest('.tc-tbl,table,div') ) return;
      if (old) old.remove();
      if (!tot) return;
      var bar = document.createElement('div'); bar.className = 'pg-bar'; bar.setAttribute('data-sig', sig); bar.setAttribute('data-k', c.key);
      bar.innerHTML = '<span>Rows</span><button type="button" data-pg="pop" aria-label="Rows per page">' + (s.n > 0 ? s.n : 'All') + ' ▾</button><span>' + (tot ? (s.n > 0 ? (a + 1) + '–' + Math.min(z, tot) : '1–' + tot) : '0') + ' of ' + tot + '</span>' +
        (s.n > 0 ? '<button type="button" data-pg="prev"' + (s.p <= 0 ? ' disabled' : '') + '>‹ Prev</button><button type="button" data-pg="next"' + (s.p >= np - 1 ? ' disabled' : '') + '>Next ›</button>' : '');
      var anchor = box.closest('.tc-tbl') || box; anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    });
  }
  function pop(k) {
    var s = st(k), o = document.createElement('div'); o.className = 'pg-ov';
    o.innerHTML = '<div class="pg-box" role="dialog" aria-label="Rows per page"><h3>Rows to show</h3><div class="pg-opts">' + PRESETS.map(function (n) { return '<button type="button" data-n="' + n + '" class="' + (s.n === n ? 'on' : '') + '">' + (n ? n + ' per page' : 'All') + '</button>'; }).join('') + '</div><div class="pg-row"><input type="number" min="1" step="1" inputmode="numeric" placeholder="Type any number" aria-label="Custom amount"><button type="button" class="pg-go">Show</button></div></div>';
    document.body.appendChild(o);
    function apply(n) { put(k, { n: n, p: 0 }); o.remove(); pages(); }
    o.addEventListener('click', function (e) {
      if (e.target === o) return o.remove();
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-n')) apply(parseInt(b.getAttribute('data-n'), 10) || 0);
      else if (b.classList.contains('pg-go')) { var n = parseInt(o.querySelector('input').value, 10); if (n > 0) apply(n); }
    });
    o.querySelector('input').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var n = parseInt(this.value, 10); if (n > 0) apply(n); } if (e.key === 'Escape') o.remove(); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.pg-bar [data-pg]'); if (!b) return; var bar = b.closest('.pg-bar'), k = bar.getAttribute('data-k'), a = b.getAttribute('data-pg'), s = st(k);
    if (a === 'pop') return pop(k); s.p += a === 'next' ? 1 : -1; put(k, s); pages();
  });
  var q = null;
  function run() { tint(); short(); pages(); fit(); }
  new MutationObserver(function () { if (q) return; q = setTimeout(function () { q = null; run(); }, 70); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', function () { setTimeout(fit, 60); });
  setTimeout(run, 400);
})();
