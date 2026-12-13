// Exercise the three selected routes against the real compiled campus,
// not just an empty test track. Simulation Hz here is not rendering FPS.
'use strict';
const assert=require('node:assert/strict');
const B=require('./dist/campus-bike.js'),D=require('./dist/drive-model.js');
const {PI,hypot,abs,max,sin,cos}=Math;
const V=require('vm'),f=require('fs'),C=V.createContext({window:{},document:{getElementById:()=>({getContext:()=>({})})}});
for(const [,filename] of f.readFileSync('dist/index.html','utf8').matchAll(/src="(.*?\.js)\?/g)){
 if(filename==="atlas.js")break;
 V.runInContext(f.readFileSync("dist/"+filename,"utf8"),C)
}
V.runInContext(f.readFileSync('dist/atlas.js','utf8').split('world.onpointerdown=')[0],C);
V.runInContext("campusID='shahe';campus=cs[campusID];life=lifeAPI.create(campus,campusID,allowed);windPark()?.decorateLife?.(life);compileScene()",C);
const {cycle,net,open,t}=V.runInContext('({cycle,net:driveNet,open:bikeOpen,t:windPark().trail})',C);

const plain=D.terrain({paths:[{type:'road',x:0,z:0,w:500,d:500}],bounds:[-500,-500,500,500]},null);
const yes=()=>true,spin={fast:true};
const advance=(b,args,n,hz=60,o=yes)=>{for(let i=0;i<n;i++)b=cycle.step(b,plain,o,args,1/hz);return b};
const rest=cycle.board(plain,yes,0,0,0),fast=advance(rest,spin,320),moving={...fast,x:0,z:0};
assert.equal(fast.speed,9.08);
assert.equal(advance(rest,{forward:true,fast:true},320).z,fast.z);
for(const b of [rest,{...rest,speed:-1},{...rest,speed:1.91},{...moving,turn:.85},{...moving,roll:-.6},{...moving,skid:.2}])
 assert(!advance(b,{hop:true},1).hop,'jumped without a clean approach');
for(const action of ['brake','reverse']){
 const crouched=advance(moving,{hop:true},2);
 assert.equal(crouched.hop.phase,'load');
 assert(!advance(crouched,{[action]:true},10).hop,'jump must cancel while loaded');
}
let contactError=0,poses=0;
function pose(b){
 const point=(m,x=0,y=0,z=0)=>[0,1,2].map(j=>m[j]*x+m[j+3]*y+m[j+6]*z+m[j+9]);
 function join(a,b){contactError=max(contactError,hypot(...a.map((v,i)=>v-b[i])));assert(contactError<1e-8)}
 for(const style of ['male','female']){
  const rig=B.rig(b,style);
  for(const side of [-1,1]){
   join(point(rig['hand'+side]),point(rig.fork,side*.299,1.002,-.426));
   join(point(rig['arm'+side],0,1),point(rig['hand'+side]));
   join(point(rig['shin'+side],0,1),point(rig['shoe'+side],0,.089,.054));
   join(point(rig['shoe'+side]),point(rig['ped'+side],0,.018,.036));
   join(point(rig.crank,side*.129,side*.163),point(rig['ped'+side]));
  }
  poses++;
 }
}
// Tapping or holding a key must not produce an unstoppable jump train.
for(const hz of [15,30,60,120]){
 let b=moving,peak=0,time=0,touched=false;
 for(let i=0;i<hz*2;i++){
  const prev=b;
  b=advance(b,{fast:true,hop:true},1,hz);
  const a=b.hop;
  if(a?.phase==='air'){
   assert(!touched);assert.equal(b.cadence,0);assert.equal(b.foot,0);
   assert(abs(a.lift-(2.32*a.time-4.905*a.time**2))<1e-8,'campus arc');
   assert.equal(b.speed,prev.speed);peak=max(peak,a.lift);time=a.time;
  }
  if(b.lastHop)touched=true;
  if(a)pose(b);
 }
 assert(touched&&peak>.266&&peak<.276&&time>.40&&time<.48);
 assert(abs(b.lastHop-9.08*2.32/4.905)<.105);
 assert(!b.hop&&!b.hopCooldown);
}
const during=advance(moving,{hop:true},15);
assert.equal(during.hop.phase,'air');
const braked=advance(during,{brake:true},1);
assert(braked.hop.brake);assert.equal(braked.speed,during.speed);
const stop=advance(braked,{brake:true},120);
assert(!stop.speed&&!stop.hop&&stop.lastHop>3.5);
const end=advance(during,{},24);
assert(end.hopCooldown>.1&&end.lastHop);
assert.notEqual(advance(end,{hop:true},1).hop?.phase,'load');
assert.equal(advance(advance(end,{},33),{hop:true},1).hop.phase,'load');
const wall=(x,z)=>z> -4;
assert(!advance(moving,{hop:true},1,60,wall).hop);
plain.terrain.actors=[{x:0,z:-4.2,type:'walker'}];
assert(!advance(moving,{hop:true},1).hop);
const blocked=advance(during,{},20);
assert(blocked.yielding&&blocked.speed===0&&blocked.z> -3&&blocked.hop?.hit==='yield');
plain.terrain.actors=[];
assert(advance(during,{},24,60,wall).z> -4);
const atEnd={...during};cycle.halt(atEnd);assert(!atEnd.hop&&!atEnd.speed&&!atEnd.hopCooldown);
console.log('Sprint without W, campus cap, no held-repeat, landing, cooldown, air braking, pedestrian and wall rejection OK.');
let samples=0,maxGrade=0,branches=new Set();
for(let lane=0;lane<=2;lane++)for(const base of [0,t.half])for(let i=0;i<=344;i++){
 const s=base+i/4,p=t.guide(s,lane),q=t.sample(p.x,p.z);
 assert(q.inside&&abs(q.s-s)<1e-6&&!cycle.collision(net,open,p.x,p.z,p.yaw,.36));
 if(q.t>22&&q.t<59){
  assert.equal(q.lane,lane);
  assert.equal(q.name,t.lanesOf[lane][base?1:0]);
  branches.add(q.name);
 }
 const a=cycle.board(net,open,p.x,p.z,p.yaw);
 const wheel=d=>t.height(a.x+d*sin(a.yaw),a.z-d*cos(a.yaw));
 assert(abs((wheel(.501)+wheel(-.501))/2-a.ground)<1e-7);
 maxGrade=max(maxGrade,abs(a.grade));samples++;
}
assert.equal(branches.size,6);assert(maxGrade>.19&&maxGrade<.42);
const circuit=lane=>{const b=cycle.circuit(net,open);for(let i=0;i<lane;i++)cycle.routeLine(b,net);return b};
let laps=0,worst=0,air=0,far=0;
for(const hz of [15,30,60,120])for(const lane of [0,1,2])for(const input of [{cruise:9.6},spin,{fast:true,drift:true}]){
 let b=circuit(lane),jumped=false,crest=0;
 for(let i=0;i<39*hz;i++){
  const prev=b;b=cycle.step(b,net,open,input,1/hz);
  const q=t.sample(b.x,b.z);
  assert(q?.inside&&!b.blocked&&!b.yielding&&b.race.live,JSON.stringify([hz,lane,input,q,b.reason]));
  const p=t.guide(q.s,lane);
  worst=max(worst,hypot(p.x-b.x,p.z-b.z));
  assert(abs((b.ground+(b.hop?.lift||0))-(prev.ground+(prev.hop?.lift||0)))<6/hz,'hard landing');
  if(b.hop){
   assert.equal(lane,1);assert(b.hop.auto&&b.hop.kicker);pose(b);
   if(b.hop.phase==='air'){jumped=true;crest=max(crest,b.hop.lift)}
  }
  if(b.race.laps)break;
 }
 assert(b.race.laps===1&&b.race.last<38&&b.race.last>23);
 if(lane===1){assert(jumped&&crest>.95&&b.lastHop>6);air=max(air,crest);far=max(far,b.lastHop)}
 laps++;
}
assert(worst<.42);
console.log(samples+' tyre pairs; '+laps+' route laps, worst lateral '+worst.toFixed(3)+' m, lip clearance '+air.toFixed(2)+' m, distance '+far.toFixed(2)+' m.');
// Hold the current path when a change would cross scenery. Commit on
// the next bend. Recover from a missed corner without crediting a lap.
let b=circuit(1),changed=false,mixed=false,bailed=false;
for(let i=0;i<1580;i++){
 b=cycle.step(b,net,open,spin,1/60);
 const q=t.sample(b.x,b.z);
 if(q.s>33&&!changed){
  cycle.routeLine(b,net);changed=true;
  assert.equal(b.race.line,1);assert.equal(b.race.next,2);
 }
 if(q.s>t.half+39){assert.equal(q.lane,2);mixed=true;break}
}
assert(mixed&&b.race.safe===t.half);
for(let i=0;i<160;i++){
 b=cycle.step(b,net,open,{fast:true,right:true},1/60);
 if(!b.race.live){bailed=true;break}
}
assert(bailed);
const reset=cycle.recover(b,net,open);
assert(!reset.race.live&&reset.race.recovered&&reset.race.clock===0&&reset.race.line===2&&!reset.speed);
const marker=t.at(t.half);assert(hypot(reset.x-marker.x,reset.z-marker.z)<.01);
b=reset;
for(let i=0;i<1100&&!b.race.live;i++)b=cycle.step(b,net,open,spin,1/60);
assert(b.race.live&&!b.race.laps&&b.race.clock<.03);
const start=t.guide(6,1);
b=cycle.board(net,open,start.x,start.z,start.yaw);
b.speed=5.7;
let height=0;
for(let i=0;i<100;i++){
 b=cycle.step(b,net,open,{hop:i===0},1/60);
 assert(!b.race);height=max(height,b.hop?.lift||0);
}
assert(height>.48&&b.lastHop>3.5);
console.log('Two-stage route change, free park hop and invalid-lap checkpoint reset OK; '+poses+' male/female poses, contact error '+contactError+' m.');
