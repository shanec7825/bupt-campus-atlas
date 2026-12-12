const fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const cx=vm.createContext({window:{}});
for(const file of ['shahe','landscape-structure','shahe-teaching-detail','shahe-civic-detail','shahe-field-detail','shahe-photo-material','structure-guide'])
 vm.runInContext(fs.readFileSync('dist/'+file+'.js','utf8'),cx);
const W=cx.window,c=W.CAMPUSES.shahe,by=n=>c.buildings.find(b=>b.name===n);
const west=by('风味餐厅'),south=by('教工餐厅'),o=by('综合办公楼'),s=by('学生活动中心');
a(west.x<o.x&&south.x<s.x&&west.z<south.z&&o.z<s.z);
a(west.x+west.w/2<o.x-o.w/2&&south.z-south.d/2>west.z+west.d/2);
a(by('学生餐厅').z>by('公共教学楼').z&&by('学生餐厅').x<0);
let total=0, water=0,t='';const p=(...vs)=>{a(vs.every(Number.isFinite));total++;if(t==='water'||t===7)water++};const v=(...xs)=>p(...xs.flat());
const api={box:(...x)=>p(...x.slice(0,6)),flat:(...x)=>p(...x.slice(0,5)),slab:(...x)=>p(...x.slice(0,5)),quad:(...x)=>v(...x.slice(0,4)),tri:(...x)=>v(...x.slice(0,3)),drum:(...x)=>p(...x.slice(0,6)),crown:(...x)=>p(...x.slice(0,5)),shade:x=>x,noise:(x,y)=>.5,mat:(n,fn)=>{let z=t;t=n;try{return fn()}finally{t=z}}};
for(const [key,names] of [
 ['BuptShaheTeachingDetail',['公共教学楼','教学实验综合楼 · N','智慧教学楼']],
 ['BuptShaheCivicDetail',['学生活动中心','学生餐厅','教工餐厅','综合办公楼','风味餐厅']],
 ['BuptShaheFieldDetail',['工程实验楼']],
])for(const n of names){const before=total;a(W[key](by(n),api),n+' ignored');a(total-before>50,n+' missing mesh');}
for(const key of ['BuptShaheCivicDetail','BuptShaheFieldDetail']){
 const R=W[key].grounds??W[key].landscape;const before=total;R(c,api);a(total-before>12,key+' landscape missing');
}
a(W.BuptShahePhoto.dormModel(by('雁南园'),api));
a(!W.BuptShahePhoto.dormModel(by('雁北园'),api),'other dorm identified without evidence');
const materialHits={};const near={...api,flat:(x,y,z,w,d,c)=>{p(x,y,z,w,d);if(t===11){a(!W.BuptLakeStructure.inPool(x-w/2,z)&&!W.BuptLakeStructure.inPool(x+w/2,z));}materialHits[t]=(materialHits[t]||0)+1;}};
W.BuptShahePhoto.ground(near);
a(materialHits[11]>250&&materialHits[12]>500,'missing close-look geometry');
W.BuptLakeStructure('shahe',api);a(water>8,'missing lake surface');
const waterPaths=c.paths.filter(p=>p.type==='water');
a(waterPaths.some(p=>p.x<0)&&waterPaths.some(p=>p.x>0)&&waterPaths.every(p=>p.lakeMapOnly),'collision and map do not match revised shoreline');
const westArea=waterPaths.filter(p=>p.x<0).reduce((x,p)=>x+p.w*p.d,0);
const eastArea=waterPaths.filter(p=>p.x>0).reduce((x,p)=>x+p.w*p.d,0);
a(Math.abs(westArea-eastArea)>.04*Math.max(westArea,eastArea),'identical lakes');
for(const e of W.BuptStructureGuide.shahe)a(c.spots.some(s=>s.name===e.spot),e.spot+' missing guide destination');
console.log('Shahe ground, field and architecture sources: '+total+' finite primitives; unequal lakes and signed layout validated');
