#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Writes parts/ddeck/inventory-reception.md, inventory-saloon.md and refs/index-ddeck.csv.
The state column comes from parts/ddeck/state.json (key -> state), 'not built' when a key is missing."""
import json,math,os,csv
ST=json.load(open('parts/ddeck/state.json')) if os.path.exists('parts/ddeck/state.json') else {}
def cellp(o,x0,y0):return chr(65+int((o['x_ft']-x0)//5))+str(int((o['y_ft']-y0)//5)+1)
HEAD='| Key | Cells | Part | Source | Position and size | Conf | State |\n|---|---|---|---|---|---|---|\n'
def table(rows):return HEAD+''.join(f"| {k} | {c} | {p} | {s} | {z} | {f} | {ST.get(k,'not built')} |\n" for k,c,p,s,z,f in rows)
R=[
('r-floor','PLAN all','carpet, wall to wall, dark ground with medallions and sprigs','RAU, WSB for red','repeat .9 ft fore and aft by 1.03 ft athwart, measured on the rectified photo','B, colour C'),
('r-ceil','CEIL all','flat plaster ceiling','RAU','9.5 ft over the floor','B'),
('r-clover','CEIL, pillar lines','scroll quatrefoils with leaf tips, beaded ribs','RAU, WAL','X 323.4 and every 9 ft, Y 11.3, 20.3, 29.3, 38.3 each side, 6.2 by 5.8 ft, cut by the beams','B from X 319 to 346, D elsewhere'),
('r-lozenge','CEIL, between','lozenges and linking ribs','RAU','3 by 3 ft','B from X 319 to 346, D elsewhere'),
('r-lamp','CEIL, bay centres','cut glass bowls in square leaf panels','RAU, REC','X 318.9 and every 9 ft, Y 15.8, 24.8, 33.8, 42.8 each side, panel 3.4 ft','B from X 319 to 346, D elsewhere'),
('r-beam','CEIL, Y 31 and 10.6','deep beams with rosette and palmette frieze','RAU','underside 8.81, frieze 8.86 to 9.4, period 2.2 ft','B'),
('r-pillar','PLAN rows Y 31 and 10.6','square white pillars, pedestal, lancet carving, panelled shaft, egg and dart cap','RAU','X 323.4 and 332.4 at Y +31, X 332.4 at Y 10.6 seen. The other places continue the 9 ft spacing','B seen, D rest'),
('r-shell','ELEV-port and ELEV-stbd, A to K','lining with arched leaded windows, one for each pair of sidelights','RAU, openings list','windows 2.3 ft wide, h 3.5 to 8.2, X 319.5, 325.5, 331.5, 337.5, 346.5, 352.5, 358.5, 364.5','B'),
('r-casing-side','ELEV-casing-stbd and port','shell niches between arabesque pilasters, flat panels, dado','RAU','Y 10.4, first niche X 345.3, 4.2 ft wide','B first niche, D the others'),
('r-casing-fwd','ELEV-casing-fwd, F8 to F12','tapestry between pilasters and niches','RAU','X 340.9, tapestry 6.6 by 5.1 ft, h 3.1 to 8.2','B, colours D'),
('r-fwd','ELEV-fwd, A','panelled wall from Y 25 to the shell, open towards the lifts, post at Y 18.8','RAU, GA','X 314.05','B, panels D'),
('r-aft','ELEV-aft, K','bulkhead to the saloon with seven glazed arches each side','RAU, WAL','X 368.1, pitch 3.85 ft, 2.35 ft wide, h 3.1 to 7.5','B for five, D for two'),
('r-doors','ELEV-aft, K7 and K13','double glazed doors to the saloon','GA for the openings','Y 14.5 each side, 6.8 ft wide','B opening, D leaves'),
('r-pier','PLAN F1 and F19','short cross walls at the shell','GA, SB76','X 340.5, from the shell to Y 41.3','B'),
('r-sign','CEIL F','hanging sign D. DECK','RAU','X 336 to 337.7, Y 10.6, h 8.11 to 8.69','B'),
('r-palm','ELEV-aft','palms behind the glazed arches','WAL','on the sills','B presence, D place'),
]
S=[
('s-floor','PLAN all','lino tiles, Turkish carpet pattern','WAL, WSB for red and blue','repeat 2.2 ft','B, colours C'),
('s-ceil','CEIL middle','white plaster ceiling between two coves','WAL, FRB','flat part to Y 7.3, h 9.5','B'),
('s-cove','CEIL Y 7.3 to 10.3','curved cove with beaded ribs','WAL','spring h 8.4 on the beam','B'),
('s-clover','CEIL, Y 0 mid bay','scroll quatrefoils, lozenges, ribs','WAL','X 428.5 and every 9 ft','B between X 397 and 442, D elsewhere'),
('s-lamp','CEIL, Y 5.5 each side','cut glass bowls in leaf panels','WAL','X 397 and every 9 ft, uncertain by 1.5 ft','B'),
('s-pillar','PLAN rows Y 10.6','slender octagonal pillars, moulded cap, scroll consoles, curved brackets','WAL, FRB','X 397 to 451 every 9 ft, 0.7 ft wide, cap top 6.8','B, X 451 D'),
('s-pillar2','PLAN rows Y 29.2','second row of pillars','WAL','one seen near X 389, others where no table stands','D'),
('s-tscreen','ELEV-screen','T shaped screens with four arched openings in each arm','WAL, SB76','Y 28.8, X 397 to 415.5 and 433 to 451, legs at X 406 and 442','B'),
('s-shell','ELEV-port and stbd','window groups in the bays, lit from behind','SB75, openings list','three part window with oval centre panel','B, spread D'),
('s-side-fwd','ELEV-casing-fwd','carved oak sideboard with three arches','WAL','X 388.5 to 390.5, half width 10.4, h 9.8','B'),
('s-side-aft','ELEV-casing-aft','second sideboard on the after casing','GA, WFC','X 453.9','C, form D'),
('s-aft','ELEV-aft','after wall with double doors beside the casing and single service doors near the shell','GA, SB76','X 482.7','B places, D finish'),
('s-setting','PLAN tables','cloths, folded napkins, glasses, plates, lamps, menu cards','FRB, SBP','on the tables as far as Plate II shows','B, lamp colour C'),
]
SRC='''RAU is the photograph of the room on Olympic by William H. Rau, 1911. WAL is the photograph of the saloon on Olympic by J. B. Walker, 1911. FRB is the photograph of the Titanic saloon credited to Francis Browne, 11 April 1912. SB75, SB76 and SBP are figures 75 and 76 and the plate in The Shipbuilder, 1911. GA is the general arrangement plan of both ships, 1911. WSB is the White Star Line booklet in colour, about 1911. WFC and REC are the room records of this project. Heights h are feet over the floor. Plan cells are 5 ft, letters from fore to aft, numbers from port to starboard. No photograph of the Titanic reception room is in the collection, so nothing in it is better than B.'''
def plan(fs,x0,y0,extra):
    o='| Cell | Id | Piece | X ft | Y ft | Size ft | Seats | Conf | State |\n|---|---|---|---|---|---|---|---|---|\n'
    for f in sorted(fs,key=lambda f:(cellp(f,x0,y0)[0],int(cellp(f,x0,y0)[1:]))):
        n=len(f['chairs']) if 'chairs' in f else f.get('seats') or 0
        o+=f"| {cellp(f,x0,y0)} | {f['id']} | {f['type']} | {f['x_ft']} | {f['y_ft']} | {f['size_fore_aft_ft']} by {f['size_athwart_ft']} | {n} | B | {ST.get(f['id'],ST.get(extra,'not built'))} |\n"
    return o
fr=json.load(open('records/rooms-reception-room.json'))['furniture'];fs=json.load(open('parts/ddeck/saloon-seats.json'))
open('parts/ddeck/inventory-reception.md','w').write('# Inventory, first class reception room on D deck\n\n'+SRC+'\n\n## Room\n\n'+table(R)+'\n## Furniture on the plan\n\nPositions come from figure 76, which shows Olympic. The plan fit has an error of about 1 ft.\n\n'+plan(fr,314,-46.7,'r-furniture'))
open('parts/ddeck/inventory-saloon.md','w').write('# Inventory, first class dining saloon\n\n'+SRC+'\n\n## Room\n\n'+table(S)+f"\n## Tables and chairs on the plan\n\n{len(fs)} pieces with {sum(len(f['chairs']) for f in fs)} chairs. The count matches the 532 seats printed in The Shipbuilder. Titanic's own table plan is not in the collection.\n\n"+plan(fs,368.1,-47.6,'s-furniture'))
