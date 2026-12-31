# SPDX-License-Identifier: GPL-3.0-or-later
"""Reproject fixed controls and withheld features. Keep the two print scales separate."""
from pathlib import Path
import math,json,sys,csv,runpy,contextlib,io
from cameras import deck
sys.path.append('src/ddeck')
from cam import project
from solve_lounge import o as welch
def marks():
    with contextlib.redirect_stdout(io.StringIO()):
        f=runpy.run_path('src/adeck/solve_fig79.py')
    return f['o'],f['controls']
out=Path('parts/adeck')
room=sys.argv[1] if len(sys.argv)>1 else 'lounge'
if room=='reading':
    from solve_reading import o,controls
    views=[('F81','reading',o,controls)]
else:
    plate,idx=marks()
    views=[('H1546','lounge',welch,[i for i,m in enumerate(welch) if m[1]!='ceiling aft']),('F79','fig79',plate,idx)]
with (out/(room+'-photo-checks.csv')).open('w') as stream:
    writer=csv.writer(stream)
    writer.writerow(['image','mark','role','plane or point X Y Z above deck ft','source x px','source y px','model x px','model y px','dx px','dy px','nearby control x','nearby control y','residual horizontal ft','residual vertical ft'])
    for name,file,data,controls in views:
        p=json.load(open(out/(file+'-cam.json')))
        if name=='H1546':
            data=list(data)
            # Plate picks in the original 4903 by 3696 frame, on the identified vertical planes.
            for label,a,u,v in [('bookcase port top',(452.5,-4.75,8.42),2415,1565),('bookcase stbd top',(452.5,4.75,8.42),1635,1585),('starboard dial',(452.1,6.6,6.8),1404,1684),('electrolier crown',(438.4,0,12.25),1030,733),('aft door head',(471.8,-13.1,8.15),3358,1620)]:
                data.append(('r',label,lambda p,a=a:a,u,v,10))
        rows=[]
        for i,(k,label,fn,u,v,err) in enumerate(data):
            x,y,z=fn(p if name!='F81' else dict(p,top=12.25,fw=387.6,col=-9.4,colx=399.3))
            h=p[k+'.h']*math.pi/180
            dist=-(x-p[k+'.x'])*math.cos(h)-(y-p[k+'.y'])*math.sin(h)
            q=(x,y,z+deck(x,y)-deck(p[k+'.x'],p[k+'.y']))
            a,b=project(p,k,q)
            rows.append((label,i in controls,(x,y,z),u,v,a,b,None if u==None else a-u,None if v==None else b-v,dist/p[k+'.f']))
        for label,ref,pt,u,v,a,b,du,dv,scale in rows:
            def nearest(j):
                return min((r for r in rows if r[1] and r[j]!=None and r[0]!=label),key=lambda r: math.hypot(a-r[5],b-r[6]))
            xx,yy=nearest(7),nearest(8)
            fmt=lambda v: '' if v==None else round(v,3)
            writer.writerow([name,label,'control' if ref else 'check',' '.join(str(fmt(v)) for v in pt),u,v,fmt(a),fmt(b),fmt(du),fmt(dv),xx[0],yy[0],fmt((du-xx[7])*scale if du!=None else None),fmt((dv-yy[8])*scale if dv!=None else None)])
