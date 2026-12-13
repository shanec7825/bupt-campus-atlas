// Same two campus compilers, markup script order, mode switches, frame loop,
// actor timing and collision functions as the app. No simulated GPS / backend.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const pass=()=>{},ctx2=new Proxy({}, {get:(o,k)=>o[k]??pass}),ui=new Map(),events={};
function node(){
 return {getContext:()=>ctx2,width:1100,height:645,clientWidth:1100,clientHeight:645,
  dataset:{},style:{setProperty:pass},classList:{remove:pass,add:pass,toggle:pass},
  append:pass,replaceChildren(...c){this.children=c},querySelector:node,setAttribute:pass,
  click(){this.onclick?.()},focus:pass,blur:pass,setPointerCapture:pass,addEventListener:pass};
}
const getElementById=k=>{if(!ui.has(k))ui.set(k,node());return ui.get(k)};
const ctx=vm.createContext({window:{devicePixelRatio:1,addEventListener(k,fn){events[k]=fn}},
 document:{getElementById,querySelectorAll:()=>[],createElement:node,createTextNode:v=>v,body:node()},
 performance:{now:()=>0},matchMedia:()=>({matches:false}),requestAnimationFrame:pass,
 HTMLButtonElement:class {},assert,console});
const read=s=>vm.runInContext(s,ctx);
for(const [,name] of fs.readFileSync('dist/index.html','utf8').matchAll(/src="(.*?\.js)\?/g)){
 read(fs.readFileSync('dist/'+name,'utf8').split('initGL();if(')[0]);
}
const D=ctx.window.BuptDriveModel,open=read('allowed');
const tap=(key,on=true)=>events[on?'keydown':'keyup']({key,preventDefault:pass});
const routes={
 shahe:[
  [-75,0,0,85,'中心大道 → 二维码广场','walk'],
  [153,174,-90,85,'东纵路 → 南侧步道','walk'],
  [-250,56,90,77,'北园西路口 → 开放草地','grass']
 ],
 haidian:[
  [-228,0,90,92,'西门 → 摩斯码路','plaza'],
  [162,-238,90,86,'东侧纵路 → 银杏小路','walk'],
  [0,-301,90,67,'学生活动中心 → 东向步道','walk']
 ]
};
for(const [id,tests] of Object.entries(routes)){
 read("select('"+id+"')");
 const net=read('driveNet'),campus=read('campus');
 assert(net.terrain&&net.terrain.tiles.size>100&&net.terrain.actors.length>5);
 const lanes=D.roads(campus);
 for(const [j,p] of campus.spots.entries()){
  if(p.walkingOnly){
   assert(!D.canFit(net,open,p.x,p.z,p.yaw*Math.PI/180),'pedestrian summit should not accept a vehicle');
   tap('c');assert.equal(read('mode'),'drive');
   // Featured trailheads precede the other destinations in the drawer.
   // Use the same stable ID as the bike suite, not the presentation order.
   const choices=getElementById('spotList').children.filter(b=>Number(b.dataset.landmarkIndex)===j);
   assert.equal(choices.length,1,'missing or duplicate foot-only destination '+p.name);
   choices[0].click();
   assert(read("mode==='walk'&&!car&&!bike&&walkSurface(...pos)>12")&&read('pos[0]')===p.x&&read('pos[1]')===p.z,'car did not dismount on foot-only destination');
   getElementById('reset').click();continue;
  }
  const a=D.board(net,open,p.x,p.z,p.yaw*Math.PI/180);
  assert(a&&D.canFit(net,open,a.x,a.z,a.yaw),id+' invalid arrival '+p.name);
  assert(Math.hypot(a.x-p.x,a.z-p.z)<12,id+' too remote '+p.name);
 }
 for(const [x,z,deg,min,label,surface] of tests){
  read('pos=['+x+','+z+'];yaw='+deg+'*rad');
  tap('c');tap('w');
  const start=read('car');
  assert(start&&Math.hypot(start.x-x,start.z-z)<.03&&Math.cos(start.yaw-deg*Math.PI/180)>.999,label);
  let outside=0,hitSurface=false,safe=Infinity,yields=0,aside=0;
  for(let i=0;i<205;i++){
   read('frame(last+64)');
   const a=read('car');
   assert(!a.blocked,label+' interrupted by '+a.reason+' at '+a.x+','+a.z);
   hitSurface||=a.surface===surface;
   yields+=a.yielding?1:0;
   for(const p of net.terrain.actors){
    const dx=p.x-a.x,dz=p.z-a.z,s=Math.sin(a.yaw),c=Math.cos(a.yaw);
    const gap=Math.hypot(Math.max(0,Math.abs(dx*c+dz*s)-.905),Math.max(0,Math.abs(dx*s-dz*c)-1.82));
    safe=Math.min(safe,gap);if(p.aside)aside++;
    assert(gap>=(p.type==='cat'?.57:.77),label+' actor clearance '+gap);
   }
   if(!D.onRoad(lanes,a.x,a.z))outside++;
   if(i%12===0){
    const view=read('chase.frame(car,allowed,campus,16/9)');
    assert(open(view.x,view.z)&&view.y>1.35);
    assert(D.canFit(net,open,a.x,a.z,a.yaw));
   }
  }
  tap('w',false);
  const a=read('car'),travel=Math.hypot(a.x-x,a.z-z);
  assert(outside>120&&hitSurface&&travel>min,label+' travel '+travel);
  console.log(id,label,travel.toFixed(1)+' m;',outside+' frames off-road;',safe.toFixed(2)+' m min actor clearance;',yields+' yielding;',aside+' aside');
  tap('x');const r=read('car');
  assert(r&&r.speed===0&&D.canFit(lanes,open,r.x,r.z,r.yaw),label+' recovery');
  tap('c');assert.equal(read('mode'),'walk');
 }
}
// Thin blockers at several oblique angles, max time step, plus controlled
// yielding and restart as a pedestrian clears the path.
for(const kind of ['solid','water','tree','boundary','yield']){
 const campus={bounds:[-90,-85,90,45],trees:[],paths:[]},extras=[],life={people:[]};
 if(kind==='tree')campus.trees.push({x:.74,z:-11,s:1});
 if(kind==='water')campus.paths.push({type:'water',x:0,z:-12,w:12,d:2});
 if(kind==='solid')extras.push({x:.63,z:-11,w:.08,d:.09});
 if(kind==='yield')life.people.push({x:0,z:-11,type:'person'});
 const net=D.terrain(campus,life,extras),free=()=>true;
 let state={x:0,z:0,yaw:0,speed:D.MAX,turn:0},trigger=false;
 for(let j=0;j<120;j++){
  state=D.step(state,net,free,{forward:true},.14);
  if(state.reason===kind||kind==='yield'&&state.yielding)trigger=true;
  assert(D.canFit(net,free,state.x,state.z,state.yaw),'overlap '+kind);
  if(kind!=='boundary')assert(state.z>-9.25);
 }
 assert(trigger&&Math.abs(state.speed)<.001,'stop '+kind);
 if(kind==='yield'){
  life.people[0].x=8;
  for(let k=0;k<30;k++)state=D.step(state,net,free,{forward:true},.14);
  assert(state.z< -25&&state.speed>6&&state.speed<D.MAX);
 }else{
  const z=state.z;
  for(let k=0;k<20;k++)state=D.step(state,net,free,{reverse:true},.14);
  assert(state.z>z+3,'reverse escape '+kind);
 }
}
console.log('Tree, thin fixture, shore, campus edge, yielding, restart and recovery checks passed.');
