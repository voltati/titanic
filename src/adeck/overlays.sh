#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail

while read f; do
  read -r w h < <(magick identify -format "%w %h\n" "$f")
  width=$(magick identify -format "%w" "${f%-pair.png}.png")
  if ((w==2*width)); then
    magick "$f" -crop 2x1@ +repage -append "$f"
  fi
  tools/overlay "$f" "${f%-pair.png}"
done < <(python3 -c "import json,sys; print(chr(10).join(j[\"pair\"] for j in json.load(open(sys.argv[1])) if \"pair\" in j))" "$1")
