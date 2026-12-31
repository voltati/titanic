# SPDX-License-Identifier: GPL-3.0-or-later
"""classify regions by their text; print those left without a class: planclass.py <deck>..."""
import re,sys
import planread as pr
def cls(r):
    t=r['text']; a=r['area']; s=t.replace(' ','').replace('/','')
    if r['fill']<.2: return 'x'
    if s in('WC','WG','WO','C','W','WCWC') and a<30: return 'WC'
    if s in('B','BR','R','RB','P') and a<70 and r['hmax']<34: return 'bath'
    if s=='V': return 'vent'
    if s=='L' and a<60: return 'locker'
    if s=='S' and a<60: return 'pantry/service S'
    m=[c for c in s if c in '234568']
    if len(m)==1 and len(s)<=2 and r['hmax']>=20 and 15<a<260: return 'cabin '+m[0]
    if s in('1','I') and 20<a<160 and r['hmax']>=20: return 'cabin 1'
    return None
if __name__=='__main__':
    for d in sys.argv[1:]:
        print('##',d)
        for r in pr.read(d)['regions']:
            if not cls(r) and r['area']>=24: print(f"{r['id']}|{r['x0']:.0f}-{r['x1']:.0f}|{r['y0']:.0f},{r['y1']:.0f}|{r['area']:.0f}|{r['fill']}|{r['text'][:40]}")
