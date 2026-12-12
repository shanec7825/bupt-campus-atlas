// Independent of a browser. Shader replay and wall-clock readings are
// deliberately not inferred from these geometry and state invariants.
const a=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
require('./dist/windfield-botany.js');
const b=globalThis.BuptBotany;
const park=require('./dist/shahe-wind-park.js');
const sha=x=>createHash('sha256').update(x).digest('hex');
const present=fs.readFileSync('dist/index.html','utf8');
a(present.indexOf('windfield-botany.js?')>=0&&present.indexOf('windfield-botany.js?')<present.indexOf('atlas.js?'));
const hashes=[];
for(const variant of ['autumn','winter','original','autumn']){
 const pixels=b.makeAtlas(variant);a(pixels instanceof Uint8Array);
 a.equal(pixels.length,1024*1024*4);
 hashes.push(sha(pixels));
 for(let tile=0;tile<16;tile++){
  let count=0,margin=0;
  const x0=(tile%4)*256,y0=(tile>>2)*256;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const i=((y0+y)*1024+x0+x)*4;
   if(pixels[i+3]===255){count++;if(x<3||y<3||x>252||y>252)margin++}
   else a.equal(pixels[i]|pixels[i+1]|pixels[i+2]|pixels[i+3],0);
  }
  a(count>400&&count<64000,'empty or opaque tile '+tile+' '+count);
  a.equal(margin,0,'tight border '+tile);
 }
}
a.equal(hashes[0],hashes[3],'changing seasons must restore the original atlas');
a.equal(new Set(hashes).size,3);
let active=0,bound=null,slot,releases=0,uploads=0,m=0,polys=0;
const gl={
 TEXTURE0:0x84c0,TEXTURE3:0x84c3,TRIANGLES:4,
 createTexture(){return {}},deleteTexture(){releases++},
 activeTexture(n){active=n},bindTexture(_,v){bound=v},texParameteri(){},
 texImage2D(...args){a.equal(active,0x84c3);a(bound);a.equal(args[8].length,4194304);uploads++},
 generateMipmap(){},uniform1i(name,n){slot=[name,n]}
};
const init={
 gl,variant:'autumn',mat:(material,fn)=>{m=material;fn()},
 lowPoly:(q,uv)=>{
  polys++;a.equal(q.length,4);a.equal(uv.length,4);
  a(q.flat().every(Number.isFinite));a(m>=64&&m<=67);
  for(const [u,v,l] of uv)a(u>.001&&v>.001&&u<.999&&v<.999&&l>.05);
 },noise:()=>.5,branch:()=>{}
};
let p=b.make(init);a(p);a.equal(uploads,1);a.equal(active,gl.TEXTURE0);a.equal(bound,null);
a(!b.bind(gl,x=>x,'haidian'));a(b.bind(gl,x=>x,'shahe'));a.deepEqual(slot,['herbarium',3]);
b.release(gl);a.equal(active,gl.TEXTURE0);a.equal(bound,null);
b.make(init);a.equal(uploads,1);
b.make({...init,variant:'winter'});a.equal(releases,1);a.equal(uploads,2);
for(const winter of [false,true]){
 p=b.make({...init,variant:winter?'winter':'autumn'});
 p.crown({x:2,z:334,s:1.33,birch:true},17,winter?null:'#936f46','#876');
 p.spray(13,66,1,.2,402,2,1.7,.3);
}
a(polys>25);a.equal(b.make({...init,gl:{}}),null);
a.equal(b.make({...init,gl:{...gl,texImage2D(){throw Error('limited GPU')}}}),null);
// A real canvas isn't needed to check the five mip sizes and reuse.
globalThis.document={createElement:()=>({
 getContext(){return {
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData:buf=>{a(buf.data.some(v=>v>120));this.pixels=buf.data}
 }}
})};
const soft=[];
const canvas=b.make({...init,gl:null,soft:{drawImage(){}},leaf:(...args)=>soft.push(args)});
a(canvas);canvas.crown({x:4,z:371,s:1.44,birch:true},4,'#af5f31','#765');
a(soft.some(v=>v[9]===47&&v[8]===329),'mature tree requires a far crown');
a(soft.some(v=>v[8]===47),'mature tree requires its branch sprays too');
for(const [w,side] of [[8,16],[26,32],[65,64],[106,128],[183,256]]){
 const tile=b.stamp(0,12,false,w);a.equal(tile.width,side);a.equal(tile.height,side);
 a.equal(tile.pixels.length,4*side*side);a.equal(tile,b.stamp(0,15,false,w));
 a.notEqual(tile,b.stamp(0,189,true,w));
}
delete globalThis.document;
// Make indexed groups in front of, beside and behind nine cameras. Every
// potentially visible triangle must survive camera and sunlight batching.
const v=[];
for(let i=0;i<99;i++){
 const x=(i%11-5)*35,z=(Math.floor(i/11)-4)*35;
 for(let j=0;j<354;j++)for(let k=0;k<3;k++){
  const a=j+k*2;
  v.push(x+Math.sin(a)*3,Math.cos(a)*4+4,z+Math.cos(a)*3,1,1,1,i===98?73:1);
 }
}
const arr=new Float32Array(v),batches=b.viewBatches(arr,'shahe');a(batches.length);
a.equal(b.viewBatches(arr,'haidian'),null);
let tested=0,skipped=0;
for(let step=0;step<9;step++){
 const yaw=step*Math.PI*.21,side=[Math.cos(yaw),0,Math.sin(yaw)],front=[Math.sin(yaw),0,-Math.cos(yaw)];
 const camera={x:7,y:2,z:-12,side,front,up:[0,1,0],F:1.21,aspect:step%2?.67:1.61};
 for(const shadow of [false,true]){
  const mask=new Uint8Array(v.length/7);
  let prevEnd=0;
  gl.drawArrays=(m,start,n)=>{
   a.equal(m,gl.TRIANGLES);a(start>=prevEnd&&n>0&&start+n<=mask.length);
   a.equal(start%3,0);a.equal(n%3,0);mask.fill(1,start,start+n);prevEnd=start+n;
  };
  const rx=step*4-21,rz=step*7-15,sh=step%2?.63:-1.36;
  if(shadow)b.renderShadow(gl,batches,rx,rz,102,sh,-.69);
  else b.renderView(gl,batches,camera);
  for(let i=0;i<arr.length;i+=7){
   const x=arr[i],y=arr[i+1],z=arr[i+2];
   const h=(x-camera.x)*front[0]+(z-camera.z)*front[2];
   const w=(x-camera.x)*side[0]+(z-camera.z)*side[2];
   const visible=shadow?Math.abs(x+y*sh-rx)<=51&&Math.abs(z-y*.69-rz)<=51:
    arr[i+6]===73||Math.abs(w)*camera.F<=camera.aspect*h&&Math.abs(y-camera.y)*camera.F<=h;
   if(visible){a.equal(mask[i/7],1,'a visible corner was rejected');tested++}
   else if(!mask[i/7])skipped++;
  }
 }
}
a(tested>100000&&skipped>100000);
a(!park.blocked(-116,407)&&park.height(-116,407)===0);
a.equal(typeof park.atmosphere,'function');
console.log('Windfield: 16 atlas tiles × 3 seasons; GL allocation/release/fallback; '+tested+' in-view corners kept, '+skipped+' off-screen corners skipped.');
