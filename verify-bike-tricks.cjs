// Runs the same metre-based simulation and frame hierarchy as the atlas.
// No browser or GPU; sampled update rates are not real device framerates.
'use strict';
const assert=require('node:assert/strict');
const D=require('./dist/drive-model.js'),B=require('./dist/campus-bike.js'),P=require('./dist/shahe-wind-park.js');
const {cos,sin,abs,PI,hypot,max,min}=Math,loop=P.trail,line=loop.jump,open=()=>true;
const bike=B.create(D),campus=D.terrain({paths:[{type:'road',x:0,z:0,w:500,d:500}],bounds:[-500,-500,500,500]},null);
const park=D.terrain({windPark:true,paths:[],bounds:P.worldBox},null);
park.terrain.windPark=P;
const drive={forward:true,fast:true};
function advance(b,controls,seconds,net=campus,hz=60){
 for(let i=0;i<Math.round(seconds*hz);i++)b=bike.step(b,net,open,controls,1/hz);
 return b;
}
function eq(a,b,tol=1e-6){assert(abs(a-b)<tol,a+' != '+b)}
function pos(b){return [b.x,b.z]}
const gap=(a,b)=>hypot(...a.map((x,i)=>x-b[i]));
const angle=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
const p=(t,x=0,y=0,z=0)=>[0,1,2].map(j=>t[j]*x+t[3+j]*y+t[6+j]*z+t[9+j]);
const fresh=()=>bike.board(campus,open,0,0,0);
const rest=fresh(),fast=advance(rest,drive,5);
assert.deepEqual(bike.step(rest,campus,open,drive,0),rest);
assert(!bike.practice(campus,open,true)&&!bike.circuit(campus,open));
let poses=0,worst=0,projections=0,worstNDC=0;
function joint(a,b){worst=max(worst,gap(a,b));assert(worst<1e-9,'detached contact '+worst)}
function inspect(b,sex){
 const m=B.rig(b,sex);
 for(const s of [-1,1]){
  joint(p(m['arm'+s],0,1),p(m.fork,s*.299,1.002,-.426));
  joint(p(m['arm'+s],0,1),p(m['hand'+s]));
  joint(p(m['upper'+s],0,1),p(m['arm'+s]));
  joint(p(m['quad'+s],0,1),p(m['shin'+s]));
  joint(p(m['shin'+s],0,1),p(m['shoe'+s],0,.089,.054));
  joint(p(m.crank,s*.129,s*.163),p(m['ped'+s]));
  if(!b.foot||s>0)joint(p(m['shoe'+s]),p(m['ped'+s],0,.018,.036));
 }
 poses++;
 return m;
}
for(const turn of ['left','right']){
 const tap={drift:true,[turn]:true};
 for(const b of [rest,{...rest,speed:1.2},{...rest,speed:-1}])assert.equal(advance(b,tap,.27).skid,0);
 const slid=advance(fast,{...drive,...tap},.74),normal=advance(fast,{...drive,[turn]:true},.74);
 assert(abs(slid.skid)>.47&&Math.sign(slid.skid)===(turn==='left'?-1:1));
 assert(slid.trace.length>6&&slid.trace.length<=19&&slid.speed<normal.speed);
 assert(abs(angle(slid.yaw,normal.yaw))>.5&&slid.skid*slid.steer<0);
 assert(gap(pos(slid),pos(normal))>.2);
 for(const sex of ['female','male'])inspect(slid,sex);
 const end=advance(slid,{forward:true},.91);
 assert(abs(end.skid)<.001&&!end.trace.length);
 const braked=advance(slid,{brake:true},2);
 assert.equal(braked.speed,0);assert.equal(braked.skid,0);
 const v={...fast,speed:7,x:0,z:0};
 for(const wall of [true,false]){
  let b=v,responded=false;const allowed=wall?(x,z)=>z> -4:open;
  if(!wall)campus.terrain.actors=[{x:turn==='left'?-.4:.4,z:-5,type:'walker'}];
  for(let n=0;n<22;n++){
   b=bike.step(b,campus,allowed,{...tap,forward:true},.15);
   assert(!bike.collision(campus,allowed,b.x,b.z,b.yaw,b.roll));
   // Steering clear is allowed. A wall produces a complete stop; a
   // pedestrian causes early braking until the projected path is clear.
   if(wall?b.blocked&&b.speed===0:b.yielding&&b.speed<3)responded=true;
   if(wall)assert(b.z> -4);
  }
  assert(responded);
  campus.terrain.actors=[];
 }
}
assert(fast.speed<9.1&&fast.speed>9,'campus speed changed');
assert.equal(advance(fast,{...drive,drift:true},1).skid,0);
// Course shape, real two-wheel slopes, guide and track gating.
let maxH=0,maxCamber=0;
for(let i=0;i<1100;i++){
 const d=i*loop.length/1100;
 for(const off of [-3,0,3]){
  const a=loop.at(d,off),q=loop.sample(a.x,a.z);
  assert(q.inside&&!P.blocked(a.x,a.z));eq(q.off,off);eq(d,q.s);
  const h=loop.height(a.x,a.z);
  eq(h,P.deckLift(a.x,a.z));maxH=max(h,maxH);
  const b=bike.board(park,open,a.x,a.z,a.yaw);
  maxCamber=max(maxCamber,abs(b.camber));assert(abs(b.grade)<.19);
 }
}
assert(maxH>2.35&&maxCamber>.2);
let trials=0,peak=0,offset=0;
for(const hz of [15,30,60,120])for(const sprint of [false,true])for(const slide of [false,true]){
 let b=bike.circuit(park,open),slides=0,speed=0;
 for(let i=0;i<hz*36;i++){
  b=bike.step(b,park,open,{forward:true,fast:sprint,drift:slide},1/hz);
  const hit=loop.sample(b.x,b.z);
  assert(hit?.inside&&!b.blocked&&b.race.live);
  offset=max(offset,abs(hit.off));speed=max(speed,b.speed);
  if(abs(b.skid)>.36)slides++;
 }
 assert(slide?slides>hz:slides===0);
 assert(speed<14.49&&speed>(sprint?14:11));
 assert.equal(b.race.laps,1);assert(b.race.last>23&&b.race.last<32);
 assert.equal(b.race.best,b.race.last);
 const halt=advance(b,{brake:true},1.8,park);
 assert(halt.speed===0&&halt.skid===0);
 peak=max(peak,speed);trials++;
}
const manual=advance(bike.circuit(park,open),{...drive,right:true},2.5,park);
assert.equal(manual.race.assist,0);assert.equal(manual.race.live,false);
assert(!manual.race.laps&&!manual.race.sector);
console.log(trials+' guided laps, 3300 track samples, max offset '+offset.toFixed(3)+' m, peak '+(peak*3.6).toFixed(1)+' km/h. Drift/brake/regrip, free steering, obstacles and timing OK.');
// Preflight, second preflight, cancellation and midflight obstruction.
const staged=bike.practice(park,open);
assert.equal(staged.practice.phase,'ready');assert(!staged.speed);
assert.equal(advance(staged,{},2,park).practice.phase,'ready');
const start=advance(staged,drive,.9,park);
assert.equal(start.practice.phase,'run');
for(const key of ['brake','reverse','left','right']){
 const stop=advance(start,{[key]:true},1.2,park);assert(stop.practice.phase==='cancelled'&&stop.speed===0&&stop.x>line.x-line.run);
}
park.terrain.actors=[{type:'walker',x:77,z:414}];
assert.equal(bike.practice(park,open,true).practice.phase,'blocked');
const cut=advance(start,{},3.3,park);
assert(cut.practice.phase==='blocked'&&cut.practice.turn===0);
park.terrain.actors=[];
const mid=advance(staged,drive,2.89,park);
assert.equal(mid.practice.phase,'air');
let obstructed=mid;
for(let i=0;i<135;i++)obstructed=bike.step(obstructed,park,x=>x>78,drive,1/60);
assert.equal(obstructed.practice.phase,'blocked');assert(obstructed.x>78);
assert(obstructed.speed===0&&obstructed.practice.lift===0);
// Mesh projections in both aspect ratios; exclude the contact patch
// on the ground and test the full rider, spokes and tyre glints.
function framed(b,mesh,aspect){
 const h=bike.frame(b,open,park,{},aspect);
 const cp=cos(h.p),sp=sin(h.p),cy=cos(h.a),sy=sin(h.a);
 mesh.prepare(b,h,true);
 const a=mesh.packed;
 for(let j=0;j<a.length;j+=7){
  if(a[j+6]>-.98)continue;
  const x=a[j]-h.x,y=a[j+1]-h.y,z=a[j+2]-h.z;
  const front=x*sy*cp+y*sp-z*cy*cp;
  const side=x*cy+z*sy,up=-x*sy*sp+y*cp+z*cy*sp;
  assert(front>0);
  worstNDC=max(worstNDC,abs(side)*h.F/front/aspect,abs(up)*h.F/front);
 }
 assert(worstNDC<.985,'cropped '+[worstNDC,aspect,b.practice.phase,b.practice.turn]);
 projections++;
}
for(const sex of ['female','male']){
 const mesh=B.build(sex);
 for(const hz of [15,30,60,120]){
  let b=bike.practice(park,open,true),inverted=false,launched=false,touched=false,previous;
  bike.state.sideOn=hz===30;bike.state.reduced=hz===15;bike.reset(b);
  for(let i=0;i<=5.5*hz;i++){
   const old=b;
   b=bike.step(old,park,open,old.practice.phase==='air'?{brake:true,left:true}: {},1/hz);
   bike.update(b,1/hz);
   const pose=inspect(b,sex),t=b.practice;
   const angle=t.turn-old.practice.turn;
   assert(angle>=-1e-6&&angle<5.74/hz);
   assert(gap(pos(old),pos(b))<6.35/hz);
   if(t.phase==='air'){
    launched=true;
    eq(t.lift+b.ground,.53+4.905*t.time*(line.flight-t.time),1e-5);
    if(pose.body[4]<-.97)inverted=true;
    eq(b.crank,-PI/2);assert.equal(b.foot,0);
   }
   if(t.phase==='land'||t.phase==='done'){touched=true;eq(t.turn,2*PI);assert.equal(t.lift,0)}
   if(previous)assert(gap(p(previous.head),p(pose.head))<16/hz,'head path discontinuity');
   previous=pose;
   if(hz<120&&i%Math.ceil(hz/8)===0)for(const aspect of [.4,16/9])framed(b,mesh,aspect);
  }
  assert(inverted&&launched&&touched&&b.practice.phase==='done'&&b.speed===0);
  eq(b.dist,line.run+line.speed*line.flight+line.exit);
  eq(b.x,line.x-b.dist);eq(b.z,line.z);eq(b.ground,0);
 }
}
console.log(poses+' rig samples, contact error '+worst.toExponential(2)+' m. '+projections+' projections, worst NDC '+worstNDC.toFixed(3)+'. Both riders: jump, abort, rotation, braking, landing OK.');
