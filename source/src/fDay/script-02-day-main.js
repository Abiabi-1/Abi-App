  // Round 143: two things at once. It writes only when the value changes - these ran on every clock tick
  // and set the same strings over and over - and on a day off it no longer contradicts the "Day off" badge:
  // "Day off" when no shift is running, "Day off \u00b7 working" when one is, since a shift on a day off is
  // real and the clock should keep running.
  function setPhase(cls, text) {
    var off = false;
    try { var P = window.parent; off = !!(P && P.hubOff && P.hubOff.isOff(new Date())); } catch (e) {}
    if (off) text = (cls === 'live') ? 'Day off \u00b7 working' : 'Day off';
    var c = 'shift-phase ' + cls;
    if (shiftPhase.className !== c) shiftPhase.className = c;
    if (shiftPhaseText.textContent !== text) shiftPhaseText.textContent = text;
  }

const STATE_KEY = 'dayEndReport_v5';   // old single-day key, read once to migrate
// Round 439: this page saves its whole list from memory. If the stored list changed since this page last read or saved it (an update
// from the cloud, another section), saving would erase that change. Then both are combined with the cloud's own three-way merge.
var stSeen = { raw: null, base: null };
function safeWrite(key, mine) {
  var raw = localStorage.getItem(key), out = mine;
  if (raw !== null && stSeen.base !== null && raw !== stSeen.raw) { try { out = window.parent.hubCloud.mergeStr(stSeen.base, mine, raw, []); } catch (e) { out = mine; } }
  localStorage.setItem(key, out);
  stSeen = { raw: out === mine ? localStorage.getItem(key) : null, base: mine };   // raw null: this page has not read the other side's rows yet, so the next save combines again
}
const DAYS_KEY = 'dayEndReport_v6';    // all days live here
const THEME_KEY = 'dayEndReport_theme';
const SECTION_KEYS = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'];
const SEED_DAYS = {"2026-11-15": {"shiftStart": "09:00", "shiftEnd": "21:00", "hours": {"10:00": {"tasks": [], "calls": [], "whatsapp": [], "tickets": ["[[TRAINING] SAMPLE TRADERS] Completed staff training. Covered making sales, managing bills, adding products and barcodes, receiving inventory, stock adjustments and purchase orders. Showed them how to add cost prices, create users and set permission levels. Each of the staff practised on their own."], "other": []}, "11:00": {"tasks": [], "calls": [], "whatsapp": [], "tickets": ["[[TRAINING] SAMPLE TRADERS] Second session. Repeated the stock and purchase-order steps, then went through end-of-day reports and refunds."], "other": []}, "12:00": {"tasks": ["[SIGNUP] Example Cafe, Called about the renewal. They have something to discuss about a new account and asked us to call back at 2:30.", "[SIGNUP] Sample Kitchen, Called about the renewal. Asked us to try the second contact instead - no answer there either.", "[SIGNUP] Demo Supplies Pvt Ltd, Trying it out. Will confirm a demo time and call back.", "[SIGNUP] Placeholder Point, Asked for a demo and would prefer 2:30pm today.", "[SIGNUP] Test Trading Pvt Ltd, Would like a demo at 5:30pm today."], "calls": ["Called to ask how to log in to the mobile app. Already signed in, sorted."], "whatsapp": ["Sent the current offer."], "tickets": [], "other": []}, "13:00": {"tasks": ["[SIGNUP] Island Mart, No answer, following up on WhatsApp.", "[SIGNUP] Northstone Private Limited, Also interested in hardware. Asked for details and a demo alongside the hardware setup.", "[SIGNUP] Sample Education, Moved to their own software. No complaints, just a switch.", "[SIGNUP] Placeholder Builders Pvt Ltd, Not in use yet, which is why it lapsed. Said they will pay and carry on."], "calls": [], "whatsapp": [], "tickets": [], "other": []}, "14:00": {"tasks": [], "calls": ["Called to ask how to edit print templates and how to take split payments."], "whatsapp": [], "tickets": ["[[ONLINE DEMO] PLACEHOLDER POINT] Gave a full demo. Asked how to reach us later - shared the support channel and the hotline hours."], "other": []}, "15:00": {"tasks": ["[SIGNUP] Sample Group, New account for the same owner. Asked us to set it up for them."], "calls": [], "whatsapp": [], "tickets": [], "other": []}, "16:00": {"tasks": ["[SIGNUP] Demo Toys, Their computer is broken and a new branch is being set up. Paused for now, will be back once the branch is ready and will need help setting it up.", "[SIGNUP] Skyline Sample, Called about the renewal. No answer.", "[SIGNUP] Example Maldives PVT LTD, Called about the renewal. No answer.", "[SIGNUP] Sample Aura, Asked for printer support to adjust the bill size. They had already set it up and asked whether someone could come by to help.", "[SIGNUP] Placeholder Ventures, Called about the renewal. No answer, following up on WhatsApp.", "[SIGNUP] Demo Family Store, Have not started yet and will contact us when they are ready."], "calls": [], "whatsapp": [], "tickets": [], "other": []}, "17:00": {"tasks": [], "calls": [], "whatsapp": ["Asked a quick question about the offer."], "tickets": [], "other": []}}}};

let storageAvailable = true;
try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); } catch(e) { storageAvailable = false; }

const todayKey = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  return y + '-' + m + '-' + day;
};

function cleanDay(x) {
  const ok = (t, f) => (typeof t === 'string' && /^\d\d:\d\d$/.test(t)) ? t : f;
  const d = { shiftStart: ok(x && x.shiftStart, '09:00'), shiftEnd: ok(x && x.shiftEnd, '17:00'), hours: {} };
  const h = (x && x.hours && typeof x.hours === 'object') ? x.hours : {};
  Object.keys(h).forEach(hk => {
    const s = h[hk] || {};
    d.hours[hk] = {};
    SECTION_KEYS.forEach(sk => {
      d.hours[hk][sk] = Array.isArray(s[sk]) ? s[sk].filter(e => typeof e === 'string' || (e && typeof e === 'object')) : [];
    });
    if (s.at && typeof s.at === 'object') d.hours[hk].at = s.at;   // exact time (epoch ms) of each entry, parallel to the arrays
  });
  // R417: keep everything else stored on the day. Dropping it here lost the ticket timer (day.tt: start / finish times) on every app start.
  Object.keys((x && typeof x === 'object') ? x : {}).forEach(k => { if (!(k in d)) d[k] = x[k]; });
  return d;
}

function loadDays() {
  const out = {};
  const isK = k => /^\d{4}-\d{2}-\d{2}$/.test(k);
  if (storageAvailable) {
    try {
      const raw = localStorage.getItem(DAYS_KEY); stSeen = { raw: raw, base: raw };
      if (raw) {
        const p = JSON.parse(raw), src = (p && p.days) || {};
        Object.keys(src).forEach(k => { if (isK(k)) out[k] = cleanDay(src[k]); });
        return out;
      }
      const old = localStorage.getItem(STATE_KEY);
      if (old) {
        const p = JSON.parse(old);
        if (p && isK(p.date)) { out[p.date] = cleanDay(p); return out; }
      }
    } catch(e) {}
  }
  Object.keys(SEED_DAYS).forEach(k => { out[k] = cleanDay(SEED_DAYS[k]); });
  return out;
}

// ---- Old imports: a "Deal Name, Note" saved as one merged line is split back into Deal Name + Notes ----
function splitDealNotes(rest) {
  var s = String(rest == null ? '' : rest).trim(), c = s.indexOf(',');
  if (c < 1 || c > 80) return null;
  var a = s.slice(0, c).trim(), b = s.slice(c + 1).trim();
  return a && b ? [a, b] : null;
}
function fixMergedEntry(e) {
  if (typeof e !== 'string') return e;
  var s = e.trim(), i = s.indexOf(': ');
  if (i < 1 || i > 60) return e;
  var head = s.slice(0, i).trim(), sp = splitDealNotes(s.slice(i + 2));
  if (!sp || (head.match(/\d/g) || []).length < 5) return e;
  var o = { number: head, deal: sp[0], notes: sp[1], stage: '', plan: '', billing: '', price: '' };
  var np = head.split(/\s+\/\s+/);
  if (np.length > 1 && np.every(function (p) { return (p.match(/\d/g) || []).length >= 5; })) { o.number = np[0]; o.phones = np.slice(1); }
  return o;
}
// A staged entry (e.g. Closed Won All) can legitimately be named "Name, Branch": only split when the tail reads like a note.
function splitStagedDeal(deal) {
  var sp = splitDealNotes(deal);
  if (!sp) return null;
  if (/^(inc|ltd|llc|llp|pvt|pte|plc|co|corp|limited|private|company)\b/i.test(sp[1])) return null;
  if (!(/\s/.test(sp[1]) || /[.!?]$/.test(sp[1]))) return null;
  return sp;
}
// Old imports kept "Deal Name, Note" together in Deal Name for entries that have a stage: split them back (returns a copy, or the same object when nothing to fix).
function fixMergedObject(e) {
  if (!e || typeof e !== 'object' || !e.stage || String(e.notes || '').trim()) return e;
  var sp = splitStagedDeal(e.deal); if (!sp) return e;
  var o = {}; Object.keys(e).forEach(function (k) { o[k] = e[k]; }); o.deal = sp[0]; o.notes = sp[1]; return o;
}
function fixMergedDays(days, fixed) {
  var n = 0;
  Object.keys(days || {}).forEach(function (k) {
    var hs = (days[k] && days[k].hours) || {};
    Object.keys(hs).forEach(function (hk) {
      var arr = hs[hk] && hs[hk].tasks; if (!Array.isArray(arr)) return;
      arr.forEach(function (e, i) {
        var f = fixMergedEntry(e);
        if (f === e) { f = fixMergedObject(e); if (f !== e && e.id && fixed) fixed[e.id] = { was: e.deal, deal: f.deal, notes: f.notes }; }
        if (f !== e) { arr[i] = f; n++; }
      });
    });
  });
  return n;
}

let days = loadDays();
let selDay = todayKey();
if (fixMergedDays(days)) saveState();   // fixes every old merged entry already stored

function defaultDay(k) {
  let ref = null;
  Object.keys(days).filter(x => x < k).sort().forEach(x => { ref = days[x]; });
  return { date: k, shiftStart: ref ? ref.shiftStart : '09:00', shiftEnd: ref ? ref.shiftEnd : '17:00', hours: {} };
}
function getDay(k) {
  if (!days[k]) days[k] = defaultDay(k);
  days[k].date = k;
  return days[k];
}
function entryCount(d) {
  let n = 0;
  Object.keys(d.hours || {}).forEach(hk => SECTION_KEYS.forEach(sk => { n += ((d.hours[hk] || {})[sk] || []).length; }));
  return n;
}

function saveState() {
  if (!storageAvailable) return;
  try {
    const out = {};
    Object.keys(days).forEach(k => { if (entryCount(days[k]) > 0 || k === selDay) out[k] = days[k]; });
    safeWrite(DAYS_KEY, JSON.stringify({ v: 6, days: out }));
  } catch(e) {}
}

let state = getDay(selDay);

const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const MOON = '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>';
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  themeIcon.innerHTML = t === 'dark' ? MOON : SUN;
  if (storageAvailable) { try { localStorage.setItem(THEME_KEY, t); } catch(e) {} }
}
let savedTheme = null;
if (storageAvailable) { try { savedTheme = localStorage.getItem(THEME_KEY); } catch(e) {} }
applyTheme(savedTheme === 'light' ? 'light' : 'dark');
themeToggle.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

function pad(n) { return n < 10 ? '0'+n : ''+n; }
function timeToMin(t) { const [h,m] = t.split(':').map(Number); return h*60 + m; }
function minToTime(min) {
  min = ((min % (24*60)) + 24*60) % (24*60);
  return pad(Math.floor(min/60)) + ':' + pad(min%60);
}
function fmt12(t) {
  const [h,m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'pm' : 'am';
  let hr = h % 12; if (hr === 0) hr = 12;
  return hr + (m ? ':'+pad(m) : '') + ampm;
}

function generateHours(d) {
  d = d || state;
  const start = timeToMin(d.shiftStart);
  let end = timeToMin(d.shiftEnd);
  if (end <= start) end = start + 60;
  const hours = [];
  for (let t = start; t < end; t += 60) hours.push(minToTime(t));
  return hours;
}

function ensureHourSlot(key, d) {
  d = d || state;
  if (!d.hours[key]) {
    d.hours[key] = { tasks: [], calls: [], whatsapp: [], tickets: [], other: [] };
  }
  return d.hours[key];
}

const RING_C = 2 * Math.PI * 27;
const ringFg = document.getElementById('ringFg');
const countdownTime = document.getElementById('countdownTime');
const countdownLabel = document.getElementById('countdownLabel');
const countdownWrap = document.getElementById('countdownWrap');
const shiftPhase = document.getElementById('shiftPhase');
const shiftPhaseText = document.getElementById('shiftPhaseText');
ringFg.style.strokeDasharray = RING_C;
ringFg.style.strokeDashoffset = RING_C;

// ===== Exact time of each entry (added) =====
function xTime(ts) { try { if (window.parent && window.parent.hubTime) return window.parent.hubTime.t(ts); } catch (e) {} const d = new Date(ts); let h = d.getHours(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + ' ' + ap; }
function atGet(slot, sk, i, e) { if (e && typeof e === 'object' && e.at) return e.at; const a = slot && slot.at && slot.at[sk]; return a && a[i] ? a[i] : 0; }
function atSet(slot, sk, i, ms) { slot.at = slot.at || {}; const a = slot.at[sk] = slot.at[sk] || []; while (a.length < i) a.push(0); a[i] = ms; }
function atDel(slot, sk, i) { const a = slot && slot.at && slot.at[sk]; if (a && i < a.length) a.splice(i, 1); }
function atSuffix(slot, sk, i, e) { const t = atGet(slot, sk, i, e); return t ? '  [' + xTime(t) + ']' : ''; }
function fmtDur(totalSec) {
  const neg = totalSec < 0;
  const s = Math.abs(Math.floor(totalSec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return (neg ? '+' : '') + pad(h) + ':' + pad(m) + ':' + pad(sec);
}

// R227: fixed shift (HR settings): the overtime point is the fixed end, whatever shift is set here
function r227Fix() { try { const h = window.parent && window.parent.hubHR; const f = h && h.fixed && h.fixed(); return f && f.on ? f : null; } catch (e) { return null; } }
function r227End(m) { const f = r227Fix(); return f ? timeToMin(f.e) : m; }
function updateCountdown() {
  const start = timeToMin(state.shiftStart);
  let end = r227End(timeToMin(state.shiftEnd));
  if (end <= start) end = start + 60;
  const now = new Date();
  const nowMin = now.getHours()*60 + now.getMinutes() + now.getSeconds()/60;
  const sameDay = state.date === todayKey();

  if (!sameDay) {
    countdownTime.textContent = '--:--:--';
    countdownLabel.textContent = 'standby';
    ringFg.style.strokeDashoffset = RING_C;
    setPhase('upcoming', 'Standby');
    return;
  }

  if (nowMin < start) {
    const secsLeft = (start * 60) - (now.getHours()*3600 + now.getMinutes()*60 + now.getSeconds());
    countdownTime.textContent = fmtDur(secsLeft);
    countdownLabel.textContent = 'to start';
    countdownWrap.classList.remove('overtime');
    ringFg.style.strokeDashoffset = RING_C;
    setPhase('upcoming', 'Upcoming');
  } else if (nowMin < end) {
    const secsLeft = (end * 60) - (now.getHours()*3600 + now.getMinutes()*60 + now.getSeconds());
    const total = (end - start) * 60;
    const elapsed = total - secsLeft;
    const frac = Math.min(1, Math.max(0, elapsed / total));
    countdownTime.textContent = fmtDur(secsLeft);
    countdownLabel.textContent = 'left';
    countdownWrap.classList.remove('overtime');
    ringFg.style.strokeDashoffset = RING_C * (1 - frac);
    setPhase('live', 'On Shift');
  } else {
    const secsOver = (now.getHours()*3600 + now.getMinutes()*60 + now.getSeconds()) - (end * 60);
    countdownTime.textContent = fmtDur(-secsOver);
    countdownLabel.textContent = 'overtime';
    countdownWrap.classList.add('overtime');
    ringFg.style.strokeDashoffset = 0;
    setPhase('done', 'Finished');
  }
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Round 111: Calls, WhatsApp and Tickets work like Tasks for the deal part: HubSpot link, deal name, stage (+ plan / price), and "already in Closed Won All"
const TASKLIKE = ['tasks', 'calls', 'whatsapp', 'tickets'];
const isTL = k => TASKLIKE.indexOf(k) >= 0;
const SECTION_DEFS = [
  {
    key: 'tasks', label: 'Tasks Completed', sub: 'HubSpot link + Deal + Notes',
    icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>',
    color: 'green',
    fields: [
      { name: 'number', placeholder: 'HubSpot deal link' },
      { name: 'deal',   placeholder: 'Deal name' },
      { name: 'notes',  placeholder: 'Reason / Notes' },
    ],
    join: ({ deal, notes }) => [deal, notes].filter(Boolean).join(', '),   // Round 47: no phone numbers – the HubSpot link is kept on the entry, not in its text
    required: [],
    make: makeTask,
  },
  {
    key: 'calls', label: 'Support Calls', sub: 'Deal / ticket + Reason',
    icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.81.36 1.6.7 2.34a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.74.34 1.53.57 2.34.7A2 2 0 0 1 22 16.92z"/></svg>',
    color: 'blue',
    fields: [
      { name: 'number', placeholder: 'HubSpot deal link' },
      { name: 'deal', placeholder: 'Deal name' },
      { name: 'reason', placeholder: 'Reason' },
    ],
    join: ({ number, reason }) => (number || '') + (reason ? (number ? ': ' : '') + reason : ''),
    make: v => makeSupport('calls', v, '', v.reason),
    required: [],
  },
  {
    key: 'whatsapp', label: 'Whatsapp Inquiries', sub: 'Deal / ticket + Inquiry',
    icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    color: 'amber',
    fields: [
      { name: 'number', placeholder: 'HubSpot deal link' },
      { name: 'deal', placeholder: 'Deal name' },
      { name: 'inquiry', placeholder: 'Inquiry' },
    ],
    join: ({ sender, inquiry }) => (sender || '') + (inquiry ? (sender ? ': ' : '') + inquiry : ''),
    make: v => makeSupport('whatsapp', v, '', v.inquiry),
    required: [],
  },
  {
    key: 'tickets', label: 'Tickets Attended', sub: 'Ticket type + Description',
    icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>',
    color: 'purple',
    fields: [
      { name: 'number', placeholder: 'HubSpot deal link' },
      { name: 'tlink', placeholder: 'Ticket HubSpot link' },
      { name: 'deal', placeholder: 'Deal name' },
      { name: 'type', placeholder: 'Type (e.g. SUPPORT)' },
      { name: 'desc', placeholder: 'Description' },
    ],
    join: ({ type, desc }) => {
      if (type && desc) return '[' + type.toUpperCase() + '] ' + desc;
      return type || desc;
    },
    make: v => makeSupport('tickets', v, v.type, v.desc),
    required: ['desc'],
  },
  {
    key: 'other', label: 'Other', sub: 'Anything else',
    icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
    color: 'pink',
    fields: [{ name: 'note', placeholder: 'Note' }],
    join: ({ note }) => note,
    required: ['note'],
  },
];

let prevCounts = {};
let lastAddedEntry = null;
let editing = null;   // { hk, sk, i } while an entry is being edited

// WhatsApp / Email marks on tasks: click cycles green -> red -> off. Tasks whose text says they were messaged / emailed start green.
const MK_RX = {
  wa: /\b(?:sending|sent|send|messaged|messaging|texted|texting)\b(?:[^.;\n]|\.(?=\s)){0,60}?\bwhats\s?app\b|\b(?:sending|sent|send)\b[^.;\n]{0,30}?\b(?:message|msg|text)\b|\bwhats\s?apped\b|\bwhats\s?app\s+(?:sent|done)\b/i,
  em: /\be-?mailed\b|\b(?:sending|sent|send)\b(?:[^.;\n]|\.(?=\s)){0,40}?\be-?mail\b|\be-?mail\s+(?:sent|done)\b/i
};
const MK_RED = {
  wa: /\b(?:unable|not able|can'?t|cannot|couldn'?t|could not|failed|fail)\b[^.;,\n]{0,25}?\b(?:send|sending|message|messaging|text|texting|reach|contact)\b[^.;,\n]{0,60}?\bwhats\s?app\b|\b(?:unable|not able|can'?t|cannot|couldn'?t)\s+to\s+whats\s?app\b|\bnot on whats\s?app\b/i,
  em: /\b(?:unable|not able|can'?t|cannot|couldn'?t|could not|failed|fail)\b[^.;,\n]{0,25}?\b(?:send|sending)\b[^.;,\n]{0,60}?\be-?mail\b|\b(?:unable|not able|can'?t|cannot|couldn'?t|could not|failed|fail)\b[^.;,\n]{0,15}?\be-?mail(?:ed|ing)?\b/i
};
function mkAuto(tx, k) { return MK_RED[k].test(tx) ? 'r' : MK_RX[k].test(tx) ? 'g' : ''; }
const MK_LABEL = { wa: 'WhatsApp', em: 'Email' };
const MK_ICON = {
  wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5zM9.2 8.6c.1 2.4 2.3 4.6 4.6 4.7l1-1.1 1.9.8v1.2c0 .5-.4.9-.9.9-3.3-.2-6-2.9-6.2-6.2 0-.5.4-.9.9-.9h1.2l.8 1.9z"/></svg>',
  em: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>'
};
function mkOf(e, k) {
  if (e && typeof e === 'object' && e[k]) return e[k] === 'x' ? '' : e[k];
  return mkAuto(entryText('tasks', e), k);
}
const TK_TXT = { y: '✓', n: '✗', '': '' };
function tkOf(e, k) { return (e && typeof e === 'object' && e.tk && e.tk[k]) || ''; }
// Round 48: each WhatsApp / Email icon has ONE small confirmation button beneath it: not toggled (default) -> tick -> cross -> not toggled
function markBtns(hk, i, e) {
  return ['wa', 'em'].map(k => {
    const m = mkOf(e, k), t = tkOf(e, k), at = ' data-hk="' + hk + '" data-sk="tasks" data-i="' + i + '"';
    return '<span class="entry-mkw"><button class="entry-mk' + (m ? ' ' + m : '') + '" data-mk="' + k + '"' + at + ' title="' + MK_LABEL[k] + ': ' +
      (m === 'g' ? 'green' : m === 'r' ? 'red' : 'not marked') + ' (click to change)" aria-label="' + MK_LABEL[k] + ' status">' + MK_ICON[k] + '</button>' +
      '<button type="button" class="entry-tk" data-tk="' + k + '"' + at + ' data-s="' + t + '" title="' + MK_LABEL[k] + ': ' + (t === 'y' ? 'confirmed (tap for ✗)' : t === 'n' ? 'not possible (tap to clear)' : 'not marked (tap to confirm)') + '" aria-label="' + MK_LABEL[k] + ' confirmation">' + TK_TXT[t] + '</button></span>';
  }).join('');
}
function taskFromString(s) {
  const i = s.indexOf(': '), head = i > 0 ? s.slice(0, i).trim() : '', rest = i > 0 ? s.slice(i + 2).trim() : '';
  if (head && rest && (head.match(/\d/g) || []).length >= 5) {
    const np = head.split(/\s+\/\s+/), t = { number: np[0], deal: rest, notes: '', stage: '', plan: '', billing: '', price: '' };
    if (np.length > 1) t.phones = np.slice(1);
    return t;
  }
  return { number: '', deal: s, notes: '', stage: '', plan: '', billing: '', price: '' };
}
function cycleMark(hk, sk, i, k) {
  const arr = ((state.hours || {})[hk] || {})[sk]; if (!arr || arr[i] == null) return;
  let e = arr[i];
  const cur = mkOf(e, k), next = cur === '' ? 'g' : cur === 'g' ? 'r' : '';
  if (typeof e === 'string') { e = taskFromString(e); arr[i] = e; }
  if (next) e[k] = next; else if (mkAuto(entryText('tasks', e), k)) e[k] = 'x'; else delete e[k];
  saveState();
  renderBlocks();
}

// ---- Round 47: no phone numbers / emails. The first Tasks box holds a HubSpot deal link (↗ opens it). ----
const OPEN_LINK_BTN = '<button type="button" class="plus-btn open-link" data-openlink title="Open the HubSpot deal link" aria-label="Open the HubSpot deal link">↗</button>';
function PV() { try { return window.hubPrivacy || (window.parent && window.parent.hubPrivacy) || null; } catch (e) { return window.hubPrivacy || null; } }
function privBlock() { try { const p = PV(); return !p || p.cfg().block !== false; } catch (e) { return true; } }
function privClean(sk, values) {   // cleans the typed values in place; returns true when something was taken out
  const p = PV(); if (!p || !privBlock()) return false; let removed = false;
  Object.keys(values).forEach(k => {
    const v = values[k]; if (typeof v !== 'string' || !v) return;
    if ((k === 'number' || k === 'tlink') && isTL(sk)) { const u = p.cleanLink(v); if (u !== v) removed = true; values[k] = u; return; }
    if (/^(price|mvr|regs|stage|plan|billing|pricing|aw)$/.test(k)) return;
    const r = p.stripText(v); if (r.n) { removed = true; values[k] = r.s; }
  });
  return removed;
}
function linkOf(e) { try { return e && typeof e === 'object' && e.number && PV() ? PV().openUrl(e.number) : ''; } catch (x) { return ''; } }
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-openlink]'); if (!b) return;
  ev.preventDefault();
  const box = b.parentElement && b.parentElement.querySelector('[data-f="number"]'); const u = box ? PV() && PV().openUrl(box.value) : '';
  if (u) { window.open(u, '_blank', 'noopener'); } else { toast('Paste the HubSpot deal link first'); if (box) box.focus(); }
});
document.addEventListener('change', ev => {
  const t = ev.target; if (!t || !t.matches || !t.matches('[data-f="number"]') || !privBlock()) return;
  const sec = t.closest('[data-section]'); if (!sec || !isTL(sec.getAttribute('data-section'))) return;
  if (t.value && PV()) { const u = PV().cleanLink(t.value); if (u !== t.value) { t.value = u; toast(u ? 'Link cleaned' : 'Only a HubSpot link is kept here – phone numbers aren’t stored'); } }
}, true);
// Round 134: one ticket worked over several hours = one ticket per day. Same ticket = same `tid`, else same HubSpot link, else same text.
function tkKey(e) {
  if (e && typeof e === 'object' && e.tid) return String(e.tid);
  let l = ''; try { l = (e && typeof e === 'object' && e.number) ? String(e.number).toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '') : ''; } catch (x) {}
  return l ? 'l:' + l : 't:' + entryText('tickets', e).toLowerCase().replace(/[^a-z0-9]+/g, '');
}
function tkDay(d) {
  const first = {}, seen = {}, hrs = {};
  Object.keys((d && d.hours) || {}).sort().forEach(hk => (((d.hours[hk] || {}).tickets) || []).forEach((e, i) => {
    const k = tkKey(e); (hrs[k] = hrs[k] || []).push(hk); if (!seen[k]) { seen[k] = 1; first[hk + '|' + i] = k; }
  }));
  return { first, hrs };
}
function tkNote(TD, hk, i, e) {
  const k = tkKey(e), h = TD.hrs[k] || [];
  if (TD.first[hk + '|' + i]) return h.length > 1 ? 'Ticket continues at ' + h.slice(1).map(fmt12).join(', ') : '';
  return 'continued';
}
function tkBadge(hk, i, e) {
  const TD = tkDay(state), n = tkNote(TD, hk, i, e); if (!n) return '';
  const first = !!TD.first[hk + '|' + i], c = (TD.hrs[tkKey(e)] || []).length;
  return '<span class="chip purple tk-badge" title="' + escapeHtml(n) + '">' + (first ? '× ' + c + ' hours' : 'continued') + '</span>';
}
function buildSection(hourKey, def) {
  const slot = ensureHourSlot(hourKey);
  const editingHere = !!(editing && editing.hk === hourKey && editing.sk === def.key);
  const inputs = def.fields.map(f =>
    '<input type="text" data-f="' + f.name + '" placeholder="' + f.placeholder + '">'
  );
  if (isTL(def.key)) inputs[0] += OPEN_LINK_BTN;
  const entriesHtml = slot[def.key].map((e, i) => {
    const isNew = lastAddedEntry && lastAddedEntry.hk === hourKey && lastAddedEntry.sk === def.key && i === slot[def.key].length - 1;
    return '<div class="entry' + (isNew ? ' pop' : '') + (editingHere && editing.i === i ? ' editing' : '') + '">' +
      '<span class="entry-num">' + String(i+1).padStart(2,'0') + '</span>' +
      entryHtml(def.key, e, atGet(slot, def.key, i, e)) +
      (def.key === 'tasks' ? markBtns(hourKey, i, e) : '') +
      (def.key === 'tickets' ? tkBadge(hourKey, i, e) + (typeof ttBadge === 'function' ? ttBadge(e) : '') + '<button class="entry-fu" data-tkc data-hk="' + hourKey + '" data-i="' + i + '" title="Same ticket again in the current hour (counts once)">Continue</button>' : '') +
      '<button class="entry-fu" data-fu data-hk="' + hourKey + '" data-sk="' + def.key + '" data-i="' + i + '" title="Add a follow-up task">Follow-up</button>' +
      '<button class="entry-edit" data-edit data-hk="' + hourKey + '" data-sk="' + def.key + '" data-i="' + i + '" title="Edit">Edit</button>' +
      '<button class="entry-del" data-del data-hk="' + hourKey + '" data-sk="' + def.key + '" data-i="' + i + '" title="Delete">✕</button>' +
      '</div>';
  }).join('');
  const cKey = hourKey + '|' + def.key;
  const cur = slot[def.key].length;
  const changed = prevCounts[cKey] !== undefined && prevCounts[cKey] !== cur;
  return '<div class="section" data-section="' + def.key + '" data-hk="' + hourKey + '">' +
    '<div class="section-head">' +
      '<div class="section-icon ' + def.color + '">' + def.icon + '</div>' +
      '<div><div class="section-title">' + def.label + '</div><div class="section-sub">' + def.sub + '</div></div>' +
      '<div class="section-count' + (changed ? ' pulse' : '') + '">' + cur + '</div>' +
    '</div>' +
    '<div class="input-row">' + inputs.join('') + '<button class="btn-add" data-add>' + (editingHere ? 'Save changes' : '+ Add') + '</button>' + (editingHere ? '<button class="btn" data-cancel>Cancel</button>' : '') + '</div>' +
    (isTL(def.key) ? stageRowHtml() : '') +
    '<div class="entries">' + entriesHtml + '</div></div>';
}

function captureUI() {
  const blocksEl = document.getElementById('blocks');
  if (!blocksAnimated) return { open: new Set(), wasNow: new Set(), values: {}, focus: null, hasBlocks: false };   // Round 128: the first draw ignores the pre-drawn copy of the hour list that sits in the page file (it had hours 9am–7pm baked in as open)
  const ui = { open: new Set(), wasNow: new Set(), values: {}, focus: null, hasBlocks: false };
  blocksEl.querySelectorAll('.hour-block').forEach(b => {
    ui.hasBlocks = true;
    if (b.classList.contains('open')) ui.open.add(b.dataset.hk);
    if (b.classList.contains('is-now')) ui.wasNow.add(b.dataset.hk);
  });
  blocksEl.querySelectorAll('.section [data-f]').forEach(inp => {
    const sec = inp.closest('.section');
    const key = sec.dataset.hk + '|' + sec.dataset.section + '|' + inp.dataset.f;
    if (inp.value) ui.values[key] = inp.value;
    if (inp === document.activeElement) ui.focus = { key, start: inp.selectionStart, end: inp.selectionEnd };
  });
  return ui;
}

function restoreUI(ui) {
  const blocksEl = document.getElementById('blocks');
  if (ui.hasBlocks) {
    blocksEl.querySelectorAll('.hour-block').forEach(b => {
      const hk = b.dataset.hk;
      const nowBlock = b.classList.contains('is-now');
      const mo = slotManual(hk);
      let shouldOpen;
      if (mo !== undefined) shouldOpen = mo;
      else {
        shouldOpen = (ui.open.has(hk) && !(autoOpen.has(hk) && !nowBlock)) || (nowBlock && !ui.wasNow.has(hk));   // an hour the clock opened closes again when it has passed
        if (nowBlock && shouldOpen && !ui.open.has(hk)) autoOpen.add(hk);
        if (!shouldOpen) autoOpen.delete(hk);
      }
      slotQuiet(() => b.classList.toggle('open', shouldOpen));
    });
  }
  Object.keys(ui.values).forEach(key => {
    const m = key.match(/^(.+)\|tasks\|(?:phone|pnote)(\d+)$/); if (!m) return;
    const sec = blocksEl.querySelector('.section[data-section="tasks"][data-hk="' + m[1] + '"]');
    if (sec && !sec.querySelector('[data-f="phone' + m[2] + '"]')) addPhoneField(sec, '', +m[2]);
  });
  let focusEl = null;
  blocksEl.querySelectorAll('.section [data-f]').forEach(inp => {
    const sec = inp.closest('.section');
    const key = sec.dataset.hk + '|' + sec.dataset.section + '|' + inp.dataset.f;
    if (ui.values[key] !== undefined) inp.value = ui.values[key];
    if (ui.focus && ui.focus.key === key) focusEl = inp;
  });
  if (focusEl) {
    focusEl.focus();
    try { focusEl.setSelectionRange(ui.focus.start, ui.focus.end); } catch(e) {}
  }
}

let blocksAnimated = false;
// Round 128: hour slots stay closed until their hour comes (the clock opens the current hour and closes it again when the hour has passed);
// a slot you open or close yourself (tap, hold an hour in Quick Add, adding an entry, jump from search) stays as you left it, remembered per day on this device.
const SLOT_KEY = 'hub_r128_slots', autoOpen = new Set();
function slotMap() { let o = {}; try { o = JSON.parse(localStorage.getItem(SLOT_KEY) || '{}') || {}; } catch (e) {} if (o.d !== state.date || !o.m) o = { d: state.date, m: {} }; return o; }
function slotManual(hk) { const v = slotMap().m[hk]; return v === 1 ? true : v === 0 ? false : undefined; }
function slotSet(hk, open) { const o = slotMap(); o.m[hk] = open ? 1 : 0; try { localStorage.setItem(SLOT_KEY, JSON.stringify(o)); } catch (e) {} }
let slotAuto = 0;
function slotQuiet(fn) { slotAuto++; try { return fn(); } finally { Promise.resolve().then(() => { slotAuto--; }); } }
try {
  new MutationObserver(ms => {
    if (slotAuto) return;
    ms.forEach(m => { const b = m.target; if (!b || !b.classList || !b.classList.contains('hour-block')) return; const was = /(^|\s)open(\s|$)/.test(m.oldValue || ''), now = b.classList.contains('open'); if (was !== now) { slotSet(b.dataset.hk, now); autoOpen.delete(b.dataset.hk); } });
  }).observe(document.getElementById('blocks'), { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
} catch (e) {}

function renderBlocks() {
  const ui = captureUI();
  const _sy37 = window.scrollY;   // Round 37: a redraw (e.g. the hour changing) never throws you back to the top
  prevCounts = {};
  Object.keys(state.hours).forEach(hk => {
    SECTION_DEFS.forEach(def => {
      prevCounts[hk + '|' + def.key] = (state.hours[hk][def.key] || []).length;
    });
  });
  const hoursList = generateHours();
  const now = new Date();
  const nowMin = now.getHours()*60 + now.getMinutes();
  const sameDay = state.date === todayKey();
  const blocks = document.getElementById('blocks');
  blocks.innerHTML = hoursList.map((hk, idx) => {
    const startMin = timeToMin(hk);
    const endMin = startMin + 60;
    const isNow = sameDay && nowMin >= startMin && nowMin < endMin;
    const isFuture = sameDay && nowMin < startMin;
    const slot = ensureHourSlot(hk);
    const cls = ['hour-block'];
    if (!blocksAnimated) cls.push('anim-in');
    if (isNow) cls.push('is-now');
    { const mo = slotManual(hk); if (mo === true || (mo !== false && isNow)) { cls.push('open'); if (isNow && mo !== true) autoOpen.add(hk); } }
    if (isFuture) cls.push('is-future');
    const TKD = tkDay(state);
    const counts = {
      tasks: slot.tasks.length, calls: slot.calls.length, wa: slot.whatsapp.length,
      tickets: slot.tickets.filter((e, i) => TKD.first[hk + '|' + i]).length, other: slot.other.length,
    };
    const tkCont = slot.tickets.length - counts.tickets;
    const totalCount = counts.tasks + counts.calls + counts.wa + slot.tickets.length + counts.other;
    return '<div class="' + cls.join(' ') + '" data-hk="' + hk + '" style="animation-delay:' + Math.min(idx * 55, 500) + 'ms">' +
      '<div class="hour-head" data-toggle>' +
        '<div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap">' +
          '<div class="hour-time">' + fmt12(hk) + ' – ' + fmt12(minToTime(endMin)) + '</div>' +
          (isNow ? '<span class="badge-now">Now</span>' : '') +
        '</div>' +
        '<div class="hour-meta">' +
          (counts.tasks ? '<span class="chip green">Tasks ' + counts.tasks + '</span>' : '') +
          (counts.calls ? '<span class="chip blue">Calls ' + counts.calls + '</span>' : '') +
          (counts.wa ? '<span class="chip amber">WA ' + counts.wa + '</span>' : '') +
          ((counts.tickets || tkCont) ? '<span class="chip purple">Tickets ' + counts.tickets + (tkCont ? ' +' + tkCont + ' cont.' : '') + '</span>' : '') +
          (counts.other ? '<span class="chip pink">Other ' + counts.other + '</span>' : '') +
          (!totalCount ? '<span class="chip">empty</span>' : '') +
          '<span class="caret">▾</span>' +
        '</div>' +
      '</div>' +
      '<div class="hour-body"><div class="hour-body-inner">' +
        SECTION_DEFS.map(def => buildSection(hk, def)).join('') +
      '</div></div></div>';
  }).join('');
  blocksAnimated = true;
  blocks.querySelectorAll('[data-toggle]').forEach(el => {
    el.addEventListener('click', () => el.parentElement.classList.toggle('open'));
  });
  blocks.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', () => addEntry(btn));
  });
  blocks.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => startEdit(btn.dataset.hk, btn.dataset.sk, parseInt(btn.dataset.i, 10)));
  });
  blocks.querySelectorAll('[data-mk]').forEach(btn => {
    btn.addEventListener('click', () => cycleMark(btn.dataset.hk, btn.dataset.sk, parseInt(btn.dataset.i, 10), btn.dataset.mk));
  });
  blocks.querySelectorAll('[data-cancel]').forEach(btn => {
    btn.addEventListener('click', () => { clearEditing(); renderBlocks(); });
  });
  blocks.querySelectorAll('[data-tkc]').forEach(btn => {
    btn.addEventListener('click', () => {   // Round 134: same ticket again in the current hour (or the next one on another day)
      const src = state.hours[btn.dataset.hk].tickets[+btn.dataset.i]; if (src == null) return;
      const o = typeof src === 'string' ? { text: src } : Object.assign({}, src);
      ['id', 'at', 'ts', 'wa', 'em', 'tk'].forEach(f => delete o[f]);
      o.tid = tkKey(src); o.at = Date.now();
      const hl = generateHours(); let hk = btn.dataset.hk;
      if (state.date === todayKey()) { const c = pad(new Date().getHours()) + ':00'; if (hl.indexOf(c) >= 0) hk = c; }
      else { const j = hl.indexOf(hk); if (j >= 0 && hl[j + 1]) hk = hl[j + 1]; }
      ensureHourSlot(hk).tickets.push(o); lastAddedEntry = { hk, sk: 'tickets' };
      saveState(); renderBlocks(); renderReport();
      const b = document.querySelector('.hour-block[data-hk="' + hk + '"]'); if (b) b.classList.add('open');
      toast('Ticket continued in ' + fmt12(hk) + ' (counts once)');
    });
  });
  blocks.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (editing && editing.hk === btn.dataset.hk && editing.sk === btn.dataset.sk) clearEditing();
      atDel(state.hours[btn.dataset.hk], btn.dataset.sk, parseInt(btn.dataset.i, 10));
      state.hours[btn.dataset.hk][btn.dataset.sk].splice(parseInt(btn.dataset.i, 10), 1);
      lastAddedEntry = null;
      saveState();
      renderBlocks();
      renderReport();
    });
  });
  blocks.querySelectorAll('.section input').forEach(inp => {
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addEntry(inp.closest('.section').querySelector('[data-add]'));
      }
    });
  });
  restoreUI(ui);
  syncStageRows();
  try { if (_sy37 > 0 && Math.abs(window.scrollY - _sy37) > 2) window.scrollTo(0, _sy37); } catch (e) {}
}

function clearEditing() {
  if (!editing) return;
  const sec = document.querySelector('#blocks .section[data-hk="' + editing.hk + '"][data-section="' + editing.sk + '"]');
  if (sec) { sec.querySelectorAll('[data-f]').forEach(i => { i.value = ''; }); syncStageRow(sec); }
  editing = null;
}
function editFields(sk, e) {
  const split = t => { const i = t.indexOf(': '); return i < 0 ? [t, ''] : [t.slice(0, i), t.slice(i + 2)]; };
  if (sk === 'tasks') {
    if (typeof e === 'string') { const p = split(e); return { number: p[0], deal: p[1], notes: '', stage: '', plan: '', billing: '', price: '', mvr: '', regs: '', pricing: '' }; }
    const f = { aw: e.aw ? '1' : '', number: e.number || '', deal: e.deal || '', notes: e.notes || '', stage: normStage(e.stage) || e.stage || '', plan: e.plan || '', billing: e.billing || '', price: e.price || '', mvr: e.mvr || '', regs: regsOf(e) ? String(regsOf(e)) : '', pricing: inferPricing(e) };
    phonesOf(e).forEach((p, i) => { f['phone' + (i + 1)] = p; });
    return f;
  }
  if (typeof e === 'object' && e && e.f) {   // Round 109: entry with a deal name / link
    const x = { number: e.number || '', deal: e.deal || '', stage: normStage(e.stage) || e.stage || '', plan: e.plan || '', billing: e.billing || '', price: e.price || '', mvr: e.mvr || '', regs: regsOf(e) ? String(regsOf(e)) : '', pricing: e.pricing || '', aw: e.aw ? '1' : '' };
    if (sk === 'calls') { x.reason = e.f.b; if (!x.deal) x.deal = e.f.a || ''; } else if (sk === 'whatsapp') { x.inquiry = e.f.b; if (!x.deal) x.deal = e.f.a || ''; } else if (sk === 'tickets') { x.type = e.f.a; x.desc = e.f.b; x.tlink = e.tlink || ''; }
    return x;
  }
  const t = entryText(sk, e);
  if (sk === 'calls') { const i = t.indexOf(': '); return i < 0 ? { reason: t } : { deal: t.slice(0, i), reason: t.slice(i + 2) }; }   // Round 110: an old "Name: text" entry keeps its name in Deal name
  if (sk === 'whatsapp') { const i = t.indexOf(': '); return i < 0 ? { inquiry: t } : { deal: t.slice(0, i), inquiry: t.slice(i + 2) }; }
  if (sk === 'tickets') { const sp = splitTicket(t); return sp ? { type: sp.type, desc: sp.desc } : { type: '', desc: t }; }
  return { note: t };
}
function startEdit(hk, sk, i) {
  const e = ((state.hours[hk] || {})[sk] || [])[i];
  if (e === undefined) return;
  clearEditing();
  editing = { hk, sk, i };
  renderBlocks();
  const sec = document.querySelector('#blocks .section[data-hk="' + hk + '"][data-section="' + sk + '"]');
  if (!sec) return;
  const f = editFields(sk, e);
  Object.keys(f).filter(k => /^phone\d+$/.test(k)).forEach(k => { if (!sec.querySelector('[data-f="' + k + '"]')) addPhoneField(sec, '', +k.slice(5)); });
  sec.querySelectorAll('[data-f]').forEach(inp => {
    const v = f[inp.dataset.f] !== undefined ? String(f[inp.dataset.f]) : '';
    if (inp.tagName === 'SELECT' && v && !Array.prototype.some.call(inp.options, o => o.value === v)) {
      const o = document.createElement('option'); o.value = v; o.textContent = v; inp.append(o);
    }
    inp.value = v;
  });
  syncStageRow(sec);
  const block = sec.closest('.hour-block'); if (block) block.classList.add('open');
  const first = sec.querySelector('[data-f]'); if (first) first.focus();
  sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function hubTaskSaved(entry) {   // tells you when a saved task merged into an existing deal in the Deals Tracker
  try { if (window.parent !== window && window.parent.hubAfterTask) { const m = window.parent.hubAfterTask(entry); if (m) toast(m); } } catch (e) {}
}
function addEntry(btn) {
  const section = btn.closest('.section');
  const hk = section.dataset.hk;
  const sk = section.dataset.section;
  const def = SECTION_DEFS.find(d => d.key === sk);
  if (!def) return;
  const inputs = section.querySelectorAll('[data-f]');
  const values = {};
  inputs.forEach(inp => { values[inp.dataset.f] = inp.value.trim(); });
  if (sk === 'tasks') values.notes = phFinalNotes(section, '; ');
  const cutOut = privClean(sk, values);
  if (cutOut) toast('Phone numbers & emails aren’t stored – they were left out');
  if (!Object.values(values).some(v => v)) return;
  if (sk === 'tasks' && !values.deal && !values.number && !values.notes) { toast('Add a deal name or the HubSpot link'); return; }
  if (sk === 'calls' && !values.number && !values.reason && !values.deal && !values.stage) { toast('Add a deal / ticket name or a reason'); return; }
  if (sk === 'whatsapp' && !values.inquiry && !values.number && !values.deal && !values.stage) { toast('Add a deal / ticket name or the inquiry'); return; }
  const missing = (def.required || []).filter(r => !values[r]);
  if (missing.length) { toast('Missing: ' + missing.join(', ')); return; }
  if (isTL(sk) && values.price && isNaN(parsePrice(values.price))) { toast('Price should be a number'); return; }
  if (isTL(sk) && values.mvr && isNaN(parsePrice(values.mvr))) { toast('MVR price should be a number'); return; }
  const entry = def.make ? def.make(values) : def.join(values);
  if (!entry) return;
  const arr = ensureHourSlot(hk)[sk];
  if (editing && editing.hk === hk && editing.sk === sk && editing.i < arr.length) {
    const prevE = arr[editing.i];
    if (sk === 'tasks' && prevE && typeof prevE === 'object' && typeof entry === 'object') { if (prevE.wa) entry.wa = prevE.wa; if (prevE.em) entry.em = prevE.em; if (prevE.tk) entry.tk = prevE.tk; }
    const keepAt = atGet(ensureHourSlot(hk), sk, editing.i, prevE);
    if (keepAt && typeof entry === 'object') entry.at = keepAt;
    arr[editing.i] = entry; editing = null; lastAddedEntry = null; toast('Entry updated');
  } else {
    const nowMs = Date.now(); if (typeof entry === 'object') entry.at = nowMs;
    arr.push(entry); atSet(ensureHourSlot(hk), sk, arr.length - 1, nowMs);
    lastAddedEntry = { hk, sk };
    try { if (window.__r126Launch) window.__r126Launch(sk, btn); } catch (e) {}   // Round 126: the rocket leaves from the Add button that was pressed
    try { var __p = window.parent && window.parent.hubR352p; if (__p) __p.entry(hk + '|' + sk + '|' + (typeof entry === 'object' && entry.at || nowMs)); } catch (e) {}   // Round 352: stage progress
  }
  inputs.forEach(inp => inp.value = '');
  if (inputs[0]) inputs[0].focus();
  saveState();
  renderBlocks();
  renderReport();
  if (sk === 'tasks' || (isTL(sk) && entry && typeof entry === 'object' && entry.stage)) hubTaskSaved(entry);
  const block = document.querySelector('.hour-block[data-hk="' + hk + '"]');
  if (block) block.classList.add('open');
}

function clockLines(k) { try { return (window.parent && window.parent.hubHR) ? window.parent.hubHR.dayLines(k) : []; } catch (e) { return []; } }
function clockCells(k) { try { return (window.parent && window.parent.hubHR) ? window.parent.hubHR.dayCells(k) : ['', '', '', '', '']; } catch (e) { return ['', '', '', '', '']; } }
function dayBodyLines(d, acc) {
  const TD = tkDay(d), lines = [];
  let logged = 0;
  generateHours(d).forEach(hk => {
    const slot = slotOf(d, hk);
    const tkN = slot.tickets.filter((e, i) => TD.first[hk + '|' + i]).length;
    const slotTotal = slot.tasks.length + slot.calls.length + slot.whatsapp.length + slot.tickets.length + slot.other.length;
    if (!slotTotal) return;
    logged++;
    const endMin = timeToMin(hk) + 60;
    lines.push(fmt12(hk) + ' - ' + fmt12(minToTime(endMin)) + (r227Fix() && timeToMin(hk) >= timeToMin(r227Fix().e) ? ' \u00b7 Overtime' : ''));
    const block = (label, sk) => {
      const tk = sk === 'tickets';
      lines.push(label + ': ' + (tk ? tkN : slot[sk].length) + (tk && slot.tickets.length > tkN ? ' (+' + (slot.tickets.length - tkN) + ' continued)' : ''));
      if (slot[sk].length) slot[sk].forEach((e, i) => lines.push('  • ' + reportEntry(sk, e) + atSuffix(slot, sk, i, e) + (tk && tkNote(TD, hk, i, e) ? '  (' + tkNote(TD, hk, i, e) + ')' : ''))); else lines.push('  • —');
    };
    block('Tasks Completed', 'tasks');
    block('Support Calls', 'calls');
    block('Whatsapp Inquiries', 'whatsapp');
    block('Tickets Attended', 'tickets');
    block('Other', 'other');
    lines.push('');
    acc.totals.tasks += slot.tasks.length;
    acc.totals.calls += slot.calls.length;
    acc.totals.wa += slot.whatsapp.length;
    acc.totals.tickets += tkN;
    acc.totals.other += slot.other.length;
    slot.tasks.forEach(e => acc.tasks.push(e));
  });
  return { lines, logged };
}

function renderReport() {
  const dateStr = parseKey(selDay).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const acc = { totals: { tasks: 0, calls: 0, wa: 0, tickets: 0, other: 0 }, tasks: [] };
  const lines = [];
  lines.push('Day End Report — ' + dateStr);
  lines.push('Shift: ' + fmt12(state.shiftStart) + ' – ' + fmt12(state.shiftEnd));
  lines.push('');
  clockLines(selDay).forEach(l => lines.push(l));
  const body = dayBodyLines(state, acc);
  body.lines.forEach(l => lines.push(l));
  if (!body.logged) { lines.push('No activity logged yet'); lines.push(''); }
  const totals = acc.totals;
  lines.push('─────────────────────');
  lines.push('Totals');
  lines.push('Tasks Completed: ' + totals.tasks);
  lines.push('Support Calls: ' + totals.calls);
  lines.push('Whatsapp Inquiries: ' + totals.wa);
  lines.push('Tickets Attended: ' + totals.tickets);
  lines.push('Other Items: ' + totals.other);
  const sl = stageLines(acc.tasks);
  if (sl.length) { lines.push(''); sl.forEach(l => lines.push(l)); }
  const al = activityLines(actStats([selDay]));
  if (al.length) { lines.push(''); al.forEach(l => lines.push(l)); }
  { const tl = typeof ticketTimeLines === 'function' ? ticketTimeLines([selDay]) : []; if (tl.length) { lines.push(''); tl.forEach(l => lines.push(l)); } }
  lines.push('');
  lines.push('Total Entries: ' + (totals.tasks + totals.calls + totals.wa + totals.tickets + totals.other));
  document.getElementById('reportPreview').textContent = lines.join('\n');
  renderExtras();
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '\u0026amp;')
    .replace(/</g, '\u0026lt;')
    .replace(/>/g, '\u0026gt;')
    .replace(/"/g, '\u0026quot;')
    .replace(/'/g, '\u0026#39;');
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2400);
}

function downloadBlob(filename, contents, mime) {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function updateShiftStatus() {
  const start = timeToMin(state.shiftStart);
  let end = timeToMin(state.shiftEnd);
  if (end <= start) end = start + 60;
  const hrs = (end - start) / 60;
  document.getElementById('shiftStatus').textContent = hrs + ' hour' + (hrs === 1 ? '' : 's');
}

function updateDateLabel() {
  document.getElementById('dateLabel').textContent =
    new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}


// ================= Days, stages, plans, stats, reports, import/export =================
const STAGES = ['Overdue', 'Churn', 'Lead', 'No response', 'Interested', 'Demo Completed', 'Going Live', 'Waiting on Contact', 'Closed Won All', 'Closed Lost All'];
const WON = 'Closed Won All';
const PLANS = ['Free', 'Starter', 'Professional'], CYCLES = ['Monthly', 'Biannual', 'Annual'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CAT_LABELS = { tasks: 'Tasks Completed', calls: 'Support Calls', whatsapp: 'Whatsapp Inquiries', tickets: 'Tickets Attended', other: 'Other' };
const XLSX_WIDTHS = [12, 8, 20, 5, 18, 24, 28, 50, 18, 14, 10, 10, 12, 10, 60, 11, 11, 13, 13, 13, 30, 12, 12, 28];
let statScope = 'all', periodMode = 'month', periodY = 0, periodM = 0;
const $ = id => document.getElementById(id);

function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function isKey(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
function parseKey(k) { const p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function fmtDay(k, long) {
  return parseKey(k).toLocaleDateString('en-GB', long
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
    : { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
function shiftDayKey(k, n) { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); }
function slotOf(d, hk) { return (d.hours && d.hours[hk]) || { tasks: [], calls: [], whatsapp: [], tickets: [], other: [] }; }

// ===== Pricing (USD default, MVR alongside), extra registers, extra numbers =====
var PRICE_TABLE = { Starter: { Monthly: [39, 600], Biannual: [175, 2700], Annual: [350, 5400] },
                    Professional: { Monthly: [59, 909.78], Biannual: [292, 4500], Annual: [584, 9000] } };
var REG_PRICE = [20, 300], MVR_RATE = 15.42;
function r2(n) { return Math.round(n * 100) / 100; }
function numStr(n) { return String(r2(n)); }
function isPaid(plan) { return plan === 'Starter' || plan === 'Professional'; }
function hasRegs(plan) { return plan === 'Professional'; }
function regMult(b) { return b === 'Annual' ? 12 : b === 'Biannual' ? 6 : 1; }
function calcPrice(plan, billing, regs) {
  var t = PRICE_TABLE[plan], b = t && t[billing]; if (!b) return null;
  regs = hasRegs(plan) ? Math.max(0, parseInt(regs, 10) || 0) : 0;
  var k = regs * regMult(billing);
  return [r2(b[0] + k * REG_PRICE[0]), r2(b[1] + k * REG_PRICE[1])];
}
function moneyUsd(v) { var n = parsePrice(v); return isNaN(n) ? String(v) : '$' + fmtNum(n); }
function hasVal(v) { return v !== undefined && v !== null && String(v).trim() !== ''; }
function priceText(e) {
  if (!hasVal(e.price)) return '';
  var m = parsePrice(e.mvr);
  return moneyUsd(e.price) + (hasVal(e.mvr) && !isNaN(m) ? ' (' + fmtNum(m) + ' MVR)' : '');
}
function totText(usd, mvr, pn, mn) { return '$' + fmtNum(usd) + (pn && pn === mn ? ' (' + fmtNum(mvr) + ' MVR)' : ''); }
function splitPriceText(s) {
  var m = String(s).match(/^\s*\$?\s*(-?[\d,]*\.?\d+)\s*(?:\(\s*(-?[\d,]*\.?\d+)\s*MVR\s*\))?\s*$/i);
  if (!m) return { price: String(s).trim(), mvr: '' };
  return { price: m[1].replace(/,/g, ''), mvr: (m[2] || '').replace(/,/g, '') };
}
function phonesOf(e) { return (Array.isArray(e.phones) ? e.phones : []).map(function (x) { return String(x).trim(); }).filter(Boolean); }
function regsOf(e) { return Math.max(0, parseInt(e.regs, 10) || 0); }
function inferPricing(e) {
  if (e.pricing === 'custom') return 'custom';
  if (!hasVal(e.price)) return '';
  var c = calcPrice(normPlan(e.plan), normCycle(e.billing), e.regs), pr = parsePrice(e.price);
  if (c && Math.abs(c[0] - pr) < 0.005 && (!hasVal(e.mvr) || Math.abs(c[1] - parsePrice(e.mvr)) < 0.005)) return '';
  return 'custom';
}
// A = { get(n), set(n, v), auto(n, v?), ro(bool) } for n in plan, billing, regs, pricing, price, mvr
function pricingSync(A, trigger) {
  if (trigger === 'plan' || trigger === 'billing') A.set('pricing', '');
  var plan = A.get('plan'), custom = A.get('pricing') === 'custom', std = isPaid(plan) && !custom;
  if (std) {
    var c = calcPrice(plan, A.get('billing'), A.get('regs'));
    A.set('price', c ? numStr(c[0]) : ''); A.set('mvr', c ? numStr(c[1]) : '');
    A.auto('price', false); A.auto('mvr', false);
  } else if (trigger === 'plan' && !custom) {
    A.set('price', ''); A.set('mvr', ''); A.auto('price', false); A.auto('mvr', false);
  } else if (trigger === 'pricing' && custom) {
    A.auto('price', true); A.auto('mvr', true);
  } else if (trigger === 'price' || trigger === 'mvr') {
    var other = trigger === 'price' ? 'mvr' : 'price', n = parsePrice(A.get(trigger));
    A.auto(trigger, false);
    if (A.get(other) === '' || A.auto(other)) {
      A.set(other, isNaN(n) ? '' : numStr(trigger === 'price' ? n * MVR_RATE : n / MVR_RATE));
      A.auto(other, true);
    }
  }
  A.ro(std);
}
function regsStep(A, delta) {
  if (!hasRegs(A.get('plan'))) return;
  var cur = Math.max(0, parseInt(A.get('regs'), 10) || 0), next = Math.max(0, cur + delta);
  if (next === cur) return;
  A.set('regs', next ? String(next) : '');
  if (A.get('pricing') === 'custom' || !isPaid(A.get('plan'))) {
    var d = (next - cur) * regMult(A.get('billing')), p = parsePrice(A.get('price')), m = parsePrice(A.get('mvr'));
    if (!isNaN(p)) A.set('price', numStr(Math.max(0, p + d * REG_PRICE[0])));
    if (!isNaN(m)) A.set('mvr', numStr(Math.max(0, m + d * REG_PRICE[1])));
  }
  pricingSync(A, 'regs');
}

function deAcc(sec) {
  const g = n => sec.querySelector('[data-f="' + n + '"]');
  return {
    get: n => g(n).value,
    set: (n, v) => { g(n).value = v; if (n === 'regs') sec.querySelector('[data-regs-val]').textContent = v || '0'; },
    auto: (n, v) => { const e = g(n); if (v === undefined) return e.dataset.auto === '1'; e.dataset.auto = v ? '1' : ''; },
    ro: on => { ['price', 'mvr'].forEach(n => { g(n).readOnly = on; g(n).classList.toggle('ro', on); }); }
  };
}
function addPhoneField(sec, val, idx) {
  const row = sec.querySelector('.phone-row'); if (!row) return null;
  if (!idx) { idx = 1; row.querySelectorAll('[data-f]').forEach(i => { idx = Math.max(idx, +i.dataset.f.slice(5) + 1); }); }
  const w = document.createElement('div'); w.className = 'ph-row';
  const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'ph-extra'; inp.dataset.f = 'phone' + idx; inp.placeholder = 'Extra number'; inp.value = val || '';
  const note = document.createElement('input'); note.type = 'text'; note.className = 'ph-note'; note.dataset.f = 'pnote' + idx; note.placeholder = 'Note for this number'; note.autocomplete = 'off';
  const onEnter = e => { if (e.key === 'Enter') { e.preventDefault(); addEntry(sec.querySelector('[data-add]')); } };
  inp.addEventListener('keydown', onEnter); note.addEventListener('keydown', onEnter);
  const x = document.createElement('button'); x.type = 'button'; x.className = 'ph-x'; x.dataset.rmphone = '1'; x.title = 'Remove'; x.textContent = '✕';
  w.append(inp, note, x, phNoteTools(() => sec)); row.append(w);
  return inp;
}
// number + note boxes stay separate; with extra numbers the saved note / copy is "Number - Note" per line (first number included)
function phCombined(root, sep) {
  const ex = [];
  root.querySelectorAll('.ph-row').forEach(r => {
    const n = r.querySelector('.ph-extra'), t = r.querySelector('.ph-note');
    const num = n ? n.value.trim() : '', note = t ? t.value.trim() : '';
    if (num || note) ex.push([num, note]);
  });
  if (!ex.length) return '';
  const mn = root.querySelector('[data-f="number"]'), mt = root.querySelector('[data-f="notes"]');
  const num1 = mn ? mn.value.trim() : '', note1 = mt ? mt.value.trim() : '';
  if (ex.every(x => x[0] && note1.indexOf(x[0]) >= 0)) return '';   // note is already in this format (e.g. editing a saved entry)
  const line = (num, note, i) => (num || 'Number ' + i) + (note ? ' - ' + note : '');
  const out = [];
  if (num1 || note1) out.push(line(num1, note1, 1));
  ex.forEach((x, i) => out.push(line(x[0], x[1], i + 2)));
  return out.join(sep);
}
function phFinalNotes(root, sep) { const mt = root.querySelector('[data-f="notes"]'); return phCombined(root, sep) || (mt ? mt.value.trim() : ''); }
function phNoteTools(getRoot) {
  const d = document.createElement('div'); d.className = 'ph-tools';
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Copy notes';
  b.title = 'Copy the notes of all numbers as one note (Number 1 - Note, Number 2 - Note)';
  b.addEventListener('click', () => {
    const mt0 = getRoot() && getRoot().querySelector('[data-f="notes"]'), t = phCombined(getRoot(), '\n') || (mt0 ? mt0.value.trim() : '');   // Round 32: with no extra numbers it copies the notes box itself (an email never matters)
    if (!t) { toast('Nothing to copy yet'); return; }
    copyText(t);
  });
  d.append(b);
  return d;
}
function normStage(s) {
  const l = String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!l) return '';
  for (const st of STAGES) if (st.toLowerCase().replace(/[^a-z]/g, '') === l) return st;
  if (l === 'closedwon' || l === 'won') return WON;
  if (l === 'closedlost' || l === 'lost') return 'Closed Lost All';
  if (l === 'noreply') return 'No response';
  if (l === 'demo') return 'Demo Completed';
  if (l === 'waiting') return 'Waiting on Contact';
  return '';
}
function normPlan(s) {
  const t = String(s || '').trim(); if (!t) return '';
  const l = t.toLowerCase();
  if (/^free/.test(l)) return 'Free';
  if (/^starter/.test(l)) return 'Starter';
  if (/^pro/.test(l)) return 'Professional';
  return t;
}
function normCycle(s) {
  const l = String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!l) return '';
  if (/^(bi|semi|half)/.test(l) || /^(6|six)month/.test(l)) return 'Biannual';
  if (/^month/.test(l)) return 'Monthly';
  if (/^(annual|year|12|twelve)/.test(l)) return 'Annual';
  return '';
}
function cycleOf(d) {
  const c = normCycle(d.billing); if (c) return c;
  const l = String(d.plan || '').toLowerCase();
  if (/bi-?\s?annual|semi|half|6\s?-?month|six\s?month/.test(l)) return 'Biannual';
  if (/month/.test(l)) return 'Monthly';
  if (/annual|year|12\s?-?month/.test(l)) return 'Annual';
  return '';
}
function planLabel(e) {
  const c = (e.billing && normPlan(e.plan) !== 'Free') ? e.billing : '';
  return e.plan + (c ? ' (' + c + ')' : '');
}
function parsePrice(v) {
  if (v === undefined || v === null || v === '') return NaN;
  if (typeof v === 'number') return v;
  let s = String(v).trim();
  s = /^\D*\d+,\d{1,2}\D*$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  const m = s.match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN;
}
function fmtNum(n) { return (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
function priceCell(v) { return /^-?\d+(\.\d+)?$/.test(String(v || '').trim()) ? Number(v) : (v || ''); }
function stageTone(st) {
  if (st === WON) return 'green';
  if (st === 'Closed Lost All' || st === 'Churn' || st === 'Overdue') return 'rose';
  if (st === 'Interested' || st === 'Demo Completed' || st === 'Going Live') return 'blue';
  return '';
}

// ---- tasks: structured entry with stage / plan / billing / price ----
function makeTask(v) {
  const e = { number: v.number || '', deal: v.deal || '', notes: v.notes || '', stage: v.stage || '', plan: '', billing: '', price: '' };
  const ph = Object.keys(v).filter(k => /^phone\d+$/.test(k)).sort((x, y) => x.slice(5) - y.slice(5)).map(k => v[k]).filter(Boolean);
  if (ph.length) e.phones = ph;
  if (e.stage === WON && v.aw) e.aw = 1;   // Round 111: already in Closed Won All – stays out of the Won Deals tracker. Round 119: and carries NO plan details (they stay on the deal that is already in the tracker)
  else if (e.stage === WON) {
    e.plan = v.plan || '';
    if (isPaid(e.plan)) { e.billing = v.billing || ''; if (hasRegs(e.plan) && parseInt(v.regs, 10) > 0) e.regs = String(parseInt(v.regs, 10)); }
    e.price = v.price || '';
    if (v.mvr) e.mvr = v.mvr;
    if (v.pricing === 'custom' && (e.price || e.mvr)) e.pricing = 'custom';
  }
  return e;
}
// Round 109: calls / WhatsApp / tickets can carry a deal name and a HubSpot link. Without them the entry stays plain text (as before).
function stageFields(v, e) {   // stage, plan, price ... and the "already in Closed Won All" flag (same rules as a task)
  e.stage = v.stage || '';
  if (e.stage === WON && v.aw) e.aw = 1;   // Round 119: no plan details when already in Closed Won All
  else if (e.stage === WON) {
    e.plan = v.plan || '';
    if (isPaid(e.plan)) { e.billing = v.billing || ''; if (hasRegs(e.plan) && parseInt(v.regs, 10) > 0) e.regs = String(parseInt(v.regs, 10)); }
    e.price = v.price || '';
    if (v.mvr) e.mvr = v.mvr;
    if (v.pricing === 'custom' && (e.price || e.mvr)) e.pricing = 'custom';
  }
  return e;
}
function makeSupport(sk, v, a, b) {
  const def = SECTION_DEFS.find(d => d.key === sk), text = def.join(sk === 'calls' ? { number: a, reason: b } : sk === 'whatsapp' ? { sender: a, inquiry: b } : { type: a, desc: b });
  const deal = (v.deal || '').trim(), link = (v.number || '').trim(), stage = (v.stage || '').trim(), tlink = (v.tlink || '').trim();
  if (!deal && !link && !stage && !tlink) return text;
  const e = { deal: deal, number: link, notes: text, text: text, f: { a: a || '', b: b || '' } };
  if (tlink) e.tlink = tlink;   // R206: ticket HubSpot link (tickets only)
  if (sk === 'calls') e.reason = b || '';
  if (stage) stageFields(v, e);
  return e;
}
function entryText(sk, e) {
  if (typeof e === 'string') return e;
  if (sk !== 'tasks') return [e.deal, e.text != null ? e.text : e.notes].filter(Boolean).join(' – ');
  return SECTION_DEFS[0].join(e);
}
function entryTags(sk, e) {
  const t = [];
  if (typeof e === 'string' || !(sk === 'tasks' || (isTL(sk) && e && e.stage))) return t;
  if (e.stage) t.push({ t: e.stage, c: stageTone(e.stage) });
  if (e.plan) t.push({ t: planLabel(e), c: 'purple' });
  if (e.price) t.push({ t: 'Price ' + priceText(e), c: 'amber' });
  if (regsOf(e)) t.push({ t: '+' + regsOf(e) + ' extra register' + (regsOf(e) > 1 ? 's' : ''), c: 'amber' });
  return t;
}
function reportEntry(sk, e) {
  let s = entryText(sk, e);
  if (typeof e !== 'string' && (sk === 'tasks' || (isTL(sk) && e && e.stage))) {
    const parts = [];
    if (e.stage) parts.push('Stage: ' + e.stage);
    if (e.plan) parts.push('Plan: ' + planLabel(e));
    if (e.price) parts.push('Price: ' + priceText(e));
    if (regsOf(e)) parts.push('Registers: +' + regsOf(e));
    if (e.aw) parts.push('Already in Closed Won All');
    try { if (e.number && PV() && PV().cfg().linkInReport) parts.push('Link: ' + e.number); } catch (x) {}
    if (parts.length) s += ' | ' + parts.join(' | ');
  }
  if (sk !== 'tasks' && isTL(sk) && e && typeof e === 'object' && e.number) { try { if (PV() && PV().cfg().linkInReport) s += ' | Link: ' + e.number; } catch (x) {} }
  return s;
}
function entryHtml(sk, e, at) {
  const lk = (sk === 'tasks' || sk === 'calls' || sk === 'whatsapp' || sk === 'tickets') ? linkOf(e) : '';
  let h = '<div class="entry-text">' + escapeHtml(entryText(sk, e)) + (lk ? ' <a class="entry-link" href="' + escapeHtml(lk) + '" target="_blank" rel="noopener" title="Open the HubSpot deal" aria-label="Open the HubSpot deal">↗ HubSpot</a>' : '') + (at ? ' <span class="entry-at" data-edat title="Exact time logged — tap to adjust">' + escapeHtml(xTime(at)) + '</span>' : ' <span class="entry-at none" data-edat title="Add the exact time">+ time</span>');
  const tags = entryTags(sk, e);
  if (tags.length) h += '<div class="entry-tags">' + tags.map(t => '<span class="chip ' + t.c + '">' + escapeHtml(t.t) + '</span>').join('') + '</div>';
  return h + '</div>';
}
function stageRowHtml() {
  const opts = a => a.map(x => '<option value="' + x + '">' + x + '</option>').join('');
  return '<div class="input-row stage-row">' +
    '<select data-f="stage"><option value="">Deal stage</option>' + opts(STAGES) + '</select>' +
    '<select data-f="plan" class="hide"><option value="">Select plan</option>' + opts(PLANS) + '</select>' +
    '<select data-f="billing" class="hide"><option value="">Select billing</option>' + opts(CYCLES) + '</select>' +
    '<select data-f="pricing" class="hide"><option value="">Standard price</option><option value="custom">Custom price</option></select>' +
    '<input type="text" inputmode="decimal" data-f="price" class="hide" placeholder="Price (USD)">' +
    '<input type="text" inputmode="decimal" data-f="mvr" class="hide" placeholder="Price (MVR)">' +
    '<div class="aw-wrap hide" data-aw-wrap><button type="button" class="aw-btn entry-tk" data-aw data-s="" aria-pressed="false" title="Already in Closed Won All" aria-label="Already in Closed Won All"><span class="aw-t">Already in Closed Won All</span></button><input type="hidden" data-f="aw" value=""></div>' +
    '<div class="regs hide" data-regs><button type="button" data-reg="-1" aria-label="Fewer registers">▼</button><b data-regs-val>0</b><button type="button" data-reg="1" aria-label="More registers">▲</button><small>Professional only · extra registers $20 / 300 MVR per month each (×6 biannual, ×12 annual)</small></div><input type="hidden" data-f="regs" value="">' +
    '</div>';
}
function syncStageRow(sec, trigger) {
  if (!sec) return;
  const g = n => sec.querySelector('[data-f="' + n + '"]');
  if (!g('stage')) return;
  const stageWon = g('stage').value === WON;
  if (!stageWon && g('aw')) g('aw').value = '';
  const won = stageWon && !(g('aw') && g('aw').value);   // Round 119: "already in Closed Won All" hides and clears every plan detail, so plan details can only belong to the deal's first Closed Won All
  { const aw = sec.querySelector('[data-aw-wrap]'); if (aw) { aw.classList.toggle('hide', !stageWon); if (!stageWon) g('aw').value = ''; const on = !!g('aw').value, ab = aw.querySelector('[data-aw]'); ab.setAttribute('aria-pressed', on ? 'true' : 'false'); ab.setAttribute('data-s', on ? 'y' : ''); ab.title = on ? 'Already in Closed Won All – on (tap to turn off)' : 'Already in Closed Won All'; } }
  g('plan').classList.toggle('hide', !won);
  g('price').classList.toggle('hide', !won);
  g('mvr').classList.toggle('hide', !won);
  if (!won) { g('plan').value = ''; g('price').value = ''; g('mvr').value = ''; g('pricing').value = ''; g('regs').value = ''; }
  const paid = won && isPaid(g('plan').value);
  g('billing').classList.toggle('hide', !paid);
  if (!paid) g('billing').value = '';
  const pro = won && hasRegs(g('plan').value);
  if (!pro) g('regs').value = '';
  g('pricing').classList.toggle('hide', !(won && g('plan').value));
  const rg = sec.querySelector('[data-regs]'); rg.classList.toggle('hide', !pro);
  rg.querySelector('[data-regs-val]').textContent = g('regs').value || '0';
  if (won) pricingSync(deAcc(sec), trigger);
}
function syncStageRows() { document.querySelectorAll('#blocks .section').forEach(sec => { if (isTL(sec.dataset.section)) syncStageRow(sec); }); }
$('blocks').addEventListener('change', e => {
  const t = e.target;
  if (t && t.matches && t.matches('[data-f="stage"],[data-f="plan"],[data-f="billing"],[data-f="pricing"]')) syncStageRow(t.closest('.section'), t.dataset.f === 'stage' ? 'plan' : t.dataset.f);
});
$('blocks').addEventListener('input', e => {
  const t = e.target;
  if (t && t.matches && t.matches('[data-f="price"],[data-f="mvr"]')) syncStageRow(t.closest('.section'), t.dataset.f);
});
document.addEventListener('click', e => {   // Round 111: the "already in Closed Won All" button (Day End blocks and Quick Add)
  const b = e.target.closest && e.target.closest('[data-aw]'); if (!b) return;
  const sec = b.closest('.section') || b.closest('#qaForm'); if (!sec) return; const h = sec.querySelector('[data-f="aw"]'); h.value = h.value ? '' : '1'; if (h.value) h.removeAttribute('data-aw-off'); else h.setAttribute('data-aw-off', '1'); syncStageRow(sec);
}, true);
// Round 175: a known deal that is already in Closed Won All fills that stage by itself -> "Already in Closed Won All" switches on too (a tap by hand still turns it off)
document.addEventListener('change', e => {
  const st = e.target; if (!st || !st.matches || !st.matches('[data-f="stage"]')) return;
  setTimeout(() => { try {
    if (st.getAttribute('data-auto') !== '1' || st.value !== WON) return;
    const sec = st.closest('.section') || st.closest('#qaForm'); const h = sec && sec.querySelector('[data-f="aw"]'); if (!h || h.value || h.getAttribute('data-aw-off')) return;
    h.value = '1'; syncStageRow(sec);
  } catch (x) {} }, 0);
}, true);
$('blocks').addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-reg],[data-addphone],[data-rmphone]'); if (!t) return;
  const sec = t.closest('.section'); if (!sec) return;
  if (t.hasAttribute('data-reg')) regsStep(deAcc(sec), +t.dataset.reg);
  else if (t.hasAttribute('data-rmphone')) t.closest('.ph-row').remove();
});

// ---- stats ----
function planStats(list) {
  const S = { total: list.length, price: 0, priced: 0, mvr: 0, mvrN: 0, groups: {}, other: { n: 0 }, none: { n: 0 } };
  PLANS.forEach(p => { S.groups[p] = { n: 0, price: 0, pn: 0, mvr: 0, mn: 0, nocyc: 0, cyc: { Monthly: { n: 0 }, Biannual: { n: 0 }, Annual: { n: 0 } } }; });
  list.forEach(d => {
    const p = normPlan(d.plan), pr = parsePrice(d.price), has = !isNaN(pr);
    const mv = parsePrice(d.mvr), hasM = has && hasVal(d.mvr) && !isNaN(mv);
    if (has) { S.price += pr; S.priced++; if (hasM) { S.mvr += mv; S.mvrN++; } }
    if (!p) { S.none.n++; return; }
    const g = S.groups[p]; if (!g) { S.other.n++; return; }
    g.n++; if (has) { g.price += pr; g.pn++; if (hasM) { g.mvr += mv; g.mn++; } }
    if (p !== 'Free') { const c = cycleOf(d); if (c) g.cyc[c].n++; else g.nocyc++; }
  });
  return S;
}
function stageStats(list) {
  const S = { total: list.length, none: 0, stages: {}, price: 0, priced: 0, mvr: 0, mvrN: 0 };
  STAGES.forEach(s => { S.stages[s] = 0; });
  const won = [];
  list.forEach(e => {
    if (typeof e === 'string') { S.none++; return; }
    const st = normStage(e.stage);
    if (!st) S.none++; else { S.stages[st]++; if (st === WON) won.push(e); }
    const pr = parsePrice(e.price); if (!isNaN(pr)) { S.price += pr; S.priced++; const mv = parsePrice(e.mvr); if (hasVal(e.mvr) && !isNaN(mv)) { S.mvr += mv; S.mvrN++; } }
  });
  S.cw = planStats(won);
  return S;
}
function cycLine(g) { return ' (Monthly ' + g.cyc.Monthly.n + ' · Biannual ' + g.cyc.Biannual.n + ' · Annual ' + g.cyc.Annual.n + (g.nocyc ? ' · No billing set ' + g.nocyc : '') + ')'; }
function stageLines(list) {
  if (!list.length) return [];
  const S = stageStats(list), L = ['Deal Stages'];
  let any = false;
  STAGES.forEach(s => {
    if (!S.stages[s]) return;
    any = true; L.push('  ' + s + ': ' + S.stages[s]);
    if (s === WON) {
      PLANS.forEach(p => { const g = S.cw.groups[p]; if (g.n) L.push('    ' + p + ': ' + g.n + (p !== 'Free' ? cycLine(g) : '')); });
      if (S.cw.other.n) L.push('    Other plan: ' + S.cw.other.n);
      if (S.cw.none.n) L.push('    No plan selected: ' + S.cw.none.n);
    }
  });
  if (S.none) { any = true; L.push('  No stage: ' + S.none); }
  if (!any) return [];
  if (S.priced) L.push('Total price: ' + totText(S.price, S.mvr, S.priced, S.mvrN));
  return L;
}
function splitTicket(t) {
  if (t.charAt(0) !== '[') return null;
  let depth = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '[') depth++;
    else if (t[i] === ']') { depth--; if (depth === 0) return { type: t.slice(1, i), desc: t.slice(i + 1).trim() }; }
  }
  return null;
}
function ticketKind(type) { const m = type.match(/^\s*\[([^\]]+)\]/); return (m ? m[1] : type).trim().toUpperCase(); }
function idKey(s) {
  const t = String(s).trim(), i = t.indexOf(': ');
  const id = (i < 0 ? t : t.slice(0, i)).trim().toLowerCase();
  return /^[\d+\-\s().]+$/.test(id) ? id.replace(/\D/g, '') : id;
}
function actStats(keys) {
  const S = { calls: { n: 0, ids: {} }, whatsapp: { n: 0, ids: {} }, tickets: { n: 0, types: {}, none: 0 }, other: { n: 0 } };
  keys.forEach(k => {
    const d = days[k]; if (!d) return; const TD = tkDay(d);
    Object.keys(d.hours || {}).forEach(hk => {
      const s = d.hours[hk] || {};
      ['calls', 'whatsapp'].forEach(sk => (s[sk] || []).forEach(e => {
        S[sk].n++; const id = idKey(entryText(sk, e)); if (id) S[sk].ids[id] = (S[sk].ids[id] || 0) + 1;
      }));
      (s.tickets || []).forEach((e, ti) => {
        if (!TD.first[hk + '|' + ti]) return; S.tickets.n++; const sp = splitTicket(entryText('tickets', e)), t = sp ? ticketKind(sp.type) : '';
        if (t) S.tickets.types[t] = (S.tickets.types[t] || 0) + 1; else S.tickets.none++;
      });
      S.other.n += (s.other || []).length;
    });
  });
  ['calls', 'whatsapp'].forEach(sk => { const ids = Object.keys(S[sk].ids); S[sk].uniq = ids.length; S[sk].repeat = ids.filter(i => S[sk].ids[i] > 1).length; });
  S.any = !!(S.calls.n || S.whatsapp.n || S.tickets.n || S.other.n);
  return S;
}
function ticketTypes(S) {
  return Object.keys(S.tickets.types).sort((a, b) => (S.tickets.types[b] - S.tickets.types[a]) || a.localeCompare(b));
}
function activityLines(S) {
  if (!S.any) return [];
  const L = ['Activity Breakdown'];
  if (S.calls.n) L.push('  Support Calls: ' + S.calls.n + ' (Unique callers ' + S.calls.uniq + ' · Repeat callers ' + S.calls.repeat + ')');
  if (S.whatsapp.n) L.push('  Whatsapp Inquiries: ' + S.whatsapp.n + ' (Unique senders ' + S.whatsapp.uniq + ' · Repeat senders ' + S.whatsapp.repeat + ')');
  if (S.tickets.n) {
    L.push('  Tickets Attended: ' + S.tickets.n);
    ticketTypes(S).forEach(t => L.push('    ' + t + ': ' + S.tickets.types[t]));
    if (S.tickets.none) L.push('    No type: ' + S.tickets.none);
  }
  if (S.other.n) L.push('  Other Items: ' + S.other.n);
  return L;
}
function renderActivity(keys) {
  const S = actStats(keys), grid = $('actGrid'), wrap = $('actWrap');
  grid.replaceChildren();
  wrap.style.display = S.any ? '' : 'none';
  if (!S.any) return;
  const tile = (name, n, rows) => {
    const t = document.createElement('div'); t.className = 'act-tile';
    const top = document.createElement('div'); top.className = 'act-top';
    const a = document.createElement('div'); a.className = 'act-name'; a.textContent = name;
    const big = document.createElement('div'); big.className = 'act-big'; big.textContent = String(n);
    top.append(a, big); t.append(top);
    const list = document.createElement('div'); list.className = 'act-list';
    (rows || []).forEach(x => {
      const r = document.createElement('div'); r.className = 'act-row';
      const l = document.createElement('span'); l.textContent = x[0];
      const v = document.createElement('b'); v.textContent = String(x[1]);
      const bar = document.createElement('i'); bar.style.width = (n ? Math.round(x[1] / n * 100) : 0) + '%';
      r.append(l, v, bar); list.append(r);
    });
    if (list.children.length) t.append(list);
    else if (!n) { const e = document.createElement('div'); e.className = 'act-none'; e.textContent = 'None logged'; t.append(e); }
    return t;
  };
  grid.append(tile('Support Calls', S.calls.n, S.calls.n ? [['Unique callers', S.calls.uniq], ['Repeat callers', S.calls.repeat]] : []));
  grid.append(tile('Whatsapp Inquiries', S.whatsapp.n, S.whatsapp.n ? [['Unique senders', S.whatsapp.uniq], ['Repeat senders', S.whatsapp.repeat]] : []));
  const tm = ticketTypes(S).map(t => [t, S.tickets.types[t]]); if (S.tickets.none) tm.push(['No type', S.tickets.none]);
  grid.append(tile('Tickets Attended', S.tickets.n, tm));
  grid.append(tile('Other', S.other.n, []));
}
function tasksOfDay(d) {
  const out = [];
  Object.keys(d.hours || {}).forEach(hk => ((d.hours[hk] || {}).tasks || []).forEach(e => out.push(e)));
  return out;
}
function daysWithEntries() { return Object.keys(days).filter(k => entryCount(days[k]) > 0).sort(); }

function renderStats() {
  let keys = Object.keys(days);
  if (statScope === 'day') keys = [selDay];
  else if (statScope === 'month') keys = keys.filter(k => k.slice(0, 7) === selDay.slice(0, 7));
  else if (statScope === 'year') keys = keys.filter(k => k.slice(0, 4) === selDay.slice(0, 4));
  let list = [];
  keys.forEach(k => { list = list.concat(tasksOfDay(days[k])); });
  const label = statScope === 'day' ? fmtDay(selDay) : statScope === 'month' ? MONTHS[+selDay.slice(5, 7) - 1] + ' ' + selDay.slice(0, 4) : statScope === 'year' ? selDay.slice(0, 4) : 'All days';
  $('statsSub').textContent = label + ' · ' + list.length + ' task' + (list.length === 1 ? '' : 's');
  Array.prototype.forEach.call($('statScope').children, b => b.classList.toggle('active', b.dataset.s === statScope));
  const S = stageStats(list), grid = $('statGrid'); grid.replaceChildren();
  const tile = (name, n, cls) => {
    const t = document.createElement('div'); t.className = 'stat-tile' + (cls ? ' ' + cls : '');
    const a = document.createElement('div'); a.className = 'stat-name'; a.textContent = name;
    const b = document.createElement('div'); b.className = 'stat-big'; b.textContent = String(n);
    t.append(a, b); return t;
  };
  STAGES.forEach(s => {
    const t = tile(s, S.stages[s], s === WON ? 'won' : (s === 'Closed Lost All' ? 'lost' : ''));
    if (s === WON && window.parent !== window && window.parent.hubShow) {
      t.style.cursor = 'pointer'; t.title = 'Open Won Deals';
      const n = document.createElement('div'); n.className = 'stat-note'; n.textContent = 'View deals →'; t.append(n);
      t.addEventListener('click', () => window.parent.hubShow('deals'));
    }
    grid.append(t);
  });
  if (S.none) grid.append(tile('No stage', S.none, ''));
  const pw = $('planWrap'), pg = $('planGrid'); pg.replaceChildren();
  pw.style.display = S.stages[WON] ? '' : 'none';
  if (S.stages[WON]) {
    PLANS.forEach(p => {
      const g = S.cw.groups[p], t = tile(p, g.n, '');
      if (p !== 'Free') {
        const sub = document.createElement('div'); sub.className = 'stat-sub';
        CYCLES.forEach(c => {
          const m = document.createElement('div'); m.className = 'mini';
          const b = document.createElement('b'); b.textContent = String(g.cyc[c].n);
          const sp = document.createElement('span'); sp.textContent = c; m.append(b, sp); sub.append(m);
        });
        t.append(sub);
        if (g.nocyc) { const n = document.createElement('div'); n.className = 'stat-note'; n.textContent = g.nocyc + ' with no billing set'; t.append(n); }
      }
      if (g.price) { const pr = document.createElement('div'); pr.className = 'stat-price'; pr.textContent = 'Total price · ' + totText(g.price, g.mvr, g.pn, g.mn); t.append(pr); }
      pg.append(t);
    });
  }
  const foot = ['Total tasks: ' + S.total];
  if (S.cw.other.n) foot.push('Other plans: ' + S.cw.other.n);
  if (S.cw.none.n) foot.push('Closed Won, no plan: ' + S.cw.none.n);
  if (S.priced) foot.push('Total price: ' + totText(S.price, S.mvr, S.priced, S.mvrN));
  $('statFoot').textContent = foot.join('   ·   ');
  renderActivity(keys);
}

// ---- day navigation ----
function setDay(k) {
  if (!isKey(k)) { renderDays(); return; }
  clearEditing();
  selDay = k; state = getDay(k);
  $('shiftStart').value = state.shiftStart; $('shiftEnd').value = state.shiftEnd;
  lastAddedEntry = null;
  updateShiftStatus(); updateCountdown(); renderBlocks(); renderReport();
}
function renderDays() {
  $('dayPick').value = selDay;
  $('dayLabel').textContent = fmtDay(selDay, true) + (selDay === todayKey() ? ' · Today' : '');
  const keys = daysWithEntries();
  if (keys.indexOf(selDay) < 0) keys.push(selDay);
  keys.sort().reverse();
  const box = $('dayChips'); box.replaceChildren();
  keys.forEach(k => {
    const b = document.createElement('button');
    b.className = 'day-chip' + (k === selDay ? ' active' : '');
    b.textContent = fmtDay(k) + ' · ' + entryCount(days[k] || { hours: {} });
    b.addEventListener('click', () => setDay(k));
    box.append(b);
  });
}

// ---- monthly / yearly ----
function periodTitle() { return periodMode === 'all' ? 'All days' : periodMode === 'month' ? MONTHS[periodM - 1] + ' ' + periodY : String(periodY); }
function periodPrefix() { return periodMode === 'all' ? '' : periodMode === 'month' ? periodY + '-' + pad(periodM) : String(periodY); }
function periodDays() { const pre = periodPrefix(); return daysWithEntries().filter(k => k.indexOf(pre) === 0); }
function periodReportText() {
  const lines = ['Day End Report — ' + periodTitle(), ''];
  const dk = periodDays();
  const tot = { tasks: 0, calls: 0, wa: 0, tickets: 0, other: 0 }, tasks = [], perMonth = {};
  if (!dk.length) { lines.push('No activity logged for this period'); lines.push(''); }
  else {
    lines.push('Days logged: ' + dk.length); lines.push('');
    let curM = '';
    dk.forEach(k => {
      const d = days[k];
      if (periodMode !== 'month' && k.slice(0, 7) !== curM) { curM = k.slice(0, 7); lines.push('━━ ' + MONTHS[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4) + ' ━━'); lines.push(''); }
      lines.push('▸ ' + fmtDay(k, true));
      lines.push('Shift: ' + fmt12(d.shiftStart) + ' – ' + fmt12(d.shiftEnd));
      lines.push('');
      clockLines(k).forEach(l => lines.push(l));
      const t = { tasks: 0, calls: 0, wa: 0, tickets: 0, other: 0 };
      dayBodyLines(d, { totals: t, tasks }).lines.forEach(l => lines.push(l));
      const sum = t.tasks + t.calls + t.wa + t.tickets + t.other;
      lines.push('Day total: Tasks ' + t.tasks + ' · Calls ' + t.calls + ' · WA ' + t.wa + ' · Tickets ' + t.tickets + ' · Other ' + t.other);
      lines.push('');
      Object.keys(tot).forEach(x => { tot[x] += t[x]; });
      const m = +k.slice(5, 7); perMonth[m] = (perMonth[m] || 0) + sum;
    });
  }
  lines.push('─────────────────────');
  lines.push('Totals');
  lines.push('Tasks Completed: ' + tot.tasks);
  lines.push('Support Calls: ' + tot.calls);
  lines.push('Whatsapp Inquiries: ' + tot.wa);
  lines.push('Tickets Attended: ' + tot.tickets);
  lines.push('Other Items: ' + tot.other);
  if (periodMode !== 'month' && dk.length) {
    lines.push('By month: ' + Object.keys(perMonth).map(Number).sort((a, b) => a - b).map(m => MONTHS[m - 1].slice(0, 3) + ' ' + perMonth[m]).join(' · '));
  }
  const sl = stageLines(tasks);
  if (sl.length) { lines.push(''); sl.forEach(l => lines.push(l)); }
  const al = activityLines(actStats(dk));
  if (al.length) { lines.push(''); al.forEach(l => lines.push(l)); }
  { const tl = typeof ticketTimeLines === 'function' ? ticketTimeLines(dk) : []; if (tl.length) { lines.push(''); tl.forEach(l => lines.push(l)); } }
  lines.push('');
  lines.push('Total Entries: ' + (tot.tasks + tot.calls + tot.wa + tot.tickets + tot.other));
  return lines.join('\n');
}
function renderPeriod() {
  if (!periodY) { const n = new Date(); periodY = n.getFullYear(); periodM = n.getMonth() + 1; }
  const ys = {}; ys[periodY] = 1; ys[new Date().getFullYear()] = 1;
  Object.keys(days).forEach(k => { if (entryCount(days[k]) > 0) ys[+k.slice(0, 4)] = 1; });
  const sy = $('pYear'); sy.replaceChildren();
  Object.keys(ys).map(Number).sort((a, b) => b - a).forEach(y => { const o = document.createElement('option'); o.value = y; o.textContent = y; sy.append(o); });
  sy.value = periodY;
  const sm = $('pMonth');
  if (!sm.children.length) MONTHS.forEach((m, i) => { const o = document.createElement('option'); o.value = i + 1; o.textContent = m; sm.append(o); });
  sm.value = periodM; sm.style.display = periodMode === 'month' ? '' : 'none'; sy.style.display = periodMode === 'all' ? 'none' : '';
  Array.prototype.forEach.call($('periodMode').children, b => b.classList.toggle('active', b.dataset.m === periodMode));
  $('periodPreview').textContent = periodReportText();
}
function renderExtras() { renderDays(); renderStats(); renderPeriod(); }

// ---- Excel rows ----
function entryRows(keys) {
  const rows = [['Day', 'Hour', 'Category', '#', 'HubSpot link', 'Deal Name', 'Notes', 'Deal Stage', 'Plan', 'Billing', 'Price', 'Price (MVR)', 'Extra Registers', 'Details', 'Shift Start', 'Shift End', 'Logged At', 'Clock In', 'Clock Out', 'Breaks', 'Break Total', 'Worked']];
  keys.forEach(k => {
    const d = days[k];
    Object.keys(d.hours).sort().forEach(hk => {
      SECTION_KEYS.forEach(sk => {
        ((d.hours[hk] || {})[sk] || []).forEach((e, i) => {
          const lat = atGet(d.hours[hk], sk, i, e), la = lat ? xTime(lat) : '', cc = clockCells(k);
          if (typeof e === 'string') rows.push([k, hk, CAT_LABELS[sk], i + 1, '', '', '', '', '', '', '', '', '', e, d.shiftStart, d.shiftEnd, la].concat(cc));
          else rows.push([k, hk, CAT_LABELS[sk], i + 1, (sk === 'tasks' ? (e.number || '') : ''), e.deal || '', e.notes || '', e.stage || '', e.plan || '', e.billing || '', priceCell(e.price), priceCell(e.mvr), regsOf(e) || '', '', d.shiftStart, d.shiftEnd, la].concat(cc));
        });
      });
    });
  });
  return rows;
}
function exportDays(keys, filename) {
  if (!keys.length) { toast('Nothing to export yet'); return; }
  try { downloadBlob(filename, buildXlsx(entryRows(keys), XLSX_WIDTHS), XLSX_MIME); toast('Excel file downloaded'); }
  catch (e) { toast('Export failed. Please try again.'); }
}
function exportPeriodExcel() {
  const keys = periodDays();
  if (!keys.length) { toast('No activity in ' + periodTitle() + ' to export'); return; }
  let tasks = [], cnt = { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0 }, perMonth = {};
  keys.forEach(k => {
    tasks = tasks.concat(tasksOfDay(days[k])); const TD = tkDay(days[k]);
    Object.keys(days[k].hours).forEach(hk => SECTION_KEYS.forEach(sk => {
      const n = (days[k].hours[hk][sk] || []).filter((e, i) => sk !== 'tickets' || TD.first[hk + '|' + i]).length; cnt[sk] += n;
      const m = +k.slice(5, 7); perMonth[m] = (perMonth[m] || 0) + n;
    }));
  });
  const S = stageStats(tasks), sum = [['Report', periodTitle()], ['Days logged', keys.length], []];
  sum.push(['Category', 'Entries']);
  SECTION_KEYS.forEach(sk => sum.push([CAT_LABELS[sk], cnt[sk]]));
  sum.push([], ['Deal Stage', 'Tasks']);
  STAGES.forEach(s => sum.push([s, S.stages[s]]));
  if (S.none) sum.push(['No stage', S.none]);
  sum.push([], ['Closed Won All · Plan', 'Deals', 'Monthly', 'Biannual', 'Annual', 'No billing set', 'Total price (USD)', 'Total price (MVR)']);
  PLANS.forEach(p => {
    const g = S.cw.groups[p], f = p === 'Free';
    sum.push([p, g.n, f ? '' : g.cyc.Monthly.n, f ? '' : g.cyc.Biannual.n, f ? '' : g.cyc.Annual.n, f ? '' : g.nocyc, g.price ? Math.round(g.price * 100) / 100 : '', g.pn && g.pn === g.mn ? Math.round(g.mvr * 100) / 100 : '']);
  });
  if (S.cw.other.n) sum.push(['Other', S.cw.other.n]);
  if (S.cw.none.n) sum.push(['No plan selected', S.cw.none.n]);
  if (S.priced) sum.push([], ['Total price (USD)', Math.round(S.price * 100) / 100]);
  if (S.priced && S.priced === S.mvrN) sum.push(['Total price (MVR)', Math.round(S.mvr * 100) / 100]);
  const A = actStats(keys);
  if (A.any) {
    sum.push([], ['Activity Breakdown', 'Entries']);
    if (A.calls.n) sum.push(['Support Calls', A.calls.n], ['  Unique callers', A.calls.uniq], ['  Repeat callers', A.calls.repeat]);
    if (A.whatsapp.n) sum.push(['Whatsapp Inquiries', A.whatsapp.n], ['  Unique senders', A.whatsapp.uniq], ['  Repeat senders', A.whatsapp.repeat]);
    if (A.tickets.n) { sum.push(['Tickets Attended', A.tickets.n]); ticketTypes(A).forEach(t => sum.push(['  ' + t, A.tickets.types[t]])); if (A.tickets.none) sum.push(['  No type', A.tickets.none]); }
    if (A.other.n) sum.push(['Other Items', A.other.n]);
  }
  if (periodMode !== 'month') {
    sum.push([], ['Month', 'Entries']);
    Object.keys(perMonth).map(Number).sort((a, b) => a - b).forEach(m => sum.push([MONTHS[m - 1], perMonth[m]]));
  }
  try {
    downloadBlob('day-end-' + (periodPrefix() || 'all-days') + '.xlsx', buildXlsx(entryRows(keys), XLSX_WIDTHS, { name: 'Summary', rows: sum, widths: [26, 12, 12, 12, 12, 16, 14] }), XLSX_MIME);
    toast('Excel file downloaded');
  } catch (e) { toast('Export failed. Please try again.'); }
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); return; } catch (e) {}
  try {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove();
    toast(ok ? 'Copied to clipboard' : 'Copy failed');
  } catch (e) { toast('Copy failed'); }
}

// ---- Import ----
function cellStr(v) { if (v === null || v === undefined) return ''; return typeof v === 'number' ? String(v) : String(v).trim(); }
function normDay(v) {
  if (typeof v === 'number' && v > 20000) {
    const dt = new Date(Math.round((v - 25569) * 86400000));
    return dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
  }
  const m = cellStr(v).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]) : '';
}
function normHour(v) {
  if (typeof v === 'number') return (v >= 0 && v < 1) ? minToTime(Math.round(v * 1440)) : '';
  const s = String(v || '').trim().toLowerCase();
  let m = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?$/);
  if (!m) { const m2 = s.match(/^(\d{1,2})\s*(am|pm)$/); if (m2) m = [m2[0], m2[1], '00', m2[2]]; }
  if (!m) return '';
  let h = +m[1]; const mi = +m[2];
  if (m[3] === 'pm' && h < 12) h += 12;
  if (m[3] === 'am' && h === 12) h = 0;
  return (h > 23 || mi > 59) ? '' : pad(h) + ':' + pad(mi);
}
function normCat(v) {
  const s = String(v || '').toLowerCase().replace(/[^a-z]/g, '');
  if (/^task/.test(s)) return 'tasks';
  if (/^(supportcall|call)/.test(s)) return 'calls';
  if (/^(whatsapp|wa)/.test(s)) return 'whatsapp';
  if (/^ticket/.test(s)) return 'tickets';
  if (s === 'other') return 'other';
  return '';
}
function headKey(h) {
  const s = String(h).toLowerCase().replace(/[^a-z0-9]/g, '');
  const map = { day: 'day', date: 'day', hour: 'hour', time: 'hour', category: 'category', section: 'category',
    number: 'number', hubspotlink: 'number', link: 'number', dealurl: 'number', hubspot: 'number', dealname: 'deal', deal: 'deal',
    notes: 'notes', note: 'notes', dealstage: 'stage', stage: 'stage', plan: 'plan', billing: 'billing', billingcycle: 'billing',
    cycle: 'billing', term: 'billing', price: 'price', amount: 'price', priceusd: 'price', usd: 'price', pricemvr: 'mvr', mvr: 'mvr',
    extraregisters: 'regs', registers: 'regs', regs: 'regs', details: 'details', entry: 'details',
    shiftstart: 'shiftstart', shiftend: 'shiftend' };
  return map[s] || '';
}
function entrySig(day, hk, sk, e) {
  return [day, hk, sk, reportEntry(sk, e)].join('\u0001');
}
function ensureInShift(d, hk) {
  const s = timeToMin(d.shiftStart); let e = timeToMin(d.shiftEnd); if (e <= s) e = s + 60;
  const hm = timeToMin(hk);
  if (hm < s) d.shiftStart = hk;
  if (hm + 60 > e) d.shiftEnd = minToTime(Math.min(hm + 60, 1439));
}

async function importExcel(file) {
  let rows;
  try { rows = await readXlsx(await file.arrayBuffer()); }
  catch (e) { toast('Couldn’t read that file. Use an Excel file exported from this page.'); return; }
  let hi = -1, map = {}, r;
  for (r = 0; r < rows.length && hi < 0; r++) {
    const m = {};
    (rows[r] || []).forEach((h, c) => { const k = headKey(h); if (k && !(k in m)) m[k] = c; });
    if (('category' in m) || ('deal' in m)) { hi = r; map = m; }
  }
  if (hi < 0) { toast('Couldn’t find a “Category” or “Deal Name” column in that file'); return; }
  const items = [], shifts = {};
  let dup = 0, skipped = 0, noDay = 0;
  for (r = hi + 1; r < rows.length; r++) {
    const row = rows[r] || [];
    if (!row.some(v => cellStr(v) !== '')) continue;
    const get = k => (k in map) ? row[map[k]] : '';
    let sk = ('category' in map) ? normCat(get('category')) : 'tasks';
    if (!sk) { skipped++; continue; }
    let day = ('day' in map) ? normDay(get('day')) : '';
    if (!day) { day = selDay; noDay++; }
    const cl = x => (PV() ? PV().cleanText(x) : x);
    const f = { number: (PV() ? PV().cleanLink(cellStr(get('number'))) : ''), deal: cl(cellStr(get('deal'))), notes: cl(cellStr(get('notes'))), stage: normStage(cellStr(get('stage'))),
      plan: normPlan(cellStr(get('plan'))), billing: '', price: cellStr(get('price')), mvr: cellStr(get('mvr')), regs: cellStr(get('regs')), phones: [], details: cl(cellStr(get('details'))) };
    if (f.stage === WON && (f.plan === 'Starter' || f.plan === 'Professional')) f.billing = normCycle(cellStr(get('billing'))) || cycleOf({ plan: cellStr(get('plan')) });
    if (f.stage !== WON) { f.plan = ''; f.billing = ''; f.price = ''; f.mvr = ''; f.regs = ''; }
    let entry;
    if (sk === 'tasks' && (f.number || f.deal || f.notes || f.stage)) {
      entry = { number: f.number, deal: f.deal, notes: f.notes, stage: f.stage, plan: f.plan, billing: f.billing, price: f.price };
      if (f.phones.length) entry.phones = f.phones;
      if (hasVal(f.mvr)) entry.mvr = f.mvr;
      if (parseInt(f.regs, 10) > 0) entry.regs = String(parseInt(f.regs, 10));
      const pz = inferPricing(entry); if (pz) entry.pricing = pz;
    }
    else {
      entry = f.details || SECTION_DEFS.find(d => d.key === sk).join({ number: f.number, deal: f.deal, notes: f.notes, reason: f.notes, sender: f.number, inquiry: f.notes, type: '', desc: f.notes, note: f.notes });
      if (!entry) { skipped++; continue; }
    }
    const hk = normHour(get('hour'));
    if (!shifts[day]) { const a = normHour(get('shiftstart')), b = normHour(get('shiftend')); if (a && b) shifts[day] = { a, b }; }
    items.push({ day, hk, sk, entry });
  }
  applyImport(items, shifts, dup, skipped, noDay);
}

function applyImport(items, shifts, dup, skipped, noDay) {
  items.forEach(it => { if (it.sk === 'tasks') it.entry = fixMergedEntry(it.entry); });
  const existing = {};
  Object.keys(days).forEach(k => Object.keys(days[k].hours).forEach(hk => SECTION_KEYS.forEach(sk => (days[k].hours[hk][sk] || []).forEach(e => { existing[entrySig(k, hk, sk, e)] = 1; }))));
  const fresh = {};
  items.forEach(it => { if (!(it.day in fresh)) fresh[it.day] = !(days[it.day] && entryCount(days[it.day]) > 0); });
  let added = 0; const impAdded = [];
  items.forEach(it => {
    const d = getDay(it.day);
    if (fresh[it.day] && shifts[it.day] && !d._shiftSet) { d.shiftStart = shifts[it.day].a; d.shiftEnd = shifts[it.day].b; d._shiftSet = true; }
    const hk = it.hk || d.shiftStart;
    const sig = entrySig(it.day, hk, it.sk, it.entry);
    if (existing[sig]) { dup++; return; }
    existing[sig] = 1;
    ensureInShift(d, hk);
    ensureHourSlot(hk, d)[it.sk].push(it.entry);
    if (it.entry && typeof it.entry === 'object') impAdded.push(it.entry);
    added++;
  });
  Object.keys(days).forEach(k => { delete days[k]._shiftSet; });
  state = getDay(selDay);
  $('shiftStart').value = state.shiftStart; $('shiftEnd').value = state.shiftEnd;
  saveState(); updateShiftStatus(); updateCountdown(); renderBlocks(); renderReport();
  let msg = 'Imported ' + added + ' entr' + (added === 1 ? 'y' : 'ies');
  if (dup) msg += ', skipped ' + dup + ' already here';
  if (skipped) msg += ', skipped ' + skipped + ' unreadable';
  if (noDay) msg += '. ' + noDay + ' had no day, so added to ' + fmtDay(selDay);
  { const st = window.__impStat; window.__impStat = null; if (st && (st.linked || st.none)) msg += '. Linked ' + st.linked + ' to a HubSpot deal' + (st.none ? ', ' + st.none + ' deal' + (st.none === 1 ? '' : 's') + ' not found' : ''); }
  toast(msg);
  if (impAdded.length) { try { poolSyncAsk(impAdded); } catch (e) {} }
}

// ---- R170: sync HubSpot link + latest deal stage from the shared pool / own deals onto Day End entries ----
function poolSyncRun(scope, list, done) {
  const ix = oldIndex(); if (!ix.L.length) { done({ linked: 0, staged: 0, seen: 0, empty: 1 }); return; }
  const memo = {}, res = { linked: 0, staged: 0, seen: 0 };
  const work = [];
  if (scope === 'list') list.forEach(e => work.push(e));
  else Object.keys(days).forEach(k => Object.keys(days[k].hours || {}).forEach(hk => SECTION_KEYS.forEach(sk => (days[k].hours[hk][sk] || []).forEach(e => { if (e && typeof e === 'object') work.push(e); }))));
  let i = 0;
  (function slice() {
    const t0 = Date.now();
    while (i < work.length && Date.now() - t0 < 8) {
      const e = work[i++]; if (!e || typeof e !== 'object' || !e.deal) continue;
      const k = oldNk(e.deal); if (!(k in memo)) memo[k] = oldFind(ix, e.deal);
      const hit = memo[k]; res.seen++; if (!hit) continue;
      let ch = false;
      const lk = (hit.links || [])[0];
      if (lk && !/^https?:\/\//i.test(String(e.number || '').trim())) { e.number = lk; res.linked++; ch = true; }
      if (hit.stage && e.stage !== hit.stage) { e.stage = hit.stage; if (hit.stage === WON && e.aw == null) e.aw = 1; res.staged++; ch = true; }
    }
    if (i < work.length) { setTimeout(slice, 20); return; }
    if (res.linked || res.staged) { try { saveState(); renderBlocks(); renderReport(); } catch (x) {} }
    done(res);
  })();
}
function poolSyncAsk(added) {
  let n = 0; try { n = window.parent.hubPool.entries().length + (window.parent.hubDeals.deals().list || []).length; } catch (e) {}
  if (!n) return;
  const old = document.getElementById('r170Sync'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'r170Sync'; box.className = 'r118-box';
  box.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:99999;max-width:min(360px,calc(100vw - 32px));background:#000;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:14px;box-shadow:0 8px 30px rgba(0,0,0,.6);font:14px system-ui,sans-serif';
  const mk = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'background:transparent;color:inherit;border:0;border-radius:10px;padding:8px 12px;margin:4px 6px 0 0;cursor:pointer;font:inherit;background:rgba(255,255,255,.08)'; b.onclick = f; return b; };
  const tt = document.createElement('div'); tt.style.cssText = 'font-weight:600;margin-bottom:4px'; tt.textContent = 'Sync HubSpot link and deal stage?';
  const sub = document.createElement('div'); sub.style.cssText = 'opacity:.7;margin-bottom:6px'; sub.textContent = 'Uses the shared pool and your deals. Only links and stages change, nothing is removed.';
  const row = document.createElement('div');
  function go(scope) { row.textContent = 'Syncing…'; poolSyncRun(scope, added, r => { row.textContent = ''; sub.textContent = r.empty ? 'No pool data yet.' : 'Checked ' + r.seen + ' entries: ' + r.linked + ' link' + (r.linked === 1 ? '' : 's') + ' added, ' + r.staged + ' stage' + (r.staged === 1 ? '' : 's') + ' updated.'; row.appendChild(mk('Done', () => box.remove())); setTimeout(() => { if (box.parentNode) box.remove(); }, 12000); }); }
  row.appendChild(mk('Sync this import (' + added.length + ')', () => go('list')));
  row.appendChild(mk('Sync all previous entries', () => go('all')));
  row.appendChild(mk('Not now', () => box.remove()));
  box.appendChild(tt); box.appendChild(sub); box.appendChild(row); document.body.appendChild(box);
}
window.__r170Sync = function (scope) { return new Promise(res => poolSyncRun(scope || 'all', [], res)); };

// ---- Import from downloaded report files (.html from Download Report, .txt from Monthly & Yearly) ----
function parseTaskLine(s) {
  const i = s.indexOf(' | ');
  if (i < 0 || !/^(Stage|Plan|Price|Registers): /.test(s.slice(i + 3))) return fixMergedEntry(s);
  const base = s.slice(0, i), tags = {};
  s.slice(i + 3).split(' | ').forEach(p => { const m = p.match(/^(Stage|Plan|Price|Registers): (.*)$/); if (m) tags[m[1]] = m[2]; });
  const j = base.indexOf(': ');
  const e = { number: j >= 0 ? base.slice(0, j) : base, deal: j >= 0 ? base.slice(j + 2) : '', notes: '', stage: normStage(tags.Stage), plan: '', billing: '', price: tags.Price || '' };
  if (tags.Plan) { const m = tags.Plan.match(/^(.*?)(?: \((Monthly|Biannual|Annual)\))?$/); e.plan = normPlan(m[1]); e.billing = m[2] || ''; }
  if (tags.Price) { const sp = splitPriceText(tags.Price); e.price = sp.price; if (sp.mvr) e.mvr = sp.mvr; }
  if (tags.Registers) { const n = (tags.Registers.match(/\d+/) || [''])[0]; if (n) e.regs = n; }
  const np = e.number.split(' / '); if (np.length > 1) { e.number = np[0]; e.phones = np.slice(1); }
  if (!e.notes) { const sp = e.stage ? splitStagedDeal(e.deal) : splitDealNotes(e.deal); if (sp) { e.deal = sp[0]; e.notes = sp[1]; } }
  const pz = inferPricing(e); if (pz) e.pricing = pz;
  return e;
}
// ---- R222: a Calls / WhatsApp / Tickets line "Deal – notes | Stage: X | Already in Closed Won All  [3:41:51 PM]" kept as ONE plain line (pasted report) -> Deal name + notes + stage (+ HubSpot link of the known deal) + exact time ----
function atFromText(day, time) {
  const m = /(\d{1,2}):(\d\d)(?::(\d\d))?\s?(AM|PM)?/i.exec(time || ''), d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(day || '');
  if (!m || !d) return 0;
  let h = +m[1]; const ap = (m[4] || '').toUpperCase();
  if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0;
  return new Date(+d[1], +d[2] - 1, +d[3], h, +m[2], +(m[3] || 0)).getTime() || 0;
}
function parseSupportLine(sk, s, ix) {
  s = String(s == null ? '' : s);
  const tm = /\s*\[(\d{1,2}:\d\d(?::\d\d)?\s?(?:AM|PM)?)\]\s*$/i.exec(s), time = tm ? tm[1] : '', body = tm ? s.slice(0, tm.index) : s;
  const i = body.indexOf(' | ');
  if (i < 1 || !/^Stage: /.test(body.slice(i + 3))) return null;
  const head = body.slice(0, i).trim(), tags = {}; let aw = false, link = '';
  body.slice(i + 3).split(' | ').forEach(p => { const m = p.match(/^(Stage|Plan|Price|Registers|Link): (.*)$/); if (m) tags[m[1]] = m[2]; else if (/^Already in Closed Won All$/i.test(p.trim())) aw = true; });
  if (/^https?:\/\//i.test(tags.Link || '')) link = tags.Link.trim();
  let deal = '', notes = '';
  const j = head.indexOf(' – ');
  if (j > 0) { deal = head.slice(0, j).trim(); notes = head.slice(j + 3).trim(); }
  else if (/^\[[^\]]*\]/.test(head)) deal = head; else notes = head;
  if (!link && deal && ix) { try { const hit = oldFind(ix, deal); if (hit && (hit.links || [])[0]) link = hit.links[0]; } catch (x) {} }
  const e = { deal: deal, number: link, notes: notes, text: notes, f: { a: '', b: notes } };
  if (sk === 'calls') e.reason = notes;
  e.stage = normStage(tags.Stage);
  if (e.stage === WON && aw) e.aw = 1;
  else if (e.stage === WON) {
    e.plan = ''; e.price = tags.Price || '';
    if (tags.Plan) { const m = tags.Plan.match(/^(.*?)(?: \((Monthly|Biannual|Annual)\))?$/); e.plan = normPlan(m[1]); if (m[2]) e.billing = m[2]; }
    if (tags.Price) { const sp = splitPriceText(tags.Price); e.price = sp.price; if (sp.mvr) e.mvr = sp.mvr; }
    if (tags.Registers) { const n = (tags.Registers.match(/\d+/) || [''])[0]; if (n) e.regs = n; }
  }
  return { e: e, time: time };
}
function repairSupportLines(daysObj, ix) {
  let n = 0;
  Object.keys(daysObj || {}).forEach(day => {
    const hs = (daysObj[day] && daysObj[day].hours) || {};
    Object.keys(hs).forEach(hk => ['calls', 'whatsapp', 'tickets'].forEach(sk => {
      const arr = hs[hk] && hs[hk][sk]; if (!Array.isArray(arr)) return;
      arr.forEach((e, i) => {
        if (typeof e !== 'string') return;
        const r = parseSupportLine(sk, e, ix); if (!r) return;
        if (r.time && !atGet(hs[hk], sk, i, null)) { const ms = atFromText(day, r.time); if (ms) r.e.at = ms; }
        arr[i] = r.e; n++;
      });
    }));
  });
  return n;
}
let r222Tries = 0;
function r222Run() {
  try {
    const ix = oldIndex();
    if (!ix.L.length && r222Tries++ < 6) { setTimeout(r222Run, 4000); return; }
    const n = repairSupportLines(days, ix);
    if (n) { saveState(); try { renderBlocks(); } catch (x) {} toast(n + ' merged call / WhatsApp / ticket lines split into deal, notes and stage'); }
  } catch (x) {}
}
setTimeout(r222Run, 5000);
function dayFromText(s) {
  const m = s.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!m) return '';
  const mi = MONTHS.findIndex(x => x.toLowerCase() === m[2].toLowerCase());
  return mi < 0 ? '' : m[3] + '-' + pad(mi + 1) + '-' + pad(+m[1]);
}
// ---- Round 155: OLD-format report lines (number first, [TAG] before the deal, "[[TYPE] DEAL] text" tickets) -> Deal name + HubSpot link + latest stage ----
function oldNk(s) { return String(s == null ? '' : s).toLowerCase().replace(/^\s*(\[[^\]]*\]\s*)+/, '').replace(/[^a-z0-9]/g, ''); }
function oldIndex() {
  var L = [], seen = {}, pool = {};
  try { var P = window.parent.hubPool; if (P) P.entries().forEach(function (e) { var k = oldNk(e.name); if (k && !pool[k]) pool[k] = { name: e.name, links: e.links || [], stage: e.stage || '' }; }); } catch (e) {}
  try { (window.parent.hubDeals.deals().list || []).forEach(function (d) { if (!d || !d.name) return; var k = oldNk(d.name), pe = pool[k];
    if (pe && !(d.links || []).length) d = { name: d.name, links: pe.links, stage: pe.stage || d.stage || '' };   // R170: own deal has no link yet (pasted entries): the pool knows link + latest stage
    L.push(d); seen[k] = 1; }); } catch (e) {}
  Object.keys(pool).forEach(function (k) { if (!seen[k]) { seen[k] = 1; L.push(pool[k]); } });
  var by = {}; L.forEach(function (d) { var k = oldNk(d.name); if (k && !by[k]) by[k] = d; });
  return { L: L, by: by, stat: { linked: 0, none: 0 } };
}
function oldFind(ix, name) {
  var k = oldNk(name); if (k.length < 2) return null;
  if (ix.by[k]) return ix.by[k];
  if (k.length < 6) return null;
  var c = ix.L.filter(function (d) { var a = oldNk(d.name); return a.length >= 6 && (a.indexOf(k) >= 0 || k.indexOf(a) >= 0); });
  return c.length === 1 ? c[0] : null;
}
function oldContactHead(h) { h = String(h || '').trim(); return !!h && !/^https?:\/\//i.test(h) && (/@/.test(h) || (h.match(/\d/g) || []).length >= 5); }
function oldStripEdit(s) { return String(s || '').replace(/^\s*Edit the following text:\s*/i, '').trim(); }
function oldFmt(sk, t, ix) {
  t = String(t || '').trim();
  if (sk === 'tickets') {
    const m = /^\[\[([^\]]*)\]\s*([^\]]+)\]\s*(.*)$/.exec(t); if (!m) return null;
    const tag = m[1].trim(), dn = m[2].trim(), desc = oldStripEdit(m[3]), hit = oldFind(ix, dn);
    if (!dn) return null;
    ix.stat[hit ? 'linked' : 'none']++;
    const link = hit && (hit.links || [])[0] || '', st = hit && hit.stage || '';
    return makeSupport('tickets', { deal: hit ? hit.name : dn, number: link, stage: st, aw: st === WON ? 1 : 0 }, tag, desc);
  }
  const i = t.indexOf(': '); if (i < 1 || i > 80) return null;
  const head = t.slice(0, i), rest0 = t.slice(i + 2).trim();
  if (!oldContactHead(head)) return null;
  if (sk === 'calls' || sk === 'whatsapp') return oldStripEdit(rest0) || null;
  if (sk !== 'tasks') return null;
  const tm = /^\[([^\]]+)\]\s*/.exec(rest0), tag = tm ? tm[1].trim() : '', rest = tm ? rest0.slice(tm[0].length) : rest0;
  let deal = '', notes = '', hit = null, pos = -1;
  for (let n = 0; n < 4 && !hit; n++) {
    pos = rest.indexOf(',', pos + 1); if (pos < 1 || pos > 80) break;
    const d1 = rest.slice(0, pos).trim(), h1 = oldFind(ix, d1);
    if (h1) { hit = h1; deal = d1; notes = rest.slice(pos + 1).trim(); }
  }
  if (!hit) {
    const sp = splitDealNotes(rest);
    if (sp) { deal = sp[0]; notes = sp[1]; }
    else { const h2 = oldFind(ix, rest); if (h2) { hit = h2; deal = rest.trim(); } else notes = rest.trim(); }
  }
  notes = oldStripEdit(notes);
  const tagStage = normStage(tag), stage = (hit && hit.stage) || tagStage, keepTag = !!tag && !tagStage;   // a tag that is itself a stage name becomes the stage (same result on a second paste)
  if (keepTag) notes = '[' + tag + ']' + (notes ? ' ' + notes : '');
  if (!deal && !notes) return null;
  ix.stat[hit ? 'linked' : 'none']++;
  const e = { number: hit && (hit.links || [])[0] || '', deal: hit ? hit.name : deal, notes: notes, stage: stage, plan: '', billing: '', price: '' };
  if (stage === WON) e.aw = 1;
  return e;
}

// ---- R187: peer template ("Day end report 9/12/26", "11:00 – 12:00 PM", Support Calls / Completed Tasks / WhatsApp Inquiries / Meetings Attended) ----
function tplLooks(text) {
  const L = String(text).replace(/\r/g, '').split('\n').map(function (l) { return l.trim(); });
  return L.some(function (l) { return /^\d{1,2}:\d{2}\s*[–—-]\s*\d{1,2}:\d{2}\s*(AM|PM)$/i.test(l); }) && L.some(function (l) { return /^[•\-–]?\s*(Support Calls|Completed Tasks|WhatsApp Inquiries|Meetings Attended)\s*:\s*\d+\s*$/i.test(l); });
}
function tplNoPhone(s) { return String(s || '').replace(/\+?\d[\d\s-]{5,}\d/g, ' ').replace(/\s{2,}/g, ' ').trim(); }
function tplToks(s) { const stop = { pvt: 1, ltd: 1, private: 1, limited: 1, co: 1, the: 1, mv: 1 }; return String(s || '').toLowerCase().replace(/^\s*(\[[^\]]*\]\s*)+/, '').split(/[^a-z0-9]+/).filter(function (w) { return w && !stop[w]; }).join(''); }
function tplLev(a, b, mx) {
  if (Math.abs(a.length - b.length) > mx) return mx + 1;
  let p = []; for (let j = 0; j <= b.length; j++) p[j] = j;
  for (let i = 1; i <= a.length; i++) { let c = [i], best = i; for (let j = 1; j <= b.length; j++) { const v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); c[j] = v; if (v < best) best = v; } if (best > mx) return mx + 1; p = c; }
  return p[b.length];
}
function tplFind(ix, name) {
  const h0 = oldFind(ix, name); if (h0) return h0;
  const k = tplToks(name); if (k.length < 3) return null;
  if (!ix.tk) { ix.tk = ix.L.map(function (d) { return { d: d, k: tplToks(d.name) }; }).filter(function (x) { return x.k; }); }
  const ex = ix.tk.filter(function (x) { return x.k === k; }); if (ex.length) return ex[0].d;
  if (k.length >= 5) { const c = ix.tk.filter(function (x) { return x.k.length >= 5 && (x.k.indexOf(k) >= 0 || k.indexOf(x.k) >= 0); }); if (c.length === 1) return c[0].d; }
  if (k.length >= 6) {
    const mx = k.length >= 8 ? 2 : 1; let best = null, bd = 9, ties = 0;
    ix.tk.forEach(function (x) { if (x.k.length < 5) return; const d = tplLev(k, x.k, mx); if (d > mx) return; if (d < bd) { bd = d; best = x.d; ties = 1; } else if (d === bd && x.d !== best) ties++; });
    if (best && ties === 1) return best;
  }
  return null;
}
function importTemplateText(text) {
  const lines = String(text).replace(/\r/g, '').split('\n').map(function (l) { return l.trim(); });
  const SEC = { 'support calls': 'calls', 'completed tasks': 'tasks', 'whatsapp inquiries': 'whatsapp', 'meetings attended': 'other' };
  const items = []; let day = '', hk = '', sk = '', noDay = 0; const ix = oldIndex();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]; if (!line || /^⸻+$/.test(line)) continue;
    let m;
    if ((m = line.match(/^Day end report\s*[:\-–—]?\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})/i))) { let y = +m[3]; if (y < 100) y += 2000; day = y + '-' + pad(+m[2]) + '-' + pad(+m[1]); hk = ''; sk = ''; continue; }
    if ((m = line.match(/^(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)(?:\s*[•\-–]\s*(.*))?$/i))) {
      if (m[6] && /break/i.test(m[6])) { hk = ''; sk = ''; continue; }
      const sh = +m[1], eh = +m[3], pm = /pm/i.test(m[5]); let h24;
      if (pm) h24 = sh === 12 ? 12 : (sh > eh || (sh < 12 && eh === 12)) ? sh : sh + 12; else h24 = sh % 12;
      hk = pad(h24) + ':00'; sk = ''; continue;
    }
    const body = line.replace(/^[•\-–]\s*/, '').trim();
    if ((m = body.match(/^(Support Calls|Completed Tasks|WhatsApp Inquiries|Meetings Attended)\s*:\s*\d+\s*$/i))) { sk = SEC[m[1].toLowerCase()]; continue; }
    if (!hk || !sk || !body) continue;
    if (/^\[.*\]/.test(body) && /Client Name|Task Description|Meeting Type|Issue\]|Inquiry\]/i.test(body)) continue;
    if (/^break$/i.test(body)) continue;
    let d = day; if (!d) { d = selDay; if (!noDay) noDay = 1; }
    let en = null;
    if (sk === 'tasks') {
      const sp = body.match(/^(.*?)\s+[-–—]\s+(.*)$/); let deal = sp ? sp[1].trim() : body, notes = sp ? sp[2].trim() : '';
      deal = tplNoPhone(deal); notes = tplNoPhone(notes); if (!deal && !notes) continue;
      const hit = deal ? tplFind(ix, deal) : null; ix.stat[hit ? 'linked' : 'none']++;
      const st = hit && hit.stage || '';
      en = { number: hit && (hit.links || [])[0] || '', deal: hit ? hit.name : deal, notes: notes, stage: st, plan: '', billing: '', price: '' };
      if (st === WON) en.aw = 1;
    } else {
      const ph = body.match(/^\+?[\d][\d\s]*\s*[-–—:]\s*(.*)$/); en = tplNoPhone(ph ? ph[1] : body); if (!en) continue;
    }
    items.push({ day: d, hk: hk, sk: sk, entry: en });
  }
  if (!items.length) { toast('No entries found in that report'); return; }
  window.__impStat = ix.stat;
  applyImport(items, {}, 0, 0, noDay);
}
function importReportText(text) {
  if (tplLooks(text)) { importTemplateText(text); return; }   // R187
  const SEC = { 'Tasks Completed': 'tasks', 'Support Calls': 'calls', 'Whatsapp Inquiries': 'whatsapp', 'Tickets Attended': 'tickets', 'Other': 'other' };
  const items = [], shifts = {};
  let day = '', hk = '', sk = '', noDay = 0, sawHeader = false, noDayCounted = false, ix = null;
  const lines = String(text).replace(/\r/g, '').split('\n');
  // R229: parts copied from a chat app: a part before the first date header belongs to that first date; the totals footer of one part no longer stops the next part
  let firstDay = '', inFooter = false;
  for (let i = 0; i < lines.length && !firstDay; i++) { const m0 = lines[i].match(/^Day End Report\s+—\s+(.*)$/) || lines[i].match(/^▸\s+(.*)$/); if (m0) firstDay = dayFromText(m0[1]) || ''; }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^─{5,}/.test(line)) { inFooter = true; hk = ''; sk = ''; continue; }
    let m;
    if ((m = line.match(/^Day End Report\s+—\s+(.*)$/))) { sawHeader = true; inFooter = false; day = dayFromText(m[1]); hk = ''; sk = ''; continue; }
    if ((m = line.match(/^▸\s+(.*)$/))) { sawHeader = true; inFooter = false; day = dayFromText(m[1]); hk = ''; sk = ''; continue; }
    if (inFooter) continue;
    if ((m = line.match(/^Shift:\s+(\S+)\s+[–-]\s+(\S+)/))) {
      const a = normHour(m[1]), b = normHour(m[2]);
      if (a && b) shifts[day || selDay] = { a, b };
      continue;
    }
    if ((m = line.match(/^(\d{1,2}(?::\d{2})?(?:am|pm))\s+-\s+(\d{1,2}(?::\d{2})?(?:am|pm))(?:\s+\u00b7\s+Overtime)?$/))) { hk = normHour(m[1]); sk = ''; continue; }
    if ((m = line.match(/^(Tasks Completed|Support Calls|Whatsapp Inquiries|Tickets Attended|Other): \d+$/))) { sk = SEC[m[1]]; continue; }
    if (/^Day total:/.test(line)) { hk = ''; sk = ''; continue; }
    if ((m = line.match(/^\s*•\s?(.*)$/)) && hk && sk) {
      const t = m[1].trim();
      if (!t || t === '—') continue;
      let d = day || firstDay;
      if (!d) { d = selDay; if (!noDayCounted) { noDay++; noDayCounted = true; } }
      let en = sk === 'tasks' ? parseTaskLine(t) : t;
      if (sk !== 'tasks' && sk !== 'other') { if (!ix) ix = oldIndex(); let r = null; try { r = parseSupportLine(sk, t, ix); } catch (x) {} if (r) { en = r.e; if (r.time) { const ms = atFromText(d, r.time); if (ms) en.at = ms; } } }   // R222
      if (!/ \| (Stage|Plan|Price|Registers): /.test(t)) { if (!ix) ix = oldIndex(); let o = null; try { o = oldFmt(sk, t, ix); } catch (x) {} if (o != null) en = o; }
      items.push({ day: d, hk, sk, entry: en });
    }
  }
  if (!sawHeader) { toast('That doesn’t look like a report from this page'); return; }
  if (!items.length) { toast('No entries found in that report'); return; }
  window.__impStat = ix ? ix.stat : null;
  applyImport(items, shifts, 0, 0, noDay);
}
async function importAny(f) {
  const n = (f.name || '').toLowerCase();
  if (/\.xlsx$/.test(n) || /spreadsheetml/.test(f.type || '')) { importExcel(f); return; }
  let text;
  try { text = await f.text(); } catch (e) { toast('Couldn’t read that file'); return; }
  if (/\.html?$/.test(n) || /^\s*<(!doctype|html)/i.test(text)) {
    const pre = new DOMParser().parseFromString(text, 'text/html').querySelector('pre');
    if (!pre) { toast('No report found in that HTML. Use a file from Download Report.'); return; }
    text = pre.textContent;
  }
  importReportText(text);
}

// ==XLSX-START== (self-contained .xlsx writer/reader: no libraries, works offline)
var XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
var CRC_T = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; } return t; })();
function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function utf8(s) { return new TextEncoder().encode(s); }
function xmlEsc(s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function zipStore(files) {
  var parts = [], central = [], offset = 0;
  files.forEach(function (f) {
    var name = utf8(f.name), data = f.data, crc = crc32(data);
    var lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
    lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
    lh.setUint16(26, name.length, true);
    parts.push(new Uint8Array(lh.buffer), name, data);
    var ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true);
    ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
    central.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + data.length;
  });
  var csize = 0; central.forEach(function (p) { csize += p.length; });
  var end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, csize, true); end.setUint32(16, offset, true);
  return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: XLSX_MIME });
}
function colLetter(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
function buildXlsx(rows, widths, extra) {
  var H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  var NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  var RN = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var PR = 'http://schemas.openxmlformats.org/package/2006/relationships';
  function sheetXml(rows, widths) {
    var sheet = H + '<worksheet xmlns="' + NS + '"><cols>' + widths.map(function (w, i) {
      return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
    }).join('') + '</cols><sheetData>';
    rows.forEach(function (r, ri) {
      sheet += '<row r="' + (ri + 1) + '">';
      r.forEach(function (v, ci) {
        var ref = colLetter(ci) + (ri + 1);
        if (typeof v === 'number') sheet += '<c r="' + ref + '"><v>' + v + '</v></c>';
        else if (v !== '' && v !== null && v !== undefined) sheet += '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>';
      });
      sheet += '</row>';
    });
    return sheet + '</sheetData></worksheet>';
  }
  var sheets = [{ name: 'Deals', rows: rows, widths: widths }];
  if (extra) sheets.push(extra);
  var files = [
    { name: '[Content_Types].xml', data: utf8(H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' + sheets.map(function (s, i) {
      return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    }).join('') + '</Types>') },
    { name: '_rels/.rels', data: utf8(H + '<Relationships xmlns="' + PR + '"><Relationship Id="rId1" Type="' + RN + '/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
    { name: 'xl/workbook.xml', data: utf8(H + '<workbook xmlns="' + NS + '" xmlns:r="' + RN + '"><sheets>' + sheets.map(function (s, i) {
      return '<sheet name="' + xmlEsc(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
    }).join('') + '</sheets></workbook>') },
    { name: 'xl/_rels/workbook.xml.rels', data: utf8(H + '<Relationships xmlns="' + PR + '">' + sheets.map(function (s, i) {
      return '<Relationship Id="rId' + (i + 1) + '" Type="' + RN + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
    }).join('') + '</Relationships>') }
  ];
  sheets.forEach(function (s, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: utf8(sheetXml(s.rows, s.widths)) }); });
  return zipStore(files);
}
async function inflateRaw(raw) {
  var s = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
async function unzip(buf) {
  var u8 = new Uint8Array(buf), dv = new DataView(buf), out = {}, i = u8.length - 22;
  while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--;
  if (i < 0) throw new Error('not a zip');
  var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true), dec = new TextDecoder();
  for (var k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('bad zip');
    var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    var nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    var name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    var start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    var raw = u8.subarray(start, start + csize);
    if (method === 0) out[name] = raw;
    else if (method === 8) out[name] = await inflateRaw(raw);
    else throw new Error('unsupported zip');
    p += 46 + nlen + elen + clen;
  }
  return out;
}
function xmlDec(s) {
  return s.replace(/&#x([0-9a-fA-F]+);/g, function (m, h) { return String.fromCodePoint(parseInt(h, 16)); })
    .replace(/&#(\d+);/g, function (m, d) { return String.fromCodePoint(+d); })
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}
function xmlAttr(tag, name) { var m = tag.match(new RegExp('\\s' + name + '="([^"]*)"')); return m ? xmlDec(m[1]) : ''; }
function xmlText(inner) {
  inner = inner.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '');
  var out = '', re = /<t\b[^>]*>([\s\S]*?)<\/t>/g, m;
  while ((m = re.exec(inner))) out += xmlDec(m[1]);
  return out;
}
async function readXlsx(buf) {
  var files = await unzip(buf), dec = new TextDecoder();
  var get = function (n) { return files[n] ? dec.decode(files[n]) : ''; };
  var wbXml = get('xl/workbook.xml'), relXml = get('xl/_rels/workbook.xml.rels');
  var sheets = (wbXml.match(/<sheet\b[^>]*>/g) || []).map(function (t) { return { name: xmlAttr(t, 'name'), rid: xmlAttr(t, 'r:id') }; });
  if (!sheets.length) throw new Error('no sheets');
  var pick = sheets.filter(function (x) { return x.name === 'Deals'; })[0] || sheets[0];
  var target = '';
  (relXml.match(/<Relationship\b[^>]*>/g) || []).forEach(function (t) { if (xmlAttr(t, 'Id') === pick.rid) target = xmlAttr(t, 'Target'); });
  if (!target) throw new Error('no sheet target');
  var path = target.charAt(0) === '/' ? target.slice(1) : 'xl/' + target;
  var sheetXml = get(path);
  if (!sheetXml) throw new Error('sheet missing');
  var sst = [];
  var ssXml = get('xl/sharedStrings.xml');
  if (ssXml) (ssXml.match(/<si\b[^>]*>[\s\S]*?<\/si>|<si\b[^>]*\/>/g) || []).forEach(function (si) { sst.push(xmlText(si)); });
  var rows = [], re = /<c\b([^>]*?)(\/>|>([\s\S]*?)<\/c>)/g, m;
  while ((m = re.exec(sheetXml))) {
    var attrs = ' ' + m[1], inner = m[3] || '', ref = xmlAttr(attrs, 'r'), t = xmlAttr(attrs, 't');
    var rm = ref.match(/^([A-Z]+)(\d+)$/); if (!rm) continue;
    var ci = 0; for (var q = 0; q < rm[1].length; q++) ci = ci * 26 + (rm[1].charCodeAt(q) - 64);
    ci--; var ri = +rm[2] - 1;
    var vm = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/), v = vm ? xmlDec(vm[1]) : '', val;
    if (t === 'inlineStr') val = xmlText(inner);
    else if (t === 's') val = sst[+v] !== undefined ? sst[+v] : '';
    else if (t === 'str' || t === 'e') val = v;
    else if (t === 'b') val = v === '1' ? 'TRUE' : 'FALSE';
    else val = v === '' ? '' : (isNaN(Number(v)) ? v : Number(v));
    if (!rows[ri]) rows[ri] = [];
    rows[ri][ci] = val;
  }
  for (var r = 0; r < rows.length; r++) {
    rows[r] = rows[r] || [];
    for (var c = 0; c < rows[r].length; c++) if (rows[r][c] === undefined) rows[r][c] = '';
  }
  return rows;
}
// ==XLSX-END==

// ---- wiring for the new controls ----
$('prevDay').addEventListener('click', () => setDay(shiftDayKey(selDay, -1)));
$('nextDay').addEventListener('click', () => setDay(shiftDayKey(selDay, 1)));
$('todayBtn').addEventListener('click', () => setDay(todayKey()));
$('dayPick').addEventListener('change', e => setDay(e.target.value));
$('statScope').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.s) { statScope = b.dataset.s; renderStats(); } });
$('periodMode').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.m) { periodMode = b.dataset.m; renderPeriod(); } });
$('pMonth').addEventListener('change', e => { periodM = +e.target.value; renderPeriod(); });
$('pYear').addEventListener('change', e => { periodY = +e.target.value; renderPeriod(); });
$('pExcelBtn').addEventListener('click', exportPeriodExcel);
$('pCopyBtn').addEventListener('click', () => copyText($('periodPreview').textContent));
$('pTxtBtn').addEventListener('click', () => { downloadBlob('day-end-' + (periodPrefix() || 'all-days') + '.txt', $('periodPreview').textContent, 'text/plain;charset=utf-8'); toast('Report downloaded'); });
$('exportDayBtn').addEventListener('click', () => exportDays(entryCount(state) ? [selDay] : [], 'day-end-' + selDay + '.xlsx'));
$('exportAllBtn').addEventListener('click', () => exportDays(daysWithEntries(), 'day-end-all-days-' + todayKey() + '.xlsx'));
$('importBtn').addEventListener('click', () => $('importFile').click());
$('importFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) importAny(f); });

// ---- Paste report: paste the Final Report text (the Copy button output) and import it ----
function pasteReportClean(t) {
  return String(t).replace(/\r/g, '').replace(/ /g, ' ').split('\n').map(function (l) { return l.trim(); }).join('\n');
}
function closePasteImport() { var o = $('pasteOv'); if (o) o.remove(); }
function openPasteImport() {
  if ($('pasteOv')) return;
  var ov = document.createElement('div'); ov.id = 'pasteOv';
  ov.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:190;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6)';
  var box = document.createElement('div');
  box.style.cssText = 'width:100%;max-width:680px;max-height:92vh;display:flex;flex-direction:column;gap:10px;box-sizing:border-box;background:var(--card-solid);color:var(--text);border:1px solid var(--border-strong);border-radius:16px;padding:18px;box-shadow:0 24px 70px rgba(0,0,0,.5)';
  var h = document.createElement('div'); h.textContent = 'Paste report to import';
  h.style.cssText = 'font-size:1rem;font-weight:700';
  var sub = document.createElement('div'); sub.textContent = 'Paste the text copied from the Final, Monthly, Yearly or All days report (the Copy button). Entries already here are skipped.';
  sub.style.cssText = 'font-size:.78rem;color:var(--text2)';
  var ta = document.createElement('textarea'); ta.setAttribute('data-st-off', '1'); ta.setAttribute('spellcheck', 'false'); ta.setAttribute('aria-label', 'Report text');
  ta.placeholder = 'Day End Report — …';
  ta.style.cssText = 'width:100%;min-height:260px;flex:1;resize:vertical;box-sizing:border-box;background:var(--bg);color:var(--text);border:1px solid var(--border-strong);border-radius:10px;padding:12px;font:12.5px/1.6 ui-monospace,Menlo,Consolas,monospace';
  var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end';
  var cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancel';
  var go = document.createElement('button'); go.type = 'button'; go.className = 'btn btn-copy'; go.textContent = 'Import';
  row.appendChild(cancel); row.appendChild(go);
  box.appendChild(h); box.appendChild(sub); box.appendChild(ta); box.appendChild(row); ov.appendChild(box);
  cancel.addEventListener('click', closePasteImport);
  ov.addEventListener('mousedown', function (e) { if (e.target === ov) closePasteImport(); });
  ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closePasteImport(); } });
  go.addEventListener('click', function () {
    var t = pasteReportClean(ta.value);
    if (!t.trim()) { toast('Paste a report first'); return; }
    var ok = t.split('\n').some(function (l) { return /^Day End Report\s+—\s+/.test(l) || /^▸\s+/.test(l); }) || tplLooks(t);
    if (!ok) { toast('That doesn’t look like a report from this page'); return; }
    closePasteImport();
    importReportText(t);
  });
  document.body.appendChild(ov);
  ta.focus();
}
(function () { var pb = $('pasteBtn'); if (pb) pb.addEventListener('click', openPasteImport); })();

// ---- Monthly / Yearly / All days: Download HTML, Import file, Paste report ----
function downloadPeriodHtml() {
  var text = $('periodPreview').textContent, ttl = periodTitle();
  var dark = document.documentElement.dataset.theme !== 'light';
  var bg = dark ? '#000000' : '#eef1f8', fg = dark ? '#f6eceb' : '#1a2135', card = dark ? '#0a0304' : '#ffffff';
  var muted = dark ? '#b9a2a4' : '#4a5470', accent = dark ? '#ef3340' : '#3b6fe0';
  var html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Day End Report — ' +
    escapeHtml(ttl) + '</title><style>body{margin:0;font-family:system-ui,sans-serif;background:' + bg +
    ';color:' + fg + ';padding:32px 18px} .sheet{max-width:760px;margin:0 auto;background:' + card +
    ';border-radius:16px;padding:28px} h1{color:' + accent + ';margin:0 0 6px} .sub{color:' + muted +
    ';font-size:.82rem;margin-bottom:22px} pre{font-family:ui-monospace,Menlo,monospace;white-space:pre-wrap;font-size:.82rem;line-height:1.7}</style></head><body><div class="sheet"><h1>Day End Report</h1><div class="sub">' +
    escapeHtml(ttl) + '</div><pre>' + escapeHtml(text) + '</pre></div></body></html>';
  downloadBlob('day-end-' + (periodPrefix() || 'all-days') + '.html', html, 'text/html;charset=utf-8');
  toast('Report HTML downloaded');
}
(function () {
  var a = $('pHtmlBtn'), b = $('pImportBtn'), c = $('pPasteBtn');
  if (a) a.addEventListener('click', downloadPeriodHtml);
  if (b) b.addEventListener('click', function () { $('importFile').click(); });
  if (c) c.addEventListener('click', openPasteImport);
})();



document.getElementById('shiftStart').value = state.shiftStart;
document.getElementById('shiftEnd').value = state.shiftEnd;
updateShiftStatus();
updateDateLabel();
renderBlocks();
renderReport();

document.getElementById('shiftStart').addEventListener('change', (e) => {
  state.shiftStart = e.target.value || '09:00';
  saveState(); updateShiftStatus(); updateCountdown(); renderBlocks(); renderReport();
});
document.getElementById('shiftEnd').addEventListener('change', (e) => {
  state.shiftEnd = e.target.value || '17:00';
  saveState(); updateShiftStatus(); updateCountdown(); renderBlocks(); renderReport();
});

// R230: copying today's report while still clocked in clocks you out at that moment, and the time goes into the report
function r230AutoOut() {
  try {
    const h = window.parent && window.parent.hubHR; if (!h || !h.status) return '';
    const st = h.status(); if (st.state === 'out' || st.key !== selDay || selDay !== todayKey()) return '';
    h.act('out', { n: 'Clocked out when the report was copied' });
    const after = h.status(); if (after.state !== 'out') return '';
    renderReport();
    const c = h.calc(selDay); return c.last ? new Date(c.last).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }) : 'now';
  } catch (e) { return ''; }
}
document.getElementById('copyBtn').addEventListener('click', async () => {
  const outAt = r230AutoOut();
  try {
    await navigator.clipboard.writeText(document.getElementById('reportPreview').textContent);
    toast(outAt ? 'Copied · clocked out at ' + outAt : 'Copied to clipboard');
  } catch(e) { toast('Copy failed'); }
});

document.getElementById('downloadBtn').addEventListener('click', () => {
  const text = document.getElementById('reportPreview').textContent;
  const dateStr = parseKey(selDay).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  const bg = theme === 'dark' ? '#000000' : '#eef1f8';
  const fg = theme === 'dark' ? '#f6eceb' : '#1a2135';
  const card = theme === 'dark' ? '#0a0304' : '#ffffff';
  const muted = theme === 'dark' ? '#b9a2a4' : '#4a5470';
  const accent = theme === 'dark' ? '#ef3340' : '#3b6fe0';
  const html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Day End Report — ' +
    escapeHtml(dateStr) + '</title><style>body{margin:0;font-family:system-ui,sans-serif;background:' + bg +
    ';color:' + fg + ';padding:32px 18px} .sheet{max-width:760px;margin:0 auto;background:' + card +
    ';border-radius:16px;padding:28px} h1{color:' + accent + ';margin:0 0 6px} .sub{color:' + muted +
    ';font-size:.82rem;margin-bottom:22px} pre{font-family:ui-monospace,Menlo,monospace;white-space:pre-wrap;font-size:.82rem;line-height:1.7}</style></head><body><div class="sheet"><h1>Day End Report</h1><div class="sub">' +
    escapeHtml(dateStr) + ' · ' + escapeHtml(fmt12(state.shiftStart)) + ' – ' + escapeHtml(fmt12(state.shiftEnd)) +
    '</div><pre>' + escapeHtml(text) + '</pre></div></body></html>';
  downloadBlob('day-end-report-' + selDay + '.html', html, 'text/html;charset=utf-8');
  toast('Report HTML downloaded');
});

window.__hubReload = function () {
  days = loadDays(); clearEditing(); state = getDay(selDay);
  $('shiftStart').value = state.shiftStart; $('shiftEnd').value = state.shiftEnd;
  lastAddedEntry = null; updateShiftStatus(); updateCountdown(); renderBlocks(); renderReport(); renderExtras();
};
document.getElementById('saveAppBtn').addEventListener('click', () => {
  if (window.parent !== window && window.parent.hubSaveApp) { window.parent.hubSaveApp(); return; }
  const html = '<!DOCTYPE html>' + document.documentElement.outerHTML;
  downloadBlob('day-end-report.html', html, 'text/html;charset=utf-8');
  toast('App HTML saved');
});

document.getElementById('resetBtn').addEventListener('click', () => {
  if (!confirm('Reset all entries for this day? This cannot be undone.')) return;
  clearEditing();
  state = days[selDay] = { date: selDay, shiftStart: '09:00', shiftEnd: '17:00', hours: {} };
  lastAddedEntry = null;
  saveState();
  document.getElementById('shiftStart').value = state.shiftStart;
  document.getElementById('shiftEnd').value = state.shiftEnd;
  updateShiftStatus(); updateCountdown(); renderBlocks(); renderReport();
  toast('Reset done');
});

let lastNowHour = new Date().getHours();
setInterval(() => {
  const h = new Date().getHours();
  if (h !== lastNowHour) { lastNowHour = h; renderBlocks(); }
}, 60000);

// Hub hook (added): lets the Deals board log a stage change as a normal Day End task, and undo it.
window.__hubAddTask = function (entry, dayKey, minHk) {
  var k = dayKey || todayKey(), d = getDay(k), hk = String(new Date().getHours()).padStart(2, '0') + ':00';
  if (minHk && minHk > hk) hk = minHk;   // never land before the deal's newest entry of today
  ensureHourSlot(hk, d).tasks.push(entry); saveState();
  if (k === selDay) { try { renderBlocks(); renderReport(); } catch (e) {} }
  return { day: k, hk: hk, entry: entry };
};
window.__hubRemoveTask = function (ref) {
  var d = days[ref.day], h = d && d.hours[ref.hk], i = h ? h.tasks.indexOf(ref.entry) : -1;
  if (i >= 0) { atDel(h, 'tasks', i); h.tasks.splice(i, 1); saveState(); if (ref.day === selDay) { try { renderBlocks(); renderReport(); } catch (e) {} } return true; }
  return false;
};
