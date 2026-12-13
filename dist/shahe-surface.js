/* Lightweight, local planar reflection. Uses the walking camera, not photographs.
   The east & west pools are coplanar at elevation .036. We reflect the eye and
   both vertical components of its basis, so a water fragment has the SAME UV
   in the reflected scene and the main pass. */
(()=>{
 'use strict';

 const fragment=shaderSource();
 const state={};
 const textureTarget=0x0de1;
 function visibleIndex(v,park=false){
  // Omit ground, water, rail shadows, and distant detail; reuse the position
  // buffer rather than retaining two copies of the complete campus in RAM.
  const idx=[];
  for(let j=0,i=0;j<v.length;j+=21,i+=3){
   const x=v[j],z=v[j+2],m=v[j+6];
   if(Math.max(v[j+1],v[j+8],v[j+15])<.15||m===7||m===11)continue;
   if(park){
    if(m!==59&&m!==67&&m!==73&&(Math.abs(x+115)>157||z<337||z>542))continue;
   }else if(Math.abs(x)>160||z<16||z>219)continue;
   idx.push(i,i+1,i+2);
  }
  return new Uint32Array(idx);
 }
 function prepare(gl,vertices,id){
  if(!gl.getExtension)return;
  state.count=state.parkCount=0;state.frameKey='';state.disabled=false;
  if(id!=='shahe'||!gl.getExtension('OES_element_index_uint'))return;
  try{
   const indices=visibleIndex(vertices);
   if(!state.elements)state.elements=gl.createBuffer();
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,state.elements);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
   state.count=indices.length;
   if(window.BuptWindPark){
    const silhouettes=visibleIndex(vertices,true);
    if(!state.parkElements)state.parkElements=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,state.parkElements);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,silhouettes,gl.STATIC_DRAW);
    state.parkCount=silhouettes.length;
   }
  }catch{state.disabled=true}
  finally{gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null)}
 }
 function target(gl,w,h){
  if(!state.fb){
   state.fb=gl.createFramebuffer();state.tex=gl.createTexture();state.depth=gl.createRenderbuffer();
   if(!(state.fb&&state.tex&&state.depth))throw Error('no target');
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,state.fb);
  if(state.w===w&&state.h===h)return;
  gl.bindTexture(textureTarget,state.tex);
  gl.texParameteri(textureTarget,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(textureTarget,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(textureTarget,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(textureTarget,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(textureTarget,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,textureTarget,state.tex,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,state.depth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,state.depth);
  gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('no complete target');
  state.w=w;state.h=h;
 }
 function beforeView(gl,u,id,cam,w,h,dusk){
  const {x,y,z,side,front,up,F,aspect}=cam;
  gl.uniform1f(u('hasLake'),0);
  gl.uniform2f(u('invView'),1/w,1/h);
  const park=z>300&&window.BuptWindPark;
  if(id!=='shahe'||state.disabled||y>24)return false;
  if(park?!state.parkCount||Math.abs(x+115)>107||z<352||z>512:
          !state.count||Math.abs(x)>106||z<78||z>201)return false;
  // Cull the entire off-screen target by testing the water rectangle against
  // the four view planes. In particular, the canteen looks *away* from the
  // lake even though a corner of the basin is in the eye's front half-plane.
  // Both basins lie within x = ±70 m, z = 139 ±24 m, at elevation .036 m.
  function out(a,b,c){
   if(park)return (-115-x)*a+(.036-y)*b+(432-z)*c+68*Math.abs(a)+34*Math.abs(c)<-.2;
   return -x*a+(.036-y)*b+(139-z)*c+70*Math.abs(a)+24*Math.abs(c)<-.2;
  }
  if(out(...front))return false;
  for(const sign of [-F,F]){
   if(out(front[0]*aspect+side[0]*sign,front[1]*aspect,front[2]*aspect+side[2]*sign)||
      out(front[0]+up[0]*sign,front[1]+up[1]*sign,front[2]+up[2]*sign))return false;
  }
  const scale=Math.min(1,500/Math.max(w,h)),a=Math.max(8,Math.round(w*scale)),b=Math.max(8,Math.round(h*scale));
  const key=[x,y,z,...front,F,w,h,dusk].join(':');
  if(key!==state.frameKey){
   try{
    target(gl,a,b);
    gl.bindTexture(textureTarget,null);
    gl.viewport(0,0,a,b);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(u('eye'),x,.072-y,z);
    gl.uniform3f(u('side'),...side);
    gl.uniform3f(u('front'),front[0],-front[1],front[2]);
    gl.uniform3f(u('up'),up[0],-up[1],up[2]);
    gl.uniform1f(u('focal'),F);
    gl.uniform1f(u('aspect'),aspect);
    gl.uniform1f(u('shaheScene'),1);gl.uniform1f(u('dusk'),dusk?1:0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,park?state.parkElements:state.elements);
    gl.drawElements(gl.TRIANGLES,park?state.parkCount:state.count,gl.UNSIGNED_INT,0);
    state.frameKey=key;
   }catch{state.disabled=true;return false}
   finally{
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
    gl.bindTexture(textureTarget,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    gl.viewport(0,0,w,h);
   }
  }
  gl.uniform1f(u('hasLake'),1);
  gl.bindTexture(textureTarget,state.tex);
  return true;
 }
 // When WebGL is unavailable, reproject visible shoreline proxies into a
 // much smaller Canvas. Reuse their cached leaf stamps; no second scene walk,
 // additional network requests or alternate campus state are needed.
 // Resample the reflected shore by water-plane world coordinates, not rows
 // of the viewport. Sharing the lawn's wrapped B/A noise for the two wave
 // bands means this adds no startup texture baking or depth buffer.
 let rippleCanvas,rippleFrame;
 function ripple(out,g,c,first,last,width,height,dusk,moving,w,h){
  if(!g.getImageData||!g.createImageData||!c.F||!c.front||!c.side||!c.up)return false;
  const {max,min,round,floor,ceil}=Math;
  const scale=min(1,(moving?233:870)/max(width,height));
  const W=max(2,round(scale*width)),H=max(2,round(scale*height));
  const start=max(0,floor(first*H/height)-1),end=min(H,ceil(last*H/height)+1);
  if(end<=start)return false;
  const sw=rippleCanvas??(rippleCanvas=document.createElement('canvas'));
  if(sw.width!==W||sw.height!==H){sw.width=W;sw.height=H;rippleFrame=null}
  const ink=sw.getContext('2d');
  if(!ink?.createImageData||!ink.putImageData)return false;
  let mirror;
  try{mirror=g.getImageData(0,0,w,h)?.data}catch{return false}
  if(!mirror||mirror.length<4*w*h)return false;
  const frame=rippleFrame??(rippleFrame=ink.createImageData(W,H));
  const data=frame.data,noise=meadow()[0];
  const park=c.z>300;
  const fx=w/W,fy=h/H,fl=H*.5*c.F;
  for(let j=start;j<end;j++){
   const v=(H*.5-j-.5)/fl,dy=c.front[1]+v*c.up[1];
   const depth=(.036-c.y)/min(-.0001,dy);
   if(depth>360||depth<.04){
    data.fill(0,j*W*4,(j+1)*W*4);
    continue;
   }
   const step=depth/fl,s=(.5-W*.5)*step;
   const dx=step*c.side[0],dz=step*c.side[2];
   let x=c.x+depth*(c.front[0]+v*c.up[0])+s*c.side[0];
   let z=c.z+depth*(c.front[2]+v*c.up[2])+s*c.side[2];
   const fres=1+dy/Math.sqrt(1+v*v),reflection=park?.343+.506*fres*fres:.29+.5*fres*fres*fres;
   const attenuation=(moving?.81:1)*min(1,max(.28,1.16-depth*.033));
   const sx=w*.0084*attenuation,sy=h*.0277*attenuation;
   const water=1-reflection;
   const y=(j+.5)*fy-.5;
   for(let i=0,q=j*W*4;i<W;i++,q+=4,x+=dx,z+=dz){
    const U=x*.93-z*.367,V=x*.367+z*.93;
    const a=(((floor(V*54)&511)<<9)+(floor(U*174+V*15)&511))<<2;
    const b=(((floor(U*38)&511)<<9)+(floor(V*26-U*14)&511))<<2;
    const wind=(noise[b+2]-125)*.0045;
    // A shorter cross-ripple softens the larger wind bands; sample the
    // higher frequency noise only once the eye has come to rest.
    const e=(((floor(U*319)&511)<<9)+(floor(V*177+U*54)&511))<<2;
    const fine=moving?0:(noise[e+3]-125)*.0034;
    const small=(noise[a+3]-125)*.0047+fine;
    const rill=(noise[a+2]-125)*.0055+(noise[b+3]-125)*.0027;
    const X=max(0,min(w-1.001,(i+.5)*fx-.5+sx*(wind+rill-small)));
    const Y=max(0,min(h-1.001,y+sy*(rill+small-wind)));
    const px=X|0,py=Y|0,o=(px+py*w)<<2,t=o+(w<<2);
    const a1=X-px,a0=1-a1,b1=Y-py,b0=1-b1;
    const l=a0*b0,r=a1*b0,u=a0*b1,d=a1*b1;
    const R=l*mirror[o]+r*mirror[o+4]+u*mirror[t]+d*mirror[t+4];
    const G=l*mirror[o+1]+r*mirror[o+5]+u*mirror[t+1]+d*mirror[t+5];
    const B=l*mirror[o+2]+r*mirror[o+6]+u*mirror[t+2]+d*mirror[t+6];
    const sun=max(0,rill+small-.39);
    const shine=attenuation*(wind*8+small*15+rill*18+fine*15+sun*sun*164*fres);
    // The fictional lake mirrors the same silver sky as the campus. Its
    // deeper water is cool ink, distinct from Shahe's green shallow basins.
    const glint=park?max(0,sun*1.26+.046)*fres:0;
    data[q]=water*((park?52:dusk?55:73)+wind*11)+R*reflection*.964+shine+glint*39;
    data[q+1]=water*((park?(dusk?68:85):dusk?77:100)+wind*17)+G*reflection*.987+shine+glint*30;
    data[q+2]=water*((park?(dusk?82:93):dusk?62:65)+wind*13)+B*reflection*(park?.976:dusk?.93:.845)+shine*(dusk?.8:1.03)+glint*19;
    data[q+3]=255;
   }
  }
  ink.putImageData(frame,0,0,0,start,W,end-start);
  out.drawImage(sw,0,start,W,end-start,0,start*height/H,width,(end-start)*height/H);
  return true;
 }
 let waterCanvas;
 function canvasLake(out,c,faces,ground,width,height,dusk,moving,tile){
  if(!document.createElement||typeof out.drawImage!=='function'||c.y>4)return;
  const park=!!(c.z>300&&window.BuptWindPark);
  if(park?Math.abs(c.x+115)>107||c.z<352||c.z>512:Math.abs(c.x)>106||c.z<79||c.z>198)return;
  const water=ground.filter(q=>q.raw.material===7&&park===(q.raw.z>300));
  if(!water.length)return;
  const k=Math.min(1,(moving?218:380)/Math.max(width,height));
  const w=Math.max(2,Math.round(k*width)),h=Math.max(2,Math.round(k*height));
  const tex=waterCanvas??(waterCanvas=document.createElement('canvas'));
  if(tex.width!==w||tex.height!==h){tex.width=w;tex.height=h}
  const g=tex.getContext('2d',{willReadFrequently:true});
  if(!g||typeof g.drawImage!=='function'||!g.createLinearGradient||!out.clip)return;
  const sky=g.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,dusk?'#e7ac7a':park?'#d1d3d2':'#9ec0d0');
  sky.addColorStop(.52,dusk?'#c29c83':park?'#b6c4cc':'#7ea4bb');
  sky.addColorStop(1,dusk?'#998579':park?'#899db0':'#779fb7');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  const a=c.front,b=c.side,u=c.up,half=w*.5,base=h*.5,f=base*c.F;
  let first=height,last=0;
  for(const q of water)for(const v of q.screen){first=Math.min(first,v[1]);last=Math.max(last,v[1])}
  first=Math.max(0,first);last=Math.min(height,last);
  if(last-first<2)return;
  for(const q of faces){
   const z=q.raw,m=z.material;
   if(park&&m===59){
    if(z.tall<2.1||z.extent<7.7)continue;
   }else if(m===37?(moving||q.d>16||z.tall<.04):(q.d<2||q.d>114))continue;
   if(q.leaf){
    // The moving main pass already omits every third far crown at
    // the lake. Do not cull the complementary two thirds here: that
    // would remove every reflected willow as soon as the viewer moves.
    if(m===18&&z.index%(moving?11:2))continue;
    if(moving&&m!==18&&(m===17?z.index%4:z.index%3))continue;
    const dx=z.x-c.x,dy=.072-z.y-c.y,dz=z.z-c.z;
    const d=dx*a[0]+dy*a[1]+dz*a[2];if(d<.25)continue;
    const t=f/d,x=half+(dx*b[0]+dz*b[2])*t,y=base-(dx*u[0]+dy*u[1]+dz*u[2])*t;
    const rx=z.extent*t*1.28,ry=z.tall*t*.62;
    if(y-ry>k*last||y+ry<k*first||rx<.22)continue;
    // At this resolution the full-resolution leaf image is much larger
    // than its footprint. Simple pigments avoid hundreds of readbacks.
    if(moving&&g.ellipse){
     const [r,gc,b1]=z.c;
     g.fillStyle='rgb('+(r*224|0)+','+(gc*222|0)+','+(b1*220|0)+')';
     if(m===18){
      // Preserve air between the hanging leaflets, even in a tiny image.
      g.fillRect(x-.42*rx,y-ry,Math.max(.38,.31*rx),1.62*ry);
      g.fillRect(x+.23*rx,y-.58*ry,Math.max(.38,.19*rx),1.45*ry);
     }else{
      g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.284);g.fill();
     }
    }else{
     const image=tile(q);if(image)g.drawImage(image,x-rx,y-ry,2*rx,2*ry);
    }
    continue;
   }
   if(!(park&&(m===59||m===60||m===61))&&m!==20&&m!==21&&m!==22&&m!==23&&m!==27&&m!==32&&m!==37&&!(m===10&&z.tall>1.9))continue;
   if(moving&&(m===10||m===22||m===27||z.extent<.5))continue;
   let n=0;
   g.beginPath();
   for(const v of z.p){
    const dx=v[0]-c.x,dy=.072-v[1]-c.y,dz=v[2]-c.z;
    const d=dx*a[0]+dy*a[1]+dz*a[2];
    if(d<.15)continue;
    const x=half+(dx*b[0]+dz*b[2])*f/d,y=base-(dx*u[0]+dy*u[1]+dz*u[2])*f/d;
    if(!n)g.moveTo(x,y);else g.lineTo(x,y);n++;
   }
   if(n<3)continue;
   const [r,gc,b1]=z.c;
   g.fillStyle=park&&m===59?'rgb('+(58+r*170|0)+','+(61+gc*175|0)+','+(69+b1*183|0)+')':'rgb('+(r*226|0)+','+(gc*228|0)+','+(b1*240|0)+')';g.fill();
  }
  // A single combined clip removes seams at the basin transects.
  out.save();
  try{
   out.beginPath();
   for(const q of water){
    out.moveTo(...q.screen[0]);
    for(let j=1;j<q.screen.length;j++)out.lineTo(...q.screen[j]);
    out.closePath();
   }
   out.clip();
   out.fillStyle=dusk?'#353f3e':'#314c4a';
   out.fillRect(0,first,width,last-first);
   if(!ripple(out,g,c,first,last,width,height,dusk,moving,w,h)){
    // Some embedded webviews disable pixel readback. Keep the reflection,
    // without the scanlines of a viewport-space sine sweep.
    out.globalAlpha=dusk?.55:.61;out.drawImage(tex,0,0,width,height);
   }
  }finally{out.restore()}
 }
 // World-space turf. R/G store blade luminance/height, B/A the growth
 // and thatch fields at two scales. Reuse one small periodic atlas and its
 // low-pass levels on both backends. No picture is sampled or shipped.
 let turf,grassCanvas,grassFrame;
 function meadow(){
  if(turf)return turf;
  const {sin,cos,floor,imul}=Math;
  let seed=731801;
  function rand(){seed=imul(seed,1664525)+1013904223|0;return (seed>>>0)*2.3283064365386963e-10}
  const bytes=new Uint8ClampedArray(512*512*4);
  for(let i=0;i<bytes.length;i+=4){
   bytes[i]=85+rand()*41;bytes[i+1]=rand()*51;
   bytes[i+2]=bytes[i+3]=126;
  }
  // Both fields wrap exactly. Never stretch phone-size pixels over an
  // entire field, or align a colour boundary to a ground mesh triangle.
  function octave(channel,period,gain){
   const field=new Float32Array(period*period);
   for(let i=0;i<field.length;i++)field[i]=(rand()-.5)*gain;
   for(let j=0;j<512;j++){
    const v=j*period/512,y=v|0,y1=period*((y+1)%period),y0=period*y,f=v-y,g=f*f*(3-2*f);
    let out=j*2048+channel;
    for(let i=0;i<512;i++,out+=4){
     const u=i*period/512,x=u|0,x1=(x+1)%period,r=u-x,t=r*r*(3-2*r);
     const a=field[y0+x]*(1-t)+field[y0+x1]*t,b=field[y1+x]*(1-t)+field[y1+x1]*t;
     bytes[out]+=a*(1-g)+b*g;
    }
   }
  }
  for(const [p,s] of [[4,145],[9,81],[17,55],[33,33],[58,21]])octave(2,p,s);
  for(const [p,s] of [[5,136],[14,78],[32,55],[93,48]])octave(3,p,s);
  // Small fans, not salt-and-pepper grain. Each fan has one wind direction
  // and a natural bend. Offset its dim root from the lit blade tip.
  for(let j=0;j<8700;j++){
   const X=rand()*512,Y=rand()*512;
   const facing=rand()*6.283+.9*bytes[((Y|0)*512+(X|0))*4+3]/255;
   const bend=(rand()-.48)*.67,base=63+rand()*62;
   for(let i=0;i<6;i++){
    const a=facing+rand()*2.74-1.37,u=cos(a),v=sin(a);
    const x=X+rand()*5,y=Y+rand()*5;
    const span=4+floor(rand()*9),rise=57+rand()*70;
    for(let k=0;k<span;k++){
     const t=k/span,q=bend*k*t;
     const U=floor(x+k*u-v*q),V=floor(y+k*v+u*q);
     const ix=((V&511)*512+(U&511))*4,shadow=(((V+1)&511)*512+((U+1)&511))*4;
     const bright=base+rise*t;
     bytes[shadow]*=.85+.10*t;
     bytes[ix]=.25*bytes[ix]+.75*bright;
     bytes[ix+1]=.23*bytes[ix+1]+173*t+17;
    }
   }
  }
  const mips=[new Uint8Array(bytes.buffer)];
  for(let w=256;w>=16;w>>=1){
   const src=mips[mips.length-1],out=new Uint8Array(w*w*4);
   for(let j=0;j<w;j++)for(let i=0;i<w*4;i++){
    const a=(j*w*2+(i>>2))*8+(i&3),b=a+w*8;
    out[j*w*4+i]=(src[a]+src[b]+src[a+4]+src[b+4]+2)>>2;
   }
   mips.push(out);
  }
  return turf=mips;
 }
 function useMeadow(gl,u,id){
  if(!mixSun(gl)||typeof gl.TEXTURE2!=='number'||typeof gl.generateMipmap!=='function')return;
  if(gl!==state.grassOwner){
   state.grassOwner=gl;state.grass=null;state.noGrass=false;
  }
  gl.uniform1f(u('shSward'),0);
  if(id!=='shahe'||state.noGrass)return;
  let pending=null;
  try{
   gl.activeTexture(gl.TEXTURE2);
   if(!state.grass){
    const tex=pending=gl.createTexture();
    if(!tex){state.noGrass=true;return}
    gl.bindTexture(textureTarget,tex);
    gl.texParameteri(textureTarget,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(textureTarget,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(textureTarget,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(textureTarget,gl.TEXTURE_WRAP_T,gl.REPEAT);
    gl.texImage2D(textureTarget,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,meadow()[0]);
    gl.generateMipmap(textureTarget);
    state.grass=tex;pending=null;
   }else gl.bindTexture(textureTarget,state.grass);
   gl.uniform1i(u('shGrass'),2);
   gl.uniform1f(u('shSward'),1);
   state.inMeadow=true;
  }catch{state.noGrass=true}
  finally{
   if(!state.inMeadow)gl.bindTexture(textureTarget,null);
   if(pending)gl.deleteTexture(pending);
   gl.activeTexture(gl.TEXTURE0);
  }
 }
 function endMeadow(gl){
  if(!state.inMeadow)return;
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(textureTarget,null);
  gl.activeTexture(gl.TEXTURE0);
  state.inMeadow=false;
 }
 // For Canvas, scan the bare plane ONCE before all hardscape, projected
 // shadows and plants. Row depth selects a prefiltered detail level. Camera
 // motion reduces the ray count, not the scale or world position of tufts.
 function canvasMeadow(out,c,width,height,dusk,moving){
  if(typeof document==='undefined'||!document.createElement||!out?.drawImage||!out.createImageData||!(c.y>0)||!c.side||!c.up||!c.front||!c.F)return false;
  const {floor,min,max,abs,round}=Math,k=min(1,(moving?336:972)/max(width,height));
  const w=max(2,round(k*width)),h=max(2,round(k*height));
  const tx=grassCanvas??(grassCanvas=document.createElement('canvas'));
  if(tx.width!==w||tx.height!==h){tx.width=w;tx.height=h;grassFrame=null}
  const g=tx.getContext('2d');
  if(!g?.createImageData||!g.putImageData)return false;
  const frame=grassFrame??(grassFrame=g.createImageData(w,h));
  const data=frame.data,levels=meadow(),field=levels[0];
  const fl=h*.5*c.F,gold=dusk?1.083:.988,green=dusk?.973:1,blue=dusk?.84:1;
  data.fill(0);
  for(let j=0;j<h;j++){
   const v=(h*.5-j-.5)/fl,dy=c.front[1]+v*c.up[1];
   if(dy>=-.0001)continue;
   const depth=(-.016-c.y)/dy;
   if(depth<.16||depth>880)continue;
   const step=depth/fl,s=(.5-w*.5)*step;
   const dx=step*c.side[0],dz=step*c.side[2];
   let x=c.x+depth*(c.front[0]+v*c.up[0])+s*c.side[0];
   let z=c.z+depth*(c.front[2]+v*c.up[2])+s*c.side[2];
   const footprint=step*114/max(.28,-dy);
   const level=footprint<1.55?0:footprint<3.1?1:footprint<6.2?2:footprint<12.4?3:footprint<24.8?4:5;
   const down=levels[level+1],blend=down&&!moving?max(0,footprint/(1<<level)-.55):0;
   const src=levels[level],mask=(512>>level)-1,stride=9-level,freq=114/(1<<level);
   const fine=min(1,max(0,(53-depth)/42)),haze=min(.68,depth*.00113);
   const wetRange=depth<140&&abs(c.x)<210&&c.z> -30&&c.z<311;
   for(let i=0,q=j*w*4;i<w;i++,q+=4,x+=dx,z+=dz){
    const u=.927*x+.375*z,t=.927*z-.375*x;
    const a=(((floor(t*11.8)&511)<<9)+(floor(u*11.8)&511))<<2;
    const U=floor(u*freq)&mask,V=floor(t*freq)&mask,b=((V<<stride)+U)<<2;
    const grow=field[a+2]-125;
    let thatch=src[b+3],raw=src[b],hi=src[b+1];
    if(blend>0){
     const n=(((V>>1)<<(stride-1))+(U>>1))<<2;
     raw+=(down[n]-raw)*blend;
     hi+=(down[n+1]-hi)*blend;
     thatch+=(down[n+3]-thatch)*blend;
    }
    thatch-=125;
    const leaf=(raw-125)*.39+(hi-95)*.083;
    const dry=min(1,max(0,(thatch*.83-grow*.62-24)/68));
    let wet=0;
    if(wetRange&&abs(x)<80&&z>100&&z<179){
     const radius=abs(z-148+.357*abs(x))-10;
     wet=min(1,max(0,(14-radius)/13))*min(1,(80-abs(x))*.079);
    }
    const luma=.29*grow+fine*(thatch*.24+leaf);
    const r=gold*(107+luma+26*dry-23*wet);
    const G=green*(131+luma-11*dry-14*wet);
    const B=blue*(65+luma*.58-2*dry+.091*grow);
    data[q]=r+haze*((dusk?201:177)-r);
    data[q+1]=G+haze*((dusk?164:199)-G);
    data[q+2]=B+haze*((dusk?138:214)-B);
    data[q+3]=255;
   }
  }
  window.BuptSeasons?.meadow(data);
  g.putImageData(frame,0,0);out.drawImage(tx,0,0,width,height);
  return true;
 }
 // Recast the real rails onto the timber decks in the low-end path.
 // Invert the camera on the board plane, then backtrack that point along
 // the very same light slope as the two-campus GPU sunlight map.
 let timberCanvas,timberFrame;
 function canvasTimber(out,c,width,height,dusk,moving){
  if(!c.up||!c.side||!c.F||!out.drawImage||!document.createElement||c.y>4||
     Math.abs(c.x)>79||c.z<98||c.z>171)return;
  let slopeX=dusk?1.36:-.63,slopeZ=dusk?-.69:-.55;
  let side=false,minX=3.62,maxX=7.32,start=135.15,end=156.85,plane=.072,panel=21.6/14;
  if(Math.abs(c.x)>20||c.z<121){
   // Work in deck tangent and inward coordinates so the reed-clear
   // secondary terraces share the same sloped shadows as the main walk.
   const decks=window.BuptLakeStructure?.decks;
   const rail=decks?.find(([x,z,X,Z])=>Math.hypot(c.x-(x+X)/2,c.z-(z+Z)/2)<17.9);
   if(!rail)return;
   const [x,z,X,Z,b,sign,count]=rail,L=Math.hypot(X-x,Z-z);
   const tx=(X-x)/L,tz=(Z-z)/L,nx=tz*sign,nz=-tx*sign;
   const local=([X,Y,Z])=>[-X*nx-Z*nz,Y,X*tx+Z*tz];
   const position=local([c.x-x,c.y,c.z-z]);
   c={x:7.38+position[0],y:c.y,z:135.2+position[2],F:c.F,
      side:local(c.side),up:local(c.up),front:local(c.front)};
   [slopeX,,slopeZ]=local([slopeX,0,slopeZ]);
   side=true;minX=7.38-b;maxX=7.48;start=135.2;end=start+L;plane=.073;panel=L/count;
  }
  const {min,max,round,abs,floor}=Math,scale=min(1,(moving?352:1060)/max(width,height));
  const w=max(2,round(width*scale)),h=max(2,round(height*scale));
  const board=timberCanvas??(timberCanvas=document.createElement('canvas'));
  if(board.width!==w||board.height!==h){board.width=w;board.height=h;timberFrame=null}
  const g=board.getContext('2d');
  if(!g?.createImageData||!g.putImageData)return;
  const frame=timberFrame??(timberFrame=g.createImageData(w,h)),bytes=frame.data;
  const noise=meadow()[0],fl=h*.5*c.F,dir=slopeX<0?1:-1;
  let first=h,last=-1;
  for(let j=0;j<h;j++){
   const v=(h*.5-j-.5)/fl,dy=c.front[1]+v*c.up[1];
   if(dy>=-.0001)continue;
   const d=(plane-c.y)/dy;
   if(d>14||d<.19)continue;
   const k=d/fl,s=(.5-w*.5)*k;
   const dx=c.side[0]*k,dz=c.side[2]*k;
   let x=c.x+d*(c.front[0]+v*c.up[0])+s*c.side[0];
   let z=c.z+d*(c.front[2]+v*c.up[2])+s*c.side[2];
   const blur=.006+min(.039,k*.69/max(.3,-dy));
   const x2=x+dx*w,z2=z+dz*w;
   if(min(x,x2)>maxX||max(x,x2)<(side?minX:-maxX)||min(z,z2)>end||max(z,z2)<start){
    // Rows are eventually sent as a single rectangle. Clear any old
    // pixels when the visible sides of the boardwalk are disjoint.
    bytes.fill(0,j*w*4,(j+1)*w*4);continue;
   }
   first=min(j,first);last=j;
   for(let i=0,q=j*w*4;i<w;i++,q+=4,x+=dx,z+=dz){
    const X=side?x:abs(x);
    if(X>maxX||X<minX||z<start||z>end){bytes[q+3]=0;continue}
    const edge=7.38-X;
    let shade=.32*max(0,1-abs(edge)*4.6);
    if(x*dir>0&&abs(slopeX)>.015&&edge>0){
     const rise=edge/abs(slopeX);
     const y=plane+rise;
     const offset=z-rise*slopeZ-135.2;
     if(y<1.18&&offset>-.038&&offset<end-135.16){
      const index=floor(offset/panel),u=offset-index*panel,rim=min(u,panel-u);
      // The cap is wider than the uprights. Both are visibly separate
      // from the diagonals and the narrow frame set in each panel.
      let distance=min(max(y-1.15,1.036-y),max(rim-.037,y-1.06));
      if(y>.14&&y<1.07){
       distance=min(distance,abs(rim-.111)-.016);
       if(rim>.127){
        distance=min(distance,abs(y-.1845)-.0175,abs(y-1.022)-.0175);
        if(y>.201&&y<1.005){
         const diag=((index&1?panel-u:u)-y+.757)/.188;
         distance=min(distance,abs(diag-round(diag))*.188-.014);
        }
       }
      }
      shade+=.43*min(1,max(0,.5-distance/(2*blur)));
     }
    }
    let grain=0;
    if(!moving){
     const i0=(((floor(z*347)&511)<<9)+(floor(x*22)&511))<<2;
     const i1=(((floor(z*108)&511)<<9)+(floor(x*9)&511))<<2;
     grain=((noise[i0+3]-125)*.00158+(noise[i1+2]-125)*.00069)*min(1,3.3/d);
    }
    const alpha=shade-grain;
    bytes[q]=alpha<0?255:27;bytes[q+1]=alpha<0?236:30;bytes[q+2]=alpha<0?192:36;
    bytes[q+3]=min(178,abs(alpha)*255);
   }
  }
  if(last<first)return;
  const rows=last-first+1;
  g.putImageData(frame,0,0,0,first,w,rows);
  out.drawImage(board,0,first,w,rows,0,first*height/h,width,rows*height/h);
 }
 // The mirror can share the light target's GL context, never its sampler.
 // Main pass: TEXTURE0=the sun height field, TEXTURE1=reflected shoreline.
 const mixSun=gl=>typeof gl?.TEXTURE1==='number'&&typeof gl.activeTexture==='function'&&typeof gl.uniform1i==='function';
 const lawnGL='if(shaheScene>.5&&m>.5&&m<1.5){c=shaheLawn(c,p,length(eye-vPoint),0.);}else';
 window.BuptShaheSurface={fragment,prepare,beforeView,visibleIndex,canvasLake,canvasTimber,mixSun,lawnGL,canvasMeadow,useMeadow,endMeadow};
 function shaderSource(){return `
uniform sampler2D lakeMirror;
uniform float hasLake;
uniform float focal;
uniform vec2 invView;
vec3 lakeSurface(vec3 col,vec2 p,float d){
 vec3 V=normalize(eye-vPoint);
 float f=clamp(1.-V.y,0.,1.);
 float bank=n(p*.29+29.);
 // Crossing trains have world-space phase. Modulating the amplitude
 // by the bank prevents the two pools looking like parallel streaks.
 vec2 q=mat2(.667,-.745,.745,.667)*p;
 vec2 r=mat2(.87,.493,-.493,.87)*p;
 #ifdef BUPT_WEATHER
  float drift=climate.y*(climate.x>1.5?.19:.33)*step(.5,climate.x);
  q-=vec2(.081,.133)*drift;
  r+=vec2(.041,.087)*drift;
 #endif
 vec2 wave=vec2(n(q*vec2(2.51,14.1)+bank*3.),n(r*vec2(2.7,10.7)))-.5;
 vec2 micro=vec2(n(r*vec2(10.5,29.)+wave.x*.71),n(q*vec2(13.,40.)+wave.y*.49))-.5;
 vec2 wind=vec2(n(p*vec2(2.2,3.)),n(p*vec2(.74,4.)))-.5;
 vec2 uv=gl_FragCoord.xy*invView;
 vec2 jitter=(wave*1.29+micro*.51+wind*.77)*vec2(.0056,.025)*(1.-.83*smoothstep(4.,29.,d));
 float fres=pow(f,3.);
 vec3 sky=mix(vec3(.57,.704,.802),vec3(.86,.69,.54),dusk);
 // The pond reads green with a milky olive undertone in the recruitment
 // film. Sky, buildings, trees and distance still determine local hue.
 vec3 base=mix(vec3(.205,.334,.194),vec3(.347,.452,.30),bank);
 base=mix(base,vec3(.217,.302,.245),dusk);
 if(p.y>300.){
  base=mix(vec3(.134,.229,.219),vec3(.169,.305,.335),.73*bank+.27*n(q*.27));
  jitter*=vec2(.86,.57);
 }
 vec3 reflected=sky;
 if(hasLake>.5){
  vec4 m1=texture2D(lakeMirror,uv+jitter);
  vec4 m2=texture2D(lakeMirror,uv+jitter*.84+micro*.007);
  reflected=(m1.rgb+sky*(1.-m1.a))*.69+(m2.rgb+sky*(1.-m2.a))*.31;
 }
 float bars=n(q*vec2(1.8,8.8)+.42*wave.yy+wind.x);
 float band=(bars-.5)*(.51+.54*bank);
 float waveLight=(wave.x*.08+wave.y*.045+micro.y*.047+wind.x*.029+band*.094)
                  *(1.-smoothstep(20.,58.,d));
 vec3 c=mix(base,reflected*vec3(.943,.987,.845+.085*dusk),.29+fres*.50)+waveLight;
 c+=vec3(.28,.264,.23)*smoothstep(.58,.89,band*.81+wave.x+.34*micro.y)*fres;
 if(p.y>300.){
  vec3 light=normalize(mix(vec3(.63,.395,.55),vec3(-1.36,.245,.69),dusk));
  float glint=pow(max(0.,dot(light.xz,normalize(-V.xz))),15.);
  float ray=clamp(glint*1.91,0.,1.);
  float track=abs(p.x+116.);
  float soffit=1.-smoothstep(2.,4.7,track+.21*wave.x);
  vec3 glimmer=vec3(.96,.764,.499)*(dusk+.47)*ray;
  float reflectivity=.295+.58*smoothstep(.36,.971,f);
  c=mix(base,reflected*vec3(.926,.971,.973),reflectivity)+waveLight*.42;
  c+=glimmer*(.093+.61*smoothstep(.27,.63,band*1.01+wave.x+.32*micro.y));
  c*=1.-.32*soffit;
 }
 return c;
}

float diskRing(vec2 p,vec2 ctr,float r){
 float u=length(p-ctr)/r;
 float a=abs(u-.965);
 return smoothstep(.0,.15,.15-a)*smoothstep(.2,.67,n(p*12.4)+.24*n(p*4.4));
}
uniform sampler2D shGrass;
uniform float shSward;
vec3 shaheLawn(vec3 albedo,vec2 p,float d,float hedge){
 // A soft humidity field, not a new shoreline mask. The survey-derived
 // basin geometry still controls exactly where the water and earth meet.
 vec2 q=mat2(.927,-.375,.375,.927)*p;
 float damp=(1.-smoothstep(10.,24.,abs(p.y-148.+abs(p.x)*.357)))*
            (1.-smoothstep(67.,80.,abs(p.x)));
 float green,straw,blade=0.;
 if(shSward>.5){
  vec4 climate=texture2D(shGrass,q*.023046875);
  vec4 s=texture2D(shGrass,q*.22265625,-.34);
  green=climate.b-.49;
  straw=s.a-.49;
  // Two grazing layers: leaning blades and the darker, recessed thatch.
  // Mip filtering removes the sparkle once blades are narrower than a pixel.
  vec2 shift=mat2(.927,-.375,.375,.927)*(eye.xz-p)/max(.75,abs(eye.y-vPoint.y))*.0106;
  shift/=max(1.,length(shift)*13.);
  vec4 tip=texture2D(shGrass,q*.22265625+shift,-.37);
  float sun=tip.g*tip.g;
  blade=(s.r-.495)*.51+(s.g-.37)*.077+sun*(tip.r-.40)*.64;
 }else{
  green=n(q*.107)-.5;
  straw=n(q*2.88)-.5;
  blade=(n(q*vec2(71.,34.))-.5)*.20;
 }
 float fine=1.-smoothstep(8.,50.,d);
 float dry=smoothstep(.073,.39,straw*.83-green*.62)*(1.-.74*damp);
 float patch=(n(p*.47+green*.4)-.5)*.057;
 vec3 grass=vec3(.421,.514,.259)+vec3(.101,-.047,-.014)*dry-vec3(.093,.058,.007)*damp;
 grass+=vec3(1.,1.,.56)*(.289*green+patch+fine*(.24*straw+blade));
 // Preserve cast shade in the low-end path only; the ordinary ground
 // tiles intentionally share a continuous field rather than 23 m squares.
 if(vPoint.y>.03){
  float value=clamp(albedo.g*2.10,.61,1.05);
  grass*=value;
 }
 if(hedge>.5){
  float rim=1.-smoothstep(.08,.49,abs(p.y-160.79));
  float foot=1.-smoothstep(.09,.61,abs(p.y-163.25));
  grass*=1.-.21*rim-.47*foot;
 }
 return grass;
}
vec3 shaheSurface(vec3 c,vec2 p,float d){
 if(m<7.5){
  vec3 w=lakeSurface(c,p,d);
  float foam=diskRing(p,vec2(23.8,146.),1.94)+diskRing(p,vec2(29.85,131.8),1.25);
  return mix(w,vec3(.941,.975,.882),foam*.84);
 }
 float pixels=max(.0001,d*invView.y*1.70);
 vec3 dir=(eye-vPoint)/max(d,.001);
 float fine=1.-smoothstep(6.,27.,d);
 float near=1.-smoothstep(10.,51.,d);
 // Independent gate finishes. Tags 43-46 are local to Shahe.
 if(m>42.5&&m<43.5){
  // Two scales of relief: broad deposits along sills and fine cut joints.
  bool tile=c.b>c.r*.79;
  vec2 wall=vec2(p.x+p.y,vPoint.y);
  vec2 span=tile?vec2(.268,.084):vec2(.248,.077);
  vec2 at=wall/span;
  if(!tile)at.x+=mod(floor(at.y),2.)*.5;
  vec2 frac=fract(at),gap=(.5-abs(frac-.5))*span;
  float e=min(gap.x,gap.y),px=clamp(pixels*.37,.00066,.016);
  float blend=.16+.84*(1.-smoothstep(.012,.074,pixels/max(.42,focal)));
  float grout=1.-smoothstep(.0038-px,.0038+px,e);
  float roll=n(wall*vec2(1.36,2.44))-.46,chip=h(floor(at))-.5;
  float salt=h(floor(wall*166.))-.5;
  float scratch=n(wall*vec2(21.,40.))-.5;
  float stain=n(wall*vec2(7.,.65))-.5;
  float arris=smoothstep(.001,.005,gap.y)*(1.-smoothstep(.005,.014,gap.y));
  if(tile){
    c*=.98+.082*roll+.035*salt*fine+.077*stain+.059*chip*blend;
    c=mix(c,c*vec3(.815,.824,.836),grout*blend);
    c*=.83+.17*smoothstep(.07,1.29,vPoint.y);
    // Local recess shadows at the surveyed facade, not a dark filter on
    // the rest of campus. The window spacing matches westRepair().
    if(p.y>-23.89&&abs(p.x+432.55)<14.93){
      float u=abs(fract((p.x+432.55)/3.7225)-.5)*3.7225;
      float y=mod(vPoint.y-.954,3.178);
      float sill=(1.-smoothstep(.914,1.165,u))*smoothstep(2.81,3.17,y);
      float side=(1.-smoothstep(.938,1.19,u))*(1.-smoothstep(1.693,1.823,y));
      c*=1.-.30*sill-.16*side;
    }
  }else{
    c*=1.063+.201*roll+.082*stain+blend*(.219*chip+.13*scratch+.136*salt*fine);
    c+=vec3(.064,.025,.002)*chip*blend;
    vec3 mortar=vec3(.247,.184,.153)+vec3(.13,.096,.084)*(salt+scratch);
    c=mix(c,mortar,grout*(.51+.34*blend));
    c+=vec3(.091,.063,.046)*arris*blend*(2.*frac.y-1.);
    c*=.759+.241*smoothstep(.17,.81,vPoint.y);
    if(p.x< -440.00&&p.y>7.9){
      c*=.93+.07*smoothstep(.03,.146,2.437-vPoint.y);
      c+=vec3(.045,.018,.009)*smoothstep(1.,1.8,vPoint.y)*n(wall*1.94);
    }
  }
  return c;
 }
 if(m>43.5&&m<44.5){
  // Rose-grey sawn stone, fine bevel, drainage-darkened outer edges.
  // Dampness varies across slabs; shallow twin lanes carry paired tyre
  // tracks only under the gate. A glancing reflection fades near normal.
  vec2 grid=(p+vec2(432.,0.))/vec2(1.181,.617);
  vec2 id=floor(grid),gap=(.5-abs(fract(grid)-.5))*vec2(1.181,.617);
  float e=min(gap.x,gap.y),px=clamp(pixels/max(.067,abs(dir.y)),.0003,.136);
  float joint=1.-smoothstep(.001,.008+px*.33,e);
  float lip=smoothstep(.003,.013,e)*(1.-smoothstep(.015,.038,e));
  float sharp=1.-smoothstep(.009,.14,px);
  float spark=h(floor(p*241.))-.5, grain=n(p*42.)-.5;
  float cloud=n(p*.831), fineGrain=n(p*4.67), unit=h(id)-.5;
  float tracks=abs(abs(abs(p.y)-4.31)-.814);
  float grip=(1.-smoothstep(.025,.265,tracks))*smoothstep(2.8,3.4,abs(p.y));
  float water=smoothstep(.42,.794,.53*cloud+.22*fineGrain+.25*n(p*vec2(.293,1.81))+.096*unit);
  float damp=.076+.196*water;
  c*=1.+.119*(cloud-.5)+.077*(fineGrain-.5)+.093*unit+.092*grain*sharp+.196*spark*sharp;
  c*=1.-.079*grip+.051*lip*sharp-joint*(.045+.307*sharp)-.87*damp;
  float glint=pow(clamp(1.-abs(dir.y)+grain*.058,0.,1.),3.);
  c+=mix(vec3(.42,.54,.67),vec3(.93,.812,.669),dusk)*glint*(.096+.273*water);
  float apron=min(abs(abs(p.y)-7.61),abs(abs(p.y)-11.73));
  c*=1.-.097*(1.-smoothstep(.04,.563,apron));
  if(abs(p.y)<7.8){
    // Fine sediment close to the linear drain beneath the centre post.
    c*=.852+.148*smoothstep(.066,.352,abs(p.y));
  }
  return c;
 }
 if(m>44.5&&m<45.5){
  float y=vPoint.y;
  float wave=sin(17.38*y+7.33*p.y+3.91*n(vec2(p.y,y)*3.7));
  float b=.64+.30*smoothstep(-.48,.957,wave)+.136*abs(dir.x);
  float tip=pow(max(0.,wave),13.);
  return c*b+vec3(.214,.185,.127)*tip+.073*vec3(.83,.79,.65)*fine*(h(floor(vec2(p.y,y)*238.))-.5);
 }
 // West Gate. Work in the local coordinate frame of the 1.49 m
 // model bays. Short jamb returns consume two bays; street elevations
 // consume ten. An open cutout really shows what is behind the steel.
 if(m>45.5&&m<46.5){
  float y=abs(p.x+432.);
  bool end=min(abs(y-2.98),abs(y-7.45))<.0016;
  float u=end?p.y-7.76*sign(p.y):-p.x-432.+7.45;
  vec2 bay=vec2(u,vPoint.y-1.65)/1.49;
  vec2 uv=fract(bay);
  float edge=min(min(1.-uv.x,uv.x),min(1.-uv.y,uv.y));
  vec2 cell=(uv-.043)*22.97593;
  vec2 i=floor(cell);
  vec2 rev=abs(i-vec2(3.,17.));
  vec2 t=abs(i-3.);
  float r=min(min(max(t.x,t.y),max(rev.x,rev.y)),max(abs(i.x-17.),t.y));
  bool hole=r<4.5?(r<1.5||abs(3.-r)<.5):h(i+floor(bay)*31.)>.537;
  float exposure=abs(end?dir.x:dir.z);
  float clarity=1.-smoothstep(.038,.157,pixels/max(.23,exposure)/max(1.,focal));
  bool openCell=hole&&edge>.043;
  // Retain the pierced silhouette under grazing light and resolve
  // receding holes into dark reveals instead of a sparkling white wall.
  if(openCell&&clarity>.64)discard;
  if(openCell)c*=.761-.21*clarity;
  vec2 b=.5-abs(fract(cell)-.5);
  float seam=1.-smoothstep(.001,.008,edge);
  float rim=1.-smoothstep(.001,.033,min(b.x,b.y));
  float grain=(h(floor(vec2(p.x+p.y,vPoint.y)*141.))-.50)*fine;
  c*=.974+.036*grain+.082*(n(bay*2.8)-.5)-.416*seam-.099*rim*fine;
  c+=vec3(.11,.14,.19)*pow(1.-exposure,4.)+.051*(1.-smoothstep(.001,.007,abs(edge-.013)));
  return mix(vec3(.711,.751,.764),c,.68+.32*clarity);
 }
 if(m<11.5 || (m>14.5&&m<15.5)){
  // Groove pitch smaller than one pixel is integrated to its average
  // reflectance, not rendered as glitter on the far half of the deck.
  vec2 along=m<11.5?p:p.yx;
  float screen=pixels/max(.13,abs(dir.y));
  float stripe=smoothstep(.12,.27,abs(fract(along.y*86.8)-.5));
  float scale=1.-smoothstep(.004,.011,screen);
  float split=n(vec2(along.x*1.54,along.y*236.))-.5;
  float stain=n(vec2(along.x*2.21,along.y*51.2))-.5;
  c*=.976+split*.114+stain*.108+(stripe-.61)*.258*scale;
  c+=vec3(.04,.032,.028)*(n(p*4.)-.5);
  float rail=m<11.5?7.38-abs(p.x):116.84-p.y;
  c*=.72+.28*smoothstep(0.,.19,abs(rail));
  return c;
 }
 if(m<12.5){
  float shade=n(p*2.65)*.15+n(p*.72)*.145;
  float stone=n(p*36.)-.5;
  float contact=1.;
  if(p.x<-100.0&&p.y>94.9&&p.y<99.19){
   float dx=max(max(p.x+110.45,-112.68-p.x),0.);
   float dy=max(0.,p.y-95.91);
   float edge=min(abs(p.y-95.),min(length(vec2(dx,dy)),abs(99.15-p.y)));
   contact=.61+.39*smoothstep(.0,.44,edge);
   vec2 tile=(p-vec2(-122.33,94.98))/vec2(.63,.599);
   vec2 a=(.5-abs(fract(tile)-.5))*vec2(.63,.599);
   float seam=1.-smoothstep(.003,.012,min(a.x,a.y));
   c*=1.-seam*.22*near;
  }
  if(p.x>-143.&&p.x<-66.&&p.y>160.5){
   vec2 q=p-vec2(-106.,174.22);
   float overhang=1.-smoothstep(-.2,.44,max(max(q.x-5.43,-.71-q.x),-10.58-q.y));
   float west=1.-smoothstep(-.3,.9,max(max(q.x+21.,-25.7-q.x),abs(q.y-11.8)-8.7));
   float edge=1.-smoothstep(.0,.28,abs(q.x-6.59));
   contact*=1.-.46*overhang-.31*west-.27*edge;
  }
  return c*contact*(.817+shade)+fine*vec3(.069*stone);
 }
 if(m<16.5){
  return c*vec3(.98,1.,1.015)*(.98+.084*n(vec2(p.x+p.y,vPoint.y)*25.));
 }
 if(m<19.5){
  // Two oblique projections: thin, tapered weeping branches rather than
  // uniform translucent plates, no horizontal distortion on end faces.
  vec2 r=p+vPoint.y*vec2(.51,-.74);
  vec2 b=vec2(p.x*.52+p.y*.77,vPoint.y-.19*p.x+.12*p.y);
  bool hanging=m>17.5&&m<18.5;
  vec2 u=hanging?b*vec2(12.4,1.6):r*vec2(4.3,4.7);
  float patch=n(u+54.)*.54+n(b*7.73)*.25+n(r*13.2)*.21;
  float leaf=n(b*vec2(24.,29.)+19.)*.70+.30*n(r*27.);
  float tip=.67*patch+.33*leaf;
  if(tip<(hanging?.508:.485))discard;
  float highlight=smoothstep(.532,.733,tip);
  return c*(.35+.80*tip)+vec3(.078,.080,.019)*highlight;
 }
 if(m>19.5&&m<20.5){
  // Running bond, tan-to-grey mortar, a dark upper reveal and slight arris
  // glints. Filter elevations down to their average at oblique distances.
  vec2 wall=vec2(vPoint.x+vPoint.z,vPoint.y);
  float row=floor((wall.y+.022)/.067);
  vec2 grid=vec2(wall.x+mod(row,2.)*.124,wall.y+.022)/vec2(.248,.067);
  vec2 edge=(.5-abs(fract(grid)-.5))*vec2(.248,.067);
  float e=min(edge.x,edge.y);
  float softness=clamp(pixels*.50,.0006,.012);
  float blend=.11+.89*(1.-smoothstep(.014,.137,pixels));
  float mortar=1.-smoothstep(.0043-softness,.0043+softness,e);
  float wet=n(wall*vec2(.66,1.05));
  float pebble=n(wall*150.)-.5;
  float variation=h(floor(grid))-.5;
  float rub=n(wall*vec2(14.,34.))-.5;
  vec3 stone=vec3(.423,.371,.332)+vec3(.17,.155,.137)*pebble;
  float grain=(h(floor(wall*326.))-.5)*fine;
  c*=.927+.136*wet+(.292*variation+.138*rub+.091*pebble+.094*grain)*blend;
  c*=.966+.063*n(wall*vec2(4.8,.74));
  if(p.x<-66.95&&p.x>-85.01&&p.y>74.7&&p.y<94.81&&vPoint.y<3.04)
    c*=.49+.51*smoothstep(91.12,94.72,p.y);
  if(p.x<-42.9&&p.x>-68.0&&p.y>77.55&&p.y<88.27&&vPoint.y>4.16&&vPoint.y<18.32)
    c*=.55+.45*smoothstep(80.,86.34,p.y);
  if(p.x>67.46&&p.x<127.7&&p.y>99.9&&p.y<103.99&&vPoint.y<17.61)
    c*=.39+.61*smoothstep(100.,104.,p.y);
  c+=vec3(.048,.013,-.019)*variation*blend;
  c=mix(c,stone,blend*mortar*.84);
  float rim=smoothstep(.0022,.0047,e)*(1.-smoothstep(.0053,.010,e))*blend;
  c+=rim*vec3(.078)*sign(fract(grid.y)-.54);
  return c*(.75+.25*smoothstep(.00,.38,vPoint.y));
 }
 if((m>20.5&&m<21.5)||(m>22.5&&m<23.5)){
  // Sky-facing, slightly rippled insulated glazing and the darker glass
  // beneath a deep entrance. Both retain the drawn jambs and inner rails.
  vec2 wall=vec2(p.x+p.y,vPoint.y);
  float angle=abs(dir.y);
  float a=wall.x*.071+dir.x*1.27+dir.z*.53;
  float edge=n(vec2(a*6.8,vPoint.y*.19));
  float refl=smoothstep(-1.1,3.8,wall.y-2.16+edge*2.);
  float glint=n(vec2(a*1.12,vPoint.y*.093));
  vec3 sky=mix(vec3(.239,.285,.306),vec3(.504,.555,.582),glint);
  vec3 crown=mix(vec3(.093,.137,.144),vec3(.258,.275,.219),n(wall*.74));
  float w=m<22.?.22+.26*angle:.13;
  return mix(c,mix(crown,sky,refl),w)+.032*(edge-.5);
 }
 if(m>21.5&&m<22.5){
  vec2 wall=vec2(p.x+p.y,vPoint.y);
  float patina=(n(wall*2.75)-.5)*.080+(n(wall*vec2(28.,1.5))-.5)*.036;
  return c*(1.+patina)+vec3(.063)*(h(floor(wall*138.))-.5)*fine;
 }
 if(m>23.5&&m<24.5){
  float chips=h(floor(p*108.))-.5;
  float patches=(n(p*.83)-.5)*.095+(n(p*vec2(1.23,4.73))-.5)*.041;
  return c+vec3(patches+.089*chips*fine);
 }
 if(m>25.5&&m<26.5){
  vec2 wall=vec2(p.x+p.y,vPoint.y);
  vec2 g=wall/vec2(.272,.069);
  g.x+=.5*mod(floor(g.y),2.);
  float joint=1.-smoothstep(.022,.070,min(abs(fract(g.x)-.5)*4.,abs(fract(g.y)-.5)));
  float clarity=1.-smoothstep(.014,.043,pixels);
  return c*(.958+.077*n(wall*2.)+(.18*(h(floor(g))-.5)-.18*joint)*clarity);
 }
 if(m>26.5&&m<27.5){
  vec2 wall=vec2(p.x+p.y,vPoint.y);
  float edge=abs(fract(wall.y/.464)-.5);
  return c*(.97+.051*n(wall*vec2(7.4,1.21))-.14*(1.-smoothstep(.00,.011,edge))*near);
 }
 if(m>27.5&&m<28.5)return mix(c,vec3(.998,.845,.592),dusk*.80+.12);
 if(m>28.5&&m<29.5){
  float line=fract(vPoint.y/.065);
  float beam=smoothstep(.022,.35,line)*(1.-smoothstep(.79,.995,line));
  float f=1.-smoothstep(.011,.061,pixels);
  return c*(.80+.19*n(vec2(p.x*2.,vPoint.y))+(.44*beam-.29)*f);
 }
 if(m>36.5&&m<37.5){
  // Weathered end grain on the lighter cut and dark water-stained bark
  // beneath. Each stake has its own tilted cut and irregular silhouette.
  float close=1.-smoothstep(4.,14.,d);
  if(c.r>.55){
   vec2 u=mat2(.67,-.74,.74,.67)*p;
   float cut=n(u*vec2(24.,48.))-.5;
   float ring=n(vec2(u.x*125.+4.*n(u*13.),u.y*9.))-.5;
   float fibre=h(floor(u*268.))-.5;
   return c*(.973+close*(cut*.12+ring*.15+fibre*.096));
  }
  float wet=smoothstep(.06,.17,vPoint.y+.037*(n(p*7.)-.5));
  float stria=n(vec2((p.x+p.y)*91.,vPoint.y*4.))-.5;
  float pore=n(vec2((p.x-p.y)*46.,vPoint.y*7.))-.5;
  float split=1.-smoothstep(.0,.15,.5+stria);
  c*=.61+.39*wet;
  c*=1.+close*(.22*stria+.17*pore-.26*split);
  return mix(c,c*vec3(.65,.91,.78),.42*(1.-wet));
 }
 if(m>33.5&&m<34.5){
  // Occluded root, cool lower leaves, sunlit tips.
  float tip=smoothstep(.02,.21,vPoint.y);
  return c*(.64+.56*tip)+vec3(.028,.022,.012)*tip;
 }
 if(m>34.5&&m<36.5){
  float moss=n(p*5.87)+.27*n(p*21.);
  float grit=h(floor(p*113.))-.5;
  float damp=m>35.5?.39:.68;
  vec3 earth=mix(vec3(.324,.277,.179),vec3(.287,.344,.153),damp+.28*(moss-.5));
  earth*=.78+.32*moss+.19*grit*fine;
  if(m>35.5)return earth;
  float edge=smoothstep(.006,.033,vPoint.y+.012*(moss-.65));
  return mix(shaheLawn(vec3(.43,.50,.27),p,d,0.),earth,edge);
 }
 if(m>38.5&&m<39.5){
  // Permeable pavers on the west side of S1. Fade the small slots
  // before they alias in the driving overview.
  vec2 q=p/vec2(.246,.146);
  vec2 cell=fract(q);
  vec2 gap=min(cell,1.-cell);
  float edge=min(gap.x,gap.y);
  float detail=1.-smoothstep(.012,.061,pixels/(max(.68,abs(dir.y))*max(1.,focal)));
  vec2 slot=abs(fract(q*vec2(2.,1.))-.50);
  float cut=1.-smoothstep(.115,.209,max(slot.x,slot.y*.824));
  float grit=h(floor(p*139.))-.50;
  float unit=h(floor(q))-.50;
  c*=.965+.076*(n(p*1.1)-.5)+detail*(.108*unit+.063*grit-.39*cut-.152*(1.-smoothstep(.017,.055,edge)));
  return c;
 }
 if(m>32.5&&m<33.5)return shaheLawn(c,p,d,1.);
 if(m>31.5&&m<32.5){
  // Cool grey fired bricks. Keep the joints dark, not red or
  // terracotta. Scale the relief to the projected mortar width.
  vec2 wall=vec2(p.x+p.y,vPoint.y);
  vec2 grid=wall/vec2(.243,.067);
  grid.x+=.5*mod(floor(grid.y),2.);
  vec2 edge=(.5-abs(fract(grid)-.5))*vec2(.243,.067);
  float clarity=1.-smoothstep(.012,.091,d*invView.y*1.91/max(1.,focal));
  float joint=1.-smoothstep(.001,.005+.25*min(.02,pixels),min(edge.x,edge.y));
  float speckle=h(floor(wall*142.))-.50;
  float ash=n(wall*vec2(1.03,.85))-.50;
  float oblique=.68+.32*smoothstep(0.,.36,min(abs(dir.x),abs(dir.z)));
  c*=1.+.108*ash+clarity*oblique*(.193*(h(floor(grid))-.5)-.205*joint+.071*speckle);
  if(abs(p.x-181.)<.09&&p.y>45.98&&p.y<98.1&&vPoint.y>5.266&&vPoint.y<5.57){
   // Stacked vertical brick course under the lettered wall's sill.
   float jointLine=abs(fract(p.y/.084)-.5);
   c*=1.+clarity*(.133*(h(vec2(floor(p.y/.084),5.1))-.5)-.15*(1.-smoothstep(.02,.08,jointLine)));
  }
  // Indirect shade under the north eaves and in the doorway reveals.
  if(p.x< -98.95&&p.x> -128.&&p.y>174.56&&p.y<177.87)
   c*=.72+.28*smoothstep(0.,1.46,mod(-vPoint.y+14.22,4.76));
  if(p.x>-129.&&p.x<-99.3&&p.y>172.12&&p.y<178.87&&vPoint.y<4.46){
   c*=.62+.23*smoothstep(175.6,177.9,p.y);
  }
  c+=vec3(-.015,-.004,.017);
  return c*(.75+.25*smoothstep(0.,.93,vPoint.y));
 }
 if(m>30.5&&m<31.5){
  float edge=abs(fract(vPoint.y/.111)-.5);
  float seam=1.-smoothstep(.008,.076,edge);
  return c*(.938+.107*n(vec2(p.x*3.,vPoint.y*2.2))-.225*near*seam);
 }
 if(m>29.5&&m<30.5){
  vec2 v=p/vec2(.28,.142);v.x+=.5*mod(floor(v.y),2.);
  vec2 edge=(.5-abs(fract(v)-.5))*vec2(.28,.142);
  float clarity=1.-smoothstep(.009,.033,pixels/max(.18,abs(dir.y)));
  float seam=1.-smoothstep(.001,.006,min(edge.x,edge.y));
  return c*(.925+.13*n(p*.47)+clarity*(.115*(h(floor(v))-.5)-.133*seam));
 }
 if(m>24.5&&m<25.5){
  float spray=n(vec2(p.x+p.y,vPoint.y)*47.);
  if(spray<.18)discard;
  return c*mix(.78,1.13,spray);
 }
 return c;
}
`;
 }
})();

