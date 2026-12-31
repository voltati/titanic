# SPDX-License-Identifier: GPL-3.0-or-later
"""Half-breadth offsets of the hull, read by hand from the crossings bp.py lists on Halpern's copy of the H&W body plan. Writes records/exterior-hull-offsets.json and prints checks."""
import json
Z=[0,1,2.2,3.7,5.2,7.5,10.4,13.5,16.5,19.6,22.6,25.6,28.6,31,33.8,38,41,45,50,54,58,62,66,70,74]
N=None
T={
24.5:[0,0,0,0,0,.2,.5,.9,1.4,2.1,2.4,2.8,2.9,3.0,3.3,3.5,3.7,3.9,4.2,4.4,4.8,5.5,6.1,6.7,7.7],
24:[0,0,0,.6,1.4,2.2,3.3,4.2,5.1,5.8,6.1,6.3,6.7,6.8,7.1,7.6,7.8,8.3,8.9,9.5,10.2,11.0,12.1,13.3,14.7],
23.5:[0,0,.6,1.6,2.8,4.4,6.3,7.7,8.6,9.2,9.8,10.1,10.5,10.8,11.1,11.7,12.0,12.6,13.5,14.4,15.3,16.4,17.8,19.3,21.2],
23:[0,.4,1.7,3.9,5.8,7.9,9.8,11.2,12.0,12.8,13.4,13.8,14.3,14.6,15.1,15.7,16.2,16.9,18.0,19.0,20.1,21.4,23.0,24.8,26.8],
22:[0,5.0,8.2,10.8,12.7,14.8,16.8,18.3,19.4,20.2,20.8,21.4,22.0,22.6,23.0,24.0,24.6,25.5,26.9,28.0,29.2,30.5,31.9,33.5,35.3],
21:[0,9.7,14.0,16.9,19.4,21.7,23.9,25.4,26.4,27.6,28.3,28.9,29.6,30.1,30.8,31.7,32.3,33.3,34.4,35.3,36.3,37.3,38.5,39.5,40.8],
20:[0,15.2,20.3,23.3,26.1,28.5,30.7,32.3,33.5,34.4,35.3,36.0,36.7,37.1,37.6,38.5,38.9,39.6,40.5,41.0,41.7,42.1,42.6,43.0,43.5],
19:[0,21.1,26.3,29.8,32.3,34.8,36.9,38.5,39.6,40.3,41.0,41.7,42.1,42.3,42.8,43.3,43.5,43.7,44.2,44.4,44.4,44.6,44.6,44.8,44.8],
18:[0,26.4,31.7,35.2,37.6,39.8,41.7,42.9,43.7,44.2,44.5,44.8,45.1,45.3,45.3,45.5,45.5,45.6,45.6,45.6,45.5,45.5,45.5,45.6,45.6],
17:[0,31.2,36.0,39.2,41.1,42.8,44.5,45.0,45.4,45.7,45.9,46,46,46,46,46,46,46,46,46,46,46,46,45.8,45.7],
16:[0,34.9,38.8,41.8,43.3,44.7,45.6,45.9]+[46]*13+[46,46,45.8,45.7],
'mid':[0,37.7,42.3,44.3,45.3,45.9]+[46]*17+[45.8,45.7],
9:[0,30.6,34.4,37.4,39.6,41.7,43.5,44.7,45.5,45.9]+[46]*13+[45.8,45.6],
8:[0,25.1,29.8,33.6,36.1,38.8,41.1,42.9,43.9,44.7,45.4,45.8]+[46]*11+[45.8,45.6],
7:[0,20.1,24.7,28.2,31.4,34.5,37.3,39.5,41.1,42.3,43.3,44.0,44.6,44.9,45.3,45.6,45.7,45.8,45.8,45.9,45.9,45.8,45.7,45.6,45.4],
6:[0,14.2,18.8,23.0,26.2,29.5,32.7,35.1,36.8,38.6,39.9,40.8,41.7,42.3,42.9,43.6,44.0,44.5,44.7,44.9,44.9,44.9,44.9,44.9,44.8],
5:[0,8.8,13.0,17.0,20.0,23.3,26.6,29.2,31.0,32.9,34.2,35.6,36.8,37.9,38.8,39.9,40.8,41.7,42.7,43.3,43.6,43.8,44.0,44.0,44.0],
4:[0,5.0,8.5,11.0,13.5,16.3,19.1,21.5,23.4,25.0,26.5,28.0,29.5,30.6,31.9,33.6,34.9,36.7,38.7,40.2,41.2,42.0,42.4,42.7,42.9],
3:[0,2.3,4.2,6.1,7.8,9.5,11.4,13.0,14.5,15.8,17.0,18.0,19.4,20.4,21.5,23.2,25.2,27.5,30.8,33.6,36.3,38.8,39.9,40.4,40.6],
2.5:[0,1.4,2.8,4.2,5.2,6.6,8.0,9.0,9.9,11.1,12.0,13.0,14.0,14.7,15.8,17.4,19.0,21.4,25.2,28.6,32.5,36.1,38.3,39.0,39.2],
2:[0,.6,1.3,2.2,2.9,3.8,4.4,5.2,5.8,6.4,7.1,7.8,8.5,9.0,9.8,11.1,12.3,14.2,17.7,21.7,27.0,32.5,35.5,37.0,37.4],
1.5:[0,0,.2,.4,.5,.7,.9,1.2,1.5,1.9,2.4,3.1,3.8,4.2,4.7,5.4,5.9,6.7,8.6,11.7,18.2,27.3,33.0,34.5,35.2],
1:[0]*20+[0,15.2,26.9,30.3,31.5]}
X=lambda s:1+(25-s)*35.4167
S={s:T[s] for s in T if s!='mid'}
for s in range(10,16): S[s]=T['mid']
S[25]=[0]*len(Z)
for s in S: assert len(S[s])==len(Z),s
def at(s,z):
    for i in range(len(Z)-1):
        if z<=Z[i+1]: return S[s][i]+(S[s][i+1]-S[s][i])*(z-Z[i])/(Z[i+1]-Z[i])
def area(s,t,n=400): return 2*sum(at(s,(i+.5)*t/n) for i in range(n))*t/n
o=sorted(S)
def integ(f):
    q=[(X(s),f(s)) for s in o]; return sum(abs(a[0]-b[0])*(a[1]+b[1])/2 for a,b in zip(q,q[1:]))
chk={'waterplane_area_at_32.25_sqft':[round(integ(lambda s:2*at(s,32.25))),59889],'midship_coefficient_at_34.58':[round(area(13,34.583)/(92*34.583),3),.970],
 'volume_at_34.58_cuft':[round(integ(lambda s:area(s,34.583))),52310*35],'block_coefficient':[round(integ(lambda s:area(s,34.583))/(850*92*34.583),3),.684]}
for k,(a,b) in chk.items(): print(k,a,'published',b,'%.1f%%'%(100*(a/b-1)))
if __name__=='__main__':
    json.dump({'title':'Titanic hull half-breadths, moulded, in feet','conf':'B, read from a small copy of a builder plan','src':'Harland & Wolff body plan as reproduced by S. Halpern, Stability and Trim (refs/exterior/halpern-body-plan.jpg)',
     'reading_error_ft':0.2,'method':'Line crossings found per row at 4.4 px per ft (tools/exterior/bp.py) and assigned to stations by hand. A crossing that sat on a grid line was filled by eye from its neighbours.',
     'station_x_rule':'x_ft = 1 + (25 - station) * 35.4167. Station 25 is the fore perpendicular, 1 the aft perpendicular. Stations 10 to 16 are parallel body; 10 to 15 use one shape.',
     'limits':['EA-337. At station 1.5, X833.292 Z58, use 18.2 ft with a local reading error of 0.6 ft. The old table gave 20.0 ft at u167. The inclined stroke crosses the grid near u174.6 to 174.9 at v179.13. See parts/exterior-shell/station.log and parts/exterior-ends/shell/sections.md.','Forward and aft of the perpendiculars the lines are not on this plan. Take the stem, counter and stern outline from the profile.','Below z 20 at stations 1.5 to 3 the shell wraps the wing shaft bossings. These numbers are the bare hull.','Rows below z 1 are not resolved. Use the midship section there.'],
     'checks':{k:{'from_offsets':a,'published':b} for k,(a,b) in chk.items()},'z_ft':Z,'half_breadth_ft':{str(s):S[s] for s in o},'station_x_ft':{str(s):round(X(s),2) for s in o}},open('records/exterior-hull-offsets.json','w'),indent=1)
