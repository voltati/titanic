# SPDX-License-Identifier: GPL-3.0-or-later
"""Takes one stray ceiling lamp out of the joined copy of plain-S6-D. Plain r9d hangs it at X 713.5, Y -0.35 inside the finished second class landing, which has its own two lamps.
usage: python3 -I lamp-out.py <rooms/input>     Stops if the lamp or its light is not there exactly once."""
import json, struct, sys, pathlib
FT = .3048; LO, HI = (713.0, -.8, 65.8), (714.0, .1, 66.2); LIGHT = [217.484, -0.106, 20.05, 150]
inp = pathlib.Path(sys.argv[1]); gone = 0
SIZE = {5121: ('B', 1), 5123: ('H', 2), 5125: ('I', 4)}
for form in ('full', 'light'):
    f = next(inp.rglob(f'plain-S6-D-{form}.glb')); b = bytearray(f.read_bytes()); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n]); base = 28 + n; cut = 0
    for node in j['nodes']:
        if 'mesh' not in node or '-lamp' not in node.get('name', ''): continue
        if any(k in node for k in ('matrix', 'rotation', 'scale')): sys.exit('STOP ' + node['name'] + ' has a turn or a scale')
        T = node.get('translation', [0, 0, 0])
        for p in j['meshes'][node['mesh']]['primitives']:
            a = j['accessors'][p['attributes']['POSITION']]; v = j['bufferViews'][a['bufferView']]
            if a['componentType'] != 5126 or 'indices' not in p: sys.exit('STOP other number format in ' + node['name'])
            o = base + v.get('byteOffset', 0) + a.get('byteOffset', 0); step = v.get('byteStride', 12)
            c = j['accessors'][p['indices']]; w = j['bufferViews'][c['bufferView']]; k, s = SIZE[c['componentType']]; q = base + w.get('byteOffset', 0) + c.get('byteOffset', 0)
            def inside(i):
                x, y, z = (e + t for e, t in zip(struct.unpack_from('<3f', b, o + i * step), T)); r = (x / FT, -z / FT, y / FT)
                return all(l <= e <= h for l, e, h in zip(LO, r, HI))
            keep = []
            for t in range(0, c['count'], 3):
                ids = struct.unpack_from('<3' + k, b, q + t * s)
                if all(map(inside, ids)): cut += 1
                else: keep += ids
            if len(keep) < c['count']:
                if sum(x.get('indices') == p['indices'] for y in j['meshes'] for x in y['primitives']) != 1 or not keep: sys.exit('STOP shared or emptied index list in ' + node['name'])
                struct.pack_into(f'<{len(keep)}{k}', b, q, *keep); c['count'] = len(keep)
                for e in ('min', 'max'):
                    if e in c: c[e] = [(min if e == 'min' else max)(keep)]
    print(' stray lamp, plain-S6-D', form, cut, 'triangles out'); gone += cut
    if cut:   # the triangles leave the index list, the JSON keeps its length with spaces
        t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode()
        if len(t) > n: sys.exit('STOP the JSON grew')
        b[20:20 + n] = t.ljust(n); f.write_bytes(b)
m = next(inp.rglob('plain-manifest.json')); d = json.loads(m.read_text())
if gone != 72 or d['lights'].count(LIGHT) != 1: sys.exit(f'STOP {gone} triangles instead of 72, light {d["lights"].count(LIGHT)} times')
d['lights'].remove(LIGHT); m.write_text(json.dumps(d, separators=(',', ':'))); print(' its light is out,', len(d['lights']), 'plain lamps left')
