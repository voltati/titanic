#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../../viewer"
d=../parts/adeck/visitor-build
node --input-type=module -e "import {build} from 'vite';await build({configFile:false,publicDir:false,build:{outDir:'../parts/adeck/visitor-build',emptyOutDir:true}})"
cp -r public/{sheet,fonts} "$d/"
