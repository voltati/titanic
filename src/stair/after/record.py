# SPDX-License-Identifier: GPL-3.0-or-later
"""Source record and plan grids. Does not edit the integrator's openings."""
import json,csv
from pathlib import Path
from PIL import Image,ImageDraw
P=Path('parts/stair/after');R=Path('renders/stair/after')
def J(f):return json.load(open(f))
r='https://www.titanicinquiry.org/BOTInq/BOTReport/botRepAccomo.php'
n='https://sanctuaries.noaa.gov/maritime/titanic/expedition_results.html'
s='https://archive.org/details/the_shipbuilder_special_numbers_images_201909'
m='https://www.rmg.co.uk/collections/objects/rmgc-object-20395'
S={'BOT':r,'NOAA':n,'SB':s,'RMG':m,'H1576':'refs/rooms/commons/1st_Class_Aft_Grand_Staircase.jpg','H1579':'refs/rooms/commons/Olympic_1st_Class_Aft_Staircase_ADeck_Level.jpg','GA':'refs/below/plans/PLAN-{deck}.png, plates III to V','BEV':'records/rooms-grand-staircase-aft.json sources.BEV','DAT':'records/datum.json','IF':'records/openings.json'}
def box(name,ft,conf,src,err=1):
 return dict(id=name,xy_ft=ft,xy_m=[round(x*.3048,4) for x in ft],conf=conf,src=src,error_ft=err)
def fact(a,b,c):return dict(what=a,conf=b,src=c)
def write(name,items,boxes):
 json.dump(dict(axes='X aft from stem, Y starboard, feet and metres. Boxes are xmin,xmax,ymin,ymax. Z follows DAT at each point.',sources=S,evidence=items,boxes=boxes),open('records/stair-'+name+'.json','w'),indent=2)
a=[fact('First class A through B to C immediately ahead of smoke room','A','BOT A, B and SB p69'),
fact('Aft domed skylight, circular centre with fret and radial bars','A','NOAA expedition results, 2004 image'),
fact('Oak, bronze ornament and wrought iron in shared style','B','SB p69, H1576 and H1579'),
fact('Central rail, swept foot, three ovals and paired scrolls on first upper straight panel','B','H1576 and H1579'),
fact('Round dial in square projecting frame, swags, arch, central key and carved spandrels','B','H1576 and H1579, A/B half landing only'),
fact('Cherub on B centre pedestal in restaurant reception design','A','RMG G10671 March 1912, design only'),
fact('Flame shade, branch pose, side chimney lamp, urns and ceiling bowls','B','H1576, H1579'),
fact('A36 and A37 change the A lobby','C','records/exterior-spec.md MEN, rooms-entrances.json'),
fact('A and B aperture sizes in private test, 11 plus 7 risers per level, lamp dimensions, pane count, pitch, hidden side symmetry, finishes and C rail pattern','D','IF, GA, BEV, H1576 and H1579. See records/stair-after.md')]
write('after',a,[box('A-plan',[540.5,563.8,-9.9,10.2],'B','GA p317 per rooms record'),box('B-1912',[543,558.7,-9.4,9.5],'C','BEV p3',1.5),box('C-plan',[544.5,560.6,-10.2,10.4],'B','GA p319'),box('A-test',[543,563,-9.55,9.55],'D','Private 07:00 stair-aft-1st-A, elliptical end beyond X560'),box('B-test',[543,559,-9.60,9.70],'D','Private 07:00 stair-aft-1st-B, threshold begins at X557'),box('housing',[541.8,563,-10,10.4],'D','src/hull/super.mjs DOME2')])
S['G10776']='https://www.rmg.co.uk/collections/objects/rmgc-object-20500'
write('second',[fact('B starboard upward flight, column, string and ten guard balusters. Transfer of type only','C','G10776, Olympic 1914, and Fig 112, 1911'),fact('Forward stair Boat to F. No A exit. Central lift Boat to F.','A','BOT Boat and A'),fact('Six served levels, oak, turned spindles and panelled casing','B','SB pp95,98 Fig112'),fact('B to G aft access, five decks of oak stair B through F with a narrower G connection','A','BOT B and access routes for N to O. GA G shows one narrower flight. Five deck extent B per SB p95'),fact('Waygood collapsible gate. First class cage about 5 ft 4 in by 6 ft by 7 ft high, 1.626 by 1.829 by 2.134 m. Second class more plainly furnished.','B','SB p107'),fact('Hand away from the B view, landing split, rail pitch, cage orientation, bars, furniture omission and assignment of G link','D','GA and IF. SB p107 gives no separate second class dimensions.')],[box('forward',[642.3,655.4,-9.6,9.8],'D','GA and plain-well-boat-3'),box('car-well',[648.6,655.4,-3.7,3.7],'D','GA, records/below-second-class.json'),box('after',[720.2,733.4,-9.2,9.6],'D','GA and IF'),box('G-link',[718.8,728.74,-8.3,-4.2],'D','GA G and IF plain-well-F-6')])
with open('refs/index-stair.csv','w') as f:
 w=csv.writer(f);w.writerow(['file','url','title','date','ship shown','licence','what it proves','grid/calibration file'])
 for name in ['rooms','below']:
  for row in csv.reader(open('refs/index-'+name+'.csv')):
   if row and row[0] in (S['H1576'],S['H1579'],"refs/rooms/commons/Titanic's_1st_Class_Restaurant_Reception.jpg",'refs/below/shipbuilder/the_shipbuilder_special_numbers.pdf',*['refs/below/plates/p%d.png'%i for i in [317,319,321]]):w.writerow(row[:7]+['refs/below/grid/calib.json' if 'plates' in row[0] else 'parts/stair/after/cameras.json' if 'Staircase' in row[0] else 'qualitative'])
 w.writerow(['refs/stair/G10776.jpg',S['G10776'],'G10776, Bedford Lemere, second class B entrance','1914','Olympic','National Maritime Museum, Greenwich, London. Reference only','Facing port. The sign names the B elevator. Guard, post, stairs, lamps and wall panels','parts/stair/after/second-controls.csv'])
 w.writerows([['refs/stair/NOAA2004.jpg',n,'2004 dome mosaic','2004','Titanic wreck','IFE, URI and NOAA. Reference only','centre fret, radial members','no scale'],['refs/below/inquiry/BritishInquiry.txt',r,'Report, Accommodation','1912','Titanic','Crown copyright expired','stops and access','text'],['refs/below/figs/p-292.jpg',s,'Fig 112','1911','shared design','US public domain','second class panel and baluster types','illustration only'],['G10671',m,'Restaurant reception drawing','March 1912','Titanic design','RMG catalogue','B cherub location','qualitative']])
for name,x0,x1,decks in [('after',535,575,'ABC'),('forward2',635,670,['BOAT',*'ABCDEF']),('after2',710,740,'BCDEFG')]:
 for deck in decks:
  im=Image.open('refs/below/plans/PLAN-'+deck+'.png').crop((8880-10*x1,320,8880-10*x0,720)).convert('RGB').resize(((x1-x0)*20,800));d=ImageDraw.Draw(im,'RGBA')
  for x in range(x0,x1+1,5):
   u=(x1-x)*20; d.line((u,0,u,800),(200,20,10,140));d.text((u-67,2),chr(65+(x-x0)//5)+' '+str(x),(160,20,20))
  for j in range(9):d.line((0,j*100,im.width,j*100),(20,90,220,140));d.text((1,j*100+33),str(j+1),(0,40,130))
  im.save(R/(name+'-'+deck+'-ref.png'))
