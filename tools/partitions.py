# SPDX-License-Identifier: GPL-3.0-or-later
"""partitions.py: writes records/partitions.json from the traced plans, the glyph reading and the hand names."""
import json,sys,os,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import planread as pr, planclass as pc, plan_names as pn, planfit as pf
m=lambda v:round(v*.3048,3); R=pf.R; cal=json.load(open(R+'/refs/below/grid/calib.json'))
Z=json.load(open(R+'/records/datum.json'))['decks_amidships']
TITLE=dict(BOAT='Boat deck',A='Promenade deck A',B='Bridge deck B, forecastle and poop',C='Shelter deck C',D='Saloon deck D',E='Upper deck E',F='Middle deck F',G='Lower deck G',O='Orlop deck',T='Tank top')
KIND=dict(cabin='cabin',WC='wc',bath='bath')
out=dict(meta=dict(owner='below',generated=time.strftime('%Y-%m-%dT%H:%M'),generator='tools/partitions.py',units='x ft aft of the stem, y ft to starboard (port negative); m keys in metres',
 source="The Shipbuilder, special number June 1911, Plates III, IV and V, 'The White Star triple-screw steamers Olympic and Titanic', scan archive.org the_shipbuilder_special_numbers_images_201909, public domain",
 conf='B for position and layout. The drawing is one arrangement for both ships and shows Olympic as built in 1911. Parts that were different on Titanic are listed in records/below-spec.md.',
 cabin_numbers='Not printed on these plates. The number in a cabin is its berths. Numbers for Titanic are on the Limitation of Liability plans, which I could not get in a readable free copy.',
 geometry='poly is the clear floor area inside the partitions as an orthogonal outline (closed polyline). rect rooms have x0,x1,y0,y1 only. The wall between two rooms is the gap between their outlines. Rounded corners are squared.',
 method='Plates straightened to ship coordinates (tools/planfit.py, planrect.py), closed white areas traced (planrooms.py), printed text read by glyph matching and by eye (planread.py, plan_names.py).'),
 decks={})
tot=0
for d in 'BOAT A B C D E F G O T'.split():
    j=pr.read(d); rooms=[]; nm=pn.N[d]
    for r in j['regions']:
        c=pc.cls(r); n=nm.get(r['id']); read='hand' if n else ('glyph' if c else None)
        berths=None; kind='room'
        if n is None: n=c
        if n=='x': continue
        if n is None and (r['x0']<=-4.5 or r['y0']<=(-37.4 if d=='B' else -51.9) or r['y1']>=51.9 or r['x1']>=887.5): continue  # paper background outside the hull
        if n is None:
            if r['area']<24 or r['fill']<.25: continue
            if 40<=r['area']<=170 and d in 'ABCDEFG': n='cabin, berths not read'; read='shape only'
            else: n='space not named'; read='shape only'
        if n.startswith('c') and n[1:].isdigit(): n='cabin '+n[1:]
        if n.startswith('cabin '): kind='cabin'; t=n[6:]; berths=int(t) if t.isdigit() else None
        elif n in('WC','bath','vent','locker'): kind=n.lower()
        elif 'passage' in n: kind='passage'
        elif 'hatch' in n: kind='hatch'
        elif 'casing' in n or 'trunk' in n or 'light and air' in n: kind='casing'
        elif 'boiler' in n and 'ended' in n: kind='boiler'
        e=dict(id=f"{d}-{r['id']}",kind=kind,name=n,x0=r['x0'],x1=r['x1'],y0=r['y0'],y1=r['y1'],m=[m(r[k]) for k in('x0','x1','y0','y1')],area_ft2=r['area'],read=read)
        if berths: e['berths']=berths
        if d=='B' and r['y0']<=-37.4: e['clipped']='port limit cut at Y -37.5 by the first tracing, the space goes on to the ship side or the promenade; see PLAN-B.png'
        if r['poly']: e['poly']=r['poly']
        rooms.append(e)
    for i,(a,b,y0,y1,n) in enumerate(pn.EXTRA[d]): rooms.append(dict(id=f'{d}-X{i}',kind='room',name=n,x0=a,x1=b,y0=y0,y1=y1,m=[m(v) for v in(a,b,y0,y1)],read='by eye from the grid, +/- 2 ft'))
    if d=='T':
        g=lambda i:next(r for r in rooms if r['id']==f'T-{i}')
        for a,b in((60,61),(102,103),(135,136)):
            u,v=g(a),g(b); u['y0'],u['y1']=min(u['y0'],v['y0']),max(u['y1'],v['y1']); u['area_ft2']=round(u['area_ft2']+v['area_ft2'],1); u['m']=[m(u[k]) for k in('x0','x1','y0','y1')]; u.pop('poly',None); rooms.remove(v)
        rooms.append(dict(id='T-X0',kind='boiler',name='double-ended boiler',x0=441.6,x1=461.7,y0=-7.4,y1=7.8,m=[m(v) for v in(441.6,461.7,-7.4,7.8)],read='by symmetry with the four neighbours; the outline touches the centreline'))
    st=[dict(s,m=[m(s[k]) for k in('x0','x1','y0','y1')]) for s in j['stairs']]
    c=cal[d]; err={'piecewise':0.8,'linear':1.5}[c['model']]
    out['decks'][d]=dict(title=TITLE[d],plate=c['plate'],image=f'refs/below/plans/PLAN-{d}.png',grid=f'refs/below/plans/PLAN-{d}.json',reading_error_ft=dict(x_absolute=err,x_local=0.4,y=0.5),anchors=c['anchor_names'],linear_rms_ft=c['linear_rms_ft'],
      counts={k:sum(1 for r in rooms if r['kind']==k) for k in sorted({r['kind'] for r in rooms})},berths_read=sum(r.get('berths',0) for r in rooms),rooms=rooms,stairs=st)
    print(d,out['decks'][d]['counts'],'berths',out['decks'][d]['berths_read'],'stairs',len(st),'unread',sum(r['read']=='shape only' for r in rooms))
json.dump(out,open(R+'/records/partitions.json','w'),separators=(',',':'))
