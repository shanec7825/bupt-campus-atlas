/* CPU-only cache invariants with a real scene projection and instrumented
   Canvas methods. No third-party modules or access to the GPU required. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let marks=0,copies=0,clips=0,draws=0,push=0,restored=0,fail=false;
const noop=()=>{},basis={clearRect(){},drawImage(){copies++}};
const ctx={rect(){marks++},beginPath:noop,closePath:noop,moveTo:noop,lineTo:noop,
 drawImage(){restored++},save(){push++},restore(){push--},clip(){clips++},clearRect:noop,
 fill(){draws++},stroke:noop,createLinearGradient:()=>({addColorStop:noop})};
const world={width:400,height:320,clientWidth:400,clientHeight:320,getContext:()=>ctx};
let actors=true;
const C=vm.createContext({
 document:{getElementById:()=>world,body:{style:{setProperty:noop}},
  createElement(){return {getContext:()=>fail?null:basis}}},
 window:{devicePixelRatio:1,BuptCampusLife:{draw(s,c,emit){
  if(!actors)return;
  const x=s.frame%2?1.6:-1.6;
  emit([[x,0,-5],[x,.41,-5],[x+.51,1,-5]],[.6,.1,.3]);
 }}},console,ctx,
});
const run=s=>vm.runInContext(s,C);
run(fs.readFileSync('dist/atlas.js','utf8').split('world.onpointerdown=')[0]);
run(`campusID='shahe';campus={};software=ctx;touring=true;life={frame:0};
 const panel=(z,material)=>({p:[[-4,0,z],[4,0,z],[4,4,z],[-4,4,z]],x:0,y:2,z,
  radius:4.5,extent:4,tall:4,c:[.5,.5,.5],material,index:0,low:false,range2:20000});
 cpuScene=cpuLarge=[panel(-95,16),panel(-2,16)];render();`);
assert.equal(copies,1);
assert.equal(draws,3,'far panel, pedestrian and near occluder');
run('life.frame++;render()');
assert.equal(copies,1,'must reuse the static background');
assert.equal(restored,1);
assert.equal(draws,5,'replay the near occluder and changed person, not the far panel');
assert.ok(marks>=2&&clips>0,'refresh the old footprint as well as the new one');
actors=false;
run('life.frame++;render();life.frame++;render()');
assert.equal(restored,2,'erase the departing actor once, then leave the image alone');
actors=true;
run('life.frame++;render();dusk=true;render();yaw+=.05;render()');
assert.equal(restored,3,'a newcomer must be visible');
assert.equal(copies,3,'light and camera invalidate the cache');
world.clientWidth=380;
run("render();campusID='haidian';render()");
assert.equal(copies,5,'resize and switching campuses invalidate the cache');
run("keys.w=true;render();life.frame++;render();keys.w=false;render()");
assert.equal(copies,6,'do not create caches during camera motion');
assert.equal(push,0,'no Canvas state leak');
run('stillBackdrop=null;stillFrame=null;');
fail=true;
const before=draws;
run('life.frame++;render();life.frame++;render()');
assert.equal(draws,before+6,'loss of the backing context must fall back to full rendering');
console.log('Canvas: moving actors, front-face occlusion, disappearance, view/campus changes and no-backing fallback passed.');
