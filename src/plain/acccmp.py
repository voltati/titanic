# SPDX-License-Identifier: GPL-3.0-or-later
"""acccmp.py: rooms that fail the access walk now and did not before (check-before), per deck."""
import json,os
for D in 'A B BOAT C D E F G O T'.split():
    n=f'm10/parts/plain/check/joined-{D}.json'
    if not os.path.exists(n): print(D,'not run');continue
    a,b=json.load(open(f'check-before/joined-{D}.json')),json.load(open(n));f=lambda r:{x['id']:(x['why'],x.get('near') or x.get('at')) for x in r['fails']}
    A,B=f(a),f(b);print(f"{D}: before {a['walked']}/{a['spaces']} now {b['walked']}/{b['spaces']} gaps {len(a['gapList'])}>{len(b['gapList'])} low {len(a['lowList'])}>{len(b['lowList'])} through {a['throughShell']}>{b['throughShell']}")
    for k in sorted(set(B)-set(A)): print('   NEW',k,*B[k])
    print('   still',' '.join(sorted(set(A)&set(B))),'| cured or gone',' '.join(sorted(set(A)-set(B))))
