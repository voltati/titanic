# SPDX-License-Identifier: GPL-3.0-or-later
import re,glob,html
def rd(f): 
    t=open(f,errors='replace').read(); t=re.sub(r'<[^>]+>',' ',t) if f.endswith('html') else t
    return re.sub(r'\s+',' ',html.unescape(t))
S='refs/below/shipbuilder/the_shipbuilder_special_numbers_djvu.txt'; X='refs/exterior/'
for name,pat,fs,n in [('jackstaff',r'jack.?staff',X+'trma/*.txt',3),('straps',r'Carruthers|frames? \d+',X+'trma/straps.txt',6),('vhl',r'inches (wide|by)|thirty-two|Sirocco|two feet four',X+'trma/vhl.txt',8),
('fix',r'tank room|curl|20 inch|gooseneck',X+'trma/fix.txt',6),('derrick',r'derrick|cargo span',X+'trma/rigging.txt',4),('stays',r'funnel stay|funnel guy',X+'trma/rig*.txt',5),('pine',r'pitch pine|yellow.pine',X+'trma/paint.txt',4),
('yellow line',r'10.?1/2|sheer (line|stripe)|gold (line|band)|yellow (line|stripe)',X+'trma/paint.txt',5),('compass',r'compass.{0,60}(platform|tower)|12 ?ft.{0,40}(iron|platform)|platform.{0,60}iron',S,4),('compass bot',r'compass',X+'text/titanicdesc.html',3),
('riv',r'quadruple|treble.riveted|hydraulic.riveting',S,7),('million',r'3,000,000|three million|4.{0,5}tons.{0,40}plate|36 ?ft\. long',S,4),('boats bot',r'Engelhardt|collapsible|emergency|25 ?f',X+'text/titanicdesc.html',5),('wheelhouse',r'nine windows|9 windows',X+'mengot/*.txt',3),('spread',r'spreader|9 f|9-f|feet apart|apart',X+'trma/marconi2.txt',4),('rudder',r'78 ?ft|rudder.{0,40}(15|78)',S,3),('masts colour jack',r'Officers.{0,30}(roof|house)',X+'text/titanicdesc.html',2)]:
    k=0; print('==',name)
    for f in sorted(glob.glob(f'{fs}')):
        t=rd(f)
        for m in re.finditer(pat,t,re.I):
            if k>=n: break
            k+=1; print(' ',f.split('/')[-1][:14],':',t[max(0,m.start()-90):m.end()+130])
