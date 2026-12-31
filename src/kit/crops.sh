#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# crops.sh data cam.json photo WxH prefix name:WxH+X+Y ...   crops in photograph pixels, ours left, photograph right
cd "$(dirname "$0")/../.."; D=$1 C=$2 P=$3 S=$4 X=$5; shift 5; T=$(mktemp -d); src/kit/match.sh $D "$C" "$P" $T/m.png $S; W=${S%x*}
magick "$P" -format '%wx%h' info: ; echo; for a in "$@"; do g=${a#*:}; o=${g#*+}; x=${o%+*}; y=${o#*+}; z=${g%%+*}; magick $T/m.png \( -clone 0 -crop $z+$x+$y +repage \) \( -clone 0 -crop $z+$((W+x))+$y +repage \) -delete 0 +append -quality 90 reviews/kit-crops/$X-${a%%:*}.jpg; done; rm -r $T
