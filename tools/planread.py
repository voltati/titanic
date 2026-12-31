# SPDX-License-Identifier: GPL-3.0-or-later
"""planread.py <deck>: put the read glyphs into regions, print a table for checking."""
import json,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L="""I E S E 2 1 I N R R O C O G R A L F N T I T 3 Y B A P T S 2
O L B L N 4 ~ R H A E R - C C V N S C A A L 4 P ~ D 4 ~ 2 L
A ~ U O 3 R F V H 3 I E 3 - H W A B O ~ S E C M A ' G B C 4
U ' - W T C M B I O 4 ~ 2 A ~ A A - 3 R V I N F L 4 T M O I
~ E 4 M W C W ~ U K A S S R ~ 3 ~ V - 5 - E W S K ' D S ~ ~
S E 2 ~ S ' ST E S - N ~ O 4 E 2 6 O T W V R - W B E 6 G E G
A U O N 2 - D - - WC S L R T A R ~ ~ ~ O - N A ~ C ' WC Y . ~
E 2 6 6 G 6 - WC C L S ~ - I LA O C N - E C 6 S W U ~ D P N A
3 ~ T ST ~ ~ WC N L ~ K ~ B S - O W 3 ~ U - B LA LA - ~ W O M SS
ST W 4 S T 8 D EN T WC C 3 4 M S Q D 8 3 4 L WC S 6 2 P O N N ~
~ IR ~ ' O ~ WC O OR TR WC ' U WC Y ~ N ' * ~ W & S & ~ ~ LE U ' AT
L Y AL ~ ~ ' HA W ~ ~ ~ W OS EG R BA T A HE SS S C WC Y WC O WC AN 6 ~
~ ~ 2 B 3 TE 4 W ~ A 4 KE 4 4 W AS 4 S K M OM # # K M WK U A H S
W R SH ~ PI ~ O I ~ EB CH OF EC # ~ RO OM O LLE N ST 4 TC LA VE ~ ~ ~ ~ ~""".split()
assert len(L)==420,len(L)
CL=json.load(open(f'{R}/refs/below/rooms/_clusters.json')); LAB={}
for k,c in enumerate(CL):
    for d,i in c: LAB[(d,i)]=L[k] if k<420 else '?'
def read(d):
    j=json.load(open(f'{R}/refs/below/rooms/{d}.json')); by={}
    for i,g in enumerate(j['glyphs']):
        t=LAB[(d,i)]
        if t in "~-'.#" : continue
        by.setdefault(g['r'],[]).append((g['y'],-g['x'],t,g['h']))
    for r in j['regions']:
        G=sorted(by.get(r['id'],[])); lines=[]
        for y,x,t,h in G:
            if lines and abs(lines[-1][0]-y)<1.9: lines[-1][1].append((x,t,h)); lines[-1][0]=(lines[-1][0]*2+y)/3
            else: lines.append([y,[(x,t,h)]])
        s=[]
        for _,ln in lines:
            ln.sort(); w='';px=None
            for x,t,h in ln:
                if px is not None and x-px>4: w+=' '
                w+=t; px=x
            s.append(w)
        r['text']='/'.join(s); r['hmax']=max([g[3] for g in G],default=0)
    return j
if __name__=='__main__':
    lo=float(sys.argv[2]) if len(sys.argv)>2 else 0
    for r in read(sys.argv[1])['regions']:
        if r['area']>=lo: print(r['id'],r['x0'],r['x1'],r['y0'],r['y1'],int(r['area']),r['fill'],r['text'],sep='|')
