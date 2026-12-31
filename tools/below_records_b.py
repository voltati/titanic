# SPDX-License-Identifier: GPL-3.0-or-later
"""machinery, bulkheads and holds records, unconfirmed block, index-below.csv"""
from below_lib import *
import glob,csv,re
F='refs/below/figs/p-%d.jpg'; OL='Olympic or shared drawing'
BR=[(6,204,240,[-26.2,-8.2,9.2,27.2],212.8,232.2,2),(5,257,295,[-34.4,-16.8,.5,18.2,35.2],266.1,285.8,2),(4,316,354,[-35,-17.1,.2,17.8,34.8],324.8,344.3,2),(3,372,411,[-34.8,-17.1,.4,17.9,34.9],380.7,400.3,2),(2,433,471,[-34.8,-17.1,.2,17.7,34.6],442.2,462,2),(1,493,516,[-34.9,-16.9,.4,17.9,35],501.3,512,1)]
boil=[]
TB=[q for q in PT['T']['rooms'] if q['kind']=='boiler']; assert len(TB)==29
for n,a,b,ys,x0,x1,e in BR:
    L=20 if e==2 else 11.75; g=sorted((q for q in TB if a<(q['x0']+q['x1'])/2<b),key=lambda q:q['y0']); assert len(g)==len(ys),n
    c=sum(q['x0']+q['x1'] for q in g)/2/len(g)
    for i,q in enumerate(g):
        y=round((q['y0']+q['y1'])/2,1); boil.append(I(f'boiler-{n}-{i+1}',f"{'double' if e==2 else 'single'}-ended boiler, {'6' if e==2 else '3'} furnaces",'B','GA SB F44',dict(deck='T',x_ft=[round(c-L/2,1),round(c+L/2,1)],centre_y_ft=y,centre_z_ft=15.8,dia_ft=15.75,length_ft=L,x_m=m([c-L/2,c+L/2]),centre_y_m=round(y*.3048,2),centre_z_m=4.82,dia_m=4.8),partition_id=q['id']))
def BK(room,end):
    q=[q for q in PT['T']['rooms'] if q['name']==f'coal bunker, boiler {room} {end}']; assert q,(room,end)
    y=min(45.6,max(max(abs(v['y0']),abs(v['y1'])) for v in q)); return rect('T',min(v['x0'] for v in q),max(v['x1'] for v in q),-y,y)
PB=[dict(rect('T',q['x0'],q['x1'],q['y0'],q['y1']),partition_id=q['id']) for q in PT['T']['rooms'] if q['name']=='passage through bunker, watertight door']
def HT(d,lo,hi):
    q=[q for q in PT[d]['rooms'] if q['kind']=='hatch' and lo<=q['x0']<=hi and q['x1']-q['x0']<20]; assert q,(d,lo); return rect(d,min(v['x0'] for v in q),max(v['x1'] for v in q),min(v['y0'] for v in q),max(v['y1'] for v in q))
eng=[]
for s,sg in(('P',-1),('S',1)):
    for c,name,d in(('LP fwd','forward low pressure',97),('HP','high pressure',54),('IP','intermediate pressure',84),('LP aft','after low pressure',97)):
        eng.append(I(f'cyl-{s}-{c.replace(" ","-")}',f'{name} cylinder, bore {d} in, stroke 75 in; box is the outside of the cylinder casting','B','SB P8 P7',M(f'plate8:{c} {s}',(33.6,42.9))))
mach=[
S('boiler-rooms','Six boiler rooms and 29 boilers',
 *[I(f'room-{n}',f'boiler room {n}, clear length between bunker faces','B','GA',rect('T',a,b,-44 if n!=6 else -40,44 if n!=6 else 40)) for n,a,b,*_ in BR],
 I('boiler-type','24 double-ended 15 ft 9 in diameter by 20 ft, 5 single-ended 15 ft 9 in by 11 ft 9 in, shell 1 11/16 in mild steel, three shell strakes on the long ones and one on the short, 215 lb per sq in','B','SB'),
 I('furnaces','159 Morison corrugated furnaces 3 ft 9 in inside diameter, Downie boltless fronts, Campbell firebars; per boiler end one low at Z 10.1 on the boiler axis and two at Z 12.5, 4.2 ft either side','B','SB F44'),
 I('surface','heating surface 144,142 sq ft, grate 3,466 sq ft','B','SB'),
 I('height','boiler axis at Z 15.8, so the lowest point of the shell is at Z 7.9; the seats under it are not described in the text','B','F44'),
 I('stokehold-floor','plate floor over the bilge pipes','D','INF',settle='boiler room section with the floor plates marked'),
 I('colours','boilers lagged and painted, fronts bare or black','D','INF',settle='photograph of an Olympic stokehold in service'),
 *boil,photos=[(F%237,OL),(F%238,'boilers in the Belfast works; the caption does not say which ship')],diff=[]),
S('uptakes','Uptakes, casings, funnels bases and fans',
 I('uptakes','each funnel takes the smoke of two adjoining rooms (first funnel rooms 6 and 5, second 4 and 3, third 2 and 1); branches join above the bulkhead between them','B','SB P6'),
 I('uptake-shape','from the boiler tops at Z 24 to 28 the uptakes slope up and inward, pass F deck about 21 ft off the centre line and join at Z 54, D deck, into one trunk 19.4 ft fore and aft','B','P6 F44'),
 *[I(f'casing-{k}',f'boiler casing {k} at B deck, about 20 ft wide','B','GA F44',rect('B',a,b,-10,10)) for k,a,b in((1,228.3,261),(2,345.7,378.2),(3,462.6,496))],
 I('fans','12 Sirocco stokehold fans on F deck, two for each room, eight 55 in, two 50 in, two 40 in, Allen motors, air shafts from the boat deck beside the casings','B','SB P6'),
 I('fan-places','boiler room 1 pair at X 505, room 2 pair at X 440; the other fan flats are named regions of F deck','B','P6 GA',P('F','stokehold fans')),
 I('fan-sizes','which rooms had the 50 and 40 in fans','D','INF',settle='fan order book of Davidson and Co, probably rooms 1 and 6'),
 I('escape','each boiler room has its own escape ladder (questions 4230 and 1991 of the inquiry); its exact line is not given','A','BOTQ'),
 photos=[(F%239,OL),(F%237,OL)]),
S('bunkers','Coal bunkers',
 *[I(f'bunker-{n}-{e}',f'cross bunker, boiler room {n} {e}','B','GA',BK(f'room {n}',e)) for n in(6,5,4,3,2,1) for e in('forward','after') if (n,e)!=(1,'after')],
 I('side','side bunkers between G and F deck, from about 36 ft off the centre line to the ship side; at boiler room 1 they are Y 36 to 43.4, Z 29 to 36; coal goes from there to the cross bunkers','B','SB F44'),
 I('doors','bunker doors at stokehold level opposite the furnaces','B','SB'),
 I('passage','passage through the bunkers near the centre line, about 9 ft long, watertight door at the bulkhead','A','BOT GA',PB),
 I('fire','coal fire in the bunker at bulkhead E was reported before the collision','A','BOTQ')),
S('ash','Ash gear and boiler room pumps',
 I('ejectors','10 See ash ejectors, two in each large room, and 4 ash hoists; discharge pipe rises to the ship side','B','SB P6'),
 I('pump-rooms','duplex pump room beside each bunker passage; for room 2 at X 471 to 480','B','SB P6',rect('T',*MC['plate6:pump room']))),
S('main-engines','Two reciprocating engines',
 I('type','four-cylinder triple expansion, 15,000 IHP each at 75 rpm; order from forward LP, HP, IP, LP','B','SB P8'),
 *eng,
 I('valves','HP one piston valve, IP two, each LP two slide valves in one chest; valves lie on the fore and aft line of the cylinders','B','SB P8',dict(deck='T',centre_x_ft={'LP fwd':532.4,'HP':548,'IP':553.9,'LP aft':569.5})),
 I('axes','engine centre lines at Y -16.6 and +16.6, crankshaft axis at Z 12.5','B','P8 F53 P7'),
 *[I(f'bedplate-{s}','bedplate, 195 tons, on the 78 in deep part of the inner bottom','B','SB P8 P7',M(f'plate8:bedplate {s}',(6.6,11.5))) for s in 'PS'],
 I('columns','columns between bedplate and cylinders, 21 tons; take the shape from the Fig 53 and Plate VII crops','B','SB F53 P7'),
 I('shafts','crank and thrust shafts 27 in diameter with 9 in bore, crankshaft 118 tons','B','SB'),
 *[I(f'thrust-{s}','thrust block with 14 collars','B','SB P8',M(f'plate8:thrust block {s}')) for s in 'PS'],
 I('platform','upper platform at Z 23, floor plates at Z 12','B','P7 F53'),
 I('pillars','three lines of round pillars at X 534.7, 549.7 and 564.7, at Y -28, 0 and +28','B','P8'),
 I('exhaust-pipes','one exhaust pipe per engine, 61 in, inboard of the cylinders, axis Y 7.7 each side and Z 39','B','SB F53 P8'),
 I('stop-valves','main stop valves 21.5 in at X 519, Y -8.3 and +8.5','B','SB P8'),
 I('turning','turning wheel at the after end of each crankshaft, about 10 ft diameter, X 583.5','B','P7'),
 I('colours','columns light, cylinders lagged with polished bands','D','INF',settle='photograph of the Olympic engine room finished'),
 I('wreck','both engines still stand in the stern wreck with the decks fallen on them; a two ton piece was raised in 1993','C','WPW'),
 photos=[(F%246,'engines in the Belfast works; the caption does not say which ship'),(F%245,OL)]),
S('turbine','Low pressure turbine',
 I('type','Parsons exhaust turbine, 420 tons, 16,000 SHP at 165 rpm, ahead only','B','SB'),
 I('casing','casing about 24 ft long and 25 ft wide over the exhaust branches','B','P8 F51',M('plate8:turbine casing',(6.2,29.5))),
 I('rotor','rotor 12 ft diameter, 13 ft 8 in over the blades, 130 tons, blades 18 to 25.5 in; axis on the centre line at Z 16','B','SB F51 P7'),
 I('bearings','forward bearing and thrust X 589 to 603, after bearing X 624 to 631','B','P8'),
 *[I(f'change-{s}','change valve, 64 in, sends exhaust to the turbine or straight to the condenser','B','SB P8 P7',M(f'plate8:change valve {s}',(31.3,40.8))) for s in 'PS'],
 I('sluice','sluice valves to the condensers 8 ft 6 in by 10 ft 6 in','B','SB'),
 photos=[(F%250,OL),(F%243,OL)]),
S('condensers','Condensers and their pumps',
 *[I(f'condenser-{s}','main condenser, pear-shaped in section; two together 50,550 sq ft','B','SB P8 F51',M(f'plate8:main condenser {s}',(14.6,35.8))) for s in 'PS'],
 *[I(f'circulating-{s}-{e}','main circulating pump with compound engine 13 and 22.5 by 15 in, 29 in pipes; the port engine is Z 17.6 to 25.4 on Fig 51','B','SB P8 F51',M(f'plate8:circ pump {s} {e}')) for s in 'PS' for e in('fwd','aft')],
 *[I(f'air-{s}-{e}','Weir dual air pump, 36 by 21 in','B','SB P8',M(f'plate8:air pump {s} {e}')) for s in 'PS' for e in('fwd','aft')],
 I('aux-condenser','auxiliary condenser 3,600 sq ft, starboard','B','SB P8',M('plate8:aux condenser')),
 I('aux-pumps','auxiliary circulating pump and twin air pump 17 by 15 in beside it','B','SB P8',[M('plate8:aux circ pump'),M('plate8:aux air pump')]),
 photos=[(F%253,OL)],gaps=['The small tank top plan (Plate V) puts the condensers 2 to 3 ft further aft. Plate VIII has printed frame numbers and is used.']),
S('feed','Feed system',
 I('hotwell','4 hotwell pumps 14 by 24 in and a hotwell tank each side','B','SB P8',[M(f'plate8:hotwell tank {s}') for s in 'PS']+[M(f'plate8:hotwell pump {s}{i}') for s in 'PS' for i in(1,2)]),
 I('feed-pumps','4 pairs of main feed pumps 14 by 28 in, 19 in steam cylinders','B','SB P8',[M(f'plate8:main feed pump {s}{i}') for s in 'PS' for i in(1,2,3,4)]),
 I('filters','4 feed filters, two each side, 1,008 sq ft','B','SB P8',[M(f'plate8:feed filters {s}') for s in 'PS']),
 I('contact-heater','direct contact heater high on the forward bulkhead on the centre line, about 5.7 ft diameter','B','SB P8 P7 F53',M('plate8:contact heater',(54.6,66.8))),
 I('surface-heater','surface heater on the forward bulkhead','B','SB P7',dict(deck='T',x_ft=[518,523.4],z_ft=[20,23.6],x_m=m([518,523.4]),z_m=m([20,23.6]))),
 I('feed-tanks','feed tank each side, just abaft bulkhead L','B','SB P8',[M(f'plate8:feed tank {s}') for s in 'PS']),
 I('evaporators','3 evaporators starboard at the after end of the turbine room, 60 tons in 24 h each','B','SB P8',[M(f'plate8:evaporator {i}') for i in(1,2,3)])),
S('auxiliaries','Bilge, ballast and other pumps',
 I('capacity','five pumps of 250 tons an hour and three of 150','A','BOT'),
 I('starboard','six pumps and three small ones, starboard side of the engine room','B','P8',[M(f'plate8:aux pump S{i}') for i in range(1,7)]+[M(f'plate8:small pump S{i}') for i in(1,2,3)]),
 I('port','three pumps, port side','B','P8',[M(f'plate8:pump P{i}') for i in(1,2,3)]),
 I('turbine-room','four pumps in the turbine room','B','P8',[M(f'plate8:turbine room pump {i}') for i in(1,2,3,4)]),
 I('duty','which drawn pump has which duty','D','INF',settle='engine room pump list by Harland and Wolff'),
 I('engine-fans','ventilating fans for the engine rooms: SB four of 30 in, BoT six','D','SB BOT',settle='Titanic ventilation list; BoT is the Titanic source and six is used')),
S('refrigeration','Refrigerating plant',
 *[I(f'machine-{e}','duplex CO2 machine by J and E Hall','B','SB P8 F53',M(f'plate8:refrigerating engine {e}',(12,19))) for e in('fwd','aft')],
 I('evaporators','CO2 evaporators and brine pumps on the orlop above, port','B','SB GA',P('O','CO2 evaporator room','brine pump room')),
 I('brine-tanks','brine tanks on G deck port','B','SB GA',P('G','brine tank')),
 I('ice','ice making machine on G deck','B','GA',P('G','ice making machine'))),
S('workshop','Engineers workshop and store',
 I('workshop','workshop on a flat above the floor, starboard side of the engine room','B','SB'),
 I('stores','engineers stores each side, G deck','A','BOT GA',P('G','engineers\' store')),
 I('tools','machine tools and their places','D','INF',settle='workshop outfit list')),
S('electric','Electric engine room and emergency sets',
 I('room','about 63 ft long and 24 ft high, bulkhead M to N','B','SB GA',rect('T',642,705,-20,20)),
 *[I(f'dynamo-{i}','400 kW main set, 100 V, engine 17, 20 and 20 by 13 in, 580 HP, 325 rpm; 4,000 A','B','SB GA',rect('T',*b)) for i,b in enumerate([(676,696,5,14),(648,667,5,14),(648,667,-14,-5),(676,696,-14,-5)],1)],
 I('dynamo-numbers','numbers 1 to 4 printed on Fig 122, side assignment not proved','D','INF',settle='compare Fig 122 orientation with Plate V at full scale'),
 I('switchboard','gallery at the forward end at orlop level; feeder board 25 slate panels, 48 cables','B','SB GA',P('O','switchboard platform')),
 I('emergency','two 30 kW sets on a flat in the turbine casing at D deck, engines 9 and 12 by 5 in, 380 rpm','A','BOT SB P7 F51',[rect('D',603.5,611.9,-8,-4),rect('D',603.5,611.9,4,8)]),
 I('fresh-water','three fresh water tanks each side of the room','B','GA SB',[rect('T',638,704,-38,-20),rect('T',638,704,20,38)]),
 photos=[(F%303,OL)]),
S('shafts','Shafting, tunnels and propellers',
 I('wing','line shaft 26.5 in, tail shaft 28.5 in with 12 in bore; axis from Y 16.6 at the engines to 17.2 in the turbine room and 19.5 (39 ft between centres) at the after brackets','B','SB P8 F51'),
 I('centre','turbine shaft 20.5 in, tail 22.5 in with 10 in bore, 11 plummer blocks','B','SB'),
 I('tunnels','three tunnels from bulkhead N to O and beyond, doors at N','A','BOT GA',[P('T','shaft tunnels'),P('T','shaft tunnel, centre')]),
 I('screws','wing screws at about X 823, centre at about X 841','B','GA'),
 I('centre-screw','Titanic centre propeller: SB gives 4 blades 16 ft 6 in, the builder notebook quoted by Chirnside 3 blades 17 ft','C','SB',settle='excavation of the buried propeller; exterior worker decides',note='text in refs/exterior/trma/propdossier.txt, fetched by exterior')),
S('steering','Steering gear, C deck under the poop',
 I('engines','two three-cylinder engines 17 by 18 in, 100 lb, one working and one spare, on sliding beds','A','BOT SB GA',P('C','steering engines and quadrant')),
 I('quadrant','Wilson-Pirrie spring quadrant and spare tiller on the rudder stock','B','SB GA',P('C','steering quadrant, port half')),
 I('gears','Citroen helical gears, spur wheels 14.5 and 69.5 in with 18 and 87 teeth, bevels 5 ft 10.5 in and 2 ft 0.5 in with 55 and 19 teeth, spur face 9.5 in','B','SB'),
 I('colours','engine frames dark with bright rods','D','INF',settle='service photograph'),
 I('rudder','78 ft 8 in by 15 ft 3 in, stock 23.5 in','B','SB'),
 photos=[(F%316,OL),(F%329,'Olympic, lettered on the engine')]),
S('wreck','Machinery on the wreck',
 I('br1','the five single-ended boilers of room 1 lie loose near the stern','C','WPW'),
 I('others','the 24 double-ended boilers are believed to be inside the bow section','C','WPW')),
]
write('machinery','Boilers, engines and auxiliary machinery',mach)
BH=[('A',133,46.5,'C',0),('B',113,93,'D',0),('C',94,144,'E',1),('D',77,195,'E',1),('E',59,249,'E',1),('F',40,306,'E',1),('G',21,363,'E',1),('H',2,420,'E',1),('J',-18,480,'E',1),('K',-30,516,'D',1),('L',-53,585,'D',1),('M',-71,639,'D',1),('N',-93,705,'D',1),('O',-111,759,'D',1),('P',-133,816.5,'D',0)]
step={'A':'steps forward to about X 33 above the orlop','B':'steps aft to about X 100 on G, F and E','M':'recessed aft to frame 72A, X 642, between about Y -10 and +10 at the tank top (Plates V and VIII)'}
FE=dict(C=1,D=1,E=1,F=2,G=1,H=2,J=2,M=1,N=1);ED=dict(K=2,L=2,M=2,N=2,O=1)
bh=[S('bulkheads','Fifteen transverse watertight bulkheads',*[I(f'bulkhead-{n}',f"frame {abs(f)}{'F' if f>0 else 'A'}, watertight to {top} deck"+(f'; {step[n]}' if n in step else ''),'A' if n not in('A',) else 'B','BOT GA DT'+(' P8' if n in 'KLM' else ''),dict(x_ft=x,x_m=round(x*.3048,2)),lower_doors={'floor':1 if n in 'DEFGHJKLMNO' else 0},upper_doors={'F_to_E':FE.get(n,0),'E_to_D':ED.get(n,0)}) for n,f,x,top,_ in BH],
 I('lengths','compartment lengths 46, 45, 51, 51, 54, 57, 57, 57, 60, 36, 69, 57, 63, 54, 57, 36 ft, sum 850','A','BOT'),
 I('frame-A','A stands at 132F, 133F or 134F; all fit the lengths within 2.5 ft','D','GA BOT',settle='shell plan with the bulkhead frame printed'),
 I('plating','plating thickness and stiffeners, not extracted here','D','INF',settle='BoT report annex and SB structure pages, see Fig 14')),
S('lower-doors','Vertical doors at the inner bottom, 12 in all',
 I('type','drop doors, gravity with cataract cylinder, 25 to 30 s; released from the bridge by electric magnets, by hand or by float','A','BOT'),
 I('second-d','bulkhead D has a second door at the after end of the watertight passage through the bunker','A','BOT'),
 I('bunker','doors E to J stand at the end of a passage about 9 ft long through the bunker','A','BOT GA',PB),
 I('orlop','extra door on the orlop at N','A','BOT'),
 I('size','door opening size','D','INF',settle='Harland and Wolff door drawing or a scaled Fig photo')),
S('upper-doors','Horizontal sliding doors on F and E deck',
 I('count','see upper_doors on each bulkhead; moved by hand from the deck and from the deck above','A','BOT'),
 I('sluices','no sluice valves in the bulkheads','A','BOT'),
 I('places','athwart place of each door','D','GA',settle='bulkhead plan annexed to the British report; the 1911 plan shows gaps but does not letter them all')),
S('inner-bottom','Double bottom',
 I('depth','63 in deep, 78 in under the reciprocating engines','A','BOT'),
 I('extent','from bulkhead A to 20 ft before P, carried up the sides 7 ft above the keel','A','BOT',dict(x_ft=[46.5,796.5],x_m=m([46.5,796.5]))),
 I('division','watertight centre division for 670 ft, longitudinals 30 ft from it for 447 ft, 17 transverse divisions, 46 compartments','A','BOT'),
 I('peaks','fore peak ahead of A; after peak aft of P','A','BOT',[rect('T',2,46.5,-7,7),P('T','after peak')])),
S('structure','Frames and pillars for the inner spaces',
 I('frames','10 in channels 3 ft apart amidships, 24 in forward, 27 in aft; web frames 30 in deep','B','SB'),
 I('pillars','solid round pillars 9 ft apart in the accommodation and in the boiler rooms; wide spaced built pillars of circular section below F deck in the engine rooms and holds','B','SB F44'),
 I('deck-covering','Litosilo on the inside decks','B','SB'),photos=[(F%212,'both ships')])]
write('bulkheads','Watertight subdivision and double bottom',bh)
hold=[S('hatches','Cargo hatches',
 *[I(f'hatch-{t}',w,'B','SB GA',[HT(d,lo,hi) for d in ds]) for t,w,ds,lo,hi in(
 ('1','No 1 hatch, forecastle','BCDEFGO',68,82),('2','No 2 hatch, forward well','CDEFGO',120,132),
 ('3','No 3 or bunker hatch, two 2.5 ton electric cranes of 27 ft radius, two 3 ton winches','CDEFO',148,158),
 ('4','two small No 4 hatches in the second class part, one 1.5 ton crane each, 21 ft radius; the box spans both, see partitions.json for each','CDG',692,698),
 ('5','No 5 hatch, after well, two 2.5 ton cranes of 28 or 29 ft radius, one 3 ton winch','CDEGO',731,737),('6','No 6 hatch, after well, same gear','CDE',764,768))],
 I('steam-winches','three steam winches for hatches 1 and 2, foremast derrick for motor cars','B','SB'),
 I('coamings','coaming height and cover boards below the weather deck','D','INF',settle='hatch detail drawing')),
S('holds','Cargo holds and spaces below G deck',
 I('hold-1','hold 1, A to B, with the lower orlop deck','A','BOT GA',P('O','cargo hold 1')),
 I('hold-2','hold 2, B to C, motor cars on the orlop','B','GA SB',P('O','cargo or motor cars, hold 2')),
 I('hold-3','C to D: baggage, mail and specie on the orlop, cargo or reserve coal below','A','BOT GA',P('O','1st and 2nd class baggage and mail room')),
 I('specie','specie room','B','GA',P('O','specie room')),
 I('hold-4','M to N on the orlop: refrigerated cargo and stores','B','GA',P('O','refrigerated cargo',within=(638,700))),
 I('hold-5','N to O on the orlop, insulated spaces','B','GA',P('O','insulation space')),
 I('hold-6','O to P','B','GA',P('O','cargo hold 6')),
 I('first-class-baggage','first class baggage, G deck','A','BOT GA',P('G','1st class baggage port')),
 I('ceiling','wood ceiling on the hold floor and cargo battens on the frames','D','INF',settle='hold photograph or specification'),
 I('fresh-water','fresh water tanks beside the firemen tunnel at bulkhead C','B','GA',P('T','fresh water tank',within=(140,155))),
 I('chain-locker','chain locker abaft the fore peak bulkhead line, orlop to F deck','B','GA',P('O','chain locker')),
 I('wreck','the orlop holds have been entered; cargo could not be made out under silt','C','WPW')),
S('orlop','Orlop deck in general',I('extent','orlop forward of boiler room 6 and aft of the turbine room, plus flats in the engine rooms; the lower orlop only in the fore peak and hold 1','A','BOT GA'))]
write('holds','Holds, hatches, orlop and tanks',hold)
# unconfirmed block
extra=[('partitions.json','cabin numbers','the 1911 plan prints berths, not cabin numbers (except a few)','US limitation of liability plans, National Archives, case A55-279'),
('partitions.json','B deck, A deck cabins and C to G changes on Titanic','plans show the 1911 arrangement; BoT gives 97 staterooms on B, 148 on C, 50 on D for Titanic against 67, 136 and 49 in SB Table VI','same plans'),
('partitions.json','spaces with a shape but no name','names of the regions marked shape only on BOAT, A, B, O and T decks','a sharper print of Plates III to V'),
('below-crew.json','F deck height at the bow','BoT prints 25 ft 6 in, which looks like a misprint; the datum sheer is used','original report page'),
('below-*.json','The Engineer and Engineering 1911','not opened; no dimension in these records comes from them','read the volumes on archive.org or Grace\'s Guide')]
rows=[]
for a in('second-class','third-class','crew','machinery','bulkheads','holds'):
    for sp in json.load(open(f'{R}/records/below-{a}.json'))['spaces']:
        rows+=[(f'below-{a}.json',f"{sp['id']}/{i['id']}",i['what'],i['settle']) for i in sp['items'] if i['conf']=='D']
blk='<!-- below:start -->\n## Below (second and third class, crew, machinery, partitions)\n\nEvery item tagged D in the `below-*.json` records, then gaps that concern whole files.\n\n| Record | Item | What is assumed or open | What would settle it |\n|---|---|---|---|\n'+''.join('| '+' | '.join(r)+' |\n' for r in rows+extra)+'<!-- below:end -->\n'
p=R+'/records/unconfirmed.md'; t=open(p).read() if os.path.exists(p) else '# Unconfirmed items\n\n'
t=re.sub(r'(?s)<!-- below:start -->.*?<!-- below:end -->\n','',t).rstrip('\n')+'\n\n'+blk; open(p,'w').write(t)
# index
IA='https://archive.org/details/the_shipbuilder_special_numbers_images_201909'; PD='published 1911, treated as public domain in the US'
cap={212:'Fig 14 midship section',237:'Fig 44 sections through boiler rooms 1 and 2',238:'Fig 45 boilers in the works',239:'Fig 46 boiler uptakes',243:'Fig 51 section through turbine room',245:'Fig 53 section through reciprocating engine room',246:'Fig 54 reciprocating engines in the erecting shop',250:'Fig 58 turbine casing',253:'Fig 62 main condenser',292:'Fig 112 second class staircase',293:'Fig 113 second class dining saloon',294:'Fig 114 second class saloon panelling',295:'Fig 115 second class library',297:'Fig 117 second class smoking room',298:'Fig 118 third class dining saloon',299:'Fig 119 third class general room',303:'Fig 122 electric engine room',316:'Fig 139 steering gear',329:'Fig 140 steering engines'}
sec={237:'fig44-boiler-rooms-1-2',245:'fig53-reciprocating-engine-room',243:'fig51-turbine-room',293:'fig113-elev-aft',299:'fig119-elev-fore'}
w=csv.writer(open(R+'/refs/index-below.csv','w',newline='')); w.writerow('file,url,title,date,ship shown,licence,what it proves,grid/calibration file'.split(','))
w.writerow(['refs/below/shipbuilder/the_shipbuilder_special_numbers.pdf',IA,'The Shipbuilder special numbers, scan','1911-06','Olympic and Titanic',PD,'main text and drawings source',''])
for n,(k,what) in {'p317':('Plate III','elevation, boat and A deck plans'),'p319':('Plate IV','B to E deck plans'),'p321':('Plate V','F, G, orlop and tank top plans'),'p323':('Plate VI','boiler rooms 1 and 2'),'p325':('Plate VII','engine rooms elevation'),'p327':('Plate VIII','engine rooms plan')}.items():
    w.writerow([f'refs/below/plates/{n}.png',IA,k,'1911-06','both ships, one drawing',PD,what,{'p323':'refs/below/sections/plate6-boiler-rooms-1-2.json','p325':'refs/below/sections/plate7-engine-elevation.json','p327':'refs/below/sections/plate8-engine-plan.json'}.get(n,'refs/below/grid/calib.json')])
for d in('BOAT','A','B','C','D','E','F','G','O','T'): w.writerow([f'refs/below/plans/PLAN-{d}.png','made from Plates III to V',f'{d} plan straightened to ship coordinates','1911-06','both ships, one drawing',PD,'partitions and room places',f'refs/below/plans/PLAN-{d}.json; refs/below/grids/PLAN-{d}-grid.png'])
for p_,c in cap.items(): w.writerow([f'refs/below/figs/p-{p_}.jpg',IA,c+f', PDF page {p_}','1911-06','both ships, one drawing' if p_ in(212,237,243,245,303,316) else 'Olympic (Fig 140 is lettered Olympic)' if p_==329 else 'Olympic or not stated',PD,c.split(' ',2)[2],f'refs/below/sections/{sec[p_]}.json; refs/below/grids/{sec[p_]}-grid.png' if p_ in sec else ''])
for f,u,t_,d,s,l,pv in [('refs/below/inquiry/BritishInquiry.txt','https://www.titanicinquiry.org/','British inquiry evidence and report','1912','Titanic','Crown copyright expired','bulkheads, doors, bunkers, routes'),('refs/exterior/text/accomo.txt','https://www.titanicinquiry.org/','British report, accommodation','1912','Titanic','Crown copyright expired','rooms per deck on Titanic'),('refs/below/web/wiki23.txt','https://en.wikipedia.org/wiki/Second-_and_third-class_facilities_on_the_Titanic','Wikipedia article','2026-12-30','Titanic and Olympic','CC BY-SA','secondary details, cabin number ranges'),('refs/below/web/wreck.txt','https://en.wikipedia.org/wiki/Wreck_of_the_Titanic','Wikipedia article','2026-12-30','Titanic wreck','CC BY-SA','secondary wreck notes'),('refs/below/web/et_accom.txt','https://www.encyclopedia-titanica.org/passenger-accommodation.html','reprint of the Shipbuilder text','1911-06','both ships','site copyright, text of 1911','cross-check of OCR'),('refs/below/web/noaa.txt','https://sanctuaries.noaa.gov/maritime/titanic/expedition_results.html','NOAA expedition results','2026-12-30','Titanic wreck','US government','nothing on lower interiors')]: w.writerow([f,u,t_,d,s,l,pv,''])
print('unconfirmed rows',len(rows)+len(extra))
