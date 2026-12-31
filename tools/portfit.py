# SPDX-License-Identifier: GPL-3.0-or-later
"""Do cabin walls cut sidelights, and does one shift per deck cure it?
Prints, per deck, side and 100 ft stretch, the share of outboard walls whose centre lies within
CLR ft of a sidelight centre, for shifts of the plan from -3 to +3 ft (plus = aft)."""
import json
CLR=1.2
P=json.load(open('records/partitions.json'))['decks']; E=json.load(open('records/exterior-ports.json'))
def walls(rooms,sg):
    r=[]
    for a in rooms:
        if a.get('kind') in('casing','hatch','vent') : continue
        y=max(sg*a['y0'],sg*a['y1'])
        if y<15: continue
        r.append((a['x0'],a['x1'],y))
    out=[a for a in r if not any(b[2]>a[2]+1.5 and b[0]<(a[0]+a[1])/2<b[1] for b in r)]
    out.sort(); w=[]
    for a,b in zip(out,out[1:]):
        g=b[0]-a[1]
        if -.3<g<1.2: w.append((a[1]+b[0])/2)
    return w
S=[i/4 for i in range(-12,13)]
def share(w,p,s): return sum(any(abs(x+s-q)<CLR for q in p) for x in w)/len(w)
for d in 'CDEF':
    allw=[]
    for side,sg in(('starboard',1),('port',-1)):
        rows=E[side]['rows']
        p=[q['x_ft'] for q in rows.get(d,[])]
        w=[x for x in walls(P[d]['rooms'],sg) if p and min(p)-3<x<max(p)+3]
        if not w: print(d,side,'no data',len(p)); continue
        allw+=[(x,p) for x in w]
        f=[share(w,p,s) for s in S]; b=min(range(len(S)),key=lambda i:(f[i],abs(S[i])))
        print(f'{d} {side}: walls {len(w)}, ports {len(p)}, cut as drawn {share(w,p,0):.0%}, best {f[b]:.0%} at {S[b]:+.2f} ft')
        for lo in range(100,800,100):
            z=[x for x in w if lo<=x<lo+100]
            if len(z)<5: continue
            f=[share(z,p,s) for s in S]; m=min(f); good=[S[i] for i in range(len(S)) if f[i]<=m+.001]
            print(f'   {lo}-{lo+100}: n {len(z)}, as drawn {share(z,p,0):.0%}, best {m:.0%} at {good}')
