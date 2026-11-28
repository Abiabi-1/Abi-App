"""Tiny stand-in for Supabase (auth + kv table + ensure_workspace) for offline tests."""
import json, threading, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

class State:
    def __init__(s):
        s.users = {}; s.rows = {}; s.devices = {}; s.nodevices = False; s.ws = {}; s.down = False; s.hang = False; s.lock = threading.Lock(); s.log = []
ST = State()

def tok(uid): return 'tok-' + uid

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _send(self, code, obj=None):
        b = b'' if obj is None else json.dumps(obj).encode()
        self.send_response(code)
        for k, v in (('Access-Control-Allow-Origin', '*'), ('Access-Control-Allow-Headers', '*'), ('Access-Control-Allow-Methods', '*'), ('Content-Type', 'application/json')):
            self.send_header(k, v)
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def handle(self):
        try: super().handle()
        except (BrokenPipeError, ConnectionResetError): pass
    def do_OPTIONS(self): self._send(204)
    def _body(self):
        n = int(self.headers.get('Content-Length') or 0); return json.loads(self.rfile.read(n) or b'null')
    def _uid(self):
        a = self.headers.get('Authorization', '')
        return a[len('Bearer tok-'):] if a.startswith('Bearer tok-') else None
    def _sess(self, uid):
        u = ST.users[uid]
        return {'access_token': tok(uid), 'refresh_token': 'r-' + uid, 'expires_in': 3600, 'expires_at': int(time.time()) + 3600, 'user': {'id': uid, 'email': u['email']}}
    def handle_any(self, m):
        n = 0
        while ST.hang and n < 600: time.sleep(0.1); n += 1
        if ST.down: return self._send(503, {'message': 'down'})
        u = urlparse(self.path); q = parse_qs(u.query); p = u.path
        with ST.lock:
            ST.log.append((m, self.path))
            if p == '/auth/v1/signup':
                b = self._body(); uid = str(uuid.uuid4()); ST.users[uid] = {'email': b['email'], 'pw': b['password']}; return self._send(200, self._sess(uid))
            if p == '/auth/v1/token':
                b = self._body()
                if q['grant_type'][0] == 'password':
                    for uid, us in ST.users.items():
                        if us['email'] == b['email'] and us['pw'] == b['password']: return self._send(200, self._sess(uid))
                    return self._send(400, {'error_description': 'Invalid login credentials'})
                uid = b['refresh_token'][2:]
                return self._send(200, self._sess(uid)) if uid in ST.users else self._send(400, {'error_description': 'bad refresh'})
            if p == '/auth/v1/logout': return self._send(204)
            uid = self._uid()
            if uid not in ST.users: return self._send(401, {'message': 'JWT invalid'})
            if p == '/rest/v1/rpc/ensure_workspace':
                ws = ST.ws.setdefault(uid, str(uuid.uuid4())); return self._send(200, ws)
            if p == '/rest/v1/devices':
                if ST.nodevices: return self._send(404, {'message': 'relation "public.devices" does not exist'})
                b = self._body() if m in ('POST', 'PATCH') else None
                ws = (b or {}).get('workspace_id') or q['workspace_id'][0][3:]
                if ws != ST.ws.get(uid): return self._send(200, []) if m == 'GET' else self._send(403, {'message': 'rls'})
                def sel():
                    out = []
                    for (w, d), r in ST.devices.items():
                        if w != ws: continue
                        if 'device_id' in q:
                            f = q['device_id'][0]
                            if f.startswith('eq.') and d != f[3:]: continue
                            if f.startswith('neq.') and d == f[4:]: continue
                        if 'removed' in q and str(r.get('removed')).lower() != q['removed'][0][3:]: continue
                        out.append(r)
                    return out
                if m == 'GET': return self._send(200, sel())
                if m == 'POST':
                    k = (ws, b['device_id']); r = ST.devices.get(k)
                    if r: r.update({kk: vv for kk, vv in b.items()})
                    else: r = dict(b); r.setdefault('first_seen', time.strftime('%Y-%m-%dT%H:%M:%SZ')); ST.devices[k] = r
                    return self._send(201, [r])
                if m == 'PATCH':
                    rows = sel()
                    for r in rows: r.update(b)
                    return self._send(200, rows)
            if p == '/rest/v1/kv':
                b = self._body() if m == 'POST' else None
                ws = b['workspace_id'] if b else q['workspace_id'][0][3:]
                if ws != ST.ws.get(uid): return self._send(200, []) if m == 'GET' else self._send(403, {'message': 'rls'})
                key = q['key'][0][3:] if 'key' in q else None
                if m == 'GET':
                    sel = q.get('select', ['*'])[0].split(',')
                    out = [{k: v for k, v in r.items() if k in sel} for (w, kk), r in ST.rows.items() if w == ws and (key is None or kk == key)]
                    return self._send(200, out)
                if m == 'PATCH': b = self._body()
                if m == 'POST':
                    if (ws, b['key']) in ST.rows: return self._send(409, {'message': 'duplicate'})
                    r = {'workspace_id': ws, 'key': b['key'], 'value': b['value'], 'version': 1}; ST.rows[(ws, b['key'])] = r; return self._send(201, [r])
                if m == 'PATCH':
                    r = ST.rows.get((ws, key)); ver = int(q['version'][0][3:])
                    if not r or r['version'] != ver: return self._send(200, [])
                    r['value'] = b['value']; r['version'] += 1; return self._send(200, [r])
        self._send(404, {'message': 'nf'})
    def do_GET(self): self.handle_any('GET')
    def do_POST(self): self.handle_any('POST')
    def do_PATCH(self): self.handle_any('PATCH')
    def do_PUT(self): self.handle_any('PUT')

def start(port=0):
    srv = ThreadingHTTPServer(('127.0.0.1', port), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv
