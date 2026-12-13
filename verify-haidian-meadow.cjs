'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const H=180,W=320;
let frame=null,draws=0,beds=0;
const document={
 createElement(kind){
  assert.equal(kind,'canvas');beds++;
  return {getContext(){return {
   createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},
   putImageData(map){frame={width:map.width,height:map.height,data:Buffer.from(map.data)}}
  }}};
 }
};
const g={drawImage(){draws++}};
const floor={x:210,z:-230,y:1.68,front:[0,0,-1],up:[0,1,0],side:[1,0,0],aspect:W/H,F:1.58};
const read=f=>fs.readFileSync('dist/'+f+'.js','utf8');
const source=read('haidian-precinct'),world={window:{},document};
function create(ctx){
 vm.runInNewContext(read('haidian'),ctx);
 vm.runInNewContext(source.replace('window.BuptHaidianPrecinct={','window.BuptHaidianPrecinct={meadowEdges,'),ctx);
 return ctx.window.BuptHaidianPrecinct;
}
const patch=create(world);
assert.match(patch.lawnGL,/shaheScene<\.5&&m>\.5&&m<1\.5&&vPoint\.y<0\./);
const render=(c=floor,dusk=false,moving=false,w=W,h=H)=>{
 assert.equal(patch.canvasMeadow(g,c,w,h,dusk,moving),true);
 return frame;
};
const day=render(),sunset=render(floor,true);
const idx=(i,j)=>(i+j*W)*4;
assert.equal(day.data[idx(128,30)+3],0);
assert.equal(day.data[idx(128,134)+3],255);
assert(day.data[idx(170,175)+1]>day.data[idx(170,175)],'warm green, not straw everywhere');
assert(!day.data.equals(sunset.data),'right colour is selected for dusk');
assert.equal(beds,1);
assert.deepEqual(render().data,day.data,'do not reseed the turf on a redraw');
const row=135,dist=(floor.y+.016)*H*floor.F/(2*row+1-H);
const dx=2*floor.aspect*dist/(W*floor.F),offset=11;
const shifted=render({...floor,x:floor.x+dx*offset});
let anchored=0;
for(let i=0;i<W-offset;i++){
 const k=idx(i,row),l=idx(i+offset,row);
 if(day.data.readUInt32LE(l)===shifted.data.readUInt32LE(k))anchored++;
}
assert(anchored>=(W-offset)*.98,'a translation must move existing grass, never attach grass to the camera');
const fast=render(floor,false,true,W*3,H*3);
assert.equal(fast.width,352);assert.equal(fast.height,198);
const upright=render({...floor,aspect:390/844},false,false,390,844);
assert.equal(upright.width,390);assert.equal(upright.height,844);
assert.equal(upright.data[(390*650+134)*4+3],255);
assert.equal(draws,6);assert.equal(beds,3);
for(const ctx of [{window:{}},{window:{},document:{createElement(){return {getContext(){return {}}}}}}]){
 const fallback=create(ctx);
 assert.equal(fallback.canvasMeadow(g,floor,W,H,false,false),false);
}
// Test the real plant coordinates rather than a copy of the exclusion rules.
const site=world.window.CAMPUSES.haidian;
const hard=site.paths.filter(s=>s.type!=='inlay'&&s.type!=='grass');
const noise=(x,z)=>{const n=Math.sin(x*17.19+z*72.31)*43683.631;return n-Math.floor(n)};
function checkMesh(cpu){
 let roots=0,blades=0,count=0;
 const low=[Infinity,Infinity],high=[-Infinity,-Infinity];
 const box=(x,z,r)=>Math.abs(r.x-x)<r.w/2&&Math.abs(r.z-z)<r.d/2;
 const point=p=>{
  assert(p.every(Number.isFinite));assert(p[1]>=-.019&&p[1]<.28);
  if(p[1]>.06)blades++;
  if(p[1]>=0)return;
  assert(!hard.some(tile=>box(p[0],p[2],tile)),'no grass roots on paving or courts');
  assert(!site.buildings.some(b=>box(p[0],p[2],b)),'no grass inside buildings');
  for(let i=0;i<2;i++){low[i]=Math.min(low[i],p[2*i]);high[i]=Math.max(high[i],p[2*i])}
  roots++;
 };
 patch.meadowEdges({
  distanceBand:cpu?((d,f)=>{assert.equal(d.max,14);f()}):null,
  T(a,b,c){count++;point(a);point(b);point(c)},
  Q(a,b,c,d){assert(!cpu);count+=2;point(a);point(b);point(c);point(d)},
  M(id,f){assert.equal(id,12);f()},N:noise
 });
 assert(roots>1000&&blades>500&&low[0]<0&&low[1]<-300&&high[0]>260&&high[1]>125);
 assert(count<(cpu?3800:35000),'a patch should not swell the scene budget');
 return count;
}
const glCount=checkMesh(false),cpuCount=checkMesh(true);
// Contact remains at the trunk while the crown-cast shadow lengthens.
// The real avenue gets broken patches instead of one synthetic diamond.
function cast(tree,index,dusk){
 const stamps=[];
 assert(patch.canvasTreeShade(tree,index,dusk,(points,alpha)=>{
  assert(alpha>0&&alpha<.24);
  assert(points.length>=3&&points.every(a=>a.every(Number.isFinite)));
  stamps.push(points);
 },noise));
 return stamps;
}
const trunk=site.streetTrees[5],idxTree=site.trees.indexOf(trunk);
const clear=cast(trunk,idxTree,false),evening=cast(trunk,idxTree,true);
assert(clear.length>20&&clear.length<65&&clear[2].length>16);
assert.deepEqual(clear[0],evening[0]);
assert.deepEqual(cast(trunk,idxTree,false),clear,'the canopy remains fixed when looking away');
const mid=(P,j)=>P.reduce((a,v)=>a+v[j],0)/P.length;
assert(mid(evening[2],0)>mid(clear[2],0)+trunk.s);
// The depth pass in beforeView uses a westward sun and negative-Z cast
// in both exposures. Check the exact tapered stem endpoints as well as
// the irregular crown centre; a sign error in either must be visible.
const lightSlopes=[[.66,-.55],[1.22,-.69]];
const crownHeight=(4.04+.52*noise(idxTree,67))*trunk.s;
for(const axis of [0,1]){
 const root=axis===0?trunk.x:trunk.z;
 [clear,evening].forEach((stamps,phase)=>{
  const tip=mid(stamps[1].slice(2),axis);
  assert(Math.abs(tip-root-3.13*trunk.s*lightSlopes[phase][axis])<1e-9,'stem must follow hdSlope');
 });
 const moved=mid(evening[2],axis)-mid(clear[2],axis);
 const expected=(lightSlopes[1][axis]-lightSlopes[0][axis])*crownHeight;
 assert(Math.abs(moved-expected)<.12*trunk.s,'the crown follows the same sun in both axes');
}
assert(cast(site.trees[0],0,false).length<=5);
assert(read('atlas').includes("software&&campusID==='haidian'&&window.BuptHaidianPrecinct?.canvasTreeShade"));
console.log('Haidian fallback: shaded trunks, canopy alignment, avenue paving, day and dusk verified.');
console.log('Haidian turf: '+anchored+'/'+(W-offset)+' samples world-anchored; day/dusk, mobile, low-memory fallback; '+glCount+' GPU triangles, '+cpuCount+' Canvas triangles with 14 m cutoff.');
