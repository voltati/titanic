# SPDX-License-Identifier: GPL-3.0-or-later
"""floor plane rectifier: photo -> top view. rect(img,cam,key,x0,x1,y0,y1,z,ppf)"""
import sys;sys.path.insert(0,'src/ddeck')
from unp import *
from PIL import Image,ImageOps
def rect(im,p,c,x0,x1,y0,y1,z,ppf,ax=None):
    # homography through four corners, columns X, rows Y
    W,H=int((x1-x0)*ppf),int((y1-y0)*ppf);src=[project(p,c,(x,y,z)) for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))];dst=[(0,0),(W,0),(W,H),(0,H)]
    A=[];b=[]
    for (u,v),(X,Y) in zip(src,dst):A.append([X,Y,1,0,0,0,-u*X,-u*Y]);b.append(u);A.append([0,0,0,X,Y,1,-v*X,-v*Y]);b.append(v)
    return im.transform((W,H),Image.PERSPECTIVE,lin(A,b),Image.BICUBIC)
if __name__=='__main__':
    S=sys.argv[1]
    w=Image.open('refs/rooms/ddeck/walker-saloon.jpg').convert('L');r=Image.open('refs/rooms/ddeck/rau-reception.jpg').convert('L')
    ImageOps.autocontrast(rect(w,W,'w',431,441,-3.5,4.5,0,90),cutoff=2).save(S+'/z/lino.png')
    ImageOps.autocontrast(rect(r,R,'r',322,332,20,30,0,80),cutoff=2).save(S+'/z/carpet.png')
