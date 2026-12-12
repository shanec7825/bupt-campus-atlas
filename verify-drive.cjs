const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),Drive=require('./dist/drive-model.js');
const c={window:{},document:{getElementById:()=>({getContext:()=>({})})}};vm.createContext(c);
for(const f of ['shahe','haidian','shahe-detail','haidian-detail','architecture','landscape-structure','library-structure','gate-structure','shahe-teaching-detail','shahe-civic-detail','shahe-field-detail','shahe-photo-material','haidian-precinct'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),c);
const lib=fs.readFileSync('dist/atlas.js','utf8').split('world.onpointerdown=')[0];vm.runInContext(lib,c);
for(const id of ['shahe','haidian']){
 vm.runInContext(`campusID='${id}';campus=cs[campusID]`,c);
 const open=vm.runInContext('allowed',c);
 const campus=c.window.CAMPUSES[id],net=Drive.roads(campus),[x,z,a]=campus.spawn;
 const spot=Drive.park(net,open,x,z,a*Math.PI/180);
 assert(spot&&Drive.canFit(net,open,spot.x,spot.z,spot.yaw),id+' no spawn');
 let moving={...spot,speed:0,turn:0},samples=0;
 for(let j=0;j<70;j++) {
  moving=Drive.step(moving,net,open,{forward:true},.035);samples++;
  assert(Drive.canFit(net,open,moving.x,moving.z,moving.yaw),id+' exited road');
 }
 assert(Math.hypot(moving.x-spot.x,moving.z-spot.z)>2,id+' no movement');
 for(let j=0;j<44;j++)moving=Drive.step(moving,net,open,{brake:true},.035);
 assert.equal(moving.speed,0);
 for(let j=0;j<210;j++){moving=Drive.step(moving,net,open,{forward:true,left:j%35<18},.085);samples++;assert(Drive.canFit(net,open,moving.x,moving.z,moving.yaw));}
 for(const d of campus.spots){let s=Drive.park(net,open,d.x,d.z,d.yaw*Math.PI/180);if(s)assert(Drive.canFit(net,open,s.x,s.z,s.yaw));}
 console.log(id+': road starts, '+samples+' safe samples and hard brake');
}
const net=[{x:0,z:0,w:9,d:70},{x:15,z:2,w:35,d:9}];
let car={x:0,z:24,yaw:0,speed:0},crossed=false,cameBack=false;
const open=(x,z)=>!(z<12&&z>9&&Math.abs(x)<3);
for(let i=0;i<300;i++){car=Drive.step(car,net,open,{forward:true},.09);crossed||=car.z<12;}
assert(!crossed&&car.blocked,'cannot cross a wall with stepped physics');
for(let i=0;i<60;i++){car=Drive.step(car,net,open,{reverse:true},.09);cameBack||=car.speed<0;}
assert(cameBack,'can reverse after impact');
