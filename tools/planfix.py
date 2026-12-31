# SPDX-License-Identifier: GPL-3.0-or-later
"""planfix.py: calibration version 2 for decks B, C, D, E, then carry the traced rooms over (old plan -> plate pixel -> new plan) so region ids stay valid.
B: centre line moved 14.5 ft (the fit had locked on a wrong dashed line; found by below and exterior). C, D, E: hatch trunks 1 to 3 added as anchors,
at the X they have on F, G and orlop, because a trunk is vertical and those decks are tied to bulkheads A, C and D on both sides of the hatches."""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import planfit as pf
R=pf.R; old=json.load(open(R+'/refs/below/grid/calib-v1.json')); new=json.loads(json.dumps(old)); O={d:pf.Map(c) for d,c in old.items() if d!='_note'}
P=lambda d:json.load(open(f'{R}/refs/below/rooms/v1/{d}.json')) if d in 'BCDE' else json.load(open(f'{R}/refs/below/rooms/{d}.json'))
import plan_names as pn
def hat(d,lo,hi):
    ids=[i for i,n in pn.N[d].items() if 'hatch' in n]; r=[q for q in P(d)['regions'] if q['id'] in ids and lo<q['x0']<hi and q['x1']-q['x0']<20]
    return (sum(q['x0'] for q in r)/len(r),sum(q['x1'] for q in r)/len(r)) if r else None
H={1:(65,90),2:(115,140),3:(145,163)}
ref={}
for h,(lo,hi) in H.items():
    v=[hat(d,lo,hi) for d in 'FGO']; v=[q for q in v if q]; ref[h]=[sum(q[k] for q in v)/len(v) for k in(0,1)]; print('hatch',h,'on F G O',[(round(a,1),round(b,1)) for a,b in v],'mean',[round(q,1) for q in ref[h]])
new['B']['cl0']-=14.5*old['B']['px_per_ft']; new['B']['cl_note']='centre line from casings and hatches 1 and 4, see tools/planfix.py'
for d in 'CDE':
    c=new[d]; an=dict(zip(c['anchor_names'],map(tuple,c['anchors_px_x'])))
    if d=='E': an['stem']=(10466,1.2)   # v1 had the end of the drawn centre line, not the bow tip
    for h,(lo,hi) in H.items():
        q=hat(d,lo-3 if d!='E' else lo,hi+6)
        if not q: print(d,'no hatch',h); continue
        an[f'hatch{h}']=(round(O[d].px(sum(q)/2),1),round(sum(ref[h])/2,2)); print(d,'hatch',h,[round(v,1) for v in q],'shift',round(sum(ref[h])/2-sum(q)/2,1),'length',round(q[1]-q[0],1))
    c.update(model='piecewise',anchor_names=list(an),anchors_px_x=[list(v) for v in an.values()])
json.dump(new,open(R+'/refs/below/grid/calib.json','w'),indent=1); N={d:pf.Map(c) for d,c in new.items() if d!='_note'}
for d in 'BCDE':
    o,n=O[d],N[d]; j=P(d); fx=lambda x:round(n.x(o.px(x)),1); dy=14.5 if d=='B' else 0
    for r in j['regions']:
        if r.get('poly'): r['poly']=[[fx(x),round(y+dy,1)] for x,y in r['poly']]
    for r in j['regions']+j['stairs']+j['glyphs']:
        for k in('x0','x1','x'):
            if k in r: r[k]=fx(r[k])
        for k in('y0','y1','y'):
            if k in r: r[k]=round(r[k]+dy,1)
    json.dump(j,open(f'{R}/refs/below/rooms/{d}.json','w'),separators=(',',':'))
