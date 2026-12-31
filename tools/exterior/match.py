# SPDX-License-Identifier: GPL-3.0-or-later
import json,sys,collections,bisect
S=sys.argv[1]; T=json.load(open(S+'/porttable.json')); star=json.load(open(S+'/l_star.json')); port=json.load(open(S+'/l_port.json'))
SZ={'24x19':24,'19.75':20,'17':17,'15':15,'14':14,'12':12,'10':10,'9':9}
RD=[(k,p['x_ft'],p['size_in']) for k in T for p in T[k]]
f=lambda x:(2970-x)/3.3555
L=[(f(x),y,k) for k,x,y,n in star]
# 1D warp: iterate local offset by matching within size
warp=lambda X:0
def fitw(L,it=4):
    off={c:0 for c in range(0,900,50)}
    def W(X):
        c=min(max(X,0),849); a=int(c//50)*50; t=(c-a)/50; return off[a]*(1-t)+off.get(a+50,off[a])*t
    for r in range(it):
        tol=(9,6,4,3)[r]; acc=collections.defaultdict(list)
        for X,y,k in L:
            if k=='win': continue
            Xc=X+W(X); c=[(abs(q[1]-Xc),q[1]-X) for q in RD if abs(max(q[2])-SZ[k])<=.6 and abs(q[1]-Xc)<tol]
            if c: d=min(c)[1]; acc[int(round(X/50))*50].append(d)
        for a in off:
            v=sorted(acc.get(a,[])+acc.get(a-50,[])[:0]); 
            if len(v)>4: off[a]=v[len(v)//2]
    return W,off
W,off=fitw(L); print(off)
res=[];rows=collections.defaultdict(list);un=collections.Counter()
for X,y,k in L:
    if k=='win': continue
    Xc=X+W(X); c=[(abs(q[1]-Xc),q[1]-Xc,q[0]) for q in RD if abs(max(q[2])-SZ[k])<=.6 and abs(q[1]-Xc)<3.5]
    if c: m=min(c); res.append(m[1]); rows[m[2]].append((X,y))
    else: un[k]+=1
rms=(sum(r*r for r in res)/len(res))**.5; print('matched',len(res),'of',sum(1 for a in L if a[2]!='win'),'rms %.2f'%rms,'max',round(max(map(abs,res)),1),un)
json.dump({'off':off,'rms':rms},open(S+'/warp.json','w'))
print('starboard counts gif by y at bow'); 
for nm,Q,g in (('port',port,lambda x:(x-21)/3.3555),('star',star,f)):
    w=sorted((round(g(x)+W(g(x)),1),round(y)) for k,x,y,n in Q if k=='win'); print(nm,'windows',len(w),w)
    b=sorted((round(g(x),1),k) for k,x,y,n in Q if g(x)<130 and k=='12' and y<182); print(nm,'forecastle',len(b),b)
# ---- deck rows for port
rowy={k:sorted(v) for k,v in rows.items()}
def yat(k,X):
    v=rowy[k]; near=sorted(v,key=lambda p:abs(p[0]-X))[:5]
    return near
PT=collections.defaultdict(list); amb=0; bad=[]
gp=lambda x:(x-21)/3.3555
O=1490
CUR={'fcl':[(100,159),(450,177)],
'C':[(650,185),(710,187),(1490,200),(655+O,201),(704+O,201)],
'poop (C)':[(1150+O,191),(1492+O,176)],
'D':[(150,203),(390,216),(610,222),(975,231),(1100,230),(1490,233),(675+O,238),(886+O,236),(916+O,234),(1200+O,224),(1372+O,216)],
'E':[(150,229),(360,242),(620,251),(1150,261),(1490,266),(700+O,267),(880+O,266),(1080+O,262),(1310+O,251)],
'F':[(192,262),(463,274),(610,281),(890,287),(1150,290),(1490,295),(400+O,298),(880+O,295),(1080+O,289),(1310+O,276)],
'G':[(192,290),(480,304),(672,310),(917+O,319),(1310+O,306)]}
def cy(c,x):
    if x<c[0][0]-12 or x>c[-1][0]+12: return None
    for (a,b),(e,g) in zip(c,c[1:]):
        if x<=e: return b+(g-b)*(max(x,a)-a)/(e-a)
    return c[-1][1]
for k,x,y,n in port:
    X=gp(x);X+=W(X)
    if k=='win':
        PT['B windows' if X<650 else 'C windows'].append(dict(x_ft=round(X,1))); continue
    if 362<x<462 and y>255 and k in('15','19.75'): continue
    c=sorted((abs(cy(v,x)-y),d) for d,v in CUR.items() if cy(v,x) is not None)
    if not c or c[0][0]>8: bad.append((round(x),round(y),k)); continue
    PT[c[0][1]].append(dict(x_ft=round(X,1),size_in=k,**({'level':'upper' if k=='17' else 'lower'} if c[0][1]=='D' and 1085<x<2170 else {})))
for d in PT: PT[d].sort(key=lambda p:p['x_ft'])
print({d:len(PT[d]) for d in PT},'unplaced/odd',bad)
print({d:len(T[d]) for d in T})
import pathlib
key={'24x19':'24x19 oval'}
out=dict(title='Sidelights and hull windows of Titanic, both sides',version='1',
 units='x_ft aft of stem; size in inches (clear glass, height x width where two)',
 starboard=dict(conf='C',src='Bob Read, Titanic shell plating drawing rev 9 (refs/exterior/cad/Titanic9.pdf), measured from the vector lines',error_ft=0.1,rows=T),
 port=dict(conf='C',src='TRMA sidelight sheet, port side, Beveridge and Giacobbe (refs/exterior/trma/sidelight-port.gif). The sheet states that it is a size reference and not exact placement',error_ft='%.2f rms, measured by laying the starboard sheet of the same set over the Read drawing (%d of %d lights matched within 3.5 ft)'%(rms,len(res),sum(1 for a in L if a[2]!='win')),known_gap='Adjacent lights that touch on the scan can merge into one or be missed. Check a row for an even rhythm before cutting it.',rows=PT),
 starboard_windows=dict(conf='C',src='TRMA sidelight sheet, starboard side',rows=[round(gx+W(gx),1) for gx in sorted(f(x) for k,x,y,n in star if k=='win')]))
json.dump(out,open(sys.argv[2],'w'),indent=1)
