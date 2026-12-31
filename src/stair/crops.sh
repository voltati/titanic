#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# crops.sh PHOTO.jpg (3888x3183) NAMES   renders/stair/crop/NAME-pair.jpg, photo left and render right, full photo resolution. One view per call, to keep memory low
cd "$(dirname "$0")/../.."; mkdir -p renders/stair/crop; for n in ${2//,/ }; do src/stair/run.sh render.js "\"views\":\"crops\",\"crops\":\"$n\"" | grep -o '"message":"[^"]*"'; done
tools/bk --run bash src/stair/croppairs.sh "$1" "$2"
