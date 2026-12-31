#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Called through bk. Build a private viewer snapshot. Never write into release.
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/plain/check/snapshot"
if [[ "${PLAIN_LOWER:-}" == 1 ]]; then d="$PWD/parts/plain/lower-test/snapshot"; fi
if [[ "${PLAIN_STAIRS:-}" == dog ]]; then d="$PWD/parts/plain/dog-test/snapshot"; fi
if [[ "${PLAIN_STERN:-}" == 1 ]]; then d="$PWD/parts/plain/stern-0300/snapshot"; fi
if [[ "${PLAIN_SKIN:-}" == 1 ]]; then d="$PWD/parts/plain/skin-0500/snapshot"; fi
mkdir -p "$d"
input=$(mktemp -d "$d/input.XXXXXX")
trap 'find "$input" -type l -delete; rmdir "$input"' EXIT
for f in export/*; do
  [[ "$f" == export/hull ]] || ln -sfn "$PWD/$f" "$input/"
done
ln -sfn "$PWD/parts/hull/export" "$input/hull"
if [[ "${PLAIN_LOWER:-}" == 1 ]]; then ln -sfn "$PWD/parts/plain/lower-test/plain" "$input/plain"; fi
if [[ "${PLAIN_STAIRS:-}" == dog ]]; then
  ln -sfn "$PWD/parts/plain/dog-test/plain" "$input/plain"
  ln -sfn "$PWD/parts/hull/next-0700/export/hull" "$input/hull"
fi
if [[ "${PLAIN_STERN:-}" == 1 ]]; then ln -sfn "$PWD/parts/plain/stern-0300/plain" "$input/plain"; fi
if [[ "${PLAIN_SKIN:-}" == 1 ]]; then
  if [[ -n "${SKIN_HULL:-}" ]]; then ln -sfn "$(realpath "$SKIN_HULL")" "$input/hull"; fi
  ln -sfn "$PWD/parts/plain/skin-0500/plain" "$input/plain"
fi
if [[ "${PLAIN_SKIN:-}" == 1 || "${PLAIN_LOWER:-}" == 1 ]]; then
  for f in parts/stair/lift-0500/stair-*.glb parts/stair/lift-0500/stair-manifest.json; do
    ln -sfn "$PWD/$f" "$input/${f##*/}"
  done
fi
cd viewer
SHIP_EXPORT="$input" SHIP_GOOD="$d/good" SHIP_OUT="$d/public" node join.mjs >"$d/join.log"
tail -1 "$d/join.log"
! grep -q '^FAULT' "$d/join.log" || exit 1
