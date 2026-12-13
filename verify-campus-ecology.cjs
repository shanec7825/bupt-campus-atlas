// Node-only regression. Load the real static script order and pre-event
// navigation masks, without needing a DOM, a webcam or a published site.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const w={},ctx=vm.createContext({window:w,Math,document:{getElementById(){return{getContext(){return {}}}}}});
const run=code=>vm.runInContext(code,ctx);
for(const [,name] of fs.readFileSync('dist/index.html','utf8').matchAll(/src="(.*?\.js)\?/g)){
  if(name==='atlas.js')break;
  run(fs.readFileSync('dist/'+name,'utf8'));
}
run(fs.readFileSync('dist/atlas.js','utf8').split('world.onpointerdown=')[0]);
const e=w.BuptCampusEcology,p=w.BuptWindPark,life=w.BuptCampusLife;
for(const name of ['autumn','winter']){
 const bytes=new Uint8ClampedArray(1024**2*4);e.paint(bytes,1024,name);
 let blue=0,gold=0,coverage=0;
 for(let i=3;i<bytes.length;i+=4)if(bytes[i]){
  assert.ok(i/4%1024>=768&&i/4096>=768);
  coverage++;
  if(bytes[i-1]>bytes[i-3]+24)blue++;
  if(bytes[i-3]>221&&bytes[i-3]-bytes[i-1]>109)gold++;
 }
 assert.ok(coverage>8000);
 if(name==='winter')assert.equal(blue+gold,0);
 else assert.ok(blue>180&&gold>100);
}
for(const id of ['shahe','haidian']){
 const sh=id==='shahe',c=w.CAMPUSES[id],land=e.land(c,id);
 run("campusID='"+id+"';campus=cs[campusID];life=lifeAPI.create(campus,campusID,allowed);windPark()?.decorateLife(life);");
 const s=run('life'),open=run('allowed');
 const trees=c.trees.filter(t=>t.noteTree),pets=s.cats.filter(t=>t.guard),counts=[];
 for(const tree of trees)assert.ok(land(tree.x,tree.z,.47)&&open(tree.x,tree.z));
 for(const soft of [false,true])for(const winter of [false,true]){
  let calls=0;const start=performance.now();
  const rows=e.geometry(c,id,{soft,winter,autumn:!winter,spray(k,m,x,y,z,width,height){
   assert.ok(k>=8&&k<=19&&m===66&&width>0&&height>0&&Number.isFinite(x+y+z));calls++;
  }},{});
  const layoutMs=Math.round(performance.now()-start);
  assert.ok(calls>=rows.length&&rows.length>(sh?900:100));
  let ring=0,meadow=0;
  for(const o of rows){
   if(o.group==='motto'){
    ring++;assert.ok(!sh&&!winter&&Math.hypot((o.x+83)/.828,o.z)+o.w*.5/.828<3.81);continue;
   }
   assert.ok(open(o.x,o.z)&&land(o.x,o.z,.49*o.w+.059));
   if(o.group==='meadow'){meadow++;assert.ok(p.clearance(o.x,o.z)>.49*o.w&&!p.lakeBlocked(o.x,o.z))}
  }
  assert.equal(Boolean(ring),!sh&&!winter);assert.equal(Boolean(meadow),sh);
  counts.push({soft,winter,groups:rows.length,ring,meadow,layoutMs});
 }
 assert.equal(pets.length,sh?6:2);
 for(const pet of pets){
  const [x,z]=pet.a;
  const px=x+(sh&&z>253?0:1),pz=z+(sh&&z>253?1:0);
  for(let j=0;j<170;j++){
   const x0=pet.x,z0=pet.z;
   life.advance(s,.05,j<37?px:1000,j<37?pz:1000,'ride');
   assert.ok(Math.hypot(x0-pet.x,z0-pet.z)<.078&&pet.guard(pet.x,pet.z));
  }
  assert.ok(Math.hypot(x-pet.x,z-pet.z)<.34);
 }
 if(sh){
  assert.equal(s.perches.length,6);
  for(const bird of s.perches){
   const [x,y,z]=bird.a;let highest=y;
   for(let j=0;j<210;j++){
    const a=bird.x,b=bird.y,d=bird.z;
    life.advance(s,.033,p.bridge.x,z,'ride');
    highest=Math.max(highest,bird.y);
    assert.ok((bird.x-p.bridge.x)*bird.side>=2.299&&bird.y>=y-1e-5);
    assert.ok(Math.hypot(a-bird.x,b-bird.y,d-bird.z)<.25);
   }
   assert.ok(highest>y+3&&bird.flight===0&&Math.hypot(x-bird.x,y-bird.y,z-bird.z)<1e-5);
  }
 }
 // New trees/cats must never make a previously driveable road or main
 // park centreline impassable. Other campus solids are common to both.
 const base=w.BuptDriveModel.terrain({...c,trees:c.trees.filter(t=>!t.noteTree)},{cats:[],people:[]});
 const full=w.BuptDriveModel.terrain(c,{cats:pets,people:[]});
 const clear=()=>true;
 let samples=0;
 function test(x,z,yaw){
  if(!w.BuptDriveModel.canFit(base,clear,x,z,yaw))return;
  samples++;assert.ok(w.BuptDriveModel.canFit(full,clear,x,z,yaw),id+' blocked at '+x+','+z);
 }
 for(const r of base){
  const vert=r.w<r.d,l=Math.max(r.w,r.d);
  for(let i=-l/2;i<l/2;i+=.5)test(r.x+(vert?0:i),r.z+(vert?i:0),vert?0:Math.PI/2);
 }
 if(sh)for(const r of p.routes)if(!r.walkingOnly)for(let i=1;i<r.line.length;i++){
  const [x,z]=r.line[i-1],u=r.line[i][0]-x,v=r.line[i][1]-z;
  const n=Math.ceil(Math.hypot(u,v)*2);
  for(let j=0;j<n;j++)test(x+u*j/n,z+v*j/n,Math.atan2(u,-v));
 }
 let maxFaces=0;
 for(const x of [...pets,...s.perches])for(const soft of [true,false]){
  let faces=0;
  life.draw(s,{x:x.x,z:x.z-2.5,front:[0,0,1]},(vtx,col)=>{
   assert.ok(vtx.flat().every(Number.isFinite)&&col.every(v=>v>=0&&v<=1));faces++;
  },soft);
  maxFaces=Math.max(maxFaces,faces);assert.ok(faces>50);
 }
 console.log(JSON.stringify({id,trees:trees.length,counts,pets:pets.length,perches:s.perches.length,samples,maxFaces}));
}
