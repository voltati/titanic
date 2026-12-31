#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""seccal.py: writes grid.py calibrations for the machinery sections and engine plates.
Pixel readings were taken by eye on reduced views; k scales them to the stored image."""
import json,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/refs/below/sections/'
from PIL import Image
D=dict(boat=(92.25,92.5),A=(82.75,83),B=(73.75,74),C=(64.75,65),D=(54.25,54.5),E=(45.25,45.5),F=(36.75,37),G=(28.75,29))
def sh(x,g):
    d=(x-426)/425; k={'u':(11.5,4),'l':(13,5)}[g]; return k[0 if d<0 else 1]*d*d
def dz(n,x,c=0): return round(D[n][c]+sh(x,'u' if n in('boat','A','B','C') else 'l'),2)
def out(name,view,k,pts,extent,note,**kw):
    j=dict(image=name+'.png',view=view,model='affine',extent=extent,points=[dict(name=n,px=[round(a*k),round(b*k)],ship=[u,v],check=c) for n,a,b,u,v,c in pts],note=note,**kw)
    json.dump(j,open(R+name+'.json','w'),indent=1)
W=lambda n:Image.open(R+n+'.png').size[0]
# Fig 44, read at 150 dpi, right half = starboard at frame 8 looking forward
x=453
out('fig44-boiler-rooms-1-2','SECTION-boiler',2,
 [('stbd side at E',881,790,46,42,False),('port edge at F',40,832,-46,36.75+.05,False),('keel',462,1168,0,0,False),
  ('boat deck stbd',865,321,44.2,92.25,False),('A stbd',868,409,44.4,82.75,True),('B stbd',871,491,44.7,73.75,True),('C stbd',874,574,45,64.75,True),('D stbd',877,671,45.5,54.25,True),('F stbd',880,832,46,36.75,True),('G stbd',881,906,46,28.75,True),('boat deck port',45,331,-44.2,92.25,False),('D port',40,678,-45.5,54.25,True)],
 [-50,-2,50,104],'Shipbuilder June 1911 Fig 44. BOTH halves show the starboard side: left half is boiler room 1 at 24A looking aft (mirror it), right half boiler room 2 at 8A looking forward.',x=450)
def rot(o): return [(n,1400-b,a,u,v,c) for n,a,b,u,v,c in o]
X=560
out('fig53-reciprocating-engine-room','SECTION-recip',2,rot(
 [('C stbd side',90,1270,45.8,dz('C',X),False),('C port side',90,133,-45.8,dz('C',X),False),('D stbd',221,1275,46,dz('D',X),True),('E port',334,129,-46,dz('E',X),True),('F stbd',441,1277,46,dz('F',X),False),('F port',441,127,-46,dz('F',X),False),('G centre',532,702,0,dz('G',X,1),True),('tank top',806,702,0,6.5,True),('keel',886,702,0,0,False)]),
 [-50,-2,50,72],'Shipbuilder June 1911 Fig 53, looking aft: starboard on the left. Station taken as X 560, not printed.',x=560)
X=615
out('fig51-turbine-room','SECTION-turbine',2,rot(
 [('C a',84,1266,45.5,dz('C',X),False),('C b',84,126,-45.5,dz('C',X),False),('D a',214,1272,45.8,dz('D',X),True),('E b',327,126,-46,dz('E',X),True),('F a',436,1277,46,dz('F',X),False),('F b',436,122,-46,dz('F',X),False),('tank top',815,702,0,5.25,True),('keel',884,702,0,0,False)]),
 [-50,-2,50,72],'Shipbuilder June 1911 Fig 51. Side not printed; the drawing is nearly symmetrical. Taken as looking aft like Fig 53. Station taken as X 615.',x=615)
n='plate7-engine-elevation'; k=W(n)/1900
fx=lambda f:426+3*f
out(n,'PROFILE',k,
 [('frame 53 L deck G',868,914,fx(53),dz('G',fx(53),1),False),
  ('boat 72',131,82,fx(72),dz('boat',fx(72),1),False),('boat 31',1748,81,fx(31),dz('boat',fx(31),1),False),('E 72',131,692,fx(72),dz('E',fx(72),1),True),('C 53',871,443,fx(53),dz('C',fx(53),1),True),('D 41',1343,583,fx(41),dz('D',fx(41),1),True),('E 31',1745,706,fx(31),dz('E',fx(31),1),False),('F 31',1745,818,fx(31),dz('F',fx(31),1),True),('tank top 31',1745,1211,fx(31),6.5,False),('tank top 64',439,1209,fx(64),5.25,False)],
 [510,-2,645,102],'Shipbuilder June 1911 Plate VII.')
n='plate8-engine-plan'; k=W(n)/1900
out(n,'PLAN-T',k,
 [('67 top',308,107,fx(67),-44.0,True),('53 cl',857,695,fx(53),0,False),('31 cl',1745,698,fx(31),0,False),('67 cl',305,693,fx(67),0,False),('39 cl',1415,697,fx(39),0,True),('45 cl',1178,696,fx(45),0,True),('L top side',861,92,fx(53),-45.4,False),('L bottom side',853,1295,fx(53),45.4,False)],
 [510,-50,645,50],'Shipbuilder June 1911 Plate VIII. Half breadth at frame 53 taken as 45.4 ft from the tank top plan scale; centreline from the turbine shaft and centre pillars.')
n='plate6-boiler-rooms-1-2'; k=W(n)/1800
out(n,'PROFILE',k,
 [('J 18A F',400,570,480,37.05,False),('K 30A F',106,572,516,37.2,True),('H 2A F',786,569,432-0,37,True),('J 18A A',400,189,480,83.06,False),('A at 30A',104,193,516,83.2,False),('C at 30A',104,342,516,65.2,True),('H 2A E',785,497,432,45.5,False),('tank top J',400,828,480,5.25,False)],
 [428,-2,520,96],'Shipbuilder June 1911 Plate VI, left half: elevation of boiler rooms 1 and 2.')
