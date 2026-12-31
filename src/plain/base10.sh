# SPDX-License-Identifier: GPL-3.0-or-later
# base10.sh <variant> <later 0|1> <decks...>: build decks in m10, one after another, and compare with r9a-frozen
set -e
R=$(realpath $(dirname $0)/../../..); W=$R/parts/plain/r8-work; v=$1; export PLAIN_LATER=$2; shift 2; cd $W/m10
export PLAIN_OPENINGS=records/openings.json PLAIN_POOP=join PLAIN_GUARDS_0700=1 PLAIN_LIFT_0500=1 PLAIN_READING=1 PLAIN_LOWER=0 PLAIN_SECOND=1 PLAIN_VARIANT=$v ${EXTRA:-}
mkdir -p parts/plain/$v/plain
for D in "$@"; do $R/tools/bk --light node src/plain/gen.mjs $D 2>&1 | cut -c1-260; done
n=0; s=0; for f in parts/plain/$v/plain/*.glb; do b=$(basename $f); n=$((n+1)); cmp -s $f $R/parts/plain/r9a-frozen/plain/$b && s=$((s+1)) || echo -n "$b "; done; echo; echo "$v: $n files, $s the same as r9a"
