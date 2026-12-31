# SPDX-License-Identifier: GPL-3.0-or-later
"""Writes homography calibrations of photographs against the ship's centre plane (Y=0)."""
import json,subprocess
C='refs/exterior/cal/'
sh=lambda x:(11.5 if x<426 else 4)*((x-426)/425)**2
def rim(x): z0=92.5+sh(x); return [round(x+(165-z0)/6,1),165]
F=[rim(x) for x in(245.6,363,481.4,597.9)]
MT=239.5
def w(name,img,m,pts,ext,note):
    json.dump({'image':'../photos/'+img,'view':'PROFILE','model':'homography','plane':'Y=0, the centre plane of the ship. Things on the hull side or the boat deck edge read offset by parallax.','extent':ext,'note':note,
      'points':[{'name':n,'px':list(m(*p)),'ship':list(s),**({'check':True} if c else {})} for n,p,s,c in pts]},open(C+name+'.json','w'),indent=1)
    print(name,subprocess.run(['python3','tools/grid.py','fit',C+name+'.json'],capture_output=True,text=True).stdout)
A=lambda L,chk=():[(n,p,s,n in chk) for n,p,s in L]
def base(ft,mt,f,extra): return [('fore truck',ft,(142,239.5)),('main truck',mt,(740.5,MT))]+[(f'funnel {i+1} rim',f[i],F[i]) for i in range(4)]+extra
w('photo-cobh','titanic-at-cobh.jpg',lambda x,y:(x*2,y*2+150),A(base((1629,117),(378,44),[(1424,262),(1200,253),(956,244),(697,239)],[('stem head',(1875,427),(0,86)),('stem at water',(1870,533),(1.5,33.5)),('stern end, poop deck',(8,436),(882.75,78.5))]),('funnel 2 rim','funnel 3 rim','stern end, poop deck')),[-5,20,890,245],'Starboard side, Queenstown, 11 April 1912. Horizon view, close to a side elevation.')
w('photo-port-bow','rms-titanic-4.jpg',lambda x,y:(x*2,y*2),A(base((684,62),(1414,575),[(907,545),(1083,613),(1218,674),(1317,724)],[('stem head',(152,784),(0,86)),('stem at water',(149,1168),(1.5,33.7))]),('funnel 2 rim','funnel 3 rim')),[-5,20,890,245],'Port bow, April 1912.')
w('photo-stern','rms-titanic-2.jpg',lambda x,y:(x*2+500,y*2+200),A(base((1555,810),(941,160),[(1492,995),(1410,938),(1303,868),(1166,781)],[('ensign staff foot',(520,1072),(880,79))]),('funnel 2 rim','funnel 3 rim')),[90,30,890,245],'Stern from the starboard quarter, leaving Belfast, 2 April 1912, Welch H1721.')
w('photo-starboard-bow','rms-titanic-3.jpg',lambda x,y:(round(x/.38,1),round(y/.38,1)),A(base((1310,15),(262,358),[(1003,433),(763,476),(566,516),(403,552)],[('stem head',(1773,740),(0,86)),('stem at water',(1753,1022),(1.5,33.7)),('foremast at forecastle deck',(1356,762),(116.5,81.7))]),('funnel 2 rim','funnel 3 rim','foremast at forecastle deck')),[-5,20,890,245],'Starboard bow leaving Southampton, 10 April 1912, F G O Stuart.')
a=lambda x,y:(round(250+x/1.5,1),round(1850+y/1.5,1)); b=lambda x,y:(round(1450+x/1.3,1),round(1700+y/1.3,1))
L=[('C port 187.5',b(1447,580),(187.5,70.1+sh(187.5))),('C window 655.7',a(365,590),(655.7,70.1+sh(655.7))),('C window 717.9',a(120,592),(717.9,70.1+sh(717.9))),
 ('underside of A overhang at 281',b(703,462),(281.3,82.4+sh(281.3))),('underside of A overhang at 515',a(1052,408),(515.5,82.4+sh(515.5))),('underside of A overhang at 644',a(417,446),(644.4,82.4+sh(644.4))),
 ('B window 221.5',b(1165,456),(221.5,79.2+sh(221.5))),('B window 242.4',b(998,475),(242.4,79.2+sh(242.4))),('B window 263.5',b(836,489),(263.5,79.2+sh(263.5))),('B window 506.0',a(1103,456),(506,79.2+sh(506))),('B window 572.7',a(750,470),(572.7,79.2+sh(572.7))),('B window 560.3',a(817,468),(560.3,79.2+sh(560.3)))]
chk={'B window 242.4','B window 263.5','B window 506.0','B window 560.3','B window 572.7'}
w('photo-superstructure','rms-titanic-3.jpg',lambda x,y:(x,y),[(n,p,(s[0],round(s[1],2)),n in chk) for n,p,s in L],[177,30,730,110],'Starboard side plane, Y about +46 ft, not the centre plane. Good for x 185 to 720 only, where the side is nearly flat. B window heights are assumed 5.45 ft over the deck.')

def wp(name,img,view,pts,ext,note):
    json.dump({'image':'../photos/'+img,'view':view,'model':'homography','extent':ext,'note':note,'points':[{'name':n,'px':list(p),'ship':list(q),**({'check':True} if c else {})} for n,p,q,c in pts]},open(C+name+'.json','w'),indent=1)
    print(name,subprocess.run(['python3','tools/grid.py','fit',C+name+'.json'],capture_output=True,text=True).stdout)
wp('photo-poop-deck','poop-deck-from-boat-deck.jpg','PLAN-poop',[('starboard crane drum, outer side at deck',(350,520),(787.3,30.7),False),('starboard crane drum, inner side at deck',(597,521),(787.3,18.3),False),('port crane drum, inner side at deck',(1308,497),(788,-18.2),False),('port crane drum, outer side at deck',(1536,500),(788,-30.6),False),
 ('poop front, starboard corner',(62,596),(775,41.4),False),('poop front at starboard ladder',(512,576),(775.4,22.6),False),('starboard crane drum, front at deck',(470,556),(781.1,24.5),True),('port crane drum, front at deck',(1420,522),(781.8,-24.4),True)],[772,-44,882,44],'Poop deck plane, looking aft, so starboard is on the left. Queenstown, 11 April 1912, Cork Examiner. Weak aft of x 800, where nothing pins it.')
