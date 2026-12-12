const fs = require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const ctx={window:{}};vm.createContext(ctx);
for(const k of ['shahe','haidian','library-structure','gate-structure','landscape-structure','shahe-teaching-detail','shahe-civic-detail','shahe-field-detail','shahe-photo-material'].filter(k=>fs.existsSync('dist/'+k+'.js'))) vm.runInContext(fs.readFileSync('dist/'+k+'.js','utf8'),ctx);
const c=ctx.window.CAMPUSES;assert(c.shahe&&c.haidian);
for(const [id,a] of Object.entries(c)){
 assert(a.sources.length>=1&&a.spots.length>=4&&a.buildings.length>=8&&a.paths.length>=6);
 const [l,t,r,b]=a.bounds;
 for(const [label,x,z] of [['spawn',...a.spawn],...a.spots.map(o=>[o.name,o.x,o.z])]){
  assert(!a.paths.some(o=>o.type==='water'&&Math.abs(x-o.x)<o.w/2+.16&&Math.abs(z-o.z)<o.d/2+.16),label+' inside water');
  assert(x>=l+1&&x<=r-1&&z>=t+1&&z<=b-1,label+' outside bounds');
  assert(!a.buildings.some(o=>ctx.window.BuptLibraryStructure?.blocks?.(id,o,x,z)??(id==='shahe'?(ctx.window.BuptShaheTeachingDetail?.blocks?.(o,x,z)??ctx.window.BuptShaheCivicDetail?.blocks?.(o,x,z)):null)??(o.type!=='gate'&&Math.abs(x-o.x)<o.w/2+.43&&Math.abs(z-o.z)<o.d/2+.43)),label+' inside building');
 }
 for(const b of a.buildings)assert(['x','z','w','d','h'].every(k=>Number.isFinite(b[k]))&&b.w>0&&b.d>0&&b.h>0);
 assert(a.sources.every(o=>o.url.startsWith('https://')));
 const width=(r-l),height=(b-t), res=5, NX=Math.ceil(width/res), NZ=Math.ceil(height/res);
 const block=(x,z)=>a.paths.some(o=>o.type==='water'&&Math.abs(x-o.x)<o.w/2+.16&&Math.abs(z-o.z)<o.d/2+.16)||ctx.window.BuptGateStructure?.blocked?.(id,x,z)||a.buildings.some(o=>ctx.window.BuptLibraryStructure?.blocks?.(id,o,x,z)??(id==='shahe'?(ctx.window.BuptShaheTeachingDetail?.blocks?.(o,x,z)??ctx.window.BuptShaheCivicDetail?.blocks?.(o,x,z)):null)??(o.type!=='gate'&&Math.abs(x-o.x)<o.w/2+.6&&Math.abs(z-o.z)<o.d/2+.6));
 const empty=[];for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)if(!block(l+(i+.5)*res,t+(j+.5)*res))empty.push(j*NX+i);
 const unused=new Set(empty), seen=new Set();const cell=(x,z)=>Math.floor((z-t)/res)*NX+Math.floor((x-l)/res);
 let frontier=[cell(...a.spawn)];while(frontier.length){let p=frontier.pop();if(!unused.has(p))continue;unused.delete(p);seen.add(p);frontier.push(...[p-NX,p+NX]);if(p%NX)frontier.push(p-1);if(p%NX<NX-1)frontier.push(p+1)}
 for(const o of a.spots){const n=cell(o.x,o.z);assert([n,n+1,n-1,n+NX,n-NX].some(p=>seen.has(p)),o.name+' route disconnected')}
 console.log(id+': '+a.buildings.length+' buildings, '+a.spots.length+' destinations, '+a.sources.length+' sources; map/collision checks passed');
}
