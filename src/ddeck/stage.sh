#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Build the next D deck rooms in isolation. Keep the 03:00 review copy intact.
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/ddeck/${DDECK_STAGE:-next}"
mkdir -p "$d"/{src,parts/ddeck,export/ddeck,parts/hull}
for f in records src/lib;do test ! -L "$d/$f" || unlink "$d/$f";done
mkdir -p "$d/records"
cp records/{openings,datum,exterior-hull-offsets,rooms-reception-room}.json "$d/records/"
cp -r src/lib "$d/src/"
for f in refs tools src/plain viewer parts/plain parts/hull/export export/hull;do ln -sfn "$PWD/$f" "$d/$f";done
cp -r src/ddeck "$d/src/"
mkdir -p "$d/parts/ddeck/second"
cp parts/ddeck/second/plan.json "$d/parts/ddeck/second/"
cp -r parts/ddeck/tex "$d/parts/ddeck/"
cp parts/ddeck/{newel,saloon-seats}.json parts/ddeck/route-*.json "$d/parts/ddeck/"
cp -n parts/ddeck/ddeck-*-{build,zone}.json "$d/parts/ddeck/"
cp -n export/ddeck-manifest.json "$d/export/"
for f in export/ddeck/*.glb;do test -e "$d/$f" || cp "$f" "$d/$f";done

if [[ ${DDECK_STAGE:-next} == r7 && ! -f "$d/parts/ddeck/ddeck-second-zone.json" ]];then
 cp parts/ddeck/next/export/ddeck/*.glb "$d/export/ddeck/"
 cp parts/ddeck/next/parts/ddeck/ddeck-*-{zone,build}.json "$d/parts/ddeck/"
fi
if [[ ${DDECK_STAGE:-next} == services ]];then
 mkdir -p "$d/parts/ddeck/galley"
 cp parts/ddeck/galley/fittings.json "$d/parts/ddeck/galley/"
 cp -n parts/ddeck/next/parts/ddeck/ddeck-*-{zone,build}.json "$d/parts/ddeck/"
 if [[ ! -f "$d/parts/ddeck/ddeck-galley-zone.json" ]];then
  cp parts/ddeck/next/export/ddeck/*.glb "$d/export/ddeck/"
  cp parts/ddeck/next/parts/ddeck/ddeck-*-{zone,build}.json "$d/parts/ddeck/"
 fi
fi
