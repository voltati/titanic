#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
a=src/stair/after;d=parts/stair/after
time bash "$a/run.sh" all edge > "$d/all.log" 2>&1 || { tail -c 880 "$d/all.log";exit 1; }
tools/bk --light bash "$a/test.sh" after forward aft
