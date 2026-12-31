// SPDX-License-Identifier: GPL-3.0-or-later
// Every kit part once: how to make it, what it is, what proves it. build.mjs and place.mjs read this list.
import * as L from './lower.mjs';import * as F from './first.mjs';import * as X from './fit.mjs';import {hook} from './hard.mjs';import {Part,bounds,boxMesh,mirrorMesh} from './core.mjs';
export const S={f111:'The Shipbuilder, June 1911, Fig 111, three berth stateroom C 15 and similar, Olympic',f109:'The Shipbuilder, June 1911, Fig 109, three berth stateroom C 9 and similar, Olympic',f110:'The Shipbuilder, June 1911, Fig 110, three berth stateroom C 117 and similar, Olympic',f108:'The Shipbuilder, June 1911, Fig 108, single berth stateroom on B deck, Olympic',f107:'The Shipbuilder, June 1911, Fig 107, single berth stateroom on A deck, Harland and Wolff photograph H1170, Olympic',f106:'The Shipbuilder, June 1911, Fig 106, plan of staterooms on C deck, class plan',f128:'The Shipbuilder, June 1911, Fig 128, Prometheus electric heater, 520 fitted in each ship',sbt:'The Shipbuilder, June 1911, text on Olympic and Titanic',b21:'Picture of first class cabin B 21, Olympic, Wikimedia Commons, about 1911',
 g79:'National Maritime Museum negative G10779, Bedford Lemere, second class stateroom, Olympic',g80:'National Maritime Museum negative G10780, Bedford Lemere, second class stateroom E 90, Olympic',print:'Period colour print of a second class stateroom, White Star Line, about 1911 to 1912',none:'No source found, plain part by inference',
 h1728:'Harland and Wolff photograph H1728, stateroom B 58, Titanic, March 1912',sbg:'The Shipbuilder, June 1911, page 102: Hoskins and Sewell supplied galvanised metal berths for all of the crew and for the open steerage, Olympic and Titanic',third:'The Shipbuilder, June 1911, text on the third class rooms with open white deck beams, and page 102: Hoskins and Sewell chain mattresses in all third class berths, Olympic and Titanic'};
for(const [k,v] of Object.entries(S))if(!v)throw Error('no citation '+k);
const face=o=>o; // clear: free space needed in front, feet
export const P={
 'bed-lattice':{f:F.bedLattice,hand:1,label:'Bedstead with lattice ends',cls:['first'],conf:'B',src:S.f111,clear:1.6,col:[[0,6.3,.1,2.7,0,1.75],[0,.15,0,2.7,1.75,3.6]],note:'Mattress, bolster, sheet, counterpane and valance included. The leeboard sweeps up at the head.'},
 'bed-spindle':{f:F.bedSpindle,hand:1,label:'Bedstead with spindle ends',cls:['first'],conf:'B',src:S.f109,clear:1.6,col:[[0,6.3,.1,2.7,0,1.75],[0,.15,0,2.7,1.75,3.6]]},
 'pullman-folded':{f:p=>F.pullman(p,0),hand:1,label:'Pullman upper berth, folded',cls:['first'],conf:'B',src:S.f109,clear:0,col:[[0,6.3,0,.65,5.13,7.5]]},
 'pullman-open':{f:p=>F.pullman(p,1),hand:1,label:'Pullman upper berth, let down',cls:['first'],conf:'C',src:S.f109+'. Seen folded only, the open state is inferred',clear:0,col:[[0,6.3,0,2.42,5.1,5.8]]},
 'dressing-table':{f:F.dressing,label:'Dressing table with mirror',cls:['first'],conf:'B',src:S.f111,clear:1.8,col:[[-1.35,1.35,0,1.55,0,3.4],[-1.05,1.05,0,.3,3.4,6.06]]},
 'chair-lattice':{f:p=>F.chair(p),label:'Chair with lattice back and cane seat',cls:['first'],conf:'B',src:S.f111,clear:0,free:1,col:[[-.72,.72,-.75,.76,0,1.5],[-.6,.6,-.95,-.68,1.5,2.98]]},
 'table-lamp':{f:F.lamp,label:'Portable electric table lamp with pleated shade',cls:['first'],conf:'B',src:S.f111,on:1,clear:0,col:[],light:[0,0,1.2,8]},
 'wash-cabinet-l':{f:p=>F.washstand(p,1),label:'Folding wash cabinet, basin on the left',cls:['first'],conf:'B',src:S.f109,clear:2.1,col:[[-1.53,1.53,0,1.05,0,4.3],[-1.4,1.4,0,.5,4.3,5.95],[-1.53,1.53,1.05,1.96,2.2,2.7]]},
 'wash-cabinet-r':{f:p=>F.washstand(p,-1),label:'Folding wash cabinet, basin on the right',cls:['second'],conf:'B',src:S.g80,clear:2.1,col:[[-1.53,1.53,0,1.05,0,4.3],[-1.4,1.4,0,.5,4.3,5.95],[-1.53,1.53,1.05,1.96,2.2,2.7]]},
 'wardrobe':{f:p=>F.wardrobe(p,{w:1.72,d:1.9,H:6.85}),label:'Single wardrobe',cls:['first'],conf:'B',src:S.f111,clear:1.7,col:[[-.86,.86,0,1.9,0,6.85]]},
 'chest':{f:F.chest,label:'Chest of five drawers',cls:['first'],conf:'B',src:S.f111,clear:1.5,col:[[-1.19,1.19,0,1.6,0,3.3]]},
 'net-rack':{f:F.netrack,label:'Net rack on brackets',cls:['first'],conf:'B',src:S.f108,clear:0,high:1,col:[[0,3.3,0,.66,0,.64]]},
 'sofa':{f:F.sofa,hand:1,label:'Sofa with one scrolled end',cls:['first'],conf:'B',src:S.f108,clear:1.5,col:[[-2.8,2.85,0,2.1,0,1.5],[-2.8,2.85,0,.5,1.5,2.8]]},
 'oval-table':{f:F.table,label:'Oval occasional table',cls:['first'],conf:'B',src:S.f110,clear:0,free:1,col:[[-1.25,1.25,-.75,.75,0,2.4]]},
 'heater':{f:F.heater,label:'Prometheus electric heater',cls:['first'],conf:'B',src:S.f128+'. Size scaled by eye',clear:1.5,col:[[-.82,.82,0,.73,0,2.2]]},
 'fan':{f:F.fan,label:'Electric fan, hung from the ceiling',cls:['first'],conf:'B',src:S.f107,ceil:1,clear:0,col:[]},
 'cot-basket':{f:F.basket,label:'Wicker wall basket',cls:['first'],conf:'B',src:S.f110,high:1,clear:0,col:[]},
 'hook-triple':{f:p=>hook(p,'nickel','triple'),label:'Hat and coat hook, three arms',cls:['first','second'],conf:'B',src:S.f111,high:1,col:[]},
 'hook-double':{f:p=>hook(p,'nickel'),label:'Coat hook, two arms',cls:['first','second'],conf:'B',src:S.f111,high:1,col:[]},
 'cup-hook':{f:X.cupHook,label:'Small brass hook',cls:['first','second'],conf:'B',src:S.f111,high:1,col:[]},
 'lamp-bracket':{f:X.lampBracket,label:'Wall plate for the portable lamp',cls:['first','second'],conf:'B',src:S.g79+'. Its use as a lamp holder is inferred',high:1,col:[]},
 'bell-push':{f:X.bell,label:'Bell push',cls:['first','second'],conf:'B',src:S.f111,high:1,col:[]},
 'switch-plate':{f:X.switches,label:'Switch plate with bell push',cls:['first','second'],conf:'B',src:S.sbt+': pushes mounted on one plate with the switches',high:1,col:[]},
 'socket-box':{f:X.socket,label:'Casing with socket for the portable lamp',cls:['first'],conf:'B',src:S.f111,high:1,col:[]},
 'ceiling-lamp':{f:p=>X.bulb(p),label:'Ceiling lamp, frosted globe on a white rose',cls:['first','second','third','crew'],conf:'B',src:S.g80,ceil:1,col:[],light:[0,0,-.36,24]},
 'sidelight-oblong':{f:p=>X.sidelight(p),label:'Oblong sidelight, inner frame and curtains',cls:['first'],conf:'D',src:S.none+'. Opening size from the list of the ship side openings, read from photographs and the Harland and Wolff profile',high:1,col:[]},
 'sidelight-round':{f:p=>X.sidelight(p,{w:1.17,h:1.17,round:1}),label:'Round sidelight, inner frame and curtains',cls:['second'],conf:'D',src:S.none,high:1,col:[]},
 'door-first':{hand:1,f:p=>X.doorLeaf(p,{kind:'first'}),label:'First class cabin door',cls:['first'],conf:'B',src:S.f111,door:1,col:[[0,2.17,-.125,0,0,6.3]]},
 'door-first-frame':{f:p=>X.doorFrame(p,{kind:'first'}),label:'Frame of the first class cabin door',cls:['first'],conf:'B',src:S.f111,col:[[-.05,0,-.21,0,0,6.35],[2.17,2.22,-.21,0,0,6.35],[0,2.17,-.21,0,6.3,6.35]]},
 'door-narrow':{hand:1,f:p=>X.doorLeaf(p,{kind:'narrow'}),label:'Narrow door between a cabin and its bath lobby',cls:['first'],conf:'D',src:S.f111+' for the type. Size inferred',door:1,col:[[0,1.86,-.125,0,0,6.3]]},
 'door-narrow-frame':{f:p=>X.doorFrame(p,{kind:'narrow',arch:.12}),label:'Frame of the narrow door',cls:['first'],conf:'D',src:S.f111+' for the type. Size inferred',col:[[-.05,0,-.21,0,0,6.35],[1.86,1.91,-.21,0,0,6.35],[0,1.86,-.21,0,6.3,6.35]]},

 // second class
 'berth-second':{f:L.berth2,hand:1,label:'Two tier mahogany berth',cls:['second'],conf:'B',src:S.g79+' and '+S.g80+'. Sizes scaled by eye',clear:1.6,col:[[0,6.25,0,2.15,0,1.75],[0,6.25,0,2.15,3.66,4.45],[6.08,6.25,2.0,2.15,1.75,5.6]],beds:2,note:'Two berths with mattress, bedding and pillow. The head is at the origin, the turned post at the foot.'},
 'berth-curtain':{f:L.curtain2,hand:1,label:'Berth curtains on a rod',cls:['second'],conf:'B',src:S.g79+' and '+S.g80,on:1,col:[],note:'Same origin as the two tier berth.'},
 'berth-second-short':{f:p=>p.at(q=>[q[0]*.92,q[1],q[2]],()=>L.berth2(p)),hand:1,label:'Two tier mahogany berth, short',cls:['second'],conf:'D',src:S.g79+' and '+S.g80+' for the form. The short length is inferred from rooms on the deck plan that hold their numbered berths only with it',clear:1.4,beds:2,col:[[0,5.75,0,2.15,0,1.75],[0,5.75,0,2.15,3.66,4.45],[5.59,5.75,2.0,2.15,1.75,5.6]]},
 'berth-curtain-short':{f:p=>p.at(q=>[q[0]*.92,q[1],q[2]],()=>L.curtain2(p)),hand:1,label:'Berth curtains on a rod, short',cls:['second'],conf:'D',src:S.g79+' and '+S.g80+' for the form',on:1,col:[]},
 'sofa-second':{f:L.sofa2,label:'Sofa in moquette with a mahogany back rail',cls:['second'],conf:'B',src:S.g79+'. Colours after the period colour print',clear:1.4,col:[[0,6,0,2.1,0,1.45],[0,6,0,.5,1.45,3.0]]},
 'half-partition':{f:L.dwarf,label:'Half height partition with mahogany cap',cls:['second'],conf:'B',src:S.g79,col:[[-.05,.18,0,2.25,0,4.44]]},
 'grab-handle':{f:L.grab,label:'Grab handle under a beam',cls:['second'],conf:'B',src:S.g80,ceil:1,col:[]},
 'jug-on-hook':{f:L.jug,label:'Hot water jug on its hook',cls:['second'],conf:'B',src:S.g80,high:1,col:[]},
 'towel-rail':{f:L.towel,label:'Towel rail with towel',cls:['first','second'],conf:'C',src:'Towel: '+S.g80+'. Rail inferred',high:1,col:[]},
 // third class and crew
 'berth-third':{f:p=>L.ironBunk(p,{m:'iron'}),hand:1,label:'Two tier metal berth, white',cls:['third'],conf:'D',src:S.third+'. Form inferred',clear:1.5,beds:2,col:[[0,6.2,0,2.0,0,1.7],[0,6.2,0,2.0,3.65,4.3]]},
 'berth-third-narrow':{f:p=>L.ironBunk(p,{m:'iron',w:1.83,L:6.0}),hand:1,label:'Two tier metal berth, white, narrow',cls:['third'],conf:'D',src:S.third+'. Form inferred. The narrow size is inferred from cabins that hold their numbered berths only with it',clear:1.4,beds:2,col:[[0,6.0,0,1.83,0,1.7],[0,6.0,0,1.83,3.65,4.3]]},
 'berth-third-short':{f:p=>L.ironBunk(p,{m:'iron',L:5.25}),hand:1,label:'Two tier metal berth, white, fitted between the walls',cls:['third'],conf:'D',src:S.third+'. Form inferred. Length inferred: the deck plan has rooms 5.5 to 5.8 ft wide with the door in the middle of the long side, which leaves the berths only the short walls',clear:1.4,beds:2,col:[[0,5.25,0,2.0,0,1.7],[0,5.25,0,2.0,3.65,4.3]]},
 'berth-crew':{f:p=>L.ironBunk(p,{m:'galv',H:5.5}),hand:1,label:'Two tier galvanised iron berth',cls:['crew'],conf:'D',src:S.sbg+'. Form inferred',clear:1.4,beds:2,col:[[0,6.2,0,2.0,0,1.7],[0,6.2,0,2.0,3.65,4.3]]},
 'berth-crew-narrow':{f:p=>L.ironBunk(p,{m:'galv',H:5.5,w:1.83,L:6.0}),hand:1,label:'Two tier galvanised iron berth, narrow',cls:['crew'],conf:'D',src:S.sbg+'. Form inferred. The narrow size is inferred from cabins that hold their numbered berths only with it',clear:1.4,beds:2,col:[[0,6.0,0,1.83,0,1.7],[0,6.0,0,1.83,3.65,4.3]]},
 'berth-crew-short':{f:p=>L.ironBunk(p,{m:'galv',H:5.5,L:5.25}),hand:1,label:'Two tier galvanised iron berth, fitted between the walls',cls:['crew'],conf:'D',src:S.sbg+'. Form inferred. Length inferred: the deck plan has rooms 5.5 to 5.8 ft wide with the door in the middle of the long side, which leaves the berths only the short walls',clear:1.4,beds:2,col:[[0,5.25,0,2.0,0,1.7],[0,5.25,0,2.0,3.65,4.3]]},
 'hook-rail':{f:L.hookRail,label:'Rail with four coat hooks',cls:['third','crew'],conf:'D',src:S.none,high:1,col:[]},
 'bench':{f:L.bench,label:'Plain bench',cls:['third','crew'],conf:'D',src:S.none,clear:1.0,col:[[0,3.5,0,1.24,0,1.44]]},
 'mirror-plain':{f:L.plainMirror,label:'Plain mirror with shelf',cls:['third','crew'],conf:'D',src:S.none,high:1,col:[[-.75,.75,0,.4,-.5,1.75]]},
 'wall-basin':{f:L.wallBasin,label:'Wall basin with two taps',cls:['third','crew'],conf:'D',src:'The third class record names wash basins in the after rooms. Form inferred',clear:1.6,col:[[-.88,.88,0,1.38,0,3.07]]},
 'crew-locker':{f:L.crewLocker,label:'Double locker',cls:['crew'],conf:'D',src:S.none,clear:1.4,col:[[-.03,2.31,0,1.3,0,6.16]]},
 'bulkhead-lamp':{f:L.bulkheadLamp,label:'Bulkhead lamp with guard',cls:['third','crew'],conf:'D',src:S.none,high:1,col:[],light:[0,.3,0,18]},
 // bathrooms
 'bath':{f:L.bath,hand:1,label:'Enamelled bath with standing taps',cls:['first','second'],conf:'D',src:S.f106+' for the outline: one round and one square end. Form inferred',clear:1.6,col:[[-.03,5.95,0,2.55,0,1.95]],note:'Round end at the origin, taps at the square end.'},
 'bath-short':{f:p=>p.at(q=>[q[0]*.87,q[1],q[2]],()=>L.bath(p)),hand:1,label:'Enamelled bath, short',cls:['first','second'],conf:'D',src:S.f106+' for the outline. The short length is inferred from bathrooms under 6 ft on the deck plan',clear:1.5,col:[[-.03,5.18,0,2.55,0,1.95]]},
 'wc':{f:L.wc,label:'Water closet with high cistern',cls:['first','second','third','crew'],conf:'D',src:S.none,clear:1.4,col:[[-.7,.7,0,1.95,0,1.5],[-.9,.9,0,.8,5.35,6.82]]},
 'basin-marble':{f:L.basinTable,label:'Marble wash basin on nickel legs',cls:['first'],conf:'D',src:S.none,clear:1.6,col:[[-1.15,1.15,0,1.55,0,2.62],[-1.15,1.15,0,.07,2.62,3.32]]},
 'mirror-bath':{f:L.bathMirror,label:'Nickel framed mirror with glass shelf',cls:['first','second'],conf:'D',src:S.none,high:1,col:[]},
 // suite bedroom
 'bed-suite':{f:L.brassBed,hand:1,label:'White metal bed with dark finials',cls:['first'],conf:'A',src:S.h1728+'. Sizes scaled by eye',clear:1.6,beds:1,col:[[0,6.5,0,4,0,2.1],[0,.2,0,4,2.1,3.8],[6.3,6.5,0,4,2.1,3.1]]},
 'chair-suite':{f:p=>L.suiteChair(p),label:'Dark chair with silk seat',cls:['first'],conf:'A',src:S.h1728,free:1,col:[[-.75,.75,-.95,.8,0,1.6],[-.7,.7,-1,-.65,1.6,2.95]]},
 'armchair-suite':{f:L.suiteArm,label:'Dark armchair with silk seat',cls:['first'],conf:'A',src:S.h1728,free:1,col:[[-.85,.85,-.95,.8,0,1.6],[-.85,.85,-1,-.65,1.6,2.95]]},
 'sofa-suite':{f:L.suiteSofa,label:'Sofa with two loose cushions',cls:['first'],conf:'A',src:S.h1728,clear:1.5,col:[[0,5.4,0,2.24,0,1.52],[0,5.4,0,.5,1.52,2.98]]},
 'bracket-twin':{f:L.twinBracket,label:'Twin wall lamp with pleated shades',cls:['first'],conf:'A',src:S.h1728,high:1,col:[],light:[0,.5,0,16]},
 'ceiling-bowl':{f:L.ceilingBowl,label:'Cut glass ceiling bowl',cls:['first'],conf:'A',src:S.h1728,ceil:1,col:[],light:[0,0,-.9,36]},
 // doors for the 2.25 ft by 6.5 ft openings of the plain ship, wall 0.25 ft thick
 'door-second':{hand:1,f:p=>X.doorLeaf(p,{kind:'second',slot:0}),label:'Second class cabin door',cls:['second'],conf:'D',src:S.none+' for the leaf. Panelled white doors: '+S.f111,door:1,col:[[0,2,-.115,0,0,6.2]]},
 'door-third':{hand:1,f:p=>X.doorLeaf(p,{kind:'third',m:'white',slot:0}),label:'Third class and crew door',cls:['third','crew'],conf:'D',src:S.none,door:1,col:[[0,2,-.11,0,0,6.1]]},
 'door-bath':{hand:1,f:p=>X.doorLeaf(p,{kind:'bath',slot:0}),label:'Bathroom door',cls:['first','second'],conf:'D',src:S.none,door:1,col:[[0,2,-.125,0,0,6.3]]},
 ...Object.fromEntries([['first','First class'],['second','Second class'],['third','Third class and crew'],['bath','Bathroom'],['narrow','Narrow']].flatMap(([k,l])=>[2,2.25,2.5,3].filter(W=>W>X.DOOR[k].w+.07).map(W=>{const {w,h}=X.DOOR[k];return ['door-'+k+'-casing'+(W===2.25?'':'-'+W*100),{f:p=>X.doorFrame(p,{kind:k,T:.25,fill:[W,6.5],m:k==='third'?'white':'enamel'}),label:l+' door frame for a '+W+' ft opening',cls:['first','second','third','crew'],conf:'D',src:'Opening of the plain ship model. Mouldings: '+S.f111,col:[[-(W-w)/2,0,-.25,0,0,6.5],[w,(W+w)/2,-.25,0,0,6.5],[0,w,-.25,0,h,6.5]]}];}))),
 'sidelight-plain':{f:p=>X.sidelight(p,{w:1.17,h:1.17,round:1,curtain:0,m:'white'}),label:'Round sidelight, inner frame',cls:['third','crew'],conf:'D',src:S.none,high:1,col:[]},
};
for(const [k,v] of Object.entries(P))if(v.hand)P[k+'-m']={...v,hand:0,mirror:k,label:v.label+', other hand',col:v.col.map(b=>[-b[1],-b[0],...b.slice(2)])};
const cache=new Map();
export function make(id,li=0){const k=id+li;if(cache.has(k))return cache.get(k);const d=P[id];if(!d)throw Error('no part '+id);let M;if(d.mirror)M=mirrorMesh(make(d.mirror,li));else{const p=new Part(li);d.f(p);M=p.mesh();}cache.set(k,M);return M;}
// numbered door leaves are made on demand
const join=(A,B)=>{const parts={...A.parts};for(const [k,b] of Object.entries(B.parts)){const a=parts[k];if(!a){parts[k]=b;continue;}const n=a.pos.length/3;parts[k]={pos:a.pos.concat(b.pos),nor:a.nor.concat(b.nor),uv:a.uv.concat(b.uv),idx:a.idx.concat(b.idx.map(i=>i+n))};}return {parts,tris:A.tris+B.tris};};
export function numbered(kind,str,li=0,mir=0){const k='leaf '+kind+str+li+mir;if(cache.has(k))return cache.get(k);const p=new Part(li),n=new Part(li),{w,t}=X.DOOR[kind];X.doorLeaf(p,{kind,slot:0});n.at(q=>[(mir?-1:1)*w/2-q[0],-t-q[1],q[2]],()=>X.number(n,str,0,5.35));let M=p.mesh();if(mir)M=mirrorMesh(M);M=join(M,n.mesh());cache.set(k,M);return M;}
export const colMesh=id=>{const k='col'+id;if(!cache.has(k))cache.set(k,boxMesh(P[id].col));return cache.get(k);};
