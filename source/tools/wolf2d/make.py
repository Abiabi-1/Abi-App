# make.py <downloaded wolf picture.png> <out.webp> : turns the one painted wolf head into the sheet that script-274 plays.
# The picture itself is not in this folder: Vecteezy 76469582 (Abdullah AL Mamun), free licence with credit, must not be shared as a file.
# Cells (640 each, side by side): 0 head without the light trails, eyes shut and lower jaw cut away; 1 lower jaw; 2 maps: red = open eyes, green = how much a hair sways, blue = nearness.
import sys, numpy as np, cv2
N = 980; C = 640
a = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED); assert a is not None and a.shape[2] == 4, 'a PNG with a clear background is needed'
a = cv2.resize(a, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32); b, g, r, al = [a[..., i] for i in range(4)]
Y, X = np.mgrid[0:N, 0:N].astype(np.float32); k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
ell = lambda cx, cy, rx, ry: ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 < 1
def poly(p): m = np.zeros((N, N), np.uint8); cv2.fillPoly(m, [np.array(p, np.int32)], 255); return m
blur = lambda m, s: cv2.GaussianBlur(m, (0, 0), s)
# the light of the eyes is blue-green on grey fur: the red channel is the fur without it
cy = np.clip(np.minimum(g, b) - r, 0, 255) * (al > 40); eyes = ell(385, 478, 40, 34) | ell(593, 478, 40, 34); core = eyes & ((cy > 95) | (r > 150))
trail = (cy > 70) & ~core & ~(ell(385, 485, 62, 50) & (cy < 150)) & ~(ell(593, 485, 62, 50) & (cy < 150)); trail = cv2.dilate(trail.astype(np.uint8), k(11)) > 0; trail |= (al > 20) & ((X < 190) & (Y > 300) & (Y < 392) & (r + g + b > 330) | (X > 770) & (Y > 280) & (Y < 372) & (r + g + b > 330)); trail &= ~cv2.dilate(core.astype(np.uint8), k(3)).astype(bool)
solid = (al > 200) & ~trail; head = cv2.morphologyEx(solid.astype(np.uint8), cv2.MORPH_CLOSE, k(33)); q, _ = cv2.findContours(head, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(head, q, -1, 1, -1)
# black ring and shield behind the head: drop what is flat black and lies outside the fur
grey = np.where(al > 0, r, 0).astype(np.uint8); fur = cv2.morphologyEx(((grey > 30) & (al > 120) & ~trail).astype(np.uint8), cv2.MORPH_CLOSE, k(29)); n, lab, st, _ = cv2.connectedComponentsWithStats(fur); big = lab == 1 + np.argmax(st[1:, 4])
keep = cv2.dilate(big.astype(np.uint8), k(7)); extra = cv2.dilate(((grey > 30) & (al > 120) & ~trail).astype(np.uint8), k(7)); keep = np.maximum(keep, extra); q, _ = cv2.findContours(cv2.morphologyEx(keep, cv2.MORPH_CLOSE, k(13)), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); inner = np.zeros((N, N), np.uint8); cv2.drawContours(inner, q, -1, 1, -1); keep = np.maximum(keep, cv2.erode(inner, k(9)))
n, lab, st, _ = cv2.connectedComponentsWithStats(keep); keep *= np.isin(lab, [i for i in range(1, n) if st[i, 4] > 500]).astype(np.uint8)
alpha = np.where(trail & (head == 0), 0, al) * blur(keep.astype(np.float32), 1.0); alpha = np.where(trail & (head > 0), 255, alpha)
fill = cv2.inpaint(grey, ((trail | cv2.dilate(core.astype(np.uint8), k(9)).astype(bool)) & (head > 0)).astype(np.uint8) * 255, 6, cv2.INPAINT_TELEA).astype(np.float32)
# shut eyes: a dark lid with one bright lower edge
lid = np.zeros((N, N), np.float32); line = lid.copy()
for s, cx in ((1, 385), (-1, 593)):
    p = np.array([(cx - 34 * s, 462), (cx - 14 * s, 480), (cx + 8 * s, 492), (cx + 30 * s, 494)], np.int32); cv2.polylines(line, [p], False, 1, 5, cv2.LINE_AA); q = p + [0, 7]; cv2.polylines(lid, [q], False, 1, 3, cv2.LINE_AA)
fill = fill * (1 - line * .95) + 8 * line; fill = np.maximum(fill, lid * 82)
# lower jaw: lower teeth, tongue edge, lip and chin; the mouth behind it is black
jaw = poly([(436, 778), (452, 742), (470, 790), (506, 790), (528, 742), (548, 772), (560, 812), (556, 850), (540, 872), (520, 868), (505, 900), (488, 908), (470, 892), (452, 872), (436, 868), (420, 846), (418, 806)]).astype(np.float32) / 255
mouth = poly([(436, 716), (548, 716), (552, 770), (545, 815), (438, 815), (430, 770)]).astype(np.float32) / 255
js = blur(jaw, 1.2); under = fill.copy(); hole = blur(cv2.dilate(jaw, k(5)), 2.); under = under * (1 - hole) + hole * (9 + 14 * np.clip((Y - 830) / 60, 0, 1) * (.5 + .5 * np.sin(X * .33 + Y * .10)))
al0 = alpha * (1 - hole * np.clip((Y - 842) / 26, 0, 1)); al0 *= 1 - np.clip((Y - 838) / 12, 0, 1) * (X > 395) * (X < 585); al1 = alpha * js
# maps
ey = np.clip((cy * core + (r > 150) * core * 255), 0, 255); ey = np.where(core, np.clip(110 + r * .57, 0, 255), 0).astype(np.float32); ey = blur(ey, .8)
d = cv2.distanceTransform((alpha > 128).astype(np.uint8), cv2.DIST_L2, 5); cx, cyy = 489, 520; rr = np.hypot((X - cx) / 330, (Y - cyy) / 330); sway = np.clip((rr - .62) / .55, 0, 1) ** 1.3; top = np.clip((250 - Y) / 150, 0, 1) * (np.abs(X - 490) < 190); sway = np.maximum(sway, top); ear = np.maximum(np.exp(-(((X - 270) / 85) ** 2 + ((Y - 235) / 110) ** 2) ** 2), np.exp(-(((X - 705) / 80) ** 2 + ((Y - 235) / 110) ** 2) ** 2)); sway = blur((sway * (1 - .85 * ear)).astype(np.float32), 9)
near = np.exp(-((X - 489) / 150) ** 2 - ((Y - 650) / 150) ** 2) * .85 + .30 * np.exp(-((X - 489) / 260) ** 2 - ((Y - 520) / 260) ** 2); near = blur(np.clip(near, 0, 1).astype(np.float32), 6)
rs = lambda m: cv2.resize(m.astype(np.float32), (C, C), interpolation=cv2.INTER_AREA)
out = np.zeros((C, C * 3, 4), np.uint8)
for i, (m, q) in enumerate(((under, al0), (fill, al1))): q = rs(q); m = rs(m); out[:, i * C:i * C + C] = np.dstack([m, m, m, q]).clip(0, 255)
out[:, 2 * C:] = np.dstack([rs(near * 255), rs(sway * 255), rs(ey), np.full((C, C), 255)]).clip(0, 255)
cv2.imwrite(sys.argv[2], out, [cv2.IMWRITE_WEBP_QUALITY, 90]); print(sys.argv[2], out.shape)
