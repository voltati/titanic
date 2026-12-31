# SPDX-License-Identifier: GPL-3.0-or-later
# Skin gate for a joined release. usage: python3 -I parts/release/skin-gate.py <skin dir>   The folder comes from parts/hull/work/skin/joined.sh.
# Same limits as parts/hull/work/skin/gate.py: 0.01 ft in full, 0.1 ft in light. Two known faults are let through by mesh, place and size.
# Accepted by the captain on 31 Dec 2026. Anything else, or the same place standing out further, fails.
import csv, sys
KNOWN = [('plain-S1-C-wall', 117.7, -38.8, 77.5, 0.018), ('plain-S7-C-wall', 784.3, -40.3, 74.0, 0.0135)]
bad = 0
for name, limit in (('full-wrong', 0.01), ('light-above', 0.1)):
    rows = list(csv.DictReader(open(sys.argv[1] + '/' + name + '.csv'))); new = {}; known = 0
    for r in rows:
        ft, p = float(r['ft']), [float(r[c]) for c in 'xyz']
        if ft <= limit: continue
        if any(r['part'] == m and ft <= most and max(abs(p[0] - x), abs(p[1] - y), abs(p[2] - z)) < 0.3 for m, x, y, z, most in KNOWN): known += 1; continue
        k = (r['part'], round(p[0], 1), round(p[1], 1), round(p[2], 1)); new[k] = max(ft, new.get(k, 0)); bad += 1
    print(name, 'rows', len(rows), 'known faces', known, 'new', {' '.join(map(str, k)): round(v, 3) for k, v in new.items()} or 'none')
print('FAIL' if bad else 'PASS', 'skin, faces over the limit and not known:', bad); sys.exit(bad > 0)
