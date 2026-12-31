# SPDX-License-Identifier: GPL-3.0-or-later
# Prints ghost.log without the surfaces of ghost-known-x.tsv. Name and X range must both agree, and each row counts once.
import re,sys
known=[tuple(l.rstrip('\n').split('\t')) for l in open(sys.argv[2]) if l.strip() and l[0]!='#']
for l in open(sys.argv[1]):
    m=re.match(r' *\d+ sq ft  (\S+ \S+)  X (\S+) Y',l)
    if m and m.groups() in known: known.remove(m.groups()); continue
    print(l,end='')
