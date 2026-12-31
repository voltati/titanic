// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs'
const b=fs.readFileSync(process.argv[2]),n=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+n))
const {nodes,meshes,accessors,bufferViews,...r}=g
console.log(JSON.stringify(r).slice(0,6000));console.log(nodes.length,meshes.length,accessors.length)
for(const k of [0,1,60])console.log(JSON.stringify(nodes[k]),JSON.stringify(meshes[nodes[k]?.mesh]))
const m=meshes[0].primitives[0];for(const a of Object.values(m.attributes).concat(m.indices))console.log(JSON.stringify(accessors[a]),JSON.stringify(bufferViews[accessors[a].bufferView]))
console.log([...new Set(nodes.flatMap(n=>Object.keys(n).concat(Object.keys(n.extras||{}).map(k=>'x.'+k))))].join(' '))
console.log(nodes.map(n=>n.name).filter(n=>n.length>58).slice(0,5))
