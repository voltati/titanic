#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")/../.."
tools/bk --light bash src/plain/join-stage.sh
for deck in "$@"; do
  tools/bk --light env JOINED=1 node --experimental-strip-types src/plain/check.mjs "$deck" >"parts/plain/check/joined-$deck.log"
  head -c 800 "parts/plain/check/joined-$deck.log"
done
