#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# match.sh data cam.json photo out.jpg [WxH]: our picture from the photograph's camera, beside the photograph
cd "$(dirname "$0")/../../viewer"; S=${5:-1200x892}; T=$(mktemp -d); node -e 'const fs=require("fs");fs.writeFileSync(process.argv[1]+"/j.json",JSON.stringify([{camera:JSON.parse(fs.readFileSync(process.argv[2])),mode:"normal",size:process.argv[3],out:process.argv[1]+"/m.png"}]))' $T "$2" $S
../tools/bk --run env SHIP_BUILD=../parts/kit/view/dist node shot.mjs --data $1 --batch $T/j.json | sed 's/.*png//'; magick $T/m.png \( "$3" -resize $S\! \) +append -quality 90 "$4"; rm -r $T
