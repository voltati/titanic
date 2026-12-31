#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""rooms_grids.py : work copies, calibrations and labelled 5 ft grids for the ten key first class rooms.
Run: tools/bk --run python3 -I tools/rooms_grids.py    Output: refs/rooms/{work,cal,grids}, refs/rooms/work/residuals.json"""
import os,sys,json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,ROOT+'/tools')
import grid, rooms_plan as rp
from PIL import Image
Image.MAX_IMAGE_PIXELS=400_000_000
W=ROOT+'/refs/rooms/work/'; CALD=ROOT+'/refs/rooms/cal/'; G=ROOT+'/refs/rooms/grids/'; CM=ROOT+'/refs/rooms/commons/'
def work():
    def save(n,f):
        if not os.path.exists(W+n): f().convert('L').save(W+n,quality=90)
    def small(p,w):
        im=Image.open(p); im.draft('L',(w,w)); return im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    for n,p in (('photo-stair.jpg','Grand_Staircase_aboard_the_RMS_Olympic_(William_H._Rau_1911).jpg'),('photo-lounge.jpg','1stClassLounge.jpg'),('photo-cafe.jpg','Titanic_cafe_parisien.jpg'),('photo-turkish.jpg',"Titanic's_Turkish_Baths.jpg"),('photo-gym.jpg',"Titanic's_first_class_gymnasium.jpg")): save(n,lambda:small(CM+p,1300))
    for n,q in (('photo-reading.jpg',272),('photo-smoking.jpg',273)): save(n,lambda:Image.open(rp.SB%q).transpose(Image.ROTATE_270))
    for n,p,b in (('plan-stairA.png','p317',(6640,4480,7300,5250)),('plan-gym.png','p317',(6120,3640,6860,3960)),('plan-turkish.png','p321',(6100,980,6900,1580)),('plan-restaurant.png','p319',(3000,600,4450,1420))):
        if not os.path.exists(W+n):
            im=Image.open(f'{ROOT}/refs/below/plates/{p}.png').convert('L').crop(b); im.resize((im.width*2,im.height*2),Image.BOX).save(W+n)
def cal(n,img,view,org,ext,pts,note,model='affine'):
    j=dict(image=img,view=view,model=model,origin=org,extent=ext,points=[dict(name=a,px=list(p),ship=list(s),check=len(r)>0) for a,p,s,*r in pts],note=note)
    json.dump(j,open(CALD+n+'.json','w'),indent=1)
def platecal(n,img,view,deck,box,org,ext):
    x0,y0,x1,y1=box; f=lambda x,y:(((x-x0)*2,(y-y0)*2),(round(rp.X(deck,x),2),round(rp.Y(deck,x,y),2))); a=(x0+x1)//2; b=(y0+y1)//2
    cal(n,'../work/'+img,view,org,ext,[('plate point %d'%i,)+f(x,y) for i,(x,y) in enumerate(((x0,y0),(x1,y0),(x0,y1),(x1,y1)))]+[('plate centre',)+f(a,b)+(1,)],'Crop at 2x of the 1911 general arrangement plate (both ships). The fit restates the plate calibration in rooms_plan.py, so its residual is not an independent error. Use +-1 ft in X.')
def crop(n,box,k):
    """crop and enlarge the image behind a calibration, moving its points along, so the labels are readable"""
    f=CALD+n+'.json'; j=json.load(open(f)); src=os.path.normpath(CALD+j['image']); o=f'{n}-src.png'; x0,y0,x1,y1=box
    if not os.path.exists(W+o): Image.open(src).convert('L').crop(box).resize((round((x1-x0)*k),round((y1-y0)*k)),Image.LANCZOS).save(W+o)
    j['image']='../work/'+o; j['note']+=f' Image is {os.path.basename(src)} cropped to {list(box)} and enlarged {k}x.'
    for q in j['points']: q['px']=[round((q['px'][0]-x0)*k,1),round((q['px'][1]-y0)*k,1)]
    json.dump(j,open(f,'w'),indent=1)
def make():
    C=rp.cals()
    # room views of the furnished plans
    for n,src,view,org,ext in (('lounge-plan','plan-lounge-reading','lounge',[414,-32.5],[414,-33,474,33]),('reading-plan','plan-lounge-reading','reading',[373,-32.5],[372,-33,415,13]),
      ('smoking-plan','plan-smoking-verandah','smoking',[573,-32.5],[571,-33,638,33]),('verandah-plan','plan-smoking-verandah','verandah',[637,-37.5],[636,-37.5,669,37.5]),
      ('reception-plan','plan-saloon-reception','reception',[313,-47.5],[313,-47.5,369,47.5]),('saloon-plan','plan-saloon-reception','saloon',[368,-47.5],[368,-47.5,484,47.5])):
        j=json.load(open(CALD+src+'.json')); j.update(view=f'ROOM-{view}/PLAN',origin=org,extent=ext); json.dump(j,open(CALD+n+'.json','w'),indent=1)
    platecal('stair-plan','plan-stairA.png','ROOM-stair-fwd-A/PLAN','A',(6640,4480,7300,5250),[299,-30],[297,-32,344,32])
    platecal('gym-plan','plan-gym.png','ROOM-gymnasium/PLAN','boat',(6120,3640,6860,3960),[336,8],[334,8,390,29])
    platecal('turkish-plan','plan-turkish.png','ROOM-turkish/PLAN','F',(6100,980,6900,1580),[299,-2.5],[299,-2.5,366,47.5])
    platecal('restaurant-plan','plan-restaurant.png','ROOM-restaurant/PLAN','B',(3000,600,4450,1420),[602,-37.5],[540,-37.5,658,37.5])
    A='Approximate wall grid. '
    g=grid.ap; lc=C['plan-lounge-reading']; sc=C['plan-smoking-verandah']
    Ls=lambda c,v,x,y:g(c.Hi,*rp.pg(v,x,y))
    yb=Ls(lc,'r',428,675)[1],Ls(lc,'r',428,907)[1]                      # corners of the lounge recess, port and starboard
    cal('lounge-elev','../work/photo-lounge.jpg','ROOM-lounge/ELEV-aft',[-30,0],[-28,0,22,11],[('recess corner stbd, floor',(275,583),(yb[1],0)),('recess corner port, floor',(752,590),(yb[0],0)),('recess corner stbd, under entablature',(275,352),(yb[1],10)),('recess corner port, under entablature',(752,330),(yb[0],10)),('bookcase centre, floor',(538,585),(0,0),1)],A+'Camera looks aft, starboard at left. Athwartship corners from Fig 80. The 10 ft height comes from equal horizontal and vertical scale, not from a drawing. The recess is curved, so expect +-1.5 ft. Valid on the bookcase wall only.','homography')
    xb=[Ls(lc,'r',x,480)[0] for x in(929,1007,1077,1244)]
    cal('reading-elev','../work/photo-reading.jpg','ROOM-reading/ELEV-port',[373,0],[374,0,414,12.5],[('bow window aft, ceiling',(586,815),(xb[0],12.25)),('bow window middle, ceiling',(728,815),(xb[1],12.25)),('bow window fwd, ceiling',(901,815),(xb[2],12.25)),('recess window, floor',(1188,1085),(xb[3],0)),('bow window aft, floor',(586,1085),(xb[0],0)),('recess window, ceiling',(1188,790),(xb[3],12.25),1)],A+'Camera looks to port, aft at left. Window positions from Fig 80, height 12 ft 3 in from The Shipbuilder text. The bow is curved. Valid on the far window wall only.')
    ys=Ls(sc,'t',495,387)[1],Ls(sc,'t',495,613)[1]
    cal('smoking-elev','../work/photo-smoking.jpg','ROOM-smoking/ELEV-aft',[-30,0],[-10,0,10,12.5],[('fire wall corner stbd, ceiling',(1063,388),(ys[1],12.25)),('fire wall corner stbd, floor',(1063,810),(ys[1],0)),('fire wall corner port, ceiling',(1803,350),(ys[0],12.25)),('fire wall corner port, floor',(1803,900),(ys[0],0)),('fireplace centre, floor',(1428,870),(0,0),1)],A+'Camera looks aft, starboard at left. Corners from Fig 83, height 12 ft 3 in from the text. Floor line partly hidden by chairs.','homography')
    xv=[Ls(sc,'t',x,95)[0] for x in(170,238,338,415)]
    cal('verandah-elev','../shipbuilder1911/sb-275.jpg','ROOM-verandah/ELEV-port',[637,0],[638,0,668,12.5],[('flat bay window aft, ceiling',(350,385),(xv[1],12.25)),('flat bay window fwd, ceiling',(555,385),(xv[2],12.25)),('flat bay window aft, floor',(350,670),(xv[1],0)),('angled window fwd',(740,395),(xv[3],12.25),1),('angled window aft',(140,370),(xv[0],12.25),1)],A+'The caption only says "one of the verandahs". The port side is assumed because a dark doorway stands beyond the bay. Floor line hidden, set from the scale.')
    cal('stair-elev','../work/photo-stair.jpg','ROOM-stair-fwd-A/ELEV-fore',[-10,0],[-12,4,14,20],[('clock panel centre line, landing',(785,530),(0,6.3)),('5 ft to stbd at 35 px/ft',(960,530),(5,6.3)),('5 ft up at 35 px/ft',(785,355),(0,11.3))],A+'Camera looks forward, port at left. v is height over A deck. The landing is set at 6.3 ft from the riser count (12 of 18). An earlier version used 4.75 ft. Scale worked out from the bottom step (20 ft wide on the plan), the landing edge (8.7 ft) and the 11.8 ft run between them, all read from Fig 76. Expect +-15 percent. Three fit points only, so the zero residual proves nothing.')
    cal('cafe-elev','../work/photo-cafe.jpg','ROOM-cafe-parisien/ELEV-fore',[25,0],[27,0,45,8.4],[('end wall inboard, ceiling',(832,422),(27,8.4)),('end wall outboard, ceiling',(1043,422),(45,8.4)),('end wall inboard, floor',(832,520),(27,0))],A+'Camera looks forward (windows at right, and the cafe is on the starboard side). The 18 ft width is inferred. With it the end wall comes out 8.4 ft high, which suits the 9 ft deck height. Three points only.')
    cal('reception-elev','../commons/RMS_Olympic_Reception_Room.jpg','ROOM-reception/ELEV-aft',[0,0],[0,0,17,9.8],[('end wall at the shell, ceiling',(297,278),(0,9.8)),('end wall at the shell, floor',(297,374),(0,0)),('10 ft inboard at 9.8 px/ft',(395,278),(10,9.8))],A+'u is the distance inboard from the shell. Whether the camera looks aft (starboard side) or forward (port side) is not settled. Height is 10 ft 6 in deck height less beams, inferred.')
    cal('saloon-elev','../shipbuilder1911/sb-267.jpg','ROOM-saloon/ELEV-aft',[10,0],[10,0,34,10],[('door, inboard jamb, floor',(665,1180),(11.1,0)),('door, outboard jamb, floor',(480,1180),(17.9,0)),('ceiling over the door',(480,905),(17.9,10))],A+'u is the distance from the centre line. Door width from Fig 76, height inferred. End and side of the saloon not settled. Expect +-20 percent.')
    cal('turkish-elev','../work/photo-turkish.jpg','ROOM-turkish/ELEV-fore',[0,0],[0,0,6,8],[('cubicle post left, rail',(705,300),(0,6.5)),('cubicle post left, floor',(705,820),(0,0)),('5 ft along at 80 px/ft',(1105,300),(5,6.5))],A+'u runs along the front of the dressing cubicles from the left post. The rail height of 6.5 ft is assumed. Which wall this is has not been settled. Relative sizes only.')
    cal('gym-elev','../work/photo-gym.jpg','ROOM-gymnasium/ELEV-aft',[5,0],[10,0,27,9.5],[('end wall stbd corner, ceiling',(40,435),(27.5,9.5)),('end wall port corner, ceiling',(490,440),(10.7,9.5)),('end wall stbd corner, floor',(40,632),(27.5,0)),('end wall port corner, floor',(490,622),(10.7,0))],A+'Camera looks aft (window side at left, and the gymnasium is on the starboard side). Horizontal 26.8 px/ft against vertical 20 px/ft: a 25 percent mismatch that shows the corner or height is misread. Use it for order, not size.','homography')
ROOMS=['stair','lounge','reading','smoking','verandah','cafe','reception','saloon','turkish','gym','restaurant']
if __name__=='__main__':
    work(); make(); res={}
    for n,b,k in (('lounge-plan',(240,640,870,1320),2.4),('reading-plan',(820,640,1290,1120),3),('smoking-plan',(470,190,1140,860),2.4),('verandah-plan',(170,160,510,900),2.4),('reception-plan',(230,170,1170,740),1.7),('saloon-plan',(230,690,1170,1850),1.7),('verandah-elev',(70,185,1330,940),1.25),('saloon-elev',(80,780,1700,1450),1)): crop(n,b,k)
    from concurrent.futures import ThreadPoolExecutor
    def one(n):
        c=grid.Cal(CALD+n+'.json'); grid.draw(c,G+n+'.png',1600); return n,c.report()
    L=[r+'-plan' for r in ROOMS if r!='cafe']+[r+'-elev' for r in ROOMS if r!='restaurant']+list(rp.CAL)
    with ThreadPoolExecutor(4) as ex: res=dict(ex.map(one,L))
    json.dump(res,open(W+'residuals.json','w'),indent=1)
    for k,v in res.items(): print(k,v)
