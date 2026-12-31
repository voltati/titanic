# SPDX-License-Identifier: GPL-3.0-or-later
# list a Commons category tree: commons_crawl.py out.tsv depth "Category:..." ...
import sys,json,time,urllib.request,urllib.parse
out,depth=sys.argv[1],int(sys.argv[2])
def get(**k):
    k.update(action='query',format='json')
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(k)
    for i in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'ref-collector/1.0'}),timeout=40))
        except Exception as e: time.sleep(5*(i+1))
    return {}
seen=set(); q=[(c,0) for c in sys.argv[3:]]
with open(out,'w') as f:
    while q:
        c,d=q.pop(0)
        if c in seen: continue
        seen.add(c); cont={}
        while True:
            r=get(generator='categorymembers',gcmtitle=c,gcmlimit=100,prop='imageinfo',iiprop='url|size|extmetadata',iiextmetadatafilter='LicenseShortName|DateTimeOriginal',**cont)
            for p in r.get('query',{}).get('pages',{}).values():
                t=p['title']
                if t.startswith('Category:'):
                    if d<depth: q.append((t,d+1))
                elif 'imageinfo' in p:
                    i=p['imageinfo'][0]; m=i.get('extmetadata',{})
                    f.write('\t'.join([t[5:],f"{i.get('width')}x{i.get('height')}",str(i.get('size')),m.get('LicenseShortName',{}).get('value',''),i['url'],c[9:]])+'\n'); f.flush()
            if 'continue' in r: cont={k:v for k,v in r['continue'].items()}; time.sleep(1)
            else: break
        time.sleep(1)
print(len(seen))
