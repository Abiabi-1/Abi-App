// R156: Settings cards - icon on each card head, five labelled groups (order by CSS, cards are never moved)
(function () {
  'use strict';
  var D = document, G = ['Look and comfort', 'Sync and data', 'Day End and tasks', 'Reminders and days', 'Privacy and help', 'More'];
  var M = {
    'Look': [0, '◐'], r117Look: [0, '✦'], r128Card: [0, '☾'],
    'Sync & backup': [1, '⇄'], r115Card: [1, '⛨'], r141Card: [1, '▤'], r106Card: [1, '▥'], r88Del: [1, '⌫'], r88Undo: [1, '↶'], r154Card: [1, '◎'],
    'Day End': [2, '☰'], r137Card: [2, '☑'], r138Card: [2, '↻'], r103Day: [2, '⇆'], r126Card: [2, '▲'], r266Card: [2, '⏱'],
    'Reminders': [3, '◔'], r105Card: [3, '◔'], r101Off: [3, '○'],
    'Privacy': [4, '⛨'], r88Help: [4, '?']
  };
  function run() {
    var wrap = D.querySelector('.st6-main .r86-cards'); if (!wrap) return;
    var cards = wrap.querySelectorAll('.r86-card'), used = {}, idx = 0;
    cards.forEach(function (c) {
      var h = c.querySelector(':scope>h5'); if (!h) return;
      var k = c.id && M[c.id] ? c.id : h.textContent.trim(), m = M[k] || [5, ''];
      idx++;
      if (c.getAttribute('data-r156') !== String(m[0])) { c.setAttribute('data-r156', m[0]); c.style.order = String(m[0] * 100 + idx); }
      if (m[1] && h.getAttribute('data-ic') !== m[1]) h.setAttribute('data-ic', m[1]);
      used[m[0]] = 1;
    });
    Object.keys(used).forEach(function (g) {
      var e = wrap.querySelector('.r156-gh[data-g="' + g + '"]');
      if (!e) { e = D.createElement('div'); e.className = 'r156-gh'; e.setAttribute('data-g', g); e.textContent = G[g]; wrap.appendChild(e); }
      var first = 1e9; wrap.querySelectorAll('.r86-card[data-r156="' + g + '"]').forEach(function (c) { first = Math.min(first, parseInt(c.style.order, 10) || 1e9); });
      var o = String(first - 1); if (e.style.order !== o) e.style.order = o;
    });
  }
  var t = 0; function soon() { if (t) return; t = setTimeout(function () { t = 0; try { run(); } catch (e) {} }, 300); }
  new MutationObserver(soon).observe(D.body, { childList: true, subtree: true });
  D.addEventListener('input', function (e) { var s = e.target; if (s && s.closest && s.closest('.st6-main') && s.type === 'search' || (s && s.closest && s.closest('.st6-main') && s.tagName === 'INPUT' && s.type === 'text')) D.documentElement.classList.toggle('r156-q', !!String(s.value || '').trim()); }, true);
  soon();
})();
