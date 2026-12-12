/* 北邮漫游 / 风铃 · a small campus tourer, in metres.
 * Pose, controls and terrain probes all share the same two contact patches.
 * The caller supplies the atlas' compiled collision tiles and its two renderers. */
(function(root){
'use strict';
const PI=Math.PI,TAU=2*PI,{sin,cos,abs,hypot,min,max,sqrt,atan2}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const wrap=x=>atan2(sin(x),cos(x));
const ease=(a,b,k,t)=>abs(a-b)<1e-5?b:b+(a-b)*Math.exp(-k*t);
const approach=(a,b,k)=>a+clamp(b-a,-k,k);
const R=.332, AX=.501, FOOT=R+AX+.004, WIDTH=.344, GROUND=.024;
const CRANK=.163, GEAR=.097, COG=.041, BB=.078, H=.298;
const ROAD={
 // top speed, fast speed, rolling loss, surface displacement
 road:[7.34,9.08,.295,.0026],plaza:[7.09,8.44,.394,.0043],
 walk:[5.45,6.34,.536,.0085],grass:[3.93,4.68,1.17,.018]
};

// Keep the selection outside the physics state. Swapping outfits must neither
// remount the vehicle nor reset a moving player's cadence or camera arm.
let rider='female';
function setRider(id){
 if(id!=='female'&&id!=='male')return false;
 rider=id;return true;
}
function create(terrain,renderer){
 const height=(net,x,z)=>net.terrain?.windPark?.deckLift?.(x,z)||0;
 const floor=(net,x,z)=>terrain?.surface?.(net,x,z)||'road';
 const cells=(map,x,z)=>map?.tiles?.get(Math.floor(x/8)+65536*Math.floor(z/8));
 // Narrower than a car. Test poles and rotated tyres with SAT; retain the
 // original site's non-rectangular protected areas and raised stair masks.
 function collision(net,open,x,z,a,bank=0){
  const w=net.terrain, sn=sin(a),cs=cos(a), S=abs(sn),C=abs(cs);
  const side=WIDTH+.37*abs(bank), rx=FOOT*S+side*C,rz=FOOT*C+side*S;
  if(w){
   if(w.windPark?.height(x,z)>.01)return 'slope';
   const [l,t,r,b]=w.bounds;
   if(x-rx<l+1||x+rx>r-1||z-rz<t+1||z+rz>b-1)return 'boundary';
   const items=cells(w,x,z);
   if(items)for(const q of items){
    const dx=q.x-x,dz=q.z-z;
    if(q.r){
     const u=max(0,abs(dx*cs+dz*sn)-side),v=max(0,abs(dx*sn-dz*cs)-FOOT);
     if(u*u+v*v<q.r*q.r)return q.kind;
     continue;
    }
    if(abs(dx)>=q.u+rx||abs(dz)>=q.v+rz)continue;
    if(abs(dx*cs+dz*sn)>=side+q.u*C+q.v*S)continue;
    if(abs(dx*sn-dz*cs)>=FOOT+q.u*S+q.v*C)continue;
    return q.kind;
   }
   for(const p of w.actors){
    const dx=p.x-x,dz=p.z-z;if(abs(dx)>2.4||abs(dz)>2.4)continue;
    const radius=p.type==='cat'?.46:.63;
    const u=max(0,abs(dx*cs+dz*sn)-side),v=max(0,abs(dx*sn-dz*cs)-FOOT);
    if(u*u+v*v<radius*radius)return 'yield';
   }
  }
  if(!open(x,z))return 'solid';
  for(let i=-1;i<=1;i+=2){
   const fx=x+sn*FOOT*i,fz=z-cs*FOOT*i;
   if(!open(fx,fz)||!open(fx+cs*side,fz+sn*side)||!open(fx-cs*side,fz-sn*side))return 'solid';
  }
  return '';
 }
 function traffic(world,x,z,yaw,sign){
  if(!world)return Infinity;
  const sn=sin(yaw),cs=cos(yaw);
  let gap=Infinity;
  for(const q of world.actors){
   const dx=q.x-x,dz=q.z-z;
   if(abs(dx)>12||abs(dz)>12)continue;
   const along=(dx*sn-dz*cs)*sign;
   if(along<0||abs(dx*cs+dz*sn)>(q.type==='cat'?.94:1.09))continue;
   gap=min(gap,along-(q.type==='cat'?1.56:1.91));
  }
  return sqrt(9.4*max(0,gap));
 }
 function board(net,open,x,z,yaw,roadOnly=false){
  const fit=(u,v,a)=>(!roadOnly||terrain?.onRoad(net,u,v))&&!collision(net,open,u,v,a);
  function spawn(x,z,a){
   return {x,z,ground:height(net,x,z),yaw:wrap(a),speed:0,turn:0,steer:0,roll:0,nod:0,crank:2.94,chain:0,spin:0,cadence:0,effort:0,
    rough:0,dist:0,foot:1,braking:false,blocked:false,yielding:false,reason:'',delay:0,surface:floor(net,x,z)};
  }
  if(fit(x,z,yaw))return spawn(x,z,yaw);
  // Stay at the requested landmark if possible. Side-step the nearest
  // bollard or stair before considering a jump to the nearest road.
  for(let i=0;i<=14;i++){
   const d=i*.54,n=i?14:1;
   for(let j=0;j<n;j++){
    const phase=yaw+TAU*j/n,u=x-sin(phase)*d,v=z+cos(phase)*d;
    for(const a of [yaw,yaw-.54,yaw+.54,yaw+PI/2])
     if(fit(u,v,a))return spawn(u,v,a);
   }
  }
  const q=terrain?.park?.(net,open,x,z,yaw);
  return q&&fit(q.x,q.z,q.yaw)?spawn(q.x,q.z,q.yaw):null;
 }
 function step(prev,net,open,input,elapsed){
  const s={...prev},dt=clamp(elapsed,0,.15),n=max(1,Math.ceil(dt*90)),h=dt/n;
  // Cruise is speed hold, not autopilot. It follows the steered bicycle,
  // still has to yield and can never raise the current surface limit.
  const motor=!!(input.forward||input.cruise)&&!input.reverse,back=!!input.reverse&&!input.forward;
  const steer=Number(!!input.right)-Number(!!input.left),stop=input.brake||(input.forward&&input.reverse);
  const surface=floor(net,s.x,s.z),road=ROAD[surface]||ROAD.road;
  const limit=input.cruise&&!input.forward?min(input.cruise,road[0]):road[input.fast?1:0],grip=surface==='grass'?.7:1;
  s.blocked=false;s.reason='';s.yielding=false;s.fast=!!(input.fast&&motor&&!stop);
  for(let i=0;i<n;i++){
   const old=s.speed,v=abs(old);
   s.turn=ease(s.turn,steer,steer?6.7:9,h);
   const angleLimit=.649/(1+.115*v*v);
   s.steer=s.turn*angleLimit;
   const coast=road[2]+.0188*v*v;
   const pullback=back&&old>.01,station=!!(stop||pullback||(motor&&old<-.01));
   let target=0,force=coast;
   if(!back||pullback)s.delay=.26;
   if(station)force=(stop?7.85:5.96)*grip;
   else if(motor){
    target=limit;
    force=old>target?3.9:(input.fast?3.57:2.97)*(1-.46*min(1,v/limit))*grip;
   }else if(back&&(s.delay=max(0,s.delay-h))<=0){
    target=-1.21;force=1.64;
   }
   if(v>.0001||target){
    const sign=Math.sign(old||target),trafficLimit=traffic(net.terrain,s.x,s.z,s.yaw,sign);
    if(trafficLimit<max(abs(target),v)){
     target=sign*min(abs(target),trafficLimit);s.yielding=true;
     if(trafficLimit<v)force=7.34;
    }
   }
   s.speed=approach(old,target,h*force);
   const motion=(old+s.speed)*.5;
   // Kinematic bicycle with the origin halfway between the two wheel hubs.
   const slip=Math.atan(.5*Math.tan(s.steer));
   const omega=motion*sin(slip)/AX;
   const heading=wrap(s.yaw+omega*h),along=s.yaw+slip+omega*.5*h;
   const travel=motion*h;
   const x=s.x+travel*sin(along),z=s.z-travel*cos(along);
   const bank=ease(s.roll,clamp(Math.atan(motion*omega/9.81),-.46,.46),6.7,h);
   const hit=travel!==0&&collision(net,open,x,z,heading,bank);
   let delta=travel;
   if(hit){
    // Keep the last safe pose, including yaw: a stopped bike cannot pivot
    // through a railing. Backing up or dismounting always remains possible.
    s.speed=0;s.blocked=true;s.reason=hit;delta=0;
    s.roll=ease(s.roll,0,9,h);
   }else{s.x=x;s.z=z;s.yaw=heading;s.roll=bank}
   s.braking=!!(station||s.blocked||s.yielding&&abs(s.speed)<v);
   const pedalling=!s.braking&&motor&&s.speed>.01&&s.speed<=limit+.03;
   // The freewheel lets the rear wheel continue after the cranks settle.
   s.spin=wrap(s.spin-delta/R);
   const drive=delta>0?delta/R*COG/GEAR/h:0;
   s.cadence=pedalling?drive:approach(s.cadence,0,(s.braking?55:28)*h);
   s.crank=wrap(s.crank-s.cadence*h);
   s.chain-=s.cadence*h*GEAR;
   s.dist+=delta;
   s.effort=ease(s.effort,pedalling?(s.fast?1:.56):0,6.8,h);
   s.rough=ease(s.rough,road[3]*min(1,abs(s.speed)/1.84),7.5,h);
   s.nod=ease(s.nod,clamp((old-s.speed)/h*.0042,-.017,.035),9,h);
   s.foot=ease(s.foot,clamp(1-s.speed/.8,0,1),9,h);
  }
  s.surface=floor(net,s.x,s.z);s.ground=height(net,s.x,s.z);
  if(s.speed<=0)s.fast=false;
  return s;
 }
 function halt(s){
  s.speed=s.cadence=s.roll=s.rough=s.nod=s.effort=s.turn=s.steer=0;
  s.braking=s.fast=false;s.foot=1;
 }
 const state={external:true,cinematic:false};
 let lag=0,orbit=0,pitch=0,zoom=0,lens=0,film=0,zoomTarget=0,arm=Infinity,rear=false,idle=0,dt=0,lastRay;
 function center(){orbit=pitch=zoomTarget=idle=0}
 function reset(b){
  center();arm=Infinity;zoom=0;rear=false;lag=b.yaw;lens=0;dt=0;film=state.cinematic?1:0;lastRay=null;
 }
 function toggle(b){
  if(!state.external){state.external=true;reset(b)}
  else if(!state.cinematic){state.cinematic=true;center()}
  else{state.external=false;state.cinematic=false;reset(b)}
 }
 function move(dx,dy){orbit=wrap(orbit+dx);pitch=clamp(pitch+dy,-.215,.87);idle=.65}
 function wheel(d){zoomTarget=clamp(zoomTarget+d,-.97,2.02)}
 function update(b,elapsed,input={}){
  dt=clamp(elapsed,0,.15);
  const error=wrap(b.yaw-lag);
  lag=abs(error)<.0001?b.yaw:wrap(b.yaw-error*Math.exp(-dt*7.6));
  lens=ease(lens,abs(b.speed),3.4,dt);
  film=ease(film,state.cinematic?1:0,3.8,dt);
  zoom=ease(zoom,zoomTarget,12,dt);
  rear=!!input.rear;
  if(input.drag)idle=.65;
  else if((idle-=dt)<=0&&abs(b.speed)>.16){
   orbit=ease(orbit,0,4.55,dt);pitch=ease(pitch,0,4.8,dt);
  }
 }
 // Sweep the camera's boom as a short capsule instead of checking only
 // its endpoint. Keep the rider on screen by lifting when a wall is close.
 function frame(b,open,net,campus,aspect){
  const v=clamp(lens/9,0,1),pivot=.904+(b.ground||0);
  // A travelling three-quarter profile, driven by distance rather than
  // elapsed time. It settles when stopped and tucks back in for a corner.
  const side=film*(.53+.19*cos(.046*b.dist))*(1-.59*abs(b.turn));
  const a=wrap(lag+orbit+(rear?PI:0)+.226*(1-v)*(1-film)+side),sn=sin(a),cs=cos(a);
  const base=clamp(.254+pitch+.029*v-film*(.136+.023*cos(.064*b.dist)),.084,1.12);
  const distance=3.74+zoom+.419*v+film*(.77+.24*cos(.07*b.dist));
  const desired=distance*cos(base);
  const w=net.terrain;
  let safe=desired;
  if(lastRay&&lastRay.x===b.x&&lastRay.z===b.z&&lastRay.a===a&&lastRay.base===base&&lastRay.desired===desired&&lastRay.net===net&&lastRay.open===open) safe=lastRay.safe;
  else{
   const stride=.145,slope=Math.tan(base);
   const nearby=(campus.trees||[]).filter(q=>abs(q.x-b.x)<8.5&&abs(q.z-b.z)<8.5);
   for(let j=1;j<=Math.ceil(desired/stride);j++){
    const d=min(desired,j*stride),x=b.x-d*sn,z=b.z+d*cs,y=pivot+d*slope;
    const obstacles=cells(w,x,z);
    if(!open(x,z)||!open(x+.165*cs,z+.165*sn)||!open(x-.165*cs,z-.165*sn)||
     obstacles?.some(q=>q.r?false:q.kind!=='water'&&abs(x-q.x)<q.u+.16&&abs(z-q.z)<q.v+.16)||
     nearby.some(q=>{const k=q.s||1,r=y<2.13*k?.31:1.43*k;return (x-q.x)**2+(z-q.z)**2<r*r})){
     safe=max(0,d-.247);break;
    }
   }
   lastRay={x:b.x,z:b.z,a,base,desired,safe,net,open};
  }
  arm=min(safe,isFinite(arm)?ease(arm,safe,5.12,dt):safe);
  // Shorten the lens as well as the arm when backing towards a wall.
  // Keeping full arm length here would yield a top-down view at every gate.
  const near=max(0,1-arm/desired);
  const reach=hypot(arm/cos(base),2.36*near);
  const gap=clamp(reach/distance,.455,1);
  const elevation=sqrt(max(0,reach**2-arm**2)),beta=atan2(elevation,arm);
  const F=(1.406-.159*v+.094*film)*gap*clamp(aspect*1.7,.494,1)*clamp(1-.224*(beta-base),.806,1);
  const composition=clamp(.205-.054*film+.051*min(0,zoom)-.113*max(0,1-aspect)-.076*(beta-.26),.045,.225);
  return {x:b.x-arm*sn,y:pivot+elevation,z:b.z+arm*cs,a,p:-beta+Math.atan(composition/F),F,arm,safe};
 }
 let bicycle,glRender,canvasRender,lastCanvasStyle;
 const outfits={};
 function outfit(){
  if(bicycle?.style===rider)return;
  const previous=bicycle;
  const entry=outfits[rider]??={mesh:build(rider)};
  bicycle=entry.mesh;glRender=entry.gpu;canvasRender=entry.cpu;
  // GL index buffers remain tied to their mesh. The overlay is shared
  // between outfits, so invalidate the previous 2D pixel cache on return.
  if(previous)bicycle.invalidate();
 }
 function cpuDraw(layer,w,h,b,cam,dusk){
  if(!layer)return;
  outfit();
  // The previous mesh may have drawn a wider shape into the shared layer.
  // A new raster instance has no knowledge of its predecessor's bounds.
  if(lastCanvasStyle&&lastCanvasStyle!==rider)layer.getContext('2d').clearRect(0,0,layer.width,layer.height);
  lastCanvasStyle=rider;canvasRender??=outfits[rider].cpu=renderer.raster();
  canvasRender.draw(layer,w,h,cam,bicycle,bicycle.prepare(b,cam,dusk));
 }
 function glDraw(gl,prog,buffer,b,cam,dusk){
  outfit();glRender??=outfits[rider].gpu=renderer.gpu();
  glRender.draw(gl,prog,buffer,bicycle,bicycle.prepare(b,cam,dusk));
 }
 return {board,collision,step,halt,state,reset,toggle,move,center,wheel,update,frame,cpuDraw,glDraw};
}

// -------- Rig math. X is right; local -Z points to the headlamp. --------
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=a=>mul(a,1/(Math.sqrt(dot(a,a))||1));
const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
const I=[1,0,0],J=[0,1,0],K=[0,0,1],O=[0,0,0];
const frame=(p=O,x=I,y=J,z=K)=>[...x,...y,...z,...p];
function apply(t,x,y,z,p=true){
 return [x*t[0]+y*t[3]+z*t[6]+(p?t[9]:0),x*t[1]+y*t[4]+z*t[7]+(p?t[10]:0),x*t[2]+y*t[5]+z*t[8]+(p?t[11]:0)];
}
const compose=(a,b)=>[...apply(a,b[0],b[1],b[2],false),...apply(a,b[3],b[4],b[5],false),...apply(a,b[6],b[7],b[8],false),...apply(a,b[9],b[10],b[11])];
const translate=(x,y,z)=>frame([x,y,z]);
const rollX=(a,p=O)=>frame(p,I,[0,cos(a),sin(a)],[0,-sin(a),cos(a)]);
const rollZ=(a,p=O)=>frame(p,[cos(a),-sin(a),0],[sin(a),cos(a),0],K);
const yawFrame=(a,p=O)=>frame(p,[cos(a),0,sin(a)],J,[-sin(a),0,cos(a)]);
function link(a,b){
 const v=sub(b,a),y=unit(v),x=unit(sub(I,mul(y,y[0])));
 return frame(a,x,v,cross(x,y));
}
// Two-bone inverse kinematics keeping both wrists on the bar, and shoe
// soles on the opposing pedals even when the torso moves independently.
function joint(a,b,len1,len2,direction){
 const d=sub(b,a),l=sqrt(dot(d,d))||.0001,n=unit(d);
 const bend=unit(sub(direction,mul(n,dot(direction,n))));
 const u=(len1*len1-len2*len2+l*l)/(2*l);
 return add(add(a,mul(n,u)),mul(bend,sqrt(max(0,len1*len1-u*u))));
}
// Mineral pigments for the two original city riders. Clothes and bike
// share accents, but the cut, hair, cargo, frame and saddle are distinct.
function palette(she){
 const base={
  tyre:'#211f24',tread:'#383337',wall:'#645246',rim:'#a7a4a0',spoke:'#737379',
  hub:'#564f4c',black:'#211e23',light:'#e7dac7',jade:she?'#a8513d':'#384e6d',
  jadeDark:she?'#753627':'#27354a',enameled:she?'#c87959':'#587293',brass:'#ba8050',
  rubber:'#393638',leather:'#54342f',stitch:'#e4b67f',lamp:'#fff4db',tail:'#d63825',
  shadow:'#211b27',halo:'#ffdfa0',redGlow:'#ff3721',
  denim:she?'#675d45':'#655851',blue:she?'#76694b':'#77685d',seam:she?'#8d7f5e':'#948375',
  trouserShade:she?'#473f31':'#443c3d',ink:'#221e24',cream:'#f2e1c8',
  jersey:she?'#efdfc9':'#35394f',lining:she?'#f8ebd8':'#43475d',
  shade:she?'#af947d':'#22263b',panel:she?'#dbc6ab':'#2e3146',
  stripe:she?'#a59990':'#c3b5ae',hem:she?'#cebaa1':'#252739',sweater:'#342a2b',
  skin:'#edba99',hand:'#efbb98',face:'#f6c9aa',rose:'#d6816a',ear:'#d6896b',
  brow:she?'#3e2524':'#282024',iris:'#70412b',eye:'#2e1a19',lash:'#321b1f',spark:'#fffcf7',
  lip:she?'#994c43':'#75433b',blush:'#ebaa8b',hair:she?'#49302a':'#2c2427',
  hairLit:she?'#724737':'#433437',hairLow:she?'#302123':'#1c1a20',copper:she?'#975f48':'#67514a',
  pack:she?'#514638':'#dcc7a7',canvas:she?'#74604b':'#efdfca',fold:she?'#392e2a':'#9b8268',
  flap:she?'#66543e':'#e0cdb7',belt:she?'#352928':'#604d46',thread:'#f4d6a1',
  scarf:she?'#914432':'#303349',collar:she?'#66312a':'#1f2131',zipper:she?'#5b4e44':'#e5a042',
  snow:'#f6f2e7',gold:'#efaa45',sole:'#f9e5c8',shoe:she?'#773f39':'#504a4c',
  toe:she?'#582f31':'#312c2d',laces:she?'#b0705b':'#e7dac3'
 };
 const gloss={tyre:.06,tread:.05,rim:.64,hub:.44,spoke:.35,jade:.21,jadeDark:.17,enameled:.22,brass:.51,
   skin:.035,face:.032,hair:.044,hairLit:.069,eye:.22,iris:.091};
 return Object.fromEntries(Object.entries(base).map(([k,s])=>[k,[...[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255),gloss[k]||.012]]));
}
// A closed chain belt with two unequal sprockets and true tangent runs.
const chain=(()=>{
 const dy=R-H,dz=AX-BB,d=hypot(dy,dz),alpha=atan2(dz,dy);
 const theta=Math.acos((GEAR-COG)/d),top=alpha-theta,bottom=alpha+theta;
 const run=sqrt(d*d-(GEAR-COG)**2),far=2*theta*COG;
 const len=2*run+far+(TAU-2*theta)*GEAR;
 const circ=(y,z,r,t)=>[.081,y+r*cos(t),z+r*sin(t)];
 const at=n=>{
  n=((n%len)+len)%len;
  if(n<run)return add(circ(H,BB,GEAR,top),mul(sub(circ(R,AX,COG,top),circ(H,BB,GEAR,top)),n/run));
  if((n-=run)<far)return circ(R,AX,COG,top+n/COG);
  if((n-=far)<run)return add(circ(R,AX,COG,bottom),mul(sub(circ(H,BB,GEAR,bottom),circ(R,AX,COG,bottom)),n/run));
  return circ(H,BB,GEAR,bottom+(n-run)/GEAR);
 };
 return {len,at};
})();
function hinge(a,b,c){
 const y=unit(add(unit(sub(b,a)),unit(sub(c,b))));
 return link(b,add(b,y));
}
function rig(b,style=rider){
 const she=style==='female';
 const parts=Object.create(null);
 const ground=parts.ground=yawFrame(b.yaw,[b.x,GROUND+(b.ground||0),b.z]);
 const rough=d=>b.rough*(.54*sin(6.91*d)+.32*sin(11.87*d)+.14*sin(19.73*d));
 const front=rough(b.dist+AX),rear=rough(b.dist-AX);
 const tilt=(front-rear)/(2*AX);
 const body=parts.body=compose(ground,compose(rollX(tilt,[0,(front+rear)*.5,0]),rollZ(b.roll)));
 // A short positive trail puts the contact patch slightly behind the
 // steering pivot. Local axes rotate before the fork is canted with the frame.
 // Tilt the steering axis through headset and stem. As the bar turns,
 // fork, levers, lamp, grips and palms rotate about the same sloped line.
 const axis=.287,origin=[0,.723,-.347];
 const forkLocal=compose(rollX(axis,origin),compose(yawFrame(b.steer),compose(rollX(-axis),frame(mul(origin,-1)))));
 const fork=parts.fork=compose(body,forkLocal);
 parts.front=compose(fork,rollX(b.spin,[0,R,-AX]));
 parts.rear=compose(body,rollX(b.spin,[0,R,AX]));
 parts.crank=compose(body,rollX(b.crank,[0,H,BB]));
 parts.free=compose(body,rollX((b.chain||0)/COG,[0,R,AX]));
 // Two different link colours advance continuously, never jumping when
 // the crank angle crosses +/- pi (use the accumulated chain travel).
 for(let j=0;j<40;j++){
  const n=chain.len*j/40+(b.chain||0);
  parts['pin'+j]=compose(body,frame(chain.at(n)));
 }
 const push=sin(b.crank*2)*b.effort,thrust=b.effort;
 const bob=.008*push+.012*thrust;
 const hip=[.011*sin(b.crank)*thrust,.967+bob,.179-.015*thrust];
 const pitch=-(she?.454:.492)-.165*thrust-b.nod*1.35;
 const torso=parts.torso=compose(frame(hip),compose(rollX(pitch),rollZ(.041*thrust*sin(b.crank)-.21*b.roll)));
 const upper=apply(torso,0,.475,0);
 const neck=apply(torso,0,she?.525:.545,-.021);
 const head=compose(frame(neck),compose(yawFrame(.61*b.steer-.025),compose(rollZ(-.45*b.roll),rollX((she?.128:.066)-.024*push))));
 parts.head=compose(body,head);
 const wind=clamp(abs(b.speed)/8,0,1);
 // Swing the longer swept locks as a fringe from the crown. Their roots
 // remain tucked into the cap even when braking or banking abruptly.
 parts.hair=compose(parts.head,compose(rollX(-.325*wind-.069*wind*sin(b.dist*1.89),[0,.175,.018]),
   compose(yawFrame(.063*wind*cos(b.dist*1.25)-b.roll*.16),translate(0,-.175,-.018))));
 parts.pack=compose(body,compose(torso,compose(rollZ(.178+.055*thrust*sin(b.crank),[-.083,.033,.14]),rollX(.069))));
 parts.torso=compose(body,torso);
 const joints=[];
 for(const s of [-1,1]){
  const pedal=[.129*s,H+CRANK*s*cos(b.crank),BB+CRANK*s*sin(b.crank)];
  const stand=s<0?b.foot:0;
  // The sole and the pedal use the exact same plane, not two locations
  // guessed independently. The foot pivots about the ball, not the heel.
  const toe=(-.126*sin(b.crank)*s-.036)*(1-stand);
  const crankEnd=rollX(toe,pedal);
  parts['ped'+s]=compose(body,crankEnd);
  const anchor=apply(crankEnd,0,.018,.036);
  const shoe=[anchor[0]+s*.105*stand,mix(anchor[1],.001,stand),
   mix(anchor[2],.161+.115*sin(b.dist*5.32)*min(1,abs(b.speed)),stand)];
  const sole=compose(rollX(toe,shoe),yawFrame(-s*.114*stand));
  parts['shoe'+s]=compose(body,sole);
  const ankle=apply(sole,0,.089,.054);
  const jointHip=add(hip,[s*.096,0,.002]);
  const knee=joint(jointHip,ankle,.431,.447,[s*.103,0,-1]);
  const hand=apply(forkLocal,s*.299,1.002,-.426);
  const shoulder=apply(torso,s*(she?.161:.184),she?.416:.426,0);
  const reach=sub(hand,shoulder),excess=hypot(...reach)-.615;
  if(excess>0)for(let j=0;j<3;j++)shoulder[j]+=reach[j]*excess/(excess+.615);
  const elbow=joint(shoulder,hand,.31,.311,[s*.55,-1,.77]);
  for(const [name,origin,target] of [['upper',shoulder,elbow],['arm',elbow,hand],['quad',jointHip,knee],['shin',knee,ankle]])
   parts[name+s]=compose(body,link(origin,target));
  parts['elbow'+s]=compose(body,hinge(shoulder,elbow,hand));
  parts['knee'+s]=compose(body,hinge(jointHip,knee,ankle));
  parts['ankle'+s]=compose(body,frame(ankle));
  parts['hand'+s]=compose(fork,yawFrame(s*.43,[s*.299,1.002,-.426]));
  joints.push({knee,ankle,hand,shoulder,elbow,pedal,shoe});
 }
 parts.joints=joints;
 parts.upper=upper;
 return parts;
}

// -------- Hand-built indexed model. Local meshes are immutable between poses.
function build(style=rider){
 const she=style==='female',material=palette(she);
 const names=[],materials=Object.keys(material),paints=Object.values(material);
 const V=[],indices=[];
 let group=0;
 const set=n=>{group=names.indexOf(n);if(group<0)group=names.push(n)-1};
 function pt(p,n,m,a=1,occlusion=1){
  const id=materials.indexOf(m);if(id<0)throw Error('Unknown bike material '+m);
  V.push(...p,...n,id,group,a,occlusion);return V.length/10-1;
 }
 function face(a,b,c,d){indices.push(a,b,c);if(d!=null)indices.push(c,d,a)}
 function quad(a,b,c,d,m){
  const n=unit(cross(sub(b,a),sub(d||c,a)));
  face(pt(a,n,m),pt(b,n,m),pt(c,n,m),d&&pt(d,n,m));
 }
 function beam(a,b,r,m,n=6,cap=false,r2=r){
  const d=unit(sub(b,a)),u=unit(cross(d,abs(d[1])>.887?I:J)),v=cross(d,u),L=[],Q=[];
  for(let i=0;i<n;i++){
   const t=i*TAU/n,normal=add(mul(u,cos(t)),mul(v,sin(t)));
   L.push(pt(add(a,mul(normal,r)),normal,m));Q.push(pt(add(b,mul(normal,r2)),normal,m));
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n;face(L[i],L[j],Q[j],Q[i]);
   if(cap&&i>0&&i<n-1){face(L[0],L[i],L[j]);face(Q[0],Q[j],Q[i])}
  }
 }
 function pipe(points,r,m,n=5){
  for(let i=1;i<points.length;i++)beam(points[i-1],points[i],r,m,n);
 }
 function surf(rows,m){
  const L=rows.length,C=rows[0].length;
  const cache=rows.map(r=>r.map(()=>({})));
  function sample(i,j,k){
   if(cache[i][j][k]!=null)return cache[i][j][k];
   const A=sub(rows[i][(j+1)%C],rows[i][(j+C-1)%C]);
   const B=sub(rows[min(i+1,L-1)][j],rows[max(0,i-1)][j]);
   return cache[i][j][k]=pt(rows[i][j],unit(cross(A,B)),k);
  }
  for(let i=0;i<L-1;i++)for(let j=0;j<C;j++){
   const k=typeof m==='function'?m(i,j):m,q=(j+1)%C;
   face(sample(i,j,k),sample(i,q,k),sample(i+1,q,k),sample(i+1,j,k));
  }
 }
 function egg(p,w,h,d,m,n=9,l=6){
  const rows=[];
  for(let j=0;j<=l;j++){
   const a=(j/l-.5)*PI,r=max(.009,cos(a));
   rows.push(Array.from({length:n},(_,i)=>{
    const b=TAU*i/n;return [p[0]+r*cos(b)*w,p[1]+h*sin(a),p[2]+r*sin(b)*d];
   }));
  }
  surf(rows,m);
 }
 function loft(rows,m,n=10,power=1){
  const pow=t=>Math.sign(t)*Math.pow(abs(t),power);
  surf(rows.map(([y,rx,rz,z=0,x=0])=>Array.from({length:n},(_,i)=>{
   const t=TAU*i/n;return [x+rx*pow(cos(t)),y,z+rz*pow(sin(t))];
  })),m);
 }
 function box(x,y,z,w,h,d,m){
  const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
  for(const u of [a,b])quad([u,c,f],[u,e,f],[u,e,g],[u,c,g],m);
  for(const v of [c,e])quad([a,v,f],[b,v,f],[b,v,g],[a,v,g],m);
  for(const q of [f,g])quad([a,c,q],[b,c,q],[b,e,q],[a,e,q],m);
 }
 function ring(x,y,z,r,rx,rr,m,count=36,n=6,start=0,arc=TAU){
  const rows=[];
  for(let i=0;i<=count;i++){
   const t=start+arc*i/count;
   rows.push(Array.from({length:n},(_,j)=>{
    const a=TAU*j/n,rad=r+rr*sin(a);
    return [x+rx*cos(a),y+rad*cos(t),z+rad*sin(t)];
   }));
  }
  surf(rows,m);
 }
 function disk(x,z,w,d,angle,opacity,m='shadow',height=.009){
  const C=pt([x,height,z],J,m,opacity),rows=[];
  for(const [r,k] of [[.47,.74],[.782,.34],[1,.0001]]){
   rows.push(Array.from({length:20},(_,i)=>{
    const a=TAU*i/20,u=r*w*cos(a),v=r*d*sin(a);
    return pt([x+u*cos(angle)-v*sin(angle),height,z+v*cos(angle)+u*sin(angle)],J,m,opacity*k);
   }));
  }
  for(let i=0;i<20;i++){
   const j=(i+1)%20;face(C,rows[0][i],rows[0][j]);
   for(let q=0;q<2;q++)face(rows[q][i],rows[q+1][i],rows[q+1][j],rows[q][j]);
  }
 }
 set('ground');
 disk(.126,.12,.59,1.11,-.17,.42);
 disk(.033,.078,.264,1.09,0,.37,'shadow',.010);
 for(const s of [-1,1])disk(0,AX*s,.117,.28,0,.85,'shadow',.013);
 disk(0,-1.51,.36,1.05,0,.212,'halo',.014);
 disk(0,.93,.26,.42,0,.205,'redGlow',.014);
 // Two commuter builds. The low step-through has a brazed double cradle
 // and a canvas bag on a fixed front carrier. The diamond frame has a
 // sloping top tube, more compact stays, a derailleur and a rear carrier.
 function sweep(points,radii,paint,n=9,ref=I){
  const rows=points.map((p,j)=>{
   const tangent=unit(sub(points[min(j+1,points.length-1)],points[max(0,j-1)]));
   const u=unit(sub(ref,mul(tangent,dot(ref,tangent)))),v=cross(u,tangent);
   const r=Array.isArray(radii)?radii[j]:radii;
   return Array.from({length:n},(_,i)=>add(p,add(mul(u,r*cos(i*TAU/n)),mul(v,r*sin(i*TAU/n)))));
  });
  surf(rows,paint);
 }
 for(const [name,front] of [['front',true],['rear',false]]){
  set(name);
  const rubber=she?.0195:.018;
  ring(0,0,0,R-.022,rubber,.022,(i,j)=>j===0||j===5?'wall':j===2||j===3?'tyre':'tread',56,12);
  ring(0,0,0,.299,.014,.012,(i,j)=>j===0||j===3?'rim':j===1||j===2?'tyre':'hub',48,8);
  // Offset each second row of lenticular tread blocks and the rim mounts.
  for(let i=0;i<44;i++){
   const a=TAU*i/44;
   for(const s of [-1,1]){
    const p=(x,w)=>[x*s,(R+.0002-27*x*x)*cos(w+a),(R+.0002-27*x*x)*sin(w+a)];
    quad(p(.001,.001),p(.012,.021),p(.012,.047),p(.001,.029),'tread');
   }
  }
  beam([-.082,0,0],[.078,0,0],.021,'hub',12,true);
  for(const s of [-1,1]){
   beam([s*.052,0,0],[s*.047,0,0],.034,'rim',14,true);
   beam([s*.067,0,0],[s*.086,0,0],.019,'hub',10,true);
   beam([s*.086,0,0],[s*.09,0,0],.013,'rim',6,true);
  }
  for(let i=0;i<28;i++){
   const a=TAU*i/28,t=a+(i%4<2?.53:-.53),s=i%2?1:-1;
   const q=r=>[.004*s,r*cos(a),r*sin(a)];
   beam([s*.049,.029*cos(t),.029*sin(t)],q(.290),.00164,i%3===0?'rim':'spoke',3);
   beam(q(.279),q(.288),.0027,'hub',3);
  }
  beam([0,0,.26],[0,0,.292],.0034,'hub',5);
  beam([0,0,.259],[0,0,.27],.004,'black',5);
  if(!she){
   ring(-.059,0,0,.068,.002,.008,'rim',24,4);
   for(let i=0;i<6;i++){
    const t=TAU*i/6;beam([-.059,.015*cos(t-.45),.015*sin(t-.45)],[-.059,.066*cos(t),.066*sin(t)],.0054,'spoke',4);
   }
  }
 }
 set('body');
 const bottom=[0,H,BB],seat=[0,.809,.194],crown=[0,.787,-.328],neck=[0,.702,-.353];
 const enamel=(i,j)=>j===8?'enameled':j===3||j===2?'jadeDark':'jade';
 beam(bottom,seat,.0195,'jade',12,false,.018);
 beam(neck,crown,.027,'jade',12,true);
 beam([0,.778,-.331],[0,.792,-.326],.029,'rim',12,true);
 beam([0,.693,-.355],[0,.706,-.352],.029,'light',12,true);
 if(she){
  sweep([[0,.303,.085],[0,.279,.008],[0,.276,-.055],[0,.289,-.105],[0,.323,-.147],[0,.383,-.18],[0,.532,-.262],neck],
   [.024,.024,.023,.023,.023,.023,.023,.022],enamel,12);
  sweep([[0,.412,.105],[0,.416,.055],[0,.449,-.038],[0,.49,-.109],[0,.543,-.163],[0,.648,-.243],[0,.745,-.339]],
   [.016,.016,.015,.014,.014,.014,.015],enamel,12);
  beam([0,.484,-.098],[0,.377,-.175],.009,'jadeDark',7);
 }else{
  sweep([bottom,[0,.528,-.168],neck],[.024,.026,.021],enamel,12);
  beam([0,.676,.163],crown,.0185,'jade',10);
  beam([0,.415,-.052],[0,.596,-.235],.0262,'enameled',10);
  for(let k=0;k<3;k++)beam([0,.49+k*.026,-.124-k*.028],[0,.501+.026*k,-.136-k*.028],.027,'rim',8);
 }
 beam([0,.79,.19],[0,.883,.208],.014,'hub',10);
 beam([0,.79,.19],[0,.815,.195],.023,'black',10,true);
 beam([-.029,.805,.21],[.029,.805,.21],.007,'rim',6,true);
 for(const s of [-1,1]){
  const hub=[s*.065,R,AX];
  sweep([hub,[s*.054,.484,.36],[s*.037,.631,.242],[s*.013,.707,.172]],.0102,'jade',7);
  sweep([hub,[s*.052,.317,.325],[s*.042,.299,.153],[s*.031,H,BB]],[.011,.013,.014,.012],'jadeDark',7);
  beam([s*.042,.864,.25],[s*.026,.844,.122],.0065,'hub',5);
  beam([s*.019,.843,.145],[s*.022,.863,.125],.004,'rim',5);
 }
 loft([[.856,.052,.075,.198],[.873,.088,.121,.175],[.898,.089,.122,.18],[.911,.077,.103,.18],[.914,.02,.024,.18]],i=>i===0?'hub':i===1?'rubber':'black',14,.76);
 // Stainless rack, taillight with a cream centre, and a painted fender.
 ring(0,R,AX,.351,.031,.006,(i,j)=>j===1?'enameled':j===0||j===2?'jade':'jadeDark',29,6,-.935,2.67);
 for(const s of [-1,1]){
  beam([s*.068,R,AX],[s*.026,.354,.849],.0034,'rim');
  beam([s*.057,.348,AX],[s*.069,.72,.787],.0053,'hub');
  beam([s*.06,.364,.515],[s*.069,.72,.442],.0053,'hub');
  beam([s*.07,.722,.418],[s*.07,.722,.789],.0069,'rim',6,true);
  beam([s*.07,.722,.424],[s*.024,.696,.172],.0048,'rim');
 }
 for(let i=0;i<5;i++)beam([-.07,.722,.418+i*.092],[.07,.722,.418+i*.092],.004,'spoke');
 box(0,.699,.788,.098,.037,.029,'black');
 box(0,.699,.806,.084,.025,.013,'tail');
 box(0,.704,.816,.042,.006,.003,'light');
 box(0,.679,.798,.069,.004,.016,'hub');
 // Chainring, separate freewheel, cranks, links and non-rotating pedals.
 beam([-.108,H,BB],[.108,H,BB],.032,'hub',10,true);
 set('crank');
 ring(.081,0,0,GEAR,.008,.008,'hub',25,5);
 ring(.076,0,0,.085,.004,.003,'brass',20,4);
 for(let i=0;i<5;i++){
  const t=i*TAU/5;beam([.079,0,0],[.081,GEAR*cos(t),GEAR*sin(t)],.009,'hub',5);
 }
 for(const s of [-1,1]){
  beam([.096*s,0,0],[.103*s,CRANK*s,0],.013,'rim',6,true,.009);
  beam([.092*s,CRANK*s,0],[.159*s,CRANK*s,0],.009,'hub',6,true);
 }
 set('free');beam([.074,0,0],[.088,0,0],COG,'hub',13,true);
 for(let i=0;i<9;i++)beam([.089,.034*cos(TAU*i/9),.034*sin(TAU*i/9)],[.094,.034*cos(TAU*i/9),.034*sin(TAU*i/9)],.004,'rim',5,true);
 set('body');
 pipe(Array.from({length:42},(_,i)=>chain.at(i*chain.len/41)),.005,'black',5);
 for(let j=0;j<40;j++){
  set('pin'+j);
  beam([.003,0,0],[.009,0,0],j%5===0?.0075:.0058,j%5===0?'brass':'spoke',4,true);
 }
 for(const s of [-1,1]){
  set('ped'+s);box(0,.007,0,.093,.022,.093,'rubber');
  box(0,.005,.048,.068,.01,.005,'gold');
 }
 if(!she){
  set('body');
  for(let i=0;i<4;i++)beam([.052+i*.005,R,AX],[.054+i*.005,R,AX],.059-i*.006,'spoke',14,true);
  beam([.088,R,.486],[.09,.236,.553],.011,'black',7,true);
  beam([.074,.247,.544],[.099,.247,.544],.022,'hub',9,true);
  beam([.079,.247,.544],[.081,.205,.514],.01,'rubber',5,true);
 }
 set('fork');
 for(const s of [-1,1]){
  sweep([[s*.064,R,-AX],[s*.06,.393,-.464],[s*.05,.563,-.394],[s*.041,.665,-.366],[s*.018,.708,-.351]],
     [.011,.013,.014,.017,.018],enamel,10);
  beam([s*.044,.645,-.373],[s*.042,.662,-.367],.017,'rim',8);
  beam([s*.064,R,-AX],[s*.025,.457,-.83],.0036,'rim');
  // The last sweep, each palm frame and each covered grip share an axis.
  const grip=(x,h=0,q=0)=>apply(yawFrame(s*.43,[s*.299,1.002,-.426]),s*x,h,q);
  sweep([[0,.983,-.466],[s*.119,.975,-.485],[s*.166,.979,-.483],[s*.193,.995,-.476],grip(-.076),grip(.061)],
    .0125,'hub',8,J);
  beam(grip(-.068),grip(.064),.0188,'black',10,true);
  beam(grip(.05),grip(.06),.0197,'rubber',9,true);
  beam(grip(-.073),grip(-.06),.0215,'rim',8,true);
  beam(grip(-.076),grip(-.06,-.015,-.04),.011,'hub',7,true);
  sweep([grip(-.06,-.015,-.04),grip(-.042,-.025,-.054),grip(.032,-.033,-.058),grip(.056,-.031,-.055)],
   [.007,.006,.005,.006],'rim',7,J);
  beam(grip(.052,-.032,-.056),grip(.062,-.031,-.054),.0065,'hub',7,true);
  sweep([grip(-.073,-.011,-.027),[s*.187,.932,-.54],[s*.149,.826,-.52],[s*.085,.775,-.46],
     [s*.037,.751,-.409],[s*.022,.699,-.362]],.0039,'black',4);
  beam([s*.02,.684,-.357],[s*.052,.674,-.408],.007,'hub',5);
  beam([s*.052,.674,-.408],[s*.031,.63,-.449],.006,'rubber',5);
 }
 ring(0,R,-AX,.35,.029,.0055,(i,j)=>j===1?'enameled':j===0||j===2?'jade':'jadeDark',20,6,-1.28,1.81);
 beam([0,.765,-.337],[0,.941,-.284],.015,she?'rim':'hub',9);
 beam([0,.925,-.29],[0,.983,-.466],.017,she?'rim':'black',9,true);
 beam([0,.983,-.445],[0,.983,-.482],.023,'black',8,true);
 beam([-.185,.992,-.471],[-.185,1.023,-.471],.025,'black',11,true);
 egg([-.185,1.021,-.471],.025,.012,.025,'hub',8,4);
 beam([0,.817,-.32],[0,.824,-.414],.015,'hub',6);
 beam([0,.823,-.41],[0,.823,-.48],.035,'black',12,true,.04);
 beam([0,.823,-.478],[0,.823,-.489],.039,'rim',12,true);
 beam([0,.823,-.49],[0,.823,-.495],.033,'lamp',12,true);
 if(she){
  // Tightly strapped carryall clears the wheel and turns with the rack.
  for(const s of [-1,1]){
   beam([s*.06,.36,-AX],[s*.106,.739,-.66],.006,'hub');
   beam([s*.038,.72,-.358],[s*.105,.739,-.682],.006,'hub');
   beam([s*.112,.758,-.553],[s*.112,.96,-.49],.009,'belt');
  }
  loft([[.74,.13,.059,-.628],[.765,.176,.094,-.626],[.849,.188,.103,-.62],[.89,.18,.099,-.612],[.931,.162,.082,-.614],[.943,.085,.047,-.61]],
   i=>['fold','pack','canvas','flap','belt'][i],16,.55);
  loft([[.858,.188,.106,-.619],[.871,.19,.109,-.618],[.921,.181,.097,-.61],[.95,.143,.067,-.606],[.95,.004,.008,-.603]],
   i=>i===0?'belt':i===1?'pack':'fold',16,.5);
  for(const s of [-1,1]){
   const x=s*.107;
   pipe([[x,.75,-.698],[x,.806,-.721],[x,.89,-.724],[x,.948,-.673],[x,.949,-.532]],.012,'seam',5);
   box(x,.86,-.734,.039,.037,.008,'rim');
   box(x,.86,-.741,.023,.023,.007,'belt');
   box(x,.846,-.746,.018,.04,.005,'blue');
  }
  beam([.167,.868,-.67],[.196,.849,-.671],.022,'brass',8);
  egg([.197,.819,-.667],.029,.061,.066,'rubber',14,9);
  for(const z of [-1,1])pipe([[.222,.819,-.667],[.222,.808,-.667+z*.032],[.214,.799,-.667+z*.051],[.203,.79,-.667+z*.057]],.0017,'hub',4);
  beam([.22,.819,-.667],[.23,.819,-.667],.005,'black',6,true);
  loft([[.667,.012,.037,-.65,.202],[.733,.028,.075,-.653,.201],[.778,.022,.052,-.652,.199]],'blue',10,.7);
 }
 // -------- The outfit is one articulated skin, not cylinders capped with
 // separate kneecaps. Every ring is assigned to either side or to the
 // angle-bisecting joint so the cloth can fold without opening at the bend.
 function drape(sections,n=14,side=0){
  const rows=sections.map(([bone,y,rx,rz,m,fold=0,z=0,light=1],j)=>{
   const scale=bone==='arm'||bone==='upper'?.31:bone==='quad'||bone==='shin'?.44:1;
   const name=bone+(side||'');
   const phase=j*2.42+side*.91;
   return Array.from({length:n},(_,i)=>{
    const a=i*TAU/n,c=cos(a),s=sin(a);
    const crease=.51*cos(a*3+phase)+.31*sin(5*a-phase*.46)+.18*sin(2*a-j);
    const r=1+fold*crease,dy=fold*(.045*sin(a*2+phase*.92)+.027*c)/scale;
    const point=[c*rx*r,y+dy,z+s*rz*r];
    const normal=[c+fold*1.31*sin(a*3+phase),fold*3.6*crease/scale,s-fold*1.2*cos(a*3+phase)];
    return {point,normal,name,ambient:light*(1+fold*1.42*crease),indices:{}};
   });
  });
  function vertex(q,m){
   if(q.indices[m]!=null)return q.indices[m];
   set(q.name);return q.indices[m]=pt(q.point,q.normal,m,1,q.ambient);
  }
  for(let j=0;j<rows.length-1;j++){
   const low=rows[j],high=rows[j+1];
   for(let i=0;i<n;i++){
    const f=sections[j][4],m=typeof f==='function'?f(i):f,k=(i+1)%n;
    const f0=sections[j][5]||0;
    if(f0>.095&&j>6){
     // Broken folds around the shin, knee and inner elbow. One triangular
     // plane catches light while the underside stays in the cool half-tone.
     const t=sin(i*9.1+j*14.26+side*2.57),leg=low[i].name.startsWith('quad')||low[i].name.startsWith('shin')||low[i].name.startsWith('knee');
     const c=t<-.87?(leg?'denim':'panel'):t>.9?(leg?'blue':'lining'):m;
     face(vertex(low[i],c),vertex(high[i],c),vertex(high[k],c));
     face(vertex(high[k],m),vertex(low[k],m),vertex(low[i],m));
    }else face(vertex(low[i],m),vertex(high[i],m),vertex(high[k],m),vertex(low[k],m));
   }
  }
  // Cloth piping shares each moving point. It follows the entire sleeve
  // through the bend, unlike a rigid overlay pasted across both bones.
  return function trim(i,j1,j2,w,m){
   let last;
   for(let j=j1;j<=j2;j++){
    const r=rows[j][i];set(r.name);
    const a=unit(r.normal),x=add(r.point,mul(a,.0017)),v=mul(unit([a[2],0,-a[0]]),w);
    const pair=[pt(add(x,v),a,m),pt(sub(x,v),a,m)];
    if(last)face(...last,pair[1],pair[0]);last=pair;
   }
  };
 }
 // Tailored appliqués and zipper runs: open ribbons, not solid rods.
 function tape(nodes,d,m){
  const a=mul(d,.5);
  for(let k=1;k<nodes.length;k++){
   const p=nodes[k-1],q=nodes[k];
   quad(sub(p,a),add(p,a),add(q,a),sub(q,a),m);
  }
 }
 for(const s of [-1,1]){
  const outside=s<0?8:0;
  const two=i=>i===outside||i===(outside+15)%16?'blue':'denim';
  const pant=drape([
   ['quad',-.126,.04,.056,'trouserShade'],['quad',-.062,.073,.089,'denim',.02],
   ['quad',.041,.079,.092,two,.036],['quad',.198,.084,.087,two,.057],
   ['quad',.315,.088,.085,two,.048],['quad',.391,.092,.089,two,.055],
   ['quad',.61,.081,.081,two,.037],['quad',.74,.079,.078,'denim',.052],
   ['quad',.824,.084,.085,'denim',.111],['quad',.899,.071,.073,'trouserShade',.074,0,.93],
   ['knee',-.014,.073,.074,'denim',.066],['knee',0,.077,.077,'blue',.054],
   ['knee',.021,.074,.076,'denim',.05],['shin',.119,.073,.07,'denim',.064],
   ['shin',.199,.07,.071,two,.087],['shin',.28,.071,.07,two,.08],
   ['shin',.493,.062,.067,two,.058],['shin',.617,.061,.059,two,.08],
   ['shin',.693,.052,.054,two,.082],['shin',.768,.057,.058,two,.094],
   ['shin',.793,.056,.056,'trouserShade',.052],['shin',.82,.045,.049,'denim',.05],
   ['shin',.856,.043,.046,'trouserShade',.025],['shin',.866,.039,.041,she?'skin':'rubber'],
   ['shin',.979,.036,.038,she?'skin':'rubber'],['shin',1.04,.035,.037,'trouserShade']
  ],16,s);
  pant(outside,2,20,.0017,'seam');
  if(she)pant((outside+(s===-1?15:1))%16,15,17,.0067,'stripe');
  set('quad'+s);
  if(she){
   // Cargo pocket with bellows, overhanging flap, retroreflective tab.
   const p=(a,b,c)=>[s*a,b,c];
   quad(p(.083,.29,-.056),p(.099,.281,.034),p(.094,.59,.039),p(.081,.573,-.057),'blue');
   quad(p(.099,.281,.034),p(.076,.296,.055),p(.067,.575,.058),p(.094,.59,.039),'trouserShade');
   quad(p(.087,.264,-.057),p(.104,.254,.04),p(.106,.376,.041),p(.084,.371,-.056),'seam');
   beam(p(.103,.331,.011),p(.11,.331,.011),.005,'hub',6,true);
   quad(p(.093,.478,-.009),p(.099,.48,.035),p(.098,.508,.037),p(.092,.505,-.009),'stripe');
  }else{
   pipe([[s*.078,.256,-.055],[s*.097,.307,-.012],[s*.082,.367,.054]],.004,'ink',4);
   beam([s*.093,.276,-.035],[s*.102,.279,-.016],.007,'brass',4,true);
  }
  set('ankle'+s);
  egg(O,.037,.052,.039,she?'skin':'rubber',8,4);
  set('shoe'+s);
  const tread=u=>Math.sign(u)*Math.pow(abs(u),.68);
  const sole=Array.from({length:16},(_,i)=>pt([.041*tread(cos(i*TAU/16)),0,.105*tread(sin(i*TAU/16))-.028],[0,-1,0],'rubber'));
  for(let i=1;i<15;i++)face(sole[0],sole[i],sole[i+1]);
  loft([[0,.041,.105,-.028],[.006,.054,.124,-.024],[.013,.055,.129,-.023],[.024,.055,.13,-.022],
    [.031,.055,.128,-.022],[.045,.054,.126,-.022],[.054,.052,.117,-.017],[.062,.049,.098,-.01],
    [.079,.046,.069,.026],[.093,.044,.056,.044],[.102,.043,.05,.05],[.093,.034,.038,.049]],
   (i,j)=>i<2?'rubber':i===2?'sole':i===3?'cream':i===4?'toe':i===9?'toe':i===10?'black':!she&&(j===7||j===0||j===6||j===1)?'stripe':'shoe',16,.68);
  beam([0,.067,.105],[0,.098,.103],.011,'leather',6,true);
  // Cross-laces follow the instep instead of floating above the tongue.
  for(let j=0;j<4;j++){
   const z=-.084+j*.019,y=.066+j*.0071;
   for(const k of [-1,1])pipe([[k*.031,y-.005,z],[0,y+.007,z+.008],[-k*.031,y+.001,z+.015]],.0024,'laces',4);
  }
  for(const k of [-1,1]){
   pipe([[k*.047,.045,-.091],[k*.053,.055,-.037],[k*.048,.067,.016],[k*.04,.088,.072]],.0019,'laces',4);
   beam([k*.041,.071,.063],[k*.044,.071,.063],.008,'toe',7,true);
  }
  // Raglan shoulder, gathered sleeves and broad reflective stripes.
  const cuff=she?.518:.64,skin=she?'skin':'hand';
  const sleeve=drape([
   ['upper',-.19,.036,.043,'panel'],['upper',-.11,.074,.069,'lining',.026],
   ['upper',.01,.084,.087,'jersey',.047],['upper',.156,.086,.09,'jersey',.076],
   ['upper',.221,.085,.088,'stripe',.037],['upper',.276,.084,.088,'jersey',.04],
   ['upper',.303,.083,.087,she?'stripe':'jersey',.033],['upper',.342,.083,.086,'jersey',.047],
   ['upper',.467,.079,.078,'jersey',.067],['upper',.59,.076,.072,'jersey',.071],
   ['upper',.662,.072,.073,'panel',.104],['upper',.708,.081,.081,'jersey',.098],
   ['upper',.798,.079,.077,'jersey',.092],['upper',.857,.074,.074,'panel',.117],
   ['elbow',-.017,.073,.073,'jersey',.098],['elbow',0,.069,.071,'jersey',.082],
   ['elbow',.021,.071,.074,'jersey',.089],['arm',.149,.069,.069,'panel',.124],
   ['arm',.196,.061,.064,'jersey',.091],['arm',.25,.067,.068,'jersey',.121],
   ['arm',cuff-.18,.064,.06,'panel',.105],['arm',cuff-.109,.068,.064,'jersey',.106],
   ['arm',cuff-.024,.064,.061,'hem',.092],['arm',cuff+.015,.048,.051,'panel',.054],
   ['arm',cuff+.081,.047,.048,'shade',.046],['arm',cuff+.092,.042,.043,skin,.022,0,.89],
   ['arm',.842,.036,.038,skin],['arm',.926,.032,.033,skin],['arm',.984,.027,.027,skin]
  ],16,s);
  sleeve(outside,2,22,.0018,'shade');
  sleeve((outside+1)%16,22,24,.0024,'hem');
  // A rotated anatomical grasp in bar-local coordinates. Four fingers
  // curl under the grip, while the thumb opposes on the inside edge.
  set('hand'+s);
  loft([[-.008,.028,.015,.019],[.01,.04,.031,.011],[.023,.04,.034,.007],[.031,.035,.029,.004],[.034,.021,.017,.005]],
    i=>i===0?'skin':'hand',10,.65);
  for(let j=0;j<4;j++){
   const x=s*(.018*j-.0265),l=.0019*j;
   sweep([[x,.025,-.006],[x,.019,-.022+l*.24],[x,.002,-.027+l*.37],
    [x,-.014,-.021+l*.58],[x-s*.003,-.024+l,-.01],[x-s*.004,-.021+l,.003]],
    [.011,.011,.0105,.0096,.0085,.0069],(i,k)=>i===3&&k<2?'blush':'hand',7);
  }
  sweep([[-s*.017,.02,.022],[-s*.036,.009,.021],[-s*.041,-.016,.013],[-s*.03,-.026,-.004],[-s*.017,-.023,-.01]],
   [.014,.015,.013,.011,.006],'skin',7);
 }
 set('torso');
 loft([[-.088,.066,.041,.013],[-.033,.147,.123],[.03,.15,.135],[.112,.139,.114]],'trouserShade',16);
 // The parka is longer at the back. Two separate panels reveal the base
 // layer when the rider leans forward; the hood is folded over itself.
 const coat=[
  [she?-.116:-.023,.206,.157,.017,'shade',.026],
  [she?-.092:-.011,.211,.165,.014,'panel',.042],
  [she?-.076:0,.206,.161,.014,'jersey',.042],
  [.029,.201,.156,.006,'jersey',.061],[.095,.169,.144,.003,'lining',.056],
  [.136,.151,.119,.002,'panel',.045],[.15,.156,.135,0,'jersey',.083],
  [.212,.155,.129,.001,'jersey',.073],[.28,.168,.138,0,'jersey',.053],
  [.341,.182,.143,0,'jersey',.041],[.39,.188,.132,.001,'jersey',.035],
  [.426,.183,.123,.003,'lining',.033],[.45,.167,.109,.002,'lining',.025],
  [.478,.125,.091,0,'panel',.023],[.482,.073,.063,0,'collar',.03]
 ];
 const wrapRows=coat.map(([y,w,d,z,m,fold],i)=>Array.from({length:24},(_,j)=>{
  const a=j*TAU/24,c=cos(a),s=sin(a),r=1+fold*(sin(4*a+1.3*i)+.52*cos(7*a+i));
  // Front hem rises above the advancing knees; back vent drapes over seat.
  const wind=she&&i<3?.013*cos(a*3+1.7):0;
  return [w*c*r,y+(i<3?.11*max(0,-s)+.011*abs(c)+wind+.026*max(0,s):0)+fold*.22*sin(3*a+i),z+d*s*r-(i<3?.018*max(0,s):0)];
 }));
 surf(wrapRows,(i,j)=>j===17||j===18||i>10&&(j===16||j===19)?'sweater':coat[i][4]);
 const hem=wrapRows[0].map(([x,y,z])=>[.79*x,y+.017,z*.79]);
 surf([wrapRows[0],hem],'shade');
 if(she){
  for(const j of [3,9]){
   const sign=j>6?-1:1;
   const seam=wrapRows.slice(1,7).map(q=>add(q[j],[.0019*sign,0,.0017]));
   pipe(seam,.0016,'shade',4);
   beam(seam[4],add(seam[4],[.004*sign,0,.006]),.006,'hub',6,true);
  }
 }
 // Raised gussets stow the loose cloth under the waist drawcord. Their
 // apices sit on existing torso vertices, not floating decorations.
 for(const [start,a,end,b,outer,deep] of [[3,3,5,4,'panel','jersey'],[4,7,6,6,'panel','jersey'],
   [8,4,5,6,'lining','panel'],[7,2,5,1,'panel','jersey'],[8,8,5,10,'panel','lining'],
   [10,11,7,11,'lining','panel'],[7,21,5,22,'panel','lining'],[7,15,5,14,'panel','lining']]){
  const from=wrapRows[start][a],to=wrapRows[end][b],next=wrapRows[start][a+1],mid=wrapRows[end][b+1],
   ridge=add(mul(add(from,to),.53),[0,-.018,.002]);
  quad(from,to,ridge,null,deep);quad(ridge,next,from,null,outer);quad(ridge,to,mid,next,outer);
 }
 for(const s of [-1,1]){
  const rows=wrapRows.map((q,i)=>q[s<0?17:19]);
  const edge=rows.map(([x,y,z],i)=>[x*(i<8?.21:i<10?.44:i<11?.69:.94),y,z-.011]);
  for(let i=0;i<rows.length-1;i++)quad(rows[i],edge[i],edge[i+1],rows[i+1],i>=10?'scarf':i<=2?'panel':'jersey');
  tape(edge,[s*.009,0,0],'zipper');
  if(she){
   for(const i of [2,4,7,9,11]){
    const [x,y,z]=edge[i];beam([x+s*.018,y,z],[x+s*.018,y,z-.005],.006,'hub',6,true);
   }
   // Angled hip pocket flap, compression cord, snap and a hanging tab.
   const p=(x,y,z)=>[s*(x+.022),y,z];
   quad(p(.159,.134,-.057),p(.153,.109,.076),p(.185,.055,.082),p(.174,.078,-.063),'panel');
   quad(p(.162,.138,-.057),p(.155,.111,.079),p(.177,.077,.079),p(.174,.105,-.064),'lining');
   beam(p(.174,.093,.047),p(.184,.093,.047),.0065,'hub',6,true);
   pipe([p(.165,.145,.019),p(.196,.116,.034),p(.218,.092,.014)],.0039,'belt',4);
   beam(p(.218,.103,.014),p(.214,.075,.013),.0061,'leather',4,true);
   pipe([p(.173,.113,-.063),p(.18,.027,-.074),p(.175,-.008,-.076)],.003,'hub',4);
  }else{
   pipe([[s*.159,.109,-.06],[s*.157,.144,-.034],[s*.157,.193,-.028]],.004,'ink',4);
   beam([s*.165,.122,-.052],[s*.172,.103,-.052],.005,'gold',4);
  }
 }
 set('torso');
 loft([[.419,.062,.064,-.011],[.487,.05,.056,-.015],[.534,.045,.05,-.012],[.57,.046,.047,.002],[.587,.041,.04,.002]],'skin',20);
 loft([[.319,.144,.107,.005],[.423,.123,.117,-.005],[.471,.096,.086,0],[.48,.073,.073,-.014],[.486,.061,.065,-.008],[.474,.042,.044,-.007]],i=>i>1?'ink':'sweater',16);
 // Draped hood with an angular centre fold and visible brick-coloured lining.
 const hood=[[.237,.024,.018,.151],[.264,.089,.047,.148],[.337,.139,.067,.141],[.415,.173,.071,.101],
   [.461,.171,.085,.094],[.495,.13,.083,.078],[.479,.111,.073,.084],[.402,.069,.043,.113]];
 const hoodRows=hood.map(([y,w,d,z],j)=>Array.from({length:18},(_,i)=>{
  const a=i*TAU/18,x=cos(a),q=sin(a);
  return [x*w*(1+.044*sin(i*2.1+j)),y+.045*abs(x)+.017*cos(a*3+j)+.018*q,z+d*q+.018*q*sin(a*4+j*.6)+.061*max(0,-q)**2];
 }));
 surf(hoodRows,(j,i)=>j===0?'shade':j===1?'panel':j===2||j===3?'jersey':j===4?'lining':'scarf');
 surf([hoodRows.at(-1),hoodRows.at(-1).map(p=>[p[0]*.01,.395,.093])],'collar');
 // Tailored storm collar, one continuous folded surface from the right
 // zipper, across the nape and back to the left. No discs through the neck.
 const crease=[
  [[.013,.321,-.158],[.038,.339,-.166],[.032,.37,-.16],[.027,.367,-.156],[.015,.335,-.154]],
  [[.047,.326,-.151],[.087,.369,-.162],[.078,.417,-.144],[.071,.418,-.14],[.048,.386,-.129]],
  [[.092,.348,-.129],[.127,.412,-.136],[.114,.461,-.111],[.103,.462,-.108],[.067,.436,-.099]],
  [[.133,.403,-.083],[.143,.441,-.092],[.135,.486,-.069],[.124,.49,-.066],[.085,.456,-.061]],
  [[.129,.442,-.029],[.14,.476,-.026],[.131,.512,-.024],[.121,.516,-.02],[.088,.469,-.024]],
  [[.129,.444,.022],[.133,.481,.03],[.108,.52,.032],[.098,.525,.029],[.071,.472,.018]],
  [[.072,.45,.069],[.071,.489,.084],[.067,.538,.075],[.059,.539,.067],[.047,.479,.043]],
  [[0,.451,.077],[0,.492,.11],[0,.536,.106],[0,.536,.095],[0,.477,.052]]
 ];
 for(const s of [-1,1]){
  const path=crease.map(line=>line.map(([x,y,z])=>[s*x,y,z]));
  for(let j=0;j<path.length-1;j++)for(let i=0;i<4;i++){
   const a=path[j],b=path[j+1];
   quad(a[i],b[i],b[i+1],a[i+1],i===0?'jersey':i===1?(j>2?'panel':'lining'):i===2?'collar':'scarf');
  }
  const zipper=path.slice(0,5).map(p=>add(p[1],[0,.001,-.002]));
  pipe(zipper,.0027,'zipper',5);
  pipe(path.slice(0,5).map(p=>add(p[2],[0,.001,-.001])),.00125,'scarf',4);
  beam([s*.106,.398,-.141],[s*.107,.4,-.147],.006,'hub',7,true);
  const pt=hoodRows[2][s===1?1:8],mid=[s*.032,.306,.214],u=hoodRows[3][s===1?2:7];
  quad(pt,mid,[0,.266,.193],null,'panel');
  quad(mid,u,pt,null,'lining');
  pipe([pt,mid,[0,.297,.212]],.0029,'shade',4);
 }
 if(!she){
  // Diagonal canvas book bag for the rider on the blue diamond frame.
  const strap=[[.127,.42,.124],[.156,.492,.043],[.147,.49,-.062],[.12,.432,-.134],
   [.064,.384,-.175],[.004,.337,-.17],[-.101,.241,-.112],[-.161,.167,-.012],[-.16,.126,.125]];
  tape(strap,[.038,-.013,0],'canvas');
  pipe([[.047,.359,-.18],[.009,.368,-.18],[-.006,.345,-.176],[.029,.335,-.176],[.047,.359,-.18]],.003,'brass',5);
  tape([[.151,.45,.122],[.119,.406,.184],[.081,.338,.227],[-.017,.225,.211],[-.117,.15,.226]],[.049,-.011,0],'canvas');
  pipe([[-.165,.142,.098],[-.069,.148,.169],[.097,.178,.154],[.151,.199,.053]],.013,'belt',5);
  set('pack');
  loft([[-.032,.099,.058],[0,.166,.067],[.051,.174,.079],[.174,.165,.071],[.203,.148,.062],[.212,.085,.027]],i=>i===0?'fold':'pack',16,.48);
  loft([[.074,.129,.025,.066],[.096,.172,.034,.062],[.171,.169,.049,.041],[.207,.153,.07,.014],[.219,.129,.058]],i=>i<1?'fold':'canvas',14,.48);
  for(const s of [-1,1]){
   const x=s*.102;box(x,.078,.098,.024,.108,.012,'belt');
   box(x,.09,.106,.031,.028,.013,'rim');box(x,.09,.113,.019,.014,.004,'belt');
  }
 }
 set('head');
 // A quiet, attentive adult expression: raised gaze, amber irises, angled
 // brows, a sculpted bridge and chin. Eyelids follow the real face patch.
 const cheek=she?1.035:1.088;
 const profile=[
  [.012,.014,.027,-.051],[.017,.027,.039,-.047],[.022,.036,.05,-.041],
  [.03,.047,.061,-.033],[.039,.058,.069,-.0255],[.046,.064,.074,-.0238],
  [.052,.068,.079,-.021],[.058,.072,.082,-.018],[.066,.076,.086,-.0135],[.072,.08,.087,-.013],
  [.082,.085,.092,-.009],[.092,.089,.093,-.007],
  [.101,.091,.093,-.006],[.111,.092,.091,-.005],
  [.122,.092,.093,-.005],[.135,.091,.094,-.005],
  [.151,.089,.096,-.004],[.169,.087,.092,-.001],
  [.192,.08,.083,.002],[.219,.056,.057,.01],[.23,.006,.01,.013]];
 const nc=48;
 const skinRings=profile.map(([y,w,d,z])=>Array.from({length:nc},(_,j)=>{
  const a=j*TAU/nc,dx=cos(a),front=sin(a);
  // Slightly fuller planes near the cheekbones than an ellipsoid.
  return [w*dx*cheek,y,z+d*front*(front<0?1+.24*dx*dx:1.12)];
 }));
 surf(skinRings,i=>i===0?'skin':'face');
 function skinZ(x,y){
  let i=0;while(i<profile.length-2&&profile[i+1][0]<y)i++;
  function at(i){
   const ring=skinRings[i];let j=36;
   while(j<47&&ring[j+1][0]<abs(x))j++;
   const l=ring[j],r=ring[(j+1)%nc];
   return mix(l[2],r[2],clamp((abs(x)-l[0])/(r[0]-l[0]),0,1));
  }
  return mix(at(i),at(i+1),clamp((y-profile[i][0])/(profile[i+1][0]-profile[i][0]),0,1));
 }
 const skinAt=(x,y,t=.001)=>[x,y,skinZ(x,y)-t];
 function brush(path,tint,lift=.001){
  const q=path.map(([x,y,w])=>[skinAt(x,y+w,lift),skinAt(x,y-w,lift)]);
  for(let i=1;i<q.length;i++)quad(q[i-1][0],q[i-1][1],q[i][1],q[i][0],tint);
 }
 for(const s of [-1,1]){
  egg([s*.089,.091,.001],.015,.023,.015,'skin',9,5);
  egg([s*.098,.093,-.004],.007,.015,.01,'ear',8,4);
  if(she)egg([s*.093,.071,-.005],.004,.004,.004,'brass',6,4);
  const line=(spec,m,h)=>brush(spec.map(([x,y,w])=>[x*s*cheek,y,w]),m,h);
  line([[.018,.107,.0002],[.025,.108,.0032],[.033,.1088,.0049],
   [.042,.109,.0057],[.051,.11,.0047],[.06,.111,.002],[.065,.111,.0001]],'snow',.0012);
  const x=s*.0385*cheek;
  egg(skinAt(x,.11,.002),.0084,.0079,.0021,'eye',12,5);
  egg(skinAt(x,.1095,.0039),.0066,.0057,.0015,'iris',10,4);
  egg(skinAt(x,.1065,.0051),.0039,.00154,.0007,'brass',8,3);
  egg(skinAt(x,.111,.005),.0036,.0052,.0011,'eye',9,4);
  egg(skinAt(x-.0025,.113,.006),.00182,.0018,.001,'spark',6,4);
  line([[.018,.1065,.0002],[.024,.112,.0011],[.033,.1145,.00155],
   [.042,.1152,.002],[.051,.1152,.0022],[.06,.113,.0016],[.067,.115,.0002]],'lash',.0057);
  line([[.027,.103,.0002],[.04,.1025,.00052],[.05,.104,.00057],[.056,.106,.0001]],'lip',.0016);
  line([[.021,.118,.0001],[.034,.1195,.0008],[.048,.1196,.00065],[.058,.118,.00008]],'ear',.0016);
  const arch=she?.132:.128,base=she?.1275:.122;
  line([[.015,base,.0006],[.025,base+.0026,.00225],[.039,arch-.001,.00256],
   [.049,arch,she?.00194:.00236],[.061,arch-.002,.0014],[.07,arch-.006,.0002]],'brow',.0023);
  line([[.049,.09,.00008],[.056,.0905,.00077],[.063,.091,.00095],[.068,.092,.00008]],'blush',.001);
  // Paired triangular planes turn the nose instead of adding a sphere.
  const a=skinAt(0,.111,.0012),b=skinAt(s*.009,.077,.0002),c=skinAt(0,.081,.012),d=skinAt(s*.005,.073,.004);
  const slope=skinAt(0,.094,.005),e=skinAt(s*.004,.09,.001);
  quad(a,e,slope,null,s>0?'skin':'face');quad(slope,e,b,c,s>0?'skin':'face');
  quad(c,b,d,skinAt(0,.076,.009),'blush');
  line([[.004,.073,.0001],[.006,.073,.00075],[.009,.0734,.0002]],'ear',.0034);
 }
 brush([[-.021,.056,.0002],[-.017,.054,.0011],[-.009,.0525,.0013],[0,.052,.0012],
   [.009,.0527,.0013],[.016,she?.0545:.053,.0011],[.021,she?.0575:.054,.0002]],'lip',.0028);
 brush([[-.009,.048,.0001],[0,.047,.0009],[.011,.049,.0001]],'blush',.0013);
 // Each lock is a tapered ribbon with a rounded spine, shadow plane and
 // painted glint. Hairline roots overlap, but the split tips move freely.
 function lock(points,width,normal,tone='hair',glint=false){
  // Subdivide only the silhouette and flyaway strands; rounded Catmull
  // interpolation preserves each designed point and keeps widths smooth.
  const dense=[],widths=[],steps=width[0]<.004?4:2;
  for(let j=0;j<points.length-1;j++){
   const a=points[max(0,j-1)],b=points[j],c=points[j+1],d=points[min(points.length-1,j+2)];
   for(let q=0;q<steps;q++){
    const t=q/steps;
    dense.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*v-a[k]-3*c[k]+d[k])))));
    widths.push(mix(width[j],width[j+1],t));
   }
  }
  dense.push(points.at(-1));widths.push(width.at(-1));
  points=dense;width=widths;
  let prevAxis;
  const layers=points.map((p,j)=>{
   const axis=unit(sub(points[min(j+1,points.length-1)],points[max(0,j-1)]));
   let across=unit(cross(axis,normal));
   if(prevAxis&&dot(prevAxis,across)<0)across=mul(across,-1);
   prevAxis=across;
   const out=unit(cross(across,axis)),w=width[j];
   return (steps===4?[-1,0,1]:[-1,-.58,.03,.63,1]).map((f,k)=>{
    const x=add(add(p,mul(across,w*f)),mul(out,w*(.28-.39*f*f)));
    return [x,unit(add(out,mul(across,.73*f)))];
   });
  });
  let prev;
  for(let j=0;j<layers.length;j++){
   const q=layers[j].map(([p,n],i)=>pt(p,n,i===0?'hairLow':glint&&i===1&&j>0&&j<layers.length-1?'hairLit':tone,
      1,i===4?.67:i===2?1.06:1));
   if(prev)for(let i=0;i<q.length-1;i++)face(prev[i],prev[i+1],q[i+1],q[i]);
   prev=q;
  }
  if(glint&&points.length>4){
   const pts=layers.slice(2,-3).filter((r,i)=>i%2===0).map(row=>add(row[1][0],mul(row[1][1],.0008)));
   for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],.00073,'copper',3);
  }
 }
 // Crown: three volumes, the middle part shifts subtly to the right.
 egg([0,.163,.031],.102,.083,.105,'hairLow',18,10);
 egg([.031,.184,.003],.071,.064,.102,'hair',16,8);
 egg([-.036,.186,.002],.068,.068,.102,'hair',16,8);
 // Fill behind the ear and the nape; keep the cheek silhouette open.
 loft([[she?.001:.041,.047,.025,.062],[she?.032:.066,.085,.052,.063],
   [.11,.104,.074,.058],[.176,.1,.081,.041],[.215,.076,.084,.027]],'hairLow',16);
 set('hair');
 const count=she?17:14;
 for(let i=0;i<count;i++){
  const a=PI*(i/(count-1)*1.27-.135),x=cos(a),z=sin(a),q=sin(i*7.81),w=cos(i*2.7531);
  const slot=abs(x)>.83;
  const length=she?.013+.016*q+.014*w:.086+.022*q;
  const tip=(she?.017:0)+.016*q;
  const a0=[x*.108,.169+.007*w,.026+z*.125],a1=[x*.116,.115+.009*q,.042+z*.114];
  const a2=[x*(.133+.008*w),length+.052,.068+z*.119];
  const a3=she?[x*(.131+.012*q)+tip,length+.009,.089+z*.117]:[x*.11,length-.013,.075+z*.074];
  const a4=she?[x*(.097+.019*w)+tip*1.4,length-.008,.114+z*.092]:[x*.109+.012*q,length-.026,.073+z*.06];
  lock([[x*.036,.241,.019+z*.046],[x*.087,.209,.021+z*.112],a0,a1,a2,a3,a4],
   [.02,.037,.037,.039,.032,.02,.0004],[x,.225,z],i%4===0?'hairLow':'hair',i%3!==1);
  if(she&&slot&&i%2===0)lock([a0,add(a1,[x*.012,.005,0]),add(a2,[x*.021,.012,.016]),
   add(a3,[x*.014,.002,.023]),add(a4,[x*.022,.017,.031])],[.002,.005,.004,.003,.0002],[x,0,z],'hairLit');
  if(she&&i%3===1){
   // Longer wind ribbons break the bob into larger offset planes in profile.
   lock([a0,add(a1,[x*.019,.032,z*.018]),add(a2,[x*.018,.025,z*.022]),
    add(a3,[x*.024,.016,.042]),add(a4,[x*.03,.034,.042])],
    [.0026,.0085,.01,.0033,.00016],[x,.24,z],i%2?'hair':'hairLow',true);
  }
 }
 set('head');
 for(const s of [-1,1]){
  // Centre part and face-framing fringe; the two sides are intentionally unequal.
  for(let i=0;i<5;i++){
   const v=i*.009,x=s*(.061+v),dx=s*.01,stagger=sin(i*2.112+s*.8);
   const end=she?.117+.031*stagger-.009*i:.121+.018*stagger+.002*i;
   const start=.008*s+.009;
   lock([[start,.244-.003*i,.018-i*.015],[start+.033*s,.239+.006*stagger,-.056+i*.002],
     [x*.78,.196+.011*stagger,-.099+v],[x,.154+.016*stagger,-.094+v*.73],
     [x+dx-.011*s*stagger,end+.008,-.078+v*1.03],[x+dx*.55-.018*s*stagger,end-.012,-.074+v*1.3]],
    [.011,.024,.022,.016,.008,.0003],[s*.42,.18,-1],i%3===1?'hairLow':'hair',i%2===0);
  }
  lock([[s*.02,.226,-.065],[s*.054,.196,-.093],[s*.079,.146,-.077],
    [s*.091,.106,-.057],[s*.09,.071,-.048],[s*.073,.049,-.04]],
   [.012,.022,.016,.011,.006,.0004],[s*.72,.11,-1],'hair',true);
  // Two light flyaways keep a crisp, asymmetrical profile at road speed.
  lock([[.011,.239,-.044],[s*.026,.257,-.063],[s*.069,.234,-.087],[s*.086,.185,-.069],
    [s*.104,.159,-.066],[s*.108,.135,-.044]],[.001,.0019,.0022,.0018,.0009,.00012],[.42*s,.1,-1],'hairLow');
 }
 if(she){
  lock([[.012,.245,-.024],[.008,.234,-.064],[-.018,.192,-.107],[-.053,.159,-.101],[-.076,.132,-.078],[-.081,.093,-.069]],
   [.007,.012,.009,.004,.003,.0001],[-.3,.09,-1],'hair',true);
  lock([[.004,.239,-.034],[.019,.22,-.088],[.029,.191,-.109],[.023,.161,-.115],[.007,.137,-.108],[.004,.128,-.107]],
   [.002,.003,.0027,.0017,.0011,.0001],[.12,.16,-1],'hair');
  lock([[.013,.235,-.034],[.025,.209,-.095],[.046,.169,-.103],[.072,.142,-.087],[.077,.098,-.079],[.056,.063,-.077]],
   [.003,.004,.005,.004,.003,.0001],[.28,.23,-1],'hair');
 }
 if(!she)for(let i=0;i<5;i++){
  const x=(i-2)*.017;
  lock([[x+.014,.238,-.044],[x+.015,.215,-.085],[x,.167,-.106],[x-.014,.128+.016*cos(i*1.6),-.101]],
    [.012,.018,.013,.0002],[0,.1,-1],i%2?'hair':'hairLow',i%2===1);
 }
 if(she)fitPortrait(V,names);
 if(V.length/10>65535)throw Error('Bike mesh exceeds 16-bit index range');
 const v=new Float32Array(V),index=new Uint16Array(indices),packed=new Float32Array(V.length/10*7);
 const special=Object.fromEntries(materials.map((m,i)=>[m,i]));
 let cache='';
 function prepare(b,cam,dusk){
  const season=root.BuptSeasons?.current||'autumn',winter=season==='winter';
  const key=[season,b.ground,b.x,b.z,b.yaw,b.dist,b.roll,b.steer,b.effort,b.nod,b.rough,b.foot,b.braking,b.crank,b.spin,b.chain,b.speed,cam.x,cam.y,cam.z,dusk].join(',');
  if(cache===key)return false;
  const pose=rig(b,style),bones=names.map(n=>pose[n]);
  const lx=dusk?-.774:-.442,ly=dusk?.342:.799,lz=dusk?-.531:-.408;
  for(let i=0,k=0;i<v.length;i+=10,k+=7){
   const T=bones[v[i+7]],id=v[i+6],x=v[i],y=v[i+1],z=v[i+2];
   const X=T[0]*x+T[3]*y+T[6]*z+T[9],Y=T[1]*x+T[4]*y+T[7]*z+T[10],Z=T[2]*x+T[5]*y+T[8]*z+T[11];
   packed[k]=X;packed[k+1]=Y;packed[k+2]=Z;
   const c=paints[id];let r=c[0],g=c[1],blue=c[2],opacity=v[i+8];
   if(id===special.halo)opacity*=dusk?1:.001;
   else if(id===special.redGlow)opacity*=b.braking?(dusk?1:.52):dusk?.285:.001;
   else if(id===special.tail){
    if(b.braking){r=1;g=.38;blue=.14}else if(dusk){r=1;g=.168;blue=.06}
   }else if(id===special.lamp&&dusk){r=1;g=1;blue=.877}
   else if(id!==special.shadow){
    const u=v[i+3],vv=v[i+4],w=v[i+5];
    let nx=T[0]*u+T[3]*vv+T[6]*w,ny=T[1]*u+T[4]*vv+T[7]*w,nz=T[2]*u+T[5]*vv+T[8]*w;
    const vx=cam.x-X,vy=cam.y-Y,vz=cam.z-Z;
    const norm=(nx*vx+ny*vy+nz*vz<0?-1:1)/sqrt(nx*nx+ny*ny+nz*nz||1);
    nx*=norm;ny*=norm;nz*=norm;
    const d=1/sqrt(vx*vx+vy*vy+vz*vz||1);
    const nv=min(1,(vx*nx+vy*ny+vz*nz)*d);
    const ndl=nx*lx+ny*ly+nz*lz;
    const r0=1-nv,rim=r0*r0*r0;
    // Broad cool half-tones and a sharp sun ribbon; only enamel and
    // polished fittings get a tight highlight. The cloth stays matte.
    const sun=clamp((ndl+.15)*2.2,0,1),edge=sun*sun*(3-2*sun);
    let spec=.026*rim;
    if(c[3]>.07){
     const refl=max(0,2*nv*ndl-(vx*lx+vy*ly+vz*lz)*d),q=refl*refl,q4=q*q,q8=q4*q4;
     spec+=c[3]*(q8*q8+.122*rim+.107*max(0,ny));
    }
    const occ=v[i+9],shade=1-edge;
    const lit=occ*(.79+.15*ny+.141*edge+.076*max(0,ndl)+.071*rim)*(.91+.09*min(1,Y*1.83));
    r=r*lit*(dusk?.951:winter?.985:1.012)+spec+.054*edge*(dusk?1:.18);
    g=g*lit*(dusk?.84:1.008)+spec+.018*shade;
    blue=blue*lit*(dusk?.815:winter?1.065:.991)+spec+.033*shade+(winter?.016:0);
    if(dusk){r+=.059*edge;g+=.033*edge;blue+=.045*shade}
   }
   packed[k+3]=min(1,r);packed[k+4]=min(1,g);packed[k+5]=min(1,blue);
   packed[k+6]=-max(.0001,opacity);
  }
  cache=key;return true;
 }
 return {packed,index,prepare,parts:names,style,invalidate(){cache=''}};
}
// Measured displacements (mm) from three editable Blender 4.3 lattices.
// Rows are U across, V up, W toward the back. Apply in bone-local space
// just once, before creating immutable buffers; no Blender dependency at run time.
function fitPortrait(V,names){
 const cages={
  hair:{center:[0,0.107,0.108],span:[0.36,0.316,0.39],size:[3,4,3],mm:[
    -11,-5,-9,1,-1,-5,13,3,-1,
    -12.333,-4.667,2.333,0.667,-2,5,13.667,0.667,7.667,
    -7.667,-1.333,1.667,0.333,0,3,8.333,1.333,4.333,
    0,0,0,0,0,0,0,0,0,
    -7,2,4,5,6,8,17,10,12,
    -9.667,-1.667,9.333,3.333,1,12,16.333,3.667,14.667,
    -6.333,-1.333,1.667,1.667,0,3,9.667,1.333,4.333,
    0,0,0,0,0,0,0,0,0,
    -7,9,17,5,13,21,17,17,25,
    -9.667,1.333,16.333,3.333,4,19,16.333,6.667,21.667,
    -6.333,-1.333,1.667,1.667,0,3,9.667,1.333,4.333,
    0,0,0,0,0,0,0,0,0
   ]},
  head:{center:[0,0.127,0.015],span:[0.268,0.282,0.312],size:[3,5,3],mm:[
    8,-3,3,0,-3,3,-8,-3,3,
    2,-1,0,0,-1,0,-2,-1,0,
    -1,2,-1,0,2,-1,1,2,-1,
    -8,0,-2,0,1,-2,8,0,-2,
    -3,2,2,0,2,2,3,2,2,
    5,-2,5,0,-2,5,-5,-2,5,
    -1,-1,0,0,-1,0,1,-1,0,
    -1,1,-1,0,1,-1,1,1,-1,
    -8,-1,1,0,0,1,8,-1,1,
    -3,2,2,0,2,2,3,2,2,
    2,-1,7,0,-1,7,-2,-1,7,
    -4,-1,0,0,-1,0,4,-1,0,
    -1,0,-1,0,0,-1,1,0,-1,
    -8,-2,4,0,-1,4,8,-2,4,
    -3,2,2,0,2,2,3,2,2
   ]},
  torso:{center:[0,0.25,0.02],span:[0.52,0.754,0.504],size:[3,5,3],mm:[
    0,0,0,0,0,0,0,0,0,
    0,0,0,0,0,0,0,0,0,
    -4,-1,-3,0,-1,-1,4,-1,-3,
    -5,2,-5,0,2,-4,5,2,-5,
    9,9,-16,0,9,-8,-9,9,-16,
    0,0,0,0,0,0,0,0,0,
    0,0,0,0,0,0,0,0,0,
    -4,1,-3,0,1,-1,4,1,-3,
    -5,-3,-5,0,-3,-4,5,-3,-5,
    9,-9,-16,0,-9,-8,-9,-9,-16,
    0,0,0,0,0,0,0,0,0,
    0,0,0,0,0,0,0,0,0,
    -4,1,-3,0,1,-1,4,1,-3,
    -5,-3,-5,0,-3,-4,5,-3,-5,
    9,-9,-16,0,-9,-8,-9,-9,-16
   ]}
 };
 const d=[0,0,0],offset=[0,0,0],J=[1,0,0,0,1,0,0,0,1],f=[0,0,0];
 for(let i=0;i<V.length;i+=10){
  const cage=cages[names[V[i+7]]];if(!cage)continue;
  const {center,span,size,mm}=cage;
  for(let a=0;a<3;a++){
   d[a]=(size[a]-1)/span[a];
   const u=clamp((V[i+a]-center[a])*d[a]+(size[a]-1)*.5,0,size[a]-1);
   offset[a]=min(size[a]-2,Math.floor(u));f[a]=u-offset[a];
   J[a*3]=a===0?1:0;J[a*3+1]=a===1?1:0;J[a*3+2]=a===2?1:0;
  }
  const first=offset[0]+size[0]*(offset[1]+size[1]*offset[2]);
  for(let w=0;w<2;w++)for(let v=0;v<2;v++)for(let u=0;u<2;u++){
   const wx=u?f[0]:1-f[0],wy=v?f[1]:1-f[1],wz=w?f[2]:1-f[2];
   const k=3*(first+u+size[0]*(v+size[1]*w));
   for(let a=0;a<3;a++){
    const delta=.001*mm[k+a];
    V[i+a]+=delta*wx*wy*wz;
    J[a]+=(u?1:-1)*d[0]*delta*wy*wz;
    J[a+3]+=(v?1:-1)*d[1]*delta*wx*wz;
    J[a+6]+=(w?1:-1)*d[2]*delta*wx*wy;
   }
  }
  // Preserve hand-painted normals under a non-uniform deformation.
  const x=V[i+3],y=V[i+4],z=V[i+5];
  for(let a=0;a<3;a++){
   const b=(a+1)%3,c=(a+2)%3;
   V[i+3+a]=x*(J[b+3]*J[c+6]-J[b+6]*J[c+3])+y*(J[b+6]*J[c]-J[b]*J[c+6])+z*(J[b]*J[c+3]-J[b+3]*J[c]);
  }
 }
}
const api={create,rig,build,setRider,get rider(){return rider}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.BuptBicycle=api;
})(typeof window!=='undefined'?window:globalThis);
