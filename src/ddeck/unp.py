# SPDX-License-Identifier: GPL-3.0-or-later
import sys,json,math;sys.path.insert(0,'src/ddeck');from cam import *
R=json.load(open('parts/ddeck/rau-cam.json'));W=json.load(open('parts/ddeck/walker-cam.json'))
def ray(p,c,px,py):
    h=math.radians(p[c+'.h']);pi=math.radians(p[c+'.pitch']);ro=math.radians(p[c+'.roll'])
    r,u=(px-p[c+'.cx'])/p[c+'.f'],-(py-p[c+'.cy'])/p[c+'.f'];r,u=r*math.cos(ro)-u*math.sin(ro),r*math.sin(ro)+u*math.cos(ro)
    F0=(-math.cos(h),-math.sin(h));Rr=(-math.sin(h),math.cos(h),0);F=(F0[0]*math.cos(pi),F0[1]*math.cos(pi),math.sin(pi));U=(-F0[0]*math.sin(pi),-F0[1]*math.sin(pi),math.cos(pi))
    return [F[i]+r*Rr[i]+u*U[i] for i in range(3)]
def on(p,c,px,py,ax,v):
    d=ray(p,c,px,py);o=[p[c+'.'+k] for k in'xyz'];t=(v-o[ax])/d[ax];return [round(o[i]+t*d[i],2) for i in range(3)]
