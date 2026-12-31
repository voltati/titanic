#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
tools/bk --light bash src/ddeck/stage.sh
cd "parts/ddeck/${DDECK_STAGE:-next}"
for z in "$@"; do bash src/ddeck/all.sh "$z" >parts/ddeck/"$z-stage.log" 2>&1 || { tail -c 700 parts/ddeck/"$z-stage.log";exit 1; };done
