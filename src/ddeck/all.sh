#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
Z=$1
case "$Z" in entrance) S=vestibule ;; second|landing) S=second ;; reception|saloon|galley) S=$Z ;; *) exit 2 ;; esac
out=parts/ddeck/$Z
trap 'tools/bk --session ddeck session.shutdown > "$out-shutdown.log"' EXIT
extra=''
if [[ $Z == second || $Z == landing ]];then extra="\"zone\":\"ddeck-$Z\"";fi
if [[ $Z == saloon && ${NEAR:-0} == 1 ]]; then
 [[ $PWD == */parts/ddeck/near ]] || exit 2
 extra='"near":true'
fi
bash src/ddeck/run.sh "$S.js" "$extra" > "$out-build.log" 2>&1 || { tail -c 900 "$out-build.log"; exit 1; }
head -c 250 "$out-build.log"
bash src/ddeck/run.sh export.js "\"zone\":\"ddeck-$Z\"" > "$out-export.log" 2>&1 || { tail -c 900 "$out-export.log"; exit 1; }
head -c 500 "$out-export.log"
tools/bk --session ddeck session.shutdown > "$out-shutdown.log"
trap - EXIT
tools/bk --light python3 src/ddeck/finish.py "ddeck-$Z"
