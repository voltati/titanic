// SPDX-License-Identifier: GPL-3.0-or-later
// Small metalwork and turned details shared by all classes
import {lerp,rect,cr,arc,rrect,unit,TAU,sin,cos,swap,move,chain,D2R,slim} from './core.mjs';
// drop handle on a face looking along +Y at (x,y,z)
export function bail(p,m,x,y,z,w=.3){for(const s of[-1,1]){p.at(chain(move(x+s*w/2,y,z),q=>[q[0],q[2],q[1]]),()=>p.turn(m,[[.034,0],[.034,.008],[.022,.016],[.013,.022],[.013,.045],[.017,.05],[0,.058]],0,0,0,12));}
 p.tube(m,cr([[x-w/2,y+.036,z],[x-w/2-.012,y+.045,z-.05],[x-w*.3,y+.052,z-.1],[x-w*.12,y+.054,z-.083],[x,y+.055,z-.1],[x+w*.12,y+.054,z-.083],[x+w*.3,y+.052,z-.1],[x+w/2+.012,y+.045,z-.05],[x+w/2,y+.036,z]],p.li?1:3),t=>.009+.006*sin(t*Math.PI),6,{normal:[0,1,0]});}
export function knob(p,m,x,y,z,r=.035){p.at(chain(move(x,y,z),q=>[q[0],q[2],q[1]]),()=>p.turn(m,[[r*.95,0],[r*.95,r*.2],[r*.4,r*.35],[r*.36,r*.8],[r*.8,r*1.1],[r,r*1.5],[r*.85,r*1.9],[0,r*2.1]],0,0,0,14));}
// cup handle, second class drawers
export function cup(p,m,x,y,z,w=.17){const n=p.li?4:10,R=[];for(let i=0;i<=(p.li?2:5);i++){const b=i/(p.li?2:5)*Math.PI/2;R.push(Array.from({length:n+1},(_,j)=>{const a=j/n*Math.PI;return [x+w/2*cos(a)*cos(b*.98),y+.055*sin(b)+.002,z+.075*sin(a)*cos(b*.98)];}));}p.skin(m,R,{to:[0,1,.6]});p.box(m,x-w/2-.02,x+w/2+.02,y,y+.006,z-.012,z+.0,.002);}
export function screw(p,m,x,y,z,r=.011){if(p.li)return;p.at(chain(move(x,y,z),q=>[q[0],q[2],q[1]]),()=>p.turn(m,[[r,0],[r*.9,r*.35],[r*.5,r*.6]],0,0,0,8));}
// pierced brass gallery along a polyline, height h
export function gallery(p,m,path,z,h=.075){for(let i=0;i+1<path.length;i++){const a=path[i],b=path[i+1],d=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...d),e=[d[0]/L,d[1]/L],T=q=>[a[0]+e[0]*q[0]-e[1]*q[1],a[1]+e[1]*q[0]+e[0]*q[1],z+q[2]];
 p.at(T,()=>{if(p.li){p.box(m,0,L,-.004,.004,0,h,0);return;}p.box(m,-.006,L+.006,-.009,.009,0,.013,.003);p.box(m,-.006,L+.006,-.008,.008,h-.013,h,.003);const n=Math.round(L/.075);const g=p.m(m);for(let k=0;k<=n;k++){const u=lerp(.004,L-.004,k/n),w=k%6===0?.009:.0055,q=[[u-w,-.004],[u+w,-.004],[u,.005]],f=g.fs.length;g.grid([q.map(t=>[t[0],t[1],.012]),q.map(t=>[t[0],t[1],h-.012])],{closeJ:true});g.orient(f);}});}}
// single and double coat hooks, plate on a face looking along +Y
export function hook(p,m,kind='double'){ // origin: fixing centre
 p.at(q=>[q[0],q[2],q[1]],()=>p.plate(m,arc(0,0,.055,0,342,p.li?8:15,.1),0,.014,(a,b,c)=>[a,b,c],.004));
 screw(p,'steel',0,.014,.07);screw(p,'steel',0,.014,-.07);
 const t=(P,r)=>p.tube(m,slim(cr(P,p.li?1:5),.002),r,6,{normal:[1,0,0]}),tip=(c,r)=>p.ball(m,c,r,7,4);
 if(kind==='triple'){t([[0,.01,.02],[0,.09,.035],[0,.15,.1],[0,.145,.19],[0,.165,.24]],u=>.018-.006*u);tip([0,.168,.25],.02);
  for(const s of[-1,1]){t([[s*.01,.012,-.03],[s*.06,.06,-.075],[s*.13,.1,-.09],[s*.175,.12,-.035],[s*.185,.125,.02]],u=>.016-.005*u);tip([s*.187,.126,.03],.018);}}
 else{t([[0,.01,.02],[0,.08,.03],[0,.14,.075],[0,.15,.14]],u=>.017-.005*u);tip([0,.151,.15],.019);t([[0,.012,-.04],[0,.06,-.085],[0,.11,-.09],[0,.135,-.045],[0,.137,-.01]],u=>.015-.004*u);tip([0,.137,0],.016);}}
// turned finials and spindles, profiles as [r,h]
export const URN=[[.062,0],[.066,.012],[.05,.03],[.03,.04],[.024,.055],[.028,.065],[.048,.085],[.058,.115],[.056,.14],[.044,.155],[.05,.162],[.05,.172],[.03,.18],[.02,.2],[.026,.22],[.02,.245],[0,.262]];
export const VASE=(r,h)=>[[r*.5,0],[r*.55,h*.03],[r*.7,h*.05],[r*.5,h*.08],[r*.62,h*.16],[r*.95,h*.34],[r,h*.44],[r*.86,h*.62],[r*.6,h*.8],[r*.48,h*.9],[r*.72,h*.94],[r*.55,h*.97],[r*.5,h]];
export const SPOOL=h=>[[.026,0],[.026,h*.12],[.014,h*.2],[.013,h*.32],[.024,h*.45],[.027,h*.52],[.022,h*.62],[.012,h*.74],[.013,h*.84],[.026,h*.9],[.026,h]];
export function spools(p,m,x0,x1,y,z,h,pitch=.135){if(p.li)return;const n=Math.max(1,Math.round((x1-x0)/pitch));for(let i=0;i<=n;i++)p.turn(m,SPOOL(h).filter((_,j)=>[0,3,5,8,10].includes(j)),lerp(x0,x1,i/n),y,z,6);}
// soft cushion or pillow: super-ellipsoid with a slightly sunken face
export function soft(p,m,x0,x1,y0,y1,z0,z1,o={}){const N=p.li?6:o.n||18,K=p.li?10:o.k||28,e=o.e||.42,R=[],cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2,a=(x1-x0)/2,b=(y1-y0)/2,c=(z1-z0)/2,sp=(v,q)=>Math.sign(v)*Math.abs(v)**q;
 for(let i=0;i<=N;i++){const t=-Math.PI/2+i/N*Math.PI,ct=Math.abs(cos(t))**(o.v||.55),st=sp(sin(t),o.v||.55);R.push(Array.from({length:K},(_,j)=>{const f=j/K*TAU,ux=sp(cos(f),e),uy=sp(sin(f),e);const w=o.sag?o.sag*(1-ct)*(st>0?1:0)*c:0,rp=o.rip?1+o.rip*sin(f*7+t*3)*ct:1;return [cx+a*ux*ct*rp,cy+b*uy*ct*rp,cz+c*st-w];}));}
 const g=p.m(m,60,o.tex||1.3),k=g.fs.length;g.grid(R,{closeJ:true});g.orient(k);}
// gathered cloth: along the plan path, from ztop to zbot. amplitude grows downwards
export function drape(p,m,path,zt,zb,o={}){const L=[0];for(let i=1;i<path.length;i++)L.push(L[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const T=L[L.length-1],W=o.wave||.3,am=o.amp||.055,n=Math.max(4,Math.ceil(T/W*(p.li?3:8))),rows=p.li?2:o.rows||5,full=o.full||1.5;
 const pt=s=>{let i=1;while(i<L.length-1&&L[i]<s)i++;const t=(s-L[i-1])/(L[i]-L[i-1]||1),a=path[i-1],b=path[i],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d)||1;return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),-d[1]/l,d[0]/l,d[0]/l,d[1]/l];};
 const R=[];for(let r=0;r<rows;r++){const v=r/(rows-1);R.push(Array.from({length:n+1},(_,j)=>{const s=j/n*T,q=pt(s),ph=s/W*TAU+1.1*sin(s*1.7+(o.seed||0))+v*.5*sin(s*3.1),A=am*(o.top??.45+.55*v)*(.75+.35*sin(s*2.3+1)),d=A*sin(ph),t=A*.35*sin(2*ph);const w=o.pull?o.pull(s/T,v):[0,0];return [q[0]+q[2]*(d+w[0])+q[4]*(t+w[1]),q[1]+q[3]*(d+w[0])+q[5]*(t+w[1]),lerp(zt,zb,v)+(v===1?.012*sin(ph*1.0):0)];}));}
 const g=p.m(m,70,1);g.gridUV(R,(i,j)=>[j/n*T*full/(o.rep||1.35),1-(i/(rows-1))*(zt-zb)/(o.rep||1.35)],o.flip);}
export function card(p,m,pts,to){const g=p.m(m),k=g.fs.length;g.poly(pts);g.face_to(k,to);}
