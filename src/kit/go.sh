#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# go.sh sample args: builds a sample and its light grid. sample is c15, or a room id such as F-286
cd "$(dirname "$0")/../.."; if [ -f src/kit/$1.mjs ]; then n=$1; node src/kit/$1.mjs ${@:2} || exit 1; else n=$(echo $1 | tr 'A-Z' 'a-z' | tr -d -); node src/kit/sample.mjs $@ || exit 1; fi
cd parts/kit/view && ../../../tools/bk --run node --experimental-strip-types ../../../viewer/sky.mjs public/kit-$n.json 0.35 | tail -1
# a sample is one room: drop the visibility table, whose format depends on the viewer build
node -e 'const fs=require("fs"),f=process.argv[1],j=JSON.parse(fs.readFileSync(f));for(const z of j.zones)if(z.probe){delete z.probe.sees;delete z.probe.views;}fs.writeFileSync(f,JSON.stringify(j,null,1));' public/kit-$n.json
