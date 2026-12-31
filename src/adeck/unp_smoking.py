# SPDX-License-Identifier: GPL-3.0-or-later
"""Points of parts/adeck/fig82-scaled.png laid on planes of the smoking room. on('x'|'y'|'h', value, px, py)"""
import sys,json,os
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));sys.path.append(R+'/src/ddeck')
from cam import project
q=json.load(open(R+'/parts/adeck/smoking-cam.json'))
def on(a,v,px,py):
    i='xyh'.index(a);J=[k for k in range(3) if k!=i];P=[612.,0.,5.];P[i]=v
    for _ in range(60):
        r=project(q,'m',P);e=(px-r[0],py-r[1])
        if abs(e[0])+abs(e[1])<1e-3:break
        c=[]
        for k in J:
            T=P[:];T[k]+=.01;t=project(q,'m',T);c.append(((t[0]-r[0])/.01,(t[1]-r[1])/.01))
        d=c[0][0]*c[1][1]-c[1][0]*c[0][1]
        P[J[0]]+=max(-6,min(6,(e[0]*c[1][1]-c[1][0]*e[1])/d));P[J[1]]+=max(-6,min(6,(c[0][0]*e[1]-c[0][1]*e[0])/d))
    return [round(t,2) for t in P]
if __name__=='__main__':
    for n,a,v,L in [
     ('casing port face','y',-10.9,[('arch head',138,315),('glass spring',138,470),('glass foot',138,866),('glass left',47,700),('glass right',228,700),('figure foot',138,828),('figure top',138,500),('bracket top',138,890),('dado cap',160,990),('field top',138,1040),('field foot',138,1180),('field l',55,1100),('field r',222,1100),('skirt',138,1210),('floor',310,1235),('entab foot',270,450),('entab top',270,330),('col',262,700)]),
     ('fire wall','x',632.8,[('niche s l',1005,800),('niche s r',1080,800),('niche s head',1042,690),('niche s foot',1042,890),('glass s l',1020,800),('glass s r',1063,800),('glass s top',1042,732),('glass s foot',1042,850),('niche p l',1500,800),('niche p r',1612,800),('niche p top',1558,635),('niche p foot',1558,920),('glass p l',1532,800),('glass p r',1585,800),('glass p top',1558,710),('glass p foot',1558,858),('breast l',1095,700),('breast r',1455,700),('paint l',1185,740),('paint r',1378,740),('paint top',1280,700),('paint foot',1280,820),('mantel top',1255,850),('mantel l',1125,850),('mantel r',1390,850),('open l',1185,950),('open r',1320,950),('open top',1255,905),('dado',1010,908),('cornice foot',1570,600),('cornice top',1570,565),('pil cap',1665,620),('garland',1280,665)]),
     ('aft wall','x',637.4,[('win l',845,780),('win r',942,780),('win foot',895,862),('win top',895,712),('transom',895,745),('pediment top',890,650),('panel l',735,780),('panel r',800,780),('panel top',768,700),('panel foot',768,875),('sconce',765,765),('corner top',709,655)]),
     ('stbd bay','y',31.6,[('win l',368,780),('win r',438,780),('win top',404,735),('win foot',404,850),('lunette top',395,650),('lunette foot',395,695),('lun l',345,690),('lun r',445,690),('sconce',457,790)]),
     ('post','y',-10.8,[('cap top',1163,463),('cap foot',1163,600),('base',1165,925),('foot',1165,1129)]),
     ('ceiling','h',11.9,[('lamp1',972,75),('lamp2',1165,342),('lamp3',732,440),('lamp4',943,538),('lamp5',1315,538),('lamp6',457,528),('lamp7',487,618),('lamp8',1040,583),('lamp9',805,633),('lamp10',615,635),('lamp0',12,80),('lampR',1800,490)]),
     ('floor','h',0,[('tile a',35,1330),('tile b',120,1400),('tile c',205,1470),('tile d',300,1360),('tile e',390,1420)])]:
        print(n)
        for m,x,y in L:
            try:print('   ',m,on(a,v,x,y))
            except Exception as e:print('   ',m,e)
