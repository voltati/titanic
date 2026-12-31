# SPDX-License-Identifier: GPL-3.0-or-later
"""photo H1546 pixels (1500 px wide copy) back to a plane at height h or a wall y. feet"""
import json,math,sys
p=json.load(open('parts/adeck/lounge-cam.json'))
def ray(u,v):
    s=4903/1500;h=math.radians(p['r.h']);pi=math.radians(p['r.pitch']);ro=math.radians(p['r.roll'])
    F0=(-math.cos(h),-math.sin(h));R=(-math.sin(h),math.cos(h),0);F=(F0[0]*math.cos(pi),F0[1]*math.cos(pi),math.sin(pi));U=(-F0[0]*math.sin(pi),-F0[1]*math.sin(pi),math.cos(pi))
    a=(u*s-p['r.cx'])/p['r.f'];b=-(v*s-p['r.cy'])/p['r.f'];r=a*math.cos(ro)-b*math.sin(ro);q=a*math.sin(ro)+b*math.cos(ro)
    return [F[i]+r*R[i]+q*U[i] for i in range(3)]
def plane(u,v,h):
    d=ray(u,v);t=(h-p['r.z'])/d[2];return round(p['r.x']+t*d[0],2),round(p['r.y']+t*d[1],2)
if __name__=='__main__':
    k=.8
    S={'opening rim near':[(0,215),(150,235),(300,268),(450,325)],'opening right end':[(700,405),(740,425),(690,450)],'opening far':[(500,452),(250,415),(60,365)],
     'outer mould outer edge near':[(0,165),(200,205),(400,265),(550,325)],'outer right':[(790,400),(830,440),(800,465)],'curved leaf border':[(0,145),(200,180),(400,235),(600,290),(800,375),(840,420)],
     'straight leaf border':[(130,30),(300,115),(500,215),(650,290)],'beam near edge white':[(200,0),(500,150),(800,300)],'medallion':[(650,488),(790,488),(720,478),(720,500)],'cartouche':[(585,325),(805,375),(690,320),(690,385)],'crown':[(320,290),(475,320),(398,282),(398,330)],'far cartouche':[(45,405),(200,435)]}
    for n,L in S.items():print(n,*[plane(a*k,b*k,12.25) for a,b in L])
