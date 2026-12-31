# SPDX-License-Identifier: GPL-3.0-or-later
"""List control residuals with a local correction from three *other* marks, in original pixels."""
import csv,json,math,itertools
from pathlib import Path
D=Path('parts/ddeck/cameras')
P=json.load(open(D/'fits.json'));cams=json.load(open(D.parent/'cameras.json'))
ctrl=list(csv.DictReader(open(D/'controls.csv')))
with open(D/'cells.csv','w') as f,open(D/'controls.md','w') as md:
 w=csv.writer(f);w.writerow('photo,cell_100px,point,photo_u,photo_v,dx_px,dy_px,local_dx,local_dy,net_px_x,net_px_y,ft_across,ft_down,px_per_ft,net_limit_ft,flag'.split(','))
 print('Camera checks in original pixels. Each pair of signed offsets gives right and down. The peak is the largest residual on either axis. These marks helped fit the cameras. The table uses the three marks that span the largest triangle in each image.\n',file=md)
 print('| Camera | RMS | Peak | Mark one | Mark two | Mark three |\n|---|---:|---:|---|---|---|',file=md)
 for n,p in P.items():
  pts=[(float(t['u']),float(t['v']),float(t['dx_px']),float(t['dy_px']),t) for t in ctrl if t['photo']==n and t['u'] and t['v']]
  a,b,c=max(itertools.combinations(pts,3),key=lambda l:abs((l[0][0]-l[1][0])*(l[0][1]-l[2][1])-(l[0][1]-l[1][1])*(l[0][0]-l[2][0])))
  tags=[f"{t['point']} {dx:+.1f}, {dy:+.1f}"for _,_,dx,dy,t in [a,b,c]]
  print(f"| {n} | {cams[n]['rms_px']:.2f} | {cams[n]['peak_px']:.2f} | "+' | '.join(tags)+' |',file=md)
  for u,v,dx,dy,t in pts:
   near=sorted((math.hypot(u-x,v-y),a,b)for x,y,a,b,r in pts if r is not t)[:3]
   shift=lambda i:sum(q[i]/q[0]for q in near)/sum(1/q[0]for q in near)
   du,dv=shift(1),shift(2)
   x,y,z=[float(t[k+'_ft'])-p['c.'+k.lower()]for k in 'XYZ']
   h,a=map(math.radians,[p['c.h'],p['c.pitch']])
   scale=p['c.f']/(-math.cos(a)*(x*math.cos(h)+y*math.sin(h))+z*math.sin(a))
   tol=(cams[n]['peak_px']+float(t['picking_error_px']))/scale
   w.writerow([n,str(int(u//100))+' '+str(int(v//100)),t['point'],*[round(q,4)for q in (u,v,dx,dy,du,dv,dx-du,dy-dv,(dx-du)/scale,(dy-dv)/scale,scale,tol)],'review' if max(abs(dx-du),abs(dy-dv))>scale*tol else 'inside'])
