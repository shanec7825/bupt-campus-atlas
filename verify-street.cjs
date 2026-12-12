const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={window:{},document:{getElementById:()=>({getContext:()=>({})})}};
vm.createContext(ctx);
for(const name of ['shahe','haidian','shahe-detail','haidian-detail','haidian-precinct','architecture','building-audit','library-structure','gate-structure','track-structure','landscape-structure','shahe-teaching-detail','shahe-civic-detail','shahe-field-detail','shahe-photo-material']){
  vm.runInContext(fs.readFileSync('dist/'+name+'.js','utf8'),ctx);
}
const script=fs.readFileSync('dist/atlas.js','utf8').split('world.onpointerdown=')[0];
vm.runInContext(script,ctx);
const result=vm.runInContext(`
  const results=[];
  for(const id of ['shahe','haidian']){
    campusID=id;campus=cs[id];
    software={};compileScene();
    const materials=[...new Set(cpuScene.filter(f=>f.material>0).map(f=>f.material))];
    const cpuCount=count, curb=cpuScene.filter(f=>f.lod?.curb).length;
    const allFinite=cpuScene.every(f=>f.p.every(v=>v.every(Number.isFinite)));
    let step=0, primitives=0;const pass=()=>{};
    software = {clearRect:pass,beginPath:pass, closePath:pass, moveTo:(...v)=>{if(!v.every(Number.isFinite))throw Error('invalid screen coordinate');step++},lineTo:pass,fill:()=>primitives++,save:pass,restore:pass,clip:pass,stroke:pass,createLinearGradient:()=>({addColorStop:pass})};
    const [x,z,a]=campus.spawn, sy=Math.sin(a*rad), cy=Math.cos(a*rad);
    camera={x,z,y:1.68,side:[cy,0,sy],front:[sy,0,-cy],up:[0,1,0],F:1.12,aspect:16/9};lastCpu='';
    cpuRender(1280,720);
    software=null;
    let gpuLength=0, finite=true;
    gl={bindBuffer:pass,bufferData:(_,v)=>{gpuLength=v.length;finite=v.every(Number.isFinite)}};
    compileScene();
    gl=null;
    results.push({id,materials,cpuCount,gpuLength,count,curb,step,primitives,finite,allFinite});
  }
  results
`,ctx);
for(const r of result){
  for(const m of (r.id==='shahe'?[1,2,3,4,5,11,12]:[1,2,3,4,5]))assert(r.materials.includes(m),r.id+' missing material '+m);
  assert(r.allFinite&&r.finite&&r.gpuLength===r.count*7&&r.curb>100&&r.step>500&&r.primitives>100&&r.cpuCount>=r.count);
  console.log(r.id+': '+r.count/3+' GPU triangles, '+r.curb+' curb faces, '+r.primitives+' first-person Canvas fills, material stride verified');
}
