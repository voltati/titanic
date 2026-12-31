# SPDX-License-Identifier: GPL-3.0-or-later
# fit10.sh <variant>: move wall ends, linings and floors of D to T inside the plating of hull r9d (skin-fit.mjs). Unfitted files are kept in <variant>/unfit.
set -e
R=$(realpath $(dirname $0)/../../..); W=$R/parts/plain/r8-work; H=$R/parts/hull/r9d-frozen; v=$W/m10/parts/plain/$1; cd $R
rm -rf $v/unfit; mkdir $v/unfit; for k in D E F G orlop tank; do cp $v/plain/plain-S?-$k-*.glb $v/unfit/; done
SKIN_ROOT=$H tools/bk --light node src/plain/skin-fit.mjs $v/unfit $v/plain $H/export/hull full,light,collision > $v/fit.log
echo "$1 fitted: $(grep -c '^plain' $v/fit.log) files changed of $(ls $v/unfit | wc -l), largest move $(grep '^plain' $v/fit.log | awk '{print $3}' | sort -g | tail -1) ft"
