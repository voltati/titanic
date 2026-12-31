// SPDX-License-Identifier: GPL-3.0-or-later
// lightleak.mjs c74 : lists where daylight enters the light grid of a sample, in ship feet. Cells outside the box do not count.
import fs from 'node:fs';import {ROOT} from './core.mjs';import {createRequire} from 'node:module';const {DataUtils}=await import(ROOT+'/viewer/node_modules/three/build/three.module.js');
const n0=process.argv[2],j=JSON.parse(fs.readFileSync(ROOT+`/parts/kit/view/dist/kit-${n0}.json`)),z=j.zones[0],p=z.probe,b=fs.readFileSync(ROOT+'/parts/kit/view/dist/'+p.file.split('/').pop()),u=new Uint16Array(b.buffer,b.byteOffset,b.length>>1),[nx,ny,nz]=p.dims,n=nx*ny*nz,F=.3048,o=[];
for(let c=0;c<n;c++){const s=DataUtils.fromHalfFloat(u[n*4+c]),x=(c%nx+.5)*p.step+p.min[0],h=((c/nx|0)%ny+.5)*p.step+p.min[1],zz=((c/nx/ny|0)+.5)*p.step+p.min[2],y=-zz,B=z.bounds;if(x<B[0][0]+.1||x>B[1][0]-.1||h<B[0][2]+.1||h>B[1][2]-.1||y<B[0][1]+.1||y>B[1][1]-.1)continue;o.push([s,x/F,y/F,h/F-Object.values(j.deckLevels)[0]/F]);}
o.sort((a,b)=>b[0]-a[0]);console.log(n0,'cells',o.length,'sky over 0.2:',o.filter(q=>q[0]>.2).length);for(const q of o.slice(0,+process.argv[3]||14))console.log(q.map(v=>v.toFixed(2)).join(' '));
