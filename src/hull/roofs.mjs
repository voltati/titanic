// SPDX-License-Identifier: GPL-3.0-or-later
// Roof fittings in feet. X aft of stem, Y starboard, Z above keel.
import { Z, tube, rod, lathe, beam, move } from './kit.mjs';
import { tools, cowls } from './gearlib.mjs';
import { V, PUB } from './local.mjs';
const $coverLights = V.coverLights?.v, $lidLights = V.lidLights?.v, $railGap = V.railGap?.v, $roofPipes = V.roofPipes?.v;
export function build(K) {
  const { F, L, C, n, G, zb } = tools(K);
  const W='white paint', P='Shipbuilder, Plate III, 1911', O='Odell, titanic-s-3rd-and-4rd-funnels, Titanic April 1912';
  const ZB=(x,y=0)=>Z('boat',x,y), group=(x,id,src,label=id)=>G(x,'boat','roof-'+id,'D',src,label);
  // Plate III locates the coamings. Each pair of slopes shares one ridge.
  for(const [id,x,u,y,v] of [['lavatory',285.5,291,10.5,16],['radio',291.5,298,-21,-14],['officers',272,280,-5,5]]){
    const m=group((x+u)/2,'light-'+id,P,'skylight'),a=ZB((x+u)/2)+7.95,b=a+1.9,c=b+1.2;
    if(C){m.box('w',x,u,y,v,a,c,'b');continue;}
    m.box('teak',x,u,y,v,a,b,'bt');
    const long=u-x>=v-y,station=long?u-x:v-y,span=long?v-y:u-x;
    const point=(i,j,z)=>long?[x+i,y+j,z]:[x+j,v-i,z];
    const A=point(0,0,b),B=point(station,0,b),C1=point(station,span,b),D=point(0,span,b);
    const E=point(0,span/2,c),H=point(station,span/2,c);
    for(const Q of [[A,B,H,E],[C1,D,E,H]])m.quad(L?'dark glass':'glass',Q);
    m.quad('teak',[D,A,E]);m.quad('teak',[B,C1,H]);
    if(F){
      for(const [p,q] of [[A,B],[C1,D],[E,H]])beam(m,'teak',p,q,.3,.12);
      const n=Math.max(2,Math.round(station/1.8));
      for(let i=0;i<=n;i++)for(const j of [0,span]){
        const s=i*station/n;
        beam(m,'teak',point(s,j,b),point(s,span/2,c),.16,.08);
      }
    }
  }
  { // housing over the dome of the forward stairs, numbers agreed with the stair thread
    const M = G(321.6, 'boat', 'dome-housing', 'D', 'Plate III plan, glazing rise D. Footprint agreed with src/stair: half dimensions 12.45 by 10.75 ft, 14.1 ft above the Boat Deck, glass 2.4 ft', 'housing over the dome of the forward stairs'), z = zb('boat', 321.6), x0 = 309.15, x1 = 334.05, y = 10.75, a = z + 9.6, b = z + 14.1, t = b + 2.4, gl = L ? 'dark glass' : 'glass'; if (C) M.box('w', x0, x1, -y, y, a, t, 'b'); else { M.box('white paint', x0, x1, -y, y, a, b, 'bt'); const R = [[x0, -y], [x1, -y], [x1, y], [x0, y]], U = [[x0 + 8, 0], [x1 - 8, 0]], Q = [[R[0], R[1], U[1], U[0]], [R[2], R[3], U[0], U[1]], [R[1], R[2], U[1]], [R[3], R[0], U[0]]]; for (const q of Q) { const P = q.map((p, i) => [...p, i < 2 ? b : t]); M.quad(gl, P); if (F) { const nb = Math.round(Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) / 2); for (let i = 0; i <= nb; i++) { if (P.length === 3 && (i === 0 || i === nb)) continue; const u = i / nb, e = P.length === 4 ? P[3].map((v, k) => v + (P[2][k] - v) * u) : P[2]; beam(M, 'white paint', P[0].map((v, k) => v + (P[1][k] - v) * u), e, .16, .08); } beam(M, 'white paint', P[0], P[1], .3, .15); } } } }
  const {hood}=cowls(K);
  K.put(hood,[223.1,14.6,ZB(223,14)+8.25],{g:'roof-F1hood',conf:'D',src:'rms-titanic-3 and titanic-s-forecastle, unidentified rear profile',label:'starboard fan housing',d:'boat'});
  {
    const x=420.9,t=107.9,src=P+', '+O+', titanic-at-cobh, Shipbuilder Compasses';
    const m=group(x,'compass',src,'compass platform');
    m.box(C?'w':'teak',x-3.6,x+3.6,-3.6,3.6,t-.4,t);
    const legs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[[x+a*6.25,b*6.25,ZB(x+a*6.25,b*6.25)+3.55],[x+a*3.46,b*3.46,t-.38]]);
    for(const [i,[foot,head]] of legs.entries()){
      const [f,h]=legs[(i+1)%4];
      if(C){beam(m,'w',foot,head,.37,.38);rod(m,'w',foot,h,.068,4);rod(m,'w',head,f,.068,4);}
      if(!C){
        beam(m,W,foot,head,.37,.38);
        if(F){rod(m,W,foot,h,.068,5);rod(m,W,head,f,.068,5);}
      }
      const at=(u,d)=>[head[0]+u*(h[0]-head[0]),head[1]+u*(h[1]-head[1]),t+d];
      for(const [a,b] of i===1?[[0,.3],[.7,1]]:[[0,1]]){
        m.quad(C?'w':W,[at(a,0),at(b,0),at(b,3.65),at(a,3.65)]);
        if(!C)for(const d of [.15,3.55])beam(m,W,at(a,d),at(b,d),.17,.16);
      }
      if(!C){
        rod(m,W,at(0,0),at(0,6.65),.075,6);
        for(let k=0;k<8;k++){
          const e=u=>at(u,5.5+.4*(2*u-1)**2),v=k/8,w=(k+1)/8;
          m.quad('grey paint',[at(v,3.65),at(w,3.65),e(w),e(v)]);
          m.quad('grey paint',[e(v),e(w),[x,0,t+6.32]]);
          if(F)rod(m,'steel',e(v),e(w),.048,4);
        }
      }
    }
    if(!C){
      // The collision cylinder encloses the brass hood and the teak case.
      lathe(m,'teak',[[.7,0],[.55,.4],[.5,3.2],[.7,3.4]],n(12,6),move([x,0,t]));
      lathe(m,'brass',[[.75,0],[.7,.6],[.4,1.1],[0,1.3]],n(12,6),move([x,0,t+3.4]));
    }else lathe(m,'w',[[.7,0],[.7,4.7],[0,4.7]],8,move([x,0,t]));
    // The projected incline is too steep for a walkable ramp. Give every
    // tread its own top face, both on screen and in the collision file.
    const bottom=ZB(431)+5.35,run=431-(x+3.6),rise=t-bottom,count=16;
    const stair=group(428,'compass-stair',O+', Plate III. Tread count estimated.');
    for(let i=1;i<count;i++){
      const a=431-run*i/count,b=431-run*(i-1)/count,h=bottom+rise*i/count;
      if(C)stair.quad('w',[[a,-1.325,h],[b,-1.325,h],[b,1.325,h],[a,1.325,h]]);
      else stair.box('teak',a,b,-1.325,1.325,h-.085,h);
    }
    const a=431-run*(count-1)/count;
    stair.quad(C?'w':'teak',[[x+3.6,-1.325,t],[a,-1.325,t],[a,1.325,t],[x+3.6,1.325,t]]);
    for(const y of [-1.325,1.325]){
      const foot=[431,y,bottom],head=[x+3.6,y,t],top=[x+3.6,y,t+3.05],low=[431,y,bottom+3.05];
      if(C)stair.quad('w',[foot,head,top,low]);
      else{
        beam(stair,W,foot,head,.14,.56);
        rod(stair,W,low,top,.072,n(8,4));
        for(const [a,b] of [[foot,low],[head,top]])rod(stair,W,a,b,.065,n(8,4));
      }
    }
  }
  // The aft cover is nearly flat.
  {
    const x=552.4,t=ZB(x)+8.35,m=group(x,'aft-cover',PUB?P+'. Plain cover, its lights are not shown':'Read, Fourth Funnel fig. 3, '+P);
    m.box(C?'w':W,541.9,562.9,-9.98,10.38,ZB(x)+3.88,t,'b');
    if(!C&&!PUB){
      for(const [i,a] of [$coverLights[0],$coverLights[1],$coverLights[2],$coverLights[3],$coverLights[4],$coverLights[5],$coverLights[6]].entries())
        for(const [j,b] of [-$coverLights[7],-$coverLights[8],$coverLights[9],$coverLights[10],$coverLights[11]].entries()){
          if(i===$coverLights[12]&&j===2)continue;
          const p=group(a,'aft-pane-'+i+j,'Read, Fourth Funnel fig. 3');
          p.box(W,a-$coverLights[13],a+$coverLights[13],b-$coverLights[14],b+$coverLights[14],t,t+$coverLights[15]);
          p.box('dark glass',a-$coverLights[16],a+$coverLights[16],b-$coverLights[17],b+$coverLights[17],t+$coverLights[15],t+$coverLights[18]);
        }
      lathe(group(x,'aft-head','Read, Fourth Funnel fig. 3'),W,[[$coverLights[19],0],[$coverLights[19],$coverLights[20]],[$coverLights[21],$coverLights[22]],[$coverLights[21],$coverLights[23]],[$coverLights[24],$coverLights[25]],[$coverLights[24],$coverLights[26]],[$coverLights[27],$coverLights[28]],[0,$coverLights[29]]],n($coverLights[30],$coverLights[31]),move([x,0,t]));
    }
  }
  {
    // r9c: both Barker prints show the after gable, a rail round the ridge and the lids standing open on both sides.
    // Heights over the Boat Deck and widths are means of the port and starboard print, see parts/exterior-top/r9c/m10.mjs.
    const x=526.45,z=ZB(x),src='Barker, titanic-portside-second-class-boat-deck and boat-deck-of-titanic (after end, ridge rail, open lids). '+P+(PUB?' (length). Division into four bays also in Read, Water Pipes fig. 19':' and Read, Water Pipes fig. 19 (length, four bays, four round lights to a lid)');
    const m=group(x,'engine-light',src,'engine room skylight, lids open'),x0=514.6,x1=538.3,q=z+9.65,ev=z+11.5,top=z+14.35,E=7.7,R=1.62,hy=2.95;
    const slope=y=>top-(y-R)*(top-ev)/(E-R);
    if(C){
      m.box('w',x0,x1,-E,E,q,ev,'b');
      for(const s of [-1,1])m.quad('w',[[x0,s*E,ev],[x1,s*E,ev],[x1,s*R,top],[x0,s*R,top]]);
      m.quad('w',[[x0,-R,top],[x1,-R,top],[x1,R,top],[x0,R,top]]);
      for(const u of [x0,x1])m.quad('w',[[u,-E,ev],[u,E,ev],[u,R,top],[u,-R,top]]);
    }else{
      // low wall: dark panes between white posts. The after posts at Y 5.5 are read, the side posts stand at the bays.
      m.box('dark glass',x0+.1,x1-.1,-E+.1,E-.1,q,ev,'bt');
      m.box(W,x0,x1,-E,E,q,q+.2,'b');
      for(const u of [x0,x1-.2])for(const y of [-E,-5.6,5.4,E-.2])m.box(W,u,u+.2,y,y+.2,q,ev);
      for(const u of [520.44,526.45,532.41])for(const y of [-E,E-.2])m.box(W,u-.1,u+.1,y,y+.2,q,ev);
      for(const [u,f] of [[x0,1],[x1,0]]){const Q=[[u,-E,ev],[u,E,ev],[u,R,top],[u,-R,top]];m.quad(W,f?Q.reverse():Q)}
      m.quad(W,[[x0,-E,ev],[x0,E,ev],[x1,E,ev],[x1,-E,ev]]);
      m.quad(W,[[x0,-R,top],[x1,-R,top],[x1,R,top],[x0,R,top]]);
      for(const s of [-1,1]){
        const inc=(u,y,d=0)=>[u,s*y,slope(y)+d],face=(M,mat,u,v,a,b,d)=>{const Q=[inc(u,a,d),inc(v,a,d),inc(v,b,d),inc(u,b,d)];M.quad(mat,s<0?Q:Q.reverse())};
        face(m,W,x0,x1,E,R,0);
        for(const [i,a] of [x0,520.44,526.45,532.41].entries()){
          const b=[520.44,526.45,532.41,x1][i],u0=a+.77,u1=b-(i===3?1.13:.77),o=group(a,'engine-bay-'+i+(s>0?'S':'P'),src,'engine skylight bay, lid open');
          face(o,'dark glass',u0,u1,7.3,hy,.03);
          // lid hinged at the top. Outer edge Y 8.75, 14.9 ft up, inner edge read at Y 3.8, 13.9 ft up
          const h0=slope(hy)+.05,h1=z+14.9,lid=(u,y,d)=>[u,s*y,h0+(h1-h0)*(y-hy)/(8.75-hy)+d],k=(d,f)=>{const Q=[lid(u0,8.75,d),lid(u1,8.75,d),lid(u1,hy,d),lid(u0,hy,d)];o.quad(W,(s<0)===f?Q:Q.reverse())};
          k(.17,true);k(0,false);
          for(const Q of [[lid(u0,8.75,0),lid(u1,8.75,0),lid(u1,8.75,.17),lid(u0,8.75,.17)],[lid(u0,hy,0),lid(u1,hy,0),lid(u1,hy,.17),lid(u0,hy,.17)],[lid(u0,hy,0),lid(u0,8.75,0),lid(u0,8.75,.17),lid(u0,hy,.17)],[lid(u1,hy,0),lid(u1,8.75,0),lid(u1,8.75,.17),lid(u1,hy,.17)]])o.quad(W,Q);
          if(F&&!PUB)for(const u of [u0+$lidLights[0],u1-$lidLights[0]])for(const y of [$lidLights[1],$lidLights[2]])for(const [d,g] of [[$lidLights[3],0],[-$lidLights[4],1]]){
            const ring=Array.from({length:$lidLights[5]},(_,e)=>[Math.cos(e*Math.PI/$lidLights[6])*$lidLights[7],Math.sin(e*Math.PI/$lidLights[6])*$lidLights[7]]);
            for(let e=0;e<$lidLights[5];e+=2){const c=ring[e],f=ring[e+1],l=ring[(e+2)%$lidLights[5]];o.quad('dark glass',[lid(u,y,d),lid(u+c[0],y+c[1],d),lid(u+f[0],y+f[1],d),lid(u+l[0],y+l[1],d)])}
          }
        }
        // rail round the ridge, posts read at X 518.2, 523.4, 528.4, 533.2 and 538.2, top 17.9 ft up
        rod(m,W,[x0+.1,s*R,z+17.9],[x1-.1,s*R,z+17.9],.05,n(6,4));
        for(const u of [518.2,523.4,528.4,533.2,538.2])rod(m,W,[u,s*R,top-.02],[u,s*R,z+17.9],.05,n(5,4));
      }
      rod(m,W,[x1-.1,-R,z+17.9],[x1-.1,R,z+17.9],.05,n(6,4));
    }
  }
  // Feed and overflow pipes. The forward ends meet the vertical loops
  // modelled in top.mjs. Read explicitly calls the paths proposed.
  if(!C&&!PUB){
    const paths=[
      ['red',$roofPipes[0],$roofPipes[1],[[$roofPipes[2],-$roofPipes[3]],[$roofPipes[4],-$roofPipes[5]]],[[$roofPipes[6],$roofPipes[7]],[$roofPipes[4],$roofPipes[8]]]],
      ['green',$roofPipes[9],$roofPipes[10],[[$roofPipes[11],-$roofPipes[12]],[$roofPipes[13],-$roofPipes[14]]],[[$roofPipes[6],$roofPipes[15]],[$roofPipes[4],$roofPipes[16]]]],
      ['yellow',$roofPipes[17],$roofPipes[18],[[$roofPipes[19],-$roofPipes[20]],[$roofPipes[21],-$roofPipes[22]],[$roofPipes[23],-$roofPipes[24]]],[[$roofPipes[25],$roofPipes[26]],[$roofPipes[27],$roofPipes[26]]]],
      ['magenta',$roofPipes[28],$roofPipes[18],[[$roofPipes[29],-$roofPipes[30]]],[[$roofPipes[25],$roofPipes[31]],[$roofPipes[27],$roofPipes[31]]]],
      ['cyan',$roofPipes[32],$roofPipes[33],null,[[$roofPipes[25],$roofPipes[34]],[$roofPipes[27],$roofPipes[34]]]],
      ['cyan',$roofPipes[35],$roofPipes[36],[[$roofPipes[37],-$roofPipes[38]],[$roofPipes[39],-$roofPipes[38]]],null]
    ];
    for(const [id,y,r,l,h] of paths)for(const s of [-1,1]){
      const row=s<0?l:h;if(!row)continue;
      const m=group($roofPipes[40],'pipe-'+id+(s<0?'P':'S'),'Read, Water Pipes figs. 18 and 19. Five each side. Cyan starboard junction uncertain.'),[x1,y1]=row.at(-1),q=ZB(x1,y1)+$roofPipes[41];
      const p=[[$roofPipes[42],s*y,$roofPipes[43]],[$roofPipes[44],s*y,$roofPipes[43]],...row.map(([x,y])=>[x,y,$roofPipes[43]]),[x1,y1,q]];
      tube(m,W,p,r,F?$roofPipes[45]:$roofPipes[46]);
    }
  }
  const src='Barker, titanic-portside-second-class-boat-deck and boat-deck-of-titanic, 11 April 1912';
  // r8b: Barker, both directions. One top wire, unbroken over the ladder. Posts aft and on the first bays each side read in both prints; pitch 4.25 ft carried forward.
  {
    const m=group(600,'turbine-rail',src),at=(x,y,h)=>[x,y,ZB(x,y)+9.85+h],R=.9;
    const turn=(y,s)=>Array.from({length:6},(_,i)=>{const a=i*Math.PI/10;return [614.9+R*Math.sin(a),y-s*R*(1-Math.cos(a))];});
    const line=[[572,-9.6],...turn(-9.6,-1),...turn(10.42,1).reverse(),[572,10.42]];
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i-1],[u,v]=line[i];
      if(C)m.quad('w',[at(x,y,0),at(u,v,0),at(u,v,3.04),at(x,y,3.04)]);
      else rod(m,W,at(x,y,3.04),at(u,v,3.04),.042,n(6,4));
    }
    const studs=[[615.8,-5.2],[615.8,-1],[615.8,1],[615.8,5.35],[615.54,-9.34],[615.54,10.16]];
    for(const y of [-9.6,10.42])for(let x=612.5;x>572;x-=4.25)if(PUB||!(y<0&&x>$railGap[0]&&x<$railGap[1]))studs.push([x,y]); // no post where the galley duct fills the port edge
    if(!C)for(const [x,y] of studs)rod(m,W,at(x,y,0),at(x,y,3.04),.048,n(5,4));
  }
  if(!C){
    // r9c: solved from both prints with the camera of parts/exterior-top/r9c/cams.json: level, fore and aft at Y -1.6, radius .465, centre 10.3 ft up.
    // The prints put the round forward end at X 610.4, inside our funnel, so it starts at the plating. The port print loses it behind the after house at X 623.2. What comes after that is unknown.
    const m=group(613,'turbine-pipe',src+'. After end hidden, grade D'),t=ZB(613)+10.37,y=-1.6,r=.465;
    lathe(m,W,[[.01,-.02],[.2,.02],[.36,.12],[r,.36],[r,10.75],[.01,10.75]],n(16,6),p=>[612.45+p[2],y+p[0],t+p[1]]);
    for(const u of [613.4,615.45])m.box(W,u-.18,u+.18,y-.3,y+.3,ZB(u)+9.8,t-.3);
  }
  for(const [id,x,y,b,h,half] of [['turbine',616,7.3,2.7,9.45,.48],['tank',541.8,-11.54,0,9.65,.48]]){
    const m=id==='tank'?G(x,'boat','roof-tank-ladder','C','Barker, titanic-portside-second-class-boat-deck, 11 April 1912: 1.1 ft over all, port print only','tank-ladder'):group(x,id+'-ladder',src),q=ZB(x,y),u=x+(id==='tank'?.30:.46);
    if(C)continue;
    // Clear the half-foot overhang of the after stair roof. Seat on the triangulated deck.
    for(const v of [y-half,y+half]){
      rod(m,W,[u,v,q+b-.02],[u,v,q+h+(id==='tank'?2.95:0)],id==='tank'?.07:.05,6); // r8b: the casing ladder stops at the roof edge
      if(F)for(const w of [q+b+.5,q+h-.38])rod(m,W,[x,v,w],[u,v,w],.07,5);
    }
    if(F)for(let i=1;i<=Math.round(h-b);i++)rod(m,W,[u,y-half,q+b+Math.min(i,h-b)],[u,y+half,q+b+Math.min(i,h-b)],.05,6);
  }
  // r8b: fittings on the casing walls. Places from the two Barker prints; the starboard X readings are moved 2.1 ft forward, the offset of the three windows against the port print.
  if(!C){
    const BDK='boat-deck-of-titanic',PSB='titanic-portside-second-class-boat-deck',dark='dark frame';
    const wall=(x,y,id,conf,ref,label)=>K.m(x,'boat','casing-'+id,conf,'Barker, '+ref+', 11 April 1912. '+label,'casing wall fitting');
    { // round fitting with a dark rim and a light centre. Its use is not known.
      const y=.75,h=8.45,m=wall(616,y,'round','A',BDK,'Dark ring .9 ft across with a light centre. Depth and use unknown'),f=([a,b,c])=>[616+c,y+a,ZB(616,y)+h+b];
      lathe(m,dark,[[.27,.02],[.27,.12],[.36,.17],[.45,.12],[.45,0]],n(20,8),f);
      lathe(m,'grey paint',[[0,.05],[.28,.05]],n(20,8),f);
    }
    const S=10.6,P=-9.8;
    { // r8c: dark vent in the upper part of the store door
      const m=wall(616,-1.06,'vent','A',PSB,'Dark vent .83 by .53 ft in the store door. Depth inferred'),q=ZB(616,-1),v=K.full?615.8:616.1;
      m.box(dark,v-.03,v+.05,-1.48,-.65,q+7.05,q+7.58);
    }
    for(const [y,s,x,conf] of [[S,1,597.6,'A'],[S,1,610.5,'A'],[P,-1,597.6,'A'],[P,-1,612.3,'A']]){ // dark brackets
      const m=wall(x,y,'bracket',conf,s>0?BDK:PSB,'Dark bracket, probably for a lamp. Form simplified, projection inferred'),q=ZB(x,y)+8.35;
      m.box(dark,x-.16,x+.16,...(s>0?[y,y+.06]:[y-.06,y]),q-.4,q+.4);
      m.box(dark,x-.06,x+.06,...(s>0?[y+.06,y+.42]:[y-.42,y-.06]),q+.05,q+.17);
      lathe(m,dark,[[0,-.3],[.17,-.26],[.17,.2],[0,.26]],n(10,6),([a,b,c])=>[x+a,y+s*.42+b,q+c]);
    }
    for(const [y,s,x] of [[S,1,609.6],[S,1,614.3],[P,-1,609.45]]){ // upright dark bars, the door handles or hand rails
      const m=wall(x,y,'bar','A',s>0?BDK:PSB,'Upright dark bar 2 ft high with a short arm forward. Projection inferred'),q=ZB(x,y),v=y+s*.22;
      rod(m,dark,[x,v,q+4.85],[x,v,q+6.8],.065,n(8,4),1);
      for(const h of [5,6.65])rod(m,dark,[x,y,q+h],[x,v,q+h],.04,n(6,4));
      rod(m,dark,[x,v,q+5.75],[x-.7,v,q+5.75],.05,n(6,4),1);
    }
    { // starboard only: louvre in the door, barred panel forward of it
      const m=wall(608.4,S,'louvre','B',BDK,'Five dark slots in the upper part of the door. Width foreshortened'),q=ZB(608,S);
      const v=K.full?S-.16:S+.1; /* the light level draws the door leaf .1 ft proud of the wall */ for(let i=0;i<5;i++)m.box(dark,607.85,608.95,v,v+.07,q+6.55+i*.3,q+6.72+i*.3);
      const g=wall(604.2,S,'bars','C',BDK,'Panel of thin upright and level bars. Purpose unknown, bar count from the print'),b=(x,u,h,t)=>g.box(dark,x,u,S+.01,S+.06,q+h,q+t);
      for(const x of [601.8,603.1,604.4,605.7])b(x-.02,x+.02,6.75,8.45);
      for(const h of [6.75,7.6,8.45])b(601.8,605.7,h-.02,h+.02);
    }
  }
}
