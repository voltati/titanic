# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
d=parts/hull/work/skin
mkdir -p "$3"
SKIN_JOINED=1 SKIN_ROOT="$1" node "$d/skin.mjs" "$2" "$3" "$1/export/hull"
