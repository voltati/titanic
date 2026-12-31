// SPDX-License-Identifier: GPL-3.0-or-later
// winding check: welded neighbours must run their shared edge in opposite directions. Lists parts with edges that do not
import {P,make} from './registry.mjs';
export function wind(M){let bad=0,tot=0;const where={};for(const [m,p] of Object.entries(M.parts)){const id=new Map(),w=[];for(let i=0;i<p.pos.length;i+=3){const k=[0,1,2].map(j=>Math.round(p.pos[i+j]*2e4)).join();if(!id.has(k))id.set(k,id.size);w.push(id.get(k));}
 const E=new Map();for(let k=0;k<p.idx.length;k+=3)for(let e=0;e<3;e++){const a=w[p.idx[k+e]],b=w[p.idx[k+(e+1)%3]];if(a===b)continue;const key=a<b?a+','+b:b+','+a;const v=E.get(key)||[0,0,p.idx[k+e]];v[a<b?0:1]++;E.set(key,v);}
 for(const v of E.values()){tot++;if(v[0]+v[1]===2&&v[0]!==1){bad++;where[m]=(where[m]||0)+1;}}}return {bad,tot,where};}
if(process.argv[1]===new URL(import.meta.url).pathname){let n=0;for(const id of Object.keys(P))if(!P[id].mirror)for(const li of[0,1]){const r=wind(make(id,li));if(r.bad){n++;console.log(id,li?'light':'full',r.bad+'/'+r.tot,JSON.stringify(r.where));}}console.log(n?n+' meshes with flipped neighbours':'winding ok on all parts');}
