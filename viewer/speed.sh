#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# One round under bk --alone. Bound each part independently to leave time for the automatic flight.
set -eu
cd "$(dirname "$0")"
export SHIP_BUILD=${1:-next}
o=${2:-speed-last}
mkdir -p "$o"
date > "$o/when.txt"
trap 'date >> "$o/when.txt"' EXIT
part() {
  local name=$1 seconds=$2 code=0
  shift 2
  timeout "$seconds" "$@" > "$o/$name.txt" 2>&1 || code=$?
  printf '%s exit %s\n' "$name" "$code" | tee -a "$o/when.txt"
  tail -n 2 "$o/$name.txt"
}
part cost 87 node cost.mjs "$o/cost.jsonl"
part fly 72 env TRACE="$o/flight.jsonl" node fly.mjs "$o/fly.json"
part fly-auto 72 env AUTO=1 TRACE="$o/automatic.jsonl" node fly.mjs "$o/fly-auto.json"
