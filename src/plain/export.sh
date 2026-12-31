#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Build the requested decks, then audit the actual private viewer import.
set -euo pipefail
cd "$(dirname "$0")/../.."
(( $# )) || set -- BOAT A B C D E F G O T
for deck in "$@"; do tools/bk --light node src/plain/gen.mjs "$deck"; done
tools/bk --light bash -ec 'node src/plain/manifest.mjs; node src/plain/boundaries.mjs; bash src/plain/join-stage.sh'
for deck in "$@"; do
  tools/bk --light node --experimental-strip-types src/plain/sky-check.mjs "$deck"
done
