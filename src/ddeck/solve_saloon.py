# SPDX-License-Identifier: GPL-3.0-or-later
import sys,json;sys.path.insert(0,'src/ddeck');from cam import *
# walker-saloon.jpg, original pixels 4096x3026
k=1.832
def run(aft,s=None,sb=0):
    sg=1 if not aft else -1        # looking forward: right = +Y
    xs=sb or (391.0 if not aft else 450.2)
    p={'w.x':xs+(55 if not aft else -55),'w.y':-8*sg,'w.z':5,'w.h':-20 if not aft else 160,'w.pitch':-3,'w.roll':0,'w.f':4000,'w.cx':2048,'w.cy':1513,'yp':12,'s':9,'x1':xs+(8 if not aft else -8),'cap':7.2,'wt':3.2,'top':8.6}
    dx=1 if not aft else -1
    ob=[]
    R=[(1754,1047),(1974,1028),(2285,996),(2764,946),(3603,862)]
    for i,(a,b) in enumerate(R):ob.append(('w',f'R{i}',lambda p,i=i:(p['x1']+dx*i*p['s'],sg*p['yp'],p['cap']),a,b,3))
    L=[(165,704),(291,874)]
    for j,(a,b) in enumerate(L):ob.append(('w',f'L{j}',lambda p,j=j:(p['x1']+dx*(5-j)*p['s'],-sg*p['yp'],p['cap']),a,b,8))
    ob.append(('w','R4 floor',lambda p:(p['x1']+dx*4*p['s'],sg*p['yp'],0),None,1905,25))
    ob+= [('w','oakL',lambda p:(xs,-sg*10.4,p['wt']),429,1283,4),('w','oakR',lambda p:(xs,sg*10.4,p['wt']),1577,1283,4)]
    T=[t for t in json.load(open('records/rooms-dining-saloon.json'))['furniture'] if 'centre oval' in t['type']][0];print(T)
    a2,b2=T['size_fore_aft_ft']/2,T['size_athwart_ft']/2
    X=T['x_ft']
    ob+=[('w','ovL',lambda p:(X,-sg*b2,p['th']),1346,None,12),('w','ovR',lambda p:(X,sg*b2,p['th']),1996,None,12),('w','ovfar',lambda p:(X-dx*a2,0,p['th']),None,1434,8),('w','ovnear',lambda p:(X+dx*a2,0,p['th']),None,1534,8)]
    p['th']=2.5
    pr=[('th',2.5,.05),('w.roll',0,1),('w.cx',2048,150),('w.cy',1513,250),('w.f',3700,1500)]
    if s: p["s"]=s
    if not aft:
        p.update(xl=433,yl=5.5,H=9.5)
        for i,(a,b) in enumerate([(620,185),(505,315),(440,380),(400,413)]):ob.append(('w',f'lampL{i}',lambda p,i=i:(p['xl']-9*i,-p['yl'],p['H']),2*a,2*b,8))
        for i,(a,b) in enumerate([(1350,245),(1060,345),(880,395),(765,428)]):ob.append(('w',f'lampR{i}',lambda p,i=i:(p['xl']-9*i,p['yl'],p['H']),2*a,2*b,8))
        for i,(a,b) in enumerate([(1190,125),(880,285)]):ob.append(('w',f'clov{i}',lambda p,i=i:(p['xl']+4.5-9*i,0,p['H']),2*a,2*b,8))
        for i,(a,b) in enumerate([(1395,640),(1790,695)]):pass
        pr+=[('H',9.5,.1)]
    fr=[q for q in p if q!="top" and not(s and q=="s")]
    p,c,sd=solve(p,fr,ob,pr)
    print('AFT' if aft else 'FWD',round(c,2),{q:(round(v,2),round(sd.get(q,0),2)) for q,v in p.items()})
    for c_,n,fn,a,b,s in ob:
        u=project(p,'w',fn(p));print('  ',n,[round(u[0]-(a or u[0]),1),round(u[1]-(b or u[1]),1)],end='')
    print()
    F=json.load(open('records/rooms-dining-saloon.json'))['furniture']
    for t in F:
        if 'oval' in t['type']:
            u=project(p,'w',(t['x_ft'],t['y_ft'],2.5));print('  ',t['type'],t['x_ft'],t['y_ft'],t['size_fore_aft_ft'],[round(v) for v in u])
    return p
a=run(False);b=run(True)
json.dump({'fwd':a,'aft':b},open('parts/ddeck/solve-walker.json','w'),indent=1)
