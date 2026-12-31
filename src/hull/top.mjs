// SPDX-License-Identifier: GPL-3.0-or-later
import { rigging } from './rigging.mjs';
// Boat Deck fittings and everything above: funnels, whistles, masts, rigging, aerial, boats, davits, benches. Feet, x aft of the stem, y to starboard, z above base. Owner: top.
import { Z, tube, rod, lathe, beam, obox, sub, norm } from './kit.mjs';
import { Mesh } from '../lib/panel.js';
import { SP, P3, rakeAt, tools, winches, benches } from './gearlib.mjs';
import { build as roofs } from './roofs.mjs';
import { build as boats } from './boats.mjs';
import { V, PUB } from './local.mjs';
const $water = V.water?.v;
// The hull thread's Boat Deck aft edge is X 682 (ruled 31 December, three photographs), so the after bench and ring move 6 ft.
const HULL682 = 6;
export const FUNNELS = [245.6, 363, 481.4, 597.9];
// Three independent outer minus inner contrasts give .89, .93 and 1.05 ft.
// Centres, not the high points. See parts/exterior-top/heights.csv.
export const RIM_Z = [164, 165, 165, 164];
export const funnelF = i => Object.assign(rakeAt(FUNNELS[i], Z('boat', FUNNELS[i])), { rimZ: RIM_Z[i] });
const LK = Math.hypot(1, 1 / 6), A = 12.25, B = 9.5;
export function build(K) {
  const { F, L, C, n, G } = tools(K);
  // ==== funnels
  // Shipbuilder fig. 47. Local z runs up the raked axis. The casing meets the roof on a horizontal cut.
  const RF='Read, Titanic’s Funnels, Exterior Details', WP='Read, Water Pipes on Titanic',
    black='black paint', buff='buff', tau=2*Math.PI;
  FUNNELS.forEach((x0,i)=>{
    const f=funnelF(i), z0=Z('boat',x0), top=(f.rimZ-z0)*LK, col=top-18.5, cut=col-5/24;
    const k=n(60,20,60), ry=B/A, h=[8.3,9.8,9.65,9.85][i];
    const part=(tag,c,src,title)=>G(x0,'boat',tag+'-'+(i+1),c,src,title+' '+(i+1));
    const M=part('funnel','C',SP+' fig 47 Olympic, section B. Rim centre height C, see parts/exterior-top/heights.csv','funnel');
    if(F){
      const node=K.map.get(K.id(x0,'boat')+'|funnel-'+(i+1)+'|C');
      node.extras.evidence={section:{conf:'B',feet:[2*A,2*B],src:'Shipbuilder 1911 fig 47'},rimHeight:{conf:'C',feet:f.rimZ,src:'parts/exterior-top/heights.csv'}};
    }
    const foot=(x,y)=>{
      let t=h*LK+x/6;
      for(let j=0;j<3;j++)t=(Z('boat',f([x,y,t])[0],y)+h-z0)*LK+x/6;
      return t;
    };
    // Two rings at the foot of the shell. A single tilted ring would project through the roof.
    function skin(mesh,m,r,lo,hi){
      const ids=[];
      for(let j=0;j<=k;j++){
        const a=tau*j/k, x=r*Math.cos(a), y=r*ry*Math.sin(a), t=foot(x,y);
        const normal=sub(f(norm([Math.cos(a),Math.sin(a)/ry,0])),f([0,0,0]));
        const q=[t+lo,typeof hi==='number'?hi:hi(t)].map(z=>mesh.vert(m,f([x,y,z]),normal,[a*r*.3,z*.3]));
        if(j){const [u,v]=ids[j-1];mesh.tri(m,u,q[0],q[1]);mesh.tri(m,u,q[1],v);}
        ids.push(q);
      }
    }
    skin(M,C?'w':buff,A,-.06,C?22:cut);
    if(C)return;
    const ring=(m,profile)=>lathe(M,m,profile,k,f,ry);
    ring(black,[[A,cut],[A,top]]);
    ring(black,[[A,top],[A-.12,top]]);
    ring(black,[[A-.12,top],[A-.12,top-12]]);
    ring(black,[[A-.12,top-12],[0,top-12]]);
    if(F){
      skin(M,black,A+.32,-.055,t=>t+.12);
      skin(M,black,A+.036,.1,t=>t+.46);
      const flange=(j,r)=>{const a=tau*j/k,x=r*Math.cos(a),y=r*ry*Math.sin(a);return f([x,y,foot(x,y)+.12]);};
      for(let j=0;j<k;j++)
        M.quad(black,[flange(j,A),flange(j,A+.32),flange(j+1,A+.32),flange(j+1,A)]);
      // Figs 2,7. The lower flat bar carries a 3.5 inch half round.
      for(const [z,b] of [[col,5/24],[top-1.10,7.5/24]]){
        ring(black,[[A,z-b],[A+1/32,z-b],[A+1/32,z+b],[A,z+b]]);
      }
      ring(black,Array.from({length:9},(_,j)=>[A+1/32+3.5/24*Math.sin(j*Math.PI/8),col-3.5/24*Math.cos(j*Math.PI/8)]));
      // Figs 7 and 8. Locations are shared with the painter's falls in rigging.mjs.
      const J=part('sheaves','D',RF+' figs 7 and 8. Ten brackets, exact centres inferred','painter sheaves');
      for(const s of [-1,1]) for(const deg of [30,60,90,120,150]){
        const a=deg*Math.PI/180, ca=Math.cos(a),sa=s*Math.sin(a);
        const at=(d,u,z)=>f([(A+d)*ca-u*sa,(B+d)*sa+u*ca,top-1.10+z]);
        for(const t of [-.135,.135])for(const z of [-.23,.23])rod(J,black,at(.01,t,z),at(.32,t,0),.043,5);
        rod(J,black,at(.32,-.10,0),at(.32,.10,0),.22,10,1);
        rod(J,black,at(.32,-.18,0),at(.32,.18,0),.055,6,1);
      }
      // The lap lines stand in for the rivet rows in full detail.
      const D=part('funnel-plates','D',RF+' figs 1 and 9. Spacing from Olympic photograph, no individual rivet heads','plate lines');
      for(const d of [10.6,21.2,31.8,42.4,53])
        lathe(D,d<18.5?black:buff,[[A,top-d-.07],[A+.027,top-d-.048],[A+.027,top-d+.048],[A,top-d+.07]],k,f,ry);
      for(let j=0;j<15;j++){
        const a=tau*j/15,x=A*Math.cos(a),y=B*Math.sin(a);
        for(const [m,l,u] of [[buff,foot(x,y)+.46,cut],[black,cut,top-.06]])
          rod(D,m,f([x,y,l]),f([x,y,u]),.022,4);
      }
      const cap=part('funnel-cap','D',RF+' figs 17 and 18. Openings scaled against outer rim','uptake cap');
      const crossbar=(x,y0,y1)=>obox(cap,black,f,x-.07,x+.07,y0,y1,top-.47,top-.32);
      if(i<3){
        lathe(cap,black,[[9.7,top-12],[9.7,top-.55],[9.58,top-.55],[9.58,top-12]],k,f,7.1/9.7);
        for(const x of [-4.5,0,4.5]){const b=B*Math.sqrt(1-(x/A)**2);crossbar(x,-b,b);}
      }else{
        // Fig 18. The two rectangular wells, square flue, and both round openings are cut out.
        const level=top-.60,lo=x=>-7.55*Math.sqrt(Math.max(0,1-(x/10.45)**2));
        const holes=[[-3.4,0,1.76],[8.25,-.9,.38]].map(([x,y,r])=>({x,y,r}));
        const edges=[-6.9,-5.7,-1.15,1.1,4.3,5.9,7.3];
        const circ=(o,x)=>Math.sqrt(Math.max(0,o.r**2-(x-o.x)**2));
        const cuts=[...edges,10.45,...holes.flatMap(o=>Array.from({length:13},(_,j)=>o.x+o.r*Math.cos(Math.PI*j/12))),
          ...Array.from({length:48},(_,j)=>-6.9+j*17.35/48)].sort((a,b)=>a-b);
        for(let j=1;j<cuts.length;j++){
          const a=cuts[j-1],b=cuts[j],x=(a+b)/2;
          if(b-a<1e-5)continue;
          const bands=[lo];
          if(x>1.1&&x<4.3)bands.push(()=>-5.22,()=>-1.05,()=>1.05,()=>5.22);
          if(x>5.9&&x<7.3)bands.push(()=>-.72,()=>.72);
          for(const o of holes)if(Math.abs(o.x-x)<o.r)bands.push(u=>o.y-circ(o,u),u=>o.y+circ(o,u));
          bands.push(u=>-lo(u));
          for(let l=0;l<bands.length;l+=2){
            const low=bands[l],high=bands[l+1];
            const q=[[a,low(a)],[b,low(b)],[b,high(b)],[a,high(a)]];
            cap.quad(black,q.filter(([u,v],k)=>!k||Math.hypot(u-q[k-1][0],v-q[k-1][1])>1e-6).map(([u,v])=>f([u,v,level])));
          }
        }
        for(const o of holes)lathe(cap,black,[[o.r+.06,level-.06],[o.r+.06,level+.12],[o.r,level+.12],[o.r,level-5]],24,([x,y,z])=>f([x+o.x,y+o.y,z]));
        for(const x of [-6.9,-5.7,-2.5,3.8,6.35]){
          const b=B*Math.sqrt(1-(x/A)**2);
          if(x<-5)crossbar(x,-b,b);
          else{crossbar(x,-b,lo(x)+.1);crossbar(x,-lo(x)-.1,b);}
        }
      }
    }
    // Read figs 12 to 14. Uprights meet the platform built by rigging.
    const S=part('funnel-escape','C',RF+' fig 14. Pipe diameters are approximate','steam escapes');
    for(const [x,r] of [[-13.85,17/24],[13.85,15/24],[-15.85,.21]]){
      const t=foot(x,0)-.025, escape=x!==-15.85, end=escape?top-9:col;
      const loc=([a,b,c])=>f([x+a,b,c]);
      lathe(S,buff,[[r,t],[r,Math.min(end,cut)]],n(14,6),loc);
      if(escape){
        lathe(S,black,[[r,cut],[r,end],[r-.06,end],[r-.06,end-1.35],[0,end-1.35]],n(14,6),loc);
      }else lathe(S,black,[[r,cut],[r,col]],n(10,4),loc);
      // Forecastle photograph, 5 April: on funnel 1 the thin pipe is dark for its whole height.
      if(!escape&&!i)lathe(S,black,[[r+.012,t],[r+.012,cut]],n(10,4),loc);
      if(F){
        for(const d of [11.25,21.6,32.4,43.2,54]){
          if(top-d>end)continue;
          const l=top-d;
          lathe(S,l>cut?black:buff,[[r,l-.085],[r+.08,l-.085],[r+.08,l+.085],[r,l+.085]],12,loc);
          if(l<cut)rod(S,buff,f([x,0,l]),f([Math.sign(x)*(escape?A-.05:13.85),0,l]),.095,5);
        }
      }
    }
    const ladder=part('funnel-ladder','D',RF+' fig 12, F34 and BC. Return and straight axis from fig 12. Width and offsets around the escape inferred','ladder on funnel');
    const railX=-17.45, lp=(y,z,x=railX)=>f([x,y,z]);
    for(const y of [-.75,.75]){
      const lt=foot(railX,y);
      const lr=i?.075:.042;
      rod(ladder,buff,lp(y,lt-.02),lp(y,col),lr,n(6,4));
      // Read fig 12. The curve rises to 4.50 ft above the lower band.
      // Ease each rail out .075 ft around the 17 inch steam escape.
      const steps=F?8:4, hook=[lp(y,col)];
      for(let j=0;j<=steps;j++){
        const a=j*Math.PI/(2*steps);
        hook.push(lp(y*(1+.1*j/steps),col+1.5+3*Math.sin(a),railX+3*(1-Math.cos(a))));
      }
      hook.push(lp(y*1.1,col+4.5,F?-12.14:-12.02));
      tube(ladder,black,hook,lr,n(6,4));
      if(F)for(const d of [23,34,45,56])rod(ladder,buff,lp(y,top-d),lp(y*.6,top-d,-13.85),.06,5);
    }
    if(F)for(let t=col-.4;t>foot(railX,.75);t-=1.03)rod(ladder,buff,lp(-.75,t),lp(.75,t),i?.049:.028,5);
    if(!i){
      // titanic-s-forecastle.jpg, 5 April 1912, camera forecastle-ends-3. Funnel 1 only.
      const FP='Forecastle photograph, 5 April 1912, camera forecastle-ends-3. Depth from the pipe positions';
      const hung=part('funnel-plates','C',FP,'plates below the whistle platform, funnel');
      for(const [a,b] of [[.35,2.35],[-3,-1]])obox(hung,buff,f,-17.39,-17.33,a,b,44.5,49.6);
      const stay=part('funnel-braces','C',FP,'diamond braces of the steam pipe, funnel');
      const shell=y=>-A*Math.sqrt(1-(y/B)**2);
      for(const [hi,tip,lo] of [[35.8,36.4,32.2],[21.4,21.9,17.9]])for(const y of [-2.8,2.8])
        for(const t of [hi,lo])rod(stay,black,f([-15.85,0,t]),f([shell(y)+.03,y,tip]),.055,n(6,4));
    }
    // Water pipes, only in the local ship. The routes come from local-values.json.
    if(!PUB){
    const water=part('water','D',WP+' figs 5 to 22. Proposed routing. See parts/exterior-top/inventory.md','water pipes on funnel');
    const xp=(e,y,d)=>e*(A*Math.sqrt(1-(y/B)**2)+d);
    const bend=(e,y,r,d,z,b)=> {
      const t=(z-z0)*LK+xp(e,y,d)/$water[0], l=n($water[1],$water[2]);
      const arc=Array.from({length:l+1},(_,j)=>{
        const a=j/l*Math.PI,v=y-b*Math.cos(a);
        return [xp(e,v,d),v,t-b*(1-Math.sin(a))];
      });
      const ends=arc.filter((p,j)=>j===0||j===l);
      return {arc,ends,t};
    };
    const clamp=(a,b,t,r)=>{
      if(!F)return;
      rod(water,buff,f([a,b,t-$water[3]]),f([a,b,t+$water[3]]),r+$water[4],$water[5],1);
      rod(water,buff,f([a,b,t]),f([xp(Math.sign(a),b,-$water[6]),b,t]),$water[7],$water[2]);
    };
    function loop(e,y,r,d,z,b,links){
      const {arc,ends,t}=bend(e,y,r,d,z,b), coords=arc.map(f);
      for(const [j,[x,v,u]] of ends.entries()){
        const base=foot(x,v),join=links?.[j];
        const pts=[];
        if(join){
          
          const [yt,up]=join, q=$water[8]+up, mid=f([x,v,(q-z0)*LK+x/$water[0]]);
          
          // Stagger the red and green runs vertically at their crossing.
          // The first segment mates to the roofs.mjs ring, including its tangent.
          const start=[$water[9],yt,$water[8]], a=[$water[10],yt,$water[8]], b=[mid[0]-$water[11],v,q-$water[12]];
          const rise=r===$water[13]?$water[14]:yt===-$water[15]?$water[16]:yt===-$water[17]?$water[18]:0;
          const curve=Array.from({length:$water[19]},(_,k)=>{
            const t=k/$water[20],u=1-t,w=$water[20]*t*t*u*u;
            const p=start.map((x,j)=>u**$water[21]*x+$water[21]*u*u*t*a[j]+$water[21]*u*t*t*b[j]+t**$water[21]*mid[j]);
            p[2]+=rise*w;
            if(yt===-$water[17])p[0]-=$water[22]*w;
            if(yt===-$water[15])p[0]+=$water[23]*w;
            if(yt===$water[17])p[0]-=$water[24]*w*u**$water[25]*$water[2];
            if(yt===$water[15])p[0]-=$water[26]*w*u**$water[25]*$water[2];
            return p;
          });
          curve[1]=[$water[27],yt,$water[8]];
          tube(water,'white paint',curve,r,n($water[5],$water[25]));
          pts.push(mid);
        }else pts.push(f([x,v,base-$water[28]]));
        if(j)coords.push(...pts);else coords.unshift(...pts);
        for(const a of [base+$water[29],base+$water[30],t-b-$water[31]])if(a>base+1&&a<u-$water[32])clamp(x,v,a,r);
      }
      tube(water,buff,coords,r,n($water[5],$water[2]));
    }
    function overflow(e,y,z,twice=false,link=false){
      const sign=Math.sign(y),r=$water[33],d=$water[34],t=(z-z0)*LK+xp(e,y,d)/$water[0];
      const pos=(u,v)=>[xp(e,u,d),u,v],v=y-sign*$water[35];
      const xyz=(y,t)=>f(pos(y,t)),base=foot(xp(e,y,d),y);
      const p=[xyz(y,base-$water[36])];
      for(let j=0;j<=$water[37];j++){
        const a=j*Math.PI/$water[37];
        p.push(xyz(y-sign*$water[38]*(1-Math.cos(a)),t+$water[38]*Math.sin(a)));
      }
      p.push(xyz(v,t-$water[39]));
      tube(water,buff,p,r,n($water[37],$water[25]));
      const drain=y-sign*$water[40],low=link?($water[8]-z0)*LK+xp(e,drain,d)/$water[0]:base-$water[36];
      const run=[xyz(v,t-$water[41]),xyz(v,t-$water[42]),xyz(drain,t-$water[43]),xyz(drain,low)];
      tube(water,buff,run,$water[23],n($water[37],$water[25]));
      if(link)tube(water,'white paint',[[$water[9],-$water[44],$water[8]],[$water[45],-$water[44],$water[8]],[$water[46],-$water[47],$water[48]],[$water[49],-$water[50],$water[51]],[$water[52],-$water[53],$water[54]],[$water[55],-$water[56],$water[54]],[$water[57],$water[43],$water[54]],[$water[58],$water[59],$water[60]],run.at(-1)],$water[39],n($water[5],$water[25]));
      if(link){
        
        
        tube(water,'white paint',[[$water[9],$water[61],$water[8]],[$water[27],$water[61],$water[8]],
          [$water[62],$water[44],$water[63]],[$water[64],$water[65],$water[66]],[$water[67],$water[53],$water[68]],
          [$water[69],$water[70],$water[68]],[$water[71],$water[72],$water[73]],[$water[74],$water[75],$water[76]],
          xyz(y,($water[77]-z0)*LK+xp(e,y,d)/$water[0])],$water[78],n($water[5],$water[25]));
      }
      if(twice){
        const y2=y+sign*$water[79];
        rod(water,buff,xyz(y2,base-$water[36]),xyz(y2,t-$water[32]),$water[80],n($water[37],$water[25]),1);
      }
      if(F){
        lathe(water,buff,[[$water[81],t-$water[82]],[$water[83],t-$water[84]],[$water[83],t-$water[41]],[$water[85],t-$water[41]],[$water[86],t-$water[87]]],$water[5],
          ([a,b,c])=>f([xp(e,v,d)+a,b+v,c]));
        for(const l of [base+$water[88],base+$water[89],t-$water[90]])clamp(xp(e,y,d),y,l,$water[11]);
      }
    }
    if(i===0){
      loop(-1,$water[91],$water[83],$water[92],$water[93],$water[94]);
      // Forecastle photograph: the bend is dark on top, a second straight pipe stands
      // beside it on the outboard side, and dark clamps cross the three legs.
      tube(water,black,bend(-1,$water[91],$water[83],$water[92],$water[93],$water[94]).arc.map(f),$water[13],n($water[5],$water[25]));
      { const y=$water[95],x=xp(-1,y,$water[92]),t0=foot(x,y)-$water[28],t1=$water[96];
        rod(water,buff,f([x,y,t0]),f([x,y,t1-$water[82]]),$water[97],n($water[37],$water[25]));rod(water,black,f([x,y,t1-$water[82]]),f([x,y,t1]),$water[98],n($water[37],$water[25]),1);
        if(F)for(const v of [$water[99],$water[100],$water[95]]){const a=xp(-1,v,$water[92]);rod(water,black,f([a,v,$water[101]]),f([a,v,$water[102]]),$water[103],$water[5],1);
          rod(water,black,f([a,v,$water[104]]),f([xp(-1,v,-$water[6]),v,$water[104]]),$water[6],$water[2]);}
      }
      overflow(-1,-$water[105],$water[106],true);
      loop(1,$water[107],$water[41],$water[14],$water[108],$water[109]);
      overflow(1,-$water[110],$water[111],true);
    }else if(i===1||i===2)overflow(-1,$water[105],$water[112]);
    if(i===2){
      for(const s of [-1,1]){
        const to=(y,u)=>[y*s,u];
        // Red and green on Read's drawing. The offside leg enters the casing.
        let green=[null,to($water[113],0)],red=[to($water[114],$water[115]),null];
        if(s<0){green.reverse();red.reverse();}
        loop(1,$water[0]*s,$water[116],$water[117],$water[118],$water[119],green);
        loop(1,$water[0]*s,$water[13],$water[117],$water[120],$water[121],red);
      }
      loop(1,-$water[122],$water[123],$water[124],$water[125],$water[119],[[-$water[17],$water[126]],[$water[17],$water[127]]]);
      loop(1,-$water[122],$water[123],$water[128],$water[129],$water[130],[[-$water[15],$water[131]],[$water[15],$water[132]]]);
      
      // legs and enter the casing. Their depth behind the other pipes is D.
      function branch(y,d,side,z,v,cross){
        const at=(u,h,gap)=>{const a=xp(1,u,gap);return f([a,u,(h-z0)*LK+a/$water[0]]);};
        const b=v-side*$water[133];
        const path=[at(y,z,d),at(b,z,$water[124]),at(v-side*$water[134],z-$water[134],$water[135]),
          at(v,z-$water[133],$water[136]),at(v,z-$water[82],$water[136]),at(v,cross+$water[137],$water[103]),
          at(v,cross+$water[79],$water[103]),at(v+$water[23],cross,$water[103]),at(v+$water[138],cross-$water[79],$water[103])];
        const end=side<0?$water[122]:$water[139],low=side<0?$water[140]:$water[141];
        for(let j=1;j<=$water[114];j++){
          const t=j/$water[114];
          path.push(at(v+$water[138]+(end-v-$water[142])*t,(cross-$water[79])*(1-t)+(low+$water[79])*t,$water[103]));
        }
        const u=end+$water[79],x=xp(1,u,$water[130]);
        path.push(at(end,low,$water[116]),at(end,low-$water[133],$water[143]),at(end,$water[144],$water[92]),
          at(u,$water[145],$water[130]),f([x,u,foot(x,u)-$water[28]]));
        tube(water,buff,path,path.map((_,j)=>j<$water[2]?$water[146]:$water[78]),n($water[5],$water[2]));
        if(F)for(const j of [$water[25],$water[2]]){
          const [a,b,c]=path[j];
          clamp((a-x0-(c-z0)/$water[0])/LK,b,((a-x0)/$water[0]+c-z0)/LK,j===$water[25]?$water[146]:$water[78]);
        }
      }
      branch(-$water[147],$water[124],-1,$water[148],-$water[149],$water[150]);
      branch(-$water[151],$water[128],1,$water[152],-$water[75],$water[153]);
      overflow(1,$water[154],$water[155],false,true);
    }
    if(i===3)overflow(1,$water[156],$water[157]);
    }
  });
  rigging(K, FUNNELS, funnelF, A, B);
  // ==== boats, davits, falls
  boats(K);
  // Plate III, sheet p317. Four electric boat winches, British inquiry 19833.
  const {eW}=winches(K);
  // Drive shaft joins both warping ends to the drum. The base follows the deck.
  if(!C)rod(eW,black,[-.6,-2.3,2],[-.6,2.3,2],.18,n(12,6));
  for(const s of [-1,1])for(const [x,y,rz] of [[302.5,29.7*s,Math.PI/2],[546.5,15*s,0]]){
    const base=new Mesh(), z=Z('boat',x,y);
    // r8b: over the edge of the raised roof both Barker prints show only a small dark box between the ladder rails, no drum. Drawn lower, with that box.
    const aft=x>400,low=h=>aft&&h>.5?.5+(h-.5)*.68:h, B0=-1.65*s;
    const body=new Mesh(); body.add(eW); if(aft)body.box(C?'w':'black paint',-.9,.9,B0-1,B0+1,.5,4.84);
    base.add(body,([a,b,h])=>{
      const dx=a*Math.cos(rz)-b*Math.sin(rz),dy=b*Math.cos(rz)+a*Math.sin(rz);
      return [a,b,h===0?Z('boat',x+dx,y+dy)-z:low(h)];
    });
    K.put(base,[x,y,z],{d:'boat',g:'deck-gear',conf:'D',src:P3+' and British inquiry Q19833. Clearance estimated',label:'electric boat winch',rz});
  }
  roofs(K);
  // Barker and Browne, 11 April. Do not copy movable furniture into the Southampton state.
  if(globalThis.process?.env?.BOAT1==='sailing')return;
  const dated='Barker, titanic-portside-second-class-boat-deck and boat-deck-of-titanic. Browne, aft-a-deck-titanic. 11 April, estimated station.';
  // Browne, aft-a-deck-titanic, columns 1000 to 1080. The near end of
  // the side rail obscures the ring. Its purpose cannot be read in the print.
  if(!C){
    const x=686.54-HULL682, y=33.31, z=Z('boat',x,32.7);
    const ring=K.m(x,'boat','after-ring','D',dated,'suspended after ring');
    const arc=Array.from({length:n(33,13)},(_,i)=>{
      const a=i*tau/n(32,12);
      return [x+1.08*Math.sin(a),y,z-.6+1.08*Math.cos(a)];
    });
    tube(ring,'white paint',arc,.162,n(8,4));
    for(const s of [-1,1]){
      const eye=[x+.5*s,32.78,z+3.99];
      rod(ring,'rope',eye,[x+.64*s,y,z+.27],.039,n(6,3),1);
    }
  }
  const {bench}=benches(K);
  const seat=new Mesh();
  seat.add(bench);
  for(const [x,y,rz] of [[645.2,-11.99,0],[638.48,22.72,Math.PI/2],[686.16-HULL682,12,-Math.PI/2]]){
    const fitted=new Mesh(), z=Z('boat',x,y);
    fitted.add(seat,([a,b,h])=>{
      const dx=a*Math.cos(rz)-b*Math.sin(rz),dy=b*Math.cos(rz)+a*Math.sin(rz);
      return [a,b,h+(Z('boat',x+dx,y+dy)-z+(F?.029:0))*Math.max(0,1-h)];
    });
    K.put(fitted,[x,y,z],{d:'boat',g:'bench',label:'deck bench',src:dated,conf:'D',rz});
  }
  // Barker, starboard view (camera starboard-boat-deck): a white tank on a plinth with a pipe, at the left edge. One photograph, size D.
  { const M=K.m(641,'boat','after-tank','D','boat-deck-of-titanic, one photograph. Depth and inboard side inferred','white tank'), m=K.coll?'w':'white paint';
    const z=Z('boat',640.8,11);
    // r8b: corners read with parts/exterior-top/r8b/cam.json. After face X 642.9, starboard side Y 12.2, underside .67 ft up, foot set back. It stands against the house wall.
    M.box(m,640.9,642.45,9.82,12.05,z-.04,z+.67); M.box(m,640.5,642.9,9.82,12.2,z+.67,z+4.12); M.box(m,640.4,643,9.82,12.3,z+4.12,z+4.22); M.box(m,640.32,643.08,9.82,12.38,z+4.22,z+4.35);
    if(!K.coll){tube(M,'white paint',[[642.88,11,z+2.68],[643.02,11,z+2.62],[643.02,11,z+1],[643.12,10.78,z+.62],[643.12,10.72,z+.4],[643.12,10.72,z-.02]],.095,n(8,5)); if(F)M.box(m,642.9,643.05,10.86,11.14,z+1.3,z+1.36);} }
  // r8c: against the after wall of the casing. Plate III calls the room behind it the deck chair store. Outline and height from both Barker prints, depth inferred.
  { const m=K.coll?'w':'dark frame', b=Z('boat',617,1)+2.71, SB='boat-deck-of-titanic and titanic-portside-second-class-boat-deck. ', X0=616.25, X1=617.7;
    const M=K.m(617,'boat','covered-stack','B',SB+'Dark covered stack with an uneven top. Contents not visible, probably deck chairs. Depth inferred','covered stack');
    // Top line [y, height over the raised roof], .1 ft taken off the starboard readings, the error of that print at this distance. Sides read at the casing wall
    const P=K.coll||L?[[-1.9,4.1],[3.87,4.1]]:[[-1.9,4.1],[-1.1,4.25],[-.65,4.2],[-.5,4],[.3,4.1],[.9,4.15],[1.1,4.05],[1.46,4.05],[1.48,4.35],[1.78,4.35],[1.8,4.05],[2.58,4.05],[2.6,4.25],[2.92,4.25],[2.94,4],[3.2,4.05],[3.87,4.05]];
    const fold=i=>K.full?.07*(i%2?1:-1):0, sl=y=>y>3.8?.09:0;
    for(let i=0;i+1<P.length;i++){ const [y,h]=P[i],[v,k]=P[i+1],a=X1+fold(i),c=X1+fold(i+1);
      M.quad(m,[[a,y,b-.03],[c,v+sl(v),b-.03],[c,v,b+k],[a,y,b+h]]); M.quad(m,[[X0,y,b+h],[a,y,b+h],[c,v,b+k],[X0,v,b+k]]); if(!L)M.quad(m,[[X0,v+sl(v),b-.03],[X0,y,b-.03],[X0,y,b+h],[X0,v,b+k]]); }
    const [y,h]=P[0],[v,k]=P.at(-1),a=X1+fold(0),c=X1+fold(P.length-1);
    M.quad(m,[[X0,y,b-.03],[a,y,b-.03],[a,y,b+h],[X0,y,b+h]]); M.quad(m,[[c,v+sl(v),b-.03],[X0,v+sl(v),b-.03],[X0,v,b+k],[c,v,b+k]]);
    const N=K.m(617,'boat','stack-table','B','boat-deck-of-titanic. Table or box beside the stack, thin top. Depth and use inferred','table or box beside the stack');
    N.box(m,X0+.1,X1-.1,4.05,5.84,b-.03,b+2.29); N.box(m,X0,X1,4,6.06,b+2.29,b+2.42); }
  // Five exposed folded chair backs in the port view. Hidden rows cannot be counted.
  const chair=new Mesh(),teak='teak',at=([x,y,z])=>[x-.17*z,y,z+(.01*x+.009*y)*Math.max(0,1-z)];
  const slat=(x,y,b,w,h)=>obox(chair,teak,at,x,x+.075,y-w/2,y+w/2,b,b+h);
  if(C)chair.box('w',-.85,.06,-.79,.79,0,3.54);
  else if(L)obox(chair,teak,at,-.34,.04,-.76,.76,0,3.54);
  else{
    for(const s of [-1,1]){
      slat(-.08,.72*s,0,.112,3.49);
      slat(-.34,.68*s,0,.1,3.36);
      beam(chair,teak,at([-.03,.68*s,.85]),at([-.31,.68*s,2.7]),.092,.075);
      for(const z of [.86,2.65])rod(chair,'bronze',at([-.045,s*.62,z]),at([-.045,s*.79,z]),.048,6,1);
    }
    for(const z of [.14,.98,1.14,2.65,3.27])slat(-.01,0,z,1.52,.08);
    // Barker, port view. A light disc lies on the centre of the shaped top rail.
    const crown=y=>3.44+.084*(1-(y/.76)**2);
    for(let i=0;i<8;i++){
      const y=-.76+.19*i;
      obox(chair,teak,([x,y,h])=>at([x,y,h+crown(y)]),-.08,.018,y,y+.19,-.115,.04);
    }
    rod(chair,'brass',at([.012,0,3.475]),at([.028,0,3.475]),.054,12,1);
    for(let i=0;i<8;i++)slat(-.303,(i-3.5)*.167,.98,.12,2.12);
    for(let i=0;i<7;i++)slat(-.09,(i-3)*.196,1.18,.096,2.11);
    for(const z of [.15,.98,1.16,2.75,3.14])slat(-.33,0,z,1.42,.09);
    for(const s of [-1,1])for(const z of [.18,1.07,3.29])
      rod(chair,teak,at([-.34,s*.67,z]),at([-.05,s*.67,z]),.052,5);
  }
  for(const [x,y] of [[644.3,-26.35],[645.11,-24.88],[645.18,-23.04],[646,-21.32],[645.91,-19.49]])
    // Barker, port view: further backs stand behind the five front ones. Two rows are the least that shows. Count and spacing D.
    for(const k of [0,1,2])K.put(chair,[x-.6*k,y,Z('boat',x-.6*k,y)],{d:'boat',g:'folded-chair',label:'folded deck chair',src:dated,conf:'D'});
}
