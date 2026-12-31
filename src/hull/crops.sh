#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Matched crops, photograph above, model below, same camera, one Blender call per crop. src/hull/crops.sh LIST.json [name part]
# LIST: {photo, image, q, out, only, sun, areas: [[name, x, y, w, h], ...]} in photograph pixels
cd "$(dirname "$0")/../.." || exit 1; L=$1
python3 -I -c "
import json,sys
d=json.load(open(sys.argv[1]))
for a in d['areas']:
    if sys.argv[2] in a[0]: print(a[0]+'\t'+json.dumps(dict(open='parts/hull/hull.blend',views='none',photo=d['photo'],q=d.get('q','q'),crops=[a],px=1200,dir='crops',preset='eevee',only=d.get('only',''),sun=d.get('sun',[40,42]))))" "$L" "${2:-}" |
while IFS=$'\t' read -r n P; do
  rm -f "renders/hull/crops/$(python3 -I -c "import json,sys;print(json.load(open(sys.argv[1]))['photo'])" "$L")-$n.png"
  tools/bk --session hull script src/hull/render.js --root "$PWD" --params "$P" < /dev/null 2>&1 | grep -o '"error".\{0,900\}\|^bk:.*'
  python3 -I - "$L" "$n" <<'Y'
import json,sys,os;from PIL import Image
Image.MAX_IMAGE_PIXELS=None;d=json.load(open(sys.argv[1]));im=Image.open(d['image']).convert('RGB');os.makedirs(d['out'],exist_ok=True)
for n,x,y,w,h in d['areas']:
    if n!=sys.argv[2]: continue
    f=f"renders/hull/crops/{d['photo']}-{n}.png"
    if not os.path.exists(f): print(n,'NOT RENDERED'); continue
    b=Image.open(f).convert('RGB');a=im.crop((x,y,x+w,y+h)).resize(b.size,Image.LANCZOS);o=Image.new('RGB',(b.width,2*b.height+6),'red');o.paste(a,(0,0));o.paste(b,(0,b.height+6));o.save(f"{d['out']}/{n}.jpg",quality=92);print(n,'ok')
Y
done
