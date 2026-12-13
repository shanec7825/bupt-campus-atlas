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
// Six folded footprints from the western parcel, including its diagonal
// building. Test the open notch as well as the solid half of each edge.
const campus=run('campus'), wings=campus.buildings.filter(b=>b.yanxi);
assert.equal(wings.length,6);
assert.equal(new Set(wings.map(b=>b.yanxi.side)).size,6);
assert.equal(wings.filter(b=>b.name).length,1);
let corners=0, diagonal=0, probes=0, glazing=0;
for(const b of wings){
 assert(b.x+b.w/2<=-260.49&&b.z>150&&b.h===35.25);
 const r=b.yanxi.ring;
 assert.equal(r.length,6);
 for(let i=0;i<6;i++){
  const [x,z]=r[i],[X,Z]=r[(i+1)%6],[u,v]=r[(i+2)%6];
  const L=Math.hypot(X-x,Z-z), dx=(Z-z)/L, dz=(x-X)/L;
  if(dx&&dz)diagonal++;
  if((X-x)*(v-Z)-(Z-z)*(u-X)<0)corners++;
  for(const k of [.25,.5,.75]){
    const m=x+(X-x)*k,n=z+(Z-z)*k;
    assert(!open(m-dx*.264,n-dz*.264),'walk entered wing '+b.yanxi.side);
    assert(!open(m+dx*.428,n+dz*.428),'walk entered sash '+b.yanxi.side);
    assert(open(m+dx*.646,n+dz*.646),'walk stopped outside '+b.yanxi.side);
    probes+=3;
  }
 }
 const side=JSON.stringify(b.yanxi.side);
 const faces=run('software=true;faceDefs=[];window.BuptShahePhoto.dormModel(campus.buildings.find(b=>b.yanxi?.side==='+side+'),detailAPI);faceDefs');
 assert(faces.length>990);
 assert(faces.every(f=>f.p.every(p=>p.every(Number.isFinite))));
 const glass=faces.filter(f=>f.material===21);
 assert(glass.length>120);
 glazing+=glass.length;
}
assert.equal(corners,6);
assert.equal(diagonal,3);
for(const spot of campus.spots.filter(s=>s.name.startsWith('雁西园'))){
 assert(open(spot.x,spot.z),spot.name+' not reachable');
}
const {x:wx,z:wz}=campus.westPlan;
for(let x=-473.33;x< -371;x+=.1){
 for(const z of [162,183.22,196.92,223.01]){
  if((z===183.22&&x> -434)||(z===196.92&&x< -440))continue;
  assert(open(wx(x),wz(z)),'interrupted west path '+x+','+z);probes++;
 }
}
for(const x of [-437.12,-406.81,-379.47]){
 for(let z=162.23;z<223;z+=.08){
  assert(open(wx(x),wz(z)),'interrupted south path '+x+','+z);probes++;
 }
}
for(let z=.01;z<223.99;z+=.25){
 assert(D.canFit(net,open,-250,z,0),'driving blocked at '+z);
 probes++;
}
// Allow both foot openings and both vehicle tracks. Piers and the wall
// behind the planted apron must remain solid, including their end faces.
for(let x=-450;x<=-417;x+=.13){
 for(const z of [-13.75,-6.65,-4.5,4.5,6.65]){
  assert(open(x,z),'west gate walk blocked at '+[x,z]);
  if(Math.abs(z)<5)assert(D.canFit(net,open,x,z,Math.PI*.5),'west gate car blocked at '+[x,z]);
  probes++;
 }
}
for(let z=202;z<236;z+=.13){
 for(const x of [-11.1,0,11.1]){
  assert(open(x,z),'south gate walk blocked at '+[x,z]);
  if(!x)assert(D.canFit(net,open,x,z,0),'south road blocked at '+z);
  probes++;
 }
}
// The white side frames run parallel to the axis. Enter each lateral
// aperture from the inner strip and turn into the garden after it.
for(let z=6.65;z<13.75;z+=.07){
 for(const x of [-433.53,-432,-430.47])for(const sign of [-1,1]){
  assert(open(x,sign*z),'false solid in side opening: '+[x,sign*z]); probes++;
 }
}
for(let x=-432;x< -423;x+=.08)assert(open(x,13.75),'west gate inner walk '+x);
for(let z=13.75;z<29.49;z+=.09)assert(open(-427.37,z),'west gate inner spur');
for(let x=-434;x< -427.37;x+=.09)assert(open(x,29.49),'west garden turn');
for(let z=29.49;z<162;z+=.09)assert(open(-434,z),'west garden walk');
for(const [x,z] of [[-432,0],[-436.47,9.25],[-436.47,-9.25],[-427.53,-9.25],[-427.53,9.25],[-439.905,8.28],[-439.905,19.3],[-441.52,13.87]])assert(!open(x,z),'solid became permeable: '+[x,z]);
for(let x=-454;x< -378;x+=.125)assert(open(x,-16),'west maintenance frontage');
assert(!open(-432.55,-28.77));
for(const name of ['西门 · 校名墙','西门 · 出校侧','基建修缮部']){
 const camera=campus.spots.find(o=>o.name===name);
 assert(camera&&open(camera.x,camera.z),'gate arrival blocked: '+name);
}
console.log('Yanxi and west / south gates · 6 folded footprints, '+glazing+' glass panes and roof bands, '+probes+' collision / route samples OK');
