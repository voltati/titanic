#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Builds records/datum.json. Edit the inputs here, not the json. Lengths in feet unless a key ends in _m."""
import json,os,datetime
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M=0.3048
STEM=1.0          # FP is 1 ft abaft the foremost point of the stem (rake 1 ft)
def fdist(n):     # feet from amidships to frame n
    t=0
    return n
SEG_F=[(0,95,36),(95,107,33),(107,119,30),(119,134,27),(134,156,24)]
SEG_A=[(0,111,36),(111,121,33),(121,133,30),(133,148,27)]
def frame_x(name):            # feet aft of stem
    if name in('0','MS'): return STEM+425
    n=float(name[:-1]); seg=SEG_F if name[-1]=='F' else SEG_A
    d=sum((min(n,b)-a)*s/12 for a,b,s in seg if n>a)
    return STEM+425+(-d if name[-1]=='F' else d)
fm=lambda ft:round(ft*M,4)
def fi(ft):
    s='-' if ft<0 else ''; i=round(abs(ft)*12*4)/4; f=int(i//12); r=i-f*12
    return f"{s}{f} ft {r:g} in"
frames={}
for i in range(156,0,-1): frames[f'{i}F']=frame_x(f'{i}F')
frames['MS']=426.0
for i in range(1,149): frames[f'{i}A']=frame_x(f'{i}A')
frames={k:{'x_ft':round(v,3),'x_m':fm(v)} for k,v in frames.items()}
W='BOT inquiry Day 18, Wilding Q19802-19811, 19839, refs/exterior/text/w1.txt'
P='1911 side plan refs/earlier-film/refship/plan.png, measured against its own waterline, 3.972 px per ft'
# height at side amidships, above underside of keel
side={'boat':92.25,'A':82.75,'B':73.75,'C':64.75,'D':54.25,'E':45.25,'F':36.75,'G':28.75,'orlop':20.75}
names={'boat':'Boat deck','A':'Promenade (A)','B':'Bridge deck (B), also forecastle and poop deck level','C':'Shelter (C)','D':'Saloon (D)','E':'Upper (E)','F':'Middle (F)','G':'Lower (G)','orlop':'Orlop'}
# Sheer: parabolas zero amidships. End values: British report table (D, E: bow +13, stern +5); C is D less the published taper of the D-C height.
FWD={'CBA':11.5,'DEFG':13.0}; AFT={'CBA':4.0,'DEFG':5.0}
def sheer(x,g):
    d=x-426.0
    return FWD[g]*(d/425)**2 if d<0 else AFT[g]*(d/425)**2
X=[0,1]+list(range(25,426,25))+[426]+list(range(450,851,25))+[851,882.75]
bh=[('A', '133F', 45.6, 'D', 'lower part; the plan steps the upper part forward to x 34. Extends to C deck, watertight only to D. Weakest of the set: 134F or 132F also fit within 2.5 ft'), ('B', '113F', 91.8, 'D', 'lower part; the plan steps the upper part aft to x 99.9'), ('C', '94F', 142.9, 'E', ''), ('D', '77F', 193.2, 'E', 'fore end of boiler room 6. Conflict: Encyclopedia Titanica door analysis (seen as a search extract only) gives 78F, 192 ft'), ('E', '59F', 248.4, 'E', 'BR6/BR5'), ('F', '40F', 305.5, 'E', 'BR5/BR4'), ('G', '21F', 362.9, 'E', 'BR4/BR3'), ('H', '2F', 420.3, 'E', 'BR3/BR2'), ('J', '18A', 480.5, 'E', 'BR2/BR1, frame printed on Shipbuilder Plate VI'), ('K', '30A', 513.5, 'D', 'BR1/engine room, frame printed on Plate VII; double bottom boundary at 29A'), ('L', '53A', 582.4, 'D', 'engine/turbine room, Plate VII'), ('M', '72A', 640.1, 'D', 'turbine/dynamo room, Plate VII. Stepped: x_ft is the centre part only, use steps'), ('N', '93A', 703.4, 'D', ''), ('O', '111A', 757.7, 'D', ''), ('P', '133A', 815.6, 'D', '')]
j={'meta':{'owner':'exterior','version':'0.6','generated':datetime.datetime.now().isoformat(timespec='minutes'),'generator':'tools/make_datum.py',
 'units':'ft from the foremost point of the stem for x, ft above base for z; *_m keys are metres','axes':'X aft of stem, Y to starboard, Z up',
 'base_line':'Z=0 is the underside of the keel plating at the centre line amidships. The bottom rises towards the bilge (rise of floor), see hull section.',
 'log':['0.1 first issue: frames from Read, decks from Wilding, sheer measured on the 1911 plan, bulkheads measured on the plan and snapped to a frame','0.2 sheer now from the British report and the builder body plan (was read off the 1911 sketch, 2 ft low at the bow). Bulkheads E to K moved by one frame','0.3 bulkhead frames corrected from the evidence found by below: D 77F, A 133F, B 113F, L 53A, M 72A, N 93A','0.4 funnels, masts, stairs, deck ends, expansion joints and boats measured on Shipbuilder 1911 Plates III and IV. Old values: funnels 249, 366, 483, 600, foremast 118, mainmast 728','0.5 funnel rim 173 changed to 165 ft: best fit of four photographs of Titanic, conf B, conflict with the 1911 drawing recorded. Mast trucks 239.5','0.6 bulkhead M given its step: 639 at the sides, 642 at the centre. Notes added on the names of the forward frames and on the 1 ft offset against the British report. No existing x value changed']},
 'principal':{
  'length_overall':{'ft':882.75,'m':fm(882.75),'conf':'A','src':'British report, registered particulars; 882 ft 9 in. Plan measures 882.7'},
  'length_between_perpendiculars':{'ft':850,'m':fm(850),'conf':'A','src':'Harland & Wolff lines plan title, NMNI HOYFM.2010.73.12 (catalogue entry)'},
  'breadth_moulded':{'ft':92,'m':fm(92),'conf':'A','src':'same NMNI title'},
  'breadth_extreme':{'ft':92.5,'m':fm(92.5),'conf':'A','src':'British report, 92 ft 6 in'},
  'depth_keel_to_C_side':{'ft':64.75,'m':fm(64.75),'conf':'B','src':'British report: 64 ft 9 in, top of keel to top of beam at lowest point of sheer of C deck'},
  'stem_x':{'ft':0},'fore_perpendicular_x':{'ft':1.0,'conf':'C','src':'Halpern, Stability and Trim: stem rakes 1 ft, FP meets it at E deck'},
  'midship_x':{'ft':426.0,'conf':'C'},'aft_perpendicular_x':{'ft':851.0,'conf':'C','src':'forward side of rudder post, Halpern'},
  'stern_end_x':{'ft':882.75,'conf':'A'}},
 'frames':{'rule':'Numbered from amidships. nF is forward, nA is aft. Midship frame has no number (key MS).',
  'spacing_in':{'95F-111A':36,'107F-95F':33,'119F-107F':30,'134F-119F':27,'154F-134F':24,'111A-121A':33,'121A-133A':30,'133A-148A':27,'note':'154F-156F assumed 24'},
  'conf':'C','src':'Bob Read shell plating expansion, refs/exterior/cad/Titanic9.pdf. Sums to 421.75 ft at 154F and 424.25 ft at 148A, which fits 850 ft BP',
  'naming_note':{'conf':'D','text':'Two published Titanic plans number 1F and 1A next to each other, with no midship frame between them (records/rooms-spec.md). This table has one, MS. If those plans are right, every forward frame NAME here is one too low: the frame standing at x 306 is called 40F here and would be 41F, and the name 40F would belong at 309. Bulkhead positions do not depend on this. H to J is 60 ft in the British report and here, and moving the forward bulkheads 3 ft aft would make it 57.','use':'Place forward parts by x. A forward part known only by its frame number has an uncertainty of 3 ft, towards aft. After frames are not affected.','settled_by':'A builder frame plan that shows the numbers on both sides of amidships'},
  'table':frames},
 'camber':{'in':3,'m':0.0762,'per':'full breadth of 92 ft on every deck, parabolic: z(y)=z_centre-0.25*(y/46)^2 ft','conf':'A','src':W},
 'tween_heights_ft':{'orlop-G':8,'G-F':8,'F-E':8.5,'E-D':9,'D-C':10.5,'C-B':9,'B-A':9,'A-boat':9.5,'D-C_fore_end':9,'D-C_after_end':9.5,'conf':'A','src':W+'; ends from British report, D deck'},
 'decks_amidships':{k:{'name':names[k],'z_side_ft':v,'z_centre_ft':v+.25,'z_side_m':fm(v),'z_centre_m':fm(v+.25),'conf':'A' if k!='orlop' else 'A','src':W} for k,v in side.items()},
 'tank_top':{'z_centre_ft':5.25,'z_centre_m':fm(5.25),'z_engine_room_ft':6.5,'conf':'A','src':'British report, Structure: 63 in, 78 in under the reciprocating engines'},
 "sheer":{'rule':'z_side(deck,x)=z_side_amidships+sheer. sheer=k*((x-426)/425)^2. CBA (C, B, A, boat, forecastle, poop): k 11.5 forward, 4.0 aft. DEFG: k 13.0 forward, 5.0 aft',
  'k':{'CBA':{'fwd':11.5,'aft':4.0},'DEFG':{'fwd':13.0,'aft':5.0}},
  'table':[{'x_ft':x,'x_m':fm(x),'sheer_CBA_ft':round(sheer(x,'CBA'),2),'sheer_DEFG_ft':round(sheer(x,'DEFG'),2),'sheer_CBA_m':fm(sheer(x,'CBA')),'sheer_DEFG_m':fm(sheer(x,'DEFG'))} for x in X],
  'conf':'A at the ends and amidships, B between','src':'British report, "The Titanic", table of D, E and F heights at bow and stern (refs/exterior/text/titanicdesc.html). Shape: H&W body plan reproduced by Halpern gives C/B sheer 11.75 at FP, 9.6 at 35 ft, 7.9 at 71 ft, 6.5 at 106 ft, 5.5 at 142 ft: the parabola fits within 0.3 ft',
  'conflict':'The small 1911 side plan draws about 2 ft less sheer at the bow (11.1 for D). The report and the builder lines agree with each other, so the plan was not followed. F at bow is printed 25 ft 6 in in the transcript, taken as a slip for 15 ft 6 in.',
  'note':'Orlop and lower orlop do not follow DEFG exactly forward and aft. G at bow is about 7 ft 6 in above the 34 ft 7 in waterline (42.1 ft) per the report; the parabola gives 41.75.'},
 'waterlines':{'design_load':{'z_ft':34+7/12,'z_m':fm(34+7/12),'conf':'A','src':'34 ft 7 in, Wilding'},
  'southampton_10_april_1912':{'fwd_ft':33+8/12,'aft_ft':34+4/12,'conf':'C','src':'commonly quoted departure draught. Not found in the inquiry texts on disk'},
  '14_april_1912':{'fwd_ft':30.75,'aft_ft':33.75,'mean_ft':32.25,'mean_m':fm(32.25),'conf':'C','src':'Halpern, Stability and Trim; mean from Wilding'}},
 'offset_against_british_report':{'ft':1.0,'conf':'C','verdict':'Probably a real offset of about 1 ft in the frame table, not rounding. Not proven, so nothing was moved.',
  'finding':'Counted from the forward perpendicular at x 1.0, the report puts bulkheads B to O exactly 1.0 ft further forward than this datum. The exceptions are the ends: A comes out 0.5 ft further aft, and P 1.5 ft further forward.',
  'basis':['The offset is constant from B to O, so rounding does not build up along the ship. It enters between the forward perpendicular and B (91 ft in the report, 92 here) and leaves between O and the after perpendicular (93 against 92).','The 1911 side plan was scaled on the two perpendiculars only, not on bulkheads. Its 15 bulkheads average 1.1 ft forward of this datum and 0.1 ft forward of the report. Single readings scatter by about 1 ft, so this supports the report but does not prove it.'],
  'against':'The report prints whole feet. Rounding of the end compartments could still explain up to about 1 ft.',
  'effect':'Bulkheads, frames, funnels, masts, stairs and houses were aligned with each other, so they would all move together by about 1 ft against the stem and stern. Distances between them do not change.','settled_by':'A dimensioned builder plan that gives a bulkhead distance from a perpendicular'},
 'bulkheads':[{'id':a,'frame':f,'x_ft':round(frame_x(f),2),'x_m':fm(frame_x(f)),'x_measured_on_plan_ft':m,'top_deck':t,'note':n,'conf':'B' if a in 'JKLM' else ('C' if a=='A' else 'A'),'src':'British report compartment lengths (46,45,51,51,54,57,57,57,60,36,69,57,63,54,57,36 ft) added from J=18A; Shipbuilder 1911 Plates VI to VIII; records/below-bulkhead-evidence.md; cross-check '+P} for a,f,m,t,n in bh],

 'centre_lines':(lambda E: {
  'method':'Measured on the Shipbuilder 1911 elevation (Plate III) after fitting its 15 bulkheads to this datum. Bulkhead residual 0.5 to 2.0 ft before a constant shift of 1.4 ft was removed, so expect 0.7 ft error. Olympic as first built: positions below are shared unless a note says otherwise.',
  'funnels':[{'n':i+1,'x_at_boat_deck_ft':x,'x_m':fm(x),'conf':'B','src':E} for i,x in enumerate((245.6,363.0,481.4,597.9))],
  'funnel_rake':{'in_per_ft':2,'deg':9.46,'conf':'B','src':'Shipbuilder 1911 text; the drawing measures 9.7 deg'},
  'funnel_rim_mean_z_ft':{'ft':165.0,'m':fm(165.0),'range_ft':[163,171],'conf':'B','src':'Fit of four Titanic photographs of April 1912 (tools/exterior/heights.py). With both mast trucks held at the printed 205 ft above the average draught line (z 239.5) the best rim is 165 (Queenstown), 167 (port bow), 164 (stern), 165 (starboard bow), and 164 to 168 when the assumed stem head height is varied by 2 ft. Shipbuilder 1911 text: average funnel height 150 ft above the furnace bars, which gives about 161 to 163','conflict':'Plate III draws the rim at 173 and popular books print 175 ft from the keel. The photographs fit 173 only if the masts reach z 252, against the printed 239.5, and the fit is then worse (1.47 against 1.11 ft rms). With the masts left free the starboard bow photograph alone prefers 170, the other three 160 to 164. 173 was not followed.'},
  'funnel_rim_centres_x_ft':[round(x+(165-92.5-sheer(x,'CBA'))/6,1) for x in (245.6,363.0,481.4,597.9)],
  'funnel_colour_line_mean_z_ft':{'ft':147.0,'m':fm(147.0),'conf':'A','src':'photograph rms-titanic-3, measured 146.8, 147.3, 147.8, 145.9'},
  'foremast':{'x_at_forecastle_deck_ft':116.5,'z_ft':81.7,'x_truck_ft':142.0,'z_truck_ft':239.5,'conf':'B','src':E+'; Shipbuilder text gives 205 ft above the average draught line'},
  'mainmast':{'x_at_A_deck_house_ft':713.9,'z_ft':85.5,'x_foot_on_C_plan_ft':708.6,'x_truck_ft':740.5,'z_truck_ft':239.5,'conf':'B','src':E+' and Plate IV'},
  'mast_rake':{'in_per_ft':2,'conf':'B','src':'Shipbuilder 1911'},
  'stairs':[{'name':n,'x_ft':x,'x_m':fm(x),'conf':'B','src':'Shipbuilder 1911 plans, 0.5 to 1 ft'} for n,x in (('forward first class stair',317.5),('first class lifts',304.0),('aft first class stair',551.5),('second class forward stair, with lift',650.5),('second class aft stair',725.0))],
  'expansion_joints':[{'x_ft':x,'x_m':fm(x),'conf':'B','src':E} for x in (283.0,513.0)]})('Shipbuilder 1911 Plate III, refs/below/plates/p317.png'),
 'deck_ends':{'forecastle_after_end_x_ft':125.0,'B_front_x_ft':177.0,'A_and_bridge_front_x_ft':185.5,'boat_deck_after_end_x_ft':688.0,'B_after_end_x_ft':721.0,'A_deck_tongue_after_end_x_ft':731.0,'poop_front_x_ft':775.5,'conf':'B','src':'Shipbuilder 1911 Plates III and IV','conflict':'The text of the same source gives forecastle 128 ft, B deck 550 ft (drawing 544) and poop 106 ft. The drawing is used.'},
 'lifeboats_x_centre_ft':{'forward_group':[230.5,263.3,296.6,329.8],'after_group':[550.5,584.3,617.1,650.0],'numbers':'odd to starboard, even to port, counted from forward: 1 or 2 is the cutter, then 3,5,7 and 9,11,13,15 (4,6,8 and 10,12,14,16)','conf':'B','src':'Shipbuilder 1911 Plate III. Last value measured with less certainty'}}
for _b in j['bulkheads']:
    if _b['id']=='M': _b.update({'x_side_ft':639.0,'x_side_m':fm(639.0),'steps':[{'y_from_ft':None,'y_to_ft':-9,'x_ft':639.0,'x_m':fm(639.0),'frame':'71A'},{'y_from_ft':-9,'y_to_ft':11,'x_ft':642.0,'x_m':fm(642.0),'frame':'72A'},{'y_from_ft':11,'y_to_ft':None,'x_ft':639.0,'x_m':fm(639.0),'frame':'71A'}],'steps_note':'None means out to the shell. The y values are approximate. Source: Plate VIII and the tank top plan, records/below-bulkhead-evidence.md'})
if __name__=='__main__':
    json.dump(j,open(R+'/records/datum.json','w'),indent=1); print('ok',frame_x('78F'),frame_x('148A'))
    for b in j['bulkheads']: print(b['id'],b['frame'],b['x_ft'],b['x_measured_on_plan_ft'],round(b['x_measured_on_plan_ft']-b['x_ft'],1))
