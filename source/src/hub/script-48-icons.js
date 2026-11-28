// ===== Round 31: theme icons - every colourful emoji / odd symbol used as a UI icon is drawn as a line icon in the current text colour =====
(function () {
  'use strict';
  if (window.__hubGlyphs) return; window.__hubGlyphs = true;
  var P = {
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    alarm: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3"/>',
    flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    cloud: '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 12 3.5 3.5 0 0 0 6 19z"/>',
    down: '<path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16"/>',
    up: '<path d="M12 21V9m0 0-4 4m4-4 4 4M4 3h16"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    pal: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.8-.5-1.2-.3-.4-.5-.7-.5-1.2a1.8 1.8 0 0 1 1.8-1.8H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    ticket: '<path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z"/><path d="M13 5v14" stroke-dasharray="2 2"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
    warn: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    coffee: '<path d="M17 8h1a3 3 0 0 1 0 6h-1M3 8h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM7 2v3M11 2v3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    clip: '<path d="m21 11-9.2 9.2a5.5 5.5 0 0 1-7.8-7.8l9.2-9.2a3.7 3.7 0 0 1 5.2 5.2L9.2 17.6a1.8 1.8 0 0 1-2.6-2.6L15 6.6"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-5-6.7"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4M9 2h6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'
  };
  var MAP = { '🔔': 'bell', '⚙': 'gear', '⏰': 'alarm', '⚑': 'flag', '🔍': 'search', '☰': 'menu', '☁': 'cloud', '⬇': 'down', '⬆': 'up', '📅': 'cal', '🎨': 'pal', '⧉': 'copy', '🗑': 'trash', '✦': 'spark', '👤': 'user', '🎫': 'ticket', '📭': 'inbox', '⚠': 'warn', '☕': 'coffee', '🕒': 'clock', '📎': 'clip', '🎂': 'gift', '🎉': 'star', '👥': 'users', '⏱': 'timer', '☎': 'phone', '🔁': 'repeat', '✎': 'pen', '✉': 'mail', '📧': 'mail' };
  function svg(n, sz) { return '<svg class="gi" viewBox="0 0 24 24" width="' + (sz || 15) + '" height="' + (sz || 15) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>'; }
  window.hubGlyph = function (g) { g = String(g || '').replace(/️/g, ''); return MAP[g] ? svg(MAP[g]) : g; };
  window.hubIcons = { svg: svg, map: MAP };
  var RX = /^(\s*)([\u{1F300}-\u{1FAFF}☀-➿⬆⬇⏰⏱⧉⭐✉])️?/u, SKIP = /^(SCRIPT|STYLE|TEXTAREA|OPTION|SELECT|INPUT|TITLE|SVG|CODE|PRE)$/;
  function keep(n) { for (var e = n.parentNode; e && e.nodeType === 1; e = e.parentNode) { if (SKIP.test(e.tagName) || (e.hasAttribute && (e.hasAttribute('data-keep-glyph') || e.hasAttribute('contenteditable'))) || (e.classList && (e.classList.contains('nr-pick') || e.classList.contains('fo-pick') || e.classList.contains('nr-ic') || e.classList.contains('tk-fico')))) return true; } return false; }
  function fix(root) {
    if (!root) return; var w = document.createTreeWalker(root.nodeType === 3 ? root.parentNode : root, NodeFilter.SHOW_TEXT, null), n, list = [];
    if (root.nodeType === 3) list.push(root); else while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var m = RX.exec(t.nodeValue || ''); if (!m || !MAP[m[2]] || keep(t)) return;
      var sp = document.createElement('span'); sp.className = 'gi-w'; sp.innerHTML = svg(MAP[m[2]]);
      var rest = t.nodeValue.slice(m[0].length); if (m[1]) t.parentNode.insertBefore(document.createTextNode(m[1]), t);
      t.parentNode.insertBefore(sp, t); t.nodeValue = rest.replace(/^\s?/, rest && !/^\s*$/.test(rest) ? ' ' : '');
    });
  }
  var st = document.createElement('style'); st.textContent = '.gi-w{display:inline-flex;vertical-align:-.2em;line-height:0}.gi{flex:none;display:block}'; document.head.appendChild(st);
  var q = []; var sched = false;
  function run() { sched = false; var l = q; q = []; l.forEach(function (n) { try { if (document.documentElement.contains(n)) fix(n); } catch (e) {} }); }
  new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') q.push(m.target); else m.addedNodes.forEach(function (n) { if (n.nodeType === 1 || n.nodeType === 3) q.push(n); }); }); if (!sched) { sched = true; (window.requestAnimationFrame || setTimeout)(run); } }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  setTimeout(function () { fix(document.body); }, 100);
})();
