const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const c=vm.createContext({window:{}});
const renderers=['library-structure','gate-structure','track-structure','landscape-structure'];
for(const n of ['shahe','haidian',...renderers,'shahe-photo-material','structure-guide'])vm.runInContext(fs.readFileSync('dist/'+n+'.js','utf8'),c);
const w=c.window, check=(v)=>assert(v.every(Number.isFinite),'invalid geometry coordinate');
for(const [id,campus] of Object.entries(w.CAMPUSES)){
 const view=w.BuptStructureGuide[id];assert(view.length>=4);
 for(const q of view){
  assert(campus.spots.some(s=>s.name===q.spot),q.spot+' is not a model standpoint');
  assert((q.parts.length>0||q.kind.startsWith('新补实拍'))&&q.parts.every(p=>/^https:\/\//.test(p[1])));
 }
 let out=0;
 const prim=(...v)=>{check(v);out++}, ps=(...v)=>{for(const x of v)check(x);out++};
 const api={
  box:(x,y,z,l,h,d)=>{assert(l>0&&h>0&&d>0);prim(x,y,z,l,h,d)},
  flat:(x,y,z,l,d)=>{assert(l>0&&d>0);prim(x,y,z,l,d)},slab:(x,y,z,l,d)=>{assert(l>0&&d>0);prim(x,y,z,l,d)},
  quad:(a,b,c,d)=>ps(a,b,c,d),tri:(a,b,c)=>ps(a,b,c),
  drum:(x,z,r,t,y,h)=>{assert(r>0&&t>0&&h>0);prim(x,z,r,t,y,h)},
  crown:(x,y,z,r,h)=>prim(x,y,z,r,h),
  shade:(c)=>c,noise:(a,b)=>{const s=Math.sin(a*17.19+b*72.31)*43683.631;return s-Math.floor(s)}
 };
 const before=out;w.BuptTrackStructure(id,campus,api);assert(out-before>100,'track needs dedicated surface and lanes');const track=out-before;
 const lib=campus.buildings.find(b=>b.name===(id==='shahe'?'沙河校区图书馆':'图书馆'));
 const old=out;assert(w.BuptLibraryStructure(id,lib,api),id+' library was not built');assert(out-old>130,'library geometry missing');
 const g=out;let gates=0;
 for(const b of campus.buildings.filter(x=>x.type==='gate'))if(w.BuptGateStructure(id,b,api))gates++;
 assert(gates>=2&&out-g>150,id+' source gates missing');
 w.BuptLakeStructure(id,api);
 console.log(id+': '+track+' surface / stadium primitives, '+gates+' dedicated gate meshes; library and all original-reference links check');
}
