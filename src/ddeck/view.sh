#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# view.sh ZONE VIEW [more json params]   one preview per call from the saved .blend (the captain's rule), then nothing stays unsaved
cd "$(dirname "$0")/../.."; Z=$1; V=$2; X=${3:+,$3}
case $Z in saloon) R='"x0":368,"x1":483';; entrance) R='"x0":281,"x1":314';; *) R='"x0":314,"x1":368';; esac
bash src/ddeck/run.sh render.js "\"blend\":\"parts/ddeck/$Z.blend\",$R,\"views\":\"$V\"$X" 2>&1 | grep -o '"result[^}]*}\|rror.*\|exit.*75.*' | cut -c1-300
