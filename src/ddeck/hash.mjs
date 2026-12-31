// SPDX-License-Identifier: GPL-3.0-or-later
import {shapeHash} from '../../viewer/glb.mjs'
import {readFileSync} from 'node:fs'
for(const z of JSON.parse(readFileSync('export/ddeck-manifest.json')).zones)for(const level of ['full','light','collision'])console.log(z[level],shapeHash('export/'+z[level]))
