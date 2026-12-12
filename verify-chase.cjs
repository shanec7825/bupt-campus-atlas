/* Deterministic engine, camera, software pixels and WebGL stream checks.
 * This does not substitute for checking the actual browser or GPU. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const Drive=require('./dist/drive-model.js'),Chase=require('./dist/chase-drive.js');
const c={window:{},document:{getElementById:()=>({getContext:()=>({})})}};vm.createContext(c);
for(const [,name] of fs.readFileSync('dist/index.html','utf8').matchAll(/src="(.*?\.js)\?/g)){
 if(name==='atlas.js')break;
 vm.runInContext(fs.readFileSync('dist/'+name,'utf8'),c);
}
vm.runInContext(fs.readFileSync('dist/atlas.js','utf8').split('world.onpointerdown=')[0],c);
const viewport=(h,aspect=16/9)=>{
 const cp=Math.cos(h.p),sp=Math.sin(h.p),cy=Math.cos(h.a),sy=Math.sin(h.a);
 return {...h,aspect,front:[sy*cp,sp,-cy*cp],side:[cy,0,sy],up:[-sy*sp,cp,cy*sp]};
};
const delta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
for(const id of ['shahe','haidian']){
 vm.runInContext("campusID='"+id+"';campus=cs[campusID]",c);
 const open=vm.runInContext('allowed',c),campus=c.window.CAMPUSES[id];
 const net=Drive.roads(campus),[x,z,a]=campus.spawn,spot=Drive.park(net,open,x,z,a*Math.PI/180);
 let car={...spot,speed:0,turn:0},chase=Chase.create();chase.reset(car);
 let cam=chase.frame(car,open,campus,16/9);
 assert(Math.hypot(cam.x-car.x,cam.z-car.z)>4,'default chase behind car');
 assert(delta(cam.a,car.yaw)<1e-5);
 assert(cam.y>2&&cam.y<4);
 const startF=cam.F;
 for(let i=0;i<95;i++){const input={forward:true};car=Drive.step(car,net,open,input,.023);chase.update(car,.023,input);cam=chase.frame(car,open,campus,16/9)}
 assert(cam.F<startF&&car.speed>2&&Math.abs(chase.state.spin)>.01);
 const before={...car};
 chase.toggle(car);assert.equal(chase.state.external,false);chase.toggle(car);assert(chase.state.external);
 assert.deepEqual(car,before);
 chase.update(car,.01,{brake:true});assert(chase.state.braking);
 chase.update(car,.01,{rear:true});assert(delta(chase.frame(car,open,campus,1).a,car.yaw)>3.12);
 chase.update(car,.01,{});assert(!chase.state.braking);
 chase.move(1,-.1);
 assert(delta(chase.frame(car,open,campus,1).a,car.yaw)>.9);
 for(let j=0;j<150;j++)chase.update(car,1/60);
 assert(delta(chase.frame(car,open,campus,1).a,car.yaw)<.002,'moving recenter');
 let checked=0;
 for(const p of campus.spots){
  const parked=Drive.park(net,open,p.x,p.z,(p.yaw||0)*Math.PI/180);
  if(!parked)continue;
  const fixed={...parked,speed:0,turn:0};
  chase.reset(fixed);
  for(let j=0;j<12;j++){
   chase.move(Math.PI/6,0);chase.update(fixed,1/60,{drag:true});
   const shot=chase.frame(fixed,open,campus,j%2===0?1.6:.46);
   assert(open(shot.x,shot.z),id+' camera inside collision map at '+p.name);
   assert(shot.arm<=shot.safe+.00001&&shot.y>1.3);
   checked++;
  }
 }
 console.log(id+': '+checked+' chase bearings at landmark teleports; FOV, look-back, camera toggle, collision and recenter OK');
}
// Inset and recover in a narrow simulated lane, cross yaw discontinuity.
const car={x:0,z:0,yaw:0,speed:0,turn:0},cam=Chase.create(),open=()=>true,campus={trees:[]};
cam.reset(car);
const hit=cam.frame(car,(_,z)=>z<2.31,campus,1.5);
assert(hit.arm<2.31&&hit.y>5);
cam.update(car,.016);
const moved={...car,x:.01},release=cam.frame(moved,open,campus,1.5);
assert(release.arm>hit.arm&&release.arm<4);
cam.reset({...car,yaw:Math.PI-.01});
cam.update({...car,yaw:-Math.PI+.02},.01,{});
assert(delta(cam.frame(car,open,campus,1.5).a,Math.PI)<.025);
cam.reset(car);cam.wheel(50);
for(let i=0;i<100;i++)cam.update(car,.02);
assert(cam.frame(car,open,campus,1.7).arm<8.2);
cam.center();cam.reset(car);
const shot=viewport(cam.frame(car,open,campus,16/9));
let updates=0,img,clear=0,count=0;
const layer={hidden:true,getContext:()=>({
 createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
 clearRect(){clear++},putImageData(im){updates++;img=im.data.slice()}
})};
cam.cpuDraw(layer,640,360,car,shot,false);
assert(!layer.hidden&&updates===1);
for(let i=3;i<img.length;i+=4)if(img[i]===255)count++;
assert(count>10000);
const old=img;
cam.cpuDraw(layer,640,360,car,shot,false);assert.equal(updates,1,'parked layer cache');
cam.update(car,.016,{brake:true});
cam.cpuDraw(layer,640,360,car,shot,false);assert.equal(clear,1);
let gain=0;for(let i=0;i<img.length;i+=4)if(img[i]>old[i]+10&&img[i+3]>224)gain++;
assert(gain>100,'brake lights visible at standstill');
let next=1,bindings={},attr=[],vbo,ebo,draws=0,blend=false;
const gl={
 ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,BLEND:3,
 createBuffer:()=>next++,bindBuffer:(target,buffer)=>{bindings[target]=buffer},
 getAttribLocation:(_,attr)=>['point','color','material'].indexOf(attr),
 vertexAttribPointer:(i,n,t,s,b,offset)=>{attr[i]=[bindings[1],offset,b]},
 bufferData:(t,d)=>{if(t===1)vbo=d.slice();else ebo=d.slice()},
 enable:()=>{blend=true},disable:()=>{blend=false},blendFuncSeparate(){},blendFunc(){},
 drawElements:(_,n)=>{draws++;assert(blend&&n===ebo.length)}
};
cam.glDraw(gl,'main',90,car,shot,false);
assert(vbo.every(Number.isFinite)&&ebo.every(i=>i<vbo.length/7));
assert(ebo.length>10000&&bindings[1]===90&&bindings[2]===null&&!blend);
assert.deepEqual(attr,[[90,0,28],[90,12,28],[90,24,28]]);
const stopped=vbo;const turning={...car,turn:.9,speed:4};
cam.update(turning,.04,{forward:true});cam.glDraw(gl,'main',90,turning,shot,false);
assert(!vbo.every((v,i)=>v===stopped[i])&&draws===2);
console.log('Canvas: '+count+' solid pixels, '+gain+' brighter brake pixels, cached when stopped. GL: '+ebo.length/3+' indexed triangles, finite streams, original bindings restored.');

// Exercise the real input hooks without a browser dependency. Frame dispatch is
// intentionally separate, as the full site loop must be checked by its owner.
const nodes={},handlers={};
const node=id=>nodes[id]??=(Object.assign({
 hidden:true,open:false,dataset:{},classList:{toggle(){},remove(){},add(){}},
 blur(){},focus(){},getContext(){return {}},setAttribute(){},setPointerCapture(){},
 click(){this.onclick?.({})}
}));
const keys=['w','a','s','d'].map(key=>Object.assign(node(key),{dataset:{key}}));
c.document.getElementById=node;
c.document.querySelectorAll=s=>s==='[data-key]'?keys:[];
c.window.addEventListener=(ev,callback)=>handlers[ev]=callback;
c.HTMLButtonElement=class{};c.matchMedia=()=>({matches:true});
const body=fs.readFileSync('dist/atlas.js','utf8');
vm.runInContext("world.setPointerCapture=()=>{};driveNet=window.BuptDriveModel.roads(campus);pos=[...campus.spawn].slice(0,2);yaw=campus.spawn[2]*rad",c);
vm.runInContext(body.slice(body.indexOf('world.onpointerdown='),body.indexOf("$('showSpots').onclick=")),c);
const read=s=>vm.runInContext(s,c);
const tap=(key,target={})=>handlers.keydown({key,target,preventDefault(){}});
tap('c');assert(read('chaseActive()')&&node('driveHood').hidden);
tap('v',{tagName:'INPUT'});assert(read('chaseActive()'));
tap('v');assert(!read('chaseActive()')&&!node('driveHood').hidden);
node('driveCamera').click();assert(read('chaseActive()'));
tap('r');assert(read('keys.r'));handlers.keyup({key:'r',preventDefault(){}});assert(!read('keys.r'));
const w=read('world'),p=(pointerId,clientX)=>({pointerId,clientX,clientY:10,preventDefault(){}});
w.onpointerdown(p(0,40));w.onpointermove(p(0,160));w.onpointerdown(p(1,330));w.onpointermove(p(1,400));
assert(read("drivePointers.size===2&&Math.abs(chase.frame(car,allowed,campus,1.5).a-car.yaw)>.2"));
w.onpointerup(p(1,400));w.onpointercancel(p(0,160));w.ondblclick(p(0,180));
assert(read("!drag&&drivePointers.size===0&&Math.abs(Math.sin(chase.frame(car,allowed,campus,1.5).a-car.yaw))<.001"));
keys[0].onpointerdown(p(2,30));assert(read("keys.w"));keys[0].onpointercancel();assert(!read("keys.w"));
node('driveBrake').onpointerdown(p(2,30));assert(read("brakeHold"));node('driveBrake').onpointerup();assert(!read("brakeHold"));
node('overlook').click();assert(read("view==='air'&&!chaseActive()"));
node('overlook').click();assert(read("view==='street'&&chaseActive()"));
tap('c');assert(read("mode==='walk'&&!car"));node('ride').click();assert(read("mode==='ride'&&!car"));
console.log('DOM hook simulation: C/V/R, input guard, pointer orbit + pinch + cancel + double-click, touch drive/brake, overview, walking and bike OK');
