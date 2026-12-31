// SPDX-License-Identifier: GPL-3.0-or-later
const datum=J('records/datum.json'),zl=deckLaw(datum),sol=J('parts/stair/after/solution.json'),p=sol.params;
const O=J('parts/hull/joint-0700/records/openings.json').openings,cutOf=id=>{const a=O.find(o=>o.id===id);if(!a)throw Error(id);return a;};
const low=zl('B',548,0),A=zl('A',548,0)-low,B=0,CC=zl('C',548,0)-low,boat=zl('boat',548,0)-low;
const map=([x,y,h])=>[x,y,x<600?zl('B',x,y)+h:h],zA=(x,y)=>zl('B',x,y),slope=x=>zA(x+.5,0)-zA(x-.5,0);
const ph="Olympic, Harland and Wolff H1576 and H1579, 1911. Size estimated by fitting the two photographs.",ga="The Shipbuilder, June 1911, plates III to V. Position estimated.",cast="Titanic B deck design G10671, March 1912. The figure follows Olympic H1576. Pose, casting and height inferred.",SRC={rau:ph,ph,f73:ga},lower="C deck plan, plate IV. Details inferred from the upper flight on Olympic.";
const Z={},CH=[],LINKS=[],LIGHTS=[],extra={},decks={},routes={},docs={};
function zone(z,d){Z[z]={G:new Map(),inst:[],col:new G('COL_'+z,{map})};decks[z]=d;return z;}
const round=v=>+v.toFixed(5),met=q=>q.map(v=>round(v*FT)),foot=(d,x,y)=>met([x,y,zl(d,x,y)]),seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
