#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
tools/bk --light bash -c 'bash src/ddeck/join.sh && node --experimental-strip-types src/ddeck/join-test.mjs entrance reception across saloon alcoves alcoves-stbd' | tee parts/ddeck/join-all.log
