# SPDX-License-Identifier: GPL-3.0-or-later
from pathlib import Path
import json,sys
sys.path.insert(0,'tools')
from roomcam import proj,lm
p=json.load(open('parts/ddeck/second/solution.json'));d=json.load(open('records/datum.json'));a=d['decks_amidships']['D'];k=d['sheer']['k']['DEFG']['aft']
def floor(x,y):return a['z_side_ft']+k*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
def cast(x,y,h):return [n/1.8 for n in proj(p,(x,y,floor(x,y)+h),(1127,757))]
def unproject(u,v,z):
 def residual(q):
  x,y=cast(*q,z);return [u-x,v-y]
 q,e=lm(residual,[670,25])
 return [round(t,1) for t in q]
if __name__=='__main__':
 for l,pts in [('fore',[(528,690),(790,623),(1050,572),(1174,553)]),('mid',[(410,568),(774,538),(585,543),(412,600)]),('out',[(85,606),(279,570),(310,539),(335,520)]),('port',[(880,529),(1098,546),(1169,529)])]:print(l,[unproject(*q,2.52) for q in pts])
 for z in [2.4,2.7,3.0]:print('base',z,unproject(765,540,z),unproject(604,505,z))
 for q in [(694.72,25.39,9.4),(694.72,31.98,9.4),(703.67,31.98,9.4),(668,10.77,9.4),(710,0,4.5)]:print(q,[round(v,1)for v in cast(*q)])
