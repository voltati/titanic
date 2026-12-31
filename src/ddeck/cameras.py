# SPDX-License-Identifier: GPL-3.0-or-later
"""Fit in the ship datum, taking the height of each mark above the cambered deck."""
import csv,json,math,sys
from pathlib import Path

if __name__ == '__main__':
    from cam import solve,project
    from math import sin,cos,atan2,asin,radians
    R=Path('parts/ddeck/cameras')
    photos=json.loads((R/'photos.json').read_text())
    d=json.load(open('records/datum.json'));k=d['sheer']['k']['DEFG']
    def floor(x,y):return d['decks_amidships']['D']['z_side_ft']+k['fwd' if x<426 else 'aft']*((x-426)/425)**2+.25*(1-(y/46)**2)
    def world(x,y,h):return x,y,h+floor(x,y)
    cams={};fits={};rows=[]
    def fit(name,initial,marks,priors=[],fix=()):
        path,W,H=photos[name];sc=W/1000
        p={'c.'+s:v for s,v in zip('x y z h pitch roll f cx cy'.split(),initial)}
        p['c.z']+=floor(*initial[:2])
        obs=[('c',lab,lambda p,q=q:world(*q),u,v,s) for lab,q,u,v,s in marks]
        priors=[('c.'+s,v,sig) for s,v,sig in priors]
        p,c,err=solve(p,[s for s in p if s[2:] not in fix],obs,priors)
        diffs=[]
        for (_,lab,fn,u,v,s) in obs:
            q=fn(p);a,b=project(p,'c',q);dx=a-u if u!=None else 0;dy=b-v if v!=None else 0
            diffs.extend(([dx] if u!=None else [])+([dy] if v!=None else []))
            rows.append([name,lab,*q,u,v,round(a,2),round(b,2),round(dx,2) if u!=None else '',round(dy,2) if v!=None else '',s])
        q=lambda key:p['c.'+key];h,pi,ro=[radians(q(key)) for key in ['h','pitch','roll']]
        rx=-sin(h)*cos(ro)+cos(h)*sin(pi)*sin(ro);ry=cos(h)*cos(ro)+sin(h)*sin(pi)*sin(ro)
        euler=[atan2(cos(pi)*cos(ro),-sin(pi)),asin(-cos(pi)*sin(ro)),atan2(ry,rx)]
        rms=(sum(e*e for e in diffs)/len(diffs))**.5
        cams[name]=dict(pos_ft=[q(s) for s in 'xyz'],euler=euler,lens_mm=q('f')*36/max(W,H),size=[W,H],shift=[q('cx')/W-.5,q('cy')/H-.5],image='../../'+path,rms_px=rms,peak_px=max(map(abs,diffs)))
        fits[name]=p;print(name,[round(x,3) for x in p.values()],'rms',round(rms,2),'max',round(max(map(abs,diffs)),2))
    def base(n):
        p=json.load(open('parts/ddeck/'+('rau-cam-model' if n=='r' else 'walker-cam')+'.json'))
        return [p[n+'.'+s] for s in 'x y z h pitch roll f cx cy'.split()]
    M=[]
    for i,(x,y,u,v,a,b) in enumerate([(332.4,31,780,462,765,2025),(323.4,31,3070,432,3062,2050),(332.4,10.6,1578,1080,1570,1666),(332.4,-10.6,1770,1225,1767,1578)]):
        M.extend([(f'P{i+1} soffit',(x,y+.47,8.87),u,v,8),(f'P{i+1} ledge',(x,y+.61,2.68),a,b,9)])
    M.extend([('P4 floor',(332.4,-10.13,0),None,1740,6),('casing',(340.92,-10.58,4),1275,None,7)])
    fit('rau',base('r'),M,[('cx',1937,150),('cy',1415,250),('roll',0,1)])
    M=[('starboard '+str(i),(397+9*i,10.6,6.8),u,v,6) for i,(u,v) in enumerate([(1754,1047),(1974,1028),(2285,996),(2764,946),(3603,862)])]
    M+=[('port '+str(i),(442-9*i,-10.6,6.8),u,v,10) for i,(u,v) in enumerate([(165,704),(291,874)])]
    M+=[('oak left',(390.58,-10.4,3.15),429,1283,8),('oak right',(390.58,10.4,3.15),1577,1283,8),('base',(433,10.6,0),None,1905,30)]
    fit('walker',base('w'),M,[('cx',1800,450),('cy',1513,240),('x',453.3,.25),('pitch',0,.35),('roll',0,1),('f',3600,500)])
    if Path('src/ddeck/othercams.py').exists():exec(open('src/ddeck/othercams.py').read())
    Path('parts/ddeck/cameras.json').write_text(json.dumps(cams,indent=1))
    (R/'fits.json').write_text(json.dumps(fits,indent=1))
    with open(R/'controls.csv','w') as f:
        w=csv.writer(f);w.writerow('photo,point,X_ft,Y_ft,Z_ft,u,v,projected_u,projected_v,dx_px,dy_px,picking_error_px'.split(','));w.writerows(rows)
