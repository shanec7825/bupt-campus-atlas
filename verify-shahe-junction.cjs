/* BUPT Shahe Hongyan Road. Check access and independent model details. */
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
for(let q=-30;q<=30;q+=.5){
 for(const [x,z,ang] of [[q,0,Math.PI/2],[0,q,0]]){
  assert(open(x,z),'walk blocked: '+[x,z]);
  assert(D.canFit(net,open,x,z,ang),'car blocked: '+[x,z]);
 }
}
const hall=run('campus.buildings.find(q=>q.name==="学生活动中心")');
assert(hall);
for(const u of [-2.94,.78]){
 for(let v=25;v>15.5;v-=.12)assert(open(hall.x+u,hall.z+v),'foyer blocked');
 assert(!open(hall.x+u,hall.z+15),'glass doors');
}
assert(!open(hall.x-1.55,hall.z+17),'central support');
const corner=run('campus.spots.find(q=>q.name==="鸿雁路 · 十字路口")');
assert(corner&&open(corner.x,corner.z));
run('software={};faceDefs=[];window.BuptShaheCivicDetail.grounds(campus,detailAPI);window.BuptShaheCivicDetail(campus.buildings.find(q=>q.name==="学生活动中心"),detailAPI);');
const F=run('faceDefs');
for (const q of F)for (const p of q.p)assert(p.every(Number.isFinite));
const min=(q,i)=>Math.min(...q.p.map(p=>p[i])),max=(q,i)=>Math.max(...q.p.map(p=>p[i]));
const zebra=F.filter(q=>q.p.length===4&&q.p.every(v=>v[1]===.039)&&[0,2].some(k=>Math.abs(max(q,k)-min(q,k)-2.92)<.001));
assert.equal(zebra.length,52);
const slots=F.filter(q=>q.material===23&&q.p.every(v=>Math.abs(v[2]-hall.z-22.498)<.001)&&Math.abs(max(q,1)-16.6)<.001).sort((a,b)=>min(a,0)-min(b,0));
assert.equal(slots.length,9);
for(let i=0;i<slots.length;i++){
 assert(Math.abs(min(slots[i],1)-(13.45-.957*Math.min(i,4)))<.0001);
}
console.log('Hongyan Rd: 242 walk & vehicle positions, recessed entrance, four crossings, nine staggered light slots OK');
// Four-way motion near the clock, not just a low-level road graph.
for(let q=-19;q<=19;q+=.5){
 for(const [x,z,ang] of [[q-250,0,Math.PI/2],[-250,q,0]]){
  assert(open(x,z)&&D.canFit(net,open,x,z,ang),'Guomai Road blocked: '+[x,z]);
 }
}
const campus=run('campus');
for (const name of ['甲子钟','北邮星塔']){
 const {x,z,yaw,pitch,lens}=campus.spots.find(s=>s.name===name);
 const b=campus.buildings.find(q=>q.name===name);
 assert(open(x,z)&&!open(b.x,b.z));
 // Project the base and the very top using the actual recorded street
 // lens and framing. Guard against the former clipped-off upper storey.
 const a=yaw*Math.PI/180,f=(b.x-x)*Math.sin(a)-(b.z-z)*Math.cos(a);
 for (let y of [.05,b.h]){
  const dy=y-1.68,v=(dy*Math.cos(pitch)-f*Math.sin(pitch))/(dy*Math.sin(pitch)+f*Math.cos(pitch));
  assert(Math.abs(lens*v)<.956,name+' framing: '+(lens*v));
 }
}
const mast=campus.buildings.find(q=>q.name==='北邮星塔');
for(let i=0;i<3;i++){
 const a=(i/3+1/12)*Math.PI*2;
 const dx=.539*Math.cos(a)+.8423*Math.sin(a),dz=.539*Math.sin(a)-.8423*Math.cos(a);
 assert(open(mast.x+dx*6,mast.z+dz*6));
 assert(!open(mast.x+dx*12.29,mast.z+dz*12.29));
}
console.log('Guomai: 154 motion positions, two complete silhouettes, three tower feet and mid-rib passages OK');
// A walk-to-door check follows the path and its detour, then the forecourt.
const clinic=campus.buildings.find(b=>b.name==='医务室');
const clinicView=campus.spots.find(s=>s.name==='医务室');
assert(clinic&&clinicView&&open(clinicView.x,clinicView.z));
for(let z=-155;z<-127.9;z+=.125)assert(open(-63,z),'clinic west path: '+z);
for(let x=-63;x<=-19;x+=.125)assert(open(x,-128),'clinic south path: '+x);
for(let z=-125;z>=-133;z-=.125)assert(open(-41,z),'clinic apron: '+z);
assert(!open(-41,-134));
run('faceDefs=[];window.BuptShaheCivicDetail(campus.buildings.find(b=>b.name==="医务室"),detailAPI)');
const clinicFace=run('faceDefs');
assert(clinicFace.every(q=>q.p.every(v=>v.every(Number.isFinite))));
assert.equal(clinicFace.filter(q=>q.material===23&&min(q,1)>5).length,10,'five paired upper lights');
assert(clinicFace.some(q=>q.material===22&&min(q,0)>clinic.x+2&&max(q,0)>clinic.x+9.5&&max(q,1)<.5),'entrance ramp');
console.log('Clinic: five upstairs window groups, entrance slope and clear western and southern approaches');

// Check the two entrances against walking on the actual camera surface.
// Slow stroll and a full 95 ms sprint frame: no seam, no jump on returns.
const height=run('walkSurface'),step=run('tryFootstep');
const enter=(x,z,mode='walk')=>run(`mode="${mode}";pos=[${x},${z}]`);
let positions=0,largest=0;
for(const [x,top,Y] of [[-62.2,83.27,4.356],[-71.52,79.27,4.575]]){
 for(const ds of [.041,.095*5.2]){
  enter(x,101.1);
  let z=101.1;
  for(const end of [top,101.1])while(Math.abs(z-end)>.00000001){
   const nz=z+Math.sign(end-z)*Math.min(Math.abs(end-z),ds);
   assert(step(x,nz),'approach gap at '+[x,nz]);
   const delta=Math.abs(height(x,nz)-height(x,z));
   largest=Math.max(largest,delta);
   assert(delta<.223,'sudden height change '+delta);
   z=nz;positions++;
  }
  assert.equal(height(x,z),0);
  assert(Math.abs(height(x,top)-Y)<.000001);
 }
 for(let k=0;k<3;k++)for(let i=0;i<9;i++)for(const side of [.012,.988]){
  const z=98.47-k*4.139-(i+side)*3.44/9;
  const extra=x<-68&&k>0?.1095:0;
  const tread=.081+1.425*k+(k===2?extra:0)+(1.425+extra)*(i+1)/9;
  const clearance=1.68+height(x,z)-tread;
  assert(clearance>1.499&&clearance<1.71,'tread intrusion '+[x,z,clearance]);
 }
}
enter(-66.33,89.5);
assert(!step(-66.68,89.5),'brick fin');
enter(-62.2,99.39,'ride');
assert(!step(-62.2,98.88),'bike must stay below the stair');
enter(-62.2,84.64,'ride');
for(let z=84.69;z<101;z+=.05)assert(step(-62.2,z),'can leave the landing on changing modes');
enter(-30,-133.01);
for(let x=-30;x>=-41;x-=.054)assert(step(x,-133.01),'clinic ramp: '+x);
assert(Math.abs(height(-41,-133.01)-.467)<1e-6);
for(let z=-133.01;z< -130;z+=.04)assert(step(-41,z),'clinic front steps: '+z);
for(let x=-79.8;x<=-24;x+=.11) {
 assert(open(x,100.1),'level approach: '+x);
 assert(open(x,110.24)&&D.canFit(net,open,x,110.24,Math.PI/2),'teaching through road: '+x);
}
assert(campus.spots.some(q=>q.name==='公教楼 · 入口台阶'&&open(q.x,q.z)));
console.log('Teaching entrances: '+positions+' gait positions; peak 95ms sprint-frame rise '+largest.toFixed(3)+'m; 54 tread clearances; clinic ramp, kerb route and lanes clear');
