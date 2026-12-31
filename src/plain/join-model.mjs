// SPDX-License-Identifier: GPL-3.0-or-later
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {ROOT} from './rooms.mjs'
import {Group,MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {collider} from '../../viewer/physics.ts'

export async function joinedModel(){
  const root=resolve(ROOT,process.env.SHIP_OUT||'parts/plain/check/snapshot/public')
  const {zones}=JSON.parse(readFileSync(root+'/ship-manifest.json'))
  const files=zones.map(z=>z.collision)
  const actual=new Group()
  const loader=new GLTFLoader().register(()=>({name:'collisionOnly',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
  for(const file of files){
    const buffer=Uint8Array.from(readFileSync(resolve(root,file))).buffer
    actual.add((await loader.parseAsync(buffer,'')).scene)
  }
  const decks=new Set(zones.filter(z=>z.source==='plain').map(z=>z.deck))
  return {root,zones,files,solid:collider(actual),requireDeck(tag){
    if(!decks.has(tag))throw Error('plain deck absent: '+tag)
  }}
}
