# SPDX-License-Identifier: GPL-3.0-or-later
"""rau-reception.jpg 3874x2831. Camera near the starboard shell, looking to port. Heights in feet over the floor."""
import sys,json;sys.path.insert(0,'src/ddeck');from cam import *
p={'r.x':332,'r.y':43,'r.z':5,'r.h':90,'r.pitch':-3,'r.roll':0,'r.f':3200,'r.cx':1937,'r.cy':1415,'yn':30,'y2':10.6,'x1':336,'x2':327,'x3':334,'sof':8.3,'led':2.6,'xp':323.3,'xn':325}
ob=[]
def A(n,fn,x,y,s):ob.append(('r',n,fn,x,y,s))
A('P1 sof',lambda p:(p['x1'],p['yn'],p['sof']),780,462,8);A('P1 led',lambda p:(p['x1'],p['yn'],p['led']),765,2025,10)
A('P2 sof',lambda p:(p['x2'],p['yn'],p['sof']),3070,432,8);A('P2 led',lambda p:(p['x2'],p['yn'],p['led']),3062,2050,10)
A('P3 sof',lambda p:(p['x3'],p['y2'],p['sof']),1578,1080,5);A('P3 led',lambda p:(p['x3'],p['y2'],p['led']),1570,1666,5)
A('P4 sof',lambda p:(p['x3'],-p['y2'],p['sof']),1770,1225,5);A('P4 led',lambda p:(p['x3'],-p['y2'],p['led']),1767,1578,5);A('P4 floor',lambda p:(p['x3'],-p['y2'],0),None,1740,5)
A('stair post S',lambda p:(p['xp'],10.05,p['sof']),2368,None,8);A('stair post P',lambda p:(p['xp'],-10.05,p['sof']),2260,None,8)
A('newel',lambda p:(p['xn'],0,3.3),2121,None,10)
A('casing port corner',lambda p:(340.92,-10.58,4),1275,None,6)
A('fwd post',lambda p:(314.6,10.05,5),3307,None,15)
A('white post 18',lambda p:(314.05,18,5),3750,None,40)
pr=[('r.roll',0,1),('r.cx',1937,150),('r.cy',1415,250),('xp',323.3,.7),('xn',325,.7),('y2',10.6,.4)]
fr=[k for k in p]
p,c,sd=solve(p,fr,ob,pr)
if __name__=='__main__':
    print(round(c,1),{k:(round(v,2),round(sd[k],2)) for k,v in p.items()})
    for c_,n,fn,a,b,s in ob:
        u=project(p,'r',fn(p));print(n,[round(u[0]-(a or u[0]),1),round(u[1]-(b or u[1]),1)],end='; ')
    json.dump(p,open('parts/ddeck/rau-cam.json','w'),indent=1)
    from PIL import Image,ImageDraw
    im=Image.open('refs/rooms/ddeck/rau-reception.jpg').convert('RGB').resize((1937,1415));d=ImageDraw.Draw(im)
    def L(a,b,c):
        u,v=project(p,'r',a),project(p,'r',b);d.line([u[0]/2,u[1]/2,v[0]/2,v[1]/2],fill=c,width=2)
    for Y,c in((p['yn'],'red'),(10.6,'yellow'),(-10.6,'cyan'),(-p['yn'],'orange'),(-46,'lime')):
        for z in(0,p['sof']):L((300,Y,z),(368,Y,z),c)
        for X in(316,325,334,343,352,361):
            L((X,Y,0),(X,Y,p['sof']),c);u=project(p,'r',(X,Y,p['sof']));d.text((u[0]/2,u[1]/2),str(X),fill=c)
    for z in(0,3,p['sof']):L((340.92,10.4,z),(340.92,-10.6,z),'magenta');L((340.92,10.4,z),(368,10.4,z),'magenta')
    if len(sys.argv)>1:im.save(sys.argv[1])
