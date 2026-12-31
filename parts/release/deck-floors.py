# SPDX-License-Identifier: GPL-3.0-or-later
# Join step: interior floors must not lie on the open decks. usage: python3 -I deck-floors.py <joined dir>
# In every non-hull zone, full and light, an upward face 0..0.15 ft over hull planking (0..0.2 over deck plate)
# is removed where the first thing overhead is not a plain or room surface (open sky or a hull ceiling).
# Mixed triangles are split until the edge is under 0.6 ft. Collision is not touched.
# The ship is done in two halves, by the middle of each room zone, side by side: 0.58 and 0.42 GB. In one piece it took 1.48 GB, the limit is 1.5.
# SHARD=0/2 or 1/2 with check runs one half only, each in its own slot.
import json, struct, sys, os, collections, gc, math, subprocess
gc.disable()
import time
T0 = time.time()
FT = .3048; CELL = 1.0
pub = sys.argv[1] + '/public'
XMIN = float(os.environ.get('XMIN', 0))  # check only the ship aft of this X
CHECK = len(sys.argv) > 2  # deck-floors.py <joined dir> check: write nothing, fail if floors are left
SHARD = os.environ.get('SHARD')
if not SHARD:
    outs = [subprocess.Popen([sys.executable, '-I', os.path.abspath(__file__), *sys.argv[1:]], env={**os.environ, 'SHARD': '%d/2' % i}, stdout=subprocess.PIPE, text=True) for i in range(2)]
    text = [o.communicate()[0] for o in outs]
    if any(o.returncode not in (0, 1) or (o.returncode and not CHECK) for o in outs): sys.exit('a half failed, nothing was written')
    new = [pub + '/ship/' + f for f in os.listdir(pub + '/ship') if f.endswith('.cut')]
    for f in new: os.replace(f, f[:-4])  # both halves read the uncut files
    rows = [l.split() for t in text for l in t.splitlines() if l.startswith('  ') and ' full ' in l and 'left piece' not in l]
    print('deck floors: %d files in %d zones, removed sq ft full %d light %d' % (len(new), len(rows), sum(int(r[2]) for r in rows), sum(int(r[4]) for r in rows)))
    print(*text, sep='', end='')
    sys.exit(max(o.returncode for o in outs))
M = json.load(open(pub + '/ship-manifest.json'))
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
I4 = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]

def load(path):
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]
    return json.loads(d[20:20 + n]), bytearray(d[28 + n:])
def read(j, blob, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; f = '<' + CT[a['componentType']] * NC[a['type']]
    step = v.get('byteStride', struct.calcsize(f)); s = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return [struct.unpack_from(f, blob, s + q * step) for q in range(a['count'])]
def mul(a, b): return [sum(a[r + 4*s] * b[4*c + s] for s in range(4)) for c in range(4) for r in range(4)]
def local(n):
    if 'matrix' in n: return n['matrix']
    x, y, z, w = n.get('rotation', [0,0,0,1]); s = n.get('scale', [1,1,1]); t = n.get('translation', [0,0,0])
    R = [1-2*(y*y+z*z), 2*(x*y+z*w), 2*(x*z-y*w), 2*(x*y-z*w), 1-2*(x*x+z*z), 2*(y*z+x*w), 2*(x*z+y*w), 2*(y*z-x*w), 1-2*(x*x+y*y)]
    return [R[0]*s[0], R[1]*s[0], R[2]*s[0], 0, R[3]*s[1], R[4]*s[1], R[5]*s[1], 0, R[6]*s[2], R[7]*s[2], R[8]*s[2], 0, t[0], t[1], t[2], 1]
def nodes(j):
    def walk(i, m):
        n = j['nodes'][i]; m = mul(m, local(n))
        if 'mesh' in n: yield i, m
        for c in n.get('children', []): yield from walk(c, m)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: yield from walk(r, I4)
def ship(m, p):  # ship feet: x aft, y starboard, z up
    q = [(m[k]*p[0] + m[k+4]*p[1] + m[k+8]*p[2] + m[k+12]) / FT for k in range(3)]
    return (q[0], -q[2], q[1])
def faces(j, blob):
    for ni, m in nodes(j):
        for pi, p in enumerate(j['meshes'][j['nodes'][ni]['mesh']]['primitives']):
            pos = [ship(m, q) for q in read(j, blob, p['attributes']['POSITION'])]
            ids = [a[0] for a in read(j, blob, p['indices'])] if 'indices' in p else range(len(pos))
            mat = j['materials'][p['material']].get('name', '') if 'material' in p else ''
            for t in range(0, len(ids), 3):
                if XMIN and max(pos[ids[t+k]][0] for k in range(3)) < XMIN: continue
                yield ni, pi, mat, (pos[ids[t]], pos[ids[t+1]], pos[ids[t+2]]), (ids[t], ids[t+1], ids[t+2])
def cells(v):
    for i in range(int(min(p[0] for p in v) // CELL), int(max(p[0] for p in v) // CELL) + 1):
        for k in range(int(min(p[1] for p in v) // CELL), int(max(p[1] for p in v) // CELL) + 1): yield i, k
def height(v, x, y):
    (ax,ay,az), (bx,by,bz), (cx,cy,cz) = v
    d = (by-cy)*(ax-cx) + (cx-bx)*(ay-cy)
    if abs(d) < 1e-6: return None
    u = ((by-cy)*(x-cx) + (cx-bx)*(y-cy)) / d; w = ((cy-ay)*(x-cx) + (ax-cx)*(y-cy)) / d
    if u < -1e-6 or w < -1e-6 or u + w > 1 + 1e-6: return None
    return u*az + w*bz + (1-u-w)*cz
def up(v):  # ship (x, y, z) is a proper rotation of glTF space, so winding is kept
    a, b, c = v
    e = [b[i]-a[i] for i in range(3)]; f = [c[i]-a[i] for i in range(3)]
    n = (e[1]*f[2]-e[2]*f[1], e[2]*f[0]-e[0]*f[2], e[0]*f[1]-e[1]*f[0])
    l = (n[0]**2 + n[1]**2 + n[2]**2) ** .5
    return l > 1e-9 and n[2] / l > .7

def lower(zid): return zid.startswith('ddeck') or zid.split('-')[-1] in ('D', 'E', 'F', 'G', 'orlop', 'tank')  # no open deck below C
def middle(z): return (z['bounds'][0][0] + z['bounds'][1][0]) / 2 / FT
part, parts = map(int, SHARD.split('/')); HALF = 455
rooms = [z for z in M['zones'] if not z['id'].startswith('hull-') and not lower(z['id']) and (middle(z) > HALF) == part]
if parts != 2: sys.exit('SHARD must be 0/2 or 1/2')
X0, X1 = min(z['bounds'][0][0] for z in rooms) - 1, max(z['bounds'][1][0] for z in rooms) + 1
beside = [z for z in M['zones'] if z['bounds'][0][0] <= X1 and z['bounds'][1][0] >= X0]
hulls = [z for z in beside if z['id'].startswith('hull-')]
deck = collections.defaultdict(list)
for z in hulls:
    j, blob = load(pub + '/' + z['full'])
    for _, _, mat, v, _ in faces(j, blob):
        if mat in ('planking', 'deck plate') and up(v):
            r = (v, .15 if mat == 'planking' else .2)
            for c in cells(v): deck[c].append(r)
def support(p):
    x, y, z = p
    for v, top in deck.get((int(x // CELL), int(y // CELL)), ()):
        h = height(v, x, y)
        if h is not None and -.02 <= z - h <= top: return True
    return False
# Plain floor also runs past the edge of the hull deck, with nothing of the hull right under it:
#   A deck aft, outside the rail, over B deck. A deck sides, up to 1 ft outside the plating (a red line from off the ship).
#   Boat Deck forward, ahead of the curved bridge front, over the open A deck.
# (name, x, |y|, z)
PAST = (('aft', (680, 740), (0, 60), (83.8, 85.3)), ('side', (300, 680), (46.9, 60), (81.8, 85.3)), ('front', (184, 196), (10, 60), (94.5, 97.5)))
def past(p):
    for n, x, y, z in PAST:
        if x[0] <= p[0] <= x[1] and y[0] <= abs(p[1]) <= y[1] and z[0] <= p[2] <= z[1]: return n
def near_past(v):
    q = [(min(p[k] for p in v), max(p[k] for p in v)) for k in range(3)]; far = max(-q[1][0], q[1][1])
    return any(q[0][1] >= x[0] and q[0][0] <= x[1] and far >= y[0] and q[2][1] >= z[0] and q[2][0] <= z[1] for _, x, y, z in PAST)
under = collections.defaultdict(list)
for z in hulls:
    if lower(z['id']): continue
    j, blob = load(pub + '/' + z['full'])
    for _, _, _, v, _ in faces(j, blob):
        w = [(p[0], p[1], p[2] + d) for p in v for d in (-.4, .4)]
        if near_past(w):
            for c in cells(v): under[c].append(v)
# The after end of A deck as the hull has it since release 8: (x, |y|) along the edge, port and starboard. Plain floor beyond it goes, whatever lies under it.
def arc(cx, cy, r, a, b): return [(cx + r * math.cos(math.radians(a + (b - a) * i / 8)), cy + r * math.sin(math.radians(a + (b - a) * i / 8))) for i in range(9)]
EDGE = [(686, 0), (686, 32), (695.7, 32), (695.7, 24.5), (707.5, 24.5), (707.5, 11.6)] + arc(708.7, 11.6, 1.2, 180, 270) + arc(732.7, 8.6, 1.8, 90, 0) + [(734.5, 0)]
def beyond(x, y):
    odd = False
    for (ax, ay), (bx, by) in zip(EDGE, EDGE[1:] + EDGE[:1]):
        if (ay > y) != (by > y) and x < ax + (y - ay) / (by - ay) * (bx - ax): odd = not odd
    return not odd
def overhang(p):
    x, y, z = p; n = past(p)
    if not n: return False
    if n == 'aft' and x > 686: return beyond(x, abs(y))
    for v in under.get((int(x // CELL), int(y // CELL)), ()):
        h = height(v, x, y)
        if h is not None and -.02 <= z - h <= .3: return False
    # A deck aft only over open B deck or outboard of the B deck rooms. Elsewhere this floor is the only roof of a room
    # (B-survey3 smoking room bar, B-survey4 lavatory, B-survey5 smoking room, B-survey1 after stair).
    if n != 'aft' or abs(y) > 31.6: return True
    for v, top in deck.get((int(x // CELL), int(y // CELL)), ()):
        h = height(v, x, y)
        if top == .15 and h is not None and 8 <= z - h <= 10: return True
    return False
# Places with hull planking whose ceiling is a plain one: that ceiling does not make them a room. (x, y port, y starboard, z)
# Poop front, open to the after well. C deck, second class covered promenade: outside the house wall at |Y| 30 (library) and 24.5 (aft of it).
OPEN = (((774.5, 779.95), -36, 36, (66.5, 69)), ((640, 647.3), -29.5, 29.5, (65, 68)), ((647.3, 694.4), -30.2, 30, (65, 68)),
        ((694.4, 695.3), -30.2, 24.5, (65, 68)), ((695.3, 721.8), -24.5, 24.5, (65, 68)), ((718.9, 721.8), 0, 0, (65, 68)))
def poop(p):
    # C deck, after end of the house in the well: its wall runs from X 721.3, |Y| 20.8 to X 734.3, |Y| 13.5, then across. Floor outside it goes.
    if 721.8 < p[0] < 740 and 65 <= p[2] <= 69 and abs(p[1]) < 30 and (p[0] > 734.2 or abs(p[1]) > 13.4 + (734.3 - p[0]) * .5642): return True
    for i, (x, port, starboard, z) in enumerate(OPEN):
        if x[0] <= p[0] <= x[1] and z[0] <= p[2] <= z[1]:
            if i == 0 and port <= p[1] <= starboard: return True  # the poop front between its walls
            if i and abs(p[1]) <= 46 and (p[1] <= port or p[1] >= starboard): return True  # C deck outside the house
    return False
def samples(v):
    a, b, c = v
    for u, w in ((1/3,1/3), (.9,.05), (.05,.9), (.05,.05), (.475,.475), (.05,.475), (.475,.05)):
        yield tuple(u*a[i] + w*b[i] + (1-u-w)*c[i] for i in range(3))

# Which cells hold a candidate floor, so only the geometry over them is kept in memory.
span = {c: (min(p[2] for v, _ in t for p in v), max(p[2] for v, _ in t for p in v)) for c, t in deck.items()}
need = {}
for z in rooms:
    for form in ('full', 'light'):
        j, blob = load(pub + '/' + z[form])
        for _, _, _, v, _ in faces(j, blob):
            if not up(v): continue
            lo, hi = min(p[2] for p in v), max(p[2] for p in v)
            for c in cells(v):
                if (c in span and hi >= span[c][0] - .02 and lo <= span[c][1] + .2) or near_past(v): need[c] = min(lo, need.get(c, 1e9))
over = collections.defaultdict(list)
for z in beside:
    j, blob = load(pub + '/' + z['full']); room = not z['id'].startswith('hull-')
    for _, _, mat, v, _ in faces(j, blob):
        lo, hi = min(p[2] for p in v), max(p[2] for p in v)
        (ax,ay,_), (bx,by,_), (cx,cy,_) = v
        if abs((by-cy)*(ax-cx) + (cx-bx)*(ay-cy)) < 1e-6: continue
        r = None
        for c in cells(v):
            if c in need and hi > need[c] + .2:
                if r is None: r = (v, room, lo, hi, mat == 'plain' and room and near_past(v) and up(v))
                over[c].append(r)
for c in over: over[c].sort(key=lambda r: r[2])
print('indexed', len(deck), len(over), round(time.time() - T0), 's', file=sys.stderr, flush=True)
memo = {}
def covered(p):
    x, y, z = p[0] + .0013, p[1] + .0017, p[2] + .2
    key = (round(x * 4), round(y * 4), round(z * 4)); x, y, z = key[0] / 4, key[1] / 4, key[2] / 4  # order-independent
    if key not in memo:
        best, room = 1e9, False
        for v, r, lo, hi, a_floor in over.get((int(x // CELL), int(y // CELL)), ()):
            if lo > best: break
            if hi < z: continue
            h = height(v, x, y)
            if h is not None and z < h < best and not (a_floor and overhang((x, y, h))): best, room = h, r  # overhang goes, so it covers nothing
        memo[key] = room
    return memo[key]
# Rooms whose own ceiling is the hull (raised roof): their floor stays. Polygons from the plain room list.
KEEP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'floor-keep.json')))
def kept_room(p):
    x, y, z = p
    for k in KEEP:
        if not k['z'][0] <= z <= k['z'][1]: continue
        odd = False
        for ring in k['rings']:
            for i in range(len(ring)):
                (ax, ay), (bx, by) = ring[i][:2], ring[i-1][:2]
                if (ay > y) != (by > y) and x < ax + (y - ay) / (by - ay) * (bx - ax): odd = not odd
        if odd: return True
    return False
def gone(p): return (support(p) or (plain_face and overhang(p))) and not kept_room(p) and ((plain_face and poop(p)) or not covered(p))

plain_face = False
def global_mat(mat):
    global plain_face
    plain_face = mat == 'plain'
def split(v, bary, kept, out):  # v ship corners, bary their weights in the source triangle
    edges = [sum((v[(i+1)%3][k] - v[i][k])**2 for k in range(2)) for i in range(3)]
    longest = max(edges) ** .5
    if longest <= 4:
        first = None; mixed = False
        for p in samples(v):
            g = gone(p)
            if first is None: first = g
            elif g != first: mixed = True; break
        if not mixed:
            if first: out[0] += area(v); out.append(v)
            else: kept.append(bary)
            return
        if longest <= 1:
            # In the waterway at the ship's side a scrap goes whole: what is left of it would hang past the plate.
            if first or (abs(v[0][1]) > 44 and plain_face and not any(kept_room(p) or covered(p) for p in samples(v))): out[0] += area(v); out.append(v)
            else: kept.append(bary)
            return
    i = edges.index(max(edges)); a, b, c = i, (i+1) % 3, (i+2) % 3
    mid = tuple((v[a][k] + v[b][k]) / 2 for k in range(3)); mb = tuple((bary[a][k] + bary[b][k]) / 2 for k in range(3))
    split((v[a], mid, v[c]), (bary[a], mb, bary[c]), kept, out)
    split((mid, v[b], v[c]), (mb, bary[b], bary[c]), kept, out)
def area(v):
    a, b, c = v
    return abs((b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])) / 2

def add(j, blob, data, ctype, kind, extra):
    while len(blob) % 4: blob.append(0)
    fmt = '<' + CT[ctype] * NC[kind]; size = struct.calcsize(fmt); stride = (size + 3) // 4 * 4
    start = len(blob)
    for row in data: blob.extend(struct.pack(fmt, *row)); blob.extend(b'\0' * (stride - size))
    view = dict(buffer=0, byteOffset=start, byteLength=len(blob) - start)
    if stride != size and kind != 'SCALAR': view['byteStride'] = stride
    j['bufferViews'].append(view)
    j['accessors'].append(dict(bufferView=len(j['bufferViews']) - 1, componentType=ctype, type=kind, count=len(data), **extra))
    return len(j['accessors']) - 1

print('ready', round(time.time() - T0), 's', file=sys.stderr, flush=True)
total = collections.Counter(); bymat = collections.Counter(); files = 0
pieces = []  # (area, width, zone, form, x, y) of floor still to remove, joined where corners meet
def cluster(tris, zid, form):
    top = list(range(len(tris))); at = {}
    def root(i):
        while top[i] != i: top[i] = top[top[i]]; i = top[i]
        return i
    for i, v in enumerate(tris):
        for p in v: top[root(i)] = root(at.setdefault(tuple(round(c * 10) for c in p), i))
    groups = collections.defaultdict(list)
    for i, v in enumerate(tris): groups[root(i)].append(v)
    for g in groups.values():
        a = sum(area(v) for v in g); pts = [p for v in g for p in v]
        long = sum((max(p[k] for p in pts) - min(p[k] for p in pts)) ** 2 for k in range(2)) ** .5
        pieces.append((a, a / max(long, 1e-6), zid, form, pts[0][0], pts[0][1]))
if XMIN and not CHECK: sys.exit('XMIN is for check only')
for z in rooms:
    if lower(z['id']): continue
    for form in ('full', 'light'):
        path = pub + '/' + z[form]; j, blob = load(path)
        work = collections.defaultdict(list); changed = set(); left_here = []
        for ni, pi, mat, v, ids in faces(j, blob):
            whole = [ids]; global_mat(mat)
            if up(v) and (any(c in deck for c in cells(v)) or near_past(v)) and (area(v) > 4 or any(support(p) or (plain_face and overhang(p)) for p in samples(v))):
                kept, out = [], [0]
                split(v, ((1,0,0), (0,1,0), (0,0,1)), kept, out)
                left_here += out[1:]
                if out[0] > 0:
                    changed.add((ni, pi)); total[z['id'], form] += out[0]; bymat[mat] += out[0]
                    whole = [(ids, b) for b in kept] if kept != [((1,0,0),(0,1,0),(0,0,1))] else [ids]
            work[ni, pi].extend(whole)
        if CHECK: cluster(left_here, z['id'], form)
        print(z['id'], form, round(time.time() - T0), 's', file=sys.stderr, flush=True)
        if CHECK or not changed: continue
        uses = collections.Counter(n['mesh'] for n in j['nodes'] if 'mesh' in n)
        for ni in {c[0] for c in changed}:
            node = j['nodes'][ni]
            if uses[node['mesh']] > 1:
                j['meshes'].append(json.loads(json.dumps(j['meshes'][node['mesh']]))); node['mesh'] = len(j['meshes']) - 1
        for ni, pi in sorted(changed):
            prim = j['meshes'][j['nodes'][ni]['mesh']]['primitives'][pi]; tri = work[ni, pi]
            if not tri: prim['drop'] = True; continue
            for name, acc in list(prim['attributes'].items()):
                a = j['accessors'][acc]; src = read(j, blob, acc); rows = []
                for t in tri:
                    if len(t) == 3: rows += [src[i] for i in t]; continue
                    ids, bary = t
                    for w in bary:
                        row = [sum(w[k] * src[ids[k]][c] for k in range(3)) for c in range(len(src[0]))]
                        rows.append(row if a['componentType'] == 5126 else [round(x) for x in row])
                extra = {'normalized': True} if a.get('normalized') else {}
                if name == 'POSITION':
                    extra.update(min=[min(r[c] for r in rows) for c in range(3)], max=[max(r[c] for r in rows) for c in range(3)])
                prim['attributes'][name] = add(j, blob, rows, a['componentType'], a['type'], extra)
            prim['indices'] = add(j, blob, [(i,) for i in range(len(tri) * 3)], 5125, 'SCALAR', {})
        for node in j['nodes']:
            if 'mesh' in node:
                mesh = j['meshes'][node['mesh']]
                if all(p.get('drop') for p in mesh['primitives']): del node['mesh']
        for mesh in j['meshes']:
            left = [p for p in mesh['primitives'] if not p.get('drop')]
            if left: mesh['primitives'] = left
            else:
                for p in mesh['primitives']: p.pop('drop', None)
        while len(blob) % 4: blob.append(0)
        j['buffers'][0]['byteLength'] = len(blob)
        text = json.dumps(j, separators=(',', ':')).encode(); text += b' ' * (-len(text) % 4)
        glb = struct.pack('<III', 0x46546c67, 2, 28 + len(text) + len(blob)) + struct.pack('<II', len(text), 0x4e4f534a) + text + struct.pack('<II', len(blob), 0x004e4942) + bytes(blob)
        with open(path + '.cut', 'wb') as f: f.write(glb)
        files += 1
zones = sorted({k[0] for k in total})
print('deck floors: %d files in %d zones, removed sq ft full %d light %d, by material %s' % (files, len(zones),
      sum(a for k, a in total.items() if k[1] == 'full'), sum(a for k, a in total.items() if k[1] == 'light'), {k: round(a) for k, a in bymat.items()}))
for zid in zones: print(' ', zid, 'full', round(total[zid, 'full']), 'light', round(total[zid, 'light']))
if CHECK:
    left = sum(total.values()); big = sorted((q for q in pieces if q[0] > 5 or (q[1] > .5 and q[0] > .5)), reverse=True)
    for q in sorted(pieces, reverse=True)[:12]: print('  left piece sq ft %.1f width %.2f %s %s x %.0f y %.0f' % q)
    bad = left > 200 or bool(big)
    print('FAIL' if bad else 'PASS', 'floor left on open deck, sq ft full plus light', round(left), 'pieces over limit', len(big)); sys.exit(1 if bad else 0)
