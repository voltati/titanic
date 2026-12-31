// SPDX-License-Identifier: GPL-3.0-or-later
// node src/ddeck/dry.mjs reception.js   runs a build script with Blender stubbed: geometry errors, triangle counts and placement checks in seconds
import fsn from 'node:fs';import path from 'node:path';import os from 'node:os';import {pathToFileURL} from 'node:url';
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..'),T=fsn.mkdtempSync(path.join(os.tmpdir(),'dry-')),W={};process.chdir(R);
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='then'?undefined:any(),set:()=>true,apply:()=>any(),construct:()=>any()});
globalThis.__objs=[];const objs={new:(name,data)=>{const o={name,data,type:'MESH',materials:[]};globalThis.__objs.push(o);return o;},remove:o=>{const i=globalThis.__objs.indexOf(o);if(i>=0)globalThis.__objs.splice(i,1);},get:n=>globalThis.__objs.find(o=>o.name===n)||{},[Symbol.iterator]:()=>globalThis.__objs[Symbol.iterator]()};
globalThis.__bpy={data:new Proxy({objects:objs},{get:(t,k)=>t[k]||any()}),context:any()};globalThis.__M=a=>a;
globalThis.fs={read:p=>fsn.readFileSync(p,'utf8'),write:(p,s)=>{W[p]=s.length;}};globalThis.ba=any();globalThis.bulk=any();globalThis.params={root:R};
const bad=new Set();globalThis.__chart=(g)=>{g.charts.forEach((c,i)=>{if(!Number.isFinite(c[0]+c[1]))bad.add('chart '+g.name+' '+i+' verts '+g.ch.filter(x=>x===i).length);});};globalThis.__upload=async(g,m,c)=>{for(const [k,a] of[['pos',g.pos.flat()],['uv',g.uv],['luv',g.luv]]){const i=Array.prototype.findIndex.call(a,v=>!Number.isFinite(v));if(i>=0)bad.add(g.name+' '+k+' '+JSON.stringify(k==='luv'||k==='uv'?g.pos[g.fv[i>>1]]:0)+' at '+i+(k==='uv'?' of '+a.length:''));}
 const ob=(globalThis.__chart(g),objs.new(g.name,{g}));ob.conf=g.conf;ob.src=g.src;ob.label=g.label;if(!m[g.mat])bad.add('no material '+g.mat);return ob;};
fsn.writeFileSync(T+'/bpy.mjs','export default globalThis.__bpy;');fsn.writeFileSync(T+'/mathutils.mjs','export const Matrix=globalThis.__M;');
const conv=(f,out)=>{let s=fsn.readFileSync(f,'utf8').replace(/from\s*'bpy'/g,"from './bpy.mjs'").replace(/from\s*'mathutils'/g,"from './mathutils.mjs'").replace(/from\s*'[^']*?([\w-]+)\.js'/g,"from './$1.mjs'");
 if(/geo\.js$/.test(f))s=s.replace('export async function upload(','export const upload=globalThis.__upload;async function upload_(');fsn.writeFileSync(T+'/'+out,s);return s;};
for(const [f,o] of[['src/lib/geo.js','geo.mjs'],['src/lib/ship.js','ship.mjs'],...['common','parts','walls','parts2'].filter(n=>fsn.existsSync(`src/ddeck/${n}.js`)).map(n=>[`src/ddeck/${n}.js`,n+'.mjs'])])conv(f,o);
let s=conv('src/ddeck/'+process.argv[2],'main0.mjs');const L=s.split('\n'),I=L.filter(l=>/^import /.test(l)),B=L.filter(l=>!/^import /.test(l));fsn.writeFileSync(T+'/main.mjs',I.join('\n')+'\nexport default async()=>{'+B.join('\n')+'\n};');
try{const m=await import(pathToFileURL(T+'/main.mjs'));const r=await m.default();console.log(JSON.stringify(r).replace(/\],/g,'],\n').slice(0,9000));}catch(e){console.log(e.stack.split('\n').slice(0,6).join('\n'));}
console.log('non finite or missing:',[...bad].slice(0,20));fsn.rmSync(T,{recursive:true});
