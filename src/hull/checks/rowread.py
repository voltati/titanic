# SPDX-License-Identifier: GPL-3.0-or-later
# Finds windows along a row in a photograph. Averages the grey over a band that follows a polyline and lists the dark runs.
#   python3 rowread.py IMAGE HALFHEIGHT "x,y x,y ..." [threshold 0..1, share of the way from the wall to the darkest]
# Prints centre, width (at half depth) and, by a second pass across the row, top and foot of each window, all in photograph pixels.
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('L'); hh = float(sys.argv[2]); P = [tuple(map(float, p.split(','))) for p in sys.argv[3].split()]; T = float(sys.argv[4]) if len(sys.argv) > 4 else .5
P.sort(); W, H = im.size; px = im.load(); K = 4
def yat(x):
    for a, b in zip(P, P[1:]):
        if a[0] <= x <= b[0]: return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])
    return P[-1][1]
def g(x, y):
    x0, y0 = int(x), int(y); fx, fy = x - x0, y - y0
    if not (0 <= x0 < W - 1 and 0 <= y0 < H - 1): return 255
    return (px[x0, y0] * (1 - fx) + px[x0 + 1, y0] * fx) * (1 - fy) + (px[x0, y0 + 1] * (1 - fx) + px[x0 + 1, y0 + 1] * fx) * fy
xs = [P[0][0] + i / K for i in range(int((P[-1][0] - P[0][0]) * K))]; n = max(3, int(2 * hh))
v = [sum(g(x, yat(x) - hh + 2 * hh * j / (n - 1)) for j in range(n)) / n for x in xs]
R = 40 * K; out = []; i = 0
wall = [sorted(v[max(0, i - R):i + R])[int(.85 * len(v[max(0, i - R):i + R]))] for i in range(0, len(v))]
d = [w - a for w, a in zip(wall, v)]
while i < len(d):
    if d[i] > 18:
        j = i
        while j < len(d) and d[j] > 9: j += 1
        m = max(d[i:j]); k = [q for q in range(i, j) if d[q] >= T * m]; a, b = k[0], k[-1]
        fa = a - (d[a] - T * m) / max(1e-6, d[a] - d[a - 1]) if a else a; fb = b + (d[b] - T * m) / max(1e-6, d[b] - d[b + 1]) if b + 1 < len(d) else b
        c = xs[0] + (fa + fb) / 2 / K; w = (fb - fa) / K
        ys = [yat(c) - 3 * hh + q / K for q in range(int(6 * hh * K))]; u = [sum(g(c + e * w / 4, y) for e in (-1, 0, 1)) / 3 for y in ys]; mid = len(u) // 2; lo = sum(u[mid - 6:mid + 6]) / 12; lv = lo + (wall[(a + b) // 2] - lo) * .5
        p = mid
        while p > 0 and u[p] < lv: p -= 1
        q = mid
        while q < len(u) - 1 and u[q] < lv: q += 1
        out.append((c, w, ys[p], ys[q], m)); i = j
    i += 1
for o in out: print('%.1f %.1f %.1f %.1f %.0f' % o)
