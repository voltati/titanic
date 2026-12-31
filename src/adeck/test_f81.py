# SPDX-License-Identifier: GPL-3.0-or-later
from solve_reading import *
for subset in [controls,controls+[14,15],controls+[11,12,14,15],controls+[11,12,14,15,16]]:
 for col in [True,False]:
    q,c,sd=solve(p,list(p),[o[i] for i in subset],pri[:-2]+([('col',-9.4,.15),('colx',399.3,.15)] if col else [('col',-11,4),('colx',398,6)]))
    print(len(subset),col,round(c),*[round(q[k],2) for k in ['s.x','s.y','s.z','s.f','s.cx','s.cy','col','colx']])
    print(' '.join(str(round(t-a)) for _,n,fn,px,py,s in o for t,a in zip(project(q,'s',fn(q)),(px,py)) if a!=None))
