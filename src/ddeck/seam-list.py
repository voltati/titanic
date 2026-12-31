# SPDX-License-Identifier: GPL-3.0-or-later
import csv,json,sys,collections
from pathlib import Path
D=Path('parts/ddeck');F=D/'join/check'
for stamp in sys.argv[1:]:
 s=json.loads((F/(stamp+'.json')).read_text())
 rays=list(csv.reader(open(F/(stamp+'.json.rays'))))
 print(stamp,len(s),len(rays))
 for room in ['entrance','reception','saloon']:
  for k in ['C-deck','D-deck','shell']:
   rows=[[float(z)/.3048 for z in r[3:]]for r in rays if r[1]=='ddeck-'+room and k in r[2]]
   if rows:print(room,k,len(rows),collections.Counter(round(row[1],1) for row in rows).most_common(4),'inside',sum(1 for row in rows if abs(row[1])<45.2))
def owner(r):
 name=r['other']
 if r['kind']=='STEP':
  if 'hull' in name:return 'plain/hull' if 'plain' in name else 'ddeck/hull'
  return 'plain/stair' if 'plain' in name and 'stair' in name else 'plain/ddeck' if 'plain' in name else 'stair/ddeck'
 if r['source']=='hull':
  if ('S3-D-deck' in name and r['lo'][0]<100 and abs(r['lo'][1])<4) or '-E-' in name or '-F-' in name:return 'stair/hull'
  return 'ddeck'
 if name=='nothing':return 'ddeck/plain'
 return r['source']
with (D/'seam-list.csv').open('w') as f:
 w=csv.writer(f)
 w.writerow('scan,zone,owner,kind,part,x0_ft,y0_ft,z0_ft,x1_ft,y1_ft,z1_ft,size_mm,rays'.split(','))
 for label,path in [('before',F),('after',D/'next/parts/ddeck/join/check')]:
  if not (path/(label+'.json')).exists():continue
  for r in json.loads((path/(label+'.json')).read_text()):
   w.writerow([label,r['zone'],owner(r),r['kind'],r['other'],*[round(t/.3048,3)for t in r['lo']+r['hi']],round(1000*r['size'],1),r['rays']])
