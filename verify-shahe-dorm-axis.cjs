'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const world={width:820,height:470,clientWidth:820,clientHeight:470,getContext:()=>({})};
const C=vm.createContext({
 window:{devicePixelRatio:1},
 document:{getElementById:()=>world,body:{style:{setProperty(){}}}},
 console,
});
const run=s=>vm.runInContext(s,C);
for(const [,name] of fs.readFileSync('dist/index.html','utf8').matchAll(/src="(.*?\.js)\?/g)){
 if(name==='atlas.js')break;
 run(fs.readFileSync('dist/'+name,'utf8'));
}
run(fs.readFileSync('dist/atlas.js','utf8').split('world.onpointerdown=')[0]);
run('campusID="shahe";campus=cs.shahe;compileScene()');
const open=run('allowed'),net=run('driveNet'),D=C.window.BuptDriveModel;
// These landmarks and adjacencies come from the 2025.08 schematic, not
// from distances measured on site. The placements below are atlas metres.
const campus=run('campus'),cycle=run('cycle');
const by=name=>campus.buildings.find(b=>b.name===name);
const bell=by('甲子钟'),info=by('信息楼'),teaching=by('公共教学楼');
const east=campus.buildings.filter(b=>b.yannan);
const west=campus.buildings.filter(b=>b.yanxi);
const axis=campus.paths.find(p=>p.type==='road'&&p.x===-250&&p.d>425);
const seam=axis.x;
const contains=(p,x,z)=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2;
assert(bell.z<0&&bell.x<seam&&info.x>seam&&info.z>0);
assert(east.length>=10&&new Set(east.map(b=>b.yannan)).size===6);
assert(west.length===6);
assert(east.every(b=>b.x-b.w/2>seam+axis.w/2&&b.x+b.w/2<teaching.x-teaching.w/2));
assert(west.every(b=>b.x+b.w/2<seam-axis.w/2&&b.z>145));
assert(Math.min(...east.map(b=>b.x-b.w/2))-seam<20);
assert(seam-Math.max(...west.map(b=>b.x+b.w/2))<15);
for(const [i,a] of east.entries()){
 for(const b of east.slice(i+1)){
  assert(Math.abs(a.x-b.x)+1e-6>=(a.w+b.w)/2||Math.abs(a.z-b.z)+1e-6>=(a.d+b.d)/2,'overlapping dorm wings');
 }
 for(const p of campus.paths.filter(p=>p.type==='road'||p.type==='walk')){
  assert(Math.abs(a.x-p.x)+1e-6>=(a.w+p.w)/2||Math.abs(a.z-p.z)+1e-6>=(a.d+p.d)/2,'path enters a facade '+a.yannan);
 }
 assert(!open(a.x,a.z),'missing wall '+a.yannan);
}
for(const name of ['甲子钟 · 宿舍路','两园之间','雁南园 · 宿舍外廊','雁西园','雁西园 · 院心草坪']){
 const o=campus.spots.find(o=>o.name===name);
 if(name==='甲子钟 · 宿舍路'||name==='两园之间')assert(o.x===seam&&o.yaw===180,'spawn must face directly down the street');
 assert(o&&open(o.x,o.z)&&!cycle.collision(net,open,o.x,o.z,o.yaw*Math.PI/180),'blocked view: '+name);
}
let samples=0;
for(const [x,z,X,Z] of [
 [-250,-8,-250,222],[-250,60.4,-145,60.4],
 [-250,158.7,-189.1,158.7],[-189.1,158.7,-189.1,187.9],
 [-189.1,187.9,-145,187.9],[-250,190.45,-310,190.45],
 [-145,0,-145,222],[-145,0,-250,0]
]){
 const dist=Math.hypot(X-x,Z-z),yaw=Math.atan2(X-x,z-Z);
 for(let i=0;i<=Math.ceil(dist/.15);i++){
  const t=i/Math.ceil(dist/.15),px=x+(X-x)*t,pz=z+(Z-z)*t;
  assert(open(px,pz),'walk path blocked at '+[px,pz]);
  const hit=cycle.collision(net,open,px,pz,yaw);
  assert(!hit,'bike hit '+hit+' at '+[px,pz]);
  if(x===X&&x===seam)assert(contains(axis,px,pz)&&D.canFit(net,open,px,pz,yaw),'road gap at '+[px,pz]);
  samples++;
 }
}
for(const yaw of [Math.PI,0]){
 const z=yaw===0?217:-5;
 let bike=cycle.board(net,open,seam,z,yaw),frames=0;
 while(bike.dist<218&&frames++<1200){
  bike=cycle.step(bike,net,open,{forward:true,fast:true},1/30);
  assert(!bike.blocked&&Math.abs(bike.x-seam)<.01,'axis ride interrupted at '+bike.z);
 }
 assert(bike.dist>=218&&bike.surface==='road','ride short or off road');
 console.log('Guomai West '+(yaw?'southbound':'northbound')+' sprint '+bike.dist.toFixed(1)+' m, '+frames+' ticks @ 30 Hz (simulation, not measured FPS)');
}
console.log('Jiazi Clock / Yannan / Yanxi: '+samples+' route samples, both courtyards, teaching side, two new views and solid wings OK');
