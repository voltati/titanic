#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Write records/openings.json (stair zone entries only) and src/stair/dims.json from datum, room record and plan readings.
u = feet aft of the landing nosing. x = u + X0, where X0 comes from the room record at run time."""
import json, math, os
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))+'/'
rec=json.load(open(R+'records/rooms-grand-staircase-forward.json')); dat=json.load(open(R+'records/datum.json'))
X0=rec['plan_points_A']['port landing newel'][0]
GA='1911 GA plate, refs/below/plans/PLAN-%s.png'; STA='refs/earlier-film/stairA.jpg (Olympic), solved in src/stair/solve_photos.py'
VHL='refs/exterior/trma/vhl.txt, teak windows 2 ft 4 in by 3 ft 11 in plus 15 in arch'
d=dict(X0=X0,wall=-5.7,well_y=10.05,jog_u=15.0,jog_y=8.4,apex=20.3,foot_u=8.0,foot_y=8.65,land_y=4.7,going=.975,side_going=.925,
 risers=dict(boat=[12,7],A=[12,6],B=[12,6],C=[13,8]),riser=.5,hall_y=28.0,wall_t=.6,aft=25.4,vest_u=19.2,vest_y=21.9,
 lift=[-13.6,-6.7],lift_y=9.85,dome=[7.0,11.85,10.15,18.45,19.9,5.3],roof=18.95,fwd_house_y=23.2,ext_u=[-13,47],deck_edge=46,
 D=dict(nM=14,nS=7,ref_u=12.7,newel_u=11.85,pier_u=9.4,well_u=9.4))
json.dump(d,open(R+'src/stair/dims.json','w'),indent=1)
def zdeck(deck,x,y):
    a=dat['decks_amidships'][deck]; k=dat['sheer']['k']['CBA' if deck in('boat','A','B','C') else 'DEFG']
    return a['z_side_ft']+(k['fwd'] if x<426 else k['aft'])*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
O=[]; m=lambda v: round(v*.3048,4)
def add(id,kind,deck,joins,conf,src,u=None,y=None,sill=0,top=None,plane=None,poly=None,**k):
    e=dict(id=id,kind=kind,deck=deck,joins=joins,conf=conf,src=src,owner='stair')
    if poly: e['poly_ft']=[[round(X0+a,3),round(b,3)] for a,b in poly]; e['poly_m']=[[m(X0+a),m(b)] for a,b in poly]
    else:
        xx=[X0+u[0],X0+u[1]] if isinstance(u,(list,tuple)) else [X0+u]*2; yy=list(y) if isinstance(y,(list,tuple)) else [y]*2
        z=zdeck(deck,sum(xx)/2,sum(yy)/2)
        e.update(wall_plane='x' if xx[0]==xx[1] else 'y',x_ft=[round(v,3) for v in xx],y_ft=[round(v,3) for v in yy],x_m=[m(v) for v in xx],y_m=[m(v) for v in yy],
                 above_deck_ft=[sill,top],z_m=[m(z+sill),m(z+top)])
    e.update(k); O.append(e)
def arc(n=24):
    s=d['apex']-d['jog_u']; r=(d['jog_y']**2+s*s)/(2*s); c=d['apex']-r; t=math.asin(d['jog_y']/r)
    return [(c+r*math.cos(t-2*t*i/n),r*math.sin(t-2*t*i/n)) for i in range(n+1)]
W=d['well_y']
add('stair-well-boat','stairwell','boat',['A deck entrance hall','Boat Deck entrance hall'],'B',GA%'BOAT'+', outline +-1 ft; after corner and arc set 0.8 to 0.9 ft further aft, where the Rau photo and '+STA+' both put them',
    poly=[(-5.7,W),(d['jog_u'],W)]+arc()+[(d['jog_u'],-W),(-5.7,-W)])
for dk,lo in(('A','B'),('B','C'),('C','D')):
    add('stair-well-'+dk,'stairwell',dk,[lo+' deck hall',dk+' deck hall'],'C' if dk=='B' else 'B',GA%dk+(', Olympic arrangement. No original Titanic plan of this stair found. The modern reconstruction in records/rooms-grand-staircase-forward.json, stair-B, has its aft edge at X 324.4 +-1.5 ft' if dk=='B' else ', Olympic arrangement. No Titanic plan of this stair found'),poly=[(-5.7,W),(6.9,W),(8,8.9),(8,-8.9),(6.9,-W),(-5.7,-W)])
e_=d['D']['well_u']
add('stair-well-D','stairwell','D',['E deck','Reception Room'],'B',GA%'D'+'. After edge moved aft by 1.4 ft to the pier, which refs/rooms/ddeck/rau-reception.jpg (Olympic) puts at X 324.0',poly=[(-5.7,W),(e_-1.1,W),(e_,8.9),(e_,-8.9),(e_-1.1,-W),(-5.7,-W)],status='open. Plain E supplies the flight to D and the landing')
for dk in 'ABCD':
    add('lift-shafts-'+dk,'liftwell',dk,['shaft below','shaft above'],'B',GA%dk,poly=[(-13.6,-9.85),(-6.7,-9.85),(-6.7,9.85),(-13.6,9.85)],note='Three cars, D deck lobby to A deck. They stop at A deck')
c,a,b=d['dome'][:3]
add('dome-ring','skylight','boat',['Boat Deck entrance hall','dome housing on the house roof'],'B','Measured on three Olympic photographs, src/stair/solve_photos.py. Error about 1.5 ft',poly=[(c+a*math.cos(i*math.pi/24),b*math.sin(i*math.pi/24)) for i in range(48)],plane='house roof')
win=dict(sill=2.4,top=7.57,arch_rise_ft=1.25)
for i,u in enumerate((-3.1,3.0,9.1,15.2)):
    for s,n in((1,'stbd'),(-1,'port')):
        meas=s>0 and i<3
        add(f'boat-win-{n}-{i+1}','window','boat',['Boat Deck entrance hall','open Boat Deck'],'B' if meas else 'D',(STA+'; ' if meas else 'Mirrored or continued at the same 6.1 ft pitch. ')+VHL,u=(u-1.167,u+1.167),y=s*28,**win)
        if i!=2: add(f'A-win-{n}-{i+1}','window','A',['A deck entrance hall','A deck promenade'],'D','Position copied from the Boat Deck. Shipbuilder Fig 73 shows arched windows here. '+VHL,u=(u-1.167,u+1.167),y=s*28,**win)
for s,n in((1,'stbd'),(-1,'port')):
    add('boat-win-fwd-'+n,'window','boat',['Boat Deck entrance hall','open Boat Deck'],'B' if s>0 else 'D',STA if s>0 else 'Mirrored',u=-5.7,y=sorted((s*24.6,s*26.93)),**win)
H=6.6; DS=' Height 6.6 ft assumed (D)'
for dk,nm in(('boat','Boat Deck'),('A','A deck')):
    out='open Boat Deck' if dk=='boat' else 'A deck promenade'
    add(dk+'-vest-port-outer','door',dk,[nm+' port vestibule',out],'B',GA%dk.upper()+DS,u=25.4,y=(-27,-24.6),top=H,hinge_y_ft=-27,swing_deg=-90)
    add(dk+'-vest-port-inner','door',dk,[nm+' entrance hall',nm+' port vestibule'],'B',GA%dk.upper()+DS,u=(21.9,24.4),y=-21.9,top=H,hinge_x_ft=round(X0+24.4,3),swing_deg=90)
    add(dk+'-vest-stbd-inner','door',dk,[nm+' entrance hall',nm+' starboard vestibule'],'B' if dk=='A' else 'D',(GA%'A' if dk=='A' else 'No door mark on the plate. Copied from A deck')+'.'+DS,u=(21.9,24.4),y=21.9,top=H,hinge_x_ft=round(X0+24.4,3),swing_deg=-90)
add('boat-vest-stbd-outer','door','boat',['Boat Deck starboard vestibule','open Boat Deck'],'B',GA%'BOAT'+DS,u=(21.9,24.4),y=28,top=H,hinge_x_ft=round(X0+24.4,3),swing_deg=-90)
add('boat-gym','door','boat',['Boat Deck starboard vestibule','Gymnasium'],'B',GA%'BOAT'+DS,u=25.4,y=(24.6,27),top=H,hinge_y_ft=27,swing_deg=90,swing_conf='D')
add('A-vest-stbd-outer','door','A',['A deck starboard vestibule','A deck promenade'],'B',GA%'A'+DS,u=25.4,y=(24.6,27),top=H,hinge_y_ft=27,swing_deg=90,swing_conf='D')
for s,n in((1,'stbd'),(-1,'port')):
    add('A-side-'+n,'door','A',['A deck entrance hall','A deck promenade'],'B',GA%'A'+DS,u=(7.5,10.0),y=s*28,top=H,hinge_x_ft=round(X0+10,3),swing_deg=-90*s,swing_conf='D')
add('A-lounge-corridor','doorway','A',['A deck entrance hall','corridor to the Lounge'],'B',GA%'A'+DS,u=25.4,y=(10.4,15.7),top=H)
for dk,u,y0,y1,nm in(('B',25.4,9.4,14.9,'after corridors'),('B',-23.6,9.7,14.4,'forward corridors'),('C',26.7,23.2,27.3,'after corridors'),('C',-23.6,18.55,22.95,'forward corridors')):
    for s,n in((1,'stbd'),(-1,'port')):
        add(f"{dk}-corridor-{'aft' if u>0 else 'fwd'}-{n}",'doorway',dk,[dk+' deck hall',nm],'B',GA%dk+DS,u=u,y=sorted((s*y0,s*y1)),top=H)
p=R+'records/openings.json'; old=json.load(open(p)) if os.path.exists(p) else dict(meta={},openings=[])
old['meta']=dict(old.get('meta',{}),units='ft from the stem and the centre line, starboard positive; m keys in metres',stair_generator='src/stair/openings.py',rule='One entry per opening. Cut from here, never from a drawing. Each builder rewrites only its own owner entries.')
old['openings']=[o for o in old['openings'] if o.get('owner')!='stair']+O
json.dump(old,open(p,'w'),indent=1); print(len(O),'openings, X0',X0)
A=lambda dk:zdeck(dk,X0,0)
for a,b in(('boat','A'),('A','B'),('B','C'),('C','D')): print(a,b,'height at stair ft',round(A(a)-A(b),4),'in',round((A(a)-A(b))*12,2))
