// Node (no native graphics): check the Canvas lake's independently rippled
// coordinates, moving canopy subset, one clip and readback failure fallback.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const capture={};
function fakeCanvas(){
 const tex={width:0,height:0};
 const ink={
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  putImageData(frame,x,y,u,v,w,h){
   capture.frame={w,h,start:v,data:frame.data.slice(4*v*w,4*(v+h)*w)};
  },
  getImageData(x,y,w,h){
   if(capture.deny)throw Error('disabled by host');
   const p=ink.createImageData(w,h);
   for(let j=0;j<p.data.length;j+=4)p.data.set([126,161,190,255],j);
   return p;
  },
  drawImage(){capture.leaves++},
  fillRect(){},createLinearGradient:()=>({addColorStop(){}}),
 };
 tex.getContext=()=>ink;
 return tex;
}
const ctx=vm.createContext({window:{},document:{createElement:fakeCanvas}});
vm.runInContext(fs.readFileSync('dist/shahe-surface.js','utf8'),ctx);
const lamp={save(){capture.saves++},restore(){capture.saves--},beginPath(){},
 moveTo(){},lineTo(){},closePath(){},clip(){capture.clipped=true},
 fillRect(){},drawImage(){assert.ok(capture.clipped);capture.blits++}};
const c={x:18,y:1.68,z:156,F:1.1,front:[0,0,-1],side:[1,0,0],up:[0,1,0]};
const tree={leaf:true,d:39,raw:{material:17,x:18,z:117,y:2,extent:2,tall:3,index:4}};
function test(w=600,h=324,moving=false,deny=false,cam=c){
 Object.assign(capture,{saves:0,leaves:0,frame:null,clipped:false,blits:0,deny});
 const a=h*.52,b=h*.952;
 ctx.window.BuptShaheSurface.canvasLake(lamp,cam,[tree],[{raw:{material:7},
  screen:[[0,a],[w,a],[w,b],[0,b]]}],w,h,false,moving,()=>({}));
 assert.equal(capture.saves,0);
 assert.equal(capture.blits,1);
 assert.equal(capture.leaves,1,'moving camera should not omit all far willows');
 if(deny){assert.equal(capture.frame,null);return}
 const frame=capture.frame;
 assert.ok(frame.w<=(moving?268:870));
 let varied=0;
 for(let j=8;j<frame.h;j++){
  const offset=4*j*frame.w;
  let hi=0,lo=255;
  for(let i=0;i<frame.w;i++){
   const q=offset+i*4;
   assert.equal(frame.data[q+3],255);
   const blue=frame.data[q+2];hi=Math.max(hi,blue);lo=Math.min(lo,blue);
  }
  if(hi-lo>3)varied++;
 }
 assert.ok(varied>.75*(frame.h-8),'a perfect horizontal stripe is not a wave');
 return frame;
}
const first=test();
assert.deepEqual(test(),first);
assert.notDeepEqual(test(600,324,false,false,{...c,x:18.56}).data,first.data);
test(600,324,true);test(375,680);test(880,472,true);test(360,642,false,true);
console.log('Shahe lake: static, motion, portrait, reflection proxies, readback denied and clip restoration passed.');

// Survey-free stationing must still give a single line of grounded
// high/low timbers, including around a tight turn in the west basin.
vm.runInContext(fs.readFileSync('dist/landscape-structure.js','utf8'),ctx);
const walls=[];
let material;
const noop=()=>{};
ctx.window.BuptLakeStructure('shahe',{
 mat:(m,fn)=>{const saved=material;material=m;try{return fn()}finally{material=saved}},
 box:noop,tri:noop,crown:noop,softwareLeaves:()=>true,
 noise:(x,z)=>{const n=Math.sin(x*17.19+z*72.31)*43683.631;return n-Math.floor(n)},
 shade:c=>c,quad:(a,b,c,d)=>{
  if(material!==37)return;
  assert.ok([...a,...b,...c,...d].every(Number.isFinite));
  if(a[1]<.036){
   assert.ok(b[1]<.036&&c[1]>.07&&d[1]>.07,'floating retaining post');
   walls.push(d);
  }
 }
});
assert.ok(walls.length>8*141&&walls.length<8*250);
assert.equal(walls.length%8,0);
let prev,swaps=0;
for(let j=0;j<walls.length;j+=8){
 const centre=[0,1,2].map(i=>walls.slice(j,j+8).reduce((s,p)=>s+p[i]/8,0));
 const [x,y,z]=centre;
 if(prev){
  if(Math.sign(prev[0])!==Math.sign(x))swaps++;
  else{
   const step=Math.hypot(x-prev[0],z-prev[2]);
   assert.ok(step>.231&&step<.303,'post overlap or gap: '+step);
   assert.ok(Math.abs(y-prev[1])>.055,'expected alternating cuts');
  }
 }
 prev=centre;
}
assert.equal(swaps,1);
console.log('Shahe shore: '+walls.length/8+' retaining posts in two continuous alternating runs.');

// Rail shade must appear on opposite edges when the light changes.
// Drawing it onto the grass, lake or cached actor layer is not acceptable.
let painted=0;
const scene={drawImage(){painted++}};
const drawDeck=ctx.window.BuptShaheSurface.canvasTimber;
function shadows(x,z,azimuth,dusk=false,moving=false){
 const n=painted,b=-.53,t=azimuth*Math.PI/180;
 const cam={x,z,y:1.68,F:1.43,
  front:[Math.sin(t)*Math.cos(b),Math.sin(b),-Math.cos(t)*Math.cos(b)],
  up:[-Math.sin(t)*Math.sin(b),Math.cos(b),Math.cos(t)*Math.sin(b)],
  side:[Math.cos(t),0,Math.sin(t)]};
 drawDeck(scene,cam,670,382,dusk,moving);
 if(n===painted)return 0;
 let hit=0;
 const {w,data}=capture.frame;
 if(moving)assert.ok(w<=352);
 for(let j=3;j<data.length;j+=4){
  assert.ok(data[j]<=178);
  if(data[j]>91)hit++;
 }
 return hit;
}
const east=shadows(4.83,146,90),west=shadows(-4.83,146,-90,true);
assert.ok(east>400&&west>east,'east in morning; longer shadows in west at dusk');
assert.ok(shadows(4.83,146,90,true)<east*.15&&shadows(-4.83,146,-90)<west*.15);
assert.ok(shadows(-61,114,172)>600,'the north board also receives projected bars');
assert.ok(shadows(4.83,146,90,false,true)>64);
assert.equal(shadows(44,4,90),0,'must not render away from the lake');
assert.equal(shadows(4.83,146,90),east,'no stale pixels after a pose change');
console.log('Shahe shadows: east / west / north decks, dusk, motion and off-site suppression passed.');
