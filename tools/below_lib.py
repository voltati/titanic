# SPDX-License-Identifier: GPL-3.0-or-later
"""below_lib.py: helpers for tools/below_records.py. Boxes come from records/partitions.json, heights from records/datum.json."""
import json,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PT=json.load(open(R+'/records/partitions.json'))['decks']; DT=json.load(open(R+'/records/datum.json')); MC=json.load(open(R+'/refs/below/grid/machinery.json'))
SRC={
'GA':'The Shipbuilder June 1911, Plates III to V, one general arrangement for both ships, read through refs/below/plans/PLAN-<deck>.png. X error 0.8 ft on T, O, G, F, E and 1.5 ft above, Y 0.5 ft',
'P6':'The Shipbuilder June 1911, Plate VI, boiler rooms 1 and 2, refs/below/sections/plate6-boiler-rooms-1-2.json, fit 0.4 ft',
'P7':'The Shipbuilder June 1911, Plate VII, elevation of engine rooms, refs/below/sections/plate7-engine-elevation.json, fit 0.7 ft',
'P8':'The Shipbuilder June 1911, Plate VIII, plan of engine rooms, refs/below/sections/plate8-engine-plan.json, fit 0.4 ft',
'F44':'The Shipbuilder June 1911, Fig 44, section through boiler rooms 1 and 2, refs/below/sections/fig44-boiler-rooms-1-2.json, fit 0.5 ft',
'F51':'The Shipbuilder June 1911, Fig 51, section through turbine room, refs/below/sections/fig51-turbine-room.json, fit 0.6 ft',
'F53':'The Shipbuilder June 1911, Fig 53, section through reciprocating engine room, refs/below/sections/fig53-reciprocating-engine-room.json, fit 0.4 ft',
'SB':'The Shipbuilder, special number, June 1911, text on Olympic and Titanic, refs/below/shipbuilder/',
'BOT':'British Wreck Commissioner report 1912, description of the ship (Titanic), refs/exterior/text/accomo.txt and refs/below/inquiry/',
'BOTQ':'British Wreck Commissioner inquiry 1912, evidence, refs/below/inquiry/BritishInquiry.txt',
'DT':'records/datum.json',
'WPW':'Wikipedia, Wreck of the Titanic, read 2026-12-30, refs/below/web/wreck.txt (secondary, cites Ballard, Lynch and others)',
'WP2':'Wikipedia, Second- and third-class facilities on the Titanic, read 2026-12-30, refs/below/web/wiki23.txt (secondary, cites Beveridge 2008 and 2009)',
'INF':'Inference by the below worker'}
def m(v): return [round(a*.3048,2) for a in v]
def floor(deck,x):
    d=(x-426)/425;up=deck in('BOAT','A','B','C');k=((11.5,4),(13,5))[not up][d>=0];s=k*d*d
    if deck=='T': return DT['tank_top']['z_centre_ft']+(1.25 if 516<x<585 else 0)
    n={'BOAT':'boat','O':'orlop'}.get(deck,deck); return DT['decks_amidships'][n]['z_centre_ft']+s
def rect(deck,x0,x1,y0,y1,z=None):
    b=dict(deck=deck,x_ft=[round(x0,1),round(x1,1)],y_ft=[round(y0,1),round(y1,1)],x_m=m([x0,x1]),y_m=m([y0,y1]),length_ft=round(x1-x0,1),breadth_ft=round(y1-y0,1))
    if z: b.update(z_ft=[round(q,1) for q in z],z_m=m(z))
    else: f=floor(deck,(x0+x1)/2); b.update(floor_z_ft_at_centre_line=round(f,2),floor_z_m=round(f*.3048,2))
    return b
def P(deck,*names,within=None):
    """union box of traced regions whose name contains one of names"""
    rs=[r for r in PT[deck]['rooms'] if r.get('name') and any(n==r['name'] or (n.endswith('*') and r['name'].startswith(n[:-1])) for n in names)]
    if within: rs=[r for r in rs if r['x0']>=within[0]-1 and r['x1']<=within[1]+1]
    if not rs: raise SystemExit(f'no region {deck} {names} {within}')
    b=rect(deck,min(r['x0'] for r in rs),max(r['x1'] for r in rs),min(r['y0'] for r in rs),max(r['y1'] for r in rs)); b['partition_ids']=[r['id'] for r in rs]; return b
def M(key,z=None,deck='T'):
    v=MC[key]
    if isinstance(v,dict): x,y=v['c'];h=v['dia']/2; return rect(deck,x-h,x+h,y-h,y+h,z)
    return rect(deck,*v,z=z) if len(v)==4 else dict(deck=deck,centre_ft=v,centre_m=m(v),**({'z_ft':list(z),'z_m':m(z)} if z else {}))
def I(id,what,conf,src,box=None,settle=None,**kw):
    if conf=='D' and not settle: raise SystemExit('D item without settle '+id)
    for s in src.split(): SRC[s]
    d=dict(id=id,what=what,conf=conf,src=src.split())
    if box: d['box']=box
    if settle: d['settle']=settle
    d.update(kw); return d
def write(area,title,spaces,**kw):
    used=sorted({s for sp in spaces for i in sp['items'] for s in i['src']})
    j=dict(area=area,title=title,date_state='RMS Titanic, 10 to 15 April 1912',axes='X ft aft of stem, Y ft to starboard, Z ft above base line; see BRIEF.md',conf_key='A Titanic evidence, B Olympic or shared plans, C secondary, D inferred',spaces=spaces,**kw,sources={k:SRC[k] for k in used})
    json.dump(j,open(f'{R}/records/below-{area}.json','w'),indent=1,ensure_ascii=False); return j
def S(id,title,*items,photos=(),diff=(),gaps=()):
    return dict(id=id,title=title,items=list(items),photos=[dict(file=f,ship=s) for f,s in photos],titanic_differences=list(diff),gaps=list(gaps))
