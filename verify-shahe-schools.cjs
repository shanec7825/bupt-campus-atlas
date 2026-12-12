/* BUPT Shahe departmental courts, reconstructed from the plan and archived facades. */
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
const campus=run('campus');
const schools=campus.buildings.filter(b=>b.academy);
const lookup=id=>schools.find(b=>b.academy===id);
assert.equal(schools.length,12);
assert.equal(schools.filter(b=>b.name).length,4);
assert(lookup('media').x<lookup('auto').x&&lookup('media').turn>0);
assert(lookup('network').z<lookup('auto').z&&lookup('science').z>165);
const rows=C.window.BuptEvidenceRows('shahe',campus);
for(const b of schools){
 const row=rows.find(r=>r.b===b);
 assert(['matched','plan'].includes(row.stage));
 assert(row.url.startsWith('https://'));
 assert(!open(b.x,b.z),b.academy+' has no collision at its center');
}
let checked=0;
// Probe both through roads, the east perimeter and all six court
// approaches. Test the actual car body's clearance, not just its origin.
for(const [a,b,start,end,dir] of [[153,null,-118,185,0],[298,null,-121,186,0],[null,0,154,295,Math.PI/2],[164,null,-133,-14,null],[216.8,null,-75,-14,null],[null,-75.41,158,289,null],[219,null,165,199,null],[null,164.6,158,292,null],[287.7,null,-130,-15,null]]){
 for(let t=start;t<=end;t+=.25){
  const x=a??t,z=b??t;
  assert(open(x,z),'walk blocked: '+[x,z]);
  if(dir!==null)assert(D.canFit(net,open,x,z,dir),'drive blocked: '+[x,z]);checked++;
 }
}
for(const id of ['media','network','auto','science']){
 const b=lookup(id),row=rows.find(r=>r.b===b);
 const s=campus.spots.find(q=>q.source===row.url);
 assert(s&&s.lens&&open(s.x,s.z),'unreachable reference '+id);
}
const science=campus.spots.find(q=>q.name==='理学楼');
assert.equal(run('spotHeading')(science),175);
world.clientWidth=375;world.clientHeight=680;
assert.equal(run('spotHeading')(science),158.5);
for(const q of campus.spots.filter(q=>q.portraitYaw==null))assert.equal(run('spotHeading')(q),q.yaw||0);
const media=lookup('media'),u=Math.cos(media.turn),v=Math.sin(media.turn);
const local=(x,z)=>[media.x+x*u-z*v,media.z+x*v+z*u];
assert(open(...local(-7,18.84))&&!open(...local(-7,16.48)));
assert(!open(...local(4,18.86)));
const draw=id=>run('software=true;faceDefs=[];window.BuptShaheTeachingDetail(campus.buildings.find(b=>b.academy==="'+id+'"),detailAPI);faceDefs');
const fa=draw('media');
assert.equal(fa.filter(f=>f.material===21&&f.p.every(([x,y,z])=>Math.abs((z-media.z)*u-(x-media.x)*v-22.684)<.001)).length,28);
assert(fa.some(f=>f.material===20));
const stair=draw('science-east').filter(f=>f.material===22&&Math.abs(f.p[0][1]-f.p[1][1]-(-4.012))<.01);
assert(stair.length>=4);
for(const id of ['auto','network','science','media','science-east','net-east','auto-tip']){
 const geometry=draw(id);
 assert(geometry.some(f=>[20,32].includes(f.material)));
 assert(geometry.every(f=>f.p.flat().every(Number.isFinite)));
}
console.log('Shahe departmental courts: twelve pieces, four reference views, seven-by-four glazing, switchback stair, '+checked+' route samples OK');
