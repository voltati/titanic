// SPDX-License-Identifier: GPL-3.0-or-later
// stills in ship feet: node src/kit/shoot.mjs data out-folder name:x,y,h:x,y,h:fov[:mode[:WxH[:deck]]] ...   runs viewer/shot.mjs on parts/kit/view/dist
import fs from 'node:fs';import {spawnSync} from 'node:child_process';import {ship} from './room.mjs';import {ROOT} from './core.mjs';
const [data0,out,...a]=process.argv.slice(2),data=data0.replace('.json','');fs.mkdirSync(out,{recursive:true});
const jobs=a.map(s=>{const [n,p,t,f,mode='normal',size='1200x900',deck='C']=s.split(':'),m=q=>{const [x,y,h]=q.split(',').map(Number);return [x,y,ship.deckZ(deck,x,y)+h].map(v=>v*.3048);};return {camera:{position:m(p),target:m(t),fovY:+f},mode:mode||'normal',size,out:`${out}/${n}.png`};});
const j=`${out}/jobs.json`;fs.writeFileSync(j,JSON.stringify(jobs));
const r=spawnSync(ROOT+'/tools/bk',['--run','env','SHIP_BUILD=../parts/kit/view/dist','node','shot.mjs','--data',data,'--batch',j],{cwd:ROOT+'/viewer',encoding:'utf8'});console.log(r.stdout.replaceAll(out+'/',''),r.stderr.slice(0,1500));
