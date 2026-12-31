# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
bash src/ddeck/rebuild-next.sh second
python3 src/ddeck/second-audit.py >parts/ddeck/second/audit.log
bash src/ddeck/join-second.sh > parts/ddeck/second/test.log || grep -v PASS parts/ddeck/second/test.log
bash src/ddeck/second-shot.sh wide
