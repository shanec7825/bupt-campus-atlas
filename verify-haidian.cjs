// Exercise the live app's physical collision, camera, controls and compiler.
// No browser, photos or network are required for this regression pass.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const pass=()=>{};
const ctx2=new Proxy({}, {get:(obj,k)=>obj[k]??pass});
const ui=new Map(),buttons={};
const element=()=>({getContext:()=>ctx2,clientWidth:1280,clientHeight:720,width:1280,height:720,
 dataset:{},style:{setProperty:pass},classList:{remove:pass,add:pass,toggle:pass},append:pass,
 replaceChildren(...children){this.children=children},querySelector(){return element()},setAttribute:pass,
 setPointerCapture:pass,addEventListener:pass});
const getElementById=k=>{if(!ui.has(k))ui.set(k,element());return ui.get(k)};
let calls=0;
const trace=new Proxy({getUniformLocation:(_,key)=>key,drawArrays(){calls++}},
 {get:(obj,k)=>obj[k]??pass});
const c=vm.createContext({window:{devicePixelRatio:1,addEventListener(name,fn){buttons[name]=fn}},
 document:{getElementById,querySelectorAll:()=>[],createElement:element,createTextNode:s=>s,body:element()},
 performance:{now:()=>0},matchMedia:()=>({matches:false}),requestAnimationFrame:pass,
 HTMLButtonElement:class {},assert,trace,console});
const evaluate=src=>vm.runInContext(src,c);
for(const [,name] of fs.readFileSync('dist/index.html','utf8').matchAll(/src="(.*?\.js)\?/g)){
 const script=fs.readFileSync('dist/'+name,'utf8');
 if(name!=='atlas.js')evaluate(script);
 else evaluate(script.split('initGL();if(')[0]);
}
// Compiling with neither renderer still generates real meshes, the building
// footprints and all fixture bounds. verify-street.cjs covers both full buffers.
evaluate("select('haidian'); gl=trace; render()");
assert(evaluate("camera.F>0&&vertexCount>0"));
const run=s=>evaluate(s),act=(id)=>getElementById(id).onclick();
const points=run('campus.spots');
for(const [i,o] of points.entries()){
 getElementById('spotList').children[i].onclick();
 assert(run('allowed(...pos)'),o.name+' blocked on arrival');
 assert(run('inspectedSpot===campus.spots['+i+']'));
 assert(run('view==="street"&&touring&&Number.isFinite(yaw)&&Number.isFinite(pitch)'));
 for(const [w,h] of [[1366,768],[390,844]]){
  const canvas=getElementById('world');
  canvas.clientWidth=w;canvas.clientHeight=h;
  run('render()');
  assert(run('[camera.F,camera.aspect,...camera.front,...camera.up,...camera.side].every(Number.isFinite)'));
 }
}
act('reset');
const key=(k,on)=>buttons[on?'keydown':'keyup']({key:k,preventDefault:pass});
key('w',true);
run('for(let t=0;t<150;t++)frame(last+80)'); // Walk through both rows of the gate
assert(run('pos[0]>-202&&Math.abs(pos[1])<.001'));
act('ride');
run('for(let t=0;t<200;t++)frame(last+90)'); // The inscription must block the bicycle
key('w',false);
assert(run('pos[0]<-86.55&&pos[0]>-87.5'));
act('ride');
act('overlook');assert.equal(run('view'),'air');act('overlook');
assert.equal(run('view'),'street');
const ok=(x,z)=>run('allowed('+x+','+z+')');
for(const [x,z] of [[-212.6,4.93],[-216.11,4.48],[-83,0],[-86.4,0],
 [76.5,-184.15],[85.16,-188.69],[55.9,-173.19],[33.85,-185.59],[65,0],[-91.52,48.81],
 [23.464,-332.814],[19.58,-313.38],[27.964,-185.146],[42.32,-185.59],[213.23,-301.56],[227.38-4.97,-301.46],
 [322.42,-158.112],[322.42,-148.97],[318.4,-140.684],[298,-137],[201+15.545,-28-1.344],[201-18.63,-37.35]]){
 assert(!ok(x,z),'missing solid at '+[x,z]);
}
for(const q of run("campus.paths.filter(p=>p.type==='basketball')")){
 assert(ok(q.x,q.z));
 for(const s of [-1,1])assert(!ok(q.x,q.z+s*15.904),'missing hoop stand');
}
const routes=[
 [[87,-25],[87,-51],[83,-52],[83,-62.76]],
 [[87,25],[87,43],[83,43],[83,62],[83,74.26]],
 [[0,-144],[0,-51],[0,0],[0,43],[0,129]],
 [[162,43],[162,-51],[162,-144],[162,-238]],
 [[182,-269],[182,-238],[206.68,-238],[206.68,-244.12],[207.4,-249.23],[207.4,-252.02]],
 [[205.26,-238],[205.26,-246.42],[205.86,-250.12]],
 [[208.14,-238],[208.14,-246.42],[208.4,-250.12]],
 [[182,-238],[182,-216],[192.5,-216],[192.5,-166],[262,-166]],
 [[162,-216],[213.5,-216],[213.5,-166],[234.5,-166],[234.5,-216],[262,-216]],
 [[162,-191],[262,-191]],
 [[162,-144],[162,-238],[182,-238],[256.52,-237.77],[262,-238],[262,-144]],
 [[182,-238],[182,-290]],
 [[339.74,-144.16],[321,-144],[293,-144],[162,-144]],
 [[-228,0],[-191.9,0],[-93,0],[-89,-5.2],[-83,-5.2],[-83,-55],[-83,-78]],
 [[-93,0],[-89,5.2],[-83,5.2],[-83,41],[-83,64]],
 [[-83,-5.2],[-77,-5.2],[-72,0],[0,0],[43.7,1],[55,1],[55,-9.3],[74.62,-9.3],[74.62,2.1],[98,2]],
 [[0,0],[0,-158],[33.85,-158],[33.85,-165.42],[33.85,-183.9],[33.85,-165.42],
  [33.85,-158],[64.5,-158],[64.5,-186],[64.5,-190],[82.1,-190],[86.7,-190]],
 [[0,-158],[0,-330.31],[16.56,-330.31],[16.56,-325],[23.71,-325]],
 [[162,-51],[201,-51],[201,-28.7]],
 [[162,43],[182.827,43],[182.827,18.71]],
 [[0,-144],[162,-144],[162,-299],[186,-299],[186,-293.6],[227.38,-293.6],[227.38,-301.84]],
 [[162,-144],[209,-144],[209,-51],[209.36,-51],[209.36,-29.8]]
];
let steps=0;
c.routes=routes;
steps=run(`(()=>{
 let n=0;
 for(const route of routes)for(let i=1;i<route.length;i++){
  const [a,b]=route[i-1],[x,z]=route[i],N=Math.ceil(Math.hypot(x-a,z-b)*4);
  for(let j=0;j<=N;j++){
   const X=a+(x-a)*j/N,Z=b+(z-b)*j/N;
   assert(allowed(X,Z),'route is blocked at '+[X,Z]);n++;
  }
 }
 // Follow the S-shaped brick ribbon edge to edge, and reach every
 // entrance without crossing another residence, screen or tree root.
 const garden=window.BuptHaidianPrecinct;
 for(let i=0;i<=1000;i++){
  const x=-7.081-.151213*i,z=garden.walkZ(x);
  for(const k of [-1,0,1]){
   assert(allowed(x,z+k*1.24)&&garden.paving(x,z+k*1.24),'garden path '+[x,z]);
   for(const t of campus.trees)if(t.residenceTree)
    assert(Math.hypot(x-t.x,z+k*1.24-t.z)>.461,'tree in path '+[x,z]);
   n++;
  }
 }
 for(const x of [-43,-122])for(let i=0;i<=480;i++){
  const z=-227.51-i*.0999;
  assert(allowed(x,z)&&garden.paving(x,z),'garden door '+[x,z]);n++;
 }
 assert(!allowed(-30.62,-256.84),'display plinth should be solid');
 // The clock and tablet wall leave the south walk and rear lane open.
 for(const z of [-182.16,-188.61])for(let i=0;i<340;i++){
  assert(allowed(10.32+i*.124,z),'clock walk '+z+' at '+i);n++;
 }
 return n;
})()`);
// Read the actual inlays along the westward sight line, verifying all rows,
// spaces and the H–O–U shown in VI 1060. A dot-group is one course.
const code=Array.from(run("campus.paths.filter(p=>p.type==='inlay'&&p.x>-190&&p.x< -95&&Math.abs(p.z)<3)"));
const alpha={'.-..':'L','-.--':'Y','---':'O','....':'H','..-':'U','-..':'D','.':'E','-...':'B','-..-':'X','.---':'J','..':'I','-.':'N','--.':'G','--.-':'Q'};
assert.equal(code.length,59);
let old=Infinity,glyph='',msg='';
const courses=new Map();
for(const p of code){
 assert.equal(p.w,.50);assert(p.d===.5||p.d===5.5);
 if(!courses.has(p.x))courses.set(p.x,[]);
 courses.get(p.x).push(p);
}
assert.equal(courses.get(-104.25).length,4);
for(const [x,row] of courses){
 assert.equal(row.reduce((z,p)=>z+p.z,0),0,'off-center inlay');
 if(glyph&&old-x>=2){
  assert(alpha[glyph]);msg+=alpha[glyph];glyph='';
  if(old-x>=3)msg+=' ';
 }
 if(row[0].d>1)assert.equal(row.length,1);
 glyph+=row.map(o=>o.d>1?'-':'.').join('');
 old=x;
}
assert.equal(msg+alpha[glyph],'HOU DE BO XUE JING YE LE QUN');
assert(points.some(o=>o.name==='路边读码'&&o.source.endsWith('/1695.htm')));
assert(!ok(-102.64,7.62),'roadside interpretation panel must not be walkable');
const row=run('campus.streetTrees');
const dining=points.find(p=>p.name==='学生食堂');
assert(dining&&dining.source.endsWith('/1490.htm'));
assert(run("campus.sources.some(s=>s.url.endsWith('/1557.htm'))"),'west entrance evidence');
assert(run("campus.paths.some(p=>p.type==='walk'&&p.x===206.68&&p.w>=4&&p.z+p.d/2>=-241.5&&p.z-p.d/2<=-251.3)"));
assert(row.every(t=>t.z>-240||Math.abs(t.x-206.68)>2.62),'trees must not sit in the spur');
assert(row.length>=22&&row.every(o=>o.tint&&Math.abs(o.z+238)>4.1));
for(const t of row)assert(run('campus.buildings.every(o=>Math.abs(o.x-'+t.x+')>o.w/2+1||Math.abs(o.z-('+t.z+'))>o.d/2+1)'));
for(const name of ['学生食堂','学苑风味餐厅','综合食堂']){
 assert.equal(run('window.BuptEvidence.haidian["'+name+'"].stage'),'map');
}
// Coexist with older revisions of atlas.js that lack the elevation hook.
if(run('typeof tryFootstep==="function"&&typeof walkSurface==="function"')){
 for(const [name,x,z,a,b,d,v,h] of [
 ['学三公寓',-122,-227,0,-1,3.53,.72,.438],
 ['学四公寓',-43,-227,0,-1,3.53,.72,.438],
 ['学五公寓',-122,-276,0,1,3.53,.72,.438],
 ['学八公寓',-43,-276,0,1,3.53,.72,.438],
 ['科学会堂北门',201,-28,0,-1,5,.73,.743],
 ['科学会堂南门',182.827,18,0,1,2.3,.71,.218],
 ['学生活动中心',24.5,-325,-1,0,4.56,.76,.463],
  ['教一',83,-63.5,0,1,4,.56,.461],
  ['教二',83,76.5,0,-1,5.5,2.3,.797],
  ['教三',-85.52,69.5,0,-1,3.24,.66,.453],
  ['教四',-83,-83.5,0,1,3.2,.55,.613],
  ['学生食堂',207.4,-253,0,1,2.9,.64,.310],
  ['图书馆',87.5,-190,-1,0,6.22,.6,.42]]){
   const approach="pos=["+(x+a*d)+","+(z+b*d)+"];view='street';";
   const start=run(approach+"mode='walk';render();camera.y");
   for(const gait of ['walk','ride']){
    run(approach+'mode="'+gait+'"');
    let stopped=false;
    for(let i=0;i<=100;i++){
     const k=d-(d-v)*i/100;
     c.nextXHd=x+a*k;c.nextZHd=z+b*k;
     if(!run("tryFootstep(nextXHd,nextZHd)")){stopped=true;break}
    }
    assert.equal(stopped,gait==='ride',name+' '+gait);
    if(gait==='walk')assert(Math.abs(run("render();camera.y")-start-h)<1e-5,name+' eye height');
    else assert.equal(run('walkSurface(...pos)'),0,name+' bike on steps');
   }
  }
}
assert(calls>350);
console.log(points.length+' Haidian destinations × 2 aspect ratios; '+steps+' route samples, '+calls+' rendered control frames; cones, pillars, planters, Morse strip, civic entrances and navigation passed');
