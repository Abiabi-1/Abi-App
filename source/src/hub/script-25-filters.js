
// ===== hubXF: the Contacts filter set (last activity, email, billing, follow-up) for Deals, Tickets and Lost Deals =====
(function () {
  'use strict';
  var ST = {};
  var ACT = [['today', 'Today'], ['7', 'Within 7 days'], ['30', 'Within 30 days'], ['o7', 'Over 7 days ago'], ['o30', 'Over 30 days ago']];
  var CAPS = { act: ['xfAct', 'Activity: any', ACT], email: ['xfEmail', 'Email: any', [['with', 'Has an email'], ['without', 'No email']]], billing: ['xfBill', 'Any billing', [['Monthly', 'Monthly'], ['Biannual', 'Biannual'], ['Annual', 'Annual']]], fu: ['xfFu', 'Any follow-up', [['due', 'Follow-up due / overdue'], ['set', 'Follow-up set'], ['none', 'No follow-up']]] };
  var REACH = [['sent', 'Sent (green)'], ['none', 'Not sent yet'], ['bad', 'Unable to send (red)']];
  var WITH = function (a, b) { return [['with', a], ['without', b]]; };
  CAPS.wa = ['xfWa', 'WhatsApp: any', REACH.map(function (o) { return [o[0], 'WhatsApp: ' + o[1].toLowerCase()]; })];
  CAPS.mail = ['xfMail', 'Email sent: any', REACH.map(function (o) { return [o[0], 'Email: ' + o[1].toLowerCase()]; })];
  CAPS.note = ['xfNote', 'Notes: any', WITH('Has notes', 'No notes')];
  CAPS.phone = ['xfPhone', 'Number: any', WITH('Has a number', 'No number')];
  CAPS.price = ['xfPrice', 'Price: any', WITH('Has a price', 'No price')];
  CAPS.tk = ['xfTk', 'Tickets: any', WITH('Has tickets', 'No tickets')];
  CAPS.done = ['xfDone', 'Day End tasks: any', WITH('Has completed tasks', 'None completed')];
  CAPS.created = ['xfCreated', 'Created: any', ACT];
  CAPS.tstatus = ['xfTst', 'Status: any', [['open', 'Open'], ['closed', 'Closed']]];
  CAPS.stuck = ['xfStuck', 'Stuck: any', [['stuck', 'Stuck (quiet for N days)'], ['ok', 'Active']]];
  CAPS.due = ['xfDue', 'Due date: any', [['set', 'Has a due date'], ['none', 'No due date'], ['over', 'Overdue']]];
  function st(v) { return ST[v] = ST[v] || {}; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ui(view, caps) {
    var s = st(view); return caps.map(function (k) { var c = CAPS[k]; return '<select data-xf="' + k + '" aria-label="' + esc(c[1]) + '"><option value="">' + esc(c[1]) + '</option>' + c[2].map(function (o) { return '<option value="' + esc(o[0]) + '"' + (s[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }).join('');
  }
  function days(ts) { return ts ? (Date.now() - ts) / 864e5 : 1e9; }
  function pass(view, r) {
    var s = ST[view]; if (!s) return true;
    if (s.act) { var d = days(r.ts), today = r.ts && new Date(r.ts).toDateString() === new Date().toDateString(); if (s.act === 'today' && !today) return false; if (s.act === '7' && d > 7) return false; if (s.act === '30' && d > 30) return false; if (s.act === 'o7' && d <= 7) return false; if (s.act === 'o30' && d <= 30) return false; }
    function g(k) { var v = r[k]; return typeof v === 'function' ? v() : v; }
    if (s.wa && g('wa') !== s.wa) return false; if (s.mail && g('mail') !== s.mail) return false;
    if (s.note === 'with' && !g('note')) return false; if (s.note === 'without' && g('note')) return false;
    if (s.phone === 'with' && !g('phone')) return false; if (s.phone === 'without' && g('phone')) return false;
    if (s.price === 'with' && !(parseFloat(g('price')) > 0)) return false; if (s.price === 'without' && parseFloat(g('price')) > 0) return false;
    if (s.tk === 'with' && !g('tk')) return false; if (s.tk === 'without' && g('tk')) return false;
    if (s.done === 'with' && !g('done')) return false; if (s.done === 'without' && g('done')) return false;
    if (s.stuck && (g('stuck') ? 'stuck' : 'ok') !== s.stuck) return false;
    if (s.tstatus && g('status') !== s.tstatus) return false;
    if (s.due) { var tk = new Date(), kk = tk.getFullYear() + '-' + String(tk.getMonth() + 1).padStart(2, '0') + '-' + String(tk.getDate()).padStart(2, '0'), dv = g('due'); if (s.due === 'set' && !dv) return false; if (s.due === 'none' && dv) return false; if (s.due === 'over' && !(dv && dv < kk && g('status') !== 'closed')) return false; }
    if (s.created) { var cd = days(g('created')), ct = g('created') && new Date(g('created')).toDateString() === new Date().toDateString(); if (s.created === 'today' && !ct) return false; if (s.created === '7' && cd > 7) return false; if (s.created === '30' && cd > 30) return false; if (s.created === 'o7' && cd <= 7) return false; if (s.created === 'o30' && cd <= 30) return false; }
    if (s.email === 'with' && !r.email) return false; if (s.email === 'without' && r.email) return false;
    if (s.billing && r.billing !== s.billing) return false;
    if (s.fu) { var t = new Date(), k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); if (s.fu === 'due' && !(r.fu && r.fu <= k)) return false; if (s.fu === 'set' && !r.fu) return false; if (s.fu === 'none' && r.fu) return false; }
    return true;
  }
  function bind(viewId, view, rerender) {
    var v = document.getElementById(viewId); if (!v) return;
    v.addEventListener('change', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-xf'); if (!k) return; st(view)[k] = e.target.value; rerender(); });
  }
  window.hubXF = { ui: ui, pass: pass, bind: bind, state: st };
})();
