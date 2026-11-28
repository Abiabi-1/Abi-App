// ===== Round 64: one whole app – Day End Report and Won Deals run inside the main page (no more embedded pages) =====
// Each section keeps its own look (its styles live in an isolated layer of the page) and its own code, which now runs in
// the main page. Each section gets a "window" and a "document" of its own that behave like the old embedded page's
// (same globals, same coordinates, same fixed positioning, same events), so all existing code – the sections' own and the
// main page's (f.contentWindow / f.contentDocument / 'load') – keeps working unchanged.
(function () {
  'use strict';
  if (window.__vf) return;
  var REALWIN = window, REALDOC = document;
  // names the browser itself defines (captured before any app script runs): everything else on window belongs to the main page
  var PRISTINE = {}; Object.getOwnPropertyNames(window).forEach(function (k) { PRISTINE[k] = 1; });
  var UI_EVENTS = /^(click|dblclick|auxclick|contextmenu|mouse\w+|pointer\w+|touch\w+|key\w+|input|beforeinput|change|focus|blur|focusin|focusout|paste|copy|cut|submit|reset|wheel|drag\w*|drop|select|compositionstart|compositionupdate|compositionend|invalid|animation\w+|transition\w+|toggle)$/;
  var DOC_REAL = /^(selectionchange|visibilitychange|fullscreenchange)$/;
  var STOP = ['click', 'dblclick', 'auxclick', 'contextmenu', 'mousedown', 'mouseup', 'mousemove', 'mouseover', 'mouseout', 'pointerdown', 'pointerup', 'pointermove', 'pointerover', 'pointerout', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'keydown', 'keyup', 'keypress', 'input', 'change', 'focusin', 'focusout', 'paste', 'copy', 'cut', 'beforeinput', 'wheel', 'submit', 'select', 'dragstart', 'dragover', 'drop', 'dragend'];

  // ---- CSS of the section: html / :root -> the section's root (.vf-html), body -> .vf-body ----
  function trSel(s) {
    s = s.replace(/(^|[\s>+~,(])(?:html|:root)(?![\w-])/g, '$1.vf-html');
    s = s.replace(/(^|[^\w.#-])body(?![\w-])/g, '$1.vf-body');
    s = s.replace(/(^|,)(\s*)(\[data-(?:theme|pal|calm)[^\]]*\])/g, function (m, a, sp, b) { return a + sp + '.vf-html' + b; });
    return s;
  }
  function scopeCss(css) {
    var out = '', pos = 0, re = /\/\*[\s\S]*?\*\/|[{}]|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, m;
    while ((m = re.exec(css))) {
      var tok = m[0];
      if (tok.charAt(0) === '/' || tok.charAt(0) === '"' || tok.charAt(0) === "'") continue;
      var chunk = css.slice(pos, m.index);
      if (tok === '{') {
        var clean = chunk.replace(/\/\*[\s\S]*?\*\//g, '');
        var k = Math.max(clean.lastIndexOf(';'), clean.lastIndexOf('}'));
        var head = k >= 0 ? clean.slice(0, k + 1) : '', sel = k >= 0 ? clean.slice(k + 1) : clean;
        out += head + (/^\s*@/.test(sel) ? sel : trSel(sel)) + '{';
      } else out += chunk.replace(/\/\*[\s\S]*?\*\//g, '') + '}';
      pos = m.index + tok.length;
    }
    return out + css.slice(pos);
  }
  function trQuery(q) { return String(q).replace(/(^|[\s>+~,(])(?:html|:root)(?![\w-])/g, '$1.vf-html').replace(/(^|[^\w.#-])body(?![\w-])/g, '$1.vf-body'); }

  // ---- the section's coordinates: the old embedded page measured everything from its own top-left corner ----
  var rect0 = Element.prototype.getBoundingClientRect, rects0 = Element.prototype.getClientRects;
  var rRect0 = Range.prototype.getBoundingClientRect, rRects0 = Range.prototype.getClientRects;
  function vfOf(n) { try { var r = n && n.getRootNode && n.getRootNode(); return r && r.__vf || null; } catch (e) { return null; } }
  function origin(vf) { var r = rect0.call(vf.host); return { x: r.left, y: r.top }; }
  function shift(r, o) { return new DOMRect(r.x - o.x, r.y - o.y, r.width, r.height); }
  function shiftList(l, o) { var a = []; for (var i = 0; i < l.length; i++) a.push(shift(l[i], o)); a.item = function (i) { return a[i]; }; return a; }
  Element.prototype.getBoundingClientRect = function () { var vf = vfOf(this), r = rect0.call(this); return vf ? shift(r, origin(vf)) : r; };
  Element.prototype.getClientRects = function () { var vf = vfOf(this), l = rects0.call(this); return vf ? shiftList(l, origin(vf)) : l; };
  Range.prototype.getBoundingClientRect = function () { var vf = vfOf(this.startContainer), r = rRect0.call(this); return vf ? shift(r, origin(vf)) : r; };
  Range.prototype.getClientRects = function () { var vf = vfOf(this.startContainer), l = rRects0.call(this); return vf ? shiftList(l, origin(vf)) : l; };
  function patchXY(proto, props, nodeOf) {
    props.forEach(function (p) {
      var d = Object.getOwnPropertyDescriptor(proto, p); if (!d || !d.get) return;
      Object.defineProperty(proto, p, { configurable: true, enumerable: d.enumerable, get: function () { var v = d.get.call(this), vf = vfOf(nodeOf(this)); if (!vf) return v; var o = origin(vf); return v - (/[Yy]$/.test(p) ? o.y : o.x); } });
    });
  }
  patchXY(MouseEvent.prototype, ['clientX', 'clientY', 'x', 'y'], function (e) { return e.target; });
  if (window.Touch) patchXY(Touch.prototype, ['clientX', 'clientY'], function (t) { return t.target; });
  // an element's document is its section's document (the old pages each had their own)
  var od = Object.getOwnPropertyDescriptor(Node.prototype, 'ownerDocument');
  Object.defineProperty(Node.prototype, 'ownerDocument', { configurable: true, enumerable: od.enumerable, get: function () { var d = od.get.call(this); if (d !== REALDOC || !this.isConnected) return d; var vf = vfOf(this); return vf ? vf.D : d; } });

  function VFrame(host) {
    var vf = this; this.host = host; this.name = host.id; this.loaded = false; this.gen = 0;
    this.sr = host.attachShadow({ mode: 'open' }); this.sr.__vf = this;
    host.classList.add('vframe');
    Object.defineProperty(host, 'contentWindow', { configurable: true, get: function () { return vf.W; } });
    Object.defineProperty(host, 'contentDocument', { configurable: true, get: function () { return vf.D; } });
    // the section's own clicks / keys stay in the section, as with the old embedded pages
    STOP.forEach(function (t) { host.addEventListener(t, function (e) { if (e.composedPath && e.composedPath()[0] !== host) e.stopPropagation(); }); });
    this.make();
  }
  VFrame.prototype.make = function () {
    var t0m = performance.now();
    var vf = this, host = this.host, sr = this.sr, gen = ++this.gen;
    this.listeners = []; this.timers = []; this.loaded = false; this.ready = 'loading'; this.queued = [];
    var T = {}, DT = {}, local = new EventTarget(), declared = {};
    this.T = T;
    // ---- the section's "document" ----
    var D = new Proxy(DT, {
      get: function (t, k) {
        if (k in t) return t[k];
        switch (k) {
          case 'getElementById': return function (id) { return sr.getElementById(id); };
          case 'querySelector': return function (q) { return sr.querySelector(trQuery(q)); };
          case 'querySelectorAll': return function (q) { return sr.querySelectorAll(trQuery(q)); };
          case 'getElementsByClassName': return function (c) { return vf.html.getElementsByClassName(c); };
          case 'getElementsByTagName': return function (n) { n = String(n).toLowerCase(); if (n === 'body') return [vf.body]; if (n === 'html') return [vf.html]; if (n === 'head') return [vf.head]; return sr.querySelectorAll(n); };
          case 'getElementsByName': return function (n) { return sr.querySelectorAll('[name="' + n + '"]'); };
          case 'body': return vf.body;
          case 'documentElement': return vf.html;
          case 'scrollingElement': return vf.scroller;
          case 'head': return vf.head;
          case 'activeElement': return sr.activeElement || vf.body;
          case 'hasFocus': return function () { return !!sr.activeElement && REALDOC.hasFocus(); };
          case 'defaultView': return vf.W;
          case 'readyState': return vf.ready;
          case 'title': return DT.__title || '';
          case 'location': return vf.W.location;
          case 'elementFromPoint': return function (x, y) { var o = origin(vf); return sr.elementFromPoint ? sr.elementFromPoint(x + o.x, y + o.y) : REALDOC.elementFromPoint(x + o.x, y + o.y); };
          case 'elementsFromPoint': return function (x, y) { var o = origin(vf); return sr.elementsFromPoint ? sr.elementsFromPoint(x + o.x, y + o.y) : []; };
          case 'getSelection': return function () { return sr.getSelection ? sr.getSelection() : REALDOC.getSelection(); };
          case 'contains': return function (n) { return !!n && (n === vf.html || vf.html.contains(n) || sr.contains(n)); };
          case 'addEventListener': return function (type, fn, opt) { vf.listen(D, type, fn, opt); };
          case 'removeEventListener': return function (type, fn, opt) { vf.unlisten(D, type, fn, opt); };
          case 'dispatchEvent': return function (e) { return sr.dispatchEvent(e); };
          case 'styleSheets': return sr.styleSheets;
          case 'nodeType': return 9;
          case 'nodeName': return '#document';
        }
        if (typeof k === 'string' && Object.prototype.hasOwnProperty.call(REALDOC, k)) return undefined;   // marks the main page put on its own document
        var v = REALDOC[k]; return typeof v === 'function' ? v.bind(REALDOC) : v;
      },
      set: function (t, k, v) { if (k === 'title') DT.__title = v; else t[k] = v; return true; }
    });
    // ---- the section's "window" ----
    var loc = { reload: function () { setTimeout(function () { vf.reload(); }, 0); }, href: 'about:srcdoc', hash: '', search: '', pathname: 'srcdoc', origin: REALWIN.location.origin, protocol: REALWIN.location.protocol, host: REALWIN.location.host, assign: function () {}, replace: function () {}, toString: function () { return 'about:srcdoc'; } };
    var vv = null;
    function visual() {   // the section's visual viewport (what is visible of the section above the keyboard)
      var R = REALWIN.visualViewport; if (!R) return undefined;
      if (!vv) vv = { addEventListener: R.addEventListener.bind(R), removeEventListener: R.removeEventListener.bind(R) };
      var o = origin(vf), top = Math.max(0, R.offsetTop - o.y), bot = Math.min(vf.host.clientHeight, R.offsetTop + R.height - o.y);
      vv.offsetTop = top; vv.offsetLeft = Math.max(0, R.offsetLeft - o.x); vv.width = Math.min(vf.host.clientWidth, R.width); vv.height = Math.max(0, bot - top); vv.scale = R.scale; vv.pageTop = R.pageTop; vv.pageLeft = R.pageLeft;
      return vv;
    }
    var SHIM = {
      window: 1, self: 1, frames: 1, globalThis: 1, document: 1, parent: 1, top: 1, frameElement: 1, location: 1, scrollTo: 1, scroll: 1, scrollBy: 1, scrollX: 1, scrollY: 1, pageXOffset: 1, pageYOffset: 1,
      innerWidth: 1, innerHeight: 1, outerHeight: 1, addEventListener: 1, removeEventListener: 1, dispatchEvent: 1, setTimeout: 1, setInterval: 1, clearTimeout: 1, clearInterval: 1, requestAnimationFrame: 1, cancelAnimationFrame: 1,
      getSelection: 1, length: 1, name: 1, closed: 1, opener: 1, visualViewport: 1, localStorage: 1
    };
    var W = new Proxy(T, {
      has: function (t, k) {
        if (typeof k !== 'string') return false;
        if (k in t || declared[k] || SHIM[k]) return true;
        if (k === '__W' || k === '__D' || k === '__X' || k === '__s') return false;
        if (PRISTINE[k] || k === 'undefined' || k === 'NaN' || k === 'Infinity' || k === 'arguments') return false;
        if (k in REALWIN) return true;   // a main-page global: the old section did not see it, so it stays the section's own
        return !!(vf.sr && /^[A-Za-z_$][\w$-]*$/.test(k) && sr.getElementById(k));   // an element's id is a global name in a page
      },
      get: function (t, k) {
        if (typeof k !== 'string') return t[k];
        if (k in t) return t[k];
        switch (k) {
          case 'window': case 'self': case 'frames': case 'globalThis': return W;
          case 'document': return D;
          case 'parent': case 'top': return REALWIN;
          case 'frameElement': return host;
          case 'location': return loc;
          case 'scrollTo': case 'scroll': return function (x, y) { if (x && typeof x === 'object') vf.scroller.scrollTo(x); else vf.scroller.scrollTo(x || 0, y || 0); };
          case 'scrollBy': return function (x, y) { if (x && typeof x === 'object') vf.scroller.scrollBy(x); else vf.scroller.scrollBy(x || 0, y || 0); };
          case 'scrollX': case 'pageXOffset': return vf.scroller.scrollLeft;
          case 'scrollY': case 'pageYOffset': return vf.scroller.scrollTop;
          case 'innerWidth': return host.clientWidth || REALWIN.innerWidth;
          case 'innerHeight': case 'outerHeight': return host.clientHeight || REALWIN.innerHeight;
          case 'visualViewport': return visual();
          case 'localStorage': return vf.ls || (vf.ls = storageFor(vf.name));
          case 'addEventListener': return function (type, fn, opt) { vf.listen(W, type, fn, opt); };
          case 'removeEventListener': return function (type, fn, opt) { vf.unlisten(W, type, fn, opt); };
          case 'dispatchEvent': return function (e) { return local.dispatchEvent(e); };
          case 'setTimeout': return function (f, ms) { var a = [].slice.call(arguments, 2); var id = REALWIN.setTimeout(function () { if (vf.gen === gen) (typeof f === 'function' ? f : Function(String(f))).apply(W, a); }, ms); vf.timers.push(['t', id]); return id; };
          case 'setInterval': return function (f, ms) { var a = [].slice.call(arguments, 2); var id = REALWIN.setInterval(function () { if (vf.gen === gen) (typeof f === 'function' ? f : Function(String(f))).apply(W, a); }, ms); vf.timers.push(['i', id]); return id; };
          case 'clearTimeout': return function (id) { REALWIN.clearTimeout(id); };
          case 'clearInterval': return function (id) { REALWIN.clearInterval(id); };
          case 'requestAnimationFrame': return function (f) { return REALWIN.requestAnimationFrame(function (ts) { if (vf.gen === gen) f(ts); }); };
          case 'cancelAnimationFrame': return function (id) { REALWIN.cancelAnimationFrame(id); };
          case 'getSelection': return function () { return sr.getSelection ? sr.getSelection() : REALWIN.getSelection(); };
          case 'eval': return function (s) { return vf.X.ev ? vf.X.ev(s) : undefined; };
          case 'length': return 0;
          case 'closed': return false;
          case 'opener': return null;
          case 'name': return '';
        }
        if (declared[k]) return undefined;
        if (!PRISTINE[k]) { var byId = sr.getElementById(k); if (byId) return byId; }   // window.<id> = that element, as in a page
        if (PRISTINE[k] || !(k in REALWIN)) {
          var v = REALWIN[k];
          if (typeof v === 'function' && !/^[A-Z]/.test(k) && !v.prototype) return v.bind(REALWIN);   // window methods need the real window
          if (typeof v === 'function' && /^(alert|confirm|prompt|open|print|fetch|atob|btoa|matchMedia|getComputedStyle|postMessage|focus|blur|close|queueMicrotask|structuredClone|requestIdleCallback|cancelIdleCallback|createImageBitmap)$/.test(k)) return v.bind(REALWIN);
          return v;
        }
        return undefined;   // the main page's own globals were never visible to the old embedded page
      },
      set: function (t, k, v) {
        if (typeof k === 'string' && /^on[a-z]+$/.test(k) && !(k in t) && (k in REALWIN)) {
          var prev = vf['__' + k]; if (prev) vf.unlisten(W, k.slice(2), prev);
          vf['__' + k] = typeof v === 'function' ? v : null; if (typeof v === 'function') vf.listen(W, k.slice(2), v);
          return true;
        }
        t[k] = v; return true;
      },
      deleteProperty: function (t, k) { delete t[k]; return true; },
      defineProperty: function (t, k, d) { Object.defineProperty(t, k, d); return true; },
      getOwnPropertyDescriptor: function (t, k) { return Object.getOwnPropertyDescriptor(t, k); },
      ownKeys: function (t) { return Reflect.ownKeys(t); }
    });
    this.W = W; this.D = D; this.local = local; this.declared = declared; this.X = {};
    // ---- the section's content: host (fixed-position frame) > scroller > root (old <html>) > body ----
    var data = vf.data || (vf.data = JSON.parse(REALDOC.getElementById('vfData-' + vf.name).textContent));
    while (sr.firstChild) sr.removeChild(sr.firstChild);
    var base = REALDOC.createElement('style'); base.setAttribute('data-vf-base', '');
    // custom properties of the main page must not leak into the section (the old page did not inherit them)
    var cs = REALWIN.getComputedStyle(REALDOC.documentElement), reset = [];
    for (var i = 0; i < cs.length; i++) if (cs[i].indexOf('--') === 0) reset.push(cs[i] + ':initial');
    base.textContent = ':host{all:initial;display:block;contain:strict;transform:translateZ(0)}' +
      '.vf-scroll{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}' +
      '.vf-html{display:block;min-height:100%;' + reset.join(';') + '}.vf-head{display:none!important}';
    sr.appendChild(base);
    var css = REALDOC.createElement('style'); css.textContent = data.cssScoped ? data.css : scopeCss(data.css); css.__vfDone = css.textContent; sr.appendChild(css);
    var head = REALDOC.createElement('div'); head.className = 'vf-head'; sr.appendChild(head);
    var scroller = REALDOC.createElement('div'); scroller.className = 'vf-scroll'; sr.appendChild(scroller);
    var html = REALDOC.createElement('div'); html.className = 'vf-html';
    Object.keys(data.htmlAttrs || {}).forEach(function (a) { if (a === 'class') html.className = 'vf-html ' + data.htmlAttrs[a]; else if (a !== 'id') html.setAttribute(a, data.htmlAttrs[a]); });
    var body = REALDOC.createElement('div'); body.className = 'vf-body';
    Object.keys(data.bodyAttrs || {}).forEach(function (a) { if (a === 'class') body.className = 'vf-body ' + data.bodyAttrs[a]; else body.setAttribute(a, data.bodyAttrs[a]); });
    body.innerHTML = data.html;
    html.appendChild(body); scroller.appendChild(html);
    this.head = head; this.body = body; this.html = html; this.scroller = scroller;
    // styles added or changed later (by the section or the main page) get the same treatment
    if (this.mo) this.mo.disconnect();
    this.mo = new MutationObserver(function (list) { list.forEach(function (m) { var nodes = m.type === 'characterData' ? [m.target.parentNode] : [m.target].concat([].slice.call(m.addedNodes)); nodes.forEach(function (n) { if (n && n.nodeName === 'STYLE') vf.fixStyle(n); else if (n && n.querySelectorAll && m.type === 'childList') [].forEach.call(n.querySelectorAll('style'), function (s) { vf.fixStyle(s); }); }); }); });
    this.mo.observe(sr, { childList: true, subtree: true, characterData: true });
    // the old embedded page's window got 'focus' when focus moved into it and 'blur' when it left (or the app lost focus)
    if (!this.focusHooked) {
      this.focusHooked = true;
      var fire = function (t) { try { vf.local.dispatchEvent(new FocusEvent(t)); } catch (e) { vf.local.dispatchEvent(new Event(t)); } };
      sr.addEventListener('focusin', function (e) { if (!vf.hasFocus) { vf.hasFocus = true; fire('focus'); } });
      sr.addEventListener('pointerdown', function () { if (!vf.hasFocus) { vf.hasFocus = true; fire('focus'); } }, true);
      sr.addEventListener('focusout', function (e) { var r = e.relatedTarget; if (!r || !(sr.contains(r))) { vf.hasFocus = false; fire('blur'); } });
      REALWIN.addEventListener('blur', function () { if (vf.hasFocus) { vf.hasFocus = false; fire('blur'); } });
      REALDOC.addEventListener('pointerdown', function (e) { if (vf.hasFocus && e.composedPath && e.composedPath().indexOf(host) < 0) { vf.hasFocus = false; fire('blur'); } }, true);
    }
    [].forEach.call(body.querySelectorAll('style'), function (s) { vf.fixStyle(s); });
    (window.__vfT = window.__vfT || {})[vf.name + ':make'] = Math.round(performance.now() - t0m);
  };
  VFrame.prototype.fixStyle = function (s) { if (!s || s.hasAttribute('data-vf-base')) return; var t = s.textContent; if (s.__vfDone === t) return; var o = scopeCss(t); s.__vfDone = o; if (o !== t) s.textContent = o; };
  VFrame.prototype.listen = function (who, type, fn, opt) {
    if (!fn) return; var vf = this, target;
    if (type === 'DOMContentLoaded' || type === 'readystatechange' || (who === vf.W && type === 'load')) { if (!vf.loaded) vf.queued.push([type, fn]); return; }
    if (who === vf.W && type === 'storage') target = vf.local;
    else if (who === vf.W && (type === 'focus' || type === 'blur')) target = vf.local;   // the section's window gains / loses focus (see make())
    else if (who === vf.W && type === 'scroll') target = vf.scroller;
    else if (who === vf.D && type === 'scroll') target = vf.scroller;
    else if (UI_EVENTS.test(type)) target = vf.sr;
    else if (who === vf.D) target = DOC_REAL.test(type) ? REALDOC : vf.sr;
    else target = REALWIN;
    target.addEventListener(type, fn, opt);
    if (who === vf.W && target === REALWIN) vf.local.addEventListener(type, fn, opt);
    vf.listeners.push([target, type, fn, opt]);
  };
  VFrame.prototype.unlisten = function (who, type, fn, opt) {
    var vf = this; vf.listeners = vf.listeners.filter(function (l) { if (l[1] === type && l[2] === fn) { l[0].removeEventListener(type, fn, opt); if (l[0] === REALWIN) vf.local.removeEventListener(type, fn, opt); return false; } return true; });
  };
  VFrame.prototype.run = function () {
    var t0 = performance.now();
    var vf = this, code = REALWIN.__vfCode && REALWIN.__vfCode[vf.name];
    (vf.data.names || []).forEach(function (n) { vf.declared[n] = 1; });
    vf.ready = 'loading';
    if (code) { try { code.call(vf.W, vf.W, vf.D, vf.X); } catch (e) { console.error('[' + vf.name + ']', e); } }
    vf.ready = 'interactive';
    var q = vf.queued.slice(); vf.queued = [];
    q.filter(function (x) { return x[0] !== 'load'; }).forEach(function (x) { try { x[1].call(vf.D, new Event(x[0])); } catch (e) { console.error(e); } });
    vf.ready = 'complete'; vf.loaded = true;
    q.filter(function (x) { return x[0] === 'load'; }).forEach(function (x) { try { x[1].call(vf.W, new Event('load')); } catch (e) { console.error(e); } });
    vf.host.dispatchEvent(new Event('load'));
    (window.__vfT = window.__vfT || {})[vf.name + ':run'] = Math.round(performance.now() - t0);
  };
  /** the old "reload the embedded page": rebuild the section in place (no page reload). */
  VFrame.prototype.reload = function () {
    var vf = this, y = vf.scroller ? vf.scroller.scrollTop : 0;
    vf.listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); if (l[0] === REALWIN) vf.local.removeEventListener(l[1], l[2], l[3]); });
    vf.timers.forEach(function (t) { (t[0] === 'i' ? clearInterval : clearTimeout)(t[1]); });
    vf.make(); vf.run();
    vf.scroller.scrollTop = y;
  };

  // ---- storage events: the browser told the OTHER pages about every localStorage change; the old sections and the main
  // page relied on that (settings, snippets, phrases, tasks…). Within one page the browser does not, so it is done here:
  // a change by the main page reaches the sections, a change by a section reaches the main page and the other section.
  var LS0 = REALWIN.localStorage, SP = Storage.prototype, set0 = SP.setItem, rem0 = SP.removeItem, clr0 = SP.clear;
  function storageFor(name) {
    return new Proxy(LS0, {
      get: function (t, k) {
        if (k === 'setItem' || k === 'removeItem' || k === 'clear') return function () { var prev = REALWIN.__vfWriter; REALWIN.__vfWriter = name; try { return SP[k].apply(LS0, arguments); } finally { REALWIN.__vfWriter = prev; } };
        var v = t[k]; return typeof v === 'function' ? v.bind(t) : v;
      },
      set: function (t, k, v) { var prev = REALWIN.__vfWriter; REALWIN.__vfWriter = name; try { LS0.setItem(k, v); } finally { REALWIN.__vfWriter = prev; } return true; },
      deleteProperty: function (t, k) { var prev = REALWIN.__vfWriter; REALWIN.__vfWriter = name; try { LS0.removeItem(k); } finally { REALWIN.__vfWriter = prev; } return true; }
    });
  }
  function tell(key, oldV, newV) {
    if (oldV === newV) return;
    var writer = REALWIN.__vfWriter || 'main';
    setTimeout(function () {   // the browser delivers these as a separate task too
      var mk = function () { var e; try { e = new StorageEvent('storage', { key: key, oldValue: oldV, newValue: newV, url: REALWIN.location.href, storageArea: LS0 }); } catch (x) { e = new Event('storage'); e.key = key; e.newValue = newV; e.oldValue = oldV; } e.__vf = 1; return e; };
      Object.keys(frames).forEach(function (id) { var f = frames[id]; if (id !== writer && f.loaded) try { f.local.dispatchEvent(mk()); } catch (x) {} });
      if (writer !== 'main') try { REALWIN.dispatchEvent(mk()); } catch (x) {}
    }, 0);
  }
  SP.setItem = function (k, v) { if (this !== LS0) return set0.apply(this, arguments); var o = LS0.getItem(k); var r = set0.apply(this, arguments); tell(String(k), o, LS0.getItem(k)); return r; };
  SP.removeItem = function (k) { if (this !== LS0) return rem0.apply(this, arguments); var o = LS0.getItem(k); var r = rem0.apply(this, arguments); if (o !== null) tell(String(k), o, null); return r; };
  SP.clear = function () { if (this !== LS0) return clr0.apply(this, arguments); var r = clr0.apply(this, arguments); tell(null, null, null); return r; };
  // real changes from other tabs reach the sections too
  REALWIN.addEventListener('storage', function (e) { if (e.__vf) return; Object.keys(frames).forEach(function (id) { var f = frames[id]; if (!f.loaded) return; try { var c = new StorageEvent('storage', { key: e.key, oldValue: e.oldValue, newValue: e.newValue, url: e.url, storageArea: e.storageArea }); c.__vf = 1; f.local.dispatchEvent(c); } catch (x) {} }); });

  var frames = {};
  window.__vf = {
    frames: frames, scopeCss: scopeCss,
    /** set up a section host now (its window / document exist from the start, like an embedded page's) */
    attach: function (id) { var h = REALDOC.getElementById(id); if (h && !frames[id]) frames[id] = new VFrame(h); return frames[id]; },
    /** run the sections' code once the main page has loaded (the embedded pages also loaded after the main page's scripts) */
    boot: function () { Object.keys(frames).forEach(function (id) { var f = frames[id]; if (!f.loaded && !f.booting) { f.booting = true; f.run(); } }); }
  };
})();
