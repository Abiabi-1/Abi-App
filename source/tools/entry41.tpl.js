// Round 41: entry helpers for Day End and Won Deals – repeat caller hint + suggestions, duplicate guard, one-tap follow-up, paste & parse, keyboard hints, pinned filters
(function () {
  'use strict';
  if (window.__hubEntry41) return; window.__hubEntry41 = true;
  var PAR = window; try { if (window.parent && window.parent !== window && window.parent.document) PAR = window.parent; } catch (e) { PAR = window; }
  var D = document, IS_DEALS = !!D.getElementById('fNumber');
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function dg(s) { return String(s || '').replace(/\D/g, ''); }
  function tail(s) { var L = window.hubLink; if (L && L.isLink(s)) return L.key(s); var d = dg(s); return d.length >= 6 ? d.slice(-7) : ''; }   // Round 55: a link is recognised by its HubSpot id, never by the digits of a task id
  function cfg() { try { return PAR.hubComfort ? PAR.hubComfort.cfg() : {}; } catch (e) { return {}; } }
  function ago(ms) { var m = Math.floor((Date.now() - ms) / 60000); if (m < 2) return 'just now'; if (m < 60) return m + ' min ago'; var h = Math.floor(m / 60); if (h < 24) return h + ' h ago'; var d = Math.floor(h / 24); return d + (d === 1 ? ' day ago' : ' days ago'); }
  // ---- history for a number: every Day End entry + every Won Deal ----
  var cache = null, cacheAt = 0;
  function all() {
    if (cache && Date.now() - cacheAt < 4000) return cache; var out = [];
    var days = jget('dayEndReport_v6', {}); days = days && days.days ? days.days : days;
    Object.keys(days || {}).forEach(function (dk) { var d = days[dk]; Object.keys((d && d.hours) || {}).forEach(function (hk) { var h = d.hours[hk]; ['tasks', 'calls', 'whatsapp'].forEach(function (sk) { (h[sk] || []).forEach(function (e) { if (!e) return; var o = typeof e === 'object' ? e : { notes: String(e) }; var nums = [o.number, o.sender].concat(o.phones || []).filter(Boolean); var txt = typeof e === 'string' ? e : ''; if (!nums.length && txt) { var m = txt.match(/\+?\d[\d\s-]{5,}/); if (m) nums = [m[0]]; } var at = o.at || Date.parse(dk + 'T' + hk.replace(':', ':') + ':00') || 0; nums.forEach(function (n) { var t = tail(n); if (t) out.push({ t: t, at: at, name: o.deal || o.name || '', stage: o.stage || '', notes: o.notes || '', sk: sk }); }); }); }); }); });
    var dl = jget('deals_v1', null), list = dl && Array.isArray(dl.list) ? dl.list : Array.isArray(dl) ? dl : [];
    list.forEach(function (d) { [d.number].concat(d.phones || []).forEach(function (n) { var t = tail(n); if (t) out.push({ t: t, at: d.ts || 0, name: d.deal || '', stage: d.status || '', notes: d.notes || '', sk: 'deal' }); }); });
    cache = out; cacheAt = Date.now(); return out;
  }
  function histFor(num) { var t = tail(num); if (!t) return null; var m = all().filter(function (x) { return x.t === t; }); if (!m.length) return null; m.sort(function (a, b) { return b.at - a.at; }); return { n: m.length, last: m[0] }; }
  function deals() { try { return PAR.hubDeals.deals().list.map(function (d) { return { name: d.name || '', num: (d.numbers || [])[0] || '' }; }); } catch (e) { return []; } }
  // ---- form groups ----
  function groupOf(num) { var root = num.closest('form,.section,.qa-body,#qaForm,.qa-panel,.card,.panel,.field-grid') || num.parentNode.parentNode; return { root: root, num: num, deal: root.querySelector('[data-f=deal],#fDeal,#qDeal'), notes: root.querySelector('[data-f=notes],#fNotes,#qNotes'), email: root.querySelector('[data-f=email],#fEmail,#qEmail') }; }
  function fire(el) { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
  function setVal(el, v) { if (!el) return; el.value = v; fire(el); }
  function hint(g) {
    var box = g.num.parentNode.querySelector(':scope > .e41-hint'); var v = g.num.value, h = histFor(v), q = (g.deal && g.deal.value || '').toLowerCase(), sug = [];
    if (dg(v).length >= 3 || (!v && q.length >= 3)) { var dd = deals(), dv = dg(v); sug = dd.filter(function (d) { return dv.length >= 3 ? dg(d.num).indexOf(dv) >= 0 && dg(d.num) !== dv : d.name.toLowerCase().indexOf(q) >= 0; }).slice(0, 3); }
    if (!h && !sug.length) { if (box) box.remove(); return; }
    if (!box) { box = D.createElement('div'); box.className = 'e41-hint'; g.num.insertAdjacentElement('afterend', box); }
    var html = h ? '<span class="e41-h">Seen <b>' + h.n + '×</b> · last ' + esc(ago(h.last.at || Date.now())) + (h.last.stage ? ' · ' + esc(h.last.stage) : '') + (h.last.name ? ' · ' + esc(h.last.name) : '') + '</span>' : '';
    html += sug.map(function (d, i) { return '<button type="button" class="e41-s" data-n="' + esc(d.num) + '" data-d="' + esc(d.name) + '">' + esc(d.name || d.num) + (d.num ? ' · ' + esc(d.num) : '') + '</button>'; }).join('');
    if (box._h !== html) { box._h = html; box.innerHTML = html; }
  }
  D.addEventListener('input', function (e) { var t = e.target; if (!t || !t.matches) return; if (t.matches('[data-f=number],#fNumber,#qNumber')) hint(groupOf(t)); else if (t.matches('[data-f=deal],#fDeal,#qDeal')) { var n = groupOf(t).num; if (n && !n.value) hint(groupOf(n)); } }, true);
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.e41-s'); if (!b) return; e.preventDefault(); var g = groupOf(b.parentNode.previousElementSibling && b.parentNode.previousElementSibling.matches && b.parentNode.previousElementSibling.matches('input') ? b.parentNode.previousElementSibling : b.parentNode.parentNode.querySelector('[data-f=number],#fNumber,#qNumber')); setVal(g.num, b.getAttribute('data-n')); if (g.deal && !g.deal.value) setVal(g.deal, b.getAttribute('data-d')); b.parentNode.remove(); try { g.notes && g.notes.focus(); } catch (x) {} }, true);
  // ---- duplicate guard + one-tap follow-up ----
  var OK = false, FU = null;
  function addCtl(el) { return el && el.closest && el.closest('[data-add],#qaAdd,#addBtn,#qaAddBtn'); }
  function ctx(btn) { var root = btn.closest('.section,#qaForm,.qa-panel,form,.card') || D; var num = root.querySelector('[data-f=number],#fNumber,#qNumber'); return num ? groupOf(num) : null; }
  function feat(k) { try { return PAR.hubFeat ? PAR.hubFeat.on(k) : true; } catch (e) { return true; } }
  function guard(e, btn) {
    if (OK || !feat('dup')) return; var g = ctx(btn); if (!g || !g.num) return; var v = g.num.value; if (tail(v) === '' ) return; if (/save changes/i.test(btn.textContent || '')) return;
    var h = histFor(v); if (h && h.last.at && Date.now() - h.last.at < 10 * 60000 && Date.now() - h.last.at > -60000 && h.last.sk !== 'deal') {
      e.preventDefault(); e.stopImmediatePropagation(); sheet('<b>Already saved ' + esc(ago(h.last.at)) + '</b><span>' + esc(v) + (h.last.name ? ' · ' + esc(h.last.name) : '') + (h.last.notes ? ' · ' + esc(h.last.notes).slice(0, 80) : '') + '</span>', [['Add anyway', function () { OK = true; btn.click(); OK = false; }, 1], ['Cancel', null]]); return false;
    }
  }
  function sheet(html, btns) { var o = D.createElement('div'); o.className = 'e41-ov'; o.innerHTML = '<div class="e41-sh">' + html + '<div class="e41-act">' + btns.map(function (b, i) { return '<button type="button" data-i="' + i + '" class="' + (b[2] ? 'p' : '') + '">' + b[0] + '</button>'; }).join('') + '</div></div>'; D.body.appendChild(o); o.addEventListener('click', function (e) { var b = e.target.closest('button'); if (e.target === o || b) { o.remove(); if (b) { var f = btns[+b.getAttribute('data-i')][1]; if (f) f(); } } }); }
  window.addEventListener('click', function (e) { var b = addCtl(e.target); if (!b) return; var r = guard(e, b); if (r === false) return; prep(b); }, true);
  window.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || !e.target || e.target.tagName !== 'INPUT') return; var g = e.target.matches('[data-f=number],#fNumber,#qNumber') ? groupOf(e.target) : null; var root = e.target.closest('.section,#qaForm,form,.card'); var btn = root && root.querySelector('[data-add],#qaAdd,#addBtn'); if (!btn) return; if (guard(e, btn) === false) return; prep(btn); }, true);
  function prep(btn) { var g = ctx(btn); if (!g || !g.num) return; var rec = { num: g.num.value.trim(), name: g.deal ? g.deal.value.trim() : '', notes: g.notes ? g.notes.value.trim() : '', el: g.num, at: Date.now() }; if (!rec.num && !rec.name) return; FU = rec; setTimeout(function () { if (FU !== rec) return; cache = null; var h = rec.num ? histFor(rec.num) : null, saved = h && h.last.at >= rec.at - 1500; if (!rec.num) saved = !D.contains(g.num) || !g.num.value.trim(); if (saved) followUp(rec); }, 900); }
  function ymd(add) { var d = new Date(); d.setDate(d.getDate() + add); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function followUp(rec) {
    if (cfg().fu === false || !feat('fu')) return; cache = null; var old = D.querySelector('.e41-fu'); if (old) old.remove();
    var el = D.createElement('div'); el.className = 'e41-fu'; el.innerHTML = '<span>Follow up with <b>' + esc(rec.name || rec.num) + '</b>?</span><button type="button" data-d="1">Tomorrow</button><button type="button" data-d="3">3 days</button><button type="button" data-d="7">Next week</button><button type="button" data-d="0" aria-label="No">✕</button>'; D.body.appendChild(el);
    el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var n = +b.getAttribute('data-d'); if (n && PAR.hubTasksAdd) { PAR.hubTasksAdd({ id: 'fu41-' + Date.now(), title: 'Follow up – ' + (rec.name || rec.num), notes: String(rec.notes || '').slice(0, 200), due: ymd(n), time: '', remind: null, priority: 'normal', folder: '', nums: rec.num ? [rec.num] : [], created: Date.now(), auto: false }); try { PAR.hubLib.toast('Follow-up task set'); } catch (x) {} try { PAR.hubTick && PAR.hubTick(); } catch (x) {} } el.remove(); });
    setTimeout(function () { el.remove(); }, 14000);
  }
  // ---- keyboard hints ----
  function hints() {
    D.querySelectorAll('[data-f=number],#fNumber,#qNumber,[data-f=sender]').forEach(function (i) { if (i.__k41) return; i.__k41 = 1; i.setAttribute('inputmode', i.matches('[data-f=sender]') ? 'text' : 'url'); i.setAttribute('autocomplete', 'off'); i.setAttribute('autocorrect', 'off'); i.setAttribute('autocapitalize', 'off'); i.setAttribute('enterkeyhint', 'next'); });
    D.querySelectorAll('[data-f=email],#fEmail,#qEmail').forEach(function (i) { if (i.__k41) return; i.__k41 = 1; i.setAttribute('inputmode', 'email'); i.setAttribute('autocapitalize', 'off'); i.setAttribute('autocorrect', 'off'); });
    D.querySelectorAll('[data-f=deal],#fDeal,#qDeal').forEach(function (i) { if (i.__k41) return; i.__k41 = 1; i.setAttribute('autocapitalize', 'words'); i.setAttribute('autocorrect', 'off'); i.setAttribute('enterkeyhint', 'next'); });
    D.querySelectorAll('[data-f=notes],#fNotes,#qNotes').forEach(function (i) { if (i.__k41) return; i.__k41 = 1; i.setAttribute('autocapitalize', 'sentences'); i.setAttribute('enterkeyhint', 'done'); });
  }
  // ---- pinned filter chips (long-press to pin; pinned come first) ----
  var PK = 'hub_pins_v1';
  function pins() { var p = jget(PK, []); return Array.isArray(p) ? p : []; }
  function pinKey(b) { return (b.getAttribute('data-rcf') != null ? 'd:' + b.getAttribute('data-rcf') : b.getAttribute('data-f') != null ? 'w:' + b.getAttribute('data-f') : ''); }
  function paintPins() { var P = pins(); D.querySelectorAll('#rcBar button[data-rcf],#q39Fb button[data-f]').forEach(function (b) { var k = pinKey(b), on = P.indexOf(k) >= 0; if (b.classList.contains('e41-pin') !== on) b.classList.toggle('e41-pin', on); var o = on ? -1 : 0; if (b.style.order !== String(o)) b.style.order = o; }); }
  var lp = null; D.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('#rcBar button[data-rcf],#q39Fb button[data-f]'); if (!b || !pinKey(b) || pinKey(b) === 'd:' || pinKey(b) === 'w:') return; lp = setTimeout(function () { var P = pins(), k = pinKey(b), i = P.indexOf(k); if (i >= 0) P.splice(i, 1); else P.push(k); try { localStorage.setItem(PK, JSON.stringify(P)); } catch (x) {} b.__lp = Date.now(); paintPins(); try { PAR.hubLib.toast(i >= 0 ? 'Unpinned' : 'Pinned to the front'); } catch (x) {} }, 650); }, true);
  ['pointerup', 'pointercancel', 'pointermove'].forEach(function (n) { D.addEventListener(n, function () { clearTimeout(lp); }, true); });
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (b && b.__lp && Date.now() - b.__lp < 800) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  var T = 0; function soon() { if (!T) T = setTimeout(function () { T = 0; hints(); paintPins(); }, 200); }
  try { new MutationObserver(soon).observe(D.body, { childList: true, subtree: true }); } catch (e) { setInterval(soon, 900); }
  soon();
  // ---- drafts: Won Deals form + Quick Add keep what you typed ----
  if (IS_DEALS) {
    var DK = 'hub_dealdraft_v1', ids = ['fNumber', 'fEmail', 'fDeal', 'fNotes', 'qNumber', 'qEmail', 'qDeal', 'qNotes'];
    function save() { var o = {}; ids.forEach(function (i) { var e = D.getElementById(i); if (e && e.value) o[i] = e.value; }); try { if (Object.keys(o).length) localStorage.setItem(DK, JSON.stringify(o)); else localStorage.removeItem(DK); } catch (e) {} }
    D.addEventListener('input', function (e) { if (e.target && ids.indexOf(e.target.id) >= 0) save(); }, true);
    D.addEventListener('click', function (e) { if (addCtl(e.target)) setTimeout(save, 900); }, true);
    setTimeout(function () { var o = jget(DK, null); if (!o) return; var any = false; ids.forEach(function (i) { var e = D.getElementById(i); if (e && !e.value && o[i]) { e.value = o[i]; any = true; } }); if (any) { try { PAR.hubLib.toast('Draft restored'); } catch (e) {} } }, 900);
  }
  var st = D.createElement('style');
  st.textContent = '.e41-hint{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:4px 0 2px;min-width:0;font-size:.7rem}.e41-h{color:var(--accent,#e11d2e);opacity:.9}.e41-h b{font-weight:700}.e41-s{font:inherit;font-size:.68rem;padding:3px 9px;border-radius:999px;border:1px dashed var(--accent,#e11d2e);background:transparent;color:inherit;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.e41-s:hover{background:rgba(var(--accent-rgb,225,42,57),.15)}' +
    '.e41-ov{position:fixed;inset:0;z-index:2147483300;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box}.e41-sh{box-sizing:border-box;width:min(100%,380px);display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:14px;border:1px solid var(--accent,#e11d2e);background:var(--card-solid,#1b1b1f);color:var(--text,#f2f2f2);font-size:.85rem;box-shadow:var(--shadow,0 8px 30px rgba(0,0,0,.6))}.e41-sh span{opacity:.75;font-size:.78rem;overflow-wrap:anywhere}.e41-act{display:flex;gap:8px;justify-content:flex-end;margin-top:4px}.e41-act button,.e41-fu button{font:inherit;font-size:.74rem;font-weight:600;padding:6px 12px;border-radius:9px;border:1px solid var(--border,rgba(128,128,128,.5));background:transparent;color:inherit;cursor:pointer}.e41-act .p{background:var(--accent,#e11d2e);border-color:transparent;color:#fff}' +
    '.e41-fu{position:fixed;left:8px;right:8px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:2147482300;margin:0 auto;max-width:460px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 12px;border-radius:14px;border:1px solid var(--accent,#e11d2e);background:var(--card-solid,#1b1b1f);color:var(--text,#f2f2f2);font-size:.78rem;box-shadow:var(--shadow,0 8px 30px rgba(0,0,0,.6));box-sizing:border-box}.e41-fu span{flex:1 1 140px;min-width:0;overflow-wrap:anywhere}.e41-fu button:hover{border-color:var(--accent,#e11d2e)}' +
    '.e41-pin::before{content:"★ ";color:var(--amber,#fbbf24)}';
  D.head.appendChild(st);
  window.hubEntry41 = { hist: histFor, hints: hints, prep: prep, followUp: followUp, cfg: cfg };
})();
