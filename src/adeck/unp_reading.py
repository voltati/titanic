# SPDX-License-Identifier: GPL-3.0-or-later
"""unp_reading.py  reads places off figure 81: on('x',387.4,px,py) gives (x,y,h) on the plane X=387.4 ft"""
import json,os,sys
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));sys.path.append(R+'/src/ddeck')
from cam import project
p=json.load(open(R+'/parts/adeck/reading-cam.json'))
def on(ax,c,px,py):
    i='xyh'.index(ax);F=[k for k in range(3) if k!=i];q=[398,-14,5.];q[i]=c
    for _ in range(40):
        a=project(p,'s',tuple(q));J=[]
        for k in F:
            z=list(q);z[k]+=.01;b=project(p,'s',tuple(z));J.append([(b[0]-a[0])/.01,(b[1]-a[1])/.01])
        e=[px-a[0],py-a[1]];D=J[0][0]*J[1][1]-J[1][0]*J[0][1]
        d=[(e[0]*J[1][1]-e[1]*J[1][0])/D,(J[0][0]*e[1]-J[0][1]*e[0])/D]
        for k,v in zip(F,d):q[k]+=max(-3,min(3,v))
    return [round(v,2) for v in q]
if __name__=='__main__':
    f=lambda n,*a:print(f'{n:26}',on(*a))
    W=p['fw']
    for n,x,y in[('dado top at stub',1195,812),('dado top right',1650,860),('stub foot',1195,905),('cornice foot over bracket',1395,470),('ceiling corner',1410,425),('panel l bottom',1450,800),('panel l top',1430,490),('panel r top',1655,425),('panel r bottom',1650,810),('sconce 1',1385,650),('sconce 1 shade top',1400,597),('sconce 2',1712,620),('sconce foot 1',1388,705),('roundel centre',1303,587),('roundel top',1303,545),('roundel bottom',1303,628),('door head',1300,650),('door jamb l',1280,650),('door jamb r',1335,650),('door foot',1280,805),('arch capital',1210,610),('arch spring r',1200,590),('arch crown',1140,563),('arch spring l',978,640),('port capital',965,655),('port col foot',965,790),('col 2',1245,600),('port roundel',930,665),('port door l',918,700),('port door r',940,700),('port wall end',890,640)]:f(n,'x',W,x,y)
    A=411.6
    for n,x,y in[('mantel top far',293,738),('mantel top near',100,722),('mirror top',178,465),('mirror bottom',193,625),('mirror l',149,548),('mirror r',228,545),('clock top',195,615),('clock base',200,722),('sconce',312,670),('frieze foot far',330,600),('dado far',335,805),('opening top l',178,812),('opening r',248,800),('opening foot',235,960)]:f('aft '+n,'x',A if 'mantel' not in n and 'clock' not in n else A-1.2,x,y)
    for n,x,y in[('bow win1 l',453,616),('w1 r',511,622),('w1 foot',480,778),('w2 l',582,628),('w2 r',662,630),('w2 foot',620,776),('w3 l',735,632),('w3 r',800,634),('w3 foot',765,776),('cornice',620,612),('pier 1',420,600)]:f(n,'y',-30.5,x,y)
    for n,x,y in[('recess w l',1015,635),('recess w r',1092,632),('recess w foot',1050,780),('recess cornice foot',1050,628),('recess ceiling',1010,600),('recess floor',1050,845),('panel l',1130,655),('panel r',1167,655),('corner',1180,640)]:f(n,'y',-28,x,y)
    H=p['top']
    for n,x,y in[('bowl a',330,140),('bowl b',1380,295),('bowl c',395,437),('bowl d',425,555),('bowl e',703,527),('bowl f',637,588),('bowl g',1073,492),('mid orn',890,245),('beam near l',185,285),('beam r',1415,425),('beam l far',265,340)]:f(n,'h',H,x,y)
    for n,x,y in[('step 1 foot',1000,880),('col foot',860,985),('fender corner',300,935),('fender near',235,1040)]:f(n,'h',0,x,y)
