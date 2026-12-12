/* Ground-cover regression for the single-texture WebGL path.
 * Shadows must not paint grass triangles over roads, even at intersections. */
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const c={window:{},document:{getElementById:()=>({getContext:()=>({})})}};
vm.createContext(c);
vm.runInContext(fs.readFileSync('dist/atlas.js','utf8').split('function sunShadows(')[0],c);
const run=vm.runInContext(`(paths,footprint)=>{
 gl={};campusID='shahe';campus={paths};material=9;geom=[];
 localShade(footprint,.13);
 return {stream:geom,state:material};
}`,c);
const paths=[
 {type:'road',x:1,z:1,w:2,d:20}, // x 0..2
 {type:'walk',x:1,z:1,w:20,d:1}, // z .5..1.5, drawn over road
 {type:'court',x:1,z:1,w:1,d:.5}, // center half m², no grass shader
 {type:'inlay',x:1,z:1,w:20,d:20},
 {type:'water',x:1,z:1,w:20,d:20,lakeMapOnly:true}
];
const area=(p,q,r)=>Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))*.5;
const expected=(x,z)=>Math.abs(z-1)<.5
 ?(Math.abs(x-1)<.5&&Math.abs(z-1)<.25?0:4):Math.abs(x-1)<1?2:1;
let geometries=0;
function verify(polygon){
 const {stream,state}=run(paths,polygon),sizes=[0,0,0,0,0];
 assert.equal(state,9,'restore active material');
 assert(stream.every(Number.isFinite));
 assert.equal(stream.length%21,0);
 for(let i=0;i<stream.length;i+=21){
  const [a,b,d]=[0,7,14].map(j=>[stream[i+j],stream[i+j+2]]);
  const m=stream[i+6],size=area(a,b,d);
  if(size<1e-10)continue;
  sizes[m]+=size;
  for(const [u,v] of [[.31,.29],[.01,.01],[.98,.01],[.01,.98]]){
   const sample=j=>u*a[j]+v*b[j]+(1-u-v)*d[j];
   assert.equal(m,expected(sample(0),sample(1)),'material changes within a triangle');
  }
 }
 let total=0;
 for(let i=1;i<polygon.length-1;i++)total+=area(polygon[0],polygon[i],polygon[i+1]);
 assert(Math.abs(sizes.reduce((a,b)=>a+b,0)-total)<1e-8,'conserve covered area');
 geometries++;
 return sizes;
}
assert.deepEqual(verify([[-1,-1],[3,-1],[3,3],[-1,3]]),[.5,6,6,0,3.5]);
for(let i=0;i<240;i++){
 const x=Math.sin(i*.735)*2.7+1,z=Math.cos(i*.951)*2.7+1;
 verify(Array.from({length:7},(_,j)=>{
  const a=j*Math.PI*2/7+i;
  return [x+Math.cos(a)*1.67,z+Math.sin(a)*.82];
 }));
}
console.log(geometries+' convex shadow footprints: area, surface order and material restoration OK');
const trim=vm.runInContext('paveToCurb',c),join=[
 {type:'road',x:0,z:0,w:8,d:120},
 {type:'road',x:8,z:-20,w:70,d:6},
 {type:'walk',x:10,z:12,w:20,d:4},
 {type:'walk',x:0,z:10,w:50,d:8},
 {type:'walk',x:24,z:0,w:4,d:75}
];
const trimmed=trim(join),walk=trimmed.filter(p=>p.type==='walk');
assert.equal(walk.length,5);
assert.equal(walk.reduce((s,p)=>s+p.w*p.d,0),16*4+42*8+4*69);
assert.equal(join[2].x,10);
for(const p of walk)for(const r of join.slice(0,2))assert(
 Math.abs(p.x-r.x)>=(p.w+r.w)*.5||Math.abs(p.z-r.z)>=(p.d+r.d)*.5);
console.log('Paving terminates at both curbs, remains continuous outside lanes and preserves the route data');
