# Renders every pose of the wolf into one sheet: python render.py <outdir> [part/parts]   then: python render.py <outdir> sheet <file.webp>
# Cells (224 px, 8 per row), in the order the shader of script-274 expects them.
import sys, os
from PIL import Image
OUT = sys.argv[1]; CELL, COLS = 224, 8
HY, HU, BY, BU = (-28, -14, 0, 14, 28), (-14, 1, 16), (-34, -17, 0, 17, 34), (0, 18)
J = [('head', 'g', y, u) for u in HU for y in HY] + [('head', 'y', m) for m in (.3, .65, 1.)] + [('head', 'h', t) for t in (.35, .7, 1.)] + [('head', 's')] + [('head', 'z', a) for a in (.5, 1)]      # 0-14 gaze, 15-17 yawn, 18-20 howl, 21 snarl, 22-23 falling asleep
J += [('body', 'g', y, u) for u in BU for y in BY] + [('body', 'h', t) for t in (.35, .7, 1.)] + [('body', 's')] + [('lie', 0), ('lie', 1)] + [('run', i / 12) for i in range(12)] + [('body', 'y', m) for m in (.4, 1.)]                                    # 24-33 gaze, 34-36 howl, 37 snarl, 38-39 asleep (39 under snow), 40-51 run, 52-53 yawn
def main():
    from scene import Scene, pose; from poses import prowl, lie, run
    only = [int(i) for i in sys.argv[3].split(',')] if len(sys.argv) > 3 else None; a, b = map(int, sys.argv[2].split('/')); S = Scene(110000, (CELL * 2, CELL * 2), 36)
    H = ((1.72, 0, .76), (.45, 0, .735), None, dict(lens=68)); B = ((1.50, -.40, .80), (.20, 0, .435), None, dict(lens=41)); L = ((1.85, -1.45, .72), (.21, 0, .14), None, dict(lens=53)); R = ((1.55, -2.7, .80), (.045, 0, .47), 1.98, {})
    up = lambda c, d: ((c[0][0], c[0][1], c[0][2] + d), (c[1][0], c[1][1], c[1][2] + d)) + c[2:]      # the camera rises with a howl; the shader moves the picture back (hq)
    for i, j in enumerate(J):
        if i % b != a or only and i not in only: continue
        cam, k = {'head': H, 'body': B, 'lie': L, 'run': R}[j[0]], {}
        if j[0] == 'run': M = pose(run(j[1])); k['wind'] = (-.022, 0, .006)
        elif j[0] == 'lie': M, k['world'] = lie(); k.update(lid=1, snow=j[1] * .8)
        elif j[1] == 'g': M = pose(prowl(j[2], j[3])); k['gaze'] = (np.radians(j[2] * .35), np.radians(j[3] * .3))
        elif j[1] == 'y': M = pose(prowl(0, 10 * j[2], j[2], snarl=j[2] * .8)); k['lid'] = min(1, j[2] * 1.15)
        elif j[1] == 'h': M = pose(prowl(0, 0, .35 * j[2], howl=j[2] * (.72 if j[0] == 'head' else 1))); k['lid'] = min(1, j[2] * 1.3); cam = up(cam, j[2] * (.09 if j[0] == 'head' else .17)); cam = cam[:3] + (dict(lens=cam[3]['lens'] * (1 - .28 * j[2])),)
        elif j[1] == 's': M = pose(prowl(0, -4, .62, snarl=1))
        else: M = pose(prowl(0, -16 * j[2], 0, snarl=.4 * j[2])); k['lid'] = j[2]
        S.set(M, **k); [setattr(S.lights[q].data, 'energy', 3.5 * (1.7 if j[0] in ('run', 'lie') else 1)) for q in ('rimL', 'rimR')]; S.look(*cam[:3], **cam[3]); S.shot('%s/c%02d.png' % (OUT, i), (CELL, CELL)); print('cell', i, flush=True)
def sheet(f):
    rows = -(-len(J) // COLS); o = Image.new('RGBA', (COLS * CELL, rows * CELL))
    for i in range(len(J)):
        p = '%s/c%02d.png' % (OUT, i)
        if os.path.exists(p): o.paste(Image.open(p), (i % COLS * CELL, i // COLS * CELL))
    o.save(f, quality=86, method=6, alpha_quality=88) if f.endswith('webp') else o.save(f); print(o.size, os.path.getsize(f))
if __name__ == '__main__':
    import numpy as np
    sheet(sys.argv[3]) if sys.argv[2] == 'sheet' else main()
