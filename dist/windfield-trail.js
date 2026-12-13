/* 风野 · 燕脊 | Fictional pump track outside the south gate, metres.
 * A single distance coordinate is shared by the terrain, tyre probes,
 * steering assistance and timing gates. The valley itself stays open. */
(function(root){
'use strict';
const {PI,cos,sin,hypot,atan2,min,max,abs}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)),smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x));
const left=35,right=121,mid=403,radius=24,straight=right-left;
const bend=PI*radius,half=straight+bend,length=2*half;
const start={x:left,z:mid-radius,yaw:PI/2};
const jump=Object.freeze({x:92,z:414,yaw:-PI/2,run:8,flight:1.34,speed:6.34,exit:4.4});
const land=jump.run+jump.speed*jump.flight;
const mod=s=>(s%length+length)%length;
function at(s,offset=0){
 s=mod(s);
 const west=s>=half,t=west?s-half:s,g=west?-1:1;
 const u=g*(radius+offset);
 if(t<straight)return {x:west?right-t:left+t,z:mid-u,yaw:g*PI*.5};
 const a=(t-straight)/radius;
 return {x:(west?left:right)+u*sin(a),z:mid-u*cos(a),yaw:g*PI*.5+a};
}
function sample(x,z){
 if(x<left-radius-9||x>right+radius+9||abs(z-mid)>radius+9)return null;
 const dx=x-clamp(x,left,right),dz=z-mid;
 const off=hypot(dx,dz)-radius;
 if(abs(off)>8.9)return null;
 let s;
 if(x<left)s=half+straight+radius*atan2(-dx,dz);
 else if(x>right)s=straight+radius*atan2(dx,-dz);
 else s=dz<0?x-left:half+right-x;
 const t=s>=half?s-half:s;
 const bank=t>straight?smooth(min(t-straight,half-t)/11):0;
 return {s,off,bank,bend:t>straight,inside:abs(off)<=3.6};
}
const mound=(t,w)=>abs(t)>=w?0:.5+.5*cos(PI*t/w);
function level(s,off){
 const edge=smooth((6.9-abs(off))/3.5);
 if(!edge)return 0;
 const t=s>=half?s-half:s;
 let h=0;
 if(t>straight){
  // The outside of each curved wall rises, tapering back to bare
  // meadow. No vertical cliff or invisible guard rail at the verge.
  h=smooth(min(t-straight,half-t)/11)*max(0,.74+.218*off);
 }else if(s<half){
  h=.48*mound(t-21,9)+.68*mound(t-42,9.5)+.51*mound(t-63,9.25);
 }else{
  h=2.36*mound(t-38,24)+.35*mound(t-70,7.6);
 }
 return edge*h;
}
// A cedar take-off and a landing knuckle on the infield. Both crowns
// have a wheelbase-wide flat so the wheels meet the arc together.
const lift=d=>.53*smooth((3.45-abs(d))/2.82);
const jumpHeight=(d,w)=>(lift(d-jump.run)+lift(d-land))*smooth((3.54-abs(w))/1.9);
const inJump=(x,z)=>abs(z-jump.z)<3.54&&jump.x-x>0&&jump.x-x<22;
function height(x,z){
 if(inJump(x,z))return jumpHeight(jump.x-x,z-jump.z);
 const q=sample(x,z);return q?level(q.s,q.off):0;
}
function clearance(x,z){
 if(x<0||x>159||z<363||z>440)return Infinity;
 const main=abs(hypot(x-clamp(x,left,right),z-mid)-radius)-3.6;
 const pad=hypot(x-clamp(x,68,95),z-jump.z)-2.2;
 return min(main,pad);
}
function map(ctx,x,z,k){
 ctx.strokeStyle='#f3d599';ctx.lineWidth=max(1.3,7.1*k);ctx.beginPath();
 for(let i=0;i<=158;i++){
  const p=at(i*length/158);
  if(i)ctx.lineTo(x(p.x),z(p.z));else ctx.moveTo(x(p.x),z(p.z));
 }
 ctx.stroke();
 ctx.fillStyle='#f9b360';ctx.fillRect(x(68),z(jump.z-2),max(3,24*k),max(1.7,4*k));
}
function geometry({quad,tri,flat,box,noise,mat,lowPoly},season){
 const winter=season==='winter',autumn=season==='autumn';
 const cream=winter?'#f9faf2':'#ffe8b8',pine='#21504c',rust='#d7673c';
 const dirt=winter?[.68,.62,.53]:autumn?[.727,.558,.377]:[.709,.576,.405];
 const edge=winter?[.816,.849,.86]:autumn?[.51,.515,.281]:[.416,.485,.274];
 const get=(s,w,dy=0)=>{
  const p=at(s,w);return [p.x,.019+level(mod(s),w)+dy,p.z];
 };
 const mark=(s,t,w,u,col)=>quad(get(s,w,.025),get(t,w,.025),get(t,u,.025),get(s,u,.025),col);
 const n=452,step=length/n;
 const lanes=[-6.9,-5.9,-4.7,-3.48,-3.16,-1.34,-.78,.73,1.26,3.11,3.47,4.68,5.88,6.9];
 const lit=[.91,.87,.83,.95,1,1.047,.987,1.055,1.01,.936,.86,.8,.88];
 // The fallback receives real near tiles and a sparse continuous far
 // ribbon. Broad height shading reads even with textures disabled.
 mat(58,()=>{
  function section(s){
   const verts=[],colors=[];
   for(const w of lanes){
    const p=get(s,w),m=smooth((abs(w)-3.12)/2.85);
    const a=level(mod(s+.45),w)-level(mod(s-.45),w);
    const b=level(mod(s),w+.45)-level(mod(s),w-.45);
    const light=.97+.044*noise(s,w)+.26*a-.23*b+.04*sin(w*5+s*.29);
    verts.push(p);colors.push(dirt.map((v,i)=>(v*(1-m)+edge[i]*m)*light));
   }
   return {verts,colors};
  }
  let prev=section(0);
  for(let j=1;j<=n;j++){
   const s=j*step,next=section(s),pivot=at(s),bounds={x:pivot.x,z:pivot.z,r2:42*42,distant:false};
   for(let i=0;i<lanes.length-1;i++){
    const p=[prev.verts[i],next.verts[i],next.verts[i+1],prev.verts[i+1]];
    const c=[prev.colors[i],next.colors[i],next.colors[i+1],prev.colors[i+1]];
    if(lowPoly)lowPoly(p,c,lit[i],bounds);else quad(...p,c[0],lit[i]);
   }
   if(lowPoly&&j%4===0){
    const w=3.53;
    lowPoly([get(s-4*step,-w),get(s,-w),get(s,w),get(s-4*step,w)],[dirt,dirt,dirt,dirt],1,{...bounds,distant:true});
   }
   prev=next;
  }
 });
 mat(60,()=>{
  // Split gold and pine paint, a double start stripe, short weathered
  // chevrons and red/cream kerbs high on the outside of each berm.
  for(const k of [0,half]){
   for(let i=0;i<48;i++){
    const s=k+straight+2.3+i*1.461;
    mark(s,s+1.44,3.025,3.48,i%2?cream:rust);
    mark(s,s+1.44,2.94,3.025,pine);
    if(i%2===0)mark(s,s+1.2,-3.24,-3.08,cream);
   }
   for(const d of [5,7,11,32,54,77,81,86,89,102,119,139,153]){
    const s=k+d;
    for(const side of [1,-1]){
     const p=(du,w)=>get(s+du,side*w,.042);
     tri(p(.63,0),p(-.26,.77),p(.02,0),d===5||d===7?pine:cream);
     tri(p(-.26,.77),p(-.46,.77),p(.02,0),d===5||d===7?rust:cream);
    }
   }
   for(let i=0;i<32;i++){
    const s=k+1+i*2.6;
    for(const d of [-1,1])mark(s,s+1.29,3.02*d,3.13*d,i%4===0?rust:cream);
   }
  }
  for(let i=-8;i<8;i++){
   for(let k=0;k<2;k++)mark(.23+.38*k,.61+.38*k,i*.38,(i+1)*.38,(i+k)%2?pine:cream);
  }
  // At the infield the soft shoulders rise continuously into planks.
  // Nothing across the line above deck height can snag the rider.
  const atPad=(d,w,y=0)=>[jump.x-d,jumpHeight(d,w)+.018+y,jump.z+w];
  const strip=(d,e,w,u,col,y=0,light=1)=>quad(atPad(d,w,y),atPad(e,w,y),atPad(e,u,y),atPad(d,u,y),col,light);
  const ws=[-3.53,-2.9,-2.45,-2,-1.6,1.6,2,2.45,2.9,3.53];
  for(let j=-10;j<120;j++){
   const d=j*.2,e=d+.2,timber=abs(d-jump.run)<3.44||abs(d-land)<3.44;
   for(let i=0;i<ws.length-1;i++){
    const w=ws[i],u=ws[i+1],main=i===4;
    const c=main?(timber?'#795337':'#b39870'):abs(w+u)<4.9?'#9b845b':edge;
    const gain=1+.29*(jumpHeight(e,w)-jumpHeight(d,w))/.2;
    strip(d,e,w,u,c,0,gain);
    if(main&&timber){
     strip(d+.006,e-.006,w,u,'#c39868',.009,gain*(.88+.17*noise(j,7)));
     for(const side of [-1,1])strip(d,e,1.36*side,1.52*side,j%6<3?pine:cream,.017);
    }
   }
  }
  for(const u of [jump.run,land]){
   for(let j=0;j<3;j++)strip(u-.32+j*.21,u-.22+j*.21,-1.32,1.32,j===1?rust:cream,.023);
  }
  for(let i=0;i<3;i++)for(const side of [-1,1]){
   const d=1.4+i*.74,p=(x,w)=>atPad(d+x,side*w,.022);
   quad(p(.47,0),p(-.21,.83),p(-.5,.83),p(.13,0),i===2?rust:cream);
  }
 });
 // Tapered windsocks, bolted cedar uprights and paired swallowtails.
 // Poles stand beyond the shoulders and register in the normal spatial grid.
 mat(60,()=>{
  function flag(x,z,wy,c,q){
   const h=2.42+.27*cos(x+z),m=wy;
   box(x,m-.04,z,.105,h,.105,'#674c39');
   box(x,m+.09,z,.155,.28,.155,'#927b59');
   box(x,m+h-.06,z,.145,.117,.145,cream);
   const ends=[0,.27,.56,.94,1.12].map((u,i)=>{
    const dz=.094*sin(i*1.81+x);
    return [x+u*q,m+h-.15-u*.14+.048*sin(i),z+dz];
   });
   const down=(p,d)=>[p[0],p[1]-d,p[2]];
   for(let i=0;i<3;i++){
    const a=ends[i],b=ends[i+1];
    quad(a,b,down(b,.47),down(a,.47),i===0?cream:c,1.07-i*.09);
   }
   tri(ends[3],ends[4],down(ends[3],.229),c);
   tri(down(ends[3],.229),down(ends[4],.47),down(ends[3],.47),c);
  }
  for(const [s,w] of [[1,-6.98],[1,6.98],[80,7.17],[122,7.4],[half+14,7.2],[half+39,-7],[half+80,7.35],[half+124,7.19]]){
   const p=at(s,w);flag(p.x,p.z,0,w>0?rust:pine,s>half?-1:1);
  }
  for(const d of [jump.run,land])for(const sign of [-1,1])flag(jump.x-d,jump.z+sign*3.98,0,d===land?pine:rust,-1);
 });
}
const api={at,length,start,jump,sample,height,clearance,geometry,map};
root.BuptWindTrail=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
