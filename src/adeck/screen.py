# SPDX-License-Identifier: GPL-3.0-or-later
"""Measure the Welch screen on the forward face of the port division at X 441.45."""
from unp_lounge import p,ray
from cameras import deck
def hit(u,v,x=441.45):
    d=ray(u*1500/4903,v*1500/4903)
    t=(x-p['r.x'])/d[0]
    y=p['r.y']+t*d[1]
    return round(y,3),round(p['r.z']+t*d[2]+deck(p['r.x'],p['r.y'])-deck(x,y),3)
for label,u,v in [
    ('pier check',3880,1540),('inner lamp panel centre',4205,1400),
    ('panel arris',4098,1400),('panel arris',4309,1400),
    ('mirror outer edge',4385,1859),('mirror glass edge',4427,1859),
    ('mirror bottom',4608,2022),('mirror bottom',4658,2023),
    ('mirror top corner',4388,1020),('mirror crown behind obstruction',4718,912)]:
    print(label,u,v,*hit(u,v))
