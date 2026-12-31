// SPDX-License-Identifier: GPL-3.0-or-later
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ahead,seatRoom,stairFloor,useFine} from './detail.ts'
test('The flight through the well has one detailed floor at each landing',()=>{
 for(const [z,d] of [[28.3,'boat'],[25.5,'A'],[22.74,'BC'],[20,'BC'],[16.65,'D']]){
   const ids=['boat','A','BC','D'].map(k=>'stair-'+k)
   assert.deepEqual(ids.filter(id=>useFine(id,0,stairFloor(z),true,true,true)),['stair-'+d])
 }
})
test('Show nearby seats only in their own room, even with an open door',()=>{
 const seats='ddeck-saloon-seats-mid-1'
 for(const room of ['ddeck-saloon','ddeck-second','adeck-lounge','adeck-reading-room','adeck-smoking-room']){
   const group=room+'-seats-stbd-1'
   assert.equal(seatRoom(group),room)
   assert.equal(useFine(group,2,'',true,false,false),true)
   assert.equal(useFine(group,2.5,'',true,false,false),false)
   assert.equal(useFine(group,2.5,'',true,true,false),true)
   assert.equal(useFine(group,3.3,'',true,true,false),false)
   assert.equal(useFine(group,.5,'',false,true,true),false)
 }
 assert.equal(useFine(seats,10.01,'',true,true,false),false)
 assert.equal(useFine(seats,2,'',false,false,false),false)
 assert.equal(useFine('ddeck-reception',4,'stair-D',true,false,false),false)
 assert.equal(useFine('ddeck-reception',4,'stair-D',true,false,true),true)
})

test('The ceiling of reception overlaps C deck, but the furnishings stay downstairs',()=>{
 assert.equal(useFine('ddeck-reception',0,stairFloor(20),true,true,true),false)
 assert.deepEqual(ahead(stairFloor(20)),['stair-D','stair-A'])
})
test('The other staircases keep detail to two metres and leave the lift active',()=>{
 for (const id of ['after-A','after-C','forward-A','forward-F','aft-C','aft-G']) {
   assert.equal(useFine(id,.99,'',true,false,false),true)
   assert.equal(useFine(id,1,'',true,false,false),false)
   assert.equal(useFine(id,1.99,'',true,true,false),true)
   assert.equal(useFine(id,2,'',true,true,false),false)
   assert.equal(useFine(id,3,'',true,false,true),true)
 }
 assert.equal(useFine('forward-lift',9,'',false,false,false),true)
})
