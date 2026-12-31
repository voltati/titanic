# SPDX-License-Identifier: GPL-3.0-or-later
import re,sys,html
for f in sys.argv[1:]:
    s=open(f,errors='ignore').read(); s=re.sub(r'<!--.*?-->|<(script|style).*?</\1>','',s,flags=re.S|re.I); t=re.sub(r'<br|</p|</tr|</h\d|</li','\n<',s,flags=re.I); t=re.sub(r'<[^>]+>',' ',t).replace('<',''); t=html.unescape(t); t=re.sub(r'[ \t\xa0\r]+',' ',t); t='\n'.join(l.strip() for l in t.split('\n')); t=re.sub(r'\n(?=[a-z0-9(])',' ',t); t=re.sub(r'\n{2,}','\n',t); open(f.rsplit('.',1)[0]+'.txt','w').write(t)
