/* Windfield / 风野 · 植物标本
 * A deterministic, locally painted herbarium. These are *parts* of plants:
 * several leaf sprays sprout from real branches; grass blades intersect in
 * 3D clusters. No fixed scenic backplate, remote images or extra render loop.
 */
((root)=>{
 'use strict';
 const {min,max,abs,sin,cos,sqrt,floor,hypot,imul,PI}=Math,TAU=2*PI;
 const extent=1024, cell=extent/4, channels=4;
 const tone=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t);
 const swatch=(a,k=1)=>a.map(v=>min(255,max(0,v*k)));
 const botanical=[ [199,149,64],[167,97,47],[92,112,69],[137,141,73],
                   [57,82,69],[70,85,61],[102,91,77],[74,90,79],
                   [117,121,60],[164,138,74],[123,125,66],[158,145,94],
                   [150,130,83],[173,151,100],[131,101,57],[156,129,67] ];
 let data,flavor,owner,texture,enabled=false,seed=10;
 const scatter=()=>((seed=imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const stamps=new Map();
 const unit=0x84c3,target=0x0de1;
 // Reserve four texels on all sides so bilinear filtering never borrows a
 // neighbouring species. RGBA is premultiplied; recover the tint in GLSL.
 function makeAtlas(variant){
  if(data&&flavor===variant)return data;
  flavor=variant;stamps.clear();
  const out=new Uint8ClampedArray(extent*extent*channels);
  const winter=variant==='winter',autumn=variant==='autumn';
  let ox=0,oy=0;
  function start(i){
   seed=1372463+i*1337;
   ox=(i%4)*cell;oy=(i>>2)*cell;
  }
  function dot(x,y,r,g,b){
   x=x|0;y=y|0;
   if(x<4||y<4||x>251||y>252)return;
   const k=((oy+y)*extent+ox+x)*4;
   out[k]=r;out[k+1]=g;out[k+2]=b;out[k+3]=255;
  }
  // A willow-shaped brushstroke tapering at both ends. Drawing a stroke
  // writes its bright ridge and dark edge in a single pass.
  function blade(x,y,u,v,width,col,lit=1,ridge=.1,taper=.87){
   const len=hypot(u,v)||.01,dx=-v/len,dy=u/len,steps=Math.ceil(len*1.26);
   for(let i=0;i<=steps;i++){
    const t=i/steps,w=width*(1-t*taper),tx=x+u*t,ty=y+v*t;
    for(let s=-w;s<=w+.001;s+=.78){
     const q=lit*(1+ridge*(s/(w+.001)+.68*t-.24));
     dot(tx+s*dx,ty+s*dy,col[0]*q,col[1]*q,col[2]*q);
    }
   }
  }
  function leaf(x,y,r,c,br){
   const len=1+r*scatter()*1.65,ang=TAU*scatter(),u=len*cos(ang),v=len*sin(ang);
   blade(x-u*.43,y-v*.43,u,v,len*(.24+scatter()*.22),c,br,.23,.78);
  }
  // One asymmetric bough, with fork junctions, dark interior, and
  // glancing yellow light confined to the outermost leaves.
  function bough(idx,density=1){
   start(idx);
   const twig=idx===6;
   const base=botanical[idx],bark=twig?[87,74,62]:[78,66,49];
   const light=twig?[151,139,118]:tone(base,[245,211,124],.46);
   const a=103+scatter()*45;
   blade(130,236,a-130,-157,3.6,bark,.91,.2,.99);
   const tips=[];
   for(let i=0;i<33;i++){
    const t=i/33,theta=i*2.395+scatter()*.72,r=(.35+.54*sqrt(t))*(.80+scatter()*.27);
    const x=127+114*cos(theta)*r,y=124+109*sin(theta)*r,by=222-(223-y)*(.22+scatter()*.23);
    const bx=130+(a-130)*(223-by)/154;
    const bendX=(bx+x)*.5-14+scatter()*28,bendY=(by+y)*.5+3+scatter()*16;
    blade(bx,by,bendX-bx,bendY-by,1.05+scatter()*.6,bark);
    blade(bendX,bendY,x-bendX,y-bendY,.98,bark);
    const count=twig?14:5;
    for(let j=0;j<count;j++){
     const phi=j*2.409+scatter()*.52,rad=7+scatter()*20;
     const tx=x+cos(phi)*rad,ty=y+sin(phi)*rad*.83-6;
     blade(x,y,tx-x,ty-y,.76,bark,.89+.32*scatter());
     if(twig){
      blade(tx,ty,scatter()*14-8,-5-scatter()*17,.42,bark,1);
      if(scatter()>.82)blade(tx,ty-.8,3,-6,.5,[219,225,220],1);
     }else tips.push([tx,ty,10+scatter()*13,.62+scatter()*.41+.33*(1-ty/255),.18+.4*scatter()]);
    }
   }
   for(let pass=0;pass<2&&!twig;pass++){
    for(const [x,y,r,value,k] of tips){
     const count=density*(pass?31:41);
     for(let j=0;j<count;j++){
      const angle=scatter()*TAU,rad=sqrt(scatter())*r;
      const dy=sin(angle)*rad*.69,dx=cos(angle)*rad;
      const gloss=pass?max(0,.24-dy/r+.28*scatter())*k:0;
      const col=gloss?tone(base,light,gloss):base;
      leaf(x+dx,y+dy,pass?2.83:4.6,col,value*((pass?.81:.50)+scatter()*.45));
     }
    }
   }
  }
  function fir(x,y,h,w,k){
   const bark=[91,71,49],green=botanical[k],lean=(scatter()-.5)*w*.18;
   blade(x,y,lean,-h,h*.014,bark,1,.36,.92);
   const count=h>200?41:19;
   for(let j=0;j<count;j++){
    const q=(j+scatter())/count,scale=1.07-q*.91;
    const u=x+lean*q,v=y-(.272+.705*q)*h;
    const side=j%2?-1:1,span=w*side*(.46+scatter()*.58)*scale;
    const drop=(-.013+.13*scatter())*h*(.92-.5*q);
    const sun=.68+.27*q+.20*scatter()+(side>0?.13:0);
    blade(u,v,span,drop,.006*h,bark,sun);
    for(let b=0;b<(h>200?19:8);b++){
     const t=scatter(),tx=u+span*t,ty=v+drop*t-.013*h*t*t;
     const len=.056*h*(.87-.31*t+.65*scatter());
     const vx=len*side*(.14+scatter()*.66),vy=len*(scatter()>.27?1:-.67*scatter());
     const snow=winter&&b%3===0;
     const col=snow?[196,205,204]:green;
     blade(tx,ty,vx,vy,h*.0103,col,sun*(.7+.45*scatter()),.29);
     for(let s=0;s<(h>200?6:3);s++){
      const l=scatter();
      blade(tx+l*vx,ty+l*vy,h*(.023-.046*scatter()),h*(.026-.043*scatter()),h*.0039,col,sun*(.85+.53*scatter()),.17);
     }
    }
   }
  }
  function bush(i){
   start(i);
   const wood=i===14,wet=i>=12&&i<14,clipped=i===15;
   const base=winter?[147,138,115]:autumn?botanical[i]:i===9?[132,147,77]:[97,126,63];
   if(wood){
    const plant=winter?[98,114,104]:autumn?[145,95,51]:[79,111,55];
    for(let j=0;j<95;j++){
     const x=35+scatter()*187,y=129+scatter()*83-.36*min(x,255-x);
     blade(131,245,x-131,y-245,1.5,[97,75,61]);
     for(let n=0;n<95;n++){
      const a=scatter()*TAU,l=sqrt(scatter())*29,s=sin(a)*l;
      const snow=winter&&s< -9;
      leaf(x+l*cos(a),y+s,4.2,snow?[179,192,187]:plant,.60+.36*scatter()-s*.013+.34*(1-y/190));
     }
    }
    return;
   }
   for(let j=0;j<(clipped?36:wet?202:350);j++){
    const x=19+scatter()*202;
    if(clipped){
     const col=[botanical[0],botanical[1],botanical[9]][j%3],y=30+scatter()*190;
     for(let k=0;k<5;k++)blade(x,y,cos(k*1.256)*8,sin(k*1.256)*7,2.75,col,.75+scatter()*.32);
     continue;
    }
    const h=(22+scatter()*(wet?150:199))*(.43+.62*sin(PI*x/256));
    const lean=(scatter()-.45)*h*.9+.23*(x-128);
    const light=.67+.53*scatter(),width=wet?1.42+scatter():.7+scatter()*1.87;
    let a=x,b=251;
    for(let k=1;k<=5;k++){
     const t=k*.2,nx=x+lean*(t*.34+t*t*.66),ny=251-h*(t*1.29-t*t*.29);
     blade(a,b,nx-a,ny-b,width*(1.15-t*.98),base,light*(.55+.63*t),.24,.23);
     a=nx;b=ny;
    }
    if(!wet&&i===10&&!winter&&scatter()>.93){
     const col=j%3===1?[230,176,78]:[232,224,194];
     for(let k=0;k<5;k++)leaf(a+cos(k*1.257)*3,b+sin(k*1.257)*3,2,col,1.06);
    }
   }
   if(!wet)return;
   const n=i===12?17:9;
   for(let j=0;j<n;j++){
    const x=32+scatter()*148,y=57+scatter()*109,u=23+(scatter()-.45)*82;
    const val=.81+.29*scatter();
    blade(x,249,u*.38,(y-249)*.55,1.3,base,val);
    blade(x+u*.38,249+(y-249)*.55,u*.62,(y-249)*.45,1.,base,val);
    const d=11+scatter()*25;
    if(i===13&&j%2===1){
     blade(x+u,y,d*.22,-d,3.24,[101,67,42],val,.38,.19);
     continue;
    }
    for(let t=0;t<21;t++){
     const a=t/21,dx=d*a,dy=d*(a*.66-a*a*.37);
     const silk=winter?[227,225,207]:[242,214,164];
     blade(x+u+dx,y-dy,3+scatter()*8,8-scatter()*18,1.5-a,silk,val*(.81+.28*scatter()));
    }
   }
  }
  for(let i=0;i<4;i++)bough(i);
  for(let i=4;i<=5;i++){start(i);fir(129,251,234,i===4?126:99,i)}
  bough(6);
  start(7);
  for(let k=0;k<3;k++)for(let i=0;i<15;i++){
   const h=53+scatter()*67+(2-k)*39;
   fir(15+i*15.7+scatter()*12,212+k*19,h,h*.29,k%2+4);
  }
  for(let i=8;i<15;i++)bush(i);
  if(root.BuptCampusEcology)root.BuptCampusEcology.paint(out,extent,variant);else bush(15);
  data=new Uint8Array(out.buffer);return data;
 }
 function prepare(gl,soft,variant){
  enabled=false;
  if(soft){
   enabled=typeof document!=='undefined'&&!!document.createElement&&!!soft.drawImage;
   if(enabled)makeAtlas(variant);
   return enabled;
  }
  if(!gl||typeof gl.TEXTURE3!=='number'||typeof gl.generateMipmap!=='function'||!gl.uniform1i)return false;
  if(gl===owner&&texture&&flavor===variant){enabled=true;return true}
  let tex;
  try{
   tex=gl.createTexture();if(!tex)return false;
   gl.activeTexture(unit);gl.bindTexture(target,tex);
   gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(target,key,gl.CLAMP_TO_EDGE);
   gl.texImage2D(target,0,gl.RGBA,extent,extent,0,gl.RGBA,gl.UNSIGNED_BYTE,makeAtlas(variant));
   gl.generateMipmap(target);
   if(owner===gl&&texture)gl.deleteTexture(texture);
   owner=gl;texture=tex;enabled=true;
  }catch{if(tex)gl.deleteTexture(tex)}
  finally{gl.bindTexture(target,null);gl.activeTexture(gl.TEXTURE0)}
  return enabled;
 }
 function bind(gl,u,id){
  if(!enabled||gl!==owner||!(id==='shahe'||id==='haidian'&&root.BuptCampusEcology))return false;
  gl.activeTexture(unit);gl.bindTexture(target,texture);
  gl.uniform1i(u('herbarium'),3);gl.activeTexture(gl.TEXTURE0);
  return true;
 }
 function release(gl){
  gl.activeTexture(unit);gl.bindTexture(target,null);gl.activeTexture(gl.TEXTURE0);
 }
 // Cache the actual contact sheet at up to five scales. Several hundred
 // 20 px crowns shouldn't make the 2D compositor repeatedly upload and
 // resample their full 256 px source brushes on every kilometre of trail.
 function stamp(k,dist,dusk,size=256){
  const level=size<18?4:size<39?3:size<83?2:size<157?1:0;
  const split=k>=16,skip=1<<level,side=(split?128:cell)/skip;
  const idx=k+20*(dist>125?2:dist>56?1:0)+(dusk?60:0)+120*level;
  if(stamps.has(idx))return stamps.get(idx);
  const t=document.createElement('canvas');t.width=t.height=side;
  const g=t.getContext('2d');if(!g?.createImageData||!g.putImageData||!data)return null;
  const tex=g.createImageData(side,side),px=tex.data;
  const x0=split?768+(k%2)*128:(k%4)*cell,y0=split?768+((k-16)>>1)*128:(k>>2)*cell;
  const haze=dusk?[211,172,134]:[158,183,195],f=dist>125?.31:dist>56?.14:0;
  for(let j=0;j<side;j++){
   const row=4*((j*skip+y0)*extent+x0);
   for(let i=0;i<side;i++){
    const q=row+i*skip*4,t=(j*side+i)*4;
    let r=0,g=0,b=0,solid=0;
    for(let y=0;y<skip;y++)for(let x=0;x<skip;x++){
     const off=q+4*(y*extent+x);
     if(!data[off+3])continue;
     solid++;r+=data[off];g+=data[off+1];b+=data[off+2];
    }
    if(!solid)continue;
    px[t]=r/solid*(dusk?1.04:1)*(1-f)+f*haze[0];
    px[t+1]=g/solid*(dusk?.94:1)*(1-f)+f*haze[1];
    px[t+2]=b/solid*(dusk?.82:1)*(1-f)+f*haze[2];
    px[t+3]=255*min(1,(1+.09*level)*solid/(skip*skip));
   }
  }
  g.putImageData(tex,0,0);stamps.set(idx,t);return t;
 }
 function make({gl,soft,variant,leaf,lowPoly,mat,noise,branch}){
  if(!prepare(gl,soft,variant))return null;
  const winter=variant==='winter',autumn=variant==='autumn';
  const palette=botanical.concat([[221,218,198],[224,165,54],[134,120,180],[145,171,208]]).map(a=>a.map(k=>k/255));
  // Cards are authored in world coordinates; the right edge is never
  // locked to the camera. For CPU a single brush replaces the cross.
  function spray(k,m,x,y,z,w,h,azi,light=1,pairs=2,lean=0,tuck=.1,far=0){
   if(soft){
    leaf(k,m,x,y,z,w,h,palette[k],far||((m===66)?37:m===64?47:m===67?460:230));
    return;
   }
   mat(m,()=>{
    const split=k>=16;
    const a=(split?.75+(k%2)*.125:(k%4)*.25)+.002;
    const b=(split?.75+((k-16)>>1)*.125:(k>>2)*.25)+.002;
    const c=a+(split?.121:.246),d=b+(split?.121:.246);
    const bottom=light*(m===66?.69:.84),top=light*1.04;
    for(let j=0;j<pairs;j++){
     const angle=azi+PI*j/pairs,dx=w*.5*cos(angle),dz=w*.5*sin(angle);
     const vx=lean+dz*tuck,vz=-dx*tuck;
     const q=[ [x-dx,y,z-dz], [x+dx,y,z+dz], [x+dx+vx,y+h,z+dz+vz], [x-dx+vx,y+h,z-dz+vz] ];
     const left=j%2?a:c,right=j%2?c:a;
     lowPoly(q,[[left,d,bottom],[right,d,bottom],[right,b,top],[left,b,top]],1);
    }
   });
  }
  function crown(o,id,col,trunk){
   const {x,z,birch,s}=o;
   const phase=TAU*noise(x,z),young=s<1.24;
   const fallColor=birch?0:noise(id,81)>.63?1:noise(id,76)>.33?0:3;
   const key=autumn&&birch?0:!col?6:autumn&&parseInt(col.slice(1,3),16)>parseInt(col.slice(3,5),16)*.92?fallColor:2;
   const k=winter&&birch?6:key;
   // A tilted spine, two open forks, and four to seven sprays. Vary both
   // altitude and span with species so the grove never reads as topiary.
   const spread=(birch?1.74:2.43)*(.75+noise(id,127)*.52);
   const high=(birch?7.03:5.43)+noise(id,11)*1.24;
   if(soft)leaf(k,64,x,2.63*s,z,spread*2.59*s,high*.77*s,palette[k],329,47);
   const base=[x+.107*s,2.65*s,z-.087*s],top=[x+.25*s*cos(phase),high*.75*s,z+.21*s*sin(phase)];
   branch(base,top,(birch?.059:.083)*s,trunk);
   const n=young?5:7;
   if(soft?noise(id,117)>.35:noise(id,117)>.09){
    const count=soft?2:5;
    for(let j=0;j<count;j++){
     const a=phase+2.39*j,w=.66*s+.62*noise(id,j+31);
     const k=winter?11:noise(id,j+138)>.76?10:birch?11:8;
     spray(k,66,x+cos(a)*.56*s,-.044,z+sin(a)*.56*s,w*1.41,.26+.42*noise(id,j+2),a+.86,.74+.27*noise(id,j+31),2,.026,.16,63);
    }
   }
   for(let j=0;j<n;j++){
    const a=phase+j*2.402,t=j/(n-1),reach=(.49+.37*noise(id,j+19))*(1-.6*t)*spread;
    const A=base.map((v,d)=>v+(top[d]-v)*(.12+t*.68));
    const B=[A[0]+cos(a)*reach*s,A[1]+s*(.44+.74*noise(j,id)),A[2]+sin(a)*reach*s];
    if(!soft||j%3===0)branch(A,B,(birch?.033:.048)*s,trunk);
    if(soft&&j%2!==0)continue;
    const w=(1.58+.87*noise(id,201+j))*(birch?1.13:1.24)*(soft?1.18:1);
    const h=(1.85+.84*noise(j+23,id))*(birch?1.22:.94);
    spray(k,64,B[0],B[1]-.51*s,B[2],w*s,h*s,a+.93,.82+.24*t+.09*cos(a),2,.13*s,(.6-t)*.61);
   }
   spray(k,64,top[0],top[1]-.38*s,top[2],spread*1.37*s,high*.38*s,phase,1.06,2,.12*s);
  }
  return {spray,crown,winter,autumn,soft:!!soft};
 }
 const sample=`
  bool vegetation=m>63.5&&m<67.5;
  vec4 plant=vec4(0.);
  if(vegetation){
   plant=texture2D(herbarium,vColor.xy,-.58);
   bool flowers=vColor.x>.75&&vColor.y>.75;
   vec2 xy=fract(vColor.xy*(flowers?8.:4.));
   vec2 outside=abs(xy-.5);
   float fade=1.-smoothstep(.393,.50,max(outside.x,outside.y));
   float cover=m>66.5?.448:m>65.5?.37:.427;
   if(m>66.5){
    float top=.119+.20*h(vec2(floor(13.*xy.x),52.));
    fade*=smoothstep(.0,.12,xy.y-top);
   }
   if(plant.a*fade<cover)discard;
   plant.rgb*=vColor.z/max(.01,plant.a);
  }
 `;
 const vertex=`
  #ifdef BUPT_WEATHER
  if(material>63.5&&material<67.5&&climate.x>.5&&climate.y>.0){
   float tip=1.-fract(color.y*(color.x>.75&&color.y>.75?8.:4.));
   float breeze=sin(dot(point.xz,vec2(.57,.39))+climate.y*1.82)+.45*sin(point.z*2.12+climate.y*3.22);
   float s=(material>65.5?.096:.042)*tip*tip*breeze;
   d+=vec3(s,0.,.35*s);
  }
  #endif
 `;
 const color=`
  if(vegetation){
   float tip=1.-fract(vColor.y*(vColor.x>.75&&vColor.y>.75?8.:4.));
   vec3 V=normalize(vPoint-eye);
   vec2 beamDir=mix(vec2(.63,.55),vec2(-1.36,.69),dusk);
   float edge=pow(max(0.,dot(normalize(beamDir),V.xz)),3.);
   float mottled=.82+.24*n(p*.54+vPoint.y*.27);
   c=plant.rgb*mottled+vec3(.12,.088,.044)*tip*edge;
   if(m>66.5)c=mix(c*vec3(.77,.88,1.05),vec3(.33,.406,.416),.36);
  }else`;
 // Cull contiguous portions of the original VBO without sorting vertices
 // or uploading a second position buffer. Every corner of every triangle
 // participates in the bound. A half metre skirt exceeds blossom sway.
 function viewBatches(v,id){
  if(id!=='shahe'||!v||v.length<21*512)return null;
  const batches=[];
  const span=21*1040,minSpan=21*204;
  for(let i=0;i<v.length;){
   const first=i;
   let left=Infinity,bottom=Infinity,back=Infinity,right=-Infinity,top=-Infinity,front=-Infinity;
   let sky=false;
   for(;i<v.length&&i<first+span;i+=7){
    const x=v[i],y=v[i+1],z=v[i+2];
    if(i>=first+minSpan&&(i-first)%21===0&&
       (right-left>134||front-back>134||x>right+54||x<left-54||z>front+54||z<back-54))break;
    if(v[i+6]===73)sky=true;
    if(x<left)left=x;if(x>right)right=x;
    if(y<bottom)bottom=y;if(y>top)top=y;
    if(z<back)back=z;if(z>front)front=z;
   }
   batches.push({first:first/7,end:i/7,sky,
    x:.5*(left+right),y:.5*(bottom+top),z:.5*(back+front),
    w:.5*(right-left)+.51,h:.5*(top-bottom)+.51,d:.5*(front-back)+.51});
  }
  return batches;
 }
 function renderView(gl,batches,camera){
  const {x,y,z,front,side,up,F,aspect}=camera;
  const planes=[];
  for(const s of [-1,1])for(const axis of [side,up]){
   const k=axis===side?s*F/aspect:s*F;
   const u=front[0]+axis[0]*k,v=front[1]+axis[1]*k,w=front[2]+axis[2]*k;
   planes.push({u,v,w,a:abs(u),b:abs(v),c:abs(w),t:x*u+y*v+z*w});
  }
  drawVisible(gl,batches,planes,false);
 }
 function renderShadow(gl,batches,x,z,span,dx,dz){
  const planes=[];
  for(const sign of [-1,1]){
   planes.push({u:sign,v:dx*sign,w:0,a:1,b:abs(dx),c:0,t:x*sign-span*.5});
   planes.push({u:0,v:dz*sign,w:sign,a:0,b:abs(dz),c:1,t:z*sign-span*.5});
  }
  drawVisible(gl,batches,planes,true);
 }
 function drawVisible(gl,batches,planes,shadow){
  let first=-1,last=0;
  for(let i=0;i<batches.length;i++){
   const q=batches[i];
   let visible=true;
   if(!q.sky||shadow)for(let j=0;j<4;j++){
    const p=planes[j];
    if(q.x*p.u+q.y*p.v+q.z*p.w+q.w*p.a+q.h*p.b+q.d*p.c<p.t){visible=false;break}
   }
   if(!visible)continue;
   if(first<0)first=q.first;
   else if(q.first-last>3*1390){
    gl.drawArrays(gl.TRIANGLES,first,last-first);
    first=q.first;
   }
   last=q.end;
  }
  if(first>=0)gl.drawArrays(gl.TRIANGLES,first,last-first);
 }
 root.BuptBotany={viewBatches,renderView,renderShadow,make,makeAtlas,bind,release,stamp,sample,color,vertex};
})(typeof window==='object'?window:globalThis);
