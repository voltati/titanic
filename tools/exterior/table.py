# SPDX-License-Identifier: GPL-3.0-or-later
import json,sys,collections
S=sys.argv[1]; P=json.load(open(S+'/ports.json')); comp=json.load(open(S+'/comp.json')); segs=json.load(open(S+'/segs.json'))
A={'C':[(890,75),(880,83),(870,93),(862,98),(852,100.4),(840,98),(827,91.5),(815,88),(800,86.3),(770,86.3)],
'C ':[(660,99.5),(648,100.6),(600,105),(550,108.5),(500,110.8),(420,112.7),(340,112.8),(292,111.8),(250,110),(210,106),(180,101.5)],
'fcl':[(130,95),(124,94),(80,89),(55,86.5),(24,84.5)],
'D':[(872,84),(846,89),(827,81.5),(810,76.5),(790,75.8),(760,77),(710,83),(700,84.2),(650,90),(632,92.5),(590,94.5),(550,98.5),(500,101.5),(420,102.8),(340,102.8),(284,101),(230,97),(185,91),(146,85.3),(124,82),(100,79),(60,75),(38,73.5)],
'E':[(827,59),(790,62.7),(760,67),(710,74.2),(695,76.5),(650,81.3),(600,86),(550,89),(500,91.7),(420,93.3),(340,93.3),(284,92.2),(230,88),(185,82.2),(150,77.3),(107,71),(60,66.3),(38,64.7)],
'F':[(827,50),(790,54),(755,59.7),(701,67.5),(650,73.3),(590,77.8),(500,83),(420,85),(340,84.8),(287,83.6),(230,79.5),(190,74.5),(150,68.3),(100,61),(51,56.5)],
'G':[(827,40.1),(803,42),(780,46),(760,49),(710,57.5),(700,59),(690,60)],'G ':[(200,67),(176,63.5),(146,59.3),(100,52.7),(51,48.4)]}
def at(a,X):
    a=sorted(a)
    if X<a[0][0]-6 or X>a[-1][0]+6: return None
    for (x0,g0),(x1,g1) in zip(a,a[1:]):
        if X<=x1: return g0+(g1-g0)*(X-x0)/(x1-x0)
    return a[-1][1]
grp=[]
for X,g,w,h in sorted(P,reverse=True):
    for q in grp:
        if abs(q[0]-X)<.35 and abs(q[1]-g)<.35: q[2].append((w,h)); break
    else: grp.append([X,g,[(w,h)]])
T=collections.defaultdict(list); lost=[]
for X,g,s in grp:
    c=[(abs(at(a,X)-g),k) for k,a in A.items() if at(a,X) is not None]
    if not c or min(c)[0]>4: lost.append((round(X,1),round(g,1))); continue
    k=min(c)[1].strip(); s.sort(); T[k].append((round(X,1),round(g,2),s[0],s[-1]))
H={'C':(64.75,5.4),'D':(54.25,None),'E':(45.25,5.8),'F':(36.75,5.8)}
print('lost',lost)
out={}
for k,v in T.items():
    v.sort(); out[k]=[{'x_ft':a[0],'girth_ft':a[1],'size_in':list(a[2]),'rim_in':list(a[3])} for a in v]
    print(k,len(v),v[0][0],v[-1][0],collections.Counter(a[2] for a in v).most_common(6))
json.dump(out,open(S+'/porttable.json','w'))
# seams
L=[]
for q in segs:
    p=[[round((5716-u[0])/6,2),round((1454-u[1])/6,2)] for u in q]
    if all(-3<u[0]<890 and -6<u[1]<120 for u in p): L.append(p)
json.dump(L,open('refs/exterior/cad/titanic9-segments-ship-ft.json','w'),separators=(',',':')); print(len(L))
