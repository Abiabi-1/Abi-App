// Test harness: serves the built app (../next) and the old app (built from source, optional) through request routing –
// no server, no outside network. A fake Supabase (kv / auth / rpc / devices) lives in memory for sync tests.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const NEXT = path.join(__dirname, '..', '..', 'next');
const LEGACY = process.env.LEGACY_DIST || '';
function mime(f) { return /\.js$/.test(f) ? 'text/javascript' : /\.css$/.test(f) ? 'text/css' : /\.html$/.test(f) ? 'text/html' : /\.json|webmanifest$/.test(f) ? 'application/json' : /\.png$/.test(f) ? 'image/png' : /\.jpg$/.test(f) ? 'image/jpeg' : 'application/octet-stream'; }
function fakeSupabase() {
  const S = { rows: new Map(), ver: 0, users: { 'u1': { id: 'u1', email: 'someone@example.test' } }, devices: new Map(), clock: 0, calls: 0, failNext: 0 };
  const now = () => new Date(Date.UTC(2026, 10, 27, 0, 0, 0) + (++S.clock) * 1000).toISOString();
  function filt(url) { const u = new URL(url); const p = {}; u.searchParams.forEach((v, k) => { p[k] = v; }); return p; }
  function match(row, p) {
    for (const k of Object.keys(p)) {
      const v = p[k]; if (['select', 'order', 'limit', 'offset', 'on_conflict'].includes(k)) continue;
      const [op, ...rest] = v.split('.'); const val = rest.join('.'); const cur = row[k];
      if (op === 'eq' && String(cur) !== val) return false;
      if (op === 'gte' && !(cur >= val)) return false;
      if (op === 'like' && !String(cur).startsWith(val.replace(/\*$/, ''))) return false;
      if (op === 'not' && val.startsWith('like.') && String(cur).startsWith(val.slice(5).replace(/\*$/, ''))) return false;
      if (op === 'in') { const list = val.replace(/^\(|\)$/g, '').match(/"((?:[^"\\]|\\.)*)"|[^,]+/g).map(x => x.replace(/^"|"$/g, '').replace(/\\"/g, '"')); if (!list.includes(String(cur))) return false; }
    }
    return true;
  }
  async function handle(route) {
    const req = route.request(), url = req.url(), u = new URL(url), m = req.method(); S.calls++;
    const json = (o, st = 200) => route.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) });
    if (S.offline) return route.abort();
    if (u.pathname.startsWith('/auth/v1/token') && S.rotate && u.searchParams.get('grant_type') === 'refresh_token') {   // Supabase-style single-use refresh tokens (Round 70 test)
      let sent = ''; try { sent = JSON.parse(req.postData() || '{}').refresh_token; } catch (e) {}
      S.curRef = S.curRef || 'ref'; S.refreshes = (S.refreshes || 0) + 1;
      if (sent !== S.curRef) return json({ error: 'invalid_grant', error_description: 'Invalid Refresh Token: Already Used' }, 400);
      S.curRef = 'ref' + S.refreshes; return json({ access_token: 'tok' + S.clock + '_' + S.refreshes, refresh_token: S.curRef, expires_in: 3600, user: S.users.u1 });
    }
    if (u.pathname.startsWith('/auth/v1/token')) return json({ access_token: 'tok' + S.clock, refresh_token: 'ref', expires_in: 3600, user: S.users.u1 });
    if (u.pathname === '/auth/v1/logout') return json({});
    if (u.pathname === '/rest/v1/rpc/ensure_workspace') return json(S.wsName || 'ws1');
    if (u.pathname.startsWith('/rest/v1/rpc/pool_')) {   // Round 154: shared pool
      const fn = u.pathname.split('/').pop(); S.pool = S.pool || { rows: new Map(), joined: false, codes: new Set(), calls: [] }; S.pool.calls.push(fn);
      if (S.pool.sqlMissing) return json({ message: 'function not found' }, 404);
      const body = () => { try { return JSON.parse(req.postData() || '{}'); } catch (e) { return {}; } };
      if (fn.startsWith('pool_admin_')) {   // Round 169: admin functions (fake)
        S.pool.users = S.pool.users || [{ user_id: 'u-admin', email: 'admin@example.test', created_at: '2026-11-01T00:00:00Z', last_sign_in_at: new Date().toISOString(), in_pool: true, role: 'owner' }, { user_id: 'u-1', email: 'new1@example.test', created_at: new Date().toISOString(), last_sign_in_at: null, in_pool: false, role: null }, { user_id: 'u-2', email: 'new2@example.test', created_at: '2026-11-20T00:00:00Z', last_sign_in_at: '2026-12-01T00:00:00Z', in_pool: false, role: null }];
        if (S.pool.notAdmin) { if (fn === 'pool_admin_state') return json({ admin: false }); return json({ message: 'admin only' }, 400); }
        if (fn === 'pool_admin_state') return json({ admin: true, pool: 'p1', auto: !!S.pool.auto, members: S.pool.users.filter(x => x.in_pool).length, users: S.pool.users.length });
        if (fn === 'pool_admin_users') return json(S.pool.users);
        if (fn === 'pool_admin_add') { const u = S.pool.users.find(x => x.user_id === body().u); if (u) { u.in_pool = true; u.role = 'member'; } return json(true); }
        if (fn === 'pool_admin_remove') { const u = S.pool.users.find(x => x.user_id === body().u); if (u) { u.in_pool = false; u.role = null; } return json(true); }
        if (fn === 'pool_admin_auto') { S.pool.auto = !!body().on_; return json(S.pool.auto); }
      }
      if (fn === 'pool_auto_join') { if (S.pool.memberOf !== false) return json('p1'); if (S.pool.auto) { S.pool.memberOf = true; return json('p1'); } return json(null); }
      if (fn === 'pool_ensure') { S.pool.memberOf = true; return json('p1'); }
      if (fn === 'pool_leave') { S.pool.memberOf = false; return json(null, 204); }
      if (fn === 'pool_invite') { S.pool.codes.add('ABCDE12345'); return json('ABCDE12345'); }
      if (fn === 'pool_join') { let c = ''; try { c = JSON.parse(req.postData() || '{}').c; } catch (e) {} if (!S.pool.codes.has(String(c).toUpperCase())) return json({ message: 'invalid or used code' }, 400); S.pool.codes.delete(String(c).toUpperCase()); S.pool.memberOf = true; return json('p1'); }
      return json(null, 200);
    }
    if (u.pathname === '/rest/v1/pool_members') { S.pool = S.pool || { rows: new Map(), codes: new Set(), calls: [] }; return json(S.pool.memberOf === false ? [] : [{ pool_id: 'p1', created_at: '2026-12-01T00:00:00Z' }]); }   // R188
    if (u.pathname === '/rest/v1/pool_kv') {
      S.pool = S.pool || { rows: new Map(), codes: new Set(), calls: [] }; const p = filt(url);
      if (m === 'GET') return json([...S.pool.rows.values()]);
      if (m === 'POST') { const b = JSON.parse(req.postData() || '{}'); if (S.pool.rows.has(b.key)) return json({ message: 'dup' }, 409); const row = { pool_id: b.pool_id, key: b.key, value: b.value, version: 1 }; S.pool.rows.set(b.key, row); return json([row], 201); }
      if (m === 'PATCH') { const b = JSON.parse(req.postData() || '{}'); const k = (p.key || '').replace(/^eq\./, ''), ver = (p.version || '').replace(/^eq\./, ''); const r = S.pool.rows.get(k); if (!r || String(r.version) !== ver) return json([]); r.value = b.value; r.version++; return json([r]); }
    }
    if (u.pathname === '/rest/v1/devices') return json([]);
    if (u.pathname === '/rest/v1/kv') {
      const p = filt(url);
      if (m === 'GET') { let a = [...S.rows.values()].filter(r => match(r, p)); if (p.order && p.order.startsWith('updated_at')) a.sort((x, y) => (x.updated_at < y.updated_at ? -1 : x.updated_at > y.updated_at ? 1 : x.key < y.key ? -1 : 1)); else a.sort((x, y) => (x.key < y.key ? -1 : 1)); const off = +(p.offset || 0), lim = Math.min(+(p.limit || 1e9), S.maxRows || 1e9); return json(a.slice(off, off + lim)); }
      if (m === 'POST') { const body = JSON.parse(req.postData() || '[]'); const arr = Array.isArray(body) ? body : [body]; const out = []; const ts = now();
        for (const b of arr) { const k = b.key; if (S.rows.has(k)) continue; const row = { workspace_id: b.workspace_id, key: k, value: b.value, version: 1, updated_at: ts }; S.rows.set(k, row); out.push(row); }
        return json(out, 201); }
      if (m === 'PATCH') { const body = JSON.parse(req.postData() || '{}'); const out = []; for (const r of S.rows.values()) { if (match(r, p)) { r.value = body.value; r.version++; r.updated_at = now(); out.push(r); } } return json(out); }
    }
    if (u.pathname.startsWith('/realtime')) return route.abort();
    return json({}, 404);
  }
  return { S, handle };
}
async function context(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1200, height: 860 }, serviceWorkers: 'block', ...(opts.device || {}) });
  const sb = opts.supabase;
  await ctx.route('**/*', route => {
    const u = new URL(route.request().url());
    if (u.hostname === 'app.local' || u.hostname === 'legacy.local') {
      const root = u.hostname === 'app.local' ? NEXT : LEGACY; let f = path.join(root, decodeURIComponent(u.pathname.replace(/^\/next/, '')));
      if (f.endsWith('/')) f += 'index.html';
      if (fs.existsSync(f) && fs.statSync(f).isFile()) return route.fulfill({ status: 200, contentType: mime(f), body: fs.readFileSync(f) });
      return route.fulfill({ status: 404, body: '' });
    }
    if (sb && u.hostname.endsWith('supabase.co')) return sb.handle(route);
    return route.abort();
  });
  // R211: the phone layout is for phones only; tests with a narrow window act as a phone unless opts.desktopNarrow
  if (!opts.desktopNarrow && opts.viewport && opts.viewport.width <= 820) await ctx.addInitScript(() => { try { localStorage.setItem('hub_phone_force', '1'); } catch (e) {} });
  if (!opts.desktopNarrow) { const np0 = ctx.newPage.bind(ctx); ctx.newPage = async function () { const pg = await np0(); const sv = pg.setViewportSize.bind(pg); pg.setViewportSize = async function (v) { if (v && v.width <= 820) await ctx.addInitScript(() => { try { localStorage.setItem('hub_phone_force', '1'); } catch (e) {} }); else if (v) await ctx.addInitScript(() => { try { localStorage.removeItem('hub_phone_force'); } catch (e) {} }); return sv(v); }; return pg; }; }
  if (!opts.loader) await ctx.addInitScript(() => { window.__r256off = 1; if (!window.__r453keep) window.__r453off = 1; if (!window.__r337order) window.__r337off = 1; });
  if (opts.init) await ctx.addInitScript(opts.init.fn, opts.init.arg);
  // never the real project: tests use a fake host (realtime off) or no cloud at all
  if (!sb) await ctx.addInitScript(() => { window.CLOUD_CONFIG = { disabled: true }; });
  else await ctx.addInitScript(() => { window.CLOUD_CONFIG = { url: 'https://test-project.supabase.co', anonKey: 'sb_publishable_test', realtime: false }; });
  return ctx;
}
let fails = 0; const results = [];
function check(name, ok, info) { results.push([ok ? 'ok  ' : 'FAIL', name, info || '']); if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (info && !ok ? ' :: ' + String(info).slice(0, 300) : '')); }
function done() { console.log('FAILS ' + fails); process.exit(fails ? 1 : 0); }
module.exports = { chromium, context, fakeSupabase, check, done, NEXT };
