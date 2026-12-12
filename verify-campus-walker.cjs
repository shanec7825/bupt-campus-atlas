const assert=require('node:assert/strict');
global.window={};
const api=require('./dist/campus-life.js');
const p={type:'person',x:0,z:0,yaw:0,phase:1,height:1.70,tone:[.40,.49,.51],skin:[.72,.53,.39],pack:true,motion:1,paused:0};
const s={time:0,people:[p],cats:[],ducks:[],birds:[],patches:[]};
let checked=0;
function draw(x,z,slow){
 const d=Math.hypot(x,z)||1, faces=[];
 api.draw(s,{x,z,front:[-x/d,0,-z/d]},(Q,C)=>faces.push([Q,C]),slow);
 for(const [Q,C] of faces){
   assert.ok(Q.length===3||Q.length===4);
   assert.ok(Q.every(v=>v.length===3&&v.every(Number.isFinite)&&v[1]>=0&&v[1]<1.8));
   assert.ok(C.every(v=>v>=0&&v<=1));
 }
 return faces;
}
const axes=[[-3,-4],[0,-4],[4,0],[1,4]];
for(const season of ['summer','autumn','winter']){
 window.BuptSeasons={current:season};
 for(const yaw of [0,1.27,2.6])for(let stride=0;stride<24;stride++){
  p.yaw=yaw;p.phase=stride*Math.PI/12;s.time=stride/24;
  for(const [x,z] of axes){
   const near=draw(x,z,false), low=draw(x,z,true), far=draw(0,-22,false);
   assert.ok(near.length>220&&near.length<500);
   assert.ok(low.length>180&&low.length<near.length);
   assert.ok(far.length>25&&far.length<near.length*.55);
   checked++;
  }
 }
}
console.log(checked+' campus-walker views passed (three seasons, 24 stride phases, four angles, two detail levels and distant fallback)');
