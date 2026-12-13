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

// Four diversions share the circuit's stations, not separate scenes.
// Lateral coordinate u is positive *outside* on both straights. Each
// split has a tangent entry and a flat, forgiving shoulder to rejoin.
const lines=['主环','飞坡','林桥'];
const lanesOf=[['三连坡','长坡'],['风隼飞台','赤土泵道'],['杉木栈桥','青石蛇弯']];
const limit=(t,a,b)=>(1-cos(PI*clamp((t-a)/(b-a),0,1)))*.5;
function lateral(t,south,lane){
 if(!lane||t<1||t>85)return 0;
 const e=limit(min(t,86-t),1,28.5);
 if(lane===1)return e*(south?10.35:10.13);
 // A shorter descent weaves through staggered limestone sockets.
 // The ripples die away before the merge and never touch the jump deck.
 const wave=sin((t-43)*PI/(south?12.2:19))*limit(min(t,86-t),17,27);
 return e*(south?-5.94+wave*.73:-10.19+wave*.57);
}
const halfWidth=(south,lane)=>lane===1?2.05:south?1.32:1.54;
function guide(s,lane=0){
 const d=mod(s),south=d>=half,t=d%half;
 if(!lane||t>=straight)return at(s);
 const o=lateral(t,south,lane),a=at(s,o);
 a.yaw-=Math.atan((lateral(t+.05,south,lane)-lateral(t-.05,south,lane))*10);
 return a;
}
function laneOf(t,south,off){
 let lane=0,d=abs(off),gap=d-3.6;
 if(t<straight&&t>1&&d>.03){
  for(let i=1;i<3;i++){
   const dist=abs(off-lateral(t,south,i)),w=halfWidth(south,i);
   gap=min(gap,dist-w);
   if(dist<d){lane=i;d=dist}
  }
 }
 return {lane,across:d,inside:gap<=0};
}
function branchHeight(t,south,lane,base){
 const blend=limit(min(t,86-t),13,24);
 if(!blend)return base;
 let h;
 if(!south&&lane===1){
  // Jumpable red-clay tabletop with a broad, rolled landing. The saddle
  // stays passable on two wheels for riders who roll it slowly.
  h=1.54*limit(t,19,32)*(1-limit(t,32,39))+
    1.17*limit(t,35,42)*(1-limit(t,44,55))+.37*mound(t-61,5.2);
 }else if(!south){
  h=1.38*limit(t,19,32)*(1-limit(t,54,67))+.27*mound(t-43,12);
 }else if(lane===1){
  h=.56*mound(t-23,6.3)+1.03*mound(t-36,7.1)+.79*mound(t-49.4,6.9)+.51*mound(t-62.5,6.4);
 }else{
  h=base*.87+.115*mound(t-25,3.4)+.17*mound(t-38,4.7)+.15*mound(t-50,4.7)+.13*mound(t-61,4.7);
 }
 return base+(h-base)*blend;
}
function splitLevel(t,south,u,base){
 const w=abs(u),lane=u>0?1:2;
 if(w<=3.48)return base;
 const off=abs(lateral(t,south,lane)),edge=halfWidth(south,lane);
 const flat=max(3.48,off-edge),end=max(3.5,off+edge);
 const blend=smooth((w-3.48)/max(.05,flat-3.48));
 const tail=smooth(1-(w-end)/(south&&lane===2?1.7:2.86));
 const top=base+(branchHeight(t,south,lane,base)-base)*blend;
 return tail*top;
}
function sample(x,z){
 if(x<left-radius-9||x>right+radius+9||abs(z-mid)>radius+16)return null;
 const dx=x-clamp(x,left,right),dz=z-mid;
 const off=hypot(dx,dz)-radius;
 if(abs(off)>15.99)return null;
 let s;
 if(x<left)s=half+straight+radius*atan2(-dx,dz);
 else if(x>right)s=straight+radius*atan2(dx,-dz);
 else s=dz<0?x-left:half+right-x;
 const t=s>=half?s-half:s;
 const bank=t>straight?smooth(min(t-straight,half-t)/11):0;
 const south=s>=half,split=laneOf(t,south,off);
 return {s,off,t,south,bank,bend:t>straight,...split,
  name:t>=straight?'倾斜弯墙':lanesOf[split.lane][south?1:0]};
}
const mound=(t,w)=>abs(t)>=w?0:.5+.5*cos(PI*t/w);
function level(s,off){
 const edge=smooth((6.9-abs(off))/3.5);
 if(!edge&&s%half>=straight)return 0;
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
 return t<straight?splitLevel(t,s>=half,off,h):edge*h;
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
 if(x<0||x>159||z<358||z>448)return Infinity;
 const main=abs(hypot(x-clamp(x,left,right),z-mid)-radius)-3.6;
 const pad=hypot(x-clamp(x,68,95),z-jump.z)-2.2;
 const south=z>mid,t=south?right-x:x-left;
 if(t<0||t>straight)return min(main,pad);
 const u=abs(z-mid)-radius;
 return min(main,pad,abs(u-lateral(t,south,1))-halfWidth(south,1),abs(u-lateral(t,south,2))-halfWidth(south,2));
}
function map(ctx,x,z,k){
 ctx.strokeStyle='#f3d599';ctx.lineWidth=max(1.3,7.1*k);ctx.beginPath();
 for(let i=0;i<=158;i++){
  const p=at(i*length/158);
  if(i)ctx.lineTo(x(p.x),z(p.z));else ctx.moveTo(x(p.x),z(p.z));
 }
 ctx.stroke();
 for(const lane of [1,2])for(const a of [0,half]){
  ctx.beginPath();ctx.lineWidth=max(.87,3*k);ctx.strokeStyle=lane===1?'#f7a065':'#99d7bc';
  for(let i=0;i<=32;i++){
   const p=guide(a+straight*i/32,lane);
   if(i)ctx.lineTo(x(p.x),z(p.z));else ctx.moveTo(x(p.x),z(p.z));
  }
  ctx.stroke();
 }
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
    if((s-.5*step)%half<straight&&abs(lanes[i]+lanes[i+1])>7)continue;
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
  for(const [s,w] of [[1,-6.98],[1,6.98],[80,7.17],[122,7.4],[half+14,12.2],[half+39,14.4],[half+80,7.35],[half+124,7.19]]){
   const p=at(s,w);flag(p.x,p.z,0,w>0?rust:pine,s>half?-1:1);
  }
  for(const d of [jump.run,land])for(const sign of [-1,1])flag(jump.x-d,jump.z+sign*3.98,0,d===land?pine:rust,-1);
 });

 // Carve real traversable side ribbons. The darker lines deliberately
 // leave an unpainted seam between the pale main road and each choice.
 function branch(south,lane){
  const sg=lane===1?1:-1,w=halfWidth(south,lane),s0=south?half:0;
  const accent=lane===1?rust:'#318f83',muted=lane===1?'#945436':'#285d55';
  const branchTip=(t,off=0,y=0)=>get(s0+t,lateral(t,south,lane)+off,.031+y);
  const surface=(a,b,v,u,c,dy=0,gain=1)=>quad(branchTip(a,v,dy),branchTip(b,v,dy),branchTip(b,u,dy),branchTip(a,u,dy),c,gain);
  const tones=lane===1?(south?[.76,.46,.295]:[.775,.497,.314]):(south?[.57,.583,.514]:[.653,.54,.372]);
  function section(t){
   const o=lateral(t,south,lane),e=abs(o);
   const end=max(6.9,e+w+(lane===2&&south?1.7:2.86));
   const p=[],c=[];
   for(const d of [3.48,max(3.59,e-w-1.22),max(3.68,e-w-.54),max(3.74,e-w+.04),max(3.79,e-.70),max(3.83,e+.7),max(3.86,e+w-.14),max(3.93,e+w+.42),max(4,e+w+.92),end]){
    const u=sg*d,q=get(s0+t,u,.006),away=abs(d-e)-w;
    const slope=(q[1]-get(s0+t+.36,u,.006)[1])/.36;
    const across=(q[1]-get(s0+t,u+.36,.006)[1])/.36;
    const grass=smooth((away+.23)/1.1)*smooth((d-3.4)/.43);
    const brightness=.921+.09*noise(t,u)+.215*(south?slope:-slope)+.135*across;
    p.push(q);c.push(tones.map((v,i)=>((1-grass)*v+grass*edge[i])*brightness));
   }
   return {p,c};
  }
  mat(58,()=>{
   const n=205,ds=straight/n;
   let a=section(0);
   for(let j=1;j<=n;j++){
    const t=ds*j,b=section(t),mid=branchTip(t),bounds={x:mid[0],z:mid[2],r2:54*54,distant:false};
    for(let i=0;i<b.p.length-1;i++){
     const corners=[a.p[i],a.p[i+1],b.p[i+1],b.p[i]],cs=[a.c[i],a.c[i+1],b.c[i+1],b.c[i]];
     if(lowPoly)lowPoly(corners,cs,1,bounds);else quad(...corners,cs[0]);
    }
    if(lowPoly&&j%5===0){
     lowPoly([branchTip(t-5*ds,-w),branchTip(t-5*ds,w),branchTip(t,w),branchTip(t,-w)],
      [tones,tones,tones,tones],1,{...bounds,distant:true});
    }
    a=b;
   }
  });
  mat(60,()=>{
   // Three feather markings indicate which fork a rider will take.
   for(const t of [8,10.3,12.6,17,63,67,70,73])for(const dir of [-1,1]){
    const a=(d,u)=>branchTip(t+d,dir*u,.018);
    quad(a(.74,0),a(-.3,.59),a(-.61,.59),a(.34,0),t===8||t===63?cream:accent);
   }
   for(let n=0;n<88;n++){
    const t=11+n*.728;
    for(const q of [-1,1]){
     const wid=w-(n%7===0?.32:.18);
     surface(t,t+.704,q*wid,q*(w-.053),n%7<2?cream:n%7<6?accent:muted,.002);
    }
   }
   function post(t,u,base,y,top){
    const p=branchTip(t,u),sgn=south?-1:1;
    box(p[0],p[1]-.072,p[2],.117,y,.117,base);
    box(p[0],p[1]+y-.187,p[2],.164,.159,.164,cream);
    if(top){
     const a=[p[0],p[1]+y-.223,p[2]],b=[p[0]+.53*sgn,a[1]-.087,p[2]+.02];
     const f=(p,k)=>[p[0],p[1]-k,p[2]];
     quad(a,b,f(b,.323),f(a,.364),top);
     tri(b,[p[0]+.92*sgn,a[1]-.144,p[2]+.074],f(b,.171),top);
     tri(f(b,.171),[p[0]+.92*sgn,a[1]-.45,p[2]+.074],f(b,.323),top);
    }
   }
   if(!south&&lane===1){
    // Worn white height ticks down both faces; a clear takeoff stripe
    // and a longer broken target box on the rolling landing.
    for(const t of [23,25,27,29,30.5,40,42,44.4,46.4,48.4]){
     for(const q of [-1,1])surface(t,t+.18,q*.97,q*1.81,cream,.006);
    }
    for(let i=0;i<5;i++)for(const q of [-1,1]){
     const t=22.6+i*1.44,p=(a,v)=>branchTip(t+a,v*q,.016);
     quad(p(.59,0),p(-.38,.79),p(-.73,.79),p(.21,0),i%2?rust:cream);
    }
    surface(29.92,30.18,-1.96,1.96,cream,.017);
    for(const t of [22.7,30,42,48])for(const q of [-1,1])post(t,q*2.59,'#69432f',t===30?2.72:1.48,t===30?rust:pine);
    // Layered clay edges with stratification parallel to the landing.
    for(const q of [-1,1])for(let i=0;i<40;i++){
     const t=21+i*.818;
     surface(t,t+.808,2.04*q,2.24*q,i%2?'#784c36':'#845339',.008);
    }
   }else if(!south){
    // Planks taper towards the midpoint. Double edge paint, weathered
    // fasteners and the two short barrier runs are real geometry.
    const width=t=>1.57-.58*mound(t-43,18);
    for(let j=0;j<202;j++){
     const t=18+j*.245,b=t+.245,d=width(t);
     surface(t,b,-d,d,'#543e32',0);
     surface(t+.007,b-.007,-d,d,'#c49161',.009,.82+.25*noise(j,42));
     for(const q of [-1,1]){
      surface(t+.008,b-.008,(d-.206)*q,(d-.03)*q,j%9<3?cream:pine,.018);
      if(j%2===0)surface(t+.111,t+.157,(d-.322)*q,(d-.279)*q,'#564939',.023);
      if(j%10===0&&t>24&&t<62){
       const u=q*(d+.18);
       post(t,u,'#654a35',.31+(j%40===0?.24:0));
       const v=branchTip(t,u);
       box(v[0],-.025,v[2],.184,max(.15,v[1]+.08),.15,'#604331');
      }
     }
    }
    for(const t of [25,57])for(const q of [-1,1])post(t,2.28*q,'#5c4733',1.88,pine);
   }else if(lane===1){
    for(const t of [23,36,49.4,62.5]){
     for(const q of [-1,1]){
      post(t,q*2.46,'#77533b',1.23,rust);
      for(let j=-4;j<=4;j++){
       const u=t-.31+j*.232;
       surface(u,u+.122,q*(.51+abs(j)*.188),q*1.85,j%2?rust:cream,.02);
      }
     }
    }
   }else{
    // Offset stones have a continuous riding crown. Side bars are
    // low-profile lane markings; keeping the tyre between them counts.
    for(let j=0;j<68;j++){
     const t=17.4+j*.746;
     for(const q of [-1,1]){
      const d=1.1+.12*noise(j,q),u=q*.11*sin(j*4.25);
      const p=(a,v)=>branchTip(t+a,v,.013);
      quad(p(.028,u),p(.071,q*d),p(.726,q*d),p(.67,u),j%5?'#a39f8a':'#859386',.84+noise(q,j)*.22);
     }
    }
    let i=0;
    for(const t of [21,33,45,57,65]){
     const dir=i++%2?-1:1;
     // Trim just the outside. Flexible pennants never block the main
     // track or the established V19 backflip lane on the opposite side.
     for(let j=0;j<4;j++)surface(t-.66+j*.34,t-.42+j*.34,dir*.52,dir*1.268,j%2?cream:pine,.032);
     if(t===21||t===45||t===65)post(t,-1.61,'#524c42',1.1,pine);
    }
   }
  });
 }
 for(const south of [false,true])for(const lane of [1,2])branch(south,lane);
}
const api={at,length,start,jump,sample,height,clearance,geometry,map,guide,lines,half,lateral,lanesOf};
root.BuptWindTrail=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
