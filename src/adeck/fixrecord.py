#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""fixrecord.py  adds corrected fore and aft places to records/rooms-lounge.json. The captain asked for it. Old values stay as they were."""
import json,os
f='records/rooms-lounge.json';d=json.load(open(f));F=.3048
X=lambda px:round(441.1-(px-555)*20.4/198,1)
d['x_correction']={'by':'A deck rooms thread','date':'2026-12-30','fields':'x_ft_corrected and x_m_corrected stand beside the old x_ft and x_m. Y values are unchanged.',
 'rule':'x_ft_corrected = 441.1 - (px - 555) * 0.10303, with px[0] of each piece',
 'reason':'The old values lie 1.9 to 3.1 ft too far aft. Their plan calibration had errors up to 1.49 ft in its own check points. The new scale rests on the four columns of figure 80 at X 420.7 and 441.1, taken from photograph H1546 with a solved camera and from the general arrangement plan. With it the settees stand against the walls at X 412.6 and 471.6, and the room is 59 ft long as The Shipbuilder states.','conf':'B'}
L=d['location'];L['x_ft_corrected']=[412.6,471.6];L['x_m_corrected']=[round(v*F,2) for v in(412.6,471.6)]
for g in d['geometry']:
    if g['id']=='outline':
        P=[471.6,460.8,457.8,446.8,444.0,440.1,437.1,426.1,423.4,412.6];Y=[28.1,28.1,31.65,31.65,28.1,28.1,31.65,31.65,28.1,28.1]
        g['port_side_corrected']=[[x,-y] for x,y in zip(P,Y)];g['starboard_side_corrected']=[[x,y] for x,y in zip(P,Y)]
    if g['id']=='partitions':g['x_ft_corrected']=[462.4,442.0,420.9,462.4,442.0,420.9]
    if g['id']=='columns':g['positions_corrected']=[[441.1,-9.8],[420.7,-9.8],[441.1,9.8],[420.7,9.8]]
D=[]
for q in d['furniture']:
    q['x_ft_corrected']=X(q['px'][0]);q['x_m_corrected']=round(q['x_ft_corrected']*F,2);D.append(q['x_ft']-q['x_ft_corrected'])
print('shift',round(min(D),2),round(max(D),2),len(D))
t=json.dumps(d,indent=1,ensure_ascii=False)+'\n';open(f+'.tmp','w').write(t);os.replace(f+'.tmp',f)
