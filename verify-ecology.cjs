const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const index=fs.readFileSync('dist/index.html','utf8');
const ctx=vm.createContext({window:{}});
for(const [,name] of index.matchAll(/src="(.*?\.js)\?/g)){
 if(name==='atlas.js')break;
 vm.runInContext(fs.readFileSync('dist/'+name,'utf8'),ctx,{filename:name});
}
const {CAMPUSES:c,BuptCampusEcology:e,BuptWindPark:park}=ctx.window;
park.install(c.shahe);
for(const [id,campus] of Object.entries(c)){
 const counts={};
 for(const season of ['autumn','winter']){
  for(const soft of [false,true]){
   let calls=0;
   const safe=e.land(campus,id);
   const rows=e.geometry(campus,id,{soft,autumn:season==='autumn',winter:season==='winter',spray(...p){
    assert(p.every(Number.isFinite),'invalid plant geometry argument');calls++;
   }},{});
   assert(rows.length>20&&calls>=rows.length);
   for(const {x,z,w,group} of rows){
    assert([x,z,w].every(Number.isFinite));
    if(group!=='motto')assert(safe(x,z,w*.49+.06),id+' plant overlaps an existing path or structure');
    else assert.equal(season,'autumn');
   }
   counts[season+(soft?'Canvas':'GL')]=rows.length;
  }
 }
 const trees=campus.trees.filter(t=>t.noteTree);
 if(id==='shahe')assert(trees.length>0);
 const n=campus.trees.length;e.install(campus,id);assert.equal(campus.trees.length,n);
 for(const {x,z} of trees)assert(e.land(campus,id)(x,z,.48));
 console.log(id,counts,'planted trees',trees.length);
}
function flowers(season){
 const a=new Uint8ClampedArray(1024*1024*4); e.paint(a,1024,season);
 let opaque=0,petals=0;
 for(let y=768;y<1024;y++)for(let x=768;x<1024;x++){
  const i=(1024*y+x)*4;
  if(!a[i+3])continue;opaque++;
  if(a[i]>219&&a[i+1]>160&&a[i+2]<145||a[i+2]>130&&a[i+2]>a[i+1]*1.20)petals++;
 }
 return {opaque,petals};
}
const autumn=flowers('autumn'),winter=flowers('winter');
assert(autumn.opaque>20000&&winter.opaque>18000);
assert(autumn.petals>300&&winter.petals<autumn.petals*.35);
console.log('Seasonal atlas pixels',autumn,winter);
