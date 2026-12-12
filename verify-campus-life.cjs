const assert=require('node:assert/strict');
const path=require('node:path');global.window={};
for(const f of ['shahe','haidian','shahe-detail','haidian-detail','architecture','library-structure','gate-structure','track-structure','landscape-structure','shahe-teaching-detail','shahe-civic-detail','shahe-field-detail','shahe-photo-material','haidian-precinct'])require(path.join(__dirname,'dist',f+'.js'));
const api=require('./dist/campus-life.js');let tested=0;
for(const [id,c] of Object.entries(window.CAMPUSES)){
 const inside=(r,x,z,p=0)=>Math.abs(x-r.x)<r.w/2+p&&Math.abs(z-r.z)<r.d/2+p;
 const open=(x,z)=>{
   const [l,t,r,b]=c.bounds;return x>l+1&&x<r-1&&z>t+1&&z<b-1&&!(id==='haidian'&&window.BuptHaidianPrecinct?.blocked(x,z))&&!window.BuptGateStructure?.blocked?.(id,x,z)&&!c.buildings.some(o=>window.BuptLibraryStructure?.blocks?.(id,o,x,z)??(id==='shahe'?(window.BuptShaheTeachingDetail?.blocks?.(o,x,z)??window.BuptShaheCivicDetail?.blocks?.(o,x,z)??window.BuptShaheFieldDetail?.blocks?.(o,x,z)):null)??(o.type!=='gate'&&inside(o,x,z,.43)))&&!c.paths.some(o=>o.type==='water'&&inside(o,x,z,.16));};
 const s=api.create(c,id,open);
 assert.ok(s.people.length>=8 && s.cats.length>=2 && s.patches.length>=100);
 if(id==='shahe')assert.equal(s.ducks.length,8);
 else assert.equal(s.ducks.length,0);
 for(let j=0;j<2400;j++){
  api.advance(s,1/30,1e3,1e3,'drive');
  for(const p of s.people){assert.ok(s.pedestrian(p.x,p.z),id+' pedestrian left walkway');tested++;}
  for(const p of s.ducks){assert.ok(s.water(p.x,p.z),id+' waterfowl left water');tested++;}
 }
 const person=s.people[0];assert.equal(api.advance(s,.02,person.x,person.z),'person');assert.match(api.greet(s),/同学/);assert.equal(api.greet(s),'');assert.equal(s.responded,1);
 assert.equal(api.advance(s,.02,person.x,person.z,'drive'),undefined);assert.equal(api.greet(s),'');
 const cat=s.cats[0];const x=cat.x,z=cat.z;
 api.advance(s,.10,x+.42,z-.23,'walk');
 assert.equal(s.active.p.type,'cat');
 assert.ok(Math.hypot(cat.x-x,cat.z-z)>.01);
 const g=s.patches[0];
 api.advance(s,.07,g.x+.50,g.z);
 assert.ok(g.lean>.70);const lean=g.lean;
 for(let i=0;i<15;i++)api.advance(s,.10,1000,1000);
 assert.ok(g.lean<lean*.05);
 let faces=0;api.draw(s,{x:s.people[0].x,z:s.people[0].z,front:[1,0,0]},(P,C)=>{
   assert.ok(P.length>=3&&P.length<=4&&P.flat().every(Number.isFinite));
   assert.ok(C.every(x=>x>=0&&x<=1));faces++;
 },true);assert.ok(faces>45&&faces<2100);
 console.log(id,JSON.stringify({pedestrians:s.people.length,cats:s.cats.length,ducks:s.ducks.length,grass:s.patches.length,nearFaces:faces}));
 if(id==='shahe'){const p=s.ducks[4];api.advance(s,.01,4.32,146.55,'walk');assert.ok(s.active?.p.type==='duck');}
}
console.log(tested+' continuous containment checks; grass response/recovery, feline retreat, feedback cooldown, rendered geometry all pass');
