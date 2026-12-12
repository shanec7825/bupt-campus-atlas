// GL state contract for the optional Haidian directional light pass. The
// shader itself is also exercised separately by rendering the real geometry.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const window={};
vm.runInNewContext(fs.readFileSync('dist/haidian-precinct.js','utf8'),{window});
const sun=window.BuptHaidianPrecinct.sun;
const noop=()=>{};
function mock(failure){
 const b={tex:null,depth:null,fb:null,calls:0,allocations:0,view:[],cleaned:[]};
 const gl={TEXTURE_2D:3553,FRAMEBUFFER:36160,FRAMEBUFFER_COMPLETE:36053,TRIANGLES:4,
  createFramebuffer(){b.allocations++;return 'fb'},createTexture:()=>'tex',createRenderbuffer:()=>'depth',
  deleteTexture:v=>b.cleaned.push(v),deleteRenderbuffer:v=>b.cleaned.push(v),deleteFramebuffer:v=>b.cleaned.push(v),
  bindFramebuffer:(_,v)=>{b.fb=v},bindTexture:(_,v)=>{b.tex=v},bindRenderbuffer:(_,v)=>{b.depth=v},
  texParameteri:noop, framebufferTexture2D:noop,framebufferRenderbuffer:noop,renderbufferStorage:noop,
  texImage2D(t,l,f,w,h){assert.equal(t,3553);assert.equal(h,w);assert(w<=1536);if(failure==='alloc')throw Error('allocation')},
  checkFramebufferStatus(){return failure==='status'?-1:gl.FRAMEBUFFER_COMPLETE},
  viewport(...v){b.vp=v},uniform4f(name,...v){assert.equal(name,'hdView');b.view=v},
  uniform2f(name,x,y){assert.equal(name,'hdSlope');b.slope=[x,y]},clear:noop,
  drawArrays(mode,start,n){
   assert.equal(mode,4);assert.equal(start,0);assert.equal(n,300);
   assert.equal(b.fb,'fb');assert.equal(b.tex,null);assert.equal(b.view[3],1);
   if(failure==='draw')throw Error('context');
   b.calls++;
  }
 };
 function render(id='haidian',x=0,dusk=false,y=1.68){
  const ok=sun.beforeView(gl,v=>v,id,{x,y,z:0},800,480,dusk,300);
  assert.equal(b.fb,null);assert.equal(b.depth,null);
  if(b.vp)assert.deepEqual(b.vp,[0,0,800,480]);
  assert.equal(b.tex,ok?'tex':null);
  assert.equal(b.view[3],ok ? .5 : 0);
  gl.bindTexture(3553,null);
  return ok;
 }
 return {b,gl,render};
}
assert.equal(sun.available({}),false);
const {gl,b,render}=mock();
assert.equal(render('shahe'),false);assert.equal(b.allocations,0);
assert(render());const day=b.slope;
for(let k=0;k<24;k++)assert(render('haidian',k/4));
assert.equal(b.calls,1);
assert(render('haidian',21));assert.equal(b.calls,2);
assert(render('haidian',21,true));assert.notDeepEqual(day,b.slope);assert.equal(b.calls,3);
assert.equal(render('shahe'),false);
assert(render('haidian',21,true));assert.equal(b.calls,3);
assert(render('haidian',21,false,440));assert.equal(b.calls,4);
assert.equal(b.allocations,1);assert.equal(sun.available(gl),true);
for(const reason of ['status','alloc','draw']){
 const t=mock(reason);
 assert.equal(t.render(),false);assert.equal(t.render(),false);
 assert.equal(t.b.calls,0);assert.equal(t.b.allocations,1);
 assert.deepEqual(t.b.cleaned,['tex','depth','fb']);
}
console.log('Haidian sun: single target, stable walking cache, crossing, twilight, overview, Shahe reset and 3 fallback paths passed');
