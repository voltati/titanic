# SPDX-License-Identifier: GPL-3.0-or-later
import json,sys
from PIL import Image,ImageDraw
D=sys.argv[1];L=json.load(open(f'parts/plain/suspect-{D}.json'));a=int(sys.argv[2]) if len(sys.argv)>2 else 0;L=L[a:a+40]
raw=Image.frombytes('L',(8930,1040),open(f'parts/plain/raw/{D}.gray','rb').read());o=Image.new('RGB',(8*190,5*190),'white')
for i,s in enumerate(L):
    p=lambda q:((888-q[0])*10,(q[1]+52)*10);A,B=p(s['a']),p(s['b']);cx,cy=(A[0]+B[0])/2,(A[1]+B[1])/2;h=max(60,abs(A[0]-B[0])*.6,abs(A[1]-B[1])*.6)
    c=raw.crop((int(cx-h),int(cy-h),int(cx+h),int(cy+h))).resize((186,186)).convert('RGB');g=ImageDraw.Draw(c);f=lambda q:((q[0]-cx+h)*93/h,(q[1]-cy+h)*93/h);g.line((f(A),f(B)),fill=(255,0,0),width=2);g.text((3,2),str(i+a),fill='blue');o.paste(c,((i%8)*190,(i//8)*190))
o.save(f'parts/plain/shots/suspect-{D}.png')
