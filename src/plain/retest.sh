#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")/../.."
for deck in "$@"; do
  tools/bk --light node --experimental-strip-types src/plain/check.mjs "$deck" >"parts/plain/check/log-$deck.txt"
  head -c 330 "parts/plain/check/log-$deck.txt"
done
