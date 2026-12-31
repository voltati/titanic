// SPDX-License-Identifier: GPL-3.0-or-later
// Upward rays through the manifest's actual deck plates. Feet in the CSV.
import {readFileSync,writeFileSync} from 'node:fs'
import {ROOT,S,KEY} from './rooms.mjs'
import {PLATES,edgeY,deckHoles} from '../hull/model.mjs'
import {collider,ship} from '../../viewer/physics.ts'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {Group,Ray,Vector3,DoubleSide,Box3,MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
const root=process.env.SHIP_OUT||ROOT+'parts/plain/check/snapshot/public'
const {zones}=JSON.parse(readFileSync(root+'/ship-manifest.json'))
const loader=new GLTFLoader().register(()=>({name:'noTexture',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
const load=async file=>(await loader.parseAsync(Uint8Array.from(readFileSync(root+'/'+file)).buffer,'')).scene
const hull=new Group()
for(const z of zones.filter(z=>z.source==='hull'))hull.add(await load(z.collision))
const tree=collider(hull),ft=.3048,up=new Vector3(0,1,0),down=up.clone().negate()
const rows=['deck,mode,part,hits,x_min_ft,x_max_ft,y_min_ft,y_max_ft,min_height_ft,max_height_ft'],counts={}
let failures=0
for(const d of process.argv.slice(2)){
 const deck=KEY[d],levels=['tank','orlop','G','F','E','D','C','B','A','boat'],above=levels[levels.indexOf(deck)+1]
 const meshes=[]
 for(const z of zones.filter(z=>z.source==='plain'&&z.deck===deck)){
  for(const mode of ['full','collision']){
   const g=await load(z[mode]);g.updateMatrixWorld()
   g.traverse(o=>{if(!o.isMesh||o.userData.door)return
    const box=new Box3().setFromObject(o)
    meshes.push({mode,name:o.name,box,o})
   })
  }
 }
 const hits=new Map()
 let rays=0,clear=0
 const ranges=PLATES[deck]||[[0,883]]
 for(const [a,b] of ranges)for(let x=a+.375;x<b;x+=1){
  const column=meshes.filter(({box})=>box.min.x<=x*ft&&box.max.x>=x*ft)
  const w=deck==='tank'?S.hb(x,S.deckZ(deck,x,0)):Math.min(48,edgeY(deck,x))
  for(let y=-47.625;y<w;y++){
   if(y< -w)continue
   const z=S.deckZ(deck,x,y),p=ship([x*ft,y*ft,(z+.5)*ft]),ray=new Ray(p,up)
   if(!tree.raycastFirst(new Ray(p,down),DoubleSide,0,1.05*ft))continue
   rays++
   const top=above?S.deckZ(above,x,y)-z:10
   if(tree.raycastFirst(ray,DoubleSide,0,top*ft))continue
   clear++
   for(const m of column){
    if(!ray.intersectsBox(m.box))continue
    m.tree??=collider(m.o)
    const v=m.tree.raycastFirst(ray,DoubleSide,0,top*ft)
    if(!v)continue
    const h=v.distance/ft+.5,k=m.mode+','+m.name
    const r=hits.get(k)||[0,x,x,y,y,h,h]
    r[0]++;r[1]=Math.min(r[1],x);r[2]=Math.max(r[2],x);r[3]=Math.min(r[3],y);r[4]=Math.max(r[4],y);r[5]=Math.min(r[5],h);r[6]=Math.max(r[6],h)
    hits.set(k,r)
    if(m.name.endsWith('-ceil'))failures++
   }
  }
 }
 for(const [k,r] of hits)rows.push([deck,k,...r.map(v=>+v.toFixed(3))].join(','))
 counts[deck]={rays,clear,parts:hits.size}
 console.log(deck,counts[deck])
}
writeFileSync(ROOT+'parts/plain/check/sky-'+process.argv.slice(2).join('')+'.csv',rows.join('\n')+'\n')
if(failures)throw Error(failures+' ceiling hits above open deck or upper deck cutouts')
