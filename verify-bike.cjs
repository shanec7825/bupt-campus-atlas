// Reproducible checks for the production bike, geometry, sensors, camera,
// draw streams and UI hooks. No HTTP requests, display, driver or browser.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('./dist/drive-model.js'),B=require('./dist/campus-bike.js'),C=require('./dist/chase-drive.js');
const open=()=>true,pass=()=>{},cam=B.create(D,C),{PI,hypot,abs,cos,sin}=Math;
const delta=(a,b)=>abs(Math.atan2(sin(a-b),cos(a-b)));
const road={type:'road',x:0,z:0,w:800,d:800};
const world=(paths=[road],trees=[])=>({paths,trees,bounds:[-500,-500,500,500]});
const net=D.terrain(world(),null);
const newBike=(route=net)=>cam.board(route,open,0,0,0);
function run(b,input,time,route=net,fps=60){
 for(let i=0;i<Math.round(fps*time);i++)b=cam.step(b,route,open,input,1/fps);
 return b;
}
function viewport(h,aspect=16/9){
 const cp=cos(h.p),sp=sin(h.p),cy=cos(h.a),sy=sin(h.a);
 return {...h,aspect,front:[sy*cp,sp,-cy*cp],side:[cy,0,sy],up:[-sy*sp,cp,cy*sp]};
}
const push={forward:true},sprint={...push,fast:true};
const stop=newBike(),start=run(stop,push,.5),normal=run(stop,push,6),fast=run(stop,sprint,6);
assert(stop.speed===0&&start.speed>1&&start.speed<2);
assert(fast.speed>normal.speed&&fast.dist>normal.dist+5&&fast.fast&&!normal.fast);
assert(fast.cadence>normal.cadence&&fast.effort>normal.effort);
const coast=run(fast,{},.8),brake=run(fast,{brake:true},.8),park=run(brake,{brake:true},1);
assert(coast.speed>brake.speed&&brake.speed>0&&park.speed===0&&park.foot>.99);
assert(coast.spin!==fast.spin&&coast.cadence===0&&coast.dist>fast.dist);
const coast2=run(coast,{},.18);
assert(coast2.crank===coast.crank&&coast2.spin!==coast.spin&&coast2.chain===coast.chain);
assert(run(stop,{reverse:true},1).speed<0);
assert.equal(run(stop,{cruise:4.75},4).speed,4.75);
assert.equal(run(stop,{cruise:999},6).speed,normal.speed);
const turning=run(normal,{...push,right:true},.6),left=run(normal,{...push,left:true},.6);
assert(turning.roll>.22&&turning.yaw>0&&left.roll<-.22&&left.x<0);
assert(abs(turning.x+left.x)<.001&&turning.roll===-left.roll);
const steerStopped=run(stop,{right:true},.5);
assert(steerStopped.steer>.6&&steerStopped.yaw===0&&steerStopped.roll===0);
const route=(fps)=>{
 let b=run(stop,push,3,net,fps);b=run(b,{...sprint,left:true},.6,net,fps);
 return run(b,{...sprint,right:true},.8,net,fps);
};
for(const fps of [15,30,60,90]){
 const b=route(fps),truth=route(120);
 assert(hypot(truth.x-b.x,truth.z-b.z)<.04&&delta(truth.yaw,b.yaw)<.005,'motion varies by frame rate');
}
let prev=Infinity,last=.001;
for(const type of ['road','plaza','walk','grass']){
 const n=D.terrain(world([{...road,type}]),null),b=run(newBike(n),push,7,n);
 assert(b.speed<prev&&b.rough>last&&b.surface===type);
 prev=b.speed;last=b.rough;
}
console.log('Road: 6s normal / sprint '+[normal,fast].map(x=>x.dist.toFixed(2)+' m at '+(x.speed*3.6).toFixed(2)+' km/h').join(' / ')+'. Coasting, braking, cruise, camber, four surfaces and frame rates OK.');
let cases=0;
for(const a of [0,.37,1.12,-.86,2.7,-3.07]){
 const dot={x:sin(a)*12,z:-cos(a)*12};
 for(const [type,n] of [
  ['solid',D.terrain(world(),null,[{...dot,w:.016,d:.019}])],
  ['tree',D.terrain(world([road],[{...dot,s:1}]),null)],
  ['water',D.terrain(world([road,{...dot,w:2,d:2,type:'water'}]),null)],
  ['yield',D.terrain(world(),{people:[{...dot,type:'person'}]})],
  ['yield',D.terrain(world(),{cats:[{...dot,type:'cat'}]})]
 ]){
  let b={...newBike(n),yaw:a,speed:fast.speed};
  for(let i=0;i<38;i++){
   b=cam.step(b,n,open,sprint,.15);
   assert(!cam.collision(n,open,b.x,b.z,b.yaw,b.roll),'tunneling through '+type);
  }
  assert(b.speed<.01&&b.dist<11.18&&b.dist>8,type+' distance '+b.dist);
  assert(type==='yield'?b.yielding:b.blocked&&type===b.reason);
  const after=run(b,{reverse:true},1,n);
  assert(after.dist<b.dist-.18&&after.speed<0,'cannot back away');
  if(type==='yield'){
   n.terrain.actors.length=0;assert(run(b,push,1,n).speed>1.5,'cannot move after yield');
  }
  cases++;
 }
}
{
 const b=run({...newBike(),z:-496},sprint,3);
 assert(b.blocked&&b.reason==='boundary'&&b.z>=-498.17);
}
console.log(cases+' swept trials at 150 ms × narrow poles, trunks, water, pedestrians and cats. Clearance, release, boundary and reversing OK.');
const mesh=B.build(),rig=B.rig;
assert(mesh.index.every(i=>i<mesh.packed.length/7));
assert(mesh.parts.length>=70&&mesh.index.length>40000);
for(let i=0;i<72;i++){
 const b={...turning,crank:PI*i/36,dist:i*.086,steer:sin(i*.41)*.61};
 const pose=rig(b),point=(t,x,y,z)=>[0,1,2].map(j=>t[j]*x+t[3+j]*y+t[6+j]*z+t[9+j]);
 for(const a of mesh.parts)assert(pose[a].every(Number.isFinite),'invalid '+a+' bone');
 function close(p,q){assert(hypot(...p.map((v,k)=>v-q[k]))<.0001,'unseated joint')}
 for(const s of [-1,1]){
  close(point(pose['arm'+s],0,1,0),point(pose.fork,s*.299,1.002,-.426));
  close(point(pose['upper'+s],0,1,0),point(pose['arm'+s],0,0,0));
  close(point(pose['quad'+s],0,1,0),point(pose['shin'+s],0,0,0));
  close(point(pose.crank,s*.129,s*.163,0),point(pose['ped'+s],0,0,0));
 }
}
function shoot(b,aspect,allowed=open){
 return viewport(cam.frame(b,allowed,net,world(),aspect),aspect);
}
cam.reset(stop);
const rest=shoot(stop,1.6),obstructed=shoot(stop,1.6,(_,z)=>z<1.89);
assert(rest.arm>3.5&&obstructed.arm<1.89&&obstructed.y>=1.4);
cam.update(stop,.016);const rebound=shoot(stop,1.6);
assert(rebound.arm>obstructed.arm&&rebound.arm<2.2);
for(let i=0;i<110;i++){cam.update(stop,.02);shoot(stop,1.6)}
assert(abs(shoot(stop,1.6).arm-rest.arm)<.001);
cam.move(.98,-.073);cam.wheel(.7);cam.update(fast,.06,{drag:true});
assert(delta(shoot(fast,1.5).a,fast.yaw)>.85);
for(let i=0;i<170;i++)cam.update(fast,.019);
const back=shoot(fast,1.5);assert(delta(back.a,fast.yaw)<.01&&back.F<rest.F);
cam.update(fast,.03,{rear:true});assert(delta(shoot(fast,1.5).a,fast.yaw)>3.12);
cam.reset(fast);
cam.toggle(fast);assert(cam.state.cinematic&&cam.state.external);
for(let i=0;i<90;i++)cam.update(fast,.03);
const film=shoot(fast,1.6);assert(film.arm>rest.arm&&film.y<rest.y&&film.a>.34);
cam.toggle(fast);assert(!cam.state.external&&!cam.state.cinematic);
cam.toggle(fast);assert(cam.state.external&&!cam.state.cinematic);
let poses=0,worst=0;
for(const rider of [stop,normal,turning,left]){
 for(const cinema of [false,true]){
  for(const aspect of [2.1,1,.46,.39])for(const zoom of [0,-1,2]){
   cam.state.cinematic=cinema;cam.reset(rider);cam.wheel(zoom);
   for(let i=0;i<48;i++)cam.update(rider,.019);
   for(let i=0;i<8;i++){
    cam.move(PI/4,0);cam.update(rider,.025,{drag:true});const h=shoot(rider,aspect);
    mesh.prepare(rider,h,cinema);let hi=0;
    for(let j=0;j<mesh.packed.length;j+=7){
     const a=mesh.packed;if(a[j+6]>-.98)continue;
     const x=a[j]-h.x,y=a[j+1]-h.y,z=a[j+2]-h.z;
     const d=v=>x*v[0]+y*v[1]+z*v[2];
     hi=Math.max(hi,abs(d(h.side))*h.F/d(h.front)/aspect,abs(d(h.up))*h.F/d(h.front));
    }
    worst=Math.max(worst,hi);
    assert(hi<.986,'cropped bike: '+[hi,aspect,zoom,cinema,i,rider.roll]);
    poses++;
   }
  }
 }
}
console.log(mesh.index.length/3+' triangles, '+mesh.parts.length+' rig groups. 72 poses with seated IK, '+poses+' fully framed projections. Worst NDC span '+worst.toFixed(3)+'.');
// One layer, two renderer implementations; ensure a stationary rider's
// cache is stable and hardware mode hands packed buffers back to campus.
cam.state.cinematic=false;cam.reset(stop);
let pixels,updates=0,clears=0;
const board={hidden:true,getContext(){return {
 createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
 clearRect(){clears++},putImageData(img){pixels=img.data.slice();updates++}
}}};
const shot=shoot(stop,16/9);
cam.cpuDraw(board,960,540,stop,shot,false);const original=pixels;
cam.cpuDraw(board,960,540,stop,shot,false);
assert.equal(updates,1);
cam.cpuDraw(board,960,540,{...stop,braking:true},shot,true);
assert.equal(updates,2);assert.equal(clears,1);
let opaque=0,red=0,diff=0;
for(let i=0;i<pixels.length;i+=4){
 const solid=pixels[i+3]===255;
 if(solid)opaque++;
 if(solid&&pixels[i]>original[i]+18&&pixels[i]>190)red++;
 if(solid&&pixels[i+1]!==original[i+1])diff++;
}
assert(opaque>9000&&red>6&&diff>opaque/2);
let draws=0,blend=false,bindings={},vbo,ebo,bid=1;
const stream={
 ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,BLEND:3,
 createBuffer:()=>bid++,getAttribLocation:(_,name)=>['point','color','material'].indexOf(name),
 bindBuffer:(target,b)=>{bindings[target]=b},vertexAttribPointer:pass,
 bufferData:(target,v)=>{if(target===1)vbo=v.slice();else ebo=v.slice()},
 enable:()=>blend=true,disable:()=>blend=false,blendFuncSeparate:pass,blendFunc:pass,
 drawElements:(_,n)=>{draws++;assert(blend&&n===ebo.length)}
};
cam.glDraw(stream,'main',95,stop,shot,false);const frame0=vbo;
cam.reset(turning);cam.glDraw(stream,'main',95,turning,shoot(turning,.47),true);
assert(vbo.every(Number.isFinite)&&ebo.every(i=>i<vbo.length/7));
assert(draws===2&&!blend&&bindings[1]===95&&bindings[2]===null&&vbo.some((v,i)=>frame0[i]!==v));
console.log('CPU '+opaque+' fully opaque samples, '+red+' bright brake pixels; cached frame and GL indexed stream/restore OK.');
// Production compiler plus actual event hooks. Rendering is validated
// separately above; here a frame includes physics, HUD, map and NPCs.
const ctx2=new Proxy({}, {get:(o,k)=>o[k]??pass}),ui=new Map(),events={};
function element(){
 const attrs={};return {getContext:()=>ctx2,width:1100,height:645,clientWidth:1100,clientHeight:645,
  dataset:{},style:{setProperty:pass},classList:{remove:pass,add:pass,toggle:pass},
  append:pass,replaceChildren(...c){this.children=c},querySelector(){return this.hint??=element()},
  setAttribute(k,v){attrs[k]=v},getAttribute(k){return attrs[k]},removeAttribute(k){delete attrs[k]},
  click(){this.onclick?.()},focus:pass,blur:pass,setPointerCapture:pass,addEventListener:pass};
}
const el=k=>{if(!ui.has(k))ui.set(k,element());return ui.get(k)};
el('driveSpeed').parentElement=el('speedPanel');
const keys=['w','s','a','d'].map(k=>Object.assign(el(k),{dataset:{key:k}}));
const ctx=vm.createContext({window:{devicePixelRatio:1,addEventListener(k,fn){events[k]=fn}},
 document:{getElementById:el,querySelectorAll:s=>s==='[data-key]'?keys:[],createElement:element,createTextNode:v=>v,body:element()},
 performance:{now:()=>0},matchMedia:()=>({matches:true}),requestAnimationFrame:pass,
 HTMLButtonElement:class {},assert,console});
const read=s=>vm.runInContext(s,ctx);
for(const [,name] of fs.readFileSync('dist/index.html','utf8').matchAll(/src="(.*?\.js)\?/g)){
 const src=fs.readFileSync('dist/'+name,'utf8');
 read(src.split('initGL();if(')[0]);
 if(name==='atlas.js'&&src.includes('window.atlasState='))read('window.atlasState='+src.split('window.atlasState=')[1]);
}
const tap=(key,on=true,target={})=>events[on?'keydown':'keyup']({key,preventDefault:pass,target});
const state=()=>ctx.window.atlasState(),step=n=>read('for(let i=0;i<'+n+';i++)frame(last+48)');
function pointer(id,x,t=1){return {pointerId:id,clientX:x,clientY:12,timeStamp:t,preventDefault:pass}}
for(const id of ['shahe','haidian']){
 read('select("'+id+'")');tap('b',true,{tagName:'INPUT'});assert.equal(state().mode,'walk');
 tap('b');assert.equal(state().mode,'ride');assert.equal(state().rideView,'chase');
 assert(!el('driveHUD').hidden&&el('driveHood').hidden&&el('reticle').hidden);
 const net=read('driveNet'),scene=read('campus'),open=read('bikeOpen');
 let tested=0,drift=0;
 for(const [j,o] of scene.spots.entries()){
  const option=el('spotList').children.find(b=>Number(b.dataset.landmarkIndex)===j);
  assert(option,'missing landmark control '+o.name);option.click();
  const b=read('bike');
  if(o.walkingOnly){
   assert(!b&&state().mode==='walk'&&state().pos[0]===o.x&&state().pos[1]===o.z);
   assert(read("walkSurface(...pos)>12")&&el('driveHUD').hidden,'walk-only summit must be on foot');
   el('reset').click();tap('b');continue;
  }
  assert(b&&state().mode==='ride'&&b.speed===0,'arrival failed '+o.name);
  assert(!cam.collision(net,open,b.x,b.z,b.yaw));
  drift=Math.max(drift,hypot(b.x-o.x,b.z-o.z));
  assert(hypot(b.x-o.x,b.z-o.z)<8,'arrival too far '+o.name);
  cam.reset(b);
  for(let k=0;k<10;k++){
   cam.move(PI/5,0);cam.update(b,1/60,{drag:true});
   const h=cam.frame(b,open,net,scene,k%2?.445:1.6);
   assert(open(h.x,h.z)&&h.arm<=h.safe+.0001&&h.y>1.11,'camera through wall at '+o.name+' angle '+k);
   tested++;
  }
 }
 el('reset').click();assert.equal(state().mode,'walk');
 tap('b');tap('w');step(15);tap('w',false);
 assert(state().speed>1&&state().bike.cadence>0);
 tap('p');assert(state().bike.cruise>0);step(10);
 assert(el('speedPanel').getAttribute('aria-pressed')==='true'&&el('driveGear').textContent==='巡');
 tap('v');step(3);
 assert.equal(state().rideView,'cinema');
 assert(el('driveHUD').hint.hidden&&el('local').hidden);
 el('driveCamera').click();assert.equal(state().rideView,'rider');
 el('driveCamera').click();assert.equal(state().rideView,'chase');
 const input=el('world');
 input.onpointerdown(pointer(1,0));input.onpointermove(pointer(1,150));
 input.onpointerdown(pointer(2,330));input.onpointermove(pointer(2,400));
 input.onpointerup(pointer(1,150));input.onpointercancel(pointer(2,400));
 assert(read('!drag&&drivePointers.size===0'));
 input.ondblclick(pointer(2,410));
 tap('s');step(2);tap('s',false);assert(!state().bike.cruise);
 el('driveBrake').click();step(17);assert(!state().speed);
 el('speedPanel').click();step(4);assert(state().bike.cruise);
 tap(' ');step(3);tap(' ',false);assert(!state().bike.cruise);
 el('w').onpointerdown(pointer(3,100,1000));el('w').onpointerup();
 el('w').onpointerdown(pointer(4,100,1150));step(5);assert(state().bike.fast);el('w').onpointercancel();
 tap('r');step(2);assert(read('!!keys.r'));tap('r',false);
 tap('p');events.blur();assert(state().speed===0&&state().bike.cruise===0&&!state().bike.fast);
 tap('p');el('overlook').click();assert(state().view==='air'&&!state().bike.cruise);
 el('overlook').click();assert.equal(state().rideView,'chase');
 tap('x');assert(D.onRoad(net,...state().pos)&&state().speed===0);
 tap('c');assert(state().mode==='drive'&&!state().bike&&state().driveView==='chase');
 assert(!el('speedPanel').onclick&&el('speedPanel').getAttribute('role')===undefined);
 tap('v');assert.equal(state().driveView,'cockpit');
 tap('b');assert(state().mode==='ride'&&state().rideView==='chase'&&!read('car'));
 tap('b');assert(state().mode==='walk'&&!state().bike);
 console.log(id+': '+scene.spots.filter(o=>!o.walkingOnly).length+' bike arrivals within '+drift.toFixed(2)+' m, '+tested+' collision-safe camera sweeps. Keyboard, touch, blur, cruise, V×3, recovery and mode switches OK.');
}
// The real keyboard/touch handlers, park and both campuses: entering
// from Haidian, trying the jump mid-lap, then two independent returns.
read('select("haidian")');tap('b');tap('v');
const origin=state(),distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
tap('k',true,{tagName:'INPUT'});assert(!state().bike.phase);
tap('t');assert.equal(state().campus,'shahe');assert(state().bike.circuit);
assert.equal(el('ridge').hidden,false);
const seasonBefore=read('season?.current'),light=state().dusk;
el('ridgeMood').click();assert.notEqual(state().dusk,light);
assert.equal(read('season?.current'),seasonBefore);assert(state().bike.circuit);
el('w').onpointerdown(pointer(91,43,1800));el('w').onpointerup();
el('w').onpointerdown(pointer(92,43,1970));
el('bikeDrift').onpointerdown(pointer(93,75,2000));
let sliding=false,entered=false,corner=false;
for(let i=0;i<790;i++){
 step(1);
 const b=state().bike;
 if(b.skid>.25)sliding=true;
 if(b.circuit.sector>=2)corner=true;
 if(b.circuit.laps===1){entered=true;break}
}
assert(entered&&corner&&sliding,'no complete touch lap');
el('w').onpointerup();el('bikeDrift').onpointercancel();
step(1);assert.equal(el('bikeDrift').getAttribute('aria-pressed'),'false');
const before=state();
el('bikeJump').click();assert.equal(state().bike.phase,'ready');
tap('p');assert(!state().bike.cruise);
tap('k');step(12);tap(' ');step(30);tap(' ',false);
assert.equal(state().bike.phase,'cancelled');
el('bikeJump').click();tap('v');assert(read('cycle.state.sideOn'));
step(65);assert.equal(state().bike.phase,'air');
events.blur();assert.equal(state().bike.phase,'ready');assert(!state().speed);
tap('w');step(12);tap('w',false);step(120);
assert.equal(state().bike.phase,'done');assert.equal(el('bikeJump').textContent,'再来');
el('bikeReturn').click();assert(state().bike.circuit&&state().bike.circuit.laps===1);
assert.equal(before.bike.circuit.clock,state().bike.circuit.clock);
assert(!state().speed&&distance(before.pos,state().pos)<.01);
tap('x');assert(!state().bike.circuit.laps&&state().bike.circuit.best>0);
tap('escape');assert.equal(state().campus,'haidian');assert.equal(state().rideView,'cinema');
assert(distance(origin.pos,state().pos)<.01&&el('ridge').hidden);
tap('k');tap('k');step(65);assert(state().bike.lift>0);
tap('escape');assert.equal(state().campus,'haidian');assert(!state().bike.phase);
assert(!state().speed&&distance(origin.pos,state().pos)<.01);
console.log('Haidian → Shahe timed touch lap → jump → lap → Haidian. Buffers, blur, cancellation, camera and light switch OK.');
// Use real production event handlers with a landscape mobile DOM double.
for(const dims of [[900,412],[390,844]]){
 const world=el('world');world.clientWidth=dims[0];world.clientHeight=dims[1];
 read('select("haidian")');tap('b');read('mountBike(-228,0,Math.PI/2)');step(1);
 assert(!el('mobile').hidden&&!el('mobileBoost').hidden&&!el('bikeHop').hidden);
 tap('shift',true,{tagName:'INPUT'});step(3);assert(!state().speed);
 tap('shift');step(21);tap('shift',false);
 assert(state().speed>2.4&&state().bike.fast);
 tap('f',true,{tagName:'INPUT'});step(1);assert(!state().bike.hop);
 tap('f');step(5);assert(state().bike.hop==='air'&&state().bike.lift>.14);
 tap(' ');step(6);assert(state().braking);
 step(25);tap(' ',false);assert(!state().speed&&!state().bike.hop&&state().bike.lastHop>1);
 el('mobileBoost').onpointerdown(pointer(310,110,4500));step(21);
 assert.equal(el('mobileBoost').getAttribute('aria-pressed'),'true');
 el('bikeHop').onpointerdown(pointer(311,786,5500));step(6);
 assert.equal(el('bikeHop').dataset.phase,'air');assert.equal(el('driveGear').textContent,'跃');
 el('mobileBoost').onpointercancel();el('driveBrake').onpointerdown(pointer(312,751,5650));
 step(34);el('driveBrake').onpointerup();
 assert(!state().speed&&!state().bike.hop);
 assert.equal(el('mobileBoost').getAttribute('aria-pressed'),'false');
 el('bikeBoost').onclick({detail:0});step(5);assert(state().bike.fast);
 events.blur();step(1);assert(!state().speed&&!state().bike.hop&&!state().bike.fast);
 tap('t');el('ridgeLine').click();assert.equal(state().bike.circuit.line,1);
 el('speedPanel').click();step(84);assert.equal(state().bike.circuit.line,1);
 tap('g');assert.equal(state().bike.circuit.next,2);assert.equal(state().bike.circuit.line,1);
 step(158);assert(state().bike.lastHop>6&&state().bike.circuit.line===2);
 step(72);assert.equal(state().bike.circuit.safe,120);
 tap('d');step(30);tap('d',false);assert(!state().bike.circuit.live);
 assert.equal(el('driveRoad').textContent,'回路标');
 tap('x');assert(!state().speed&&state().bike.circuit.recovered&&!state().bike.circuit.live);
 assert.equal(el('driveRoad').textContent,'回起点');
 tap('x');assert(!state().bike.circuit.recovered&&state().bike.circuit.live&&state().bike.circuit.line===2);
 tap('k');step(1);assert(el('bikeHop').hidden&&el('mobileBoost').hidden&&el('bikeBoost').hidden);
 tap('k');step(4);tap('x');assert.equal(state().bike.phase,'ready');assert(!state().speed);
 tap('escape');tap('escape');assert.equal(state().campus,'haidian');
 tap('c');step(1);assert(el('bikeHop').hidden&&el('mobileBoost').hidden&&el('bikeBoost').hidden);
 tap('c');assert.equal(state().mode,'walk');
 console.log(dims.join('×')+' DOM: single-key sprint, keyboard/touch jumps, brake, blur, route queue and checkpoint OK.');
}
