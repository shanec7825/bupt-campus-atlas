/* Regression test for the reflective shore, the photographed dining hall and
   the lens hand-off. No screenshots, network or GL binary needed. */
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
const {BuptShaheSurface:R,BuptShaheCivicDetail:hall,CAMPUSES:{shahe:sh}}=C.window;
const b=sh.buildings.find(q=>q.name==='学生餐厅');
assert.ok(b);
const wall=(u,v)=>hall.blocks(b,b.x-7+u,b.z-13.78+v);
assert.equal(wall(6,-4.98),false,'keep the pedestrian opening clear');
assert.equal(wall(6,-9.2),true,'the return wall must collide');
assert.equal(wall(6,-1.2),true);
assert.equal(wall(7.2,4.2),false,'allow the path round the east side');
assert.equal(wall(-3.2,8.3),true,'dining core must collide');
assert.equal(hall.blocks({name:'风味餐厅'},0,0),undefined);
const shot=sh.spots.find(q=>q.name==='学生餐厅');
assert.equal(hall.blocks(b,shot.x,shot.z),false);
const triangle=(x,y,z,m)=>[x,y,z,.42,.38,.50,m,x+.31,y,z,.48,.53,.34,m,x,y,z+.5,.4,.45,.51,m];
const tri=new Float32Array([
 ...triangle(-30,1,143,20),...triangle(44,.07,138,11),
 ...triangle(0,1.5,143,7),...triangle(-160,1,155,32),
 ...triangle(80,1,-10,20),...triangle(162,1,142,20)]);
assert.deepEqual([...R.visibleIndex(tri)],[0,1,2,9,10,11]);
let enabled=true,complete=true,next=1,fb=0,binding=0,depth=0,tex=0,frame=[0,0,820,470],draws=0,captures=0;
const uniforms={};
const gl=new Proxy({
 ELEMENT_ARRAY_BUFFER:0x8893,FRAMEBUFFER_COMPLETE:0x8cd5,
 getExtension:n=>enabled&&n==='OES_element_index_uint',
 getUniformLocation:(_,n)=>n,checkFramebufferStatus:()=>complete?0x8cd5:0,
 bindFramebuffer:(_,x)=>fb=x||0,bindTexture:(_,x)=>tex=x||0,bindRenderbuffer:(_,x)=>depth=x||0,
 bindBuffer:(t,x)=>{if(t===0x8893)binding=x||0},
 viewport:(...x)=>frame=x,uniform1f:(name,x)=>uniforms[name]=x,
 uniform3f:(name,...p)=>uniforms[name]=p,
 drawArrays(){assert.equal(fb,0);assert.equal(binding,0);assert.equal(depth,0);draws++},
 drawElements(){assert.ok(fb&&binding&&!tex);assert.ok(uniforms.eye[1]<0);captures++},
},{get:(t,k)=>k in t?t[k]:k.startsWith('create')?()=>next++:()=>{}});
C.glProxy=gl;
run("campusID='shahe';campus=cs.shahe;gl=glProxy");
R.prepare(gl,tri,'shahe');
function show(name,dusk=false,walk=0,view='street'){
 Object.assign(C,{dest:name,duskFlag:dusk,shift:walk,kind:view});
 const focal=run(`
  inspectedSpot=campus.spots.find(s=>s.name===dest);
  if(!inspectedSpot) throw Error(dest);
  pos=[inspectedSpot.x+shift,inspectedSpot.z];yaw=inspectedSpot.yaw*rad;
  pitch=inspectedSpot.pitch??.04;view=kind;dusk=duskFlag;
  render();camera.F`);
 assert.equal(fb+binding+depth+tex,0,'render target leaked');
 assert.ok(uniforms.eye[1]>=1.68,'reflected eye leaked');
 assert.deepEqual(frame,[0,0,world.width,world.height]);
 assert.equal(uniforms.dusk,dusk?1:0);
 return focal;
}
const dock='湖边木栈道';
show(dock);assert.equal(uniforms.hasLake,1);assert.equal(captures,1);
show(dock);assert.equal(captures,1,'static view should reuse the mirror');
show(dock,true);assert.equal(captures,2,'a change of light invalidates the mirror');
assert.equal(show('学生餐厅'),2.81);assert.equal(uniforms.hasLake,0);
assert.equal(show('雁南园 · 宿舍外廊'),2.14);assert.equal(uniforms.hasLake,0);
assert.equal(show('雁南园 · 宿舍外廊',false,7),1.12);
assert.equal(show('公共教学楼'),1.52);
assert.equal(show(dock,false,0,'air'),.94);assert.equal(uniforms.hasLake,0);
run("campusID='haidian';campus=cs.haidian");
R.prepare(gl,tri,'haidian');
show(C.window.CAMPUSES.haidian.spots[0].name);
assert.equal(uniforms.hasLake,0);
run("campusID='shahe';campus=cs.shahe");
const previous=captures;
enabled=false;R.prepare(gl,tri,'shahe');show(dock);
assert.equal(uniforms.hasLake,0,'disable reflections without indexed mesh support');
enabled=true;complete=false;
world.clientWidth=375;world.clientHeight=680;
R.prepare(gl,tri,'shahe');show(dock);
assert.equal(uniforms.hasLake,0,'incomplete framebuffer must not overwrite the real scene');
complete=true;R.prepare(gl,tri,'shahe');show(dock);
assert.equal(uniforms.hasLake,1);assert.equal(captures,previous+1);assert.equal(draws,12);
console.log('South hall screen, lens reset, cached dock reflections, mobile, no-extension and FBO fallbacks passed.');

// WebGL 1: the light map may coexist with the reflective lake, even when
// crossing campuses or when only one of the auxiliary framebuffers succeeds.
const unit0=0x84c0,unit1=0x84c1;
function checkLight(failure=0){
 let unit=unit0,allocs=0,lighting=0,reflections=0,main=0;
 const textures={[unit0]:0,[unit1]:0};
 const dual=new Proxy(gl,{
  get(g,k){
   const spec={
    TEXTURE0:unit0,TEXTURE1:unit1,TEXTURE_2D:0xde1,FRAMEBUFFER:0x8d40,
    activeTexture:i=>unit=i,
    bindTexture:(_,v)=>textures[unit]=v||0,
    uniform1i:(name,v)=>uniforms[name]=v,
    uniform4f:(name,...p)=>uniforms[name]=p,
    checkFramebufferStatus:()=>++allocs===failure?0:0x8cd5,
    drawArrays(){
     if(fb){
      assert.equal(uniforms.hdView[3],1);
      assert.equal(textures[unit0]+textures[unit1],0);
      lighting++;return;
     }
     if(uniforms.hdView[3]===.5)assert.ok(textures[unit0]);
     if(uniforms.hasLake){
      assert.ok(textures[uniforms.lakeMirror===1?unit1:unit0]);
      if(uniforms.hdView[3]===.5)assert.notEqual(textures[unit0],textures[unit1]);
     }
     main++;
    },
    drawElements(){
     assert.ok(fb&&binding);assert.equal(textures[unit],0);
     if(uniforms.hdView[3]===.5){
      assert.equal(uniforms.lakeMirror,1);assert.equal(unit,unit1);assert.ok(textures[unit0]);
     }else assert.equal(unit,unit0);
     reflections++;
    },
   };
   return k in spec?spec[k]:g[k];
  },
 });
 C.dual=dual;run('gl=dual;');
 world.clientWidth+=13;world.clientHeight-=8;
 R.prepare(dual,tri,'shahe');
 const view=(...args)=>{
  show(...args);
  assert.equal(unit,unit0);assert.equal(textures[unit0]+textures[unit1],0);
  assert.equal(uniforms.lakeMirror||0,0);
 };
 view(dock);view(dock);view(dock,true);
 assert.equal(lighting,failure===1?0:2);
 assert.equal(reflections,failure===2?0:2);
 assert.equal(main,3);
 run("campusID='haidian';campus=cs.haidian");
 R.prepare(dual,tri,'haidian');
 view(C.window.CAMPUSES.haidian.spots[0].name);
 assert.equal(uniforms.hasLake,0);
 run("campusID='shahe';campus=cs.shahe");R.prepare(dual,tri,'shahe');
 view('学生餐厅');
 assert.equal(uniforms.hasLake,0);assert.equal(main,5);
}
checkLight();checkLight(1);checkLight(2);
console.log('Sun and mirror: shared cache, sampler cleanup, campus changes and independent framebuffer fallbacks passed.');
