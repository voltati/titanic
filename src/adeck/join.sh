#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Called through bk. Build a private viewer snapshot. Never write into release.
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/adeck/${ADECK_SNAPSHOT:-snapshot}"
mkdir -p "$d"
input=$(mktemp -d "$d/input.XXXXXX")
trap 'find "$input" -type l -delete; rmdir "$input"' EXIT
hull=parts/hull/export
if [[ ${ADECK_0500:-} == 1 ]]; then
  hull=parts/hull/joint-0500/export/hull
  for f in parts/stair/lift-0500/stair-*.glb parts/stair/lift-0500/stair-manifest.json; do
    ln -s "$PWD/$f" "$input/"
  done
  ln -s "$PWD/parts/ends-rooms/export" "$input/poop"
  export READING_PLAIN_DIR=${READING_PLAIN_DIR:-parts/plain/reading-0500/plain}
fi
for f in export/*; do
  if [[ ${ADECK_0500:-} == 1 && ( $f == export/stair-* || $f == export/poop ) ]]; then continue; fi
  [[ "$f" == export/hull ]] && continue
  if [[ "${PLAIN_READING:-}" == 1 ]]; then
    [[ "$f" == export/plain ]] && f=${READING_PLAIN_DIR:-parts/plain/reading-test/plain}
    fi
  if [[ ${PLAIN_READING:-} == 1 || ${ADECK_PREVIEW:-} == 1 ]]; then
    if [[ -d parts/adeck/preview/adeck ]]; then
      case "$f" in
        export/adeck|export/adeck-manifest.json) f="parts/adeck/preview/${f##*/}" ;;
      esac
    fi
  fi
  ln -sfn "$PWD/$f" "$input/"
done
ln -sfn "$PWD/$hull" "$input/hull"
cd viewer
SHIP_EXPORT="$input" SHIP_GOOD="$d/good" SHIP_OUT="$d/public" node join.mjs >"$d/join.log"
tail -1 "$d/join.log"
! grep -q '^FAULT' "$d/join.log" || exit 1
