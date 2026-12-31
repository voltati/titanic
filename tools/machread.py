#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""machread.py: converts eye readings on the gridded machinery drawings to ship coordinates -> refs/below/grid/machinery.json
Readings are pixels on a reduced view W wide; the calibration of the drawing does the rest."""
import json,os,subprocess,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,R+'/tools'); import grid
def aff(name):
    c=json.load(open(f'{R}/refs/below/sections/{name}.json')); P=[p for p in c['points'] if not p.get('check')]
    A=[[p['px'][0],p['px'][1],1] for p in P]; u=grid.lsq(A,[p['ship'][0] for p in P]); v=grid.lsq(A,[p['ship'][1] for p in P])
    return lambda x,y:(u[0]*x+u[1]*y+u[2],v[0]*x+v[1]*y+v[2])
out={}
def rd(name,W,src,d):
    f=aff(name);k=src/W
    for n,b in d.items():
        if len(b)==2: a=f(b[0]*k,b[1]*k); r=[round(a[0],1),round(a[1],1)]
        elif len(b)==3: a=f(b[0]*k,b[1]*k); s=f((b[0]+b[2])*k,b[1]*k); r=dict(c=[round(a[0],1),round(a[1],1)],dia=round(2*abs(s[0]-a[0]),1))
        else:
            q=[f(b[i]*k,b[j]*k) for i in(0,1) for j in(2,3)]; us=sorted(p[0] for p in q); vs=sorted(p[1] for p in q)
            r=[round(sum(us[:2])/2,1),round(sum(us[2:])/2,1),round(sum(vs[:2])/2,1),round(sum(vs[2:])/2,1)]
        out[name.split('-')[0]+':'+n]=r; print(name.split('-')[0],n,r)
rd('plate8-engine-plan',2281,3931,{'LP aft P':(1172,567,74),'IP P':(1418,570,70),'HP P':(1740,576,50),'LP fwd P':(1989,580,75),'LP aft S':(1169,1100,74),'IP S':(1413,1100,69),'HP S':(1736,1099,49),'LP fwd S':(1985,1098,74),
'IP valve P':(1533,573),'HP valve P':(1627,574),'LP aft valves P':(1283,570),'LP fwd valves P':(1877,578),
'bedplate P':(1085,2083,412,725),'bedplate S':(1080,2075,942,1257),'turbine casing':(345,728,630,1033),'turbine fwd bearing and thrust':(745,960,770,890),'turbine aft bearing':(290,405,755,905),
'main condenser P':(320,605,350,577),'main condenser S':(318,600,1080,1310),'thrust block P':(662,1020,517,610),'thrust block S':(660,1015,1060,1147),'change valve P':(935,705,78),'change valve S':(930,965,78),
'air pump P aft':(350,612),'air pump P fwd':(595,612),'air pump S aft':(350,1050),'air pump S fwd':(593,1052),'circ pump P aft':(448,640,250,330),'circ pump P fwd':(668,862,250,330),'circ pump S aft':(440,632,1335,1412),'circ pump S fwd':(662,857,1337,1412),
'feed tank P':(908,1000,362,488),'feed tank S':(904,995,1178,1305),'evaporator 1':(220,1177,36),'evaporator 2':(220,1288,36),'evaporator 3':(220,1386,36),
'refrigerating engine aft':(1103,1318,248,365),'refrigerating engine fwd':(1368,1587,242,360),'hotwell pump P1':(1670,205),'hotwell pump P2':(1757,203),'hotwell pump S1':(1657,1465),'hotwell pump S2':(1744,1470),'hotwell tank P':(1686,1750,240,286),'hotwell tank S':(1672,1737,1384,1432),
**{f'main feed pump P{i+1}':(x,205) for i,x in enumerate((1827,1911,2011,2097))},**{f'main feed pump S{i+1}':(x,1465) for i,x in enumerate((1812,1895,1995,2079))},
'feed filters P':(2022,2122,296,387),'feed filters S':(2012,2114,1287,1378),'aux condenser':(1420,1603,1434,1515),'aux circ pump':(1455,1415),'aux air pump':(1575,1411),
**{f'aux pump S{i+1}':p for i,p in enumerate(((1128,1322),(1270,1322),(1395,1305),(1594,1325),(1127,1448),(1270,1450)))},**{f'small pump S{i+1}':(x,1320) for i,x in enumerate((1786,1835,1884))},'pump P1':(1663,363),'pump P2':(1886,365),'pump P3':(1340,180),
**{f'turbine room pump {i+1}':p for i,p in enumerate(((818,380),(818,475),(813,1192),(812,1288)))},'contact heater':(2081,838,46),'main stop valve P':(2086,706),'main stop valve S':(2083,973),
**{f'pillar {i+1}':p for i,p in enumerate(((1357,836),(1598,836),(1839,838),(1362,390),(1604,390),(1845,390),(1354,1278),(1595,1280),(1835,1281),(653,326),(699,631),(696,1037),(648,1338)))},'exhaust pipe P':(1080,1965,680,750),'exhaust pipe S':(1080,1965,926,1005),
'bulkhead L':(1030,836),'bulkhead M outboard P':(182,400),'bulkhead M centre':(135,830),'bulkhead K':(2132,836)})
rd('plate7-engine-elevation',2272,3917,{'LP aft cyl':(1105,1335,878,1018),'IP cyl':(1355,1570,880,1025),'HP cyl':(1593,1790,882,1025),'LP fwd cyl':(1830,2062,882,1028),'crank line fwd':(2060,1357),'crank line aft':(1060,1349),'bedplate':(1088,2065,1366,1440),'working platform':(1080,2080,1183,1190),
'change valve':(893,1000,910,1057),'emergency dynamo':(625,757,597,690),'direct contact heater':(2038,2130,518,700),'surface heater':(2015,2100,1180,1235),'turning wheel':(1068,1350,80),'turbine casing':(355,735,1085,1265),'condenser exhaust trunk':(370,587,990,1085),'gallery kitchen funnel duct':(870,925,97,520),'crane beam':(1040,2135,720,737),'shaft at M':(180,1293),'line shaft at M':(205,1337)})
rd('plate6-boiler-rooms-1-2',1800,5355,{'boiler BR1':(133,230,676,808),'boiler BR2':(548,714,672,807),'fan BR1':(195,540),'fan BR2':(718,530),'uptake BR1 foot':(228,640),'uptake BR2 foot':(730,640),'smoke box joint D deck':(303,463,428,433),'funnel casing inner':(303,460,90,428),'fan air shaft fwd':(485,522,90,420),'fan air shaft aft':(242,282,90,570),'bunker':(300,500,570,828),'pump room':(400,470,745,828),'bulkhead J':(400,700),'fidley opening at E between uptakes':(348,400,500,570)})
rd('fig44-boiler-rooms-1-2',1009,2017,{**{f'boiler {i+1}':(x,1026,73.5) for i,x in enumerate((146,304,465,623,780))},'casing at C':(367,546,500,670),'side bunker top':(790,860,840,905),'furnace low':(780,1077,20),'furnace inboard':(742,1055,20),'furnace outboard':(819,1055,20),'uptake foot':(800,950),'uptake at F deck':(655,840),'dining saloon wall':(643,800),'fan casing at D-E':(396,522,682,737)})
g=lambda x0,x1,y0,y1:(1400-y1,1400-y0,x0,x1)
rd('fig53-reciprocating-engine-room',1400,2800,{'engine S axis at crank':(1400-912,733),'engine P axis at crank':(1400-492,733),'cylinder S':g(354,478,848,978),'cylinder P':g(354,478,428,558),'exhaust pipe S':(1400-798,413,42),'exhaust pipe P':(1400-606,413,42),'bedplate S':g(745,803,788,1035),'casing C-D':g(82,213,576,828),'casing D-E':g(213,325,420,983),'casing E-F':g(325,432,377,1027),'casing F-G':g(432,535,351,1052),'platform':(1400-702,743),'refrig engine':g(660,745,238,328),'workshop flat P':(1400-250,633),'direct contact heater':g(66,206,667,736),'floor plates':(700,743)})
rd('fig51-turbine-room',1400,2800,{'turbine axis':(700,690),'turbine casing':g(530,815,570,832),'shaft P':(1400-484,731),'shaft S':(1400-918,729),'condenser P':g(455,712,315,484),'condenser S':g(450,712,917,1087),'emergency dynamo P':g(130,200,600,640),'emergency dynamo S':g(130,200,755,790),'casing C-E':g(75,318,570,825),'circulating engine P':g(580,675,240,285),'change valve P':(1400-615,440),'change valve S':(1400-787,440)})
json.dump(out,open(R+'/refs/below/grid/machinery.json','w'),indent=0)
