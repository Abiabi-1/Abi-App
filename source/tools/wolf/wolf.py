# The wolf of the look "Hati": anatomy (distance field -> mesh), ~110,000 hairs, bones, and a Cycles render.
# Needs: pip install bpy scikit-image scipy pillow.   Used by render.py. Units: metres. x = forward, y = left, z = up.
import numpy as np, bpy, math, face as FC
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
V = lambda *a: np.array(a, float)
nz = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
rng = np.random.default_rng(7)

# ---------- bones in the standing pose: name -> (parent, start, end) ----------
HB = V(.545, 0, .835)                       # where the head sits on the neck
def _b():
    B = {'pelvis': (None, (-.22, 0, .690), (-.44, 0, .680)), 'spine': (None, (-.22, 0, .690), (.08, 0, .685)), 'chest': ('spine', (.08, 0, .685), (.36, 0, .690)),
         'neck': ('chest', (.33, 0, .690), (.45, 0, .765)), 'neck2': ('neck', (.45, 0, .765), tuple(HB)), 'head': ('neck2', tuple(HB), (.82, 0, .80)), 'jaw': ('head', tuple(HB + V(.070, 0, -.040)), tuple(HB + V(.235, 0, -.070))),
         'tail1': ('pelvis', (-.465, 0, .690), (-.565, 0, .590)), 'tail2': ('tail1', (-.565, 0, .590), (-.605, 0, .450)), 'tail3': ('tail2', (-.605, 0, .450), (-.610, 0, .290))}
    for s, y in (('L', 1), ('R', -1)):
        B['sca' + s] = ('chest', (.300, .070 * y, .700), (.400, .088 * y, .555)); B['hum' + s] = ('sca' + s, (.400, .088 * y, .555), (.290, .088 * y, .440))
        B['rad' + s] = ('hum' + s, (.290, .088 * y, .440), (.325, .078 * y, .195)); B['pas' + s] = ('rad' + s, (.325, .078 * y, .195), (.345, .080 * y, .045)); B['toe' + s] = ('pas' + s, (.345, .080 * y, .045), (.415, .082 * y, .022))
        B['fem' + s] = ('pelvis', (-.370, .080 * y, .620), (-.250, .098 * y, .430)); B['tib' + s] = ('fem' + s, (-.250, .098 * y, .430), (-.465, .080 * y, .240)); B['met' + s] = ('tib' + s, (-.465, .080 * y, .240), (-.440, .080 * y, .045)); B['hto' + s] = ('met' + s, (-.440, .080 * y, .045), (-.370, .082 * y, .022))
        i, o, t = (FC.MK[k] * V(1, y, 1) for k in ('ebiL', 'eboL', 'tipL')); B['ear' + s] = ('head', tuple(HB + (i + o) / 2), tuple(HB + t))
    hx = lambda q: (q[0] + .075 if q[0] < -.2 else q[0], q[1], q[2])      # hind end nearer: a wolf is about as long as it is high
    return {k: (p, V(*hx(a)), V(*hx(b))) for k, (p, a, b) in B.items()}
BONES = _b(); NAMES = list(BONES); IX = {n: i for i, n in enumerate(NAMES)}

# ---------- distance fields ----------
def cone(p, a, b, r1, r2):
    pa, ba = p - a, b - a; h = np.clip(pa @ ba / (ba @ ba), 0, 1); return np.linalg.norm(pa - h[..., None] * ba, axis=-1) - (r1 + (r2 - r1) * h)
def ell(p, c, r):
    q = (p - c) / r; k0 = np.linalg.norm(q, axis=-1); k1 = np.linalg.norm(q / r, axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def rot(v, ax, a): c, s = math.cos(a), math.sin(a); x, y, z = nz(V(*ax)); R = np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]]); return v @ R.T

def f_body(p):
    q = p.copy(); q[..., 1] = np.abs(q[..., 1]); b = BONES
    d = ell(q, V(.20, 0, .580), V(.240, .128, .198)); d = smin(d, ell(q, V(-.05, 0, .640), V(.25, .090, .108)), .10); d = smin(d, ell(q, V(-.255, 0, .645), V(.150, .098, .108)), .08)
    d = smin(d, cone(q, V(.28, 0, .640), V(.45, 0, .745), .135, .112), .08); d = smin(d, cone(q, V(.43, 0, .735), V(.555, 0, .832), .112, .086), .05)
    d = smin(d, ell(q, V(.345, .082, .600), V(.092, .058, .150)), .05); d = smin(d, ell(q, V(.235, 0, .735), V(.150, .088, .098)), .06); d = smin(d, ell(q, V(.20, .045, .735), V(.120, .045, .050)), .05); d = smin(d, ell(q, V(-.250, .084, .545), V(.128, .066, .160)), .05); d = smin(d, ell(q, V(-.150, .070, .560), V(.075, .030, .090)), .06)
    def leg(L, k):
        nonlocal d
        for a, c, r1, r2 in L: d = smin(d, cone(q, a, c, r1, r2), k)
    B = lambda n: BONES[n + 'L'][1:]
    leg([(*B('hum'), .072, .056), (*B('rad'), .046, .027), (*B('pas'), .029, .029), (*B('toe'), .038, .029)], .025)
    leg([(*B('fem'), .092, .060), (*B('tib'), .050, .026), (*B('met'), .026, .026), (*B('hto'), .034, .027)], .025)
    for x0 in (.345, -.365):
        for dy in (-.034, -.0118, .0118, .034): d = smin(d, cone(q, V(x0 + .030, .081 + dy * .9, .036), V(x0 + .100 - abs(dy) * .9, .082 + dy * 1.12, .021), .0200, .0165), .005)
    for n, r1, r2 in (('tail1', .034, .026), ('tail2', .026, .020), ('tail3', .020, .010)): d = smin(d, cone(q, *BONES[n][1:], r1, r2), .03)
    return d
def mesh(f, lo, hi, h, org=V(0, 0, 0)):
    g = [np.arange(a, b, h) for a, b in zip(lo, hi)]; P = np.stack(np.meshgrid(*g, indexing='ij'), -1); d = np.concatenate([f(s) for s in np.array_split(P, 24)], 0)
    v, t, n, _ = marching_cubes(d, 0, spacing=(h,) * 3); v = v + V(*lo); e = np.eye(3) * h * .5; n = nz(np.stack([f(v + k) - f(v - k) for k in e], -1))      # outward, from the field itself
    a = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); t = t[:, ::-1] if np.sum(a * n[t[:, 0]]) < 0 else t; return v + org, t, n
def ear(y):                                  # a leaf between the measured corners: u up, v across; hollow to the front and outside
    nu, nv = 26, 21; U, W = np.meshgrid(np.linspace(0, 1, nu), np.linspace(-1, 1, nv), indexing='ij'); i, o, tp = (FC.MK[k] * V(1, m, 1) + HB for k, m in (('ebiL', 1), ('eboL', .90), ('tipL', 1))); a = (i + o) / 2; up = tp - a; sd = (o - i) / 2; fr = nz(np.cross(sd, up)); fr = fr * np.sign(fr[0]); w = (1 - np.clip(U, 0, 1) ** 1.9) ** .80
    c = a + up * (U[..., None] * 1.24 - .24) + fr * ((-.022 * (1 - W ** 2) * (1 - U * .8) + .004 * U ** 2)[..., None]) + sd * (w * W * 1.04)[..., None]
    P0 = c.reshape(-1, 3); id = np.arange(nu * nv).reshape(nu, nv); q = np.stack([id[:-1, :-1], id[1:, :-1], id[1:, 1:], id[:-1, 1:]], -1).reshape(-1, 4); t = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    n = nz(np.cross(np.gradient(c, axis=0).reshape(-1, 3), np.gradient(c, axis=1).reshape(-1, 3))); n *= np.sign(n @ fr)[:, None]      # n = towards the hollow side
    if y < 0: P0 = P0 * V(1, -1, 1); n = n * V(1, -1, 1); t = t[:, ::-1]
    return P0, t, n, U.reshape(-1), W.reshape(-1)

# ---------- skin weights ----------
def weights(p, only=None):
    W = np.zeros((len(p), len(NAMES)))
    for n, (_, a, b) in BONES.items():
        if (only and n not in only) or n[:3] == 'ear' or n == 'jaw' or n == 'head' and not only: continue
        d = np.maximum(cone(p, a, b, 0, 0), .004); r = {'pel': 1.5, 'spi': 1.6, 'che': 1.7, 'nec': 1.1, 'fem': 1.1, 'sca': 1.0}.get(n[:3], .8)
        w = (r / d) ** 5
        if n[-1] in 'LR' and n[:3] != 'nec': w *= ss(-.02, .02, p[:, 1] * (1 if n[-1] == 'L' else -1))
        W[:, IX[n]] = w
    W /= W.sum(1, keepdims=True); return W
def one(n, k): W = np.zeros((k, len(NAMES))); W[:, IX[n]] = 1; return W

# ---------- pose: angles per bone (pitch about y, yaw about z, roll about x), degrees; plus root move ----------
def eul(p, y, r): p, y, r = np.radians([p, y, r]); cy, sy, cp, sp, cr, sr = math.cos(y), math.sin(y), math.cos(p), math.sin(p), math.cos(r), math.sin(r); return np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]]) @ np.array([[cp, 0, -sp], [0, 1, 0], [sp, 0, cp]]) @ np.array([[1, 0, 0], [0, cr, -sr], [0, sr, cr]])
def pose(A, root=(0, 0, 0), rr=(0, 0, 0)):   # pitch > 0 lifts the front end of a bone
    M = {}; piv = V(-.145, 0, .690); R0 = eul(*rr); T0 = np.eye(4); T0[:3, :3] = R0; T0[:3, 3] = piv - R0 @ piv + V(*root)
    for n, (par, a, _) in BONES.items():
        m = np.eye(4); R = eul(*(tuple(A.get(n, (0, 0, 0))) + (0, 0))[:3]); m[:3, :3] = R; m[:3, 3] = a - R @ a; M[n] = (M[par] if par else T0) @ m
    return np.stack([M[n] for n in NAMES])
def skin(p, W, M):                           # p: (n,3) or (n,k,3) hair points sharing the weights of their root
    T = np.einsum('nb,bij->nij', W, M); return np.einsum('nij,nj->ni', T[:, :3, :3], p) + T[:, :3, 3] if p.ndim == 2 else np.einsum('nij,nkj->nki', T[:, :3, :3], p) + T[:, None, :3, 3]
# ---------- noise ----------
_T = rng.random((32, 32, 32))
def noise(p):
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): r = r + _T[(i[..., 0] + a) % 32, (i[..., 1] + b) % 32, (i[..., 2] + c) % 32] * (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
    return r

# ---------- the animal ----------
C = lambda h: V(*[(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)])
def lerp(a, b, t): return a + (b - a) * t[..., None]
DAY = ('d8cfbf', 'a8957c', '8d8a86', '625f5e', '35322f', '121110', 'ece7de', '8a6a4c')
NIGHT = ('35516f', '20344e', '18283e', '0e1828', '090f19', '030509', '6d96b2', '121e30')
class Wolf:
    def __init__(s, hairs=110000, night=True):
        s.night = night
        bv, bt, bn = mesh(f_body, (-.72, -.22, -.01), (.70, .22, .98), .0085)
        hv, ht, hn = mesh(FC.solid, (-.095, -.10, -.10), (.258, .10, .115), .0016); FC.prepare(hv); hv = FC.fit(hv) + HB; nv, nt, nn = mesh(FC.nose, (.215, -.028, -.066), (.256, .028, -.024), .0011, HB)
        a = np.cross(hv[ht[:, 1]] - hv[ht[:, 0]], hv[ht[:, 2]] - hv[ht[:, 0]]); hn = np.stack([np.bincount(ht.ravel(), np.repeat(a[:, i], 3), len(hv)) for i in range(3)], 1); hn = nz(hn)
        jw = FC.jawpart(hv - HB)[:, None]; hW = one('head', len(hv)) * (1 - jw) + one('jaw', len(hv)) * jw; s.parts = [['skin', bv, bt, weights(bv)], ['skin', hv, ht, hW], ['nose', nv, nt, one('head', len(nv))]]; s.skin = [None, hn]
        R = []                                # hair roots: pos, normal, weights, kind
        def scatter(v, t, n, W, dens, kind, extra=None):
            a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; k = rng.random(len(t)) < 0; m = int(ar.sum() * dens); f = rng.choice(len(t), m, p=ar / ar.sum()); u, w = rng.random((2, m)); o = u + w > 1; u[o], w[o] = 1 - u[o], 1 - w[o]; B = np.stack([1 - u - w, u, w], 1); T = t[f]
            mix = lambda q: np.einsum('ij,ij...->i...', B, q[T]); R.append((mix(v), nz(mix(n)), mix(W), np.full(m, kind), None if extra is None else mix(extra)))
        scatter(bv, bt, bn, s.parts[0][3], hairs * .9, 0); scatter(hv, ht, hn, hW, hairs * 9, 1)
        for y in (1, -1):
            ev, et, en, U, W_ = ear(y); w = one('earL' if y > 0 else 'earR', len(ev)); s.parts.append(['ear', ev, et, w]); ex = np.stack([U, W_], 1); scatter(ev, et, en, w, hairs * 6., 3, ex); s.ears = getattr(s, 'ears', []) + [en]; scatter(ev, et, -en, w, hairs * 5., 4, ex)
        # eyes, teeth, tongue
        q = np.arange(61 * 41).reshape(61, 41); q = np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 4); st = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); s.eyes = [(HB + FC.eye(y)[0], FC.eye(y)[1], st, y) for y in (1, -1)]
        def tooth(x, y, z, l, r, up): c = np.linspace(0, 1, 6); a = np.linspace(0, 6.283, 9)[:-1]; p = np.stack([x + .25 * l * c[:, None] ** 2 * -1 + r * np.outer(1 - c, np.cos(a)), y + r * np.outer(1 - c, np.sin(a)), (z + up * l * c)[:, None] * np.ones(8)], -1).reshape(-1, 3); i = np.arange(48).reshape(6, 8); q = np.stack([i[:-1], i[1:], np.roll(i[1:], -1, 1), np.roll(i[:-1], -1, 1)], -1).reshape(-1, 4); return p + HB, np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
        for y in (1, -1):
            for x, yy, l, r, up, b in [(.208, .0110, .0095, .0038, -1, 'head'), (.201, .0095, .0110, .0034, 1, 'jaw')] + [(.226, .0030, .005, .0024, -1, 'head'), (.224, .0070, .006, .0024, -1, 'head')] + [(.198 - i * .015, .0135 + i * .0024, .008, .0048, -1, 'head') for i in range(5)] + [(.194 - i * .015, .0115 + i * .0024, .007, .0044, 1, 'jaw') for i in range(5)]:
                p, t = tooth(x, yy * y, float(FC.mouth(x)) - up * .002, l, r, up); s.parts.append(['tooth', p, t, one(b, len(p))])
        tv, tt, _ = mesh(lambda p: ell(p, V(.168, 0, -.0660), V(.044, .0150, .0050)), (.12, -.02, -.075), (.22, .02, -.055), .002, HB); s.parts.append(['tongue', tv, tt, one('jaw', len(tv))])
        def crystal(a, d, l, r, nm):
            d = nz(d); u = nz(np.cross(d, V(.3, .9, .1))); w = np.cross(d, u); an = np.linspace(0, 2 * math.pi, 7)[:-1] + rng.random() * 1; pr = [(0, .72), (.12, 1), (.70, .86), (1, 0)]; tl = u * r * .35
            v = np.concatenate([[a + d * l * t + (u * math.cos(k) + w * math.sin(k)) * r * f + tl * (t == 1) for k in an] for t, f in pr]); t = [(i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6) for i in range(3) for j in range(6)] + [(i * 6 + j, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j) for i in range(3) for j in range(6)]; s.parts.append(['ice', v, np.array(t), one(nm, len(v))])
        for a, sp_, n_, l0, l1, back, nm in ((V(-.020, 0, .090), .022, 5, .085, .215, -.70, 'head'), (V(-.045, 0, .086), .036, 6, .085, .205, -.95, 'head')) if night else ():
            for k in np.linspace(-1, 1, n_): j = rng.random(4) - .5; c0 = 1 - abs(k) ** 1.6; crystal(HB + a + V(-.016 * abs(k) + .012 * j[0], sp_ * k + .006 * j[1], -.012 * k * k), V(back + .70 * j[2], k * .62 + .30 * j[1], 1), (l0 + (l1 - l0) * c0) * .95 * (.72 + .7 * abs(j[3])), .0085 + .0070 * c0, nm)
        for k in range(12 if night else 0): j = rng.random(4) - .5; t_ = k / 11; q0 = np.array(HB) * (1 - t_) + V(.300, 0, .745) * t_; crystal(q0 + V(-.02, .055 * j[0], .100 + .022 * (1 - abs(j[0])) - .006 * t_), V(-1.0 + .4 * j[1], j[0] * 1.1, 1.), (.150 - .060 * t_) * (.65 + 1.1 * abs(j[2])), .0125 - .004 * t_, 'neck2' if t_ < .5 else 'neck' if t_ < .85 else 'chest')
        for y in (1, -1):
            for x0, b in ((.427, 'toe'), (-.283, 'hto')):
                for dy in (-.036, -.0125, .0125, .036): p, t = tooth(0, 0, 0, .036, .0070, 1); p = (p - HB) @ np.array([[0, 0, -.55], [0, 1, 0], [1, 0, .1]]) + V(x0 + .022 - abs(dy) * .8, (.082 + dy * 1.08) * y, .021); s.parts.append(['claw', p, t, one(b + ('L' if y > 0 else 'R'), len(p))])
        s.fur(R)
    def fur(s, R):
        P = np.concatenate([r[0] for r in R]); N = np.concatenate([r[1] for r in R]); W = np.concatenate([r[2] for r in R]); K = np.concatenate([r[3] for r in R]); EX = np.concatenate([np.zeros((len(r[0]), 2)) if r[4] is None else r[4] for r in R]); n = len(P)
        h = P - HB; ay = np.abs(P[:, 1]); ah = np.abs(h[:, 1]); x, z = P[:, 0], P[:, 2]; body = K == 0; head = K == 1
        # which way the coat lies
        F = np.zeros((n, 3)); d = np.zeros((len(NAMES), 3))
        for nme, (_, a, b) in BONES.items(): d[IX[nme]] = nz(b - a) if nme[:3] in ('tai', 'hum', 'rad', 'pas', 'toe', 'tib', 'met', 'hto', 'fem', 'sca') else -nz(b - a)
        d[IX['pelvis']] = V(-1, 0, 0); d[IX['fem' + 'L']] = d[IX['femR']] = nz(V(-.45, 0, -1)); d[IX['scaL']] = d[IX['scaR']] = nz(V(-.7, 0, -.8)); d[IX['humL']] = d[IX['humR']] = nz(V(-.5, 0, -1)); F = W @ d; trunk = body & (z > .47)
        sd = np.sign(P[:, 1]); low = ss(.66, .50, z); F[trunk] += (np.stack([0 * x, 0 * x, -.75 * low], 1))[trunk]
        nk = body & (x > .32) & (z > .52); F[nk] = nz(V(-1, 0, -.55) + np.stack([0 * x, sd * .12, -.7 * ss(.80, .62, z)], 1))[nk]
        hf = np.stack([-np.ones(n), sd * (.10 + .75 * ss(.14, .07, h[:, 0]) * ss(.02, .05, ah)), .30 * ss(.04, .08, h[:, 2]) * ss(.16, .1, h[:, 0]) - .65 * ss(.02, -.05, h[:, 2]) * ss(.15, .08, h[:, 0])], 1); F[head] = hf[head]
        for q, y in (('earL', 1), ('earR', -1)): m = (K >= 3) & (W[:, IX[q]] > .5); F[m] = nz(BONES[q][2] - BONES[q][1])
        F = nz(F); F = nz(F - N * np.sum(F * N, 1, keepdims=True) * .9)
        # length
        L = np.full(n, .044); L = np.where(body, .034 + .030 * ss(.08, .28, x) * ss(.50, .66, z) + .030 * ss(.30, .42, x) * ss(.46, .58, z) + .016 * ss(.52, .43, z), L)
        lg = np.maximum(W[:, [IX[a + b] for a in ('rad', 'pas', 'toe', 'tib', 'met', 'hto') for b in 'LR']].sum(1), 0); L = L * (1 - lg) + lg * (.020 + .014 * ss(.14, .42, z)); L = np.where(body & (z < .085), .016, L)
        L = np.where(body & (lg > .5) & (N[:, 0] < -.3) & (z > .20), .036, L); up = W[:, [IX[a + b] for a in ('hum', 'fem') for b in 'LR']].sum(1); L = np.where(up > .5, .026 + .022 * ss(.40, .54, z), L)
        L = np.where(body & (W[:, IX['scaL']] + W[:, IX['scaR']] + W[:, IX['humL']] + W[:, IX['humR']] > .45) & (x > .33), np.minimum(L, .058), L); tl = W[:, [IX['tail1'], IX['tail2'], IX['tail3']]].sum(1); L = np.where(tl > .5, .125 + .040 * ss(.60, .45, z), L)
        Lh = .0042 + .0065 * ss(.165, .125, h[:, 0]) + .030 * ss(.108, .05, h[:, 0]) * ss(.030, .055, ah) + .020 * ss(.085, .0, h[:, 0]) + .022 * ss(.128, .09, h[:, 0]) * ss(-.045, -.070, h[:, 2]); L = np.where(head, Lh, L)
        L = np.where(K == 4, .007 + .010 * ss(.4, 0, EX[:, 0]), L); L = np.where(K == 3, .005 + .016 * ss(.6, .05, EX[:, 0]), L)
        mane = np.clip(body * ss(.06, .26, x) * ss(.50, .66, z) + head * ss(.04, -.04, h[:, 0]), 0, 1); L = L + .072 * mane * (1 - .45 * ss(.40, .47, x)); cl = noise(P * 38 + 3); big = noise(P * 17 + 21); L *= np.where(K == 0, (.55 + .60 * cl + .45 * big), (.72 + .55 * cl)) * (.78 + .44 * rng.random(n))
        # colour: an agouti timber wolf
        cream, sand, grey, ash, dark, black, white, rust = [C(c) for c in (NIGHT if s.night else DAY)]
        g1, g2 = noise(P * 9 + 11), noise(P * 26 + 5); r = rng.random(n); tip = np.zeros((n, 3)); mid = np.zeros((n, 3))
        back = ss(.585, .735, z + .05 * (g1 - .5) - .18 * ay); c = lerp(np.tile(cream, (n, 1)), sand, ss(.50, .62, z)); c = lerp(c, grey, ss(.56, .66, z)); mid[:] = lerp(c, ash, back * .95); tip[:] = lerp(c, black, np.clip(back * 1.4 + (g2 - .5) * .5, 0, 1) * (r < .42 + .58 * back))
        inner = ss(.02, -.02, (N[:, 1] * sd)) ; c = lerp(np.tile(sand, (n, 1)), cream, np.clip(inner + ss(.34, .05, z) * .65, 0, 1)); lgg = np.maximum(lg, up * ss(.47, .36, z)); mid = lerp(mid, c, lgg); tip = lerp(tip, c * .95, lgg); st = lgg * (N[:, 0] > .5) * (x > 0) * ss(.10, .2, z) * .55; tip = lerp(tip, dark, st)
        saddle = np.exp(-((x - .22) / .08) ** 2) * ss(.55, .70, z) * body; tip = lerp(tip, black, saddle * .95 * (r < .92))
        thr = body * ss(.32, .40, x) * ss(.77, .63, z - (x - .32) * .55); mid = lerp(mid, cream, thr * .9); tip = lerp(tip, cream * .92, thr * .85)
        rf = body * ss(.34, .44, x) * ss(.0, .06, z - .61 - (x - .32) * .72); mid = lerp(mid, grey, rf); tip = lerp(tip, lerp(np.tile(ash, (n, 1)), black, g2), rf * (r < .9))
        tm = tl > .5; t3 = ss(.38, .31, z) * tm; tt = lerp(np.tile(grey, (n, 1)), sand, ss(.0, -.6, -N[:, 0]) * .6); mid[tm] = tt[tm]; tip[tm] = lerp(tt, black, np.clip((g2 > .45) * .7 * (N[:, 0] < .3), 0, 1))[tm]; tip = lerp(tip, black, t3); mid = lerp(mid, dark, t3)
        # head, ears and the front of the ruff: the colours of the measured wolf
        hx, hz = h[:, 0], h[:, 2]; nr = np.where(body, ss(.075, .02, FC.skull(h)) * ss(-.10, -.02, hx), 1.); i = nr > 0; 
        def col_(q): c, w = FC.photo(q, N[i], np.where(K[i] >= 3, 40, 9)); ok = w > 1e-20; c[~ok] = c[ok][cKDTree(q[ok]).query(q[~ok])[1]]; return FC.night(c) if s.night else c
        FL = (F * L[:, None])[i]; mid[i] = lerp(mid[i], col_(h[i] + FL * .30), nr[i]); tip[i] = lerp(tip[i], col_(h[i] + FL * .80) * 1.05, nr[i])
        inn = ((K == 3) * ss(.92, .70, np.abs(EX[:, 1])) * ss(.95, .75, EX[:, 0]) * .6); wt_ = FC.night(np.array([[.62, .58, .53]]))[0] if s.night else V(.62, .58, .53); mid = lerp(mid, wt_, inn); tip = lerp(tip, wt_, inn)
        def seg(u, v, a, b, w): p = np.stack([u, v], -1); a, b = V(*a), V(*b); t = np.clip((p - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); return np.exp(-(np.linalg.norm(p - a - t[:, None] * (b - a), axis=1) / w) ** 2)
        g = np.zeros(n); gm = h + F * (L * .6)[:, None]
        if s.night:                           # lines of light from the brow to the ears
            for ln_, w_ in ([(.158, 0), (.130, 0), (.100, 0), (.050, 0)], .0019), ([(.146, .021), (.136, .033), (.120, .044), (.098, .050)], .0017), ([(.132, .002), (.116, .013), (.094, .021)], .0016):
                for a, b in zip(ln_, ln_[1:]): g = np.maximum(g, seg(gm[:, 0], np.abs(gm[:, 1]), a, b, w_))
        s.glow = ss(.25, .75, g * (hz > .0) * head)
        v = np.where(K >= 1, 1 + .22 * (rng.random(n) - .5), .86 * (.72 + .52 * rng.random(n) + .70 * (cl - .5) * (.4 + mane)))[:, None]; mid, tip = mid * v, tip * v
        near = cKDTree(FC.eye(1)[0]).query(np.abs(h) * [0, 1, 0] + h * [1, 0, 1])[0]
        keep = ~((head & ((near < .0022) | (FC.nose(h) < .002) | ((hx > .125) & (np.abs(hz - FC.mouth(hx)) < .0022) & (np.abs(N[:, 2]) > .6)))) | (body & (FC.skull(h) < .004)))
        s.glow = s.glow[keep]
        mane = mane[keep]; P, N, W, F, L, mid, tip, K = P[keep], N[keep], W[keep], F[keep], L[keep], mid[keep], tip[keep], K[keep]; n = len(P); s.root = P; L = L * (1 - .55 * s.glow)
        # strands: start off the skin, lie down along the flow, gather in tufts
        k = 6; t = np.linspace(0, 1, k); jit = nz(rng.normal(size=(n, 3))); lift = np.where(K >= 1, .42, np.where(up[keep] > .4, .34, .58)); lift = np.where(L < .016, .55, lift) * (1 - .55 * mane); lift = np.where((K == 1) & (L > .014), .40, lift); D0 = nz(F + N * lift[:, None] * 1.3 + jit * .14); D1 = nz(F + N * .10 + jit * .16 + V(0, 0, -.22)); H = np.zeros((n, k, 3)); H[:, 0] = P - N * .002
        for i in range(1, k): H[:, i] = H[:, i - 1] + nz(D0 + (D1 - D0) * t[i] ** .8) * (L / (k - 1))[:, None]
        cn = rng.choice(n, n // 22, replace=False); _, ci = cKDTree(P[cn]).query(P); tgt = H[cn][ci]; pull = (np.where(L > .02, .56, .26) * (1 - s.glow))[:, None] * t[None] ** 2.2; H += (tgt - H + (P - P[cn][ci])[:, None] * .35) * pull[..., None] * (np.linalg.norm(P - P[cn][ci], axis=1) < .028)[:, None, None]
        # locks: neighbours meet only at the tips and swing together in one soft curve
        big = rng.choice(n, n // 260, replace=False); dd, bi = cKDTree(P[big]).query(P); q = np.clip(mane + .35 * ((K == 1) & (L > .03)), 0, 1)[:, None, None] * (dd < .06)[:, None, None]; tt = t[None, :, None]
        ph = rng.random(len(big))[bi][:, None, None] * 6.283; ax = nz(np.cross(F, N))[:, None]; H += q * (H[big][bi] - H) * .62 * tt ** 2.4 + q * L[:, None, None] * (ax * np.sin(ph + tt * 3.4) * .11 + N[:, None] * np.sin(ph * 1.7 + tt * 3.) * .08) * tt ** 1.5
        s.H, s.HW, s.L = H, W, L; ct = (t[None, :, None]); base = mid * .55; s.col = np.where(ct < .35, base[:, None] + (mid - base)[:, None] * ct / .35, mid[:, None] + (tip - mid)[:, None] * np.clip((ct - .35) / .45, 0, 1)); s.rad = np.where(K == 0, .00078, .00050)[:, None] * (1.05 - t[None] ** 2 * .85) * np.clip(L / .03, .7, 1.25)[:, None]
