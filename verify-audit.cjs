const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const c=vm.createContext({window:{}});
for(const f of ['shahe','haidian','architecture','building-audit'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),c);
const ctx=c.window;
for(const [id,cp] of Object.entries(ctx.CAMPUSES)){
 const rows=ctx.BuptEvidenceRows(id,cp);
 a.equal(rows.filter(r=>r.b).length,cp.buildings.length);
 a.equal(new Set(rows.filter(r=>r.b).map(x=>x.idHint)).size,cp.buildings.length);
 for(const r of rows){if(r.stage==='unknown')a.equal(r.url,null);if(r.stage==='matched'||r.stage==='plan')a.match(r.url,/^https:/)}
 let rebuilt=0;
 for(const b of cp.buildings){
  let primitives=0;
  const check=(args,n)=>{a(args.slice(0,n).every(Number.isFinite));primitives++};
  const verts=(args,n)=>{a(args.slice(0,n).every(v=>v.length===3&&v.every(Number.isFinite)));primitives++};
  const api={box:(...args)=>check(args,6),flat:(...args)=>check(args,5),quad:(...args)=>verts(args,4),tri:(...args)=>verts(args,3),noise:()=>.45,shade:c=>c};
  if(ctx.BuptArchitecture(id,b,api)){a(primitives>35,b.name);rebuilt++;}
 }
 a(rebuilt>=5);
 if(id==='shahe'){
  const st=(n)=>cp.buildings.find(b=>b.name===n);
  a(cp.paths.filter(p=>p.type==='water').every(p=>p.z>100),'lake belongs south of teaching complex');
  a(st('智慧教学楼').x>st('教学实验综合楼 · N').x);
  a(st('沙河校区图书馆').z<0&&st('公共教学楼').x<0&&st('公共教学楼').z>0);
  a.equal(cp.buildings.filter(b=>b.name?.startsWith('公共教学楼')).length,1);
 }
 console.log(id,rows.length,'audit rows;',rebuilt,'new geometry blocks; verified classifications');
}
