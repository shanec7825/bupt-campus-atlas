'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fromDisk=require('./dist/shahe-wind-park.js');let drawn={tri:0,quad:0,box:0};
const finite=v=>typeof v==='number'?assert(Number.isFinite(v)):Array.isArray(v)&&v.forEach(finite);
let material;const panels=[];
const mock={flat:(...a)=>{finite(a);if(a[1]===.048){assert.equal(material,11);panels.push(a)}},lowPoly:(...a)=>{finite(a);drawn.tri+=a[0].length-2;if(material===58)for(const [,y,z] of a[0])assert(z>252.5,'土路不可覆盖市政道')},noise:(x,z)=>((Math.sin(x*53.2+z*8.8)+1)*.5),shade:(v)=>v,tri:(...a)=>{drawn.tri++;finite(a);if(material===61)for(const [,y,z] of a.slice(0,3))assert(z>253,'草不可长穿斑马线')},quad:(...a)=>{drawn.quad++;finite(a)},box:(...a)=>{drawn.box++;finite(a)},slab:(...a)=>finite(a),mat:(n,fn)=>{material=n;fn()}};
for(const season of ['original','autumn','winter'])fromDisk.geometry(mock,season);
assert.equal(panels.length,264*3,'三个季节都要有完整木板');
const ctx={window:{},document:{getElementById:()=>({getContext:()=>({})})}};
vm.createContext(ctx);
for(const [,name] of fs.readFileSync('dist/index.html','utf8').matchAll(/src="(.*?\.js)\?/g)){
 if(name==='atlas.js')break;vm.runInContext(fs.readFileSync('dist/'+name,'utf8'),ctx);
}
vm.runInContext(fs.readFileSync('dist/atlas.js','utf8').split('world.onpointerdown=')[0],ctx);
vm.runInContext("campusID='shahe';campus=cs[campusID]; compileScene();",ctx);
const p=ctx.window.BuptWindPark,d=ctx.window.BuptDriveModel,open=vm.runInContext('allowed',ctx),net=vm.runInContext('driveNet',ctx),sha=ctx.window.CAMPUSES.shahe;
assert.equal(sha.worldBounds[3],610);assert.equal(sha.bounds[3],239);
const n=sha.spots.length;p.install(sha);assert.equal(sha.spots.length,n);
for(let z=193;z<=294;z+=.4){assert(open(0,z),'南门与公园贯通 '+z);assert(d.canFit(net,open,0,z,Math.PI),'车行连接有障碍 '+z)}
for(const x of [-450,-200,-50,100,240,292])assert(!open(x,228),'不穿示意校界 '+x);
for(const s of [-1,1]){
 for(let z=215.5;z<=222.5;z+=.25){
  for(const x of [7.1,8.45,9.875,10.875,12.375])assert(open(s*x,z),'南门主道、两侧人行口必须保留 '+s*x+' '+z);
 }
 for(const x of [9.19,13.13,20.06,22.94])assert(!open(s*x,218),'门墙与实体立柱不能穿越 '+x);
 for(let z=221;z<228;z+=.4)assert(!open(s*41.1,z),'金属围栏与石翼缺口');
}
for(const [x,z,X,Z] of p.fenceRuns)if(Math.min(x,X)<-384)assert(Math.min(z,Z)>223,'围栏不可切开雁西园宿舍范围');
assert(!open(-150,432),'禁止进入湖面');
assert(!d.canFit(net,open,-150,432,0),'车辆不能入湖');
assert(!open(0,620),'地图外不可进入');
assert(!open(-474,229),'不能从墙端绕过进公园界');
assert.equal(sha.trees.filter(t=>t.birch).length>20,true,'白桦林应有足够的独立树干');
assert.equal(p.points.filter(s=>s.walkingOnly).length,1,'只有风铃坡需下车');
const ride=vm.runInContext('cycle',ctx),bikeOpen=vm.runInContext('bikeOpen',ctx),step=vm.runInContext('tryFootstep',ctx);
let samples=0,driveChecks=0;
for(const r of p.routes){
 vm.runInContext('mode="walk";pos=['+r.line[0].join(',')+']',ctx);
 for(let k=1;k<r.line.length;k++){
  const [x0,z0]=r.line[k-1],dx=r.line[k][0]-x0,dz=r.line[k][1]-z0;
  const yaw=Math.atan2(dx,-dz),count=Math.ceil(Math.hypot(dx,dz)/.25);
  for(let i=0;i<=count;i++){
   const x=x0+dx*i/count,z=z0+dz*i/count;
   assert(step(x,z)&&p.height(x,z)<14,'步道不可中断或穿水: '+x+','+z);samples++;
   if(!r.walkingOnly){
    assert.equal(ride.collision(net,bikeOpen,x,z,yaw),'','骑行被阻挡 '+x+','+z);
    assert(d.canFit(net,open,x,z,yaw),'车辆被阻挡 '+x+','+z);
    driveChecks++;
   }
  }
 }
}
assert(!open(-113.70,393.25)&&!open(-118.30,471.90),'木桥两端也不能穿过护栏');
assert(!open(102.95,510)&&!open(99.18,508.18),'亭内座位与木柱不能穿越');
assert(ride.collision(net,bikeOpen,-150,432,0),'单车不可入湖');
assert(ride.collision(net,bikeOpen,101,510,0)&&!d.canFit(net,open,101,510,0),'坡顶仅供步行');
assert(ride.board(net,bikeOpen,-116,440,0).ground>.02 && p.deckLift(-116,380)===0,'轮胎接触板面而非水面');
const [u,v]=p.trailhead;
for(const f of ['mountVehicle','mountBike']){
 assert(vm.runInContext(f+'(101,510,0)',ctx));
 assert(vm.runInContext('Math.hypot(pos[0]-'+u+',pos[1]-'+v+')',ctx)<1,'山顶呼叫车辆应返回近处登山口，不应飞回市政道路');
}
const mockLife={id:'shahe',ducks:[],patches:[],birds:[],water:(x,z)=>x===9};
p.decorateLife(mockLife);p.decorateLife(mockLife);
assert(mockLife.water(9,152)&&mockLife.water(-140,432)&&!mockLife.water(-116,432));
assert(mockLife.patches.length>100&&mockLife.ducks.length===6&&mockLife.birds.length===20);
assert(p.height(101,510)>12&&p.height(0,510)===0);
assert.equal(d.surface(net,-116,432),'walk');
assert.equal(d.surface(net,0,246),'road');assert.equal(d.surface(net,0,254),'walk');
for(const s of p.points)assert(open(s.x,s.z),'地标可达 '+s.name);
vm.runInContext("campusID='haidian';campus=cs[campusID];",ctx);
assert.equal(ctx.window.CAMPUSES.haidian.worldBounds,undefined);
assert(!open(0,610));
console.log('校界、南门双向连接、可驾车口、'+samples+'步道采样、'+driveChecks+'骑车与驾车净空、桥面、湖面碰撞、季节顶点、海淀隔离：通过',drawn);
