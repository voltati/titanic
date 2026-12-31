# SPDX-License-Identifier: GPL-3.0-or-later
import sys
from PIL import Image
im=Image.open('refs/exterior/halpern-body-plan.jpg').convert('L'); im=im.resize((im.size[0]*3,im.size[1]*3),Image.LANCZOS); px=im.load()
k=13.2
for z in (1,2.2,3.7,5.2,7.5,10.4,13.5,16.5,19.6,22.6,25.6,28.6,31,33.8,38,41,45,50,54,58,62,66,70,74):
    y=1303-k*z; row=[]
    for x in range(140,1385):
        v=min(sum(px[x+int(round(s*0)),int(y)+d] for d in(-1,0,1))/3 for s in(0,)); row.append(v)
    L=[];i=0
    hits=[]
    for i in range(2,len(row)-2):
        if row[i]<150 and row[i]==min(row[i-4 if i>=4 else 0:i+5]): 
            if not hits or i-hits[-1]>3: hits.append(i)
    def lab(X):
        Y=(X-765)/k; g=min((0,3,6,12,18,24,30,36,46),key=lambda a:abs(abs(Y)-a)); return f'{Y:.1f}'+('g' if abs(abs(Y)-g)<.35 else '')
    print(z,'| aft',' '.join(lab(140+h) for h in hits if 140+h<762),'| fwd',' '.join(lab(140+h) for h in hits if 140+h>768))
