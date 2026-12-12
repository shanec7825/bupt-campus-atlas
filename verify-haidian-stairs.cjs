// Keep Xitucheng's walkable floors anchored to generated geometry.
'use strict';
const fs = require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const context=vm.createContext({window:{CAMPUSES:{}},console});
for(const name of ['haidian','haidian-precinct','library-structure'])
 vm.runInContext(fs.readFileSync('dist/'+name+'.js','utf8'),context);
const campus=context.window.CAMPUSES.haidian,hd=context.window.BuptHaidianPrecinct;
const boxes=[], ramps=[], ignore=()=>{};
const api={
 noise:()=>.37,shade:c=>c,flat:ignore,tri:ignore,crown:ignore,drum:ignore,
 mat:(_,cb)=>cb(),
 box:(x,y,z,w,h,d,c)=>{if(h+y<1.05)boxes.push({x,z,w,d,y:y+h,c})},
 quad:(a,b,c,d,k,l,n)=>{if(n?.[1]===1 && a[1]!==c[1] && a[1]===b[1] && c[1]===d[1] && a[0]===d[0] && b[0]===c[0] && Math.abs(a[2]-d[2])>.6 && Math.max(a[1],c[1])<1)
  ramps.push({x:(a[0]+b[0])*.5,z:a[2],z2:d[2],y:a[1],y2:d[1],w:Math.abs(a[0]-b[0])})}
};
function build(){
 boxes.length=ramps.length=0;
 hd.grounds(api);
 for(const b of campus.buildings)if(!hd.model(b,api))context.window.BuptLibraryStructure('haidian',b,api);
}
build();
const {floorHeight:floor}=hd,near=(x,z,b)=>Math.abs(x-b.x)<=b.w/2&&Math.abs(z-b.z)<=b.d/2;
const portals=[
 ['学三公寓',-122,-227,0,-1,3.53,.72,.438,3],
 ['学四公寓',-43,-227,0,-1,3.53,.72,.438,3],
 ['学五公寓',-122,-276,0,1,3.53,.72,.438,3],
 ['学八公寓',-43,-276,0,1,3.53,.72,.438,3],
 ['科学会堂北门',201,-28,0,-1,5,.73,.743,5],
 ['科学会堂南门',182.827,18,0,1,2.3,.71,.218,2],
 ['学生活动中心',24.5,-325,-1,0,4.56,.76,.463,3],
 ['教一',83,-63.5,0,1,4,.56,.461,3],
 ['教二',83,76.5,0,-1,5.5,2.3,.797,5],
 ['教三',-85.52,69.5,0,-1,3.24,.66,.453,3],
 ['教四',-83,-83.5,0,1,3.2,.55,.613,5],
 ['学生食堂',207.4,-253,0,1,2.9,.64,.310,3],
 ['图书馆',87.5,-190,-1,0,6.22,.6,.42,3]
];
let rises=0,steps=0,checks=0;
for(const [name,x,z,a,b,d,v,h,count] of portals){
 let prev=0,seen=0;
 for(let i=0;i<=230;i++){
  const k=d-(d-v)*(i/230),u=x+a*k,r=z+b*k,f=floor(u,r);
  assert(!hd.blocked(u,r),name+' blocked at '+k);
  if(i===0)assert.equal(f,0);
  else if(f-prev>.06)seen++;
  if(f>.0331){
   const mesh=Math.max(0,...boxes.filter(q=>near(u,r,q)).map(q=>q.y));
   assert(Math.abs(mesh-f)<.00005,name+' tread at '+k+'m measured '+mesh+' expected '+f);
  }
  assert(Math.abs(prev-f)<.27,name+' unreachable at '+k);steps++;prev=f;
 }
 assert.equal(seen,count,name);
 assert(Math.abs(prev-h)<.00001,name+' landing');
 rises+=count;
}
assert(ramps.length>=2);
for(const q of ramps){
 for(let i=1;i<99;i++){
  const x=q.x,z=q.z+(q.z2-q.z)*i/100;
  const h=q.y+(q.y2-q.y)*i/100;
  assert(!hd.blocked(x,z),'blocked ramp '+q.x);
  assert(Math.abs(h-floor(x,z))<.00001,'ramp out of register at '+z);
  checks++;
 }
}
let cleared=0;
for(const {x,z,w,d,type} of campus.paths)if(type==='road')
 for(let t=-Math.max(w,d)*.5+.5;t<Math.max(w,d)*.5;t+=.16){
  const u=x+(w>d?t:0),v=z+(w>d?0:t);
  assert.equal(floor(u,v),0,'unexpected kerb in carriageway '+u+','+v);cleared++;
 }
assert(cleared>500);
assert.equal(floor(Infinity,0),0);
assert.equal(floor(87,NaN),0);
const first=portals.map(([,x,z,a,b,d,v])=>floor(x+a*v,z+b*v));
build();
assert.deepEqual(portals.map(([,x,z,a,b,d,v])=>floor(x+a*v,z+b*v)),first);
console.log('Haidian elevation meshes: '+portals.length+' portals, '+rises+' risers, '+steps+' tread and '+checks+' ramp samples; '+cleared+' level lane points.');
