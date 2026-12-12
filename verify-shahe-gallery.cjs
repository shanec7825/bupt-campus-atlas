/* West gallery, thresholds and brick wings of the S1–S3 court. */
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
run('campusID="shahe";campus=cs.shahe;compileScene()');
const open=run('allowed'),net=run('driveNet'),D=C.window.BuptDriveModel;
const campus=run('campus'),floor=run('walkSurface'),step=run('tryFootstep');
const at=(x,z)=>run('pos=['+x+','+z+']');
let probes=0;
function follow(start,end,z,ride=false){
 const dx=Math.sign(end-start);
 at(start,z);
 run('mode="'+(ride?'ride':'walk')+'"');
 let prev=floor(start,z);
 for(let j=1;j<=Math.abs(end-start)*8;j++){
  const x=start+dx*j*.125;
  assert(step(x,z),'step failed at '+[x,z]);
  const h=floor(x,z);
  assert(Math.abs(h-prev)<.057,'jerk at '+[x,z]);
  if(ride)assert(!h);
  prev=h;probes++;
 }
}
for(const z of [60.04,62.25,65.48,68.64,70.42]){
 follow(163,243,z);follow(243,163,z);
}
for(const z of [54.87,56.4,58.11]){
 follow(163,243,z);follow(243,163,z);follow(163,243,z,true);
}
for(const z of [45.81,50.94,59.33,73.91,86.52,95.89]){
 assert(!open(181.81,z)&&!floor(181.81,z),'west wall pass-through at '+z);
}
assert(!open(185.92,83.47)&&!open(249.57,62.42));
assert(open(186.02,56.67)&&open(189.06,65.84)&&open(244,58.1));
assert(open(245.8,56.71)&&!open(245.8,60.61));
assert.equal(floor(187.52,65.383),.553);
at(182.72,70.88);
assert(!step(182.72,71.055),'walked off a high platform into a wall');
at(180,65.38);
run('mode="ride"');assert(!step(180.19,65.38),'bike climbed portal threshold');
run('mode="walk"');
for(let z=15;z<130;z+=.25){
 assert(open(153,z)&&D.canFit(net,open,153,z,0),'road blocked: '+z);
 assert(open(169.23,z),'walkway blocked: '+z);
 probes++;
}
for(const q of campus.spots)assert(open(q.x,q.z),'inaccessible: '+q.name);
for(const id of ['智慧教学楼','马克思主义学院楼','人文学院楼']){
 const archive=run('window.BuptEvidenceRows("shahe",campus)').find(r=>r.name===id);
 assert(archive?.stage==='matched'&&archive.url.startsWith('https://'),id+' missing evidence');
 const f=run('software=true;faceDefs=[];window.BuptShaheTeachingDetail(campus.buildings.find(b=>b.name==="'+id+'"),detailAPI);faceDefs');
 assert(f.length>500,id+' empty facade');
 assert(f.every(q=>q.p.flat().every(Number.isFinite)));
 assert(f.some(q=>q.material===32)&&f.some(q=>q.material===21));
}
console.log('Shahe S1, west wall: street, court, three-step threshold, flat bypass, wing markers; '+probes+' ground samples OK');
