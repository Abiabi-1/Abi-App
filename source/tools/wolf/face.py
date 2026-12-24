# The face of the wolf, measured from pictures of a public CC0 model ("Grey wolf", Meshy): outline and marks -> head shape, and the coat colours read from the pictures.
# ref/cams.npz: cameras of the four pictures and the 3D marks (bundle adjustment); ref/A..D.png: the pictures, cropped.  Head frame: x forward, y left, z up, metres.
import numpy as np, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ref'); Z = np.load(D + '/cams.npz'); MK = {k[2:]: Z[k] for k in Z.files if k[:2] == 'X_'}
CROP = {'A': (560, 580, 240), 'B': (500, 700, 300), 'C': (230, 670, 340), 'D': (470, 630, 300)}
#      x      top    bottom  half width  height of it
S = np.array([(-.090, .045, -.040, .020, .000), (-.070, .070, -.062, .050, .000), (-.020, .092, -.084, .078, .000), (.020, .101, -.088, .086, .000), (.050, .105, -.088, .087, .000), (.080, .104, -.082, .082, -.002), (.100, .1005, -.0765, .0755, -.004), (.1085, .0957, -.0725, .0715, -.006), (.117, .0894, -.0710, .0665, -.009), (.1286, .0792, -.0710, .0595, -.013), (.140, .0676, -.0716, .0520, -.018), (.151, .0452, -.0732, .0445, -.026), (.158, .0290, -.0748, .0395, -.033),
    (.165, .0140, -.0765, .0360, -.039), (.174, .0084, -.0789, .0335, -.043), (.188, .0007, -.0805, .0305, -.046), (.202, -.0075, -.0795, .0282, -.047), (.217, -.0163, -.0752, .0258, -.047), (.2315, -.0264, -.0690, .0228, -.046), (.239, -.0325, -.0620, .0195, -.045), (.246, -.0375, -.0560, .0125, -.046), (.2500, -.0440, -.0480, .003, -.046)])
def sec(x): return [np.interp(x, S[:, 0], S[:, i]) for i in range(1, 5)]
def skull(p):                                # the closed head, mouth shut
    x, y, z = p[..., 0], np.abs(p[..., 1]), p[..., 2]; t, b, w, c = sec(x); up = z > c; v = np.where(up, (z - c) / np.maximum(t - c, .002), (c - z) / np.maximum(c - b, .002)); n = np.where(up, 1.62, 2.1); g = np.maximum((y / w) ** n + v ** n, 1e-9) ** (1 / n)
    return np.maximum((g - 1) * np.minimum(w, np.where(up, t - c, c - b)) * .9, np.maximum(-.090 - x, x - .2505))
MX = np.array([(-.02, -.052), (.1317, -.0537), (.1468, -.0568), (.1635, -.0612), (.1803, -.0675), (.1971, -.0711), (.2136, -.0694), (.2271, -.0640), (.26, -.062)])
def mouth(x): return np.interp(x, MX[:, 0], MX[:, 1])
def fit(v):                                  # pull the shape onto the measured marks (both sides)
    s, d = [], []
    for n, m in MK.items():
        if n[:3] in ('tip', 'ebi', 'ebo'): continue
        i = np.argmin(np.linalg.norm(_V - m, axis=1)); s.append(_V[i]); d.append(m - _V[i])
    s, d = np.array(s), np.array(d); k = lambda a: np.exp(-(np.linalg.norm(a[:, None] - s[None], axis=-1) / .020) ** 2); return v + k(v) @ np.linalg.solve(k(s) + np.eye(len(s)) * .05, d)
_V = None
def prepare(v): global _V; _V = v
from PIL import Image
IM = {k: np.asarray(Image.open('%s/%s.png' % (D, k)).convert('RGB')).astype(float) / 255 for k in CROP}
def view(p, k):                              # picture position, distance and direction to the camera
    R, t, f = Z['R' + k], Z['t' + k], float(Z['f']); y = p @ R.T + t; x0, y0, s = CROP[k]; h = IM[k].shape[0]; u = np.stack([462 + f * y[:, 0] / y[:, 2] - x0, 830 + f * y[:, 1] / y[:, 2] - y0], 1) * h / s; e = -R.T @ t - p; return u, y[:, 2], e / np.linalg.norm(e, axis=1, keepdims=True)
def photo(p, n, sharp=9):                             # coat colour (linear light) at a point of the head, and how sure it is
    c = np.zeros((len(p), 3)); w = np.zeros(len(p))
    for k, q in (('A', .8), ('B', 1), ('C', 1.15), ('D', .9)):
        for m in (1, -1):                    # the other half of the face is its mirror image
            P, N = p * [1, m, 1], n * [1, m, 1]; u, z, e = view(P, k); h = IM[k].shape[0]; i = np.clip(u, 0, h - 1.001); a = i.astype(int); f = i - a; g = lambda dx, dy: IM[k][np.minimum(a[:, 1] + dy, h - 1), np.minimum(a[:, 0] + dx, h - 1)]; fx, fy = f[:, :1], f[:, 1:]
            s = (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy; ok = (np.abs(u - i).max(1) < 1) & ((s[:, 2] < s[:, 0] + .008) | (s.mean(1) > .27)); r = (np.maximum((N * e).sum(1), 0) * q * (1.04 if m > 0 else 1)) ** sharp * ok; c += s ** 2.2 * r[:, None]; w += r
    return c / np.maximum(w, 1e-30)[:, None], w
def solid(p):                                # skull with the slit of the mouth
    d = skull(p); x, z = p[..., 0], p[..., 2]; return np.maximum(d, np.minimum(.0011 - np.abs(z - mouth(x)), x - .1317))
def jawpart(p):                              # how much a point follows the lower jaw
    x, z = p[:, 0], p[:, 2]; k = np.clip((.1317 - x) / .03, 0, 1) * .022 + 1e-5; s = np.clip((mouth(x) - z) / k * .5 + .5, 0, 1); q = np.clip((x - .055) / .055, 0, 1); return s * s * (3 - 2 * s) * q * q * (3 - 2 * q)
def nose(p):
    y = np.abs(p[..., 1]); e = lambda c, r: (np.linalg.norm((np.stack([p[..., 0], y, p[..., 2]], -1) - c) / r, axis=-1) - 1) * min(r); a, b = e((.2350, 0, -.0440), (.0160, .0150, .0152)), e((.2335, .0095, -.0465), (.0135, .0128, .0112)); h = np.maximum(.006 - np.abs(a - b), 0) / .006
    return np.maximum(np.minimum(a, b) - h * h * .0015, -e((.2485, .0100, -.0480), (.0085, .0048, .0040)))
def eye(y, n=np.array((.80, .52, .30))):      # almond between the measured corners: points (nu*nv, 3), u along, v up
    a, b = MK['innL'], MK['outL']; ax = b - a; L = np.linalg.norm(ax); ax = ax / L; n = n - ax * (n @ ax); n /= np.linalg.norm(n); up = np.cross(n, ax); up *= np.sign(up[2]); U, W = np.meshgrid(np.linspace(-1, 1, 61), np.linspace(-1, 1, 41), indexing='ij'); h = np.where(W > 0, .0064, .0070) * (1 - U ** 2) ** .72
    p = (a + b) / 2 + ax * (U * L * .52)[..., None] + up * (W * h)[..., None] + n * (.0012 + .0042 * (1 - U ** 2) * (1 - (W * .8) ** 2))[..., None]; return p.reshape(-1, 3) * [1, y, 1], np.stack([U.ravel() * L * .52, (W * h).ravel(), W.ravel(), U.ravel()], 1)
NG = np.array([(0, .001, .002, .005), (.05, .003, .007, .018), (.12, .010, .028, .066), (.25, .040, .115, .225), (.45, .19, .40, .60), (.75, .55, .82, .95), (1, .80, .95, 1.)])
def night(c): l = c @ [.35, .45, .20]; return np.stack([np.interp(l, NG[:, 0], NG[:, i]) for i in (1, 2, 3)], 1)
