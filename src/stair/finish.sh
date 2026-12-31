#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# finish.sh  checks, normal test, export and the walk both ways. Results in renders/stair/finish/. Stops before the walk when the export fails
cd "$(dirname "$0")/../.."; o=renders/stair/finish; mkdir -p $o
src/stair/run.sh checks.js > $o/checks.json 2>&1; echo "checks $?"
src/stair/run.sh normals.js > $o/normals.json 2>&1; echo "normals $?"
src/stair/export.sh > $o/export.log 2>&1; e=$?; echo "export $e"; [ $e = 0 ] || { tail -c 1500 $o/export.log; exit 1; }
tools/bk --session stair session.shutdown >/dev/null 2>&1; echo "shutdown $?"
src/stair/walk.sh > $o/walk.log 2>&1 & a=$!; src/stair/walk.sh "$PWD/parts/stair-route.json" 1.5 back > $o/walk-back.log 2>&1 & b=$!
wait $a; echo "walk down and up $?"; wait $b; echo "walk back $?"
