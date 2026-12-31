#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""routes.py   finds walk routes through the collision meshes of the D deck zones on a .25 ft grid and writes them as metres
to parts/ddeck/route-*.json. Doors count as open, as in viewer/world.ts. Stops are in feet, X aft and Y to starboard."""
import json,struct,math,heapq,os,glob
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));os.chdir(R);F=.3048;C=.25;X0,X1,Y0,Y1=280,484,-46,46;RAD=.245/F+.09
d=json.load(open('records/datum.json'));k=d['sheer']['k']['DEFG'];a=d['decks_amidships']['D']
zD=lambda x,y:a['z_side_ft']+(k['fwd'] if x<426 else k['aft'])*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
NX,NY=int((X1-X0)/C),int((Y1-Y0)/C);B=bytearray(NX*NY)
def tris(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);D=b[28+n:]
    def acc(i):
        q=g['accessors'][i];v=g['bufferViews'][q['bufferView']];return q,v.get('byteOffset',0)+q.get('byteOffset',0),v.get('byteStride',12)
    for o in g['nodes']:
        if 'mesh' not in o:continue
        t=o.get('translation',[0,0,0])
        for p in g['meshes'][o['mesh']]['primitives']:
            q,off,st=acc(p['attributes']['POSITION']);P=[struct.unpack_from('<3f',D,off+i*st) for i in range(q['count'])];P=[((x+t[0])/F,-(z+t[2])/F,(y+t[1])/F) for x,y,z in P]
            q,off,_=acc(p['indices']);I=struct.unpack_from('<%d%s'%(q['count'],{5123:'H',5125:'I'}[q['componentType']]),D,off)
            for i in range(0,len(I),3):yield P[I[i]],P[I[i+1]],P[I[i+2]]
def block(x0,y0,x1,y1):
    L=math.hypot(x1-x0,y1-y0);n=max(1,int(L/.2));r=int(RAD/C)+1
    for s in range(n+1):
        x,y=x0+(x1-x0)*s/n,y0+(y1-y0)*s/n;i,j=int((x-X0)/C),int((y-Y0)/C)
        for u in range(i-r,i+r+1):
            for v in range(j-r,j+r+1):
                if 0<=u<NX and 0<=v<NY and math.hypot(X0+(u+.5)*C-x,Y0+(v+.5)*C-y)<RAD:B[u*NY+v]=1
seen=set()
for f in(*sorted(glob.glob('export/ddeck/ddeck-saloon-seats-*-collision.glb')),'export/ddeck/ddeck-saloon-collision.glb','export/ddeck/ddeck-reception-collision.glb','export/ddeck/ddeck-entrance-collision.glb','parts/ddeck/view/trim/stair-D-collision.glb'):
    for T in tris(f):
        # cut the triangle at 1, 2.4 and 4 ft over the floor
        for h in(1.,2.4,4.):
            c=[]
            for i in range(3):
                p,q=T[i],T[(i+1)%3];u,v=p[2]-zD(p[0],p[1])-h,q[2]-zD(q[0],q[1])-h
                if (u<0)!=(v<0):s=u/(u-v);c.append((p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s))
            if len(c)==2 and math.dist(*c)>.02:
                key=tuple(round(w*4) for e in sorted(c) for w in e)
                if key not in seen:seen.add(key);block(*c[0],*c[1])
free=lambda x,y:0<=(i:=int((x-X0)/C))<NX and 0<=(j:=int((y-Y0)/C))<NY and not B[i*NY+j]
def near(p):
    for r in range(0,16):
        for i in range(-r,r+1):
            for j in range(-r,r+1):
                if max(abs(i),abs(j))==r and free(p[0]+i*C,p[1]+j*C):return int((p[0]+i*C-X0)/C),int((p[1]+j*C-Y0)/C)
def path(s,t):
    s,t=near(s),near(t);O=[(0,s)];G={s:0};Pv={}
    while O:
        _,c=heapq.heappop(O)
        if c==t:break
        for u in(-1,0,1):
            for v in(-1,0,1):
                n=(c[0]+u,c[1]+v)
                if n==c or not(0<=n[0]<NX and 0<=n[1]<NY) or B[n[0]*NY+n[1]]:continue
                g=G[c]+math.hypot(u,v)
                if g<G.get(n,1e9):G[n]=g;Pv[n]=c;heapq.heappush(O,(g+math.hypot(n[0]-t[0],n[1]-t[1]),n))
    if t not in G:return None
    L=[t]
    while L[-1]!=s:L.append(Pv[L[-1]])
    L.reverse();w=lambda c:(X0+(c[0]+.5)*C,Y0+(c[1]+.5)*C);out=[w(L[0])];i=0
    see=lambda p,q:all(free(p[0]+(q[0]-p[0])*m/80,p[1]+(q[1]-p[1])*m/80) for m in range(81))
    while i<len(L)-1:
        j=min(len(L)-1,i+100)
        while j>i+1 and not see(w(L[i]),w(L[j])):j-=1
        out.append(w(L[j]));i=j
    return out
ST={'entrance':[(284,-15),(284,-30),(289,-43),(305,-30),(311,-22.8),(320,-22.8)],'reception':[(320,-22.8),(330,-6),(330,6),(338,20),(350,20),(360,36),(366,14.5)],
 'across':[(303,22.5),(311,22.8),(322,22.8),(337,0),(337,-14),(345,-20),(366,-14.5)],'saloon':[(366,14.5),(376,14.3),(394,14.3),(421,12.8),(421,-12.8),(428,-12.8),(478,-14.5),(481,-14)],
 'alcoves':[(366, -14.5), (384, -24), (384.5, -34.5), (383.5, -43.5), (384.5, -34.5), (409.5, -42.8), (420.5, -42.5), (421, -34), (431, -43), (442, -42.8), (451, -35), (460, -43.5), (466, -43.5), (474, -24)],'alcoves-stbd':[(366, 14.5), (384, 24), (384.5, 34.5), (383.5, 43.5), (384.5, 34.5), (409.5, 42.8), (420.5, 42.5), (421, 34), (431, 43), (442, 42.8), (451, 35), (460, 43.5), (466, 43.5), (474, 24)]}
for n,P in ST.items():
    r=[];bad=[]
    for p,q in zip(P,P[1:]):
        s=path(p,q)
        if s is None:bad.append((p,q));break
        r+=s if not r else s[1:]
    json.dump([[round(x*F,3),round(y*F,3),round(zD(x,y)*F,3)] for x,y in r],open(f'parts/ddeck/route-{n}.json','w'));print(n,len(r),'points','NO WAY '+str(bad) if bad else 'ok')
