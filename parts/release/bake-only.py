# SPDX-License-Identifier: GPL-3.0-or-later
# The join drops lamps closer than 0.6 m to another. Put the bake-only fill lamps back and keep their mark.
import json,sys
dir=sys.argv[1]
a=json.load(open(dir+'/input/adeck-manifest.json')); mark=a.get('bakeOnlyLights')
if mark:
    p=dir+'/public/ship-manifest.json'; s=json.load(open(p))
    lost=[l for l in mark['lights'] if l not in s['lights']]
    s['lights']+=lost; s['bakeOnlyLights']=mark
    json.dump(s,open(p,'w'),indent=1)
    print('bake-only lamps',len(mark['lights']),'restored',len(lost),'total',len(s['lights']))
