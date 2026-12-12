const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={window:{}};vm.createContext(ctx);
const check=p=>{assert(Array.isArray(p)&&p.length===3&&p.every(Number.isFinite),'invalid vertex')};
for(const [campus,key] of [['shahe','ShaheDetail'],['haidian','HaidianDetail']]){
 for(const f of [campus,campus+'-detail'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf-8'),ctx);
 const a=ctx.window.CAMPUSES[campus], model=ctx.window[key];assert.equal(typeof model,'function');
 let qty=0;let report=[];
 for(const b of a.buildings){
  const before=qty;
  function call(args,n){assert(args.slice(0,n).every(Number.isFinite));qty++;}
  const api={box:(...args)=>call(args,6),flat:(...args)=>call(args,5),drum:(...args)=>call(args,6),crown:(...args)=>call(args,5),
    quad:(u,v,w,x)=>{for(const p of [u,v,w,x])check(p);qty++},tri:(u,v,w)=>{for(const p of [u,v,w])check(p);qty++},
    shade:(c,t)=>Array.isArray(c)?c:[.4,.5,.6],noise:(a,b)=>{const t=Math.sin(a*17.19+b*72.31)*43683.631;return t-Math.floor(t)}};
  if(model(b,api)){if(b.name) assert(qty>before,b.name+' is missing geometry');if(qty>before)report.push(b.name||b.type)}
 }
 assert(report.length>=2,campus+' needs at least two detailed models');
 assert(model.sources?.some(o=>o.url.includes('bupt.edu.cn')),campus+' source credit');
 console.log(campus+': '+report.length+' rebuilt landmarks, '+qty+' primitives: '+report.join('、'));
}
