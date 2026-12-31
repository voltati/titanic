#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""inventory.py ROOM   puts the table of single pieces under the hand written part of parts/adeck/inventory-ROOM.md. Reads the build report.
Cells: 5 ft squares, letters fore to aft from X0, numbers port to starboard from Y -32.5, as in records/rooms-spec.md."""
import json,os,sys
r=sys.argv[1];R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));os.chdir(R)
X0={'lounge':412.6,'corridor':339,'reading':371.8,'smoking':572,'verandah':637,'aft':472}[r]
f=f'parts/adeck/inventory-{r}.md';s=open(f).read();m='<!-- pieces -->';s=s[:s.index(m)] if m in s else s+'\n'
P=json.load(open(f'parts/adeck/{r}-build.json'))['places'];P.sort(key=lambda p:(int((p[1]-X0)//5),int((p[2]+32.5)//5)))
out=[m,'## Single pieces by cell','',f'{len(P)} pieces. X and Y in ship feet, h above the floor, turn in degrees from aft towards starboard.','','| Cell | Piece | X | Y | h | Turn | Conf |','|---|---|---|---|---|---|---|']
for k,x,y,h,a,c,_ in P:out.append(f"| {chr(65+max(0,int((x-X0)//5)))}{int((y+32.5)//5)+1} | {k} | {x} | {y} | {h} | {a} | {c} |")
open(f,'w').write(s+'\n'.join(out)+'\n');print(f,len(P))
