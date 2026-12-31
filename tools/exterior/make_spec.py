#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Writes records/exterior-spec.json, records/exterior-spec.md and the exterior block of records/unconfirmed.md. Run from ROOT."""
import json,os,re
X='refs/exterior/'; T=X+'trma/'
SRC={
'SB':('refs/below/shipbuilder/the_shipbuilder_special_numbers_djvu.txt','The Shipbuilder special number, June 1911, text. Olympic and Titanic'),
'P3':('refs/below/plates/p317.png','Shipbuilder 1911 Plate III, elevation with boat and A decks. One drawing for both ships'),
'P4':('refs/below/plates/p319.png','Shipbuilder 1911 Plate IV, B to E decks. One drawing for both ships'),
'F14':(X+'shipbuilder/sb-212.jpg','Shipbuilder 1911 Fig. 14, midship section'),
'F33':(X+'shipbuilder/sb-227.jpg','Shipbuilder 1911 Fig. 33, forecastle of Olympic'),
'F143':(X+'shipbuilder/sb-331.jpg','Shipbuilder 1911 page 125 with Fig. 143, Welin davits'),
'F71':(X+'shipbuilder/sb-258.jpg','Shipbuilder 1911 Fig. 71, whistles'),
'F47':(X+'shipbuilder/sb-240.jpg','Shipbuilder 1911, funnel page'),
'CUTS':('parts/exterior-ends/cuts.json','Bow apertures projected on the shell. See hawse-centre for the stem ellipse.'),
'S217':(X+'shipbuilder/sb-217.jpg','The Shipbuilder, June 1911, after brackets and rudder, right column'),
'CAST':(X+'shipbuilder/sb-214.jpg','Shipbuilder 1911, stern castings'),
'BOT':(X+'text/titanicdesc.html','British inquiry report, description of the ship'),
'WIL':(X+'text/w1.txt','British inquiry, day 18, Edward Wilding'),
'DAT':('records/datum.json','datum v0.6, sources inside'),
'OFF':('records/exterior-hull-offsets.json','half-breadths read from the builder body plan reproduced by S. Halpern'),
'PORT':('records/exterior-ports.json','sidelights and windows, from Bob Read and TRMA sheets'),
'READ':(X+'cad/Titanic9.pdf','Bob Read, Titanic shell plating, revision 9'),
'STR':(T+'straps.txt','Mark Chirnside on hull stresses and straps, TRMA'),
'VHL':(T+'vhl.txt','Mark Chirnside, Olympic windows and fittings, TRMA'),
'PNT':(T+'paint.txt','TRMA paint guide'),
'FIX':(T+'fix.txt','Bruce Beveridge and others, corrections to models, TRMA'),
'RVT':(T+'read.txt','Bob Read on ventilator 37, TRMA'),
'RIG':(T+'rigging.txt','TRMA rigging article'),
'RSZ':(T+'rigsizes.txt','TRMA rigging sizes per builder plans'),
'MAR':(T+'marconi2.txt','TRMA Marconi article'),
'ANC':(T+'anchors.pdf','J. Smith, Hingley anchors, TRMA'),
'BTS':(T+'boats.txt','TRMA lifeboat article'),
'COL':(T+'collapsible.txt','TRMA Engelhardt boat article'),
'DAV':(T+'davit.txt','TRMA Welin davit article'),
'WD':(T+'wooddecks.txt','TRMA wood deck article'),
'MEN':(X+'mengot/TRMA_Titanic_27s_20Blueprints_20_5BRoy_20Mengot_5D_20db-09.txt','Roy Mengot on builder plans'),
'FSB':(X+'photos/rms-titanic-3.jpg','Titanic, starboard bow, 10 April 1912, F. G. O. Stuart'),
'FPB':(X+'photos/rms-titanic-4.jpg','Titanic, port bow, April 1912'),
'FST':(X+'photos/rms-titanic-2.jpg','Titanic, stern, 2 April 1912, Welch H1721'),
'FCO':(X+'photos/titanic-at-cobh.jpg','Titanic, starboard, Queenstown, 11 April 1912'),
'FPO':(X+'photos/poop-deck-from-boat-deck.jpg','Titanic, poop from the boat deck, 11 April 1912, Cork Examiner'),
'OPR':(X+'photos/rms-olympic-s-propellers.jpg','Olympic, propellers, 29 January 1924. Not Titanic'),
'OST':(X+'photos/olympic-stern-and-rudder.jpg','Olympic, stern, April 1911, Welch. Not Titanic'),
'FBG':(X+'photos/titanic-bridge-and-crows-nest.jpg','Titanic, navigating bridge and crow’s nest, date unverified'),
'OWH':(X+'photos/rms-olympic-wheelhouse-roundfront.png','Olympic, round wheelhouse front. Not Titanic'),
'FBD':(X+'photos/titanic-portside-second-class-boat-deck.jpg','Titanic, port boat deck looking forward, 11 April 1912, Thomas Barker'),
'FGY':(X+'photos/titanic-outdoor-gym.jpg','Titanic, outside the gymnasium, 11 April 1912, Francis Browne'),
'FBR':(X+'photos/titanic-starboard-bow-by-father-browne.jpg','Titanic, forward well deck and forecastle, 10 April 1912, Francis Browne'),
'ACC':(X+'text/accomo.txt','British inquiry report, accommodation'),
'PRO':(T+'propdossier.txt','Mark Chirnside, dossier on the centre propeller'),
'EF':('refs/earlier-film/research.md','earlier film research. Its own source letters are inside'),
}
# (name, value, {key: feet}, conf, sources, note, what would settle it)
P=[]
def part(n): P.append((n,[]))
def i(name,val,ft,conf,src,note='',settle=''): P[-1][1].append((name,val,ft,conf,src,note,settle))
part('Hull form')
i('Length overall','882 ft 9 in',{'length':882.75},'A','DAT BOT')
i('Length between perpendiculars','850 ft',{'length':850},'A','DAT')
i('Breadth','92 ft moulded, 92 ft 6 in extreme',{'moulded':92,'extreme':92.5},'A','DAT BOT')
i('Body sections','Use the offset table: 25 heights at stations 1 to 25, with half stations at the ends',{},'B','OFF','Waterplane, midship coefficient and volume agree with the published figures within 0.6 percent. Reading error 0.2 ft.')
i('Stem, counter and stern outline','Trace from the profile drawing, refs/exterior/cal/profile1911.json and elevation.json',{},'B','P3','The body plan does not cover the ends beyond the perpendiculars. The profile is good to about 1.5 ft.','A builder stem and stern frame drawing')
i('Tumblehome','Half breadth 46.25 ft at G deck and about 45.8 ft at B deck amidships',{'half_breadth_G':46.25,'half_breadth_B':45.8},'B','F14')
i('Boat and A deck width','94 ft over the edge, so they overhang the hull',{'width':94},'B','F14')
i('Sheer and camber','Parabolas in datum.json. Camber 3 in over the full breadth',{'camber':.25},'A','DAT WIL')
i('Bilge keels','25 in deep, about 300 ft long',{'depth':25/12},'B','SB P3 READ','Depth and approximate length are printed. The run of the local ship is read on a modern shell expansion and is only in the local file landings.json.')
part('Shell plating')
i('Plate size','Most plates 30 ft long and 6 ft wide. Largest 36 ft long, 4.25 tons',{'length':30,'width':6,'largest_length':36},'B','SB')
i('Strakes and butts','Use the vector lines in refs/exterior/cad/titanic9-segments-ship-ft.json',{},'C','READ','Licence CC BY-NC-ND 4.0. It allows private measuring. Do not republish a changed copy, and credit Bob Read.')
i('Seams','Bottom strakes clincher laid with double riveted laps. Topside laps treble or quadruple riveted. Butts overlapped and quadruple riveted, with double straps at the topside shell and doublings',{},'B','SB')
i('Rivets','Up to 1.25 in diameter. About 3 million in the ship',{'max_diameter':1.25/12},'B','SB','The hull shows laps as steps. Rivet heads show only at close range.')
i('Hydraulic riveting','Topsides from B deck to just below C deck, and the bottom up to the turn of the bilge',{},'B','SB')
i('Extra straps, Titanic only','1 in thick straps on the landing of strakes J and K, frames 63F to 81F, and strakes K and L, frames 50A to 73A',{'thickness':1/12,'fwd_x_start':183,'fwd_x_end':237,'aft_x_start':576,'aft_x_end':645},'C','STR','Chirnside quotes Carruthers, 13 February 1912. The forward strap was placed by frame number, so it has an uncertainty of 3 ft towards aft: x 186 to 240 if the forward frame names are off by one. The after strap is not affected.','A builder frame plan that shows the numbers on both sides of amidships')
i('Names of the forward frames','The datum has a midship frame between 1F and 1A',{},'D','DAT','Two published Titanic plans show none. Then every forward name is one too low, and the name 40F belongs at x 309, not 306. Positions of bulkheads stay.','A builder frame plan that shows the numbers on both sides of amidships')
i('Offset of the frame table against the British report','The datum stands 1.0 ft further aft from bulkhead B to O',{'offset':1},'D','DAT BOT','Probably real, not proven. Nothing was moved. The reasons are in datum.json.','A dimensioned builder plan that gives a bulkhead distance from a perpendicular')
i('Side lights and hull windows','Every opening with x, size and deck, both sides',{},'C','PORT','Starboard error 0.1 ft against its drawing. Port error 0.41 ft rms, 3.1 ft at worst. The B deck sequence on the starboard bow photograph matches.','A sharp square-on photograph of the port side aft of x 480')
i('Forecastle side lights','16 to port and 15 to starboard',{},'C','PORT','Do not copy port-side photographs of Olympic as delivered.')
part('Decks at the side, windows and openings')
i('A deck screen','42 windows a side in groups of 13 and 29. Open promenade aft.',{},'A','FSB FCO','See the individual centres and camera errors in parts/hull/windows-check.csv.')
i('A deck screen extent','Plate X221.4 to 415.5 ft. Glass X223.035 to 413.031 ft.',{'x_start':221.4,'x_end':415.5,'glass_start':223.035,'glass_end':413.031},'C','FSB FCO','These are fitted model limits. See parts/exterior-top/research/glass.log.')
i('A deck screen window pitch','Centres X224.15 to 278.63 ft at 4.54 ft, then X286 to 411.916 ft at 4.497 ft.',{'forward_pitch':4.54,'after_pitch':4.497},'C','FSB FCO','The interval between centres 13 and 14 is 7.37 ft. The camera errors exceed the precision of the model coordinates.')
i('Open A deck pillars','About 9 ft apart, from x 505 to 630 as measured',{'pitch':9},'A','FSB','Same pitch as the web frames.')
i('B deck forward corner','Open recess. Front post at x 188, after end at x 212 with a rounded corner',{'x_front':188,'x_after':212},'A','FSB')
i('B deck private promenades','Wide windows x 312 to 386, both sides',{'x_start':312,'x_end':386},'C','PORT')
i('Cafe Parisien','17 wide windows on the starboard side',{'x_start':572.7,'x_end':644.7,'pitch':4.5},'A','PORT FSB FCO','B58 through B74. The first and last centres lie at X572.7 and X644.7 ft. Stuart, Cobh and the sidelight diagram agree on the count.')
# Positions come from the individual TRMA bays. Cobh independently resolves
# the starboard count, eight then four on the image, with the doors between.
promenade=json.load(open('records/exterior-ports.json'))['hull_windows']
bay_note=[]
for side in ('starboard','port'):
    bays=promenade[side+'_C']
    assert [b['type'] for b in bays]==['wide window']*4+['door']*2+['wide window']*8
    bay_note.append(side.capitalize()+' X in feet '+', '.join(str(b['x_ft'])+(' door' if b['type']=='door' else '') for b in bays)+'.')
i('C deck second class promenade','12 wide windows and two doors per side, X 655 to 719',{'x_start':655,'x_end':719},'C','PORT FCO',' '.join(bay_note)+' TRMA locates the bays. The Cobh crop at 860,975, width 455 and height 115 pixels, shows the starboard groups of four and eight. The port count rests on TRMA alone.')
i('B deck window construction','Forward rooms: vertical sliding, 32 by 19 in. Others: teak sliding frames, clear glass 25 by 18 in',{},'B','VHL','Written for Olympic.')
i('Boat deck entrance and gymnasium windows','Teak, 2 ft 4 in wide. Rectangular part 3 ft 11 in high, arched top 15 in',{'width':28/12,'rect_height':47/12,'arch_height':1.25},'B','VHL','The stated dimensions and timber refer to Olympic.')
i('Gymnasium window form','Arched heads, dark frames and small panes',{},'A','FGY','Browne photographed Titanic on 11 April. The view gives no independent scale.')
i('Gymnasium window lower corners','Model radius 0.19 ft',{'radius':.19},'D','FGY FCO','The sills are obscured in the Cobh view.','A dimensioned drawing of the lower frame or a measured square view of the sill.')
i('Dining saloon side lights','A 17 inch opening light above a fixed light with 19 inches clear',{},'B','VHL PORT','TRMA gives 19.75 inches for the lower insert. The 19 inch clear sightline allows for the retaining ring.')
part('Paint lines and lettering')
i('Black to white boundary','White starts 3.8 ft above C at side aft of X 125. Forward of X 105 it starts 4.3 ft above C',{'above_C_side':3.8},'C','FSB FPB','The two bow photographs constrain the change. The reconstruction eases between the offsets over X 105 to 125. Weighted residual 0.163 ft in parts/hull/forecastle.csv. The edge close to the stem remains uncertain.')
i('Yellow line','10.5 in wide, along the boundary',{'width':10.5/12},'C','PNT','Conflict: the earlier film measured 5 to 6 in forward and 8 to 9 in amidships on a photograph. Plates of 1912 record yellow dark, so they may show it too thin.','A sharp close photograph of the sheer line, or the paint specification')
i('TITANIC on the bow','Yellow letters 18 inches high with the outline cut into the plate. X 41 to 56.3. Centre Z about 74.47',{'height':1.5,'x_start':41,'x_end':56.3,'z':74.47},'C','EF FSB','Stuart, 10 April. The fit in src/hull/checks/bowfit.mjs uses 15 forecastle lights on the curved side and ship landmarks. Root mean square fit error 1.02 ft. The ends of the name have no independent survey.')
i('Stern lettering','TITANIC above LIVERPOOL, both 12 in high, yellow',{'height':1},'D','EF','The earlier film has a quotation of the builder list, not the document. The spacing is not known.','A sharp photograph of the stern of Titanic')
part('Paint colours')
C=lambda n,v,note='':i(n,v,{},'C','PNT',note)
C('Bottom','Red antifouling, a red lead brown red')
C('Hull','Black')
C('Superstructure, cowls and most vents','White. Cowls are white inside too')
i('Funnels','White Star buff below, black above',{},'D','PNT','No sample or colour photograph fixes the shade. The guide describes a brownish tawny.','A paint sample from a White Star funnel of 1912')
C('Masts, lower halves of the well deck sides, crane bases and hatch bases','Rust brown','The terra cotta red of the 1997 film is wrong according to the guide.')
C('Cranes','White. Tops of the round bases light grey')
C('Roofs','Steel casing roofs dark grey, canvas roofs light grey')
C('Deck machinery','Bollards, fairleads, steam winches and drums black. Some electric winch parts green')
C('Railings','White with teak caps on most passenger decks')
C('Benches and deck chairs','Teak slats. Bronze supports and arms that read close to the wood colour')
C('Lifeboats','White outside, dark brown gunwale, stone colour inside')
C('Skylights','White. Those of the Marconi room and the officers\' lavatory teak')
C('Stays and shrouds','Galvanised steel, silver grey')
C('Ladders','Black, except most of those on the boat deck')
part('Stern gear')
i('Stern frame','68 ft 3 in high, 37 ft 4 in long',{'height':68.25,'length':37+4/12},'B','SB CAST')
i('Wing shafts','39 ft between centres. Boss castings 4 ft 10 in across',{'distance':39,'boss_diameter':58/12},'B','SB S217')
i('Wing propellers','Three blades, 23 ft 6 in',{'diameter':23.5},'B','SB')
i('Centre propeller','Three blades, 17 ft',{'diameter':17},'C','PRO EF','Mark Chirnside reports that the Harland & Wolff engineering notebooks record three blades for Titanic, slightly larger than the four-bladed one on Olympic. Older books assumed four. I read his account, not the notebook page. The 17 ft comes from the earlier film. No photograph of the Titanic propellers fitted is known.','The notebook page, or the wreck, where this propeller is buried')
i('Rudder','78 ft 8 in overall, 15 ft 3 in wide, five cast steel sections. Bolts 2 to 3.5 inches. Forged stock 23.5 inches, pintles 11 inches',{'height':78+8/12,'width':15.25,'stock':23.5/12,'pintle':11/12},'B','S217 CAST OST','Fig. 17 shows five projecting rows. The text gives five cast sections. It does not identify which row joins the stock.')
part('Anchors and forecastle')
i('Centre anchor','18 ft 6 in long, head 10 ft 9 in wide. Black. Stowed in the well abaft the stem',{'length':18.5,'head':10.75},'A','ANC F143','Smith, Hingley anchors p. 1 reports 15 tons 16 cwt, or 15.8 long tons. The Shipbuilder, June 1911, p. 125 left column gives 15.5 tons. The weights disagree.')
i('Side anchors','7.75 tons each, Hall type, matt black, housed in the hawse pipes at sea',{},'B','F143 ANC FSB','Stuart shows the starboard cable paid out on 10 April.')
i('Hawse pipes','Each casting lies on the hull tangent at X 17.50, Y ±5.880, Z 67.30 ft. The foot spans X 14.546 to 20.437 and Z 62.747 to 71.847',{'x_low':14.546,'x_high':20.437,'z_high':71.847,'z_low':62.747,'stem_y':0,'stem_z':75.40,'stem_width':1.56,'stem_height':3.32},'D','FSB FPB S217 CUTS','The modelled lip crest spans X 14.906 to 19.702 and Z 63.520 to 70.929. The mouth spans X 15.555 to 19.255 and Z 64.405 to 70.122. A single stem hawse at Y 0 and Z 75.40 has a projected opening 1.56 ft wide by 3.32 ft high. The opening spans Z 73.74 to 77.06. Stuart pixels 4640 to 4680 by 2040 to 2120 constrain the estimate. These estimates depend on the bow flare.','A dimensioned drawing of the casting and bore on Titanic')
i('Side cables','3.375 in diameter, links up to 36 in long',{'diameter':3.375/12,'link':3},'B','F143 ANC')
i('Centre anchor hawser','9.5 in circumference',{'circumference':9.5/12},'A','F143')
i('Anchor crane','Centre line, axis near X 22',{'x':22},'D','P3 F143','The plate suggests X 23. The model uses an estimated axis.','A dimensioned axis on the forecastle plan')
i('Capstans and windlass','Four exposed capstans forward and one below. Two Napier cable holders driven from below',{},'B','F143 F33 P4','The Shipbuilder p. 125. Steam cargo winches aft of No. 1 and abreast of the mast are separate.')
i('Mooring pipes','X 35.5 and 62.6. Oval mouths about 2 ft wide and 1.4 ft high at C plus 0.35 ft',{'x1':35.5,'x2':62.6,'rim':1.4},'D','FSB FPB','The rim field gives the short axis. Side depth and port registration remain uncertain.','A measured shell section at the mooring leads')
i('Slots in the well deck side','x 137 to 138 and 144 to 147, z about 66',{'x1':137,'x2':147,'z':66},'D','EF','Seen white on the photograph. Taken as freeing ports.','A close photograph of the forward well deck bulwark')
i('Jackstaff','None standing',{},'A','EF','The earlier film saw none in its photographs of 10 April. A jackstaff is a harbour fitting.')
part('Bridge and houses')
i('Bridge and A deck front','x 185.5',{'x':185.5},'B','P3','The British report text says 190 ft.')
i('Navigating bridge shelter','Nine windows across the forward face',{},'A','FBG FSB FPB','The bridge print shows nine between pixels 621 and 904. The model glass lies at X185.57 ft.')
i('Wheelhouse, Titanic','Flat front. Narrower and longer than on Olympic',{},'A','MEN OWH P3','The wheelhouse stands about 19 ft aft of the forward shelter on Plate III.')
i('Wheelhouse front glazing','Five model panes at X205.59 ft',{},'D','P3 FBG','The shelter obscures the wheelhouse in the forward views.','A Titanic front elevation or a photograph that separates the two rows.')
i('Wheelhouse size','Not measured. Scale from planboat.json, then narrow it',{},'D','MEN','The plan is the Olympic form.','The builder plan with the Titanic change in light lines')
i('Bridge bulwark','Front wood, sides steel, steel abaft the cabs',{},'C','MEN','Olympic had wood abaft the cabs.')
i('Skid lights in the officers\' house','Round',{},'C','MEN','Oval on Olympic.')
i('Compass platform','Amidships on the centre line. 12 ft above the ironwork, 78 ft above the water, so z about 112.6',{'height':12,'z':112.6},'B','SB P3')
i('Expansion joints','x 283 and 513',{'x1':283,'x2':513},'B','P3')
i('Boat deck after end','x 688',{'x':688},'B','P3')
part('Funnels')
i('Centres at the boat deck','x 245.6, 363.0, 481.4, 597.9',{'f1':245.6,'f2':363,'f3':481.4,'f4':597.9},'B','P3')
i('Section','Ellipse 24 ft 6 in fore and aft by 19 ft',{'length':24.5,'width':19},'B','SB F47','The Shipbuilder gives the shared section. Figure 47 shows Olympic. The photograph has no scale for either axis.')
i('Rake','2 in per ft. Rim and colour line are cut square to the rake',{},'B','SB EF')
i('Height of the rim, mean','z 165',{'z':165,'low':163,'high':171},'B','DAT FSB FPB FST FCO','Conflict: the 1911 elevation gives 173, popular books 175 above the keel. Four Titanic photographs give 164 to 168 once the masts are set to their printed height.','The builder funnel drawing')
i('Colour line, mean','z 147',{'z':147},'A','FSB','Readings 146.8, 147.3, 147.8 and 145.9 on the centre plane.')
i('Whistles','Three bells of 9, 15 and 12 in. Set 4 ft 2.5 in high and 3 ft 6 in wide. Working sets on funnels 1 and 2',{'height':4+2.5/12,'width':3.5},'B','F71 SB','Photographs show bells on all four.')
i('Stays','Six a side on each funnel, 4 in circumference',{'circumference':4/12},'C','RSZ RIG')
i('Pipes','Fore and aft on the funnels. Tank room pipes differ from Olympic, see fix.txt',{},'C','FIX')
part('Masts and rigging')
i('Foremast','Foot x 116.5 on the forecastle. Truck x 142.0, z 239.5',{'x_foot':116.5,'x_truck':142,'z_truck':239.5},'B','DAT')
i('Mainmast','Foot x 713.9 at the A deck house. Truck x 740.5, z 239.5',{'x_foot':713.9,'x_truck':740.5,'z_truck':239.5},'B','DAT')
i('Rake','2 in per ft',{},'B','SB')
i('Lower mast heads','Hounds z about 162.7 on both. Topmast step z about 194',{'hounds':162.7,'step':194},'B','P3')
i('Crow\'s nest','z 118.8 to 125.1, x about 122',{'z_floor':118.8,'z_rim':125.1,'x':122},'D','P3','Conflict: the often quoted 95 ft above the water gives z 129.5.','A Titanic photograph square to the foremast')
i('Aerial','Four silicon bronze wires, about 450 ft long',{'length':450},'C','RIG MAR')
i('Aerial spacing','Outer pairs 6 ft, inner 8 ft',{'outer':6,'inner':8},'D','RIG MAR','Conflict: the Marconi article gives 30 ft spreaders with 9 ft between wires.','The Marconi installation drawing')
i('Mast stays','3 to 5.5 in circumference, each named in rigsizes.txt',{},'C','RSZ')
i('Cargo spans','Taken down at sea',{},'C','RIG')
i('Motor car derrick','On the foremast, stowed against its after side',{},'C','RIG EF')
part('Boats and davits')
i('Boats','14 lifeboats 30 by 9 by 4 ft, 2 cutters 25 ft, 4 Engelhardt boats. 20 in all',{'length':30,'breadth':9,'depth':4,'cutter_length':25},'A','ACC BTS COL')
i('Centres of the lifeboats','x 263.3, 296.6, 329.8, 550.5, 584.3, 617.1, 650.0, both sides',{'b3':263.3,'b5':296.6,'b7':329.8,'b9':550.5,'b11':584.3,'b13':617.1,'b15':650},'B','P3 FSB','The after four read 550, 583, 616 and 649 on the photograph.')
i('Centres of the cutters, boats 1 and 2','x 226',{'x':226},'A','FSB EF','Reading 224 on the side plane and 226.5 in the earlier film. The drawing puts the boat at 230.5 and is not followed.')
i('Engelhardt boats','A and B on the officers\' house roof. C and D on deck by the cutters',{},'A','ACC')
i('Cutters at sea','Swung out',{},'C','EF')
i('Davits','16 sets, Welin double acting. One twin frame carries the two arms between neighbouring boats',{},'B','F143 DAV')
i('Davit colour','Arms and frames white, blocks and gear dark',{},'A','FBD','Fig. 143 shows dark arms. That is Olympic, so do not copy it.')
i('Boat covers','Light canvas on the lifeboats',{},'A','FBD')
i('Chocks','Inboard chock only',{},'C','DAV BTS')
i('Boat winches','Four electric, 15 cwt',{},'B','F143 P3')
i('Boat deck rail','About 4 ft high',{'height':4},'D','FSB','Reads 4 to 5 ft on the side plane, error about 1 ft.','A builder rail detail')
part('Cranes, vents and deck fittings')
i('Forward well cranes','Two of 2.5 tons, x about 172, Y about 24 each side',{'x':172,'y':24},'B','P3 EF')
i('Cranes at hatch 4','Two of 1.5 tons, x about 726.5, Y about 25 each side',{'x':726.5,'y':25},'B','P3')
i('Poop cranes','Two of 2.5 tons, x 787.6, Y 24.4 each side. Base 12.4 ft across',{'x':787.6,'y':24.4,'base':12.4},'A','FPO P3','The base size is a photograph reading, error about 2 ft.')
i('Crane jibs','About 30 ft long. Lowered at Queenstown',{'length':30},'D','EF','','A crane drawing by the maker')
i('Fans','64 Sirocco fans on the ship. Vent 37, starboard aft corner of the house under funnel 3, is a standard 35 in unit',{},'C','VHL RVT')
i('Vents forward of funnel 4','Two 20 in cowl and motor units, with a curled vent at the centre',{},'C','FIX','Olympic differed.')
i('Hooded vents near funnel 1','x about 224 to starboard and 266 to port',{'x_starboard':224,'x_port':266},'D','EF','Shape and height are not certain.','A photograph from the boat deck')
i('Benches','Slatted seat and back with scrolled metal ends and arms',{},'A','FBD')
i('Deck chairs','Folding, slatted, stacked by the raised roof of the after deckhouse in the photograph',{},'A','FBD')
i('Rails round the raised roofs','White. A top rail and two lower bars above a solid coaming',{},'A','FBD')
i('Breakwater','White, with hawsers coiled against it in harbour',{},'A','FBR')
i('Small vents, skylights and benches','Take the places from planboat.json and the A deck plan',{},'D','P3','No Titanic source for each bench or small vent was found.','The builder boat deck plan for Titanic')
part('Decking')
i('Wood','Yellow pine on passenger decks. Pitch pine on the forecastle, well decks and poop. Teak margins',{},'C','PNT')
i('Plank width','Not found. Model 5 in',{'width':5/12},'D','WD','The 5 in is my assumption.','The builder specification, or a scaled close photograph')
i('Waterways','7 in on the boat deck and A, 13 in on B, 15.5 in on C',{'boat_A':7/12,'B':13/12,'C':15.5/12},'C','MEN')
part('Poop')
i('Front','x 775.5',{'x':775.5},'B','P4')
i('Docking bridge','x about 842 to 846',{'x_start':842,'x_end':846},'B','P3')
i('Capstans','Five drums. Read at x 860, Y 14 each side, and x 832.5, Y 22 each side',{'x1':860,'y1':14,'x2':832.5,'y2':22},'D','F143 FPO','The photograph grid is weak aft of x 800.','planB.json, read again against a second photograph')
i('Ensign staff','x 871',{'x':871},'B','P3')
part('Draught')
i('Load draught','34 ft 7 in',{'z':34+7/12},'A','WIL')
i('Leaving Southampton','33 ft 8 in forward, 34 ft 4 in aft',{'fwd':33+8/12,'aft':34+4/12},'D','DAT','Commonly quoted. I did not find it in the inquiry texts on disk, and I opened no primary source.','The surveyor or officer record of 10 April 1912')
DIFF=[('A deck promenade','forward half glazed','open for its whole length','A','FSB'),
('B deck side','private suites, two private promenades, uneven windows','promenade, even windows','B','PORT P4'),
('B deck aft','Cafe Parisien to starboard, restaurant extended to port','not fitted','B','PORT'),
('Wheelhouse','flat front, narrower and longer','curved front','A','MEN OWH'),
('Officers\' house','front altered for the wheelhouse','as on the 1911 plan','C','MEN'),
('Skid lights','round','oval','C','MEN'),
('Cabins A36 and A37','present, aft first class entrance','not fitted','C','MEN'),
('Bulwark abaft the bridge cabs','steel','wood','C','MEN'),
('Vents forward of funnel 4','two cowl and motor units','rectangular duct and one tall vent when new','C','FIX'),
('Tank room pipes','moved aft to clear the engineers\' smoke room','as first built','C','FIX'),
('Hull straps','fitted before the maiden voyage, see shell plating','added in service','C','STR'),
('Centre propeller','three blades','four blades','C','PRO OPR')]
CAL=['profile1911','elevation','midship']+['plan'+d for d in('boat','A','B','C','D','E','F','G','O','T')]+['photo-'+n for n in('starboard-bow','superstructure','port-bow','cobh','stern','poop-deck')]
def cal():
    import subprocess,ast
    out=[]
    for c in CAL:
        f=X+'cal/'+c+'.json'; r=ast.literal_eval(subprocess.run(['python3','tools/grid.py','fit',f],capture_output=True,text=True,check=True).stdout.splitlines()[0])
        d=json.load(open(f)); img=os.path.normpath(os.path.join(os.path.dirname(f),d['image'])); g=X+'grids/'+c+'-grid.png'
        assert os.path.exists(img),img; assert os.path.exists(g),g
        out.append({'name':c,'calibration':f,'image':img,'grid':g,**r,'note':d.get('note','')})
    return out
def main():
    for k,(f,_) in SRC.items(): assert os.path.exists(f),(k,f)
    cs=cal(); parts=[]; un=[]
    md=['# Exterior specification of Titanic, 10 to 15 April 1912','',
'This file and `exterior-spec.json` come from `tools/exterior/make_spec.py`. Change the script, not the files.','',
'x runs aft from the foremost point of the stem, Y to starboard, z up from the underside of the keel. Lengths are in feet with metres after them. Deck heights, frames and centre lines are in `datum.json`. Hull sections are in `exterior-hull-offsets.json`. Side lights and windows are in `exterior-ports.json`.','',
'Confidence: A is direct evidence of Titanic. B is Olympic or a shared drawing with no known difference. C is a good secondary source. D is inferred or disputed, and is listed in `unconfirmed.md`.','']
    for n,items in P:
        md+=['## '+n,'','| Item | Value | Metres | Conf | Source | Note |','|---|---|---|---|---|---|']; js=[]
        for name,val,ft,cf,s,note,settle in items:
            s=s.split(); m={k:round(v*.3048,3) for k,v in ft.items()}
            for q in s: assert q in SRC,q
            assert cf in 'ABCD' and (cf!='D' or settle),name
            js.append({'item':name,'value':val,'ft':{k:round(v,4) for k,v in ft.items()},'m':m,'conf':cf,'src':s,**({'note':note} if note else {}),**({'settled_by':settle} if settle else {})})
            md.append('| '+' | '.join([name,val,', '.join(f'{k} {v}' for k,v in m.items()),cf,' '.join(s),note])+' |')
            if cf=='D' or settle: un.append((name,val+('. '+note if note else ''),settle))
        parts.append({'part':n,'items':js}); md.append('')
    md+=['## Titanic and Olympic in April 1912','','Olympic is described as she was before her 1912 to 1913 refit.','','| Feature | Titanic | Olympic | Conf | Source |','|---|---|---|---|---|']+['| '+' | '.join(d)+' |' for d in DIFF]
    md+=['','## Calibrated images','','Errors are in feet. Check points were not used in the fit. The photographs work only on the plane named in their calibration file.','','| Image | Fit rms | Check rms | Check max | Check points | Grid |','|---|---|---|---|---|---|']
    md+=[f"| {c['name']} | {c['rms_fit_ft']} | {c['rms_check_ft']} | {c['max_check_ft']} | {c['n_check']} | {c['grid']} |" for c in cs]
    md+=['','## Sources','','| Key | File | What it is |','|---|---|---|']+[f'| {k} | {f} | {d} |' for k,(f,d) in SRC.items()]
    open('records/exterior-spec.md','w').write('\n'.join(md)+'\n')
    json.dump({'title':'Exterior specification of Titanic, 10 to 15 April 1912','datum':json.load(open('records/datum.json'))['meta']['version'],'sources':{k:{'file':f,'what':d} for k,(f,d) in SRC.items()},'parts':parts,'titanic_vs_olympic':[dict(zip(('feature','titanic','olympic','conf','src'),d)) for d in DIFF],'calibrations':cs},open('records/exterior-spec.json','w'),indent=1)
    b='<!-- exterior:start -->\n## Exterior\n\nRows are tagged D in the record, or tagged higher with one open point.\n\n| Record | Item | What is assumed or open | What would settle it |\n|---|---|---|---|\n'+''.join(f'| exterior-spec.json | {a} | {v} | {s} |\n' for a,v,s in un)+'<!-- exterior:end -->\n'
    u='records/unconfirmed.md'; t=open(u).read()
    t=re.sub(r'<!-- exterior:start -->.*?<!-- exterior:end -->\n',lambda m:b,t,flags=re.S) if '<!-- exterior:start -->' in t else t.rstrip('\n')+'\n\n'+b
    open(u,'w').write(t); print('parts',len(P),'items',sum(len(a[1]) for a in P),'open',len(un))
main()
