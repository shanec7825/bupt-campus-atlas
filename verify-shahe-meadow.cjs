/* Shahe meadow: deterministic, mip-filtered blades on both backends.
   Run in Node without a GPU; the framebuffer tests live in verify-shahe-shore. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let captured,draws=0;
const software={
 createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(4*w*h)}),
 putImageData(frame){captured={...frame,data:frame.data.slice()}},
 drawImage(){draws++},
};
const ctx=vm.createContext({window:{},document:{createElement:()=>({getContext:()=>software})}});
for(const name of ['shahe','landscape-structure','shahe-civic-detail','shahe-photo-material','shahe-surface']){
 vm.runInContext(fs.readFileSync('dist/'+name+'.js','utf8'),ctx);
}
const R=ctx.window.BuptShaheSurface;
const eye={x:11.5,y:1.68,z:157.8,front:[0,0,-1],up:[0,1,0],side:[1,0,0],F:1.12};
assert.equal(R.canvasMeadow({},eye,800,440,false,false),false,'mock Canvas should not suppress plane');
function frame(dusk=false,motion=false,w=600,h=346,p=eye){
 assert.equal(R.canvasMeadow(software,p,w,h,dusk,motion),true);
 let ground=0,sky=0,lo=255,hi=0;
 const {data,width,height}=captured;
 for(let i=0;i<data.length;i+=4){
  const r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
  if(a){
   assert.equal(a,255);ground++;
   // In particular, a bad stride on a coarse MIP causes black horizontal rows.
   lo=Math.min(g,lo);hi=Math.max(g,hi);
   assert.ok(r+g+b>90,'invalid texture sample');
  }else sky++;
 }
 assert.ok(ground>.44*width*height&&sky>=ground,'the horizon is not a green rectangle');
 assert.ok(hi-lo>35&&lo>15,'mottling should not become black bars');
 return captured;
}
const first=frame();
assert.deepEqual(frame().data,first.data,'blades must not jump while the viewer stands still');
assert.notDeepEqual(frame(true).data,first.data);
assert.notDeepEqual(frame(false,false,600,346,{...eye,x:11.8}).data,first.data);
assert.ok(frame(false,true).width<=336,'motion must cap sampling work');
assert.ok(frame(true,false,375,680).height===680);
assert.ok(draws===6);
let upload=0,deleted=0,unit=0,bound=0,mips=0;
const sent={},gl={
 TEXTURE0:0,TEXTURE1:1,TEXTURE2:2,createTexture:()=>91,deleteTexture:()=>deleted++,
 activeTexture(i){unit=i},
 bindTexture(_,t){assert.equal(unit,2);bound=t},
 texParameteri:()=>{},texImage2D(...args){
  assert.equal(bound,91);assert.equal(args[3],512);assert.equal(args[4],512);
  assert.equal(args[8].length,512*512*4);upload++;
 },
 generateMipmap(){mips++},
 uniform1i:(n,v)=>sent[n]=v,uniform1f:(n,v)=>sent[n]=v,
};
const u=name=>name;
for(let i=0;i<2;i++){
 R.useMeadow(gl,u,'shahe');assert.equal(sent.shGrass,2);assert.equal(sent.shSward,1);
 assert.equal(unit,0);assert.equal(bound,91);
 R.endMeadow(gl);assert.equal(unit,0);assert.equal(bound,null);
}
assert.equal(upload,1);assert.equal(mips,1);
R.useMeadow(gl,u,'haidian');assert.equal(sent.shSward,0);assert.equal(bound,null);
const bad={...gl,generateMipmap(){throw Error('unsupported')}};
R.useMeadow(bad,u,'shahe');R.endMeadow(bad);
assert.equal(sent.shSward,0);assert.equal(unit,0);assert.equal(deleted,1);assert.equal(bound,null);
const campus=ctx.window.CAMPUSES.shahe;
let blades=0,mat;
const noop=()=>{};
const api={box:noop,crown:noop,flat(x,y,z,w,d){
 if(mat===1||mat===33)assert.ok(x-w/2> -141.50,'dining lawn should not cover the road');
},mat:(n,f)=>{const m=mat;mat=n;try{return f()}finally{mat=m}},
 shade:c=>c,noise(x,z){const t=Math.sin(x*17.19+z*72.31)*43683.631;return t-Math.floor(t)},
 quad:noop,tri(a,b,c){
  if(mat!==34)return;
  assert.ok([...a,...b,...c].every(Number.isFinite));
  assert.ok(a[1]>=-.017&&c[1]<.89,'invalid blade height');
  if(a[1]<0){
   const x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5;
   assert.ok(!ctx.window.BuptLakeStructure.inPool(x,z),'blade growing in open water');
   assert.ok(!ctx.window.BuptLakeStructure.onDeck(x,z,.18),'blade growing through timber');
   for(const p of campus.paths){
    if(['walk','road','plaza'].includes(p.type))assert.ok(Math.abs(p.x-x)>=p.w*.5||Math.abs(p.z-z)>=p.d*.5,'blade intersects a road or walkway');
   }
  }
  blades++;
 }};
ctx.window.BuptShaheCivicDetail(campus.buildings.find(b=>b.name==='学生餐厅'),api);
ctx.window.BuptShahePhoto.ground({...api,flat:noop});
assert.ok(blades>1500&&blades<14000);
console.log('Shahe meadow: '+blades+' blades/heads, right-of-way, wet bank, light/camera, T2 lifetime and fallback passed.');
