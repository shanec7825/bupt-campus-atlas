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
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const R=.332, AX=.501, FOOT=R+AX+.004, WIDTH=.344, GROUND=.024;
const CRANK=.163, GEAR=.097, COG=.041, BB=.078, H=.298;
const TRACE=19,FADE=.54;
const RIDGE=[10.9,14.15,.28,.0038];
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
 // Pitch is a two-tyre measurement, not a periodic tilt animation.
 // The lateral pair lets the contact shadows follow the berm too.
 function contact(s,net){
  const trail=net.terrain?.windPark?.trail;
  const {x,z,yaw}=s;
  s.ground=height(net,x,z);s.grade=s.camber=0;
  if(!trail||trail.clearance(x,z)>4.2)return;
  const sn=sin(yaw),cs=cos(yaw);
  const front=height(net,x+sn*AX,z-cs*AX),rear=height(net,x-sn*AX,z+cs*AX);
  s.ground=(front+rear)*.5;
  s.grade=atan2(front-rear,2*AX);
  s.camber=atan2(height(net,x+.28*cs,z+.28*sn)-height(net,x-.28*cs,z-.28*sn),.56);
 }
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
   if(abs(dx)>25||abs(dz)>25)continue;
   const along=(dx*sn-dz*cs)*sign;
   if(along<0||abs(dx*cs+dz*sn)>(q.type==='cat'?.94:1.09))continue;
   gap=min(gap,along-(q.type==='cat'?1.56:1.91));
  }
  return sqrt(9.4*max(0,gap));
 }
 function board(net,open,x,z,yaw,roadOnly=false){
  const fit=(u,v,a)=>(!roadOnly||terrain?.onRoad(net,u,v))&&!collision(net,open,u,v,a);
  function spawn(x,z,a){
   const s={x,z,ground:0,yaw:wrap(a),speed:0,turn:0,steer:0,roll:0,nod:0,crank:2.94,chain:0,spin:0,cadence:0,effort:0,
    rough:0,dist:0,foot:1,braking:false,blocked:false,yielding:false,reason:'',delay:0,surface:floor(net,x,z),
    skid:0,rearSpin:0,trace:[],tick:0,practice:null,race:null,
    hop:null,hopCooldown:0,hopHintTime:0,hopBrake:0,hopHeld:false,lastHop:0};
   contact(s,net);return s;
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
 // Only the dedicated Windfield line permits a guided backflip.
 function runway(net,open,line,from=0){
  const end=line.run+line.speed*line.flight+line.exit;
  for(let d=from;d<end+.09;d+=.09){
   const x=line.x+d*sin(line.yaw),z=line.z-d*cos(line.yaw);
   const hit=collision(net,open,x,z,line.yaw,.41);
   if(hit)return hit;
   if(floor(net,x,z)!=='walk')return 'surface';
  }
  return '';
 }
 function practice(net,open,go=false){
  const l=net.terrain?.windPark?.jump;
  if(!l||collision(net,open,l.x,l.z,l.yaw))return null;
  const b=board(net,open,l.x,l.z,l.yaw),risk=runway(net,open,l);
  // Set the initial pedal phase so both cranks level off just at the lip.
  b.crank=wrap((l.run-.6)*COG/(R*GEAR)-PI/2);b.foot=0;
  b.practice={phase:risk?'blocked':go?'run':'ready',time:0,turn:0,lift:0,tuck:0,compress:0,shot:.32};
  b.blocked=!!risk;b.reason=risk;b.yielding=risk==='yield';
  return b;
 }
 function drill(prev,net,open,input,dt){
  const l=net.terrain?.windPark?.jump;
  if(!l){const b={...prev,practice:null};halt(b);return b}
  const s={...prev},p=s.practice={...s.practice};
  if(p.phase==='ready'&&input.forward&&!input.brake&&!input.reverse){
   const fresh=practice(net,open,true);
   if(fresh)return drill(fresh,net,open,input,dt);
   p.phase='blocked';s.reason='yield';s.yielding=s.blocked=true;
  }
  if(p.phase==='run'&&(input.brake||input.reverse||input.left||input.right)){
   p.phase='cancel';p.time=0;
  }
  // Split a large frame exactly on launch, touchdown and the stopping
  // point. Ground speed is continuous through both edges of the arc.
  const runTime=2*l.run/l.speed,rollTime=2*l.exit/l.speed;
  for(let remain=dt;remain>1e-9;){
   const phase=p.phase,run=phase==='run',air=phase==='air',land=phase==='land';
   if(!run&&!air&&!land&&phase!=='cancel')break;
   const length=run?runTime:air?l.flight:land?rollTime:1.25;
   const h=min(remain,1/90,length-p.time);
   remain-=h;p.time+=h;
   const t=p.time/length,old=s.speed;
   const speed=run?l.speed*t:air?old:land?l.speed*(1-t):max(0,old-h*7.85);
   const travel=(old+speed)*.5*h;
   const x=s.x+travel*sin(l.yaw),z=s.z-travel*cos(l.yaw);
   const hit=collision(net,open,x,z,l.yaw,.41);
   if(hit){
    // If a path is edited or an actor unexpectedly cuts in, there is no
    // teleport to the far side. Finish any rotation over the last safe spot.
    s.speed=0;s.blocked=true;s.reason=hit;s.yielding=hit==='yield';
    if(!air){p.phase='blocked';p.compress=p.tuck=0;s.foot=1;break}
   }else{
    s.x=x;s.z=z;s.dist+=travel;s.speed=speed;
   }
   contact(s,net);
   const roll=air?l.speed*h:hit?0:travel;
   s.spin=wrap(s.spin-roll/R);s.rearSpin=s.spin;
   const pedal=run?1-smooth((s.dist-l.run+1.2)/1.2):0;
   s.cadence=pedal*(old+speed)*.5/R*COG/GEAR;
   s.crank=wrap(s.crank-s.cadence*h);s.chain-=s.cadence*h*GEAR;
   s.effort=ease(s.effort,pedal,8,h);
   s.foot=land||phase==='cancel'?smooth(1-s.speed/1.35):0;
   s.braking=land||phase==='cancel'||s.blocked;
   if(run){
    p.compress=smooth((s.dist-l.run+1.75)/1.1)*(1-smooth((s.dist-l.run+.65)/.65));
    p.shot=.32+.68*smooth((t-.16)/.84);
   }else if(air){
    // A 9.81 m/s² flight envelope. Ramp angular velocity in and out
    // over 18% of the arc, with a steady spin while the rider tucks.
    const edge=.18;
    const phase=t<edge?t*t/(2*edge):t>1-edge?1-edge-(1-t)**2/(2*edge):t-edge*.5;
    // The ramp and knuckle share a level crown. Convert the ballistic
    // height to clearance above the current (moving) shadow plane.
    p.lift=max(0,p.crown+4.905*l.flight*l.flight*t*(1-t)-s.ground);
    p.turn=TAU*phase/(1-edge);
    p.tuck=smooth(t/.31)*smooth((1-t)/.31);
   }else{
    p.shot=ease(p.shot,.32,2.4,h);
    p.compress=land?sin(PI*min(1,p.time/.37))**2:ease(p.compress,0,12,h);
   }
   if(p.time>=length-1e-9||phase==='cancel'&&s.speed===0){
    p.time=0;
    if(run){
     const risk=runway(net,open,l,l.run);
     if(risk){p.phase='cancel';s.reason=risk;s.yielding=risk==='yield';continue}
     p.phase='air';p.crown=s.ground;p.compress=0;s.crank=-PI/2;s.cadence=0;
    }else if(air){
     p.turn=TAU;p.lift=p.tuck=0;p.phase=s.blocked?'blocked':'land';
     if(s.blocked)s.foot=1;
    }else{
     p.phase=land?'done':s.reason?'blocked':'cancelled';
     s.blocked=!!s.reason;s.speed=0;s.braking=false;s.foot=1;p.compress=0;
    }
   }
  }
  return s;
 }
 // The T shortcut opts into a gentle line guide. Actual input takes
 // priority; it will never steer a rider back across open ground.
 function circuit(net,open){
  const a=net.terrain?.windPark?.trail?.start;
  if(!a||collision(net,open,a.x,a.z,a.yaw))return null;
  const b=board(net,open,a.x,a.z,a.yaw);
  b.race={laps:0,best:0,last:0,clock:0,sector:0,live:true,prev:0,assist:1,notify:0,
   next:0,line:0,safe:0,recovered:false};
  return b;
 }
 function checkpoint(r,t,q,h,v){
  r.notify=max(0,r.notify-h);
  if(!q?.inside){r.live=false;r.sector=0;r.prev=null;r.recovered=false;return}
  const s=q.s;
  if(s<1||s>t.length-1)r.safe=0;
  else if(q.bend&&q.t>119&&q.t<121)r.safe=q.south?t.half+120:120;
  else if(q.south&&q.t<1)r.safe=t.half;
  if(r.live&&(r.clock>0||v>.1))r.clock+=h;
  if(r.prev!==null&&r.prev>t.length-2&&s<2&&v>0){
   if(r.live&&r.sector===3){
    r.last=r.clock;r.laps++;r.best=r.best?min(r.last,r.best):r.last;r.notify=3;
   }
   r.live=true;r.sector=0;r.clock=0;r.recovered=false;
  }
  if(r.prev!==null&&r.prev<2&&s>t.length-2){r.live=false;r.sector=0}
  if(r.live&&r.sector<3&&s>=(r.sector+1)*t.length/4&&s<(r.sector+1)*t.length/4+2)r.sector++;
  r.prev=s;
 }
 // Short, world-anchored scuff marks from the rear contact patch. A
 // time and a distance bound keep both render paths cheap on long turns.
 function trace(s,net,h){
  if(!s.trace.length&&abs(s.skid)<.105)return;
  s.tick+=h;
  while(s.trace.length&&(s.tick-s.trace[0].t>FADE||s.dist-s.trace[0].d>2.86))s.trace.shift();
  if(s.hop?.phase==='air'||abs(s.skid)<.105||s.speed<2.2)return;
  const last=s.trace.at(-1);
  if(last&&s.dist-last.d<.135)return;
  const x=s.x-AX*sin(s.yaw),z=s.z+AX*cos(s.yaw);
  if(s.trace.length>=TRACE)s.trace.shift();
  s.trace.push({x,z,y:GROUND+height(net,x,z)+.012,t:s.tick,d:s.dist,skid:s.skid,yaw:s.yaw});
 }

 // F is a normal bunny hop, never an alternative collision layer. Test
 // the whole launch-to-landing corridor at the current velocity and
 // continue sweeping each physics slice in case a pedestrian moves in.
 function safeJump(b,net,open,speed,vy,wide){
  const d=speed*(vy/4.905+(wide?.31:.075))+.29;
  for(let i=0;i<=Math.ceil(d/.20);i++){
   const u=min(i*.2,d),x=b.x+sin(b.yaw)*u,z=b.z-cos(b.yaw)*u;
   if(collision(net,open,x,z,b.yaw,.35))return false;
  }
  return true;
 }
 function hint(s,msg){
  s.hopHint=msg;s.hopHintTime=.78;
 }
 function pushOff(s,net,open,strip,auto,launch){
  const park=!!net.terrain?.windPark&&s.z>254;
  const jumpLine=strip?.lane===1&&!strip.south&&strip.inside&&strip.t>=24&&strip.t<31.47;
  const vel=jumpLine?(auto?3.36:4.08):park?(strip?.inside?3.44:3.13):2.32;
  if(s.speed<1.92||s.yielding||s.blocked||s.braking||abs(s.skid)>.097||abs(s.roll)>.41||abs(s.turn)>.74){
   if(!auto)hint(s,s.speed<1.92?'先向前骑到 7 km/h':'先稳住车身');
   return false;
  }
  if(!safeJump(s,net,open,s.speed,vel,park)){
   if(!auto)hint(s,'落点有阻挡');
   return false;
  }
  const h=s.hop={phase:'load',time:0,compress:0,turn:0,lift:0,tuck:0,auto,kicker:jumpLine};
  if(launch){
   h.phase='air';h.world=s.ground;h.start=s.dist;
   // Use vertical velocity in world metres/s, not a fixed-duration
   // screen-space animation. An uphill landing happens sooner.
   h.vy=vel+clamp(s.speed*sin(s.grade),-.68,.88);
   h.initial=h.vy;h.spin=s.speed/R;h.incline=s.grade;
   s.foot=0;s.cadence=0;s.skid=0;s.hopHintTime=0;
  }
  return true;
 }
 function fly(s,net,open,trail,input,h){
  const jump=s.hop;
  const d=s.speed*h;
  const x=s.x+d*sin(s.yaw),z=s.z-d*cos(s.yaw);
  const hit=collision(net,open,x,z,s.yaw,max(.18,abs(s.roll)));
  if(hit){
   s.blocked=true;s.reason=hit;s.yielding=hit==='yield';s.speed=0;jump.hit=hit;
  }else if(!jump.hit){
   s.x=x;s.z=z;s.dist+=d;
  }
  if(jump.hit){s.reason=jump.hit;s.blocked=true;s.yielding=jump.hit==='yield'}
  if(input.brake||input.reverse)jump.brake=true;
  s.braking=!!(jump.brake||jump.hit);
  s.steer=ease(s.steer,0,9,h);s.turn=ease(s.turn,0,8,h);
  s.roll=ease(s.roll,(Number(!!input.right)-Number(!!input.left))*.13,5,h);
  s.nod=ease(s.nod,0,9,h);
  s.rough=ease(s.rough,0,18,h);s.effort=ease(s.effort,0,8,h);
  s.spin=wrap(s.spin-jump.spin*h);s.rearSpin=s.spin;
  s.foot=0;contact(s,net);
  jump.time+=h;jump.world+=(jump.vy-4.905*h)*h;jump.vy-=9.81*h;
  jump.lift=max(0,jump.world-s.ground);
  if(jump.lift<=0){
   jump.phase='land';jump.time=0;jump.turn=jump.tuck=0;
   jump.distance=s.dist-jump.start;
   s.lastHop=jump.distance;s.hopCooldown=.39;
   if(jump.brake)s.hopBrake=.16;
   if(!jump.hit)hint(s,(jump.kicker?'飞台落地 · ':'着地 · ')+jump.distance.toFixed(1)+' m');
  }else{
   const u=clamp(jump.time*4.905/jump.initial,0,1);
   const weight=smooth(jump.lift/.16);
   jump.turn=weight*clamp(jump.incline*.28+.21*cos(PI*u)-s.grade,-.45,.45);
   jump.tuck=.77*weight*smooth(jump.time/.14);
  }
  trace(s,net,h);
  if(s.race)checkpoint(s.race,trail,trail.sample(s.x,s.z),h,s.speed);
 }
 // The next choice is committed only at a fork. Natural manual entry is
 // recognised too. No snapping between lanes or teleporting across trees.
 function routeLine(s,net){
  if(!s?.race)return;
  const t=net.terrain?.windPark?.trail;if(!t)return;
  const r=s.race,a=t.sample(s.x,s.z);
  r.next=(r.next+1)%t.lines.length;
  if(a&&(a.t<5||a.t>=86))r.line=r.next;
  hint(s,(r.line===r.next?'当前 · ':'下个岔口 · ')+t.lines[r.next]);
 }
 function recover(s,net,open){
  const t=net.terrain?.windPark?.trail;
  if(!t||!s?.race)return null;
  const d=s.race.safe||0,p=t.at(d);
  if(collision(net,open,p.x,p.z,p.yaw))return null;
  const b=board(net,open,p.x,p.z,p.yaw);
  b.race={...s.race,live:false,sector:0,clock:0,prev:d,notify:0,assist:1,recovered:true};
  hint(b,'已回路标 · 过起点再计时');
  return b;
 }
 function step(prev,net,open,input,elapsed){
  const s={...prev},dt=clamp(elapsed,0,.15),n=max(1,Math.ceil(dt*90)),h=dt/n;
  if(!(dt>0))return s;
  if(prev.practice)return drill(prev,net,open,input,dt);
  s.trace=(prev.trace||[]).slice();s.skid=prev.skid||0;s.tick=prev.tick||0;
  // Cruise is speed hold, not autopilot. It follows the steered bicycle,
  // still has to yield and can never raise the current surface limit.
  const forward=!!(input.forward||input.fast),motor=!!(forward||input.cruise)&&!input.reverse,back=!!input.reverse&&!forward;
  const steer=Number(!!input.right)-Number(!!input.left),stop=input.brake||(forward&&input.reverse);
  const trail=net.terrain?.windPark?.trail;
  if(prev.hop)s.hop={...prev.hop};
  const request=!!input.hop&&!prev.hopHeld;s.hopHeld=!!input.hop;
  if(prev.race)s.race=trail?{...prev.race}:null;
  s.blocked=false;s.reason='';s.yielding=false;s.fast=!!(input.fast&&motor&&!stop);
  for(let i=0;i<n;i++){
   const strip=trail?.sample(s.x,s.z),mtb=!!strip?.inside;
   s.hopCooldown=max(0,(s.hopCooldown||0)-h);s.hopHintTime=max(0,(s.hopHintTime||0)-h);
   s.hopBrake=max(0,(s.hopBrake||0)-h);
   if(s.hop?.phase==='land'){
    s.hop.time+=h;s.hop.compress=.88*sin(PI*min(1,s.hop.time/.236))**2;
    if(s.hop.time>.236)s.hop=null;
   }
   if(s.hop?.phase==='load'){
    s.hop.time+=h;s.hop.compress=.85*sin(PI*min(1,s.hop.time/.11))**2;
    if(stop||back)s.hop=null;
    else if(s.hop.time>=.11&&!pushOff(s,net,open,strip,false,true))s.hop=null;
   }
   if(!s.hop&&!s.hopCooldown&&!back&&!stop){
    const lip=mtb&&strip.lane===1&&!strip.south&&strip.t>=29.84&&strip.t<=30.55&&
     strip.across<1.38&&s.speed>7.2&&abs(wrap(s.yaw-PI*.5))<.14;
    if(request&&i===0)pushOff(s,net,open,strip,false,lip);
    else if(lip)pushOff(s,net,open,strip,true,true);
   }
   if(s.hop?.phase==='air'){fly(s,net,open,trail,input,h);continue}
   const surface=mtb?'track':floor(net,s.x,s.z),road=mtb?RIDGE:ROAD[surface]||ROAD.road;
   const limit=input.cruise&&!forward?min(input.cruise,road[0]):road[input.fast?1:0],grip=surface==='grass'?.7:1;
   const old=s.speed,v=abs(old);
   const sideLane=mtb&&!strip.bend&&(strip.lane||s.race?.line);
   const angleLimit=sideLane?.716/(1+.041*v*v):mtb?.632/(1+.055*v*v):.649/(1+.115*v*v);
   let command=steer;
   if(s.race){
    const free=!mtb||steer||back||old<0;
    if(free)s.race.assist=0;
    else{
     const r=s.race;
     if(strip.bend||strip.t<1)r.line=r.next;
     else if(strip.t>14&&strip.t<65&&strip.across<.59&&r.assist<.48)r.line=strip.lane;
     const look=sideLane?clamp(1.74+.183*v,2.3,4.22):clamp(2.4+.287*v,2.6,6.46);
     const ahead=trail.guide(strip.s+look,r.line);
     const bearing=wrap(atan2(ahead.x-s.x,s.z-ahead.z)-(s.yaw-s.skid));
     // Pure pursuit with a soft catch. A rider turning off the trail
     // (or going the other way) gets full, unassisted steering.
     const aligned=abs(wrap(trail.guide(strip.s,r.line).yaw-s.yaw+s.skid))<.76;
     s.race.assist=aligned?min(1,s.race.assist+3*h):0;
     const turn=Math.atan(4*AX*sin(bearing)/look)/(1+.78*abs(s.skid));
     command=clamp(turn/angleLimit,-1,1)*s.race.assist;
    }
   }
   s.turn=ease(s.turn,command,command?sideLane?14.8:mtb?10.5:6.7:9,h);
   const steerAngle=s.turn*angleLimit;
   const coast=road[2]+.0188*v*v;
   const pullback=back&&old>.01,station=!!(s.blocked||stop||s.hopBrake>0||pullback||(motor&&old<-.01));
   let target=0,force=coast;
   if(!back||pullback)s.delay=.26;
   if(station)force=(stop||s.hopBrake>0?mtb?9.9:7.85:mtb?8.1:5.96)*grip;
   else if(motor){
    target=limit;
    // Retain momentum on descents. Reaching cruising speed coasts
    // through the next roller instead of forcing a fixed-speed tween.
    if(mtb)force=v>target?min(3.9,1.12*(v-target)):(input.fast?5.12:4.38)*(1-(v/limit)**2);
    else force=old>target?3.9:(input.fast?3.57:2.97)*(1-.46*min(1,v/limit))*grip;
   }else if(back&&(s.delay=max(0,s.delay-h))<=0){
    target=-1.21;force=1.64;
   }
   if(v>.0001||target){
    // Check both the true ground track and the pointing direction.
    const sign=Math.sign(old||target),trafficLimit=min(traffic(net.terrain,s.x,s.z,s.yaw,sign),
     abs(s.skid)>.001?traffic(net.terrain,s.x,s.z,s.yaw-s.skid,sign):Infinity);
    if(trafficLimit<max(abs(target),v)){
     target=sign*min(abs(target),trafficLimit);s.yielding=true;
     if(trafficLimit<v)force=7.34;
    }
   }
   s.speed=approach(old,target,h*force);
   if(mtb&&!station&&!s.yielding&&!back&&(motor||old>.15)){
    // Trade momentum for height, then recover it on the downslope.
    // No kick at rest, no extra thrust on ordinary campus surfaces.
    s.speed=clamp(s.speed-9.81*sin(s.grade||0)*h,0,14.48);
   }
   // Body yaw and velocity have different headings while the rear tyre
   // slips. Steering into the slide, releasing J, or slowing regrips it.
   const guided=strip?.bank>.25&&s.race?.assist>.7;
   const canSlide=input.drift&&(steer||guided)&&!s.hop&&!station&&!back&&!s.yielding&&!s.blocked&&old>(abs(s.skid)>.07?2.45:3.12);
   const gripMix=smooth((old-2.32)/1.44);
   const wanted=canSlide?(guided&&!steer?.89*strip.bank:s.turn)*(surface==='grass'?.49:.53)*gripMix:0;
   const skid=ease(s.skid,wanted,canSlide?7.8:9.8,h)*min(1,max(0,s.speed/1.1));
   if(s.speed>0)s.speed=max(0,s.speed-h*abs(skid)*(surface==='grass'?2.6:2.15));
   const motion=(old+s.speed)*.5;
   // Kinematic bicycle with the origin halfway between the two wheel hubs.
   const slip=Math.atan(.5*Math.tan(steerAngle));
   const omega=motion*sin(slip)/AX*(1+.78*abs(skid));
   const heading=wrap(s.yaw+omega*h+skid-s.skid),along=s.yaw-s.skid+slip+omega*.5*h;
   const travel=motion*h;
   const x=s.x+travel*sin(along),z=s.z-travel*cos(along);
   const lean=mtb?.61:.46;
   const bank=ease(s.roll,clamp(Math.atan(motion*omega/9.81),-lean,lean),6.7,h);
   const hit=travel!==0&&collision(net,open,x,z,heading,bank);
   let delta=travel;
   if(hit){
    // Keep the last safe pose, including yaw: a stopped bike cannot pivot
    // through a railing. Backing up or dismounting always remains possible.
    s.speed=0;s.blocked=true;s.reason=hit;delta=0;
    s.roll=ease(s.roll,0,9,h);s.skid=0;
   }else{s.x=x;s.z=z;s.yaw=heading;s.roll=bank;s.skid=skid}
   if(trail&&s.z>350&&s.z<449)contact(s,net);
   if(s.race)checkpoint(s.race,trail,trail.sample(s.x,s.z),h,s.speed);
   s.steer=clamp(steerAngle-s.skid*.78,-.65,.65);
   s.braking=!!(station||s.blocked||s.yielding&&abs(s.speed)<v);
   const pedalling=!s.braking&&motor&&s.speed>.01&&s.speed<=limit+.03&&abs(s.skid)<.145;
   // The freewheel lets the rear wheel continue after the cranks settle.
   s.rearSpin=wrap((s.rearSpin??s.spin)-delta/R*(1-1.51*abs(s.skid)));
   s.spin=wrap(s.spin-delta/R);
   const drive=delta>0?min(11.84,delta/R*COG/GEAR/h):0;
   s.cadence=pedalling?drive:approach(s.cadence,0,(s.braking?55:28)*h);
   s.crank=wrap(s.crank-s.cadence*h);
   s.chain-=s.cadence*h*GEAR;
   s.dist+=delta;
   trace(s,net,h);
   s.effort=ease(s.effort,pedalling?(s.fast?1:.56):0,6.8,h);
   s.rough=ease(s.rough,road[3]*min(1,abs(s.speed)/1.84),7.5,h);
   s.nod=ease(s.nod,clamp((old-s.speed)/h*.0042,-.017,.035),9,h);
   s.foot=ease(s.foot,clamp(1-s.speed/.8,0,1),9,h);
  }
  s.surface=trail?.sample(s.x,s.z)?.inside?'track':floor(net,s.x,s.z);
  contact(s,net);
  if(s.speed<=0)s.fast=false;
  return s;
 }
 function halt(s){
  s.speed=s.cadence=s.roll=s.rough=s.nod=s.effort=s.turn=s.steer=0;
  s.braking=s.fast=false;s.foot=1;s.skid=0;s.trace=[];s.tick=0;
  s.hop=null;s.hopBrake=s.hopCooldown=s.hopHintTime=0;s.hopHeld=false;
  if(s.practice)s.practice={phase:'cancelled',time:0,lift:0,turn:0,tuck:0,compress:0,shot:.32};
 }
 const state={external:true,cinematic:false,sideOn:false,reduced:false};
 let profile=0;
 let lag=0,orbit=0,pitch=0,zoom=0,lens=0,film=0,zoomTarget=0,arm=Infinity,rear=false,idle=0,dt=0,lastRay;
 function center(){orbit=pitch=zoomTarget=idle=0}
 function reset(b){
  center();arm=Infinity;zoom=0;rear=false;lag=b.yaw;lens=0;dt=0;film=state.cinematic?1:0;lastRay=null;
  if(!b.practice)state.sideOn=false;profile=state.sideOn?1:0;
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
  const aim=b.yaw-(b.skid||0)*1.29,error=wrap(aim-lag);
  lag=abs(error)<.0001?aim:wrap(aim-error*Math.exp(-dt*7.6));
  lens=ease(lens,abs(b.speed),3.4,dt);
  film=ease(film,state.cinematic?1:0,3.8,dt);
  profile=ease(profile,state.sideOn?1:0,5.8,dt);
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
  const lift=b.practice?.lift||b.hop?.lift||0,shot=b.practice?mix(state.reduced?.32:b.practice.shot,1.145,profile):0,skid=abs(b.skid||0);
  const v=clamp(lens/9,0,1),rush=state.reduced?0:smooth((lens-7.4)/6.8);
  // Hold the horizon below the rider's silhouette, not behind the
  // spinning wheels. The ground and the landing deck stay in view.
  const pivot=.904+(b.ground||0)+(state.reduced?.60:.284)*lift;
  // A travelling three-quarter profile, driven by distance rather than
  // elapsed time. It settles when stopped and tucks back in for a corner.
  const side=film*(.53+.19*cos(.046*b.dist))*(1-.59*abs(b.turn));
  // Track the centre of the arc, never the spinning handlebar or head.
  const a=wrap(lag+orbit+(rear?PI:0)+mix(.226*(1-v)*(1-film)+side,-1.37,shot)),sn=sin(a),cs=cos(a);
  const base=clamp(mix(.254+.029*v-film*(.136+.023*cos(.064*b.dist)),.066,shot)+pitch,b.practice?.038:.084,1.12);
  const distance=3.74+zoom+.419*v+film*(.77+.24*cos(.07*b.dist))+.61*skid+.24*shot+.11*lift;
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
  const F=(1.406-.159*v-.106*rush+.094*film)*gap*clamp(aspect*1.7,.494,1)*clamp(1-.224*(beta-base),.806,1);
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
 return {board,circuit,practice,routeLine,recover,collision,step,halt,state,reset,toggle,move,center,wheel,update,frame,cpuDraw,glDraw};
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
  jersey:she?'#e8d9c3':'#3e4659',lining:she?'#f4e7d3':'#525c70',
  shade:she?'#ad9583':'#2b3047',panel:she?'#d4c1ac':'#343c4d',
  stripe:she?'#9c9890':'#b5b3ac',hem:she?'#cebaa1':'#252739',sweater:she?'#382f2f':'#302f39',knit:she?'#443936':'#383946',
  sclera:'#fff4e1',lidShade:'#d5afa1',peach:'#f5b999',rouge:'#f7c5a8',nose:'#97564a',honey:'#de9954',
  hairInk:she?'#2b2026':'#24222b',hairHalf:she?'#5d4139':'#3b3639',
  neckShade:'#c68a73',skin:'#e2ab8d',hand:'#eeb89b',face:'#f6cfb0',rose:'#d6816a',ear:'#c9816d',
  brow:she?'#3e2524':'#282024',iris:'#70412b',eye:'#2e1a19',lash:'#321b1f',spark:'#fffcf7',
  lip:she?'#894539':'#683d35',blush:'#d88f78',hair:she?'#4d342f':'#302d31',
  hairLit:she?'#92604a':'#675450',hairLow:she?'#3b2929':'#25212a',copper:she?'#975f48':'#67514a',
  web:'#baa689',webRim:'#d4c6ad',webEdge:'#685747',
  pack:she?'#514638':'#c4ad91',canvas:she?'#74604b':'#e0cfb5',fold:she?'#392e2a':'#93745e',
  flap:she?'#66543e':'#e0cdb7',belt:she?'#352928':'#604d46',thread:'#f4d6a1',
  scarf:she?'#9e4b37':'#323854',collar:she?'#73392c':'#1f2131',zipper:she?'#665043':'#d69242',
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
 const ground=yawFrame(b.yaw,[b.x,GROUND+(b.ground||0),b.z]);
 parts.ground=compose(ground,compose(rollX(b.grade||0),rollZ(b.camber||0)));
 const rough=d=>b.rough*(.54*sin(6.91*d)+.32*sin(11.87*d)+.14*sin(19.73*d));
 const front=rough(b.dist+AX),rear=rough(b.dist-AX);
 const tilt=(front-rear)/(2*AX)+(b.practice?.phase==='air'?0:b.grade||0);
 const jump=b.practice||b.hop;
 const lift=jump?.lift||0,tuck=jump?.tuck||0,compress=jump?.compress||0;
 // Wheel centres, frame and inverse-kinematics targets share exactly
 // one rigid transform about the system's approximate centre of mass.
 // Its shadow deliberately stays on a separate terrain-aligned bone.
 const flight=lift>0?compose(rollX(jump.turn,[0,.846+lift,0]),translate(0,-.846,0)):null;
 const surface=compose(rollX(tilt,[0,(front+rear)*.5,0]),rollZ(b.roll));
 const body=parts.body=compose(ground,flight?compose(flight,surface):surface);
 // A short positive trail puts the contact patch slightly behind the
 // steering pivot. Local axes rotate before the fork is canted with the frame.
 // Tilt the steering axis through headset and stem. As the bar turns,
 // fork, levers, lamp, grips and palms rotate about the same sloped line.
 const axis=.287,origin=[0,.723,-.347];
 const forkLocal=compose(rollX(axis,origin),compose(yawFrame(b.steer),compose(rollX(-axis),frame(mul(origin,-1)))));
 const fork=parts.fork=compose(body,forkLocal);
 parts.front=compose(fork,rollX(b.spin,[0,R,-AX]));
 parts.rear=compose(body,rollX(b.rearSpin??b.spin,[0,R,AX]));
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
 const hip=[.011*sin(b.crank)*thrust-.088*(b.skid||0),.967+bob+.047*tuck-.022*compress,.179-.015*thrust-.066*tuck+.028*compress];
 const pitch=-(she?.454:.492)-.165*thrust-b.nod*1.35-.267*tuck-.212*compress;
 const torso=parts.torso=compose(frame(hip),compose(rollX(pitch),rollZ(.041*thrust*sin(b.crank)-.21*b.roll)));
 const upper=apply(torso,0,.475,0);
 const neck=apply(torso,0,she?.518:.526,-.018);
 const head=compose(frame(neck),compose(yawFrame(.61*b.steer+.55*(b.skid||0)-.025),compose(rollZ(-.45*b.roll),rollX((she?.096:.046)-.024*push+.188*tuck+.089*compress))));
 parts.head=compose(body,head);
 const wind=clamp(abs(b.speed)/8,0,1);
 // Swing the longer swept locks as a fringe from the crown. Their roots
 // remain tucked into the cap even when braking or banking abruptly.
 parts.hair=compose(parts.head,compose(rollX(-(she?.243:.068)*wind-.034*wind*sin(b.dist*1.89),[0,.175,.018]),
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
  const shoulder=apply(torso,s*(she?.15:.167),she?.401:.415,-.012);
  const reach=sub(hand,shoulder),excess=hypot(...reach)-.615;
  if(excess>0)for(let j=0;j<3;j++)shoulder[j]+=reach[j]*excess/(excess+.615);
  const elbow=joint(shoulder,hand,.31,.311,[s*.42,-1,.68]);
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
    const normal=[c+fold*.73*sin(a*3+phase),fold*1.49*crease/scale,s-fold*.75*cos(a*3+phase)];
    return {point,normal,name,ambient:light*(1+fold*.65*crease),indices:{}};
   });
  });
  function vertex(q,m){
   if(q.indices[m]!=null)return q.indices[m];
   set(q.name);return q.indices[m]=pt(q.point,q.normal,m,1,q.ambient);
  }
  // The armhole can become visible when the outer shoulder rises in a
  // hard turn. Stitch the sleeve cap to the same upper-arm ring.
  if(sections[0][0]==='upper'){
   set(rows[0][0].name);
   const centre=pt([0,sections[0][1]-.019,0],[0,-1,0],'panel');
   for(let i=0;i<n;i++)face(centre,vertex(rows[0][i],'panel'),vertex(rows[0][(i+1)%n],'panel'));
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
   ['upper',-.24,.023,.032,'lining'],['upper',-.198,.049,.052,'lining',.026],
   ['upper',-.137,.066,.069,'jersey',.028],
   ['upper',-.04,.081,.084,'jersey',.042],['upper',.156,.086,.09,'jersey',.076],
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
  sleeve(outside,3,23,.00152,'shade');
  sleeve((outside+1)%16,23,25,.0024,'hem');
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
  return [w*c*r,y+(i<3?(she?.105:.025)*max(0,-s)+.011*abs(c)+wind+.026*max(0,s):0)+fold*.22*sin(3*a+i),z+d*s*r-(i<3?.018*max(0,s):0)];
 }));
 // Split the front surface at the two lapels. Their moving hem is sewn
 // to the same mesh: no printed black rectangle or hovering zipper.
 const gap=she?[.017,.017,.017,.017,.017,.017,.017,.037,.062,.112,.28,.45,.52,.56,.54]:
               [.015,.015,.015,.015,.015,.015,.015,.016,.017,.074,.211,.392,.48,.52,.53];
 for(let i=0;i<wrapRows.length;i++){
  const row=wrapRows[i];
  for(const s of [-1,1]){
   const points=[0,1,2,3].map(j=>row[18+s*j]);
   const sample=t=>{
    const j=min(2,t|0);return add(mul(points[j],1-t+j),mul(points[j+1],t-j));
   };
   const a=Math.asin(gap[i])*24/TAU;
   row[18+s]=add(sample(a),[0,0,-.0026]);
   row[18+2*s]=sample(max(1.61,(a+3)*.52));
  }
  row[18]=add(row[18],[0,0,i<9?0:.0035]);
 }
 surf(wrapRows,(i,j)=>{
  if(i>=8&&(j===17||j===18)||i>=11&&(j===16||j===19))
   return j===16||j===19||i>=12?'knit':'sweater';
  return coat[i][4];
 });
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
  const edge=wrapRows.map(row=>add(row[s<0?17:19],[0,0,-.001]));
  if(she||s===1)tape(edge.slice(0,10),[s*(she?.005:.008),0,0],'zipper');
  if(she){
   for(const i of [2,4,7]){
    const [x,y,z]=edge[i];beam([x+s*.012,y,z],[x+s*.012,y,z-.005],.0052,'hub',6,true);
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
 // Painted half-tone drifting off the jaw rather than a dark horizontal band.
 const neckLines=[
  [.409,.057,.058,-.008,1],[.472,.052,.054,-.016,1],
  [.496,.045,.047,-.016,1],[.519,.042,.045,-.015,.965],
  [.538,.041,.045,-.011,.91],[.557,.04,.044,-.006,.856],
  [.58,.039,.04,.001,.827],[.598,.03,.033,.005,.8]];
 const neckRim=neckLines.map(([y,w,d,z,t],i)=>Array.from({length:24},(_,j)=>{
  const a=j*TAU/24,c=cos(a),s=sin(a);
  const offset=clamp((i-1)*.55,0,1)*(.014*c+.013*s);
  return pt([w*c,y+offset,z+d*s],[c*.77,.17,s],'skin',1,t);
 }));
 for(let i=0;i<neckRim.length-1;i++)for(let j=0;j<24;j++){
  const k=(j+1)%24,a=neckRim[i],b=neckRim[i+1];
  face(a[j],a[k],b[k],b[j]);
 }
 loft([[.39,.082,.070,-.005],[.46,.078,.070,-.009],[.475,.069,.066,-.01],
  [.484,.061,.061,-.012],[.486,.052,.055,-.012],[.476,.042,.044,-.012]],
   i=>i>2?'ink':'sweater',16);
 // The cowl drops away from the nape. The front edge is high enough to
 // shelter the neck; its rear rim is deliberately lower than the bent collar.
 const hood=[[.202,.029,.022,.147],[.242,.087,.046,.15],[.287,.125,.059,.152],
   [.336,.144,.062,.131],[.362,.149,.063,.123],[.388,.148,.058,.13],
   [.392,.141,.053,.127],[.357,.119,.038,.139],[.319,.079,.024,.145]];
 const hoodRows=hood.map(([y,w,d,z],j)=>Array.from({length:24},(_,i)=>{
  const a=i*TAU/24,x=cos(a),q=sin(a),lift=clamp((j-1)/3,0,1);
  const tucked=she?0:max(0,x)*lift;
  return [x*w*(1+.025*sin(i*1.4+j*.7))-.018*tucked,y+.057*abs(x)+.01*cos(a*3+j*.6)-.023*tucked+
   lift*(.018*max(0,-q)-.033*max(0,q)),z+d*q+.014*q*sin(a*4+j*.5)-lift*.027*max(0,-q)-.021*tucked];
 }));
 surf(hoodRows,(j,i)=>j===0?'shade':j===1?'panel':j===2||j===3?'jersey':j===4?'lining':j===5?'hem':j===6?'scarf':'collar');
 surf([hoodRows[0],hoodRows[0].map(p=>[p[0]*.01,.202,.146])],'shade');
 surf([hoodRows.at(-1),hoodRows.at(-1).map(p=>[p[0]*.01,.309,.143])],'collar');
 // A solid overcast edge around the rolled hood.
 const stitch=hoodRows[5].map(([x,y,z])=>[1.007*x,y+.0003,z+.002]);
 pipe(stitch.slice(0,13),.00184,'shade',4);
 for(const i of [2,10]){
  const s=i===2?1:-1,m=hoodRows[2][i],e=hoodRows[5][i],f=hoodRows[2][6],
   q=add(f,[s*.018,.012,.019]),tip=add(hoodRows[1][6],[s*.009,-.006,.004]);
  quad(m,e,q,null,'jersey');quad(m,q,tip,null,'panel');
  pipe([e,q,tip],.0015,'shade',4);
 }
 // Tailored storm collar, one continuous folded surface from the right
 // zipper, across the nape and back to the left. No discs through the neck.
 const crease=[
  [[.014,.308,-.148],[.022,.329,-.156],[.031,.375,-.154],[.026,.373,-.149],[.015,.339,-.149]],
  [[.047,.326,-.151],[.087,.369,-.162],[.078,.417,-.144],[.071,.418,-.14],[.048,.386,-.129]],
  [[.092,.348,-.129],[.127,.412,-.136],[.114,.461,-.111],[.103,.462,-.108],[.067,.436,-.099]],
  [[.133,.403,-.083],[.143,.441,-.092],[.135,.486,-.069],[.124,.49,-.066],[.085,.456,-.061]],
  [[.129,.442,-.029],[.14,.476,-.026],[.131,.512,-.024],[.121,.516,-.02],[.088,.469,-.024]],
  [[.129,.444,.022],[.133,.481,.03],[.108,.498,.032],[.098,.502,.029],[.071,.461,.018]],
  [[.072,.412,.069],[.071,.441,.084],[.067,.463,.075],[.059,.462,.067],[.047,.448,.043]],
  [[0,.403,.077],[0,.421,.098],[0,.437,.096],[0,.441,.085],[0,.429,.052]]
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
 }
 function fan([x,y,z],r,m){
  const point=(u,v)=>[x+u*r,y+v*r,z-v*r*.072];
  const row=[[-.61,.67],[-.51,.82],[-.28,.94],[-.088,.99],[0,.73],[.06,.99],[.275,.948],[.49,.849],[.56,.71]];
  for(let k=1;k<row.length;k++)quad(point(0,.11),point(...row[k-1]),point(...row[k]),null,m);
  quad(point(-.035,-.055),point(.007,-.055),point(.018,.29),point(-.023,.29),m);
 }
 if(she){
  // The hem tab bridges the two back panels. Snap, thread and ginkgo share
  // this tilted patch so nothing floats off the coat on a bend.
  const A=[-.029,.08,.161],B=[.029,.08,.161],C=[.028,.121,.153],D=[-.028,.121,.153];
  quad(A,B,C,D,'scarf');
  for(const [a,b] of [[B,C],[D,A]])quad(a,b,add(b,[0,0,-.023]),add(a,[0,0,-.023]),'shade');
  fan([.002,.087,.163],.03,'thread');
  for(const x of [-.022,.022])beam([x,.104,.157],[x,.104,.162],.0031,'brass',6);
 }
 // Cotton canvas webbing. The two ends follow the satchel; one continuous
 // ribbon curves over the hood, out around the lapels and under the arm.
 if(!she){
  const web=[
   [.034,.181,.006,.82,-.56,.04],[.022,.243,.21,.77,-.62,0],
   [.065,.307,.215,.77,-.58,0],[.105,.364,.169,.84,-.43,-.16],
   [.134,.401,.131,.91,-.27,-.23],[.146,.435,.092,.96,-.13,-.17],
   [.152,.465,.054,.98,-.08,-.08],[.16,.497,.017,.99,-.044,-.08],
   [.166,.504,-.029,.94,-.18,-.11],[.155,.492,-.077,.93,-.21,-.17],
   [.124,.455,-.125,.90,-.33,-.14],[.094,.419,-.155,.84,-.51,-.12],
   [.067,.385,-.165,.72,-.69,0],[.028,.351,-.163,.59,-.78,.01],
   [-.031,.304,-.146,.568,-.817,.04],[-.079,.272,-.132,.50,-.86,.03],
   [-.123,.245,-.095,.375,-.93,.04],[-.146,.229,-.061,.26,-.95,.06],
   [-.163,.214,-.022,.148,-.97,.079],[-.175,.195,.039,.046,-.98,.07],
   [-.196,.17,.085,.02,-.98,.20],[-.149,.134,.003,.04,-.97,.10]
  ];
  let previous;
  for(let i=0;i<web.length;i++){
   const row=web[i],mid=row.slice(0,3),right=unit(row.slice(3));
   const bag=i===0||i===web.length-1;
   set(bag?'pack':'torso');
   const tangent=sub(web[min(20,i+1)],web[max(1,i-1)]);
   const normal=unit(cross(right,tangent));
   const knots=[-.020,-.018,-.014,.014,.018,.020].map((a,j)=>
    pt(add(mid,add(mul(right,a),mul(normal,.0011*(1-a*a/.0005)))),normal,
      j===0||j===5?'webEdge':j===1||j===4?'webRim':'web'));
   if(previous)for(let j=0;j+1<knots.length;j++)face(previous[j],previous[j+1],knots[j+1],knots[j]);
   previous=knots;
  }
  // Sliding two-slot buckle, with the tongue tucked back under the webbing.
  set('torso');
  const adjust=(u,v,d=0)=>[.023+.60*u+.8*v,.347-.80*u+.6*v,-.168-.15*v+d];
  for(const x of [-1,1]){
   beam(adjust(x*.025,-.018),adjust(x*.025,.018),.0023,'brass',5,true);
   beam(adjust(-.025,x*.018),adjust(.025,x*.018),.0021,'brass',5,true);
  }
  beam(adjust(-.025,0),adjust(.025,0),.0024,'brass',5,true);
  set('pack');
  loft([[-.032,.099,.058],[0,.166,.067],[.051,.174,.079],[.174,.165,.071],[.203,.148,.062],[.212,.085,.027]],i=>i===0?'fold':'pack',16,.48);
  loft([[.074,.129,.025,.066],[.096,.172,.034,.062],[.171,.169,.049,.041],[.207,.153,.07,.014],[.219,.129,.058]],i=>i<1?'fold':'canvas',14,.48);
  const welt=[[-.164,.105,.069],[-.144,.099,.086],[-.102,.099,.094],[0,.099,.097],[.102,.099,.094],[.144,.099,.086],[.164,.105,.069]];
  pipe(welt,.0021,'flap',4);
  pipe(welt.map(([x,y,z])=>[x*.991,y+.088,z-.009]),.0018,'flap',4);
  for(const s of [-1,1]){
   const x=s*.102;
   tape([[x,.016,.074],[x,.047,.085],[x,.077,.095],[x,.125,.101],[x,.171,.092],[x,.195,.081]],[.023,0,0],'belt');
   box(x,.086,.103,.03,.027,.01,'rim');box(x,.086,.109,.021,.018,.005,'belt');
   beam([x,.111,.101],[x,.111,.105],.004,'brass',6,true);
   beam([x,.037,.084],[x,.037,.088],.0028,'brass',6,true);
  }
  // The same little autumn ginkgo on both riders. No text decal or map.
  quad([-.031,.132,.10],[.031,.132,.10],[.031,.168,.096],[-.031,.168,.096],'fold');
  fan([.001,.136,.103],.027,'thread');
 }
 set('head');
 // A portrait in millimetres. The eyelids, whites and iris are clipped to the
 // same curved cheek patch. They never poke out like separate glass spheres.
 set('head');
 const metre=p=>p.map(q=>q*.001), cheek=she?1:1.042;
 const outline=[
  [she?9:4,5,-78,-60],[she?12:7,13,-82,-48],[she?17:12,24,-87,-36],[she?25:21,35,-91,-13],
  [37,49,-93.6,7],[44,56,-95.2,22],[48,59,-97.5,31],[53,64,-100.4,41],[57,67,-100.1,46],[61,70,-98.3,51],
  [72,75,-99,64],[84,80,-100,75],[95,83,-100.5,83],[106,84,-99.5,89],
  [114,84,-99,92],[126,84.5,-99,95],[141,84.5,-99.8,97],
  [158,84,-98,97],[175,82,-94,96],[194,77,-85,91],[214,66,-69,81],
  [231,46,-46,61],[242,13,-6,29],[243,1,9,11]
 ];
 const arc=48;
 const facial=outline.map(([y,w,l,r],j)=>Array.from({length:arc},(_,i)=>{
  const u=i*TAU/arc,x=cos(u),z=sin(u),q=(r-l)*.5;
  const plane=z<0?(1+.245*x*x):1;
  return [(w+(she?0:2.4*clamp((74-y)*.032,0,1)))*cheek*x,y,q*z*plane+(l+r)*.5];
 }));
 const skinRows=facial.map((row,j)=>row.map(([x,y,z],i)=>{
  // Apply graphic shading to the whole cheek, not one light per polygon.
  const side=x/(cheek*outline[j][1]),v=clamp(y/45,0,1);
  const n=unit([side*.68,(1-v)*-.65+.00078*(y-88),sin(i*TAU/arc)]);
  const blush=max(0,1-((abs(x)-52)/23)**2-((y-92)/18)**2)*clamp((-z-40)/32,0,1);
  return pt(metre([x,y,z]),n,j<1?'skin':she&&blush>.39?'rouge':'face',1,
   (.908+.092*v)*(1-.091*clamp((y-137)/68,0,1))*(1-.09*abs(side)**6));
 }));
 function skinSheet(rows,closed=false){
  for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j],N=a.length;
   for(let i=0;i<(closed?N:N-1);i++){const k=(i+1)%N;face(a[i],b[i],b[k],a[k])}
  }
 }
 skinSheet(skinRows,true);
 const chin=pt([0,she?.008:.003,-.068],[0,-1,0],'skin');
 for(let j=0;j<arc;j++)face(chin,skinRows[0][j],skinRows[0][(j+1)%arc]);
 function skinZ(x,y){
  let i=0;while(i<outline.length-2&&outline[i+1][0]<y)i++;
  function at(i){
   const ring=facial[i];let j=arc*.75;
   while(j<arc-1&&ring[j+1][0]<abs(x))j++;
   const l=ring[j],r=ring[(j+1)%arc];
   return mix(l[2],r[2],clamp((abs(x)-l[0])/(r[0]-l[0]),0,1));
  }
  return mix(at(i),at(i+1),clamp((y-outline[i][0])/(outline[i+1][0]-outline[i][0]),0,1));
 }
 const skinAt=(x,y,t)=>metre([x*cheek,y,skinZ(x*cheek,y)-t]);
 const drawn=(x,y,m,t,k=1)=>pt(skinAt(x,y,t),[x*.007,.09,-1],m,1,k);
 function brush(spec,m,t,s=1){
  skinSheet(spec.map(([x,y,w])=>[drawn(x*s,y+w,m,t),drawn(x*s,y-w,m,t)]));
 }
 for(const s of [-1,1]){
  // Helix, concha, and a small brass stud.
  const ear=(x,y,z)=>metre([x*s*cheek,y,z]);
  egg(ear(83,92,-1),.014,.024,.013,'skin',10,6);
  egg(ear(91,93,-7),.007,.015,.008,'ear',8,5);
  pipe([ear(95,98,-8),ear(95,105,-7),ear(92,109,-4),ear(89,108,1)],.0019,'peach',4);
  if(she)egg(ear(91,75,-6),.0035,.0036,.0036,'brass',6,4);
  const peak=she?8.17:6.8, lift=she?5.4:2.8, eye=111+(s<0?.55:0);
  const upper=t=>eye-2.7+lift*t+peak*(4*t*(1-t))**.81;
  const lower=t=>eye-2.7+lift*t-(she?6.4:5.5)*(4*t*(1-t))**.90;
  const eyeX=t=>(she?18:16.5)+t*(she?42:43);
  const fringe=[],white=[],lowerLine=[];
  for(let i=0;i<=16;i++){
   const t=i/16,x=eyeX(t),a=upper(t),b=lower(t);
   white.push([drawn(x*s,b,'sclera',.96),drawn(x*s,mix(b,a,.55),'sclera',1.22),drawn(x*s,a,'lidShade',1.17)]);
   fringe.push([x,a,.14+sin(t*PI*.79)**.74*(she?1.81:1.5)]);
   if(i>2&&i<16)lowerLine.push([x,b,.08+.49*(t-.27)**2+.11*sin(t*PI)]);
  }
  skinSheet(white);
  const xo=she?36.2:35.7, radius=she?8.35:7.4, yo=eye+1.7;
  const iris=[];
  for(let j=0;j<=14;j++){
   const a=PI*j/14,x=xo-radius*cos(a),t=(x-eyeX(0))/(eyeX(1)-eyeX(0));
   const r=radius*1.18*sin(a),top=min(yo+r,upper(t)),low=max(yo-r,lower(t));
   const depth=sin(a);
   iris.push([[low,'eye'],[low+(top-low)*.12,'honey'],[mix(low,top,.46),'iris'],[top,'eye']]
      .map(([y,m])=>drawn(x*s,y,m,1.78,m==='eye'?1:.49+.61*depth)));
  }
  skinSheet(iris);
  function oval(x,y,rx,ry,m,t){
   const center=drawn(x*s,y,m,t),nodes=Array.from({length:12},(_,i)=>drawn((x+rx*cos(i*PI/6))*s,y+ry*sin(i*PI/6),m,t));
   for(let i=0;i<12;i++)face(center,nodes[i],nodes[(i+1)%12]);
  }
  oval(xo,yo+.5,3.32,4.71,'eye',2.26);
  oval(xo+3.36*s,yo+2.77,1.67,1.56,'spark',2.79);
  oval(xo-4.82*s,yo-3.14,.72,.62,'spark',2.65);
  const line=(spec,m,h)=>brush(spec,m,h,s);
  const high=upper(1);
  fringe.push([63,high+1.5,1.07],[she?66.3:64,high+3.2,.035]);
  line(fringe,'lash',3.2);line(lowerLine,'lip',1.5);
  if(she)line([[52,upper(.8)-1,.12],[58,high+2.7,.88],[62,high+6,.04]],'lash',3.21);
  line([[22,upper(.11)+4,.08],[29,upper(.26)+3.7,.48],[39,upper(.5)+3.6,.66],[52,upper(.81)+4,.045]],'ear',1.91);
  const brow=she?135.5:129.4;
  line([[15,brow-2,.34],[21,brow+.23,1.79],[33,brow+2,2.11],
    [43,brow+2.2,2.15],[51,brow+1,1.95],[59,brow-1.6,1.33],[65,brow-5.7,.09]]
    .map(([x,y,w])=>[x,y+(!she?(x-40)*.094:0),w*(she?.95:1.33)]),'brow',2);
  if(she)for(let i=0;i<3;i++)line([[48+i*4,93+i*.5,.02],[50+i*4,95+i*.5,.46],[52+i*4,96+i*.5,.03]],'blush',.88);
  // A continuous bridge and a narrow lower plane. No spherical nose bead.
  const nose=(x,y,z)=>skinAt(x*s,y,z);
  const A=nose(0,111,.06),B=nose(0,92,6.6),C=nose(0,82,she?12.6:14.2),D=nose(0,76.5,6.6),
   E=nose(7.7,79,.43),F=nose(4,96,.35);
  quad(A,F,B,null,s>0?'peach':'face');quad(B,F,E,C,s>0?'peach':'face');quad(C,E,D,null,s>0?'blush':'peach');
  quad(D,E,nose(0,73,.18),null,'peach');
  line([[4.7,76,.06],[6,76,.73],[8,76.8,.64],[8.7,77,.02]],'nose',2.1);
 }
 const lip=she?55.2:52.1;
 brush([[-23,lip+1.2,.14],[-18,lip+.15,1.1],[-9,lip+.4,1.0],[0,lip+.78,.90],[7,lip+.7,.86],
   [15,lip+1,.95],[19,lip+1.8,1.1],[21,lip+3.2,.12]]
    .map(([x,y,t])=>[x,she?y:y-.0031*(x-1)**2,t]),'lip',1.47);
 brush([[-9,lip-4,.04],[-1,lip-4.93,.87],[8,lip-3.9,.05]],'blush',1.21);
 if(she)brush([[14,lip+2.53,.02],[17,lip+3,.78],[19,lip+3.2,.04]],'sclera',1.55);
 // Use one continuous dome with an asymmetric part, then shape the edge of
 // the bob as a set of grouped silk leaves. The solid inner lining is dark.
 const tuft=(path,normal,shade='hair',accent=false,subdiv=3)=>{
  const p=[],count=path.length;
  for(let i=0;i<count-1;i++){
   const b=path[i],c=path[i+1],a=path[max(0,i-1)],d=path[min(count-1,i+2)];
   for(let j=0;j<subdiv;j++){
    const t=j/subdiv;
    p.push(b.map((x,k)=>x+.5*t*(c[k]-a[k]+t*(2*a[k]-5*x+4*c[k]-d[k]+t*(3*x-a[k]-3*c[k]+d[k])))));
   }
  }
  p.push(path.at(-1));
  const thin=path.every(q=>q[3]<5);
  let side;
  const layers=p.map((xyz,j)=>{
   const v=xyz.slice(0,3),w=max(.074,xyz[3]),dir=unit(sub(p[min(j+1,p.length-1)],p[max(0,j-1)]));
   let across=unit(cross(dir,normal));
   if(side&&dot(side,across)<0)across=mul(across,-1);
   side=across;
   const n=unit(cross(across,dir)),axis=dot(n,normal)>0?n:mul(n,-1);
   const s=j/(p.length-1);
   const radiance=(j===0?.81:.906)+.147*sin(s*PI);
   const glimmer=accent&&s>.14&&s<.472;
   return (thin?[-1,1]:[-1,-.875,-.35,.17,.88,1]).map((f,k)=>{
    const q=add(add(v,mul(across,w*f)),mul(axis,(.158-.269*f*f)*w));
    const ink=thin?shade:(k===0||k===5?'hairInk':k===2&&glimmer?'hairLit':shade);
    return pt(metre(q),unit(add(normal,mul(across,.26*f))),ink,1,radiance*(k===4?.82:1));
   });
  });
  skinSheet(layers);
 };
 const nCrown=48, hairSize=she?1:1.034;
 const mat=(x,y,z,c,w=1)=>pt(metre([x,y,z]),unit([x,(y-140)*.58,z-14]),c,1,w);
 const capRows=[];
 for(let j=0;j<=11;j++){
  const t=j/11;
  const layer=[];
  for(let i=0;i<nCrown;i++){
   const a=TAU*i/nCrown,x=sin(a),z=-cos(a);
   const forehead=max(0,-z);
   const rim=82+(she?105:103)*forehead**2.35;
   const phi=.002+t*Math.acos((rim-141)/108);
   const r=sin(phi)*(1+.014*sin(7*a+t*3)+.013*sin(4*a));
   const vx=hairSize*98*x*r+9*(1-r),vz=10+(z<0?123:121)*z*r;
   const vy=141+108*cos(phi)+1.6*sin(a*5)*r;
   const color=i%5===1?'hairHalf':i%7===3?'hairLow':'hair';
   layer.push(mat(vx,vy,vz,color,.91+.067*sin(a*13+2*t)));
  }
  capRows.push(layer);
 }
 skinSheet(capRows,true);
 const capApex=mat(9,249,10,'hairLow');
 for(let i=0;i<nCrown;i++)face(capApex,capRows[0][i],capRows[0][(i+1)%nCrown]);
 // Short nape lining stays attached to the head in a gust.
 loft([[(she?12:44)*.001,.041,.027,.044],[(she?36:65)*.001,.082,.057,.050],
   [.109,.097,.083,.043],[.172,.089,.079,.031]],'hairLow',18);
 set('hair');
 const count=she?18:15;
 for(let i=0;i<count;i++){
  // Each lock is a true arc with a cut tip. Adjacent arcs share a root into
  // the crown, not a stack of crossing polygons on the hairline.
  const a=(i/(count-1)-.5)*(she?4.08:3.84),s=sin(a),c=cos(a),q=sin(i*7.12),r=cos(i*1.51);
  const tip=(she?9+12*q+12*r:41+14*q+13*abs(s)),side=abs(s),drift=she?4:2;
  const turn=she?-.095-.058*q:.09,lean=sin(a+turn),wind=cos(a+turn);
  const normal=[s,.23,c];
  const path=she?
   [[46*s,237,9+51*c,7],[80*s,210+3*q,13+97*c,19],
    [101*s,163+6*q,16+120*c,21],[115*lean,104+9*r,25+120*wind,22],
    [(131+7*q)*lean+drift,68+7*r,37+118*wind,23],
    [(135+12*q)*lean+drift,tip+20,50+111*wind,15],
    [(127+15*r)*lean+drift+7,tip+4,71+91*wind,6],
    [(114+16*r)*lean+drift+8,tip,83+78*wind,.14]]:
   [[40*s,238,10+55*c,6],[78*s,216,9+99*c,19],[101*s,167+6*q,14+120*c,23],
    [108*lean,128+5*r,23+116*wind,21],[(104+6*q)*lean,90+8*r,35+92*wind,14],
    [(86+6*q)*lean,tip+10,36+79*wind,7],[(83+10*r)*lean,tip-4,38+75*wind,.15]];
  tuft(path,normal,i%4===1?'hairHalf':i%4===3?'hairLow':'hair',i%3===2,2);
  if(i%3===1||i===0){
   // Brush the upper edge of a few moving locks, not every one.
   const trail=path.slice(1,6).map(([x,y,z],k)=>
    [x+7*s+4*r,y+3*q,z+8*c,[.09,1.24,1.84,.93,.07][k]]);
   tuft(trail,normal,i%2?'hairHalf':'copper',false,2);
  }
  if(she&&i%3!==1){
   const pts=path.slice(2).map(([x,y,z,w],k)=>{
    const f=[2,5,11+5*r,17+10*q,26+8*r,36+11*r][k];
    return [x+s*f,y+[6,14,15,5,3,11+12*q][k],z+f*(.46+c*.83),[.21,2.1,4.1,3.4,1.3,.14][k]];
   });
   tuft(pts,normal,i%2?'hairHalf':'hairLow',false,3);
  }
  if(!she&&i%2===0){
   tuft([[68*s,222,14+78*c,5],[94*s,176,20+115*c,15],
    [111*s,156+12*q,29+123*c,14],[116*s,139+14*q,34+129*c,6],
    [(125+8*r)*s,147+15*q,39+133*c,.13]],normal,'hair',true,2);
  }
 }
 set('head');
 // Fringe: two swept masses, lifted on one temple and loose on the other.
 for(const s of [-1,1]){
  const strand=(points,tone='hair',accent=false,z=-1)=>{
   tuft(points.map(([x,y,z,w])=>[x*s,y,z,w]),[s*.66,.18,z],tone,accent);
  };
  const a=s===1?1:0;
  if(she){
   strand([[10*s,238,-3,5],[51,218,-63,18],[79,184,-70,21],[102,138,-67,17],[116,99,-57,16],
     [127,63,-42,13],[127,37,-23,7],[113,24,-4,.08]],'hair',true,-.47);
   strand([[65,206,-70,2],[86,166,-77,8],[98,122,-65,9],[111,91,-59,6],
     [115,68,-52,5],[108,52,-48,3],[98,47,-37,.095]],'hairLow',false,-.53);
   strand([[70,196,-59,.14],[96,162,-72,1.3],[117,117,-75,2],
     [137,81,-67,1.4],[141,66,-54,1.1],[134,53,-38,.065]],'hairHalf',false);
   strand([[83,171,-50,.15],[100,146,-56,1.7],[110,105,-54,1.3],
     [123,73,-60,1.28],[120,57,-44,.03]],'hairInk');
  }
  if(she){
   strand([[4*s,234,-6,5],[21,242,-49,17],[41,216,-85,24],
      [66,183,-88,21],[88,150,-60,15],[102,124,-34,11],[106,95,-14,.16]],'hairHalf',true);
   strand([[8*s,235,-20,7],[33,232,-67,14],[63,207,-80,19],[88,179,-68,15],
      [108,152,-43,13],[122,128,-22,7],[129,113,7,.16]],'hair');
   strand([[9*s,242,-17,7],[39,224,-63,14],[74,192,-78,15],[96,164,-63,14],
      [117,138,-38,9],[129,116,-2,4],[134,110,25,.14]],'hairLow',true);
   strand([[7*s,233,-32,5],[21,235,-78,12],[43,202,-100,16],
    [61+7*a,172,-100+7*a,15],[77+8*a,143,-85+8*a,9],[80+7*a,115,-76+9*a,5],
    [73+9*a,90,-64+7*a,.12]],'hair',true);
   strand([[57,195,-85,5],[75,171,-87,8],[83,138,-72,10],[87,113,-55,6],
     [82,86,-42,4],[70,71,-36,.16]],'hairHalf',false);
   strand([[18,242,-56,.1],[40,221,-94,1.8],[70,195,-101,2.5],
     [91,171,-84,2.2],[118,158,-65,1],[130,165,-46,.08]],'hairInk');
   strand([[35,232,-72,.1],[62,208,-88,1.9],[93,185,-82,2.4],
     [120,170,-56,1.75],[143,174,-32,.055]],'hairLit');
   strand([[91,171,-58,.3],[102,140,-49,1.13],[103,122,-40,1.61],
     [96,95,-38,1.18],[96,75,-37,.12]],'hairInk');
  }else{
   for(let i=0;i<4;i++){
    const q=sin(i*5.713+s),x=i*9;
    strand([[7*s,243-3*i,-15,12],[24+x,234+6*q,-65+5*i,18],[48+x,212+8*q,-100+x*.83,20-i*.6],
       [57+x*1.34,184+7*q,-101+x*.81,17-i*2],[61+x*1.45,152+12*q,-96+x*1.17,11-i],
       [50+x*1.77,130+17*q+5*i,-91+x*1.52,.09]],i%2?'hair':'hairHalf',i===0);
   }
   strand([[41,211,-67,2],[74,195,-87,12],[90,158,-71,15],[87,131,-58,12],[83,101,-48,.17]],'hairLow');
   strand([[13,246,-3,3],[49,234,-49,11],[78,212+5*s,-64,13],
     [106,197+7*s,-58,7],[119,193+7*s,-42,4],[128+3*s,199+12*s,-23,.14]],'hairHalf',true);
   strand([[37,224,-30,2],[79,192,-68,10],[96,171,-71,10],
     [109,161,-56,5],[119,162+7*s,-27,1.7],[127,171+9*s,3,.07]],'hair',false);
   if(s>0)strand([[35,237,-54,.12],[53,227,-83,1.44],[81,209,-78,1.66],
     [108,195,-68,1.14],[126,195,-54,.17]],'copper');
   strand([[31,237,-54,.12],[69,208,-88,1.9],[85,175+5*s,-89,1.42],
     [99,146+7*s,-77,.96],[107,128+5*s,-59,.025]],'hairInk');
  }
 }
 if(she){
  // Offset natural part: one broad S on the temple, then two individual
  // locks slipping across it. The centre of the forehead stays open.
  tuft([[7,230,-21,4],[19,238,-69,11],[13,226,-94,18],[-11,207,-108,16],
   [-36,193,-110,16],[-57,177,-101,12],[-71,152,-96,7],[-71,119,-86,3],[-63,99,-81,.09]],
   [-.41,.2,-1],'hairHalf',true);
  tuft([[20,221,-43,3],[31,234,-90,9],[27,213,-104,11],[13,189,-114,10],
   [-12,169,-115,6],[-33,155,-108,3],[-59,147,-98,.085]],
   [-.25,.18,-1],'hair',true);
  tuft([[24,226,-78,1],[28,211,-104,2.9],[28,190,-117,2.9],[15,169,-122,2.3],
   [-3,155,-119,1.13],[-8,137,-111,.056]],[-.16,.11,-1],'hairLow');
  tuft([[18,227,-75,1],[39,216,-94,5],[47,197,-105,5],[56,177,-109,3.1],
   [55,158,-104,2.26],[48,144,-101,1.32],[48,135,-94,.04]], [.27,.25,-1],'hairLow');
  tuft([[21,226,-54,2.4],[29,245,-61,2.1],[43,249,-65,1.56],[67,236,-63,.86],
   [78,213,-48,.07]],[.43,.61,-1],'hairInk');
  tuft([[-37,199,-101,2.2],[-58,185,-105,4.61],[-68,162,-101,3.88],
   [-69,134,-96,3.1],[-66,112,-95,2.13],[-55,95,-93,1.14],[-49,83,-90,.08]],[-.42,.24,-1],'hairLow');
  tuft([[-23,218,-95,.3],[-49,203,-112,1.2],[-64,184,-106,1.7],[-75,163,-97,.3]],[-.4,.07,-1],'copper');
 }else{
  tuft([[14,240,-24,7],[16,223,-89,16],[24,193,-110,17],[19,165,-121,12],[5,144,-122,5],[0,132,-113,.12]],
   [.22,.14,-1],'hairHalf',true);
  tuft([[9,223,-76,4],[-3,211,-108,15],[-20,196,-118,15],[-54,173,-114,10],[-72,159,-97,5],[-78,126,-89,.16]],[-.39,.14,-1],'hair',true);
  tuft([[10,231,-60,3],[0,201,-112,9],[-4,175,-119,12],[-17,149,-114,5],[-33,140,-113,.09]],[-.33,.17,-1],'hairLow');
  tuft([[31,198,-105,1],[35,172,-110,5],[32,156,-116,7],[28,140,-114,3],[27,122,-112,.06]],[.24,.08,-1],'hair');
  tuft([[14,210,-106,.2],[-3,185,-120,2],[-25,171,-121,1.8],[-43,147,-115,.18]],[-.31,.06,-1],'hairInk');
  tuft([[4,245,-20,2],[-8,255,-49,5],[-34,260,-49,3],[-56,254,-30,.1]],[-.15,.48,-1],'hairHalf');
 }
 // Reserve a fixed budget: two track triangles and two fluttering
 // leaf/grit triangles per sample. No new GL buffers or DOM particles.
 const trailStart=V.length/10;
 set('ground');
 for(let j=0;j<2*TRACE;j++){
  const k=V.length/10;
  for(let i=0;i<4;i++)pt(O,J,'shadow',.0001);
  face(k,k+1,k+2,k+3);
 }
 if(V.length/10>65535)throw Error('Bike mesh exceeds 16-bit index range');
 const v=new Float32Array(V),index=new Uint16Array(indices),packed=new Float32Array(V.length/10*7);
 const special=Object.fromEntries(materials.map((m,i)=>[m,i]));
 const groundGroup=names.indexOf('ground');
 function scuff(b,dusk,winter){
  const trace=b.trace||[],base=trailStart*7;
  // Inactive triangles collapse under the rider; otherwise the CPU
  // rasteriser would allocate the whole viewport to offscreen particles.
  let k=base;
  const ink=winter?[.32,.39,.44]:[.226,.165,.13];
  const colors=winter?[[.97,.97,1],[.73,.84,.86]]:[[.99,.70,.294],[.91,.81,.55],[.77,.35,.16]];
  const gain=dusk?.81:1;
  function point(x,y,z,c,a){
   packed[k++]=x;packed[k++]=y;packed[k++]=z;
   packed[k++]=c[0]*gain;packed[k++]=c[1]*gain;packed[k++]=c[2]*gain;packed[k++]=-max(.0001,a);
  }
  for(let i=0;i<trace.length;i++){
   const a=trace[i],n=trace[i+1],age=b.tick-a.t,fade=1-smooth(age/FADE);
   const drag=abs(a.skid),width=.023+.038*drag;
   if(n&&n.d-a.d<.26&&n.t-a.t<.096){
    const x=n.x-a.x,z=n.z-a.z,k=width/(hypot(x,z)||1);
    const dx=z*k,dz=-x*k,alpha=.66*drag*fade;
    point(a.x-dx,a.y,a.z-dz,ink,alpha);point(a.x+dx,a.y,a.z+dz,ink,alpha);
    point(n.x+dx,n.y,n.z+dz,ink,alpha);point(n.x-dx,n.y,n.z-dz,ink,alpha);
   }
   // A short ballistic spray on the *outside* of the turn. The
   // particles stay put as the bicycle swings away from its old line.
   const seed=a.d*39.2,v=1.55+.62*sin(seed),lift=age*(v-4.905*age);
   if(lift<=0)continue;
   const slip=-a.skid*age*(2.25+.78*sin(2*seed));
   const x=a.x+cos(a.yaw)*slip,z=a.z+sin(a.yaw)*slip,y=a.y+lift;
   const radius=(.017+.022*drag)*smooth(lift/.042),u=radius*cos(seed+age*17),w=radius*sin(seed+age*17);
   const c=colors[Math.floor(abs(a.d)*97)%colors.length],opacity=.83*fade;
   point(x-u,y,z-w,c,opacity);point(x-w*.64,y+radius,z+u*.64,c,opacity);
   point(x+u*1.25,y,z+w*1.25,c,opacity);point(x+w*.49,y-.71*radius,z-u*.49,c,opacity);
  }
  while(k<packed.length)point(b.x,GROUND+(b.ground||0),b.z,ink,.0001);
 }
 const hairGroup=names.indexOf('hair'),headGroup=names.indexOf('head');
 // Wind falloff is continuous along the same strip, not one rigid pivot
 // at the scalp. Feathering the roots keeps the part closed in a turn.
 const locks=new Float32Array(v.length/10);
 for(let j=0;j<locks.length;j++)if(v[10*j+7]===hairGroup){
  const t=clamp((.181-v[10*j+1])/.127,0,1);
  locks[j]=t*t*(3-2*t);
 }
 let cache='';
 function prepare(b,cam,dusk){
  const season=root.BuptSeasons?.current||'autumn',winter=season==='winter';
  const p=b.practice||b.hop;
  const key=[season,b.ground,b.grade,b.camber,b.x,b.z,b.yaw,b.dist,b.roll,b.steer,b.effort,b.nod,b.rough,b.foot,b.braking,b.crank,b.spin,b.rearSpin,b.chain,b.speed,b.skid,b.tick,p?.lift,p?.turn,p?.tuck,p?.compress,cam.x,cam.y,cam.z,dusk].join(',');
  if(cache===key)return false;
  const pose=rig(b,style),bones=names.map(n=>pose[n]);
  const lx=dusk?-.774:-.442,ly=dusk?.342:.799,lz=dusk?-.531:-.408;
  for(let i=0,k=0;i<trailStart*10;i+=10,k+=7){
   const T=bones[v[i+7]],id=v[i+6],x=v[i],y=v[i+1],z=v[i+2];
   let X=T[0]*x+T[3]*y+T[6]*z+T[9],Y=T[1]*x+T[4]*y+T[7]*z+T[10],Z=T[2]*x+T[5]*y+T[8]*z+T[11];
   const bone=v[i+7];
   if(bone===hairGroup){
    const L=pose.head,w=locks[i/10];
    X=mix(L[0]*x+L[3]*y+L[6]*z+L[9],X,w);
    Y=mix(L[1]*x+L[4]*y+L[7]*z+L[10],Y,w);
    Z=mix(L[2]*x+L[5]*y+L[8]*z+L[11],Z,w);
   }
   packed[k]=X;packed[k+1]=Y;packed[k+2]=Z;
   const c=paints[id];let r=c[0],g=c[1],blue=c[2],opacity=v[i+8];
   if(bone===groundGroup&&p?.lift)opacity*=id===special.shadow&&y<.012?.22+.78*Math.exp(-2*p.lift):Math.exp(-9*p.lift);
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
    const lit=occ*(.78+.12*ny+.161*edge+.046*max(0,ndl)+.045*rim)*(.91+.09*min(1,Y*1.83));
    r=r*lit*(dusk?.951:winter?.985:1.012)+spec+.054*edge*(dusk?1:.18);
    g=g*lit*(dusk?.84:1.008)+spec+.018*shade;
    blue=blue*lit*(dusk?.815:winter?1.065:.991)+spec+.033*shade+(winter?.016:0);
    if(bone===headGroup||bone===hairGroup){
     const hair=id===special.hair||id===special.hairInk||id===special.hairHalf||id===special.hairLow||id===special.hairLit;
     const skin=id===special.skin||id===special.face||id===special.rouge||id===special.peach||id===special.ear;
     // Close-up shading retains the ink on eyelids and never puts a hard
     // plastic white specular on the cheek. Deep hair catches copper light.
     const l=occ*(hair?.823+.16*edge+.082*max(0,ny):skin?.889+.098*edge+.026*ny:1);
     const line=skin?.095*rim:hair?.14*rim:0,light=hair?.021*edge:0;
     r=c[0]*l*(1-line)+(hair?light:0);
     g=c[1]*l*(1-line)+(hair?.45*light:.007*shade);
     blue=c[2]*l*(1-line)+.018*shade+(winter?.018:0);
     if(dusk){r*=.935;g*=.856;blue*=.882}
    }
    if(dusk){r+=.059*edge;g+=.033*edge;blue+=.045*shade}
   }
   packed[k+3]=min(1,r);packed[k+4]=min(1,g);packed[k+5]=min(1,blue);
   packed[k+6]=-max(.0001,opacity);
  }
  scuff(b,dusk,winter);cache=key;return true;
 }
 return {packed,index,prepare,parts:names,style,invalidate(){cache=''}};
}
const api={create,rig,build,setRider,get rider(){return rider}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.BuptBicycle=api;
})(typeof window!=='undefined'?window:globalThis);
