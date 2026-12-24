# Poses of the wolf. A = {bone: (pitch, yaw, roll)} in degrees; pitch > 0 lifts the front of a bone, so a leg swings forward with pitch > 0.
from wolf import *
JAW = 12
def mix(a, b, t): return {k: tuple(np.array((tuple(a.get(k, (0,))) + (0, 0, 0))[:3], float) * (1 - t) + np.array((tuple(b.get(k, (0,))) + (0, 0, 0))[:3], float) * t) for k in set(a) | set(b)}
def key(K, u):                                # smooth cyclic keys [(time, value)...]
    n = len(K); u = u % 1
    for i in range(n):
        a, b = K[i], K[(i + 1) % n]; e = b[0] + (1 if i == n - 1 else 0); x = u + (1 if u < a[0] else 0)
        if a[0] <= x <= e: p, q = K[i - 1][1], K[(i + 2) % n][1]; t = (x - a[0]) / (e - a[0]); return .5 * (2 * a[1] + (b[1] - p) * t + (2 * p - 5 * a[1] + 4 * b[1] - q) * t * t + (3 * a[1] - p - 3 * b[1] + q) * t ** 3)
    return K[0][1]
def leg_f(u): return key([(0, 46), (.16, 30), (.32, -10), (.46, -44), (.62, -40), (.80, 8), (.92, 44)], u), key([(0, 10), (.16, 0), (.32, 0), (.46, -6), (.62, -88), (.80, -92), (.92, -28)], u), key([(0, -10), (.16, 10), (.32, 22), (.46, -10), (.62, -72), (.80, -58), (.92, -20)], u)
def leg_h(u): return key([(0, 44), (.16, 26), (.32, -14), (.46, -46), (.62, -30), (.80, 26), (.92, 50)], u), key([(0, 0), (.16, 0), (.32, 8), (.46, 24), (.62, -30), (.80, -34), (.92, -12)], u), key([(0, -8), (.16, 4), (.32, 4), (.46, -26), (.62, 22), (.80, 34), (.92, 6)], u)
def run(u, lean=0):                           # one gallop stride, u 0..1: hind pair pushes, stretched flight, front pair, gathered flight
    A = {'jaw': (JAW - 7, 0, 0)}; s = math.sin(2 * math.pi * (u + .08)); c = math.cos(2 * math.pi * (u + .08))
    A['spine'] = (-9 * s, 0, 0); A['chest'] = (-9 * s, 0, 0); A['pelvis'] = (-16 * s - 4, 0, 0); A['neck'] = (-20 + 9 * s, 0, 0); A['neck2'] = (-14 + 5 * s, 0, 0); A['head'] = (24 + 4 * s, 0, 0)
    for S, o in (('L', .0), ('R', .11)):
        a, b, w = leg_f(u + .42 + o); A['sca' + S] = (a * .30, 0, 0); A['hum' + S] = (a * .72, 0, 0); A['rad' + S] = (-b, 0, 0); A['pas' + S] = (w, 0, 0); A['toe' + S] = (-w * .4 - 14, 0, 0)
        a, b, w = leg_h(u + .92 + o); A['fem' + S] = (a, 0, 0); A['tib' + S] = (b, 0, 0); A['met' + S] = (w, 0, 0); A['hto' + S] = (-10, 0, 0)
    for i, n in enumerate(('tail1', 'tail2', 'tail3')): A[n] = ((-46, -22, -12)[i] + 9 * math.sin(2 * math.pi * (u + .1 - i * .14)), 5 * math.sin(2 * math.pi * u - i), 0)
    for S in 'LR': A['ear' + S] = (24, 0, 0)
    return A
def howl(t):
    A = {'jaw': (JAW - 26 * t, 0, 0), 'neck': (26 * t, 0, 0), 'neck2': (22 * t, 0, 0), 'head': (20 * t, 0, 0), 'chest': (4 * t, 0, 0), 'tail1': (4 * t, 0, 0)}
    for S in 'LR': A['ear' + S] = (30 * t, 0, 0)
    return pose(A), None
def lie():                                    # asleep, curled up: the body makes a ring, nose under the tail
    A = {'jaw': (JAW, 0, 0), 'spine': (0, 34, 0), 'chest': (-4, 44, 0), 'neck': (-40, 42, 0), 'neck2': (-20, 26, 0), 'head': (44, 12, -6), 'pelvis': (4, -44, 0), 'tail1': (-14, -58, 0), 'tail2': (-44, -40, 0), 'tail3': (-30, -34, 0)}
    for S, y in (('L', 1), ('R', -1)): A['sca' + S] = (12, 0, 0); A['hum' + S] = (-20, 0, -6 * y); A['rad' + S] = (-70, 0, 0); A['pas' + S] = (-8, 0, 0); A['toe' + S] = (-4, 0, 0); A['fem' + S] = (44, 0, 10 * y); A['tib' + S] = (-66, 0, 0); A['met' + S] = (94, 0, 0); A['hto' + S] = (-6, 0, 0); A['ear' + S] = (16, 0, 0)
    w = np.eye(4); w[2, 3] = -.41; return pose(A), w

def prowl(yaw=0, up=0, mouth=.16, ear=0, howl=0, snarl=0):   # stands over the ice, head low; yaw / up = where the head looks (degrees); mouth 0..1
    h = howl; A = {'jaw': (JAW - 36 * mouth - 18 * h, 0, 0), 'chest': (-5 + 6 * h, yaw * .06, 0), 'spine': (1, 0, 0), 'neck': (-34 + up * .25 + 54 * h, yaw * .22, 0), 'neck2': (-26 + up * .25 + 48 * h, yaw * .30, yaw * .05), 'head': (52 + up * .5 - 14 * h, yaw * .48, yaw * .10), 'tail1': (-6, 16, 0), 'tail2': (-8, 14, 0), 'tail3': (-10, 10, 0)}
    A.update({'scaL': (-6, 0, 0), 'humL': (-14, 0, 5), 'radL': (2, 0, 0), 'pasL': (12, 0, 0), 'toeL': (0, 0, 0), 'scaR': (16, 0, 0), 'humR': (24, 0, -4), 'radR': (-20, 0, 0), 'pasR': (-20, 0, 0), 'toeR': (4, 0, 0), 'femL': (-10, 0, 5), 'tibL': (0, 0, 0), 'metL': (-4, 0, 0), 'htoL': (12, 0, 0), 'femR': (14, 0, -5), 'tibR': (-6, 0, 0), 'metR': (-6, 0, 0), 'htoR': (-2, 0, 0)})
    for S in 'LR': A['ear' + S] = (18 * h + 26 * snarl - 6 * ear, 0, 0)
    return A
