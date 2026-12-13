// Run with node verify-seasons.cjs. CPU-side season behavior and geometry;
// GL programs, depth passes and screenshots are checked with real GLES separately.
'use strict';
const {readFileSync:read}=require('node:fs'),vm=require('node:vm'),test=require('node:test');
const assert=require('node:assert/strict');
function setup(){
 const buttons=['original','autumn','winter'].map(season=>({
  dataset:{season},setAttribute(k,v){this[k]=v}
 }));
 const events=[],sky={},media={matches:false};
 let tex,paint=0,changes=0;
 const ctx={
  window:{dispatchEvent:event=>events.push(event),matchMedia:()=>media},
  CustomEvent:class{constructor(name,{detail}){this.name=name;this.detail=detail}},
  document:{querySelectorAll:()=>buttons,createElement:()=>({
   toDataURL:()=>('data:image/png;base64,texture'+paint),
   getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),w,h}),
    putImageData:img=>{tex=img;paint++}
   })
  })}
 };
 vm.runInNewContext(read('dist/campus-seasons.js','utf8'),ctx);
 const S=ctx.window.BuptSeasons;
 const el={style:{setProperty:(k,v)=>sky[k]=v,removeProperty:k=>delete sky[k]},clientWidth:700,clientHeight:500};
 S.bind(()=>changes++);
 return {S,buttons,events,sky,media,el,get tex(){return tex},get paint(){return paint},get changes(){return changes}};
}
test('season buttons and programmatic changes are idempotent',()=>{
 const v=setup(),{buttons,S,events}=v;
 assert.equal(buttons[1]['aria-pressed'],'true');
 assert.equal(S.current,'autumn');
 assert.equal(S.set('raining'),false);
 S.set('autumn');assert.equal(v.changes,0);
 buttons[2].onclick();assert.equal(S.winter,true);assert.equal(buttons[1]['aria-pressed'],'false');
 assert.equal(events[0].name,'bupt-season-change');
 assert.equal(events[0].detail.season,'winter');assert.equal(v.changes,1);
 S.set('original');assert.equal(S.current,'original');assert.equal(v.changes,2);
 assert.equal(S.crown({x:1,z:2},4,'#005500'),'#005500');
});
test('atmosphere is lightly layered, seamlessly tiled and reusable',()=>{
 const v=setup(),{S,el,sky}=v;
 S.begin('shahe',false,false,el);
 assert.ok(sky['background-image'].includes('data:image/png'));
 assert.equal(v.paint,1);
 const {w,h,data}=v.tex;
 let visible=0,seam=0,peak=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4+3;
  if(data[i]>0)visible++;
  if(x===0)seam+=Math.abs(data[i]-data[i+(w-1)*4]);
  peak=Math.max(peak,data[i]);
 }
 assert.ok(visible>w*h*.17&&visible<w*h*.86);
 assert.ok(seam/h<3);assert.ok(peak>42&&peak<144);
 S.pan(el,Math.PI,.1,1.4);const held=sky['background-position'];
 S.pan(el,3*Math.PI,.1,1.4);assert.equal(sky['background-position'],held);
 S.pan(el,0,.1,1.4);assert.notEqual(sky['background-position'],held);
 S.pan(el,0,0,1.4);assert.equal(sky['--orb'],'-300vw -300vh');
 S.pan(el,Math.atan2(.63,-.55),0,1.4);assert.match(sky['--orb'],/^350px /);
 const height=sky['--horizon'];
 S.pan(el,Math.atan2(.63,-.55),.18,1.4);assert.notEqual(sky['--horizon'],height);
 S.begin('haidian',false,false,el);assert.equal(v.paint,1);
 S.begin('haidian',true,true,el);assert.equal(v.paint,2);
 S.set('original');S.begin('haidian',true,true,el);assert.equal(Object.keys(sky).length,0);
});
test('wind is world-space, continuous across the route, and respects reduced motion',()=>{
 const {S,media}=setup(),camera={x:0,y:1.7,z:8,front:[0,0,-1]};
 const stand={x:.85,z:.25,tint:'#dfa937',s:1.17};
 const frame=(t,x)=>{
  const polys=[];
  S.leaves(camera,t,(p,c)=>polys.push([...p.flat(),...c]),false,[x,0],'ride');
  assert.ok(polys.every(p=>p.every(Number.isFinite)));
  return polys;
 };
 S.begin('shahe',false,false);S.crown(stand,1,stand.tint);
 const baseline=frame(1,0);
 assert.ok(baseline.length);
 assert.deepEqual(frame(1,0),baseline);
 assert.notDeepEqual(frame(2,0),baseline);
 frame(2.1,.5);
 const wake=frame(2.2,1);
 S.begin('shahe',false,false);S.crown(stand,1,stand.tint);
 const still=frame(2.2,0);assert.ok(wake.length>still.length);
 assert.deepEqual(frame(2.2,100),still,'no simulated gust after teleport');
 media.matches=true;
 assert.deepEqual(frame(4,1),[]);
 let uniform;
 S.applyGL({uniform3f:(...args)=>uniform=args},k=>k,9);
 assert.deepEqual(uniform,['climate',1,0,1]);
 media.matches=false;S.begin('haidian',false,true);
 assert.deepEqual(frame(4,0),[],'the previous campus must not leave particles behind');
 S.set('winter');S.begin('haidian',true,false);
 assert.equal(S.crown(stand,1,stand.tint),null);
 S.applyGL({uniform3f:(...args)=>uniform=args},k=>k,4);assert.deepEqual(uniform,['climate',2,4,0]);
});
test('kerb banks align, keep roads clear; standing snow does not colour the building walls',()=>{
 const {S}=setup();S.set('winter');S.begin('shahe',false,true);
 const tile=(z,x=6)=>{
  const pts=[];S.curb({quad:(a,b,c,d)=>pts.push(a,b,c,d)},x,z,true,1);return pts;
 };
 const A=tile(0),B=tile(1.25);
 assert.equal(A.length,12);
 assert.ok(A.every(([x,y])=>x>5.25&&y>0&&y<.29));
 for(const p of A.filter(p=>p[2]>0))assert.ok(B.some(q=>p.every((v,j)=>v===q[j])));
 const wall=[.6,.3,.2];assert.equal(S.ground(wall,8,12),wall);
 const turf=S.ground([.2,.4,.27],1,0);assert.ok(turf[2]>.8&&turf[0]>.8);
 const pixels=new Uint8ClampedArray([12,43,2,0,115,123,52,255]);
 S.meadow(pixels);assert.equal(pixels[3],0);assert.equal(pixels[7],255);assert.ok(pixels[4]>169);
 S.begin('haidian',false,true);assert.equal(tile(0,-211).length,0,'open gate');
});
test('bare canopy has tapered branches on both renderers and a lighter CPU footprint',()=>{
 const {S}=setup();S.set('winter');
 const render=(cpu)=>{
  let count=0,shades=0;
  function primitive(...v){assert.ok(v.filter(Array.isArray).flat().every(Number.isFinite));count++}
  const api={tri:primitive,quad:primitive,mat:(_,f)=>f()};
  S.begin('shahe',false,cpu);
  S.winterCrown(api,{x:-2,z:5,s:1},5,()=>shades++,()=>{});
  S.bankWinter(api,[0,3,1],[0,5,2],2,1,true,3);
  assert.ok(count>50&&count<400);assert.equal(shades>0,cpu);return count;
 };
 assert.ok(render(true)<render(false));
});
test('software canopy is transparent at the rim and frosted on winter light-facing tips',()=>{
 const {S}=setup();
 let data;
 const g={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:t=>{data=t.data}};
 const green=[.25,.38,.20];
 assert.ok(S.brush(g,green,0));
 assert.equal(data[3],0);
 const summer=data;
 S.brush(g,green,0);assert.deepEqual(summer,data);
 S.set('winter');S.brush(g,green,0);
 let touched=0;for(let i=0;i<data.length;i+=4){
  assert.equal(data[i+3],summer[i+3]);
  if(data[i]>summer[i]+8)touched++;
 }
 assert.ok(touched>400&&touched<8000);
 S.set('original');assert.equal(S.brush(g,green,0),false);
});
test('software plaza resolves the actual moving sun cut between two elevated links',()=>{
 const v=setup(),{S}=v;
 const b={x:81,z:-77,w:111,d:106},W=160,H=96;
 const ground=[{raw:{material:3,extent:8},d:6,screen:[[0,48],[W,48],[W,H],[0,H]]}];
 const camera={x:64,y:1.65,z:-80,F:1,front:[1,0,0],up:[0,1,0],side:[0,0,1]};
 const noop=()=>{},g={save:noop,restore:noop,clip:noop,drawImage:noop,beginPath:noop,
  closePath:noop,moveTo:noop,lineTo:noop};
 function link(z){
  return {p:[[69,5.031,z-.6],[71,5.031,z-.6],[71,5.031,z+.6],[69,5.031,z+.6]]};
 }
 function draw(dusk,links,moving=false){
  S.begin('shahe',dusk,true);
  S.startExposure([-160,-160,160,160]);
  S.castArcade(b,links,0);
  S.paperRoad(g,camera,ground,W,H,moving);
  return new Uint8ClampedArray(v.tex.data);
 }
 const spans=[link(-77.25),link(-75.25)];
 const sample=(data,col,row)=>data[(row*W+col)*4+3];
 const day=draw(false,spans),late=draw(true,spans);
 assert(sample(day,80,74)>90,'the westward cast covers the middle of the day view');
 assert(sample(day,96,74)<50,'the gap remains open; a bounding box would fill it up');
 assert(sample(day,112,74)>90,'second overhead link projects separately');
 assert(sample(late,80,74)<50,'the old mask must clear as the sun moves');
 assert(sample(late,77,54)>80,'longer shadows fall on the more distant pavers at dusk');
 assert.deepEqual(draw(false,spans,true),day,'the same camera preserves the cast on a moving pass');
 assert(sample(draw(false,[]),80,74)<50,'no stale cast survives an exposure change');
});
