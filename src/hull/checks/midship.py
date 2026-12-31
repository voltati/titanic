# SPDX-License-Identifier: GPL-3.0-or-later
import sys; sys.path.insert(0,'src/hull/checks')
from decklines import *
C=grid.Cal(R+'/refs/exterior/cal/midship.json'); im=C.open().convert('L')
for d in ZS:
    for y0,y1,n in ((38,44,'y41'),(46.2,49,'label tick')):
        ym=(y0+y1)/2; z=ZS[d]+.25*(1-min(1,(ym/46)**2)); P=peaks(lines(im,C.H,y0,y1,z,-.0109 if n=='y41' else 0,2),.5); print(d,n,' '.join(f'{a:+.2f}' for a,_,_ in P),end=' | ')
    print()
