#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""rooms_plan.py : pixel -> ship conversion for the 1911 GA plates and digitised furniture from The Shipbuilder
Figs 76, 80, 83. Writes refs/rooms/cal/plan-*.json and refs/rooms/work/furniture.json. Ship feet: X aft of stem, Y starboard +.
Run: python3 -I tools/rooms_plan.py   (add --draw to write overlay images for checking)"""
import json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,ROOT+'/tools'); import grid
SB=ROOT+'/refs/rooms/shipbuilder1911/sb-%d.jpg'
# --- GA plate calibration: longitudinal anchors (px, X ft), piecewise linear. A and boat deck are straight fits.
AN=dict(B=[(10683,0),(4698.6,516),(380,882.75)],C=[(10633,.3),(4685,516),(379,882)],D=[(10607,.6),(4681,516)],
 E=[(10469,.8),(4544.8,516),(3744.3,585),(2336.5,705),(1697.1,759),(1013.6,816.5)],
 F=[(8732.2,144),(8134,195),(7490.7,249),(5494.4,420),(4798.2,480),(4380.4,516),(3598,585)],
 G=[(8717.9,144),(8126.3,195),(7490.7,249),(6823.7,306),(6164.7,363),(5498.3,420),(4801.7,480),(4390.1,516),(3598.7,585)])
CL=dict(A=[(8000,4859),(6200,4861),(5000,4870),(3500,4873)],boat=[(8400,3574),(6700,3584),(4300,3588)],
 B=[(8500,975),(7000,987),(6000,993),(4400,1006),(3500,1014),(2500,1023)],C=[(8400,2289),(6600,2300),(5800,2302),(4600,2306),(3500,2315)],
 D=[(8400,3483),(6600,3504),(5600,3514),(4400,3522)],E=[(8400,4789),(7000,4792),(5600,4804),(4400,4814)],F=[(8000,1002),(7000,1010),(5700,1027)],
 G=[(8800,2300),(7500,2316)])
def pl(an,p):
    an=sorted(an,reverse=True)
    for a,b in zip(an,an[1:]):
        if p>=b[0]: break
    return a[1]+(a[0]-p)*(b[1]-a[1])/(a[0]-b[0])
def X(deck,p):
    if deck=='A': return (10652.2-p)/11.574 if p>4675 else 516+(4675-p)/11.61
    if deck=='boat': return (10690.3-p)/11.611 if p>4699 else 516+(4699-p)/11.7
    return pl(AN[deck],p)
def Y(deck,px,py): return (py-pl(CL[deck],px))/11.62
def rect(deck,x0,y0,x1,y1):
    "plate px box -> [Xfwd,Yport,Xaft,Ystbd]"
    a,b=max(x0,x1),min(x0,x1); m=(a+b)/2; return [round(X(deck,a),1),round(Y(deck,m,min(y0,y1)),1),round(X(deck,b),1),round(Y(deck,m,max(y0,y1)),1)]
# --- working views used for reading coordinates: name -> (page px of origin, view px per page px)
K1=1500/930; K2=1500/1300
V=dict(a=(230,170,K1),b=(230,690,K1),c=(230,1250,K1),r=(100,300,K2),s=(100,1050,K2),t=(100,100,K2))
def pg(v,x,y): o=V[v]; return (o[0]+x/o[2],o[1]+y/o[2])
def P(name,v,x,y,sx,sy,check=False): return {'name':name,'px':[round(q,1) for q in pg(v,x,y)],'ship':[round(sx,2),round(sy,2)],'check':check}
def yA(px,py): return Y('A',px,py)
CAL={
 'plan-saloon-reception':(265,'ROOM-saloon/PLAN',[367.5,-46.5],[
   P('casing 2 fwd port corner','a',602,463,X('D',6694),Y('D',6694,3380)),P('casing 2 fwd stbd corner','a',914,460,X('D',6694),Y('D',6694,3624)),
   P('casing 2 aft port corner','b',598,408,X('D',6124),Y('D',6124,3388)),P('casing 2 aft stbd corner','b',910,409,X('D',6124),Y('D',6124,3628)),
   P('fan casing 3 fwd port corner','c',593,480,X('D',5395),Y('D',5395,3395)),P('fan casing 3 fwd stbd corner','c',903,485,X('D',5395),Y('D',5395,3638)),
   P('reception fwd wall at port shell','a',45,35,X('D',7003),-46.0,True),P('reception fwd wall at stbd shell','a',1483,37,X('D',7003),46.0,True),
   P('saloon aft wall at port shell','c',33,933,X('D',5064),-46.25),P('saloon aft wall at stbd shell','c',1468,948,X('D',5064),46.25)],
   [313,-47,484,47]),
 'plan-lounge-reading':(271,'ROOM-lounge/PLAN',[414,-32.5],[
   P('lounge aft wall, port side line','r',184,466,X('A',5170),yA(5170,4540)),P('reading room fwd wall port corner','r',1334,466,X('A',6335),yA(6335,4540)),
   P('lounge aft wall, stbd side line','s',184,250,X('A',5170),yA(5170,5199)),P('lounge fwd wall, stbd corner','s',856,248,X('A',5859),yA(5859,5199)),
   P('reading room stbd wall aft corner','r',850,907,X('A',5859),yA(5859,4985),True),P('casing 2 fan aft face at stbd','r',1147,907,X('A',6167),yA(6167,4985),True),
   P('casing 3 fan fwd face at port','r',367,675,X('A',5354),yA(5354,4752),True)],[372,-33,475,33]),
 'plan-smoking-verandah':(274,'ROOM-smoking/PLAN',[572,-32.5],[
   P('smoking room fwd wall, port line','t',1180,183,X('A',4015),yA(4015,4540)),P('smoking room aft wall, port line','t',440,183,X('A',3263),yA(3263,4545)),
   P('smoking room fwd wall, stbd line','t',1180,815,X('A',4015),yA(4015,5195)),P('smoking room aft wall, stbd line','t',440,815,X('A',3263),yA(3263,5197)),
   P('verandah aft wall, port corner','t',105,140,X('A',2911),yA(2911,4498),True),P('verandah aft wall, stbd corner','t',105,855,X('A',2911),yA(2911,5248),True),
   P('port verandah bay face','t',285,95,X('A',3090),yA(3090,4461),True),P('stbd verandah bay face','t',285,905,X('A',3090),yA(3090,5281),True)],[571,-37,669,37])}
# --- furniture, read from the views: (view,x,y,w,h) in view px
R='round table';T='rectangular table';O='oval table';S='settee';C='armchair';Q='square table';DQ='square table set diagonally'
def rec(tab,v): return [dict(type=T,v=v,x=a,y=b,w=c,h=d,seats=n) for a,b,c,d,n in tab]
SAL=rec([(88,90,24,44,2),(175,73,30,45,2),(294,83,48,60,4),(449,113,68,64,8),(152,198,64,50,5),(462,267,38,56,4),(151,350,64,48,6),(462,358,38,52,4),(151,503,66,44,6),(444,490,70,60,8),(81,597,20,36,2),(181,610,42,56,4),(280,583,22,38,2),(323,586,22,36,2),(444,647,70,46,6),(180,697,42,58,4),(76,765,24,42,2),(279,729,24,40,2),(320,729,24,40,2),(179,777,42,62,5),(443,805,68,64,8),
 (628,512,64,40,4),(756,556,60,60,6),(878,512,64,40,4),(627,648,64,46,5),(876,652,64,48,5),(755,724,60,48,4),(625,797,68,48,5),(876,799,64,46,5),
 (1069,117,68,66,8),(1227,82,46,44,4),(1345,83,40,46,2),(1429,99,22,40,2),(1365,213,66,46,5),(1051,272,38,54,4),(1051,366,38,54,4),(1364,365,66,48,6),(1065,492,66,60,8),(1364,511,66,44,6),(1186,587,18,34,2),(1226,587,18,34,2),(1327,619,42,50,4),(1432,598,22,42,2),(1057,653,56,46,6),(1327,703,42,58,4),(1184,739,18,34,2),(1225,739,18,34,2),(1327,781,42,62,5),(1431,776,30,42,2),(1062,807,66,60,8),
 (122,942,72,46,6),(454,936,42,58,4),(610,938,32,42,2),(887,940,36,40,2),(1051,937,42,56,4),(1380,950,70,44,6)],'b')+rec([
 (72,207,22,46,2),(174,194,44,62,5),(270,238,22,40,2),(316,239,22,40,2),(441,165,68,64,8),(174,269,44,54,4),(441,323,68,46,6),(174,355,42,58,4),(80,370,22,42,2),(270,389,22,40,2),(316,389,22,40,2),(140,473,64,48,6),(438,483,68,66,8),(138,626,66,40,6),(451,612,40,58,4),(450,703,40,56,4),(136,775,66,44,5),(75,872,20,42,2),(147,888,46,56,4),(435,858,68,66,8),
 (623,177,64,46,5),(873,180,60,46,5),(750,246,58,46,4),(621,323,64,46,4),(872,325,60,46,4),(748,398,58,48,4),
 (1059,170,68,64,8),(1323,201,44,52,5),(1428,220,24,38,2),(1181,250,18,36,2),(1219,250,18,36,2),(1323,281,42,54,4),(1052,327,58,46,6),(1321,367,42,48,4),(1180,398,16,36,2),(1217,398,16,36,2),(1419,376,22,42,2),(1356,480,68,48,6),(1053,488,60,66,8),(1355,634,68,46,6),(1040,620,36,54,4),(1040,710,36,58,4),(1354,783,68,42,5),(1414,886,22,46,2),(1334,902,44,56,4),(1053,866,68,68,8)],'c')
SAL+=[dict(type=R,v=v,x=x,y=y,w=72,h=72,seats=8) for v,x,y in (('b',304,238),('b',303,412),('b',1210,246),('b',1209,424),('c',290,558),('c',287,734),('c',1200,561),('c',1197,736))]
SAL+=[dict(type='long oval table',v='c',x=295,y=32,w=52,h=106,seats=10),dict(type='long oval table',v='c',x=1203,y=44,w=52,h=116,seats=10),dict(type='centre oval table',v='c',x=752,y=37,w=90,h=160,seats=12)]
SAL+=[dict(type='side table or sideboard, no chairs',v=v,x=x,y=y,w=w,h=h,seats=0) for v,x,y,w,h in (('b',321,655,20,40),('b',1186,657,18,34),('c',316,314,18,38),('c',1180,323,16,36),('b',755,425,32,12),('b',75,210,14,54),('b',74,457,16,54),('b',1441,234,14,60),('b',1441,484,14,60),('c',67,499,14,70),('c',66,759,14,60),('c',1436,517,14,56),('c',1434,770,14,56))]
def many(typ,v,L,w,h,seats=0): return [dict(type=typ,v=v,x=p[0],y=p[1],w=w,h=h,seats=p[2] if len(p)>2 else seats) for p in L]
REC=many(R,'a',[(282,246),(419,246),(124,384),(304,384),(130,527),(282,521),(414,523),(297,649),(294,820,3),(1113,250),(1251,254),(1229,385),(1411,388),(1118,527),(1247,524),(1413,532),(1229,653),(1225,825,3)],42,42,4)
REC+=many(O,'a',[(326,101,2),(426,785,2),(1200,101,2),(1091,796,2)],38,24)+many(O,'a',[(146,110,2),(131,240,1),(125,669,1),(133,803,1),(1378,109,2),(1397,243,1),(1399,675,1)],26,46)
REC+=many(S,'a',[(330,68),(428,832),(1201,67),(1093,838),(752,429)],96,34)+many(S,'a',[(92,240),(88,668),(1436,244),(1436,676)],34,88)+many(S+' across the corner','a',[(118,85),(107,828),(1410,88)],60,70)
REC+=many(C,'a',[(222,67),(181,138),(97,160),(295,125),(358,120),(165,243),(163,667),(158,778),(198,836),(393,766),(466,767),(1311,70),(1427,163),(1349,136),(1169,126),(1235,123),(1365,241),(1365,672),(1056,772),(1120,764),(1327,841)],28,30)
REC+=many(C+' standing alone','a',[(407,384),(407,655),(1112,384),(1112,660)],36,36)+many(C+' before the casing','a',[(622,428),(673,428),(829,428),(889,428)],38,32)+[dict(type='piano',v='a',x=1407,y=838,w=88,h=70,seats=0),dict(type='piano stool',v='a',x=1436,y=855,w=22,h=22,seats=1)]
LOU=many(S,'r',[(203,521),(307,521),(489,521),(539,521),(722,521),(831,625)],25,64)+many(S,'r',[(634,596)],64,26)+many(S+' set diagonally','r',[(773,722),(773,867)],40,62)+many(S,'s',[(207,194),(309,194),(489,194),(540,194),(723,194)],25,64)+many(S,'s',[(634,121)],64,26)
LOU+=many(T,'r',[(234,521,2),(338,523),(462,521),(568,522),(693,521),(799,629,1)],20,34)+many(T,'r',[(633,568,2)],48,20)+many(T,'s',[(234,192,2),(462,192),(568,193),(695,192)],18,32)+many(T,'s',[(633,151,2)],48,22)
LOU+=many(Q,'r',[(393,457,2),(631,457,2),(636,677,4),(636,903,4)],30,28)+many(Q,'s',[(395,260,2),(633,260,2)],32,28)+many(DQ,'r',[(801,521,4),(479,677,4),(479,902,4)],28,28)+many(DQ,'s',[(799,197,4)],28,28)
LOU+=[dict(type='oval table',v='r',x=396,y=571,w=54,h=32,seats=5),dict(type='oval table',v='s',x=399,y=153,w=54,h=32,seats=5),dict(type='large oval table',v='r',x=488,y=785,w=46,h=64,seats=0),dict(type='oval table',v='r',x=633,y=787,w=36,h=50,seats=5)]
LOU+=many(C,'r',[(549,697),(724,700),(830,717),(549,877),(723,875),(823,860),(585,586),(686,585),(330,473),(471,471),(561,472),(703,468)],28,28)+many(C,'s',[(580,126),(689,127),(325,247),(463,247),(564,247),(699,239)],22,22)
LOU+=many('column',  'r',[(525,675),(753,675),(525,900),(751,900)],11,11)
READ=many(S,'r',[(876,573),(1124,709),(1124,817)],22,58)+many(S,'r',[(1010,880)],56,22)+many(S+' set diagonally','r',[(892,867)],44,54)
READ+=many('double writing table','r',[(1009,461,2),(1242,488,2),(1243,658,2)],42,20)+many('double writing table','r',[(1301,572,2)],20,42)+many(Q,'r',[(1009,576,4),(1010,802,4)],28,26)+many(DQ,'r',[(1229,578,4)],28,28)+many(O,'r',[(929,509,3),(1088,503,3),(916,851,2)],30,28)
READ+=many(C,'r',[(945,650),(1039,651),(949,679),(1034,678),(949,710),(1038,709),(883,753),(1122,763)],22,22)+many('corner stand','r',[(870,484),(1146,481),(867,888),(1130,893)],14,14)
VP=many(S,'t',[(271,116)],64,18)+many(S,'t',[(417,232)],20,62)+many(T,'t',[(272,141,1)],36,18)+many(T,'t',[(393,233,2)],14,28)+many(R,'t',[(219,219,4),(305,219,4)],32,32)+many(Q,'t',[(207,363,3),(305,363,3)],22,20)+many('side table','t',[(408,370)],20,14)+many(C,'t',[(124,161),(177,148),(218,119),(329,121),(365,145),(417,160),(124,202),(124,327),(124,365)],16,16)
VS=many(S,'t',[(278,884)],64,18)+many(T,'t',[(276,859,1)],34,16)+many(R,'t',[(275,695,4),(219,788,4),(325,786,4)],32,32)+many(Q,'t',[(206,637,3),(336,637,3),(415,707,3),(415,813,3)],24,24)+many(C,'t',[(127,633),(127,674),(126,795),(126,833),(184,849),(227,881),(331,879),(379,846)],16,16)
SMO=many(S,'t',[(629,163),(998,160),(632,836),(1000,834)],68,24)+many(S,'t',[(1156,258),(820,500),(462,718),(1156,736)],20,66)+many(S+' set diagonally','t',[(1043,287),(695,460),(698,537),(1047,708)],48,52)+many('curved settee beside the fire','t',[(542,420),(542,580)],86,58)
SMO+=many(T,'t',[(629,191),(999,188),(631,808),(1000,805)],36,18)+many(T,'t',[(1129,256),(491,716),(1127,736),(644,498)],20,34)+many('small table set diagonally','t',[(1021,268,1),(1026,731,1)],24,28)+many(R,'t',[(939,249,2),(939,742,2)],30,30)+many(DQ,'t',[(611,256,4),(712,255,4),(611,734,4),(712,734,4)],28,28)+many(Q,'t',[(596,374,4),(727,373,4),(592,625,4),(727,625,4)],22,22)+many('double table between seats','t',[(786,229,2),(827,229,2),(789,767,2),(831,767,2)],20,38)
SMO+=many(C,'t',[(576,160),(684,160),(538,190),(503,208),(720,187),(754,204),(820,405),(820,443),(820,556),(820,597),(944,158),(1053,158),(905,186),(1089,183),(1127,202),(1156,205),(508,679),(523,718),(514,760),(463,794),(538,811),(573,838),(690,838),(716,810),(910,813),(945,838),(1057,840),(1090,806),(1121,796),(1156,790)],20,20)
SETS=dict(saloon=('plan-saloon-reception',265,SAL),reception=('plan-saloon-reception',265,REC),lounge=('plan-lounge-reading',271,LOU),reading=('plan-lounge-reading',271,READ),verandah_port=('plan-smoking-verandah',274,VP),verandah_starboard=('plan-smoking-verandah',274,VS),smoking=('plan-smoking-verandah',274,SMO))
def cals():
    for n,(p,view,org,pts,ext) in CAL.items():
        json.dump({'image':'../shipbuilder1911/sb-%d.jpg'%p,'view':view,'model':'affine','origin':org,'extent':ext,'points':pts,'note':'Olympic class plan, The Shipbuilder special number 1911. Ship coordinates come from the 1911 general arrangement plate (see records/rooms-spec.md, calibration).'},open(f'{ROOT}/refs/rooms/cal/{n}.json','w'),indent=1)
    return {n:grid.Cal(f'{ROOT}/refs/rooms/cal/{n}.json') for n in CAL}
def furniture(C_):
    out={}
    for room,(cn,_,L) in SETS.items():
        c=C_[cn]; o=[]
        for i,f in enumerate(L):
            x,y=pg(f['v'],f['x'],f['y']); k=V[f['v']][2]; u,v=grid.ap(c.Hi,x,y); a=grid.ap(c.Hi,x+f['w']/k,y); b=grid.ap(c.Hi,x,y+f['h']/k)
            dx=abs(a[0]-u)+abs(b[0]-u); dy=abs(a[1]-v)+abs(b[1]-v)
            o.append({'id':f'{room}-{i+1:03d}','type':f['type'],'x_ft':round(u,1),'y_ft':round(v,1),'x_m':round(u*.3048,2),'y_m':round(v*.3048,2),'size_fore_aft_ft':round(dx,1),'size_athwart_ft':round(dy,1),'seats':f['seats'],'px':[round(x),round(y)]})
        out[room]=o
    return out
if __name__=='__main__':
    c=cals(); F=furniture(c); json.dump(F,open(ROOT+'/refs/rooms/work/furniture.json','w'),indent=0)
    for n,k in c.items(): print(n,k.report()); [print('   %5.2f %s %s'%(e,'check' if q else 'fit  ',m)) for m,e,q in k.res]
    import collections
    for r,L in F.items(): print(r,len(L),'items, seats at tables',sum(f['seats'] for f in L),dict(collections.Counter(f['type'] for f in L)))
    t=[f for f in F['saloon'] if f['seats']]; print('saloon tables with chairs',len(t))
    if '--draw' in sys.argv:
        from PIL import Image,ImageDraw
        for p in(265,271,274):
            im=Image.open(SB%p).convert('RGB'); d=ImageDraw.Draw(im)
            for r,(cn,q,L) in SETS.items():
                if q!=p: continue
                for f in L:
                    x,y=pg(f['v'],f['x'],f['y']); k=V[f['v']][2]*2; d.rectangle([x-f['w']/k,y-f['h']/k,x+f['w']/k,y+f['h']/k],outline=(230,0,0) if f['seats'] else (0,90,230),width=2)
            im.save(sys.argv[-1]+'/ov%d.png'%p)
