# SPDX-License-Identifier: GPL-3.0-or-later
# Window rows of the bridge front on titanic-bridge-and-crows-nest.jpg (Titanic, April 1912, the sharper print of rms-titanic-3).
# Each row lies on one straight line in space, so photograph and ship are linked by u = (a y + b) / (c y + 1). Three numbers are fitted, the rest is left as difference in feet.
def fit(P):
    n = 3; A = [[0]*4 for _ in range(3)]
    for y, u in P:
        r = [y, 1, -u*y, u]
        for i in range(3):
            for j in range(4): A[i][j] += r[i]*r[j]
    for i in range(3):
        p = max(range(i, 3), key=lambda k: abs(A[k][i])); A[i], A[p] = A[p], A[i]
        for k in range(3):
            if k != i:
                f = A[k][i]/A[i][i]; A[k] = [a-f*b for a, b in zip(A[k], A[i])]
    a, b, c = [A[i][3]/A[i][i] for i in range(3)]
    return lambda u: (u-b)/(a-c*u)
def show(name, model, px, use=None):
    inv = fit([(m, p) for i, (m, p) in enumerate(zip(model, px)) if use is None or i in use]); r = [inv(p) for p in px]
    print(name); print('  model', *('%7.2f' % m for m in model)); print('  photo', *('%7.2f' % v for v in r)); print('  diff ', *('%7.2f' % (v-m) for v, m in zip(r, model))); return inv
if __name__ == '__main__':
    sh = [(634.9,26.2),(668.7,24.2),(700.4,23.7),(732.2,24.4),(765.1,25.1),(798.6,24.8),(831.2,23.5),(862.4,23.2),(893,21.4)]
    Y = [12.5-3.125*i for i in range(9)]
    inv = show('shelter windows, centres', Y, [c for c, w in sh]); print('  width', *('%7.2f' % abs(inv(c-w/2)-inv(c+w/2)) for c, w in sh))
    a = [(428.7,24.3),(489.8,22.8),(569.2,24.5),(607.7,24.2),(660,24),(738,25.6),(790.1,23.7),(825.1,18.8),(904,23),(963.4,22.3)]
    YA = [25.9,20.1,12.55,8.8,3.6,-3.6,-8.8,-12.55,-20.1,-25.9]
    inv = show('A deck front, centres (3.6, -12.55 and -20.1 partly hidden, read by eye)', YA, [c for c, w in a], {0,1,2,3,5,6,9}); print('  width', *('%7.2f' % abs(inv(c-w/2)-inv(c+w/2)) for c, w in a))
