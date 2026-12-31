# SPDX-License-Identifier: GPL-3.0-or-later
"""Puts the frozen parts of release 9 together for joined.sh. Checks every freeze first and stops at the first doubt.
usage: python3 -I r9-join.py <new folder> [--trial]     --trial: parts that are not ready stay as in release 8, or as the last step
Base for the rooms: the frozen release 8 join. Every GLB of a part replaces the file of the same name. Unknown or double names stop the join."""
import sys, os, hashlib, shutil, json, subprocess, pathlib
here = pathlib.Path(__file__).resolve().parent; parts = here.parent
new = pathlib.Path(sys.argv[1]).resolve(); trial = '--trial' in sys.argv
def stop(t): sys.exit('STOP ' + t)
rows = [l.rstrip('\n').split('\t') for l in open(here / 'r9-inputs.tsv') if l.strip() and l[0] != '#']
want = {'hull', 'plain', 'adeck', 'stair', 'ddeck', 'smoking'}
if {r[0] for r in rows} != want: stop('r9-inputs.tsv must name ' + ', '.join(sorted(want)))
use = []
for name, folder, short, state in rows:
    if state != 'ready' and not trial: stop(f'{name} is not ready ({state})')
    if state == 'wait': print('release 8 stays for', name); continue
    d = parts / folder; sums = d / 'SHA256SUMS'
    if not sums.exists(): stop(f'{sums} is missing')
    if not hashlib.sha256(sums.read_bytes()).hexdigest().startswith(short) or len(short) != 12: stop(f'{name}: SHA256SUMS is not {short}')
    r = subprocess.run(['sha256sum', '--quiet', '-c', 'SHA256SUMS'], cwd=d, capture_output=True, text=True)
    if r.returncode: stop(f'{name}: files differ from the freeze\n' + (r.stdout + r.stderr)[:800])
    listed = {l.split(maxsplit=1)[1].strip().lstrip('*').removeprefix('./') for l in open(sums)}
    use.append((name, d, listed)); print('freeze checked', name, folder, short)
if new.exists(): stop(f'{new} exists')
new.mkdir(parents=True)
subprocess.run(['cp', '-r', '--reflink=auto', here / 'work/20261231-r8c-final/rooms', new / 'rooms'], check=True)
subprocess.run(['chmod', '-R', 'u+w', new / 'rooms'], check=True)
inp = new / 'rooms/input'; at = {}
for f in inp.rglob('*.glb'):
    if f.name in at: stop('double name in the base: ' + f.name)
    at[f.name] = f
taken = {}
for name, d, listed in use:
    if name == 'hull':
        (new / 'export').mkdir(); subprocess.run(['cp', '-r', '--reflink=auto', d / 'export/hull', new / 'export/hull'], check=True)
        subprocess.run(['cp', '-r', '--reflink=auto', d / 'records', new / 'records'], check=True)
        n = len(list((new / 'export/hull').glob('*.glb'))); print('hull', n, 'GLB'); (new / 'hull-source').write_text(str(d) + '\n')
        if n != 204: stop('the hull has %d GLB, release 8 had 204. Check the zones first' % n)
        continue
    glb = sorted((d / 'plain').glob('*.glb') if name == 'plain' else (f for f in d.rglob('*.glb') if 'pics' not in f.parts and 'checks' not in f.parts))
    if not glb: stop(name + ' has no GLB')
    changed = 0
    for f in glb:
        if str(f.relative_to(d)) not in listed: stop(f'{name}: {f.name} is not in SHA256SUMS')
        if f.name not in at: stop(f'{name}: {f.name} is in no zone of release 8')
        if f.name in taken: stop(f'{f.name} comes from {taken[f.name]} and {name}')
        taken[f.name] = name; old = at[f.name]
        if old.read_bytes() != f.read_bytes(): changed += 1
        old.unlink(); shutil.copyfile(f, old)
    if name == 'plain' and {f.name for f in glb} != {k for k in at if k.startswith('plain-')}: stop('plain is not the complete set')
    print(name, len(glb), 'GLB,', changed, 'differ from release 8')
    man = sorted(m for m in d.rglob('*manifest.json') if 'checks' not in m.parts)
    for m in man:
        base = {'plain': 'plain/plain-manifest.json', 'smoking': 'poop/poop-manifest.json'}.get(name, name + '-manifest.json')
        old = inp / base
        if not old.exists(): stop(f'{name}: no manifest {base} in release 8')
        a, b = json.load(open(old)), json.load(open(m)); za, zb = ({z['id']: z for z in q.get('zones', [])} for q in (a, b))
        if name == 'stair' and za.keys() - zb.keys() == {'stair-lifts', 'ext-boat'}:  # its HANDOFF.md: these two keep the release 8 files
            b['zones'] = [zb.get(q, za[q]) for q in za]; zb = {z['id']: z for z in b['zones']}; print(' kept from release 8: stair-lifts, ext-boat')
        if za.keys() != zb.keys(): stop(f'{name}: the manifest has other zones: {sorted(za.keys() ^ zb.keys())}')
        for q in za:
            for k in ('full', 'light', 'collision'):  # the part may keep its files in another folder, the names must agree
                if (za[q].get(k) or '').split('/')[-1] != (zb[q].get(k) or '').split('/')[-1]: stop(f'{name}: other file names in zone {q}')
                if za[q].get(k): zb[q][k] = za[q][k]
        print(' manifest', m.relative_to(d), 'lamps', len(a.get('lights', [])), '->', len(b.get('lights', [])), 'other fields changed:', [k for k in b if a.get(k) != b[k]] or 'none'); old.unlink(); old.write_text(json.dumps(b, separators=(',', ':')))
    if len(man) > 1: stop(name + ' has more than one manifest')
    if name == 'ddeck' and not man:  # its light lists and bounds are in build/, finish.py joins them zone by zone
        old = inp / 'ddeck-manifest.json'; m = json.load(open(old)); L = m['lights']
        for z in ('ddeck-reception', 'ddeck-saloon'):
            was = json.load(open(parts / f'ddeck/{z}-build.json'))['lights']; now = json.load(open(d / f'build/{z}-build.json'))['lights']
            at0 = [i for i in range(len(L) - len(was) + 1) if L[i:i + len(was)] == was]
            if len(at0) != 1: stop(f'{z}: the release 8 lights are not once in the manifest')
            L[at0[0]:at0[0] + len(was)] = now; print(' lights', z, len(was), '->', len(now))
        ids = {q['id']: q for q in m['zones']}
        for f in sorted((d / 'build').glob('*-zone.json')):
            z = json.load(open(f)); q = ids.get(z['id']) or stop('unknown zone ' + z['id'])
            if q['bounds'] != z['bounds']: print(' bounds changed', z['id']); q['bounds'] = z['bounds']
        old.unlink(); old.write_text(json.dumps(m, separators=(',', ':')))
    elif not man: stop(name + ' has no manifest, its lamps and bounds would stay as in release 8. Handle it here first')
if not (new / 'export').exists(): stop('no hull')
r = subprocess.run([sys.executable, '-I', here / 'lamp-out.py', inp], capture_output=True, text=True); print(r.stdout, end='')
if r.returncode: stop(r.stderr.strip())
(new / 'interiors').write_text(str(new / 'rooms') + '\n')
print('ready for joined.sh:', new)
