'use strict';
const $=id=>document.getElementById(id), all=(s)=>Array.from(document.querySelectorAll(s)), world=$('world'), map=$('map'), mx=map.getContext('2d');
const cs=window.CAMPUSES||{}, rad=Math.PI/180;
const season=window.BuptSeasons, herbarium=window.BuptBotany;
if(cs.shahe)window.BuptWindPark?.install(cs.shahe);
const windPark=()=>campusID==='shahe'?window.BuptWindPark:null;
const mats={grass:1,road:2,plaza:3,walk:4,field:5,track:6,water:7,concrete:8};
let material=0;
let campus, campusID, pos=[0,0], yaw=0, pitch=-.04, mode='walk', view='street', dusk=false, touring=false, drag=null, inspectedSpot=null, keys={}, geom=[], faceDefs=[], count=0, gl, program, buffer, mapFit, mapPoints=[], sceneError='', software=null, cpuScene=[], cpuNear=new Map(), cpuLarge=[], lod=null, lastCpu='', camera=null, labelNodes=[];
const palette={modern:['#aa9e88','#4b666a','#cebda0'],brick:['#a06c56','#3b4d4f','#d7bb99'],library:['#c4ac8b','#406e79','#edce9e'],gate:['#ae8f66','#384945','#dbc090'],lab:['#c3b7a3','#55737e','#747f79'],dorm:['#bea184','#536a66','#d4c2a8'],sports:['#a68e72','#426461','#d3b28a'],hall:['#b6876a','#525b57','#d0b393']};
const ground={road:'#4c5051',plaza:'#aba598',field:'#5c7743',track:'#a36150',water:'#456861',court:'#668981',grass:'#687a45',walk:'#a69986'};
const hex=s=>{ if(Array.isArray(s))return s; s=s?.replace('#','')??'777777';return [0,2,4].map(i=>(parseInt(s.slice(i,i+2),16)||0)/255) };
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const noise=(x,z)=>{let p=Math.sin(x*17.19+z*72.31)*43683.631;return p-Math.floor(p)};
const shade=(c,t)=>hex(c).map(x=>clamp(x*t,0,1));
let vertexCount=0,viewBatches=null;
function rawTri(a,b,c,k){vertexCount+=3;if(gl)geom.push(...a,...k,material,...b,...k,material,...c,...k,material)}
function tri(a,b,c,col,lit=1){const k=shade(col,lit);rawTri(a,b,c,k);if(software)faceDefs.push({p:[a,b,c],c:k,lod,material})}
function quad(a,b,c,d,col,lit=1,normal=null){const k=shade(col,lit);rawTri(a,b,c,k);rawTri(a,c,d,k);if(software)faceDefs.push({p:[a,b,c,d],c:k,lod,material,normal})}
function flat(x,y,z,w,d,c){quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c)}
function slab(x,y,z,w,d,c,type){const old=material;material=mats[type]||0;flat(x,y,z,w,d,c);material=old}
let driveSolids=null;
function box(x,y,z,w,h,d,c){const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
 // Collect walls, gates, lamp posts and street furniture from the same
 // scene in WebGL and Canvas. Keep low kerbs and overhead spans passable.
 if(driveSolids&&y<1.42&&t>.29&&w>0&&d>0)driveSolids.push({x,z,w,d});
quad([a,t,l],[b,t,l],[b,t,r],[a,t,r],season?.winter&&t>1.72&&w*d>.86&&Math.min(w,d)>.19?'#bfc8cf':c,1.17,[0,1,0]);
quad([a,y,l],[b,y,l],[b,t,l],[a,t,l],c,.88,[0,0,-1]);quad([a,y,r],[b,y,r],[b,t,r],[a,t,r],c,1.035,[0,0,1]);
quad([a,y,l],[a,y,r],[a,t,r],[a,t,l],c,.72,[-1,0,0]);quad([b,y,l],[b,y,r],[b,t,r],[b,t,l],c,.98,[1,0,0]);}
function crown(x,y,z,w,h,c,n=8){for(let j=0;j<n;j++){const a=j*6.283/n,b=(j+1)*6.283/n;const A=[x+w*Math.cos(a),y,z+w*Math.sin(a)],B=[x+w*Math.cos(b),y,z+w*Math.sin(b)];tri(A,B,[x+.17*w,y+h,z],c,.82+.27*noise(j,x));tri(A,B,[x,y-h*.55,z],c,.65+.25*noise(j,z))}}
// Tree canopy lobes use continuous lighting across vertices; the faceted
// fallback averages the same colors without requiring WebGL.
// Retain the logical triangle count, but draw each whole foliage lobe
// as one alpha-cut, camera-facing leaf cluster on the 2D fallback.
function softwareLeaves(x,y,z,rx,ry,tone,seed,triangles){
 if(!software)return false;
 if(!lod?.far)season?.canopy?.(x,y,z,rx);
 vertexCount+=triangles*3;
 faceDefs.push({p:[[x-rx,y-ry,z],[x+rx,y-ry,z],[x+rx,y+ry,z],[x-rx,y+ry,z]],c:hex(tone),
   material,lod,leaf:Math.floor(Math.abs(seed)*827.3)%4+1});
 return true;
}
const leafTiles=new Map();
function leafTile(q){
 if(q.raw.leaf<0)return herbarium?.stamp(-1-q.raw.leaf,q.d,dusk,Math.max(q.w,q.h));
 const m=q.raw.material,variant=q.raw.leaf%3;
 // Only trees given a warm seasonal tint use the two extra tile groups.
 // Reserve five tone slots, so the amber and gold CPU caches cannot alias
 // a neighbouring green tree, a distant tree, or the twilight version.
 const tint=q.c[0]/(q.c[1]+.001),golden=m===9||season?.current==='autumn'&&(m===17||m===18);
 const tone=golden&&tint>1.04?(tint>1.204?4:3):tint<.78?0:tint<.913?1:2;
 const light=q.c[1]<.351?0:q.c[1]<.44?1:2;
 const far=q.d>119?2:q.d>63?1:0;
 const key=variant+tone*8+light*40+far*120+(dusk?360:0)+(m===18?720:0);
 if(leafTiles.has(key))return leafTiles.get(key);
 const tex=document.createElement('canvas');tex.width=tex.height=m!==18&&season&&season.current!=='original'?144:88;
 const g=tex.getContext('2d');
 if(!g||typeof g.arc!=='function')return null;
 const color=finishColor(shade((season?.palette||['#425939','#536337','#676b39','#aa9330','#a77c29'])[tone],.795+light*.148),[.018,.123,.225][far],dusk?1:0);
 const rgba=(k,a=1)=>'rgba('+color.map(v=>Math.round(v*255*k)).join(',')+','+a+')';
 const seed=variant*72.9;
 function circle(x,y,r,shade){
  g.fillStyle=rgba(shade);
  g.beginPath();g.arc(x,y,r,0,6.284);g.fill();
 }
 if(m===18){
  // Delicate falling fronds; a few little leaves are lit on the sun side.
  for(let j=0;j<3;j++){
   for(let k=0;k<59;k++){
    const y=k*1.46,x=44+8.5*j+10*Math.sin(j*4.2+k*.069+seed)-k*.35;
    if(noise(seed+j,k)<.27)continue;
    circle(x+15*noise(j,k),y,k>46?1.45:2.45,.67+.56*noise(k,j));
   }
  }
  leafTiles.set(key,tex);
  return tex;
 }
 if(season?.brush(g,color,variant)){leafTiles.set(key,tex);return tex}
 for(let j=0;j<21;j++){
  const a=j*2.3999,dist=8+22*noise(j,seed);
  const xx=44+Math.cos(a)*dist,yy=44+Math.sin(a)*dist;
  circle(xx,yy,8.2+7*noise(seed,j),.70+.006*(66-yy));
 }
 for(let j=0;j<115;j++){
  const a=j*2.3999,dist=Math.sqrt(noise(j,seed+.2))*(31+6*Math.sin(5*a+variant));
  const xx=44+Math.cos(a)*dist,yy=44+Math.sin(a)*dist;
  circle(xx,yy,1.7+noise(seed+.1,j)*5.3,.67+.007*(71-yy)+.24*noise(j,seed+3));
 }
 leafTiles.set(key,tex);
 return tex;
}
function foliage(x,y,z,r,tone,seed,form=0){
 const previous=material;material=9;
 const n=8, rings=[], rgb=hex(tone);
 const phi=noise(22,seed)*6.283, ox=(noise(51,seed)-.5)*r*.48, oz=(noise(52,seed)-.5)*r*.45;
 const tall=form===1?1.27:form===2?.77:.96+noise(28,seed)*.18;
 const width=form===1?.83:1;
 const ry=r*tall, rx=r*width;
 if(softwareLeaves(x,y+ry*.08,z,rx,ry*.87,tone,seed,n*6)){material=previous;return}
 if(campusID==='haidian'&&rgb[0]>rgb[1]*1.04&&window.BuptHaidianPrecinct)material=28;
 const cy=[-.56,.02,.57], cr=[.70,1,.65];
 const point=(xx,yy,zz,oxx,oyy,ozz,rand)=>{
  const N=Math.hypot(oxx,oyy,ozz)||1;
  const sun=Math.max(0,(-.63*oxx+.61*oyy-.34*ozz)/N);
  const lum=.70+.29*sun+.12*(oyy/N+.32)+.085*rand;
  return {p:[xx,yy,zz],k:rgb.map((v,k)=>clamp(v*lum+[.020,.024,.011][k]*sun,0,1))};
 };
 for(let row=0;row<3;row++){
  const ring=[];
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n+phi+(.39*row-.35)*.4;
   const f=cr[row]*(.80+noise(i*2.19,seed)*.36+noise(i+52,row+seed)*.13);
   const dx=Math.cos(a)*f,dz=Math.sin(a)*f;
   const dy=cy[row]+(noise(i+17+row,seed)-.48)*.20;
   ring.push(point(x+dx*rx+ox*dy,y+dy*ry,z+dz*rx+oz*dy,dx,dy,dz,noise(i,seed+row*19)));
  }
  rings.push(ring);
 }
 const lo=point(x-ox*.63,y-ry*.76,z-oz*.63,0,-1,0,.2);
 const hi=point(x+ox,y+ry*.93,z+oz,0,1,0,.5);
 function face(...p){
  const push=(a,b,c)=>{
   vertexCount+=3;
   if(gl)for(const v of [a,b,c])geom.push(...v.p,...v.k,material);
  };
  push(p[0],p[1],p[2]);if(p.length===4)push(p[0],p[2],p[3]);
  if(software)faceDefs.push({p:p.map(q=>q.p),c:rgb.map((_,k)=>p.reduce((m,q)=>m+q.k[k],0)/p.length),material,lod});
 }
 for(let i=0;i<n;i++){
  const q=(i+1)%n;
  face(rings[0][i],lo,rings[0][q]);
  for(let row=0;row<2;row++)face(rings[row][i],rings[row+1][i],rings[row+1][q],rings[row][q]);
  face(rings[2][i],rings[2][q],hi);
 }
 material=previous;
}
function drum(x,z,rx,rz,y,h,c,panels=false){
 const n=44;
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,x1=x+rx*Math.cos(a),z1=z+rz*Math.sin(a),x2=x+rx*Math.cos(b),z2=z+rz*Math.sin(b);
  const lum=.86+.19*Math.sin(a-.6);
  quad([x1,y,z1],[x2,y,z2],[x2,y+h,z2],[x1,y+h,z1],c,lum);
  tri([x,y+h,z],[x1,y+h,z1],[x2,y+h,z2],panels?'#e0c8a5':c,1.1);
  if(panels){box(x1,y,z1,.15,h,.15,'#cabeab');}
 }
}
// Share interpolated colour across sloping park patches instead of
// banding the whole mountain face with a single lighting value.
function lowPoly(points,colors,gain,band){
 if(band?.distant&&!software)return;
 const s=colors.map(c=>shade(c,gain));
 if(!band?.distant)vertexCount+=(points.length-2)*3;
 if(gl)for(let i=1;i<points.length-1;i++){
  for(const j of [0,i,i+1])geom.push(...points[j],...s[j],material);
 }
 if(software){
  const c=s[0].map((_,j)=>s.reduce((m,q)=>m+q[j],0)/s.length);
  faceDefs.push({p:points,c,material,lod,band});
 }
}
const detailAPI={lowPoly,softwareLeaves,box,flat,quad,tri,drum,crown,shade,noise,slab,mat:(n,fn)=>{const prev=material;material=typeof n==='string'?mats[n]:n;try{return fn()}finally{material=prev}}};
function model(b){if(window.BuptTrackStructure&&['田径场看台','看台'].includes(b.name))return;if(window.BuptLibraryStructure?.(campusID,b,detailAPI)||window.BuptGateStructure?.(campusID,b,detailAPI))return;if(campusID==='shahe'&&(window.BuptShahePhoto?.dormModel(b,detailAPI)||window.BuptShaheTeachingDetail?.(b,detailAPI)||window.BuptShaheCivicDetail?.(b,detailAPI)||window.BuptShaheFieldDetail?.(b,detailAPI)))return;if(window.BuptArchitecture?.(campusID,b,detailAPI))return;const f=campusID==='shahe'?window.ShaheDetail:window.HaidianDetail;return (typeof f==='function'&&f(b,detailAPI))||build(b)}
function hull(a){
 const u=[...a].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),A=[],B=[];
 const cp=(o,p,q)=>(p[0]-o[0])*(q[1]-o[1])-(q[0]-o[0])*(p[1]-o[1]);
 for(const q of u){while(A.length>1&&cp(A.at(-2),A.at(-1),q)<=0)A.pop();A.push(q)}
 for(const q of u.reverse()){while(B.length>1&&cp(B.at(-2),B.at(-1),q)<=0)B.pop();B.push(q)}
 return A.slice(0,-1).concat(B.slice(0,-1));
}
// Map centerlines can have a footpath ending at the middle of a road.
// Slice just its paving, retaining the route and the lowered curb crossing.
let pavement=null;
function paveToCurb(paths){
 const roads=paths.filter(p=>p.type==='road');
 return paths.flatMap(p=>{
  if(p.type!=='walk')return [p];
  let pieces=[p];
  for(const r of roads){
   if(Math.abs(p.x-r.x)>=(p.w+r.w)*.5||Math.abs(p.z-r.z)>=(p.d+r.d)*.5)continue;
   const next=[];
   function add(l,t,b,d){
    if(b-l>.001&&d-t>.001)next.push({...p,x:(l+b)*.5,z:(t+d)*.5,w:b-l,d:d-t});
   }
   for(const q of pieces){
    const l=q.x-q.w*.5,t=q.z-q.d*.5,b=l+q.w,d=t+q.d;
    const x0=Math.max(l,r.x-r.w*.5),x1=Math.min(b,r.x+r.w*.5);
    const z0=Math.max(t,r.z-r.d*.5),z1=Math.min(d,r.z+r.d*.5);
    if(x1<=x0||z1<=z0){next.push(q);continue}
    add(l,t,x0,d);add(x1,t,b,d);add(x0,t,x1,z0);add(x0,z1,x1,d);
   }
   pieces=next;
  }
  return pieces;
 });
}
function localShade(points,alpha){
 if(gl&&(campusID==='haidian'||(campusID==='shahe'&&window.BuptShaheSurface?.mixSun?.(gl)))&&window.BuptHaidianPrecinct?.sun?.available(gl))return;
 const pts=points.map(([x,z])=>[x,.042,z]);
 if(pts.length<3)return;
 if(gl){
  // Clip the projected footprint BEFORE shading. A tree can stand on a
  // lawn while the edge of its shadow falls on an adjacent tarmac lane.
  const old=material;
  const emit=(poly,path)=>{
   const base=path?(path.color||ground[path.type]||ground.walk):ground.grass;
   material=path?(mats[path.type]||0):mats.grass;
   const color=shade(base,1-alpha*.81);
   for(let i=1;i<poly.length-1;i++)tri(poly[0],poly[i],poly[i+1],color);
  };
  const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[2]);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
  let rest=[pts];
  // Paths later in the scene lie on top. Each split emits only the
  // intersecting portion; outside pieces retain their original surface.
  const surfaces=pavement||campus.paths;
  for(let i=surfaces.length-1;i>=0&&rest.length;i--){
   const path=surfaces[i],{x,z,w,d}=path;
   if(path.lakeMapOnly||path.type==='inlay'||left>=x+w*.5||right<=x-w*.5||top>=z+d*.5||bottom<=z-d*.5)continue;
   if(window.BuptTrackStructure&&(path.type==='track'||path.type==='field'))continue;
   const next=[];
   for(let polygon of rest){
    for(const [axis,value,sign] of [[0,x-w*.5,1],[0,x+w*.5,-1],[2,z-d*.5,1],[2,z+d*.5,-1]]){
     const inside=[],outside=[];
     let a=polygon.at(-1),da=(a[axis]-value)*sign;
     for(const b of polygon){
      const db=(b[axis]-value)*sign;
      if((da<0)!==(db<0)){
       const ratio=da/(da-db);
       const cut=[a[0]+(b[0]-a[0])*ratio,.042,a[2]+(b[2]-a[2])*ratio];
       cut[axis]=value;
       inside.push(cut);outside.push(cut);
      }
      (db<0?outside:inside).push(b);a=b;da=db;
     }
     if(outside.length>=3)next.push(outside);
     polygon=inside;if(polygon.length<3)break;
    }
    if(polygon.length>=3)emit(polygon,path);
   }
   rest=next;
  }
  for(const poly of rest)emit(poly,null);
  material=old;
 }
 else if(software)faceDefs.push({p:pts,c:hex('#303945'),shadow:alpha});
}
function sunShadows(){
 for(const b of campus.buildings){
  if(b.w<4||b.d<4||b.h<3||b.type==='gate')continue;
  const q=[[b.x-b.w/2,b.z-b.d/2],[b.x+b.w/2,b.z-b.d/2],[b.x+b.w/2,b.z+b.d/2],[b.x-b.w/2,b.z+b.d/2]];
  const x=b.h*(campusID==='shahe'?(dusk?1.36:-.63):(dusk?1.22:.66)),z=-b.h*(dusk?.69:.55);
  localShade(hull([...q,...q.map(([a,b])=>[a+x,b+z])]),dusk?.235:.235);
 }
}
function build(b){
 let {x,z,w,d,h}=b;const type=b.type||'modern', p=palette[type]||palette.modern, main=b.color||p[0];
 if(type==='stone'){
   flat(x,.042,z,w*1.3,d*1.7,'#c3ae89');crown(x,h*.34,z,w*.50,h*.65,'#958a77',7);return;
 }
 if(type==='fountain'){
   drum(x,z,w/2,d/2,0,.38,'#b9b9a1');drum(x,z,w*.44,d*.44,.38,.014,'#668b8c');
   drum(x,z,.44,.44,.385,Math.max(.5,h*.68),'#c2d8d3');
   for(let j=0;j<10;j++){const a=j*Math.PI/5;box(x+Math.cos(a)*w*.25,.4,z+Math.sin(a)*d*.25,.105,.5+.36*noise(j,x),.105,'#bacfcb')}return;
 }
 if(type==='gate'){
   const rot=b.orientation==='east'||b.orientation==='west', W=rot?d:w, D=rot?w:d;
   const aw=Math.min(W*.72,27), ah=Math.max(h,3.5), col=(W-aw)/2;
   const block=(shift,y,wide,height,depth,c)=>box(x+(rot?0:shift),y,z+(rot?shift:0),rot?depth:wide,height,rot?wide:depth,c);
   if(campusID==='shahe'&&b.orientation==='west'){
    for(const sign of [-1,1]){block(sign*(aw/2+col*.55),0,col,1.2,D,'#713f36');
      for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(noise(i+12*sign,j)>.30)block(sign*(aw/2+col*.5)+col*(i-1.5)*.24,1.2+j*(ah-1.2)/4,col*.238,(ah-1.2)/4-.05,D*.78,shade('#a05d48',.80+.26*noise(j,i)));
    }return;
   }
   if(campusID==='shahe'&&b.orientation==='south'){
     for(const e of [-1,1])for(let i=0;i<7;i++){const u=i/6, off=(aw*.28+i*W*.048)*e;
       box(x+off,0,z-2.7*u*u,W*.055,ah*(.89-.45*u),Math.max(1,D*.72),shade('#9c6450',.91+.07*u));
     }return;
   }
   block(-aw/2-col/2,0,col,ah,D,p[2]);block(aw/2+col/2,0,col,ah,D,p[2]);block(0,ah*.74,W,ah*.29,Math.max(.8,D*.50),main);block(0,ah*1.03,W+1,.23,D*.72,p[2]);return;
 }
 if(type==='bell'){
   const k=Math.min(w,d);box(x,0,z,k,.27,k,'#c5bbae');
   const band=(Y,A,S)=>Array.from({length:4},(_,j)=>{const t=A+(j+.5)*Math.PI/2;return [x+Math.cos(t)*k*S,Y,z+Math.sin(t)*k*S]});
   let a=band(.26,0,.36),b2=band(h*.43,.47,.25),c=band(h*.79,-.14,.31);
   for(let j=0;j<4;j++){const i=(j+1)%4;tri(a[j],a[i],b2[j],'#e7dfcb',1-j*.075);tri(a[i],b2[j],b2[i],'#d7d0be',.89+j*.035);quad(b2[j],b2[i],c[i],c[j],'#e4dbc6',.85+j*.07)}
   const clock=k*.51,y=h*.78, hh=h*.23;
   box(x,y,z,clock,hh,clock,'#e8e0ce');
   for(const e of [-1,1]){
     box(x,y+hh*.48,z+e*(clock*.5+.022),clock*.047,hh*.29,.045,'#384648');
     box(x+clock*.085,y+hh*.44,z+e*(clock*.5+.026),clock*.19,hh*.084,.051,'#384648');
     box(x+e*(clock*.5+.025),y+hh*.47,z,.045,hh*.29,clock*.047,'#384648');
     box(x+e*(clock*.5+.027),y+hh*.44,z+clock*.085,.051,hh*.084,clock*.19,'#384648');
   }
   return;
 }
 if(type==='tower'){
   const k=Math.min(w,d);box(x,0,z,k,.4,k,'#b0aa96');
   const leg=k*.23;
   for(let a of [-1,1])for(let b of [-1,1])box(x+a*leg,.4,z+b*leg,.21,h*.88,.21,'#cecec8');
   for(let i=1;i<8;i++){const y=h*i*.11;
    for(let a of [-1,1]){box(x,y,z+a*leg,leg*2+.22,.14,.17,'#d5d4cc');box(x+a*leg,y,z,.17,.14,leg*2+.22,'#d5d4cc');
     for(let m=0;m<12;m++){const d1=(m/11-.5)*leg*2;const y1=y+h*.10*m/11;box(x+d1,y1,z+a*leg,.17,.22,.14,'#c6c9c5');box(x+a*leg,y1,z+d1,.14,.22,.17,'#c6c9c5')}
    }
   }
   drum(x,z,k*.4,k*.4,h*.86,h*.14,'#837697');return;
 }
 if(type==='library'&&campusID==='shahe'){
   flat(x+1.5,.028,z+1.6,w+4,d+6,'#657052');box(x,0,z,w,.32,d,'#ceb792');box(x,.32,z,w,4.4,d,'#946656');
   for(let i=0;i<11;i++){const xx=x+((i+.5)/11-.5)*w*.94;box(xx,.72,z+d/2+.05,w*.055,2.65,.14,'#4c6c74');box(xx,.72,z-d/2-.05,w*.055,2.65,.14,'#4c6c74')}
   const rx=w*.432,rz=d*.423;drum(x,z,rx,rz,4.7,Math.max(2,h-5.2),'#547d86',true);drum(x,z,rx+.28,rz+.28,h-.52,.52,'#c7b19b');drum(x,z,rx+.08,rz+.08,4.75,.18,'#d0b89a');drum(x,z,rx+.1,rz+.1,4.75+(h-5.2)*.55,.12,'#c3b39c');
   box(x,.05,z+d/2+2,w*.34,.22,4,'#cabb9e');box(x,.28,z+d/2+1.25,w*.32,.23,2.5,'#c3b497');return;
 }
 if(![x,z,w,d,h].every(Number.isFinite)||w<1||d<1||h<.8)return;
 slab(x,.028,z,w+3,d+3,'#8b8478','plaza');
 box(x,0,z,w+.6,.37,d+.6,shade(p[2],.72));
 box(x,.38,z,w,h-.38,d,hex(main).map((v,i)=>v*.91+[.064,.060,.055][i]));
 box(x,h,z,w+.55,.23,d+.55,p[2]);
 if(h>4&&type!=='sports'){
  const floors=Math.min(16,Math.max(1,Math.floor((h-1.4)/3.3)));
  const step=(h-1.1)/floors, front=Math.min(27,Math.max(2,Math.round(w/3.5))), side=Math.min(19,Math.max(2,Math.round(d/3.5)));
  for(let f=0;f<floors;f++){
   const y=.8+f*step, ht=Math.min(1.9,step*.64);
   for(const k of [-1,1]){
     const pane=(isFront,i,total)=>{
      const size=isFront?w:d, span=size/total, a=(i-(total-1)/2)*span*.95;
      const put=(u,v,width,high,t,c,shift)=>{
       const xf=x+u, zz=z+u, a=z+k*(d/2+shift+t/2), b=x+k*(w/2+shift+t/2);
       const l=width/2,U=v+high, light=k===1?1:.88;
       if(isFront)quad([xf-l,v,a],[xf+l,v,a],[xf+l,U,a],[xf-l,U,a],c,light,[0,0,k]);
       else quad([b,v,zz-l],[b,v,zz+l],[b,U,zz+l],[b,U,zz-l],c,light,[k,0,0]);
      };
      const wide=span*(type==='library'?.82:type==='lab'?.73:.60), bright=noise(a+19*k,f+z);
      put(a,y-.08,wide+.16,ht+.17,.08,'#3f3c36',.024);
      put(a,y,wide,ht,.074,shade(p[1],.80+.39*bright),.078);
      // Thin sills, aluminium mullions and lintel shadows add depth to each bay.
      if(f<3||i%4===0){
        const old=lod;lod={max:93};
        put(a,y-.065,wide+.23,.085,.23,shade(p[2],.98),.133);
        put(a+wide*.16,y+.012,.055,ht-.006,.08,'#818581',.137);
        if(bright>.76)put(a-wide*.28,y+ht*.69,wide*.35,ht*.14,.028,'#b0a897',.142);
        lod=old;
      }
     };
     for(let i=0;i<front;i++)pane(true,i,front);
     for(let i=0;i<side;i++)pane(false,i,side);
   }
   if(['modern','library','lab'].includes(type)&&f>0){box(x,y-.14,z,w+.12,.105,d+.12,p[2])}
  }
  if(type==='library'||type==='hall'){if(b.facade==='west'){box(x-w/2-1.4,.26,z,3.1,.23,d*.36,p[2]);box(x-w/2-.65,2.9,z,1.85,.33,d*.37,p[2])}else{box(x,.26,z+d/2+1.4,w*.36,.23,3.1,p[2]);box(x,2.9,z+d/2+.65,w*.37,.33,1.85,p[2])}}
  if(b.name==='未来学习大楼'){
    const pier=Math.max(1, d*.027), mid=x-w/2-.16;
    for(const q of [-.29,-.14,.14,.29])box(mid,.38,z+d*q,.45,h-.25,pier,'#eee2d0');
    box(mid,h-.46,z,.45,.48,d*.64,'#eee2d0');
   }
   if(['modern','lab','hall','brick','dorm'].includes(type)&&d>11&&w>12){
    const along=b.facade!=='west', ww=Math.min(along?w*.32:d*.32,13), p0=along?z+d/2:x-w/2;
    const entrance=(u,y,w,h,t,c,n)=>along?box(x+u,y,p0+n,w,h,t,c):box(p0-n,y,z+u,t,h,w,c);
    entrance(0,.11,ww+.6,.17,2.65,'#989184',1.22);
    entrance(0,.26,ww+.3,.16,2.02,'#aaa296',.91);
    entrance(0,.43,ww,2.54,.11,'#394142',.13);
    for(let k=-2;k<=2;k++)entrance(k*ww/6,.47,.086,2.44,.09,'#a0a29a',.22);
    entrance(0,3.04,ww+.6,.19,1.65,shade(p[2],.85),.80);
   }
   if(h>11){box(x+w*.18,h+.23,z-d*.08,w*.23,1.35,d*.26,shade(main,.90))}
 }
}
function stem(x,z,r,h,c,i,birch=false){
 const previous=material;material=10;
 const a=[],b=[],n=7;
 for(let j=0;j<n;j++){const d=j*6.283/n,rx=r*(.87+noise(i,j)*.29)*Math.cos(d),rz=r*(.87+noise(j,i)*.29)*Math.sin(d);
  a.push([x+rx,0,z+rz]);b.push([x+rx*.63+.11*h/2.75,h,z+rz*.64-.09*h/2.75]);}
 for(let j=0;j<n;j++){
  const k=(j+1)%n;quad(a[j],a[k],b[k],b[j],c,.76+.36*noise(j,i));
  if(!birch)continue;
  // Offset ink-like growth scars from the tapered bark, not a cylinder.
  const mark=(t,p)=>[0,1,2].map(w=>{
   const q=mix(mix(a[j][w],b[j][w],t),mix(a[k][w],b[k][w],t),p);
   return w===1?q:q+.002*(w===0?Math.cos:Math.sin)((j+.5)*6.283/n);
  });
  for(let q=0;q<4;q++){
   const t=.043+q*.208+noise(i+q,j)*.119,hp=.004+noise(i,j+q)*.006;
   const p=noise(j,i+q)*.29,r=1-noise(i,j+15*q)*.29;
   tri(mark(t,p),mark(t+hp,r),mark(t+hp*1.39,p+.18),'#51483c');
  }
 }
 material=previous;
}
function treeFork(a,b,r,c){
 const prev=material;material=10;
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1;
 const ux=-dz/L,uz=dx/L;const uy=Math.hypot(dx,dz)/Math.hypot(dx,dy,dz);
 const ring=(p,r)=>[0,1,2,3].map(i=>{
  const t=i*Math.PI/2+.27,S=Math.sin(t),C=Math.cos(t);
  return [p[0]+r*(C*ux-S*dx/L*dy/Math.hypot(dx,dy,dz)),p[1]+r*S*uy,p[2]+r*(C*uz-S*dz/L*dy/Math.hypot(dx,dy,dz))];
 });
 const ring1=ring(a,r),ring2=ring(b,r*.43);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad(ring1[i],ring1[j],ring2[j],ring2[i],c,.77+i*.07)}
 material=prev;
}
function streetDetails(paths){
 // These small scene props are visual approximations, not inventories.
 const above=(x,z)=>paths.findLast(p=>p.type!=='inlay'&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2);
 const blocked=(x,z)=>(campusID==='haidian'&&window.BuptHaidianPrecinct?.paving(x,z))||
   (campusID==='shahe'&&window.BuptShaheTeachingDetail?.paving?.(x,z))||campus.buildings.some(b=>Math.abs(x-b.x)<b.w/2+1&&Math.abs(z-b.z)<b.d/2+1);
 for(let i=0;i<paths.length;i++){
  const p=paths[i];if(!['road','plaza','walk'].includes(p.type))continue;
  const vert=p.d>p.w,L=Math.max(p.w,p.d),S=Math.min(p.w,p.d);
  if(L<16)continue;
  for(const k of [-1,1]){
   for(let n=-L/2+3;n<L/2-2;n+=2.7){
    const edge=S/2+.38, x=p.x+(vert?k*edge:n),z=p.z+(vert?n:k*edge);
    if(blocked(x,z)||above(x,z))continue;
    const d=.17+noise(x,z)*.24;
    lod={max:30};
    for(let j=0;j<4;j++){
      const a=noise(j,x+z)*6.283, dx=Math.cos(a),dz=Math.sin(a);
      const tx=x+(noise(j+3,z)-.5)*.48,tz=z+(noise(j+8,x)-.5)*.4,h=.11+noise(z+j,x)*.20;
      const col=['#777a48','#76804c','#9d9762','#54613a'][j];
      tri([tx-dx*.025,0,tz-dz*.025],[tx+dx*.025,0,tz+dz*.025],[tx+dz*d*.40,h,tz-dx*d*.40],col);
      tri([tx-dz*.024,0,tz+dx*.024],[tx+dz*.024,0,tz-dx*.024],[tx+dx*d*.33,h*.8,tz+dz*d*.33],shade(col,.89));
    }
    lod=null;
   }
   if(p.type!=='road')continue;
   for(let n=-L/2+13;n<L/2-9;n+=32){
    const off=k*(S/2+.69),x=p.x+(vert?off:n),z=p.z+(vert?n:off);
    if(blocked(x,z)||above(x,z))continue;
    lod={max:135};
    box(x,0,z,.24,.16,.24,'#777870');box(x,.16,z,.094,4.05,.094,'#676b64');
    const a=k*-.28;box(x+(vert?a:0),4.09,z+(vert?0:a),vert?.64:.10,.064,vert?.10:.64,'#676b64');
    box(x+(vert?a*1.8:0),4.055,z+(vert?0:a*1.8),vert?.35:.16,.065,vert?.16:.35,'#b1b5a4');
    lod=null;
   }
  }
 }
}
// Software has no per-pixel wall shader. Bake the local building material
// response once per face, before culling or fog. Don't alter geometry,
// dark outlines, labels, blue running surfaces or dynamic actor pigments.
function paperStock(c,m,x,y,z,low,glass,tall){
 if(m===3||m===4){
  const l=.213*c[0]+.715*c[1]+.072*c[2];
  return [.81*c[0]+.19*l-.019,.81*c[1]+.19*l-.008,.81*c[2]+.19*l+.008];
 }
 if(low||tall<.05||m>=58||m===9||m===10)return c;
 if(glass){
  const t=clamp((y-1.4)/8,0,1), a=t*t*(3-2*t),v=.022*(noise(x+z,9.2)-.5);
  return [c[0]*.58+.058+.101*a+v,c[1]*.59+.081+.127*a+v,c[2]*.61+.085+.168*a+v];
 }
 if((!m||campusID==='shahe'&&(m===20||m===26||m===43))&&c[0]>1.21*c[1]&&c[1]>1.05*c[2]&&y>.12){
  const l=.213*c[0]+.715*c[1]+.072*c[2], gain=.875+.09*clamp(y/1.93,0,1);
  return c.map(v=>(.805*v+.195*l)*gain);
 }
 return c;
}
function compileScene(){
 season?.begin(campusID,dusk,!!software,world);leafTiles.clear();
 const seasonalLod=max=>{lod=max&&software?{max}:null};
 driveSolids=window.BuptDriveModel?.terrain?[]:null;
 geom=[];faceDefs=[];vertexCount=0;const [l,t,r,b]=campus.worldBounds||campus.bounds;
 if(software)season?.startExposure?.(campus.worldBounds||campus.bounds);
 slab((l+r)/2,-.05,(t+b)/2,r-l+1000,b-t+1000,'#617044','grass');
 for(let z=Math.floor((t-32)/23)*23;z<b+32;z+=23)for(let x=Math.floor((l-32)/23)*23;x<r+32;x+=23)slab(x,-.016,z,23,23,shade('#63754a',.91+noise(x,z)*.12),'grass');
 const paths=campus.paths||[];
 pavement=paveToCurb(paths);
 const trackCourts=window.BuptTrackStructure?.mapCourts?.(campusID)||[];
 pavement.forEach((p,i)=>{
  if(p.lakeMapOnly||p.customCourt&&window.BuptShahePhoto)return;
  if(window.BuptTrackStructure&&['track','field'].includes(p.type))return;
  const y=.003+Math.min(i,200)*.000085;
  if(p.type==='inlay'){flat(p.x,.022,p.z,p.w,p.d,p.color||'#776c62');return}
  if(p.type==='water'){
   slab(p.x,y+.0001,p.z,p.w,p.d,shade(ground.water,.96+.06*noise(p.x,p.z)),'water');
   const j=Math.floor(p.z*.33);
   if(j%2===0&&p.w>8){
    for(let k=0;k<Math.min(14,Math.floor(p.w/3.7));k++){
     const px=p.x+(noise(k,j)-.5)*p.w*.84, pz=p.z+(noise(k+16,j)-.5)*p.d*.7;
     flat(px,y+.001,pz,Math.min(p.w*.10,.8+2.3*noise(k+5,j)),.032,shade('#8aa39a',.87+.25*noise(k,j+3)));
    }
   }return;
  }
  if(p.type==='track'){
   slab(p.x,y,p.z,p.w,p.d,ground.track,'track');
   for(let j=1;j<=3;j++)for(const s of [-1,1]){flat(p.x,y+.001,p.z+s*(p.d/2-1.2*j),p.w-.8*j,.13,'#e0d4bf');flat(p.x+s*(p.w/2-1.2*j),y+.001,p.z,.13,p.d-.8*j,'#e0d4bf')}
  }else{
   slab(p.x,y+.001,p.z,p.w,p.d,p.color||ground[p.type]||ground.walk,p.type);
   if(p.type==='road'){const vert=p.d>p.w,L=Math.max(p.w,p.d),W=Math.min(p.w,p.d);
    const part=(q,o,len,w,yy,c)=>flat(p.x+(vert?o:q),yy,p.z+(vert?q:o),vert?w:len,vert?len:w,c);
    for(const side of [-1,1]){
     for(let n=-L/2+.6;n<L/2-.4;n+=1.25){
      const e=side*(W/2+.095),x=p.x+(vert?e:n),z=p.z+(vert?n:e);
      const crossing=paths.some(q=>q!==p&&['road','walk','plaza'].includes(q.type)&&Math.abs(x-q.x)<q.w*.5+.27&&Math.abs(z-q.z)<q.d*.5+.27);
      if(crossing)continue;
      part(n,side*(W/2-.16),1.25,.32,y+.005,'#65635a');
      const ch=shade('#a39d8f',.92+.14*noise(x,z));
      lod={max:128,curb:true};
      box(x,.006,z,vert?.22:1.21,.113,vert?1.21:.22,ch);
      if(season&&season.current!=='original'){
       if(!season.winter)lod={max:22};
       season.curb(detailAPI,x,z,vert,side);
      }
      lod=null;
     }
     if(W>=6.8)for(let n=-L/2+5;n<L/2-4;n+=10){if(noise(n,p.x)>.26)part(n,side*(W/2-.39),3.3,.068,y+.008,'#9c9b85')}
    }
   }
   if(p.type==='field'){for(const a of [-.43,.43])flat(p.x+p.w*a,y+.002,p.z,.12,p.d*.86,'#dbe1ac');for(const a of [-.43,0,.43])flat(p.x,y+.002,p.z+p.d*a,p.w*.86,.12,'#dbe1ac')}
   if(p.type==='court'){
    const ww=p.w*.83,dd=p.d*.82;
    for(const a of [-.5,.5]){flat(p.x+a*ww,y+.002,p.z,.095,dd,'#e0dbc9');flat(p.x,y+.002,p.z+a*dd,ww,.095,'#e0dbc9')} 
    const across=p.w>p.d;flat(p.x,y+.002,p.z,across?.1:ww,across?dd:.1,'#e0dbc9');
   }

  }
 });
 window.BuptTrackStructure?.(campusID,campus,detailAPI);
 sunShadows();
 if(campusID==='shahe')window.BuptShaheCivicDetail?.grounds?.(campus,detailAPI);
 if(campusID==='haidian'){
  const distanceBand=software?(band,fn)=>{const prev=lod;lod=band;try{fn()}finally{lod=prev}}:null;
  window.BuptHaidianPrecinct?.grounds({...detailAPI,distanceBand});
 }
 campus.buildings.forEach(b=>{
  const first=faceDefs.length;
  if(campusID!=='haidian'||!window.BuptHaidianPrecinct?.model(b,detailAPI))model(b);
  if(software&&campusID==='shahe'&&b.type==='library')season?.castArcade?.(b,faceDefs,first);
 });
 const fieldwork=(windPark()||window.BuptCampusEcology)&&herbarium?.make({gl,soft:software,variant:season?.current||'original',
  lowPoly,noise,mat:detailAPI.mat,branch:treeFork,
  leaf(k,m,x,y,z,w,h,c,range,min=0){
   const r=.45*w,v=.438*h,cy=y+.494*h;
   if(m===64||m===65)season?.canopy?.(x,cy,z,r);
   vertexCount+=12;
   faceDefs.push({p:[[x-r,cy-v,z],[x+r,cy-v,z],[x+r,cy+v,z],[x-r,cy+v,z]],
    material:m,c,leaf:-1-k,lod:{max:range,min,far:m===67||min>0}});
  }});
 for(let i=0;i<(campus.trees||[]).length;i++){
  let o=campus.trees[i]; let {x,z}=o, s=o.s||1;
  if(trackCourts.some(p=>Math.abs(x-p.x)<p.w/2+.42&&Math.abs(z-p.z)<p.d/2+.42))continue;
  const base=o.tint||['#526549','#506a4a','#667b47','#5e6f49','#526443','#737b50'][i%6];
  const col=season?season.crown(o,i,base):base;
  const shaded=col&&software&&campusID==='haidian'&&window.BuptHaidianPrecinct?.canvasTreeShade?.(o,i,dusk,localShade,noise);
  if(col&&!shaded&&i%2===0){
   const dx=campusID==='shahe'?(dusk?1.36:-.63):(dusk?1.22:.66),dz=dusk?-.69:-.55;
   const points=[[-1.2,-.71],[.08,-1.16],[1.15,-.42],[1.31,.83],[.42,1.25],[-.86,.74]]
    .map(([u,v])=>[x+s*(u+3.69*dx),z+s*(v+3.69*dz)]);
   localShade(hull([[x,z],...points]),.16);
  }
  const trunk=o.birch?'#e0d8c6':['#655544','#746855','#5c4c3d','#8c826f','#6f6250'][i%5];
  const taper=o.tint ? .718 : 1;
  stem(x,z,.15*s*taper,2.75*s,trunk,i,o.birch);
  const old=lod;lod={max:40};
  const roots=6;
  for(let j=0;j<roots;j++){const a=j*6.283/roots,dx=Math.cos(a),dz=Math.sin(a);
    tri([x+dx*.12,.29*s*taper,z+dz*.12],[x+dz*.10,.03,z-dx*.10],[x+dx*.58*s*taper,.018,z+dz*.58*s*taper],shade(trunk,.81+noise(j,i)*.26));
  }
  lod=old;

  if(o.park&&fieldwork){fieldwork.crown(o,i,col,trunk);continue}
  if(fieldwork&&window.BuptCampusEcology?.canopy(campusID,o,i,col,trunk,fieldwork,treeFork))continue;
  if(!col){season.winterCrown(detailAPI,o,i,localShade,seasonalLod);continue}
  const form=i%6===1?1:i%6===4?2:0;
  const rt=noise(i+10,26)*6.283,T=Math.sin(rt),U=Math.cos(rt);
  const nearLod=software?{max:90}:null;lod=nearLod;
  foliage(x+.1*s*T,(4.04+noise(i,67)*.52)*s,z+.17*s*U,(1.22+noise(4,i)*.27)*s,col,i+3,form);
  for(let j=0;j<2;j++){
   const a=rt+j*3.03+.37, offs=(.49+noise(i+2,j)*.51)*s,
         tx=x+Math.sin(a)*offs,tz=z+Math.cos(a)*offs,ty=(3.22+noise(i,j+8)*.69)*s;
   treeFork([x+.065*s,(1.88+j*.28)*s,z-.071*s],[tx,ty+.14*s,tz],.071*s,trunk);
   foliage(tx,ty,tz,(.83+noise(i+1,j)*.43)*s,shade(col,.94+j*.12),i*3+j+26,form);
  }
  lod={max:47};
  for(let j=0;j<6;j++){
   const a=rt+j*6.283/6+noise(i,j+7)*.61, rr=(.76+.80*noise(i,j))*s, yy=(3.16+noise(j,i)*1.6)*s;
   foliage(x+Math.sin(a)*rr,yy,z+Math.cos(a)*rr,(.40+noise(i+22,j)*.37)*s,shade(col,.86+.25*noise(i+9,j)),i*4+j,form);
  }
  lod=null;
  if(software){lod={min:79,far:true};foliage(x,3.78*s,z,1.67*s,shade(col,1.03),i+50);lod=null;}
 }
 season?.scatter(detailAPI,seasonalLod);
 streetDetails(paths);
 window.BuptLakeStructure?.(campusID,detailAPI);
 if(campusID==='shahe')window.BuptShahePhoto?.ground(detailAPI);
 if(campusID==='shahe'){
  window.BuptShaheFieldDetail?.landscape?.(campus,detailAPI);
 }
 window.BuptCampusEcology?.geometry(campus,campusID,fieldwork,detailAPI);
 windPark()?.geometry(detailAPI,window.BuptSeasons?.current,fieldwork);
 if(gl)window.BuptWindPark?.atmosphere?.(detailAPI);
 pavement=null;
 if(driveSolids){
  driveNet=window.BuptDriveModel.terrain(campus,life,driveSolids,trackCourts);
  driveSolids=null;
 }
 count=vertexCount;lastCpu='';
 if(gl){
  const vertices=new Float32Array(geom);
  viewBatches=herbarium?.viewBatches(vertices,campusID);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  window.BuptShaheSurface?.prepare(gl,vertices,campusID);
 }
 else if(software){
  // A software renderer cannot issue a single packed draw like WebGL.
  // Cache bounds and spatially page by size so sub-pixel screws behind the
  // visitor don't each allocate a clipped polygon on every camera movement.
  cpuScene=[];cpuNear=new Map();cpuLarge=[];
  const {floor,sqrt,min,max}=Math;
  for(const {p,c,shadow,lod,normal,material,leaf,band} of faceDefs){
   let x=0,z=0,base=Infinity,top=-Infinity,radSq=0;
   for(const v of p){x+=v[0];z+=v[2];base=min(base,v[1]);top=max(top,v[1])}
   x/=p.length;z/=p.length;
   for(const v of p){const a=v[0]-x,b=v[2]-z;radSq=max(radSq,a*a+b*b)}
   // A planked deck / raised paving must paint with its supporting slab,
   // never be depth-sorted as a wall against it.
   const low=shadow!==undefined||top<=.041||
       (campusID==='shahe'&&top===base&&top<=.095&&material!==58&&(!normal||x< -254&&z>26&&normal[1]===1))||
       // Keep the lawn in S1 below its interlocking bands of paving.
       // Rear apron faces above .14 are the walkable raised landing.
       (campusID==='shahe'&&x>162&&x<252&&z>20&&z<102&&top===base&&top<=.14&&normal?.[1]===1);
   const extent=sqrt(radSq),tall=top-base, y=(base+top)*.5;
   const isGlass=material<58&&material!==32&&!low&&c[2]>c[0]*1.095&&c[1]>c[0]*1.06&&c[0]<.68;
   const size=max(tall,extent),range=material===59?848:lod?.max??(
     lod?.far ? 390:low? (size<.26?45:size<1?87:370+extent):
     size<.09?21:size<.39?48:size<.97?70:size<2?157:size<5?225:370+extent);
   const source=season?season.ground(c,material,y):c;
   const face={p,c:paperStock(source,material,x,y,z,low,isGlass,tall),leaf,x,y,z,low,extent,tall,shadow,isGlass,lod,normal,material:campusID==='shahe'&&material===39?4:material,index:cpuScene.length,
     radius:sqrt(radSq+tall*tall*.25),range2:range*range};
   if(band)face.band=band;
   cpuScene.push(face);
   if(extent>12||material===59){cpuLarge.push(face);continue}
   const i=floor(x/14),j=floor(z/14),key=(i+100)*65536+(j+100)*256+
      (range<25?1:range<=48?2:range<90?3:range<180?4:range<320?5:6);
   let page=cpuNear.get(key);
   if(!page){
    page={faces:[],x:(i+.5)*14,z:(j+.5)*14,b:base,t:top,ext:extent,max:range};
    cpuNear.set(key,page);
   }
   page.b=min(page.b,base);page.t=max(page.t,top);
   page.ext=max(page.ext,extent);page.max=max(page.max,range);page.faces.push(face);
  }
  for(const page of cpuNear.values()){
   page.y=(page.b+page.t)*.5;
   page.radius=sqrt((10+page.ext)**2+((page.t-page.b)*.5)**2);
  }
 }
 faceDefs=[];
 geom=[];
}
const haidianSun=window.BuptHaidianPrecinct?.sun;
const vs=`attribute vec3 point;attribute vec3 color;attribute float material;varying float m;uniform vec3 eye,side,up,front;uniform float focal,aspect;varying vec3 vColor;varying vec3 vPoint;varying float distanceV;${haidianSun?.declarations||''}${season?.vertexUniforms||''}void main(){vec3 d=point-eye;${season?.vertex||''}${herbarium?.vertex||''}float z=dot(d,front);vColor=color;m=material;vPoint=point;distanceV=length(d);${window.BuptWindPark?.skyVertex?.(haidianSun)||''}${haidianSun?.vertex||''}gl_Position=vec4(dot(d,side)*focal/aspect,dot(d,up)*focal,z*1.00016-.24002,z);}`;
const fs=`precision highp float;
varying vec3 vColor,vPoint;
varying float distanceV,m;
uniform float dusk,shaheScene;
${herbarium?'uniform sampler2D herbarium;':''}
${season?.vertexUniforms||''}
uniform vec3 eye;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 grade(vec3 c,float d){
  // A cool bounce belongs to the shadows; sunlight stays on the shoulders.
  // Compress only vivid pigments. Neutral lettering and pavement retain
  // their value range, blue track rubber and blood-orange brick stay local.
  float lum=dot(c,vec3(.2126,.7152,.0722));
  float chroma=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
  float pigment=smoothstep(.16,.55,chroma);
  float tone=smoothstep(.032,.99,lum);
  float bounce=(1.-tone)*(1.-tone);
  c=mix(vec3(lum),c,1.-.185*pigment);
  c+=(tone-lum)*.107;
  c+=mix(vec3(.027,.047,.071),vec3(.045,.044,.075),d)*bounce;
  c+=vec3(.026,.012,-.006)*tone;
  c-=max(vec3(0.),c-.824)*.275;
  return clamp(c,0.,1.);
}
${window.BuptShaheSurface?.fragment||''}
${haidianSun?.declarations||''}
${haidianSun?.fragment||''}
void main(){
 if(m<0.){gl_FragColor=vec4(vColor,-m);return;}
 vec2 p=vPoint.xz;
 ${window.BuptWindPark?.skyFragment||''}
 ${herbarium?.sample||''}
 ${haidianSun?.caster||''}
 vec3 c=vColor;
 // On a 700 m road slab interpolated vertex distances can exceed 300 m
 // immediately under the player, wrongly fogging the lane but not its shadows.
 float groundDistance=length(eye-vPoint);
 float near=1.-smoothstep(12.,97.,groundDistance), fine=1.-smoothstep(5.,33.,groundDistance);
 float grain=(h(floor(p*88.+vPoint.y*21.))-.5)*fine;
 float stain=n(p*1.58)-.5,broad=n(p*.34)-.5;
 ${herbarium?.color||''}
 ${window.BuptWindPark?.fragment||''}
 ${window.BuptShaheSurface?'if(shaheScene>.5 && ((m>6.5 && m<7.5) || m>10.5)){c=shaheSurface(c,p,length(eye-vPoint));}else':''}
 ${window.BuptHaidianPrecinct?.lawnGL||''}
 ${window.BuptShaheSurface?.lawnGL||''}
 if(m<.085&&vPoint.y<.046){
  // Don't evaluate a vertical wall texture on horizontal stone. The
  // C-library's shared paving continues beneath both overhead galleries.
  float k=h(floor(p*67.))-.5;
  c*=1.+stain*.108+broad*.107+k*.105*fine;
  if(shaheScene>.5&&p.x>25.&&p.x<143.&&abs(p.y+83.)<10.4&&vPoint.y>=.028){
   vec2 cell=p/vec2(1.18,.761);
   vec2 rim=abs(fract(cell+.5)-.5);
   float gap=1.-smoothstep(.003,.016,min(rim.x,rim.y));
   float shoulder=smoothstep(5.72,11.53,abs(p.y+83.));
   c*=.956+.079*(h(floor(cell))-.5)*near-.182*fine*gap-.177*shoulder;
   c+=vec3(.021,.028,.036)*n(p*.92);
  }
 }else if(m>.38&&m<.49){
  // Near characters use the palette painted onto their mesh, not wall texture.
  c*=1.+(n(vec2(p.x+p.y,vPoint.y)*12.)-.5)*.018*fine;
 }else if(m>.5&&m<1.5){
  float dirt=smoothstep(.62,.89,n(p*.83)+stain*.26);
  c=mix(c*(1.+broad*.52+stain*.31),vec3(.42,.372,.218),dirt*.60);
  c+=vec3(.83,1.,.49)*grain*.28+vec3(.046,.061,.024)*n(p*9.)*fine;
 }else if(m>1.5&&m<2.5){
  // Washed aggregate: broad variation belongs in the binder, not as
  // oversized spots on every metre of road. Broken grazing reflections
  // are anchored to the surface as the rider turns.
  float gravel=n(p*18.5);
  c*=1.+.113*stain+.123*broad;
  c+=grain*.068+vec3(.038,.036,.032)*smoothstep(.52,.78,gravel)*fine;
  vec3 v=normalize(eye-vPoint);
  vec3 l=normalize(mix(vec3(shaheScene>.5?.63:-.66,.395,.55),vec3(shaheScene>.5?-1.36:-1.22,.245,.69),dusk));
  float shine=pow(max(0.,dot(reflect(-l,vec3(0.,1.,0.)),v)),15.);
  float film=smoothstep(.38,.76,.5+broad*.4+stain*.32+(n(p*4.)-.5)*.18);
  float oblique=pow(max(0.,1.-v.y),3.);
  c*=1.-.089*film*near;
  c+=near*(.16+.84*film)*(.055*oblique*vec3(.69,.87,1.)+shine*vec3(.11,.092,.059))*(.74+.48*gravel);

 }else if(m>2.5&&m<4.5){
  bool brick=m>3.5;
  vec2 size=brick?vec2(.28,.15):vec2(.69,.61);
  vec2 f=p/size;
  f.x+=brick?mod(floor(f.y),2.)*.5:0.;
  vec2 ij=floor(f), a=fract(f);
  // Joint widths are in metres. Keep a sub-pixel seam's *area* as the
  // camera pulls back, not its darkness; this stops the black wire grid.
  vec2 edge=min(a,1.-a)*size;
  float rim=min(edge.x,edge.y);
  float flake=h(floor(p*108.))-.5;
  float variation=n(p*18.3)-.5;
  float joint=(brick?.0022:.00285)+variation*.0014;
  float footprint=max(.0006,groundDistance*.00116);
  float spread=joint+footprint;
  float grout=(1.-smoothstep(.13*joint,spread,rim))*(joint/spread);
  float chip=(h(ij)-.5)*(brick?.164:.097);
  float deposit=n(p*vec2(3.8,2.24)+stain*.32)-.5;
  c*=1.+chip*near+stain*.068+broad*.044;
  c=mix(c,c*vec3(.854,.863,.873),grout*near);
  c+=smoothstep(joint,joint+.003,rim)*(1.-smoothstep(joint+.004,joint+.009,rim))*.014*fine;
  c+=(flake*.055+grain*.041+variation*.044)*fine+.026*deposit*near;
 }else if(m>4.5&&m<6.5){
  c*=1.+stain*.23+broad*.13+grain*.24;
 }else if(m>6.5&&m<7.5){
  vec3 V=normalize(eye-vPoint);
  float wave=sin(p.x*.79+p.y*19.+n(p*1.27)*7.)*.5+.5;
  float ridge=sin(p.x*5.4-p.y*3.9+n(p*2.0)*3.)*.5+.5;
  float fres=pow(1.-max(V.y,0.),3.);
  c=mix(c*.65+vec3(.055,.108,.058),mix(vec3(.43,.59,.62),vec3(.68,.57,.46),dusk),.19+fres*.48+broad*.23+pow(wave*ridge,7.)*.19*near);
 }else if(m>8.5&&m<9.5){
  vec2 p1=p+vec2(vPoint.y*.53,vPoint.y*.78);
  float crown=n(p1*2.85)*.72+n(p1*7.5)*.28;
  vec2 field=p1*vec2(25.,38.)+vec2(n(p1*13.)*3.4,n(p1*17.+89.)*4.2);
  float leaf=h(floor(field)); vec2 ell=fract(field)-.5;
  float blade=(1.-smoothstep(.075,.155,dot(ell*vec2(.77,1.35),ell*vec2(.77,1.35))))*fine;
  c*=.82+.40*crown;
  c+=vec3(.176,.190,.074)*(leaf-.37)*blade;
  c+=vec3(.115,.129,.062)*smoothstep(.61,.87,crown)*near;
 }else if(m>9.5&&m<10.5){
  float bark=n(vec2((p.x+p.y)*36.,vPoint.y*2.4))*.75+n(vec2((p.x-p.y)*46.,vPoint.y*.65))*.25;
  c=c*(.78+bark*.44)+grain*.11;
 }else if(m>10.5&&m<11.5){
  float groove=1.-smoothstep(.10,.37,abs(fract(p.y*105.)-.5));
  float strand=n(vec2(p.x*4.8,p.y*135.));
  c*=1.+.29*(strand-.5)+.17*broad-groove*.18*fine;
  c+=grain*.14;
 }else if(m>11.5&&m<12.5){
  c*=1.+.23*stain+.18*broad;
  c+=grain*.22+(n(p*31.)-.5)*.04*fine;
 ${window.BuptHaidianPrecinct?.surfaceGL||""}
 }else{
  bool glass=vPoint.y>.2&&vColor.b>vColor.r*1.095&&vColor.g>vColor.r*1.06&&vColor.r<.66;
  bool brick=vPoint.y>.3&&vColor.r>vColor.g*1.10&&vColor.g>vColor.b*1.04;
  vec2 wall=vec2(p.x+p.y,vPoint.y);
  float dust=(n(wall*1.83)-.5)*.155+(n(wall*31.)-.5)*.10*fine;
  c*=1.+dust; c+=grain*.12;
  if(glass){
   vec3 v=normalize(eye-vPoint);
   float horizon=smoothstep(.06,.30,-v.y+.13), skyline=n(vec2((wall.x+v.x*18.)*.21,349.))*.23;
   float sky=smoothstep(.13,.57,horizon+skyline);
   float clouds=smoothstep(.54,.77,n(vec2(wall.x*.354,wall.y*.53)+v.xz*2.1))*sky*.115;
   float bottom=1.-smoothstep(.04,.33,fract(vPoint.y*.23));
   // Reflections follow a common horizon. Low panes pick up ground and
   // tree silhouettes; upper panes catch the blue overcast, not the sun.
   float canopy=n(vec2((wall.x+v.x*6.)*.31,7.8))*.51+n(vec2(wall.x*.69,7.92))*.19;
   vec3 low=mix(vec3(.16,.213,.231),vec3(.306,.368,.313),canopy);
   vec3 air=mix(vec3(.441,.569,.669),vec3(.705,.634,.566),dusk);
   air+=vec3(.066,.058,.044)*skyline;
   vec3 reflected=mix(low,air,smoothstep(1.4,8.7,wall.y-canopy*3.)*(.47+.53*sky));
   c=mix(c*vec3(.82,.84,.854),reflected,.205+.224*near)+clouds*.55;
   c*=1.-bottom*.14;
  }else if(brick){
   float row=vPoint.y/mix(.223,.077,shaheScene);
   vec2 f=vec2(wall.x/mix(.475,.245,shaheScene)+mod(floor(row),2.)*.5,row);
   vec2 edge=min(fract(f),1.-fract(f));
   float e=min(edge.x,edge.y), mortar=1.-smoothstep(.012,.058,e);
   float pebble=n(vec2(wall.x,vPoint.y)*175.);
   c*=1.+(h(floor(f))-.5)*.28*near+(pebble-.5)*.22*fine;
   c=mix(c,mix(vec3(.30,.30,.27),vec3(.55,.55,.51),pebble),mortar*fine*.81);
   c-=vec3(.08)*smoothstep(.04,.06,e)*(1.-smoothstep(.09,.13,e))*fine;
  }else{
   c+=vec3(.05,.045,.031)*((h(floor(wall*64.))-.5)*fine);
  }
 }
 ${season?.surfaceGL||''}
 ${haidianSun?'if(hdView.w>.25)c=hdSunlight(c,p);':''}
 // Keep ceramic red away from pure signal red without muting signs or
 // limbs. The warm upper ashlar and its cool damp footing read as one.
 bool wallMat=m<.095||(shaheScene>.5&&(abs(m-20.)<.42||abs(m-26.)<.42||abs(m-43.)<.42));
 if(wallMat&&vPoint.y>.12&&vColor.r>1.21*vColor.g&&vColor.g>1.05*vColor.b){
   float grit=n(vec2(p.x+p.y,vPoint.y)*vec2(.35,.88));
   float foot=smoothstep(.07,1.93,vPoint.y+.19*grit);
   float y=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(y),c,.805)*(.875+.09*foot+.062*(grit-.5));
   c+=vec3(.002,.012,.02)*(1.-foot);
 }
 if(abs(m-9.)<.45||m>63.5&&m<67.5){
   float lift=smoothstep(.16,.755,c.g);
   c+=mix(vec3(-.015,.008,.024),vec3(.028,.017,.005),lift);
 }
 if(abs(m-3.)<.45||abs(m-4.)<.45){
   c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.19);
   c+=vec3(-.019,-.008,.008);
 }
 c=grade(c,dusk);
 vec3 fog=mix(vec3(.69,.78,.84),vec3(.80,.64,.53),dusk);
 ${season?.aerialGL||''}
 ${window.BuptWindPark?.haze||''}
 float depthMist=.095*smoothstep(31.,161.,groundDistance)*(1.-smoothstep(13.,120.,eye.y));
 gl_FragColor=vec4(mix(c,fog,clamp(1.-(1.-depthMist)*exp(-groundDistance*.00115),0.,.90)),1.);
}`;
function initGL(){
 try{
  gl=world.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'});
  if(!gl)throw Error('WebGL 未开启');
  const shader=(kind,src)=>{const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
  program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [name,offset] of [['point',0],['color',12],['material',24]]){const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,name==='material'?1:3,gl.FLOAT,false,28,offset)}
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 }catch(e){gl=null;try{software=world.getContext('2d',{alpha:true});}catch{} 
 if(!software){sceneError='3D 未启动，仍可查阅地标';console.warn(e.message)}
 }
}
const unit={};const u=(k)=>unit[k]??(unit[k]=gl.getUniformLocation(program,k));
function drawGroundDetail(q,c,width,height,dot){
 const f=q.raw,m=f.material;if(![1,2,3,4,5,6,7].includes(m))return;
 const verts=f.p, y=verts[0][1], pl=18;
 const x0=Math.max(c.x-pl,Math.min(...verts.map(v=>v[0]))),x1=Math.min(c.x+pl,Math.max(...verts.map(v=>v[0])));
 const z0=Math.max(c.z-pl,Math.min(...verts.map(v=>v[2]))),z1=Math.min(c.z+pl,Math.max(...verts.map(v=>v[2])));
 if(x1<=x0||z1<=z0)return;
 const project=(x,z)=>{const v=[x-c.x,y-c.y,z-c.z], d=dot(v,c.front);return [dot(v,c.side),dot(v,c.up),d]};
 const screen=v=>[(1+v[0]*c.F/(v[2]*c.aspect))*width*.5,(1-v[1]*c.F/v[2])*height*.5];
 const seg=(x,z,xx,zz)=>{
   let a=project(x,z),b=project(xx,zz);
   if(a[2]<.22&&b[2]<.22)return;
   if(a[2]<.22){const t=(.22-a[2])/(b[2]-a[2]);a=[mix(a[0],b[0],t),mix(a[1],b[1],t),.22]}
   if(b[2]<.22){const t=(.22-b[2])/(a[2]-b[2]);b=[mix(b[0],a[0],t),mix(b[1],a[1],t),.22]}
   software.moveTo(...screen(a));software.lineTo(...screen(b));
 };
 software.save();software.clip();
 if(m===3||m===4){
   const dx=m===3?.69:.28,dz=m===3?.61:.15;
   const colors=['rgba(255,241,213,.062)','rgba(84,75,68,.065)','rgba(115,107,101,.075)','rgba(226,214,197,.085)'];
   for(let k=0;k<4;k++){
     software.fillStyle=colors[k]; software.beginPath();
     for(let j=Math.floor(z0/dz);j*dz<z1;j++){
      const offset=m===4?(j%2)*dx*.5:0,z=j*dz;
      for(let i=Math.floor((x0-offset)/dx);i*dx+offset<x1;i++){
       if(Math.floor(noise(i+59,j+83)*4)!==k)continue;
       const x=i*dx+offset;
       if(Math.hypot(x-c.x,z-c.z)>(m===3?16:8)||project(x,z)[2]<.42)continue;
       const p=[[x+.009,z+.009],[x+dx-.009,z+.009],[x+dx-.009,z+dz-.009],[x+.009,z+dz-.009]].map(([x,z])=>project(x,z));
       if(p.some(v=>v[2]<.27))continue;
       const a=p.map(screen); software.moveTo(...a[0]);for(const b of a.slice(1))software.lineTo(...b);software.closePath();
      }
     }
     software.fill();
   }
   software.lineWidth=m===3?.65:.56;software.strokeStyle=m===3?'rgba(62,68,75,.146)':'rgba(68,54,49,.18)';
   software.beginPath();
   for(let j=Math.floor(z0/dz);j*dz<z1;j++){
    const z=j*dz;seg(x0,z,x1,z);
    const offset=m===4?(j%2)*dx*.5:0;
    for(let i=Math.floor((x0-offset)/dx);i*dx+offset<x1;i++){
     const x=i*dx+offset;
     if(m===4&&Math.hypot(x-c.x,z-c.z)>10&&i%2)continue;
     seg(x,z,x,Math.min(z1,z+dz));
    }
   }
   software.stroke();
 }
 if(m===1||m===2||m===3){
   const r=m===1?17:10;
   for(let i=Math.floor(x0/1.43);i*1.43<x1;i++)for(let j=Math.floor(z0/1.43);j*1.43<z1;j++){
    const v=noise(i+14,j+37);
    const x=(i+noise(i,j))*1.43,z=(j+noise(j,i))*1.43;
    if(v<(m===1?.48:.84)||Math.hypot(x-c.x,z-c.z)>r||project(x,z)[2]<.53)continue;
    const points=Array.from({length:7},(_,v)=>{const a=v*6.283/7+noise(i,j),size=(.16+noise(i+v,j+13)*.50)*(m===1?1.1:.66);return project(x+Math.cos(a)*size,z+Math.sin(a)*size)});
    if(points.some(p=>p[2]<.2))continue;
    software.fillStyle=m===1?(v>.77?'rgba(126,108,61,.20)':'rgba(59,67,38,.14)'):'rgba(62,54,43,.045)';
    software.beginPath();software.moveTo(...screen(points[0]));for(const p of points.slice(1))software.lineTo(...screen(p));software.closePath();software.fill();
   }
 }
 const step=m===1?.23:m===7?.69:m===2?.30:.42, dots=m===1||m===5;
 for(let k=0;k<3;k++){
  software.strokeStyle=(dots?['rgba(63,67,32,.32)','rgba(181,173,102,.27)','rgba(109,119,65,.31)']:m===7?['rgba(155,184,176,.23)','rgba(53,93,94,.22)','rgba(185,207,192,.13)']:['rgba(40,39,36,.18)','rgba(255,237,209,.16)','rgba(87,77,65,.20)'])[k];
  software.lineWidth=k===0?1.05:.72;software.beginPath();
  const max=m===7?18:(dots?9:7);
  for(let i=Math.floor(Math.max(x0,c.x-max)/step);i*step<Math.min(x1,c.x+max);i++)for(let j=Math.floor(Math.max(z0,c.z-max)/step);j*step<Math.min(z1,c.z+max);j++){
   if(Math.floor(noise(i+31,j)*3)!==k)continue;
   const x=(i+noise(i,j))*step,z=(j+noise(j,i))*step;
   if(Math.hypot(x-c.x,z-c.z)>max||project(x,z)[2]<.35)continue;
   seg(x,z,x+(m===7?.22+.42*noise(i+2,j):step*.39),z+(noise(i,j+2)-.5)*step*.48);
  }
  software.stroke();
 }
 software.restore();
}
const finishColor=(c,fog,mode)=>{
 const l=c[0]*.2126+c[1]*.7152+c[2]*.0722;
 const t=clamp((l-.032)/.958,0,1),tone=t*t*(3-2*t);
 const dust=clamp((Math.max(...c)-Math.min(...c)-.16)/.39,0,1),sat=1-.185*dust*dust*(3-2*dust);
 const white=season?.white||[1,1,1],sky=season?.haze||(mode?[.80,.64,.53]:[.69,.78,.84]);
 const shade=mode?[.045,.044,.075]:[.027,.047,.071],sun=[.026,.012,-.006];
 return c.map((v,i)=>{
  const p=l+(v-l)*sat+(tone-l)*.107+shade[i]*(1-tone)*(1-tone)+sun[i]*tone;
  return clamp(mix((p-Math.max(0,p-.824)*.275)*white[i],sky[i],fog),0,1);
 });
};
let grainTile;
function cpuGrain(){
 if(grainTile!==undefined)return grainTile;
 grainTile=null;
 if(!document.createElement||typeof software.createPattern!=='function')return null;
 const tex=document.createElement('canvas');tex.width=tex.height=128;
 const g=tex.getContext('2d');
 if(!g||typeof g.createImageData!=='function')return null;
 const out=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const i=(128*y+x)*4,v=noise(x,y),k=v<.5?8:246;
  out.data[i]=k;out.data[i+1]=k;out.data[i+2]=k;out.data[i+3]=Math.round(Math.abs(v-.5)*66);
 }
 g.putImageData(out,0,0);
 grainTile=software.createPattern(tex,'repeat');
 return grainTile;
}
// Project small real-scale mortar joints with the same camera as the wall.
function cpuMortar(q,c,width,height,dot){
 const f=q.raw,a=f.p[0],b=f.p[1], len=Math.hypot(b[0]-a[0],b[2]-a[2]);
 if(!f.normal||Math.abs(f.normal[1])>.01||f.p.length!==4||len<.28||f.tall<.55)return;
 if(f.material!==32&&!(f.c[0]>f.c[1]*1.10&&f.c[1]>f.c[2]*1.04))return;
 const X=(b[0]-a[0])/len,Z=(b[2]-a[2])/len;
 const mid=(c.x-a[0])*X+(c.z-a[2])*Z;
 const gray=f.material===32;
 const l=gray?.005:Math.max(.005,mid-9),r=gray?len-.005:Math.min(len-.005,mid+9);
 const base=Math.max(Math.min(...f.p.map(v=>v[1]))+.006,c.y-3.1),top=Math.min(Math.max(...f.p.map(v=>v[1]))-.006,c.y+5.0);
 if(r<=l||top<=base)return;
 const p=(u,y)=>{const d=[a[0]+X*u-c.x,y-c.y,a[2]+Z*u-c.z],z=dot(d,c.front);return z>.23?[(1+dot(d,c.side)*c.F/(z*c.aspect))*width*.5,(1-dot(d,c.up)*c.F/z)*height*.5]:null};
 const line=(u,y,v,w)=>{const q=p(u,y),r=p(v,w);if(q&&r){software.moveTo(...q);software.lineTo(...r)}};
 software.save();software.clip();software.beginPath();
 const lod=gray&&q.d>22?2:1;
 const dy=gray?.068*lod:.077,dx=gray?.244*lod:.245;
 for(let j=Math.ceil(base/dy);j*dy<top;j++){
  const y=j*dy,step=j%2?dx*.5:0;line(l,y,r,y);
  for(let k=Math.ceil((l-step)/dx);k*dx+step<r;k++){
    const u=k*dx+step;
    line(u,y,u,Math.min(top,y+dy));
  }
 }
 const d=Math.max(1,Math.abs((c.x-a[0])*f.normal[0]+(c.z-a[2])*f.normal[2]));
 software.lineWidth=Math.min(1.3,(gray?16:7)/d);
 software.strokeStyle=(gray?'rgba(32,33,38,':'rgba(169,163,145,')+Math.max(gray?.19:.10,.43-d*.029)+')';
 software.stroke();software.restore();
}
let life=null, lifeBuffer=null;
const lifeAPI=window.BuptCampusLife;
function lifeFaces(c,softwareMode){
 const faces=[];
 lifeAPI?.draw(life,c,(p,color,mat=.25)=>faces.push({p,color,mat}),softwareMode);
 season?.leaves(c,life?.time||0,(p,color)=>faces.push({p,color}),softwareMode,pos,mode);
 return faces;
}
function drawLifeGL(c){
 if(!life||!touring||view!=='street')return;
 const data=[];
 for(const {p,color,mat=.25} of lifeFaces(c,false)){
  for(let i=1;i<p.length-1;i++)for(const v of [p[0],p[i],p[i+1]])data.push(...v,...color,mat);
 }
 if(!data.length)return;
 lifeBuffer??=gl.createBuffer();
 const attach=b=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);
  for(const [name,n,off] of [['point',3,0],['color',3,12],['material',1,24]])gl.vertexAttribPointer(gl.getAttribLocation(program,name),n,gl.FLOAT,false,28,off);
 };
 attach(lifeBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);
 gl.drawArrays(gl.TRIANGLES,0,data.length/7);attach(buffer);
}
const lifeHint={person:'打招呼',cat:'轻声唤猫',duck:'观水鸟'};
function updateLife(dt){
 if(!life||!touring||view!=='street'){
  if($('lifePrompt'))$('lifePrompt').hidden=true;
  return;
 }
 const active=lifeAPI.advance(life,dt,pos[0],pos[1],bike?'drive':mode,bike||car);
 life.frame=Math.floor(life.time*(software?12:30));
 const el=$('lifePrompt'), label=lifeHint[active];
 if(el){el.hidden=!label;if(label&&el.dataset.kind!==active){el.dataset.kind=active;el.querySelector('span').textContent=label;}}
 const reply=$('lifeReply');if(reply&&life.time>life.until&&!reply.hidden){reply.hidden=true;reply.textContent='';}
}
function greetLife(){
 if(!touring||view!=='street'||mode!=='walk')return;
 const result=lifeAPI?.greet(life);
 const reply=$('lifeReply');if(reply&&result){reply.textContent=result;reply.hidden=false;}
}

// The software camera may be still for minutes while a duck swims or a
// passer-by moves. Save the static ground, reflected bank and far field once.
// Only replay near geometry where the current or previous actors can touch it.
// Keeping real front faces in the depth sort avoids drawing through the rail.
let stillFrame=null,stillBackdrop=null;
function stillBounds(q,w,h){
 let l=w,r=0,t=h,b=0;
 if(q.leaf){l=q.x;r=l+q.w;t=q.y;b=t+q.h}
 else for(const p of q.screen){if(p[0]<l)l=p[0];if(p[0]>r)r=p[0];if(p[1]<t)t=p[1];if(p[1]>b)b=p[1]}
 return [Math.max(0,(l-2)>>5),Math.min((w-1)>>5,(r+2)>>5),Math.max(0,(t-2)>>5),Math.min((h-1)>>5,(b+2)>>5)];
}
function markStill(actors,w,h){
 const cols=Math.ceil(w/32),tiles=new Uint8Array(cols*Math.ceil(h/32));
 for(const q of actors){
  const [l,r,t,b]=stillBounds(q,w,h);
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)tiles[y*cols+x]=1;
 }
 return tiles;
}
function saveStill(pose,queue,idx,w,h){
 try{
  const back=stillBackdrop||(stillBackdrop=document.createElement('canvas'));
  if(back.width!==w)back.width=w;
  if(back.height!==h)back.height=h;
  const ctx=back.getContext('2d');if(!ctx?.drawImage)return;
  ctx.clearRect(0,0,w,h);
  ctx.drawImage(world,0,0);
  const actors=[],near=[];
  for(let i=idx;i<queue.length;i++){
   const q=queue[i];
   if(q.raw.animate)actors.push(q);
   else{q.tiles=stillBounds(q,w,h);near.push(q)}
  }
  stillFrame={pose,life,scene:cpuScene,near,tiles:markStill(actors,w,h)};
 }catch{stillFrame=null;stillBackdrop=null}
}
function replayStill(frame,actors,w,h){
 const tiles=frame.tiles,next=markStill(actors,w,h),cols=Math.ceil(w/32);
 frame.tiles=next;
 let dirty=false;
 for(let i=0;i<tiles.length;i++){tiles[i]|=next[i];if(tiles[i])dirty=true}
 if(!dirty)return null;
 const queue=frame.near.filter(q=>{
  const a=q.tiles;
  for(let j=a[2];j<=a[3];j++)for(let i=a[0];i<=a[1];i++)if(tiles[j*cols+i])return true;
  return false;
 });
 software.save();software.beginPath();
 for(let i=0;i<tiles.length;i+=cols){
  for(let x=0;x<cols;x++)if(tiles[i+x]){
   const l=x;while(x+1<cols&&tiles[i+x+1])x++;
   software.rect(l*32,i/cols*32,(x+1-l)*32,32);
  }
 }
 software.clip();software.clearRect(0,0,w,h);software.drawImage(stillBackdrop,0,0);
 return queue.concat(actors).sort((a,b)=>b.depth-a.depth);
}
function cpuRender(width,height){
 const moving=!!drag||Object.values(keys).some(Boolean)||Math.abs(bike?.speed||car?.speed||0)>.025;
 const pose=[campusID,view,dusk,width,height,moving,camera.F,...[camera.x,camera.y,camera.z,...camera.front].map(n=>n.toFixed(3))].join();
 const k=pose+':'+(!touring||view!=='street'?'-':life?.frame);
 if(lastCpu===k)return;
 if(!lastCpu)stillFrame=null;
 lastCpu=k;
 const canSave=!moving&&touring&&view==='street'&&life&&width*height<=4608000&&
  typeof document.createElement==='function'&&typeof software.drawImage==='function'&&typeof software.rect==='function';
 const replay=canSave&&stillFrame?.pose===pose&&stillFrame.life===life&&stillFrame.scene===cpuScene;
 if(!replay)stillFrame=null;
 if(view!=='street')stillBackdrop=null;
 const c=camera,{F,aspect}=c, air=view!=='street', cutoff=view==='air'?2000:view==='survey'?320:365;
 function dot(v,a){return v[0]*a[0]+v[1]*a[1]+v[2]*a[2]}
 const faces=[],ground=[];
 const {sqrt,max,min,abs}=Math,forward=c.front,side=c.side,up=c.up;
 const sx=aspect/F, sy=1/F, marginX=sqrt(1+sx*sx),marginY=sqrt(1+sy*sy);
 const candidates=replay?[]:air?[cpuScene]:[cpuLarge];
 if(!replay&&!air)for(const cell of cpuNear.values()){
  const x=cell.x-c.x,y=cell.y-c.y,z=cell.z-c.z,r=cell.radius;
  const d=x*forward[0]+y*forward[1]+z*forward[2];
  const limit=min(cutoff+cell.ext,cell.max)+10;
  if(d+r<.2||x*x+z*z>limit*limit)continue;
  if(abs(x*side[0]+z*side[2])>sx*d+r*marginX)continue;
  if(abs(x*up[0]+y*up[1]+z*up[2])>sy*d+r*marginY)continue;
  candidates.push(cell.faces);
 }
 if(!air&&touring&&life){
  const dynamic=[];
  for(const {p,color:c0,mat=.25} of lifeFaces(c,true)){
   const w=p.length, x=p.reduce((j,v)=>j+v[0],0)/w,y=p.reduce((j,v)=>j+v[1],0)/w,z=p.reduce((j,v)=>j+v[2],0)/w;
   const radius=Math.max(...p.map(v=>Math.hypot(v[0]-x,v[1]-y,v[2]-z)));
   if(radius<.002)continue;
   dynamic.push({p,x,y,z,animate:true,extent:radius,tall:radius*2,radius,c:c0,material:mat,index:0,low:false,range2:4900});
  }
  if(dynamic.length)candidates.push(dynamic);
 }
 for(const batch of candidates)for(const q of batch){
  const x=q.x-c.x,z=q.z-c.z,d2=x*x+z*z;
  if(!air&&(d2>q.range2||q.material===59&&c.z<177))continue;
  // The world-space turf already represents sub-pixel reeds at a distance.
  if(q.band){
   const X=q.band.x-c.x,Z=q.band.z-c.z;
   if(q.band.distant!==(air||X*X+Z*Z>q.band.r2))continue;
  }
  if(q.material===66&&moving&&(d2>1225||d2>380&&q.index%3!==0||d2>134&&q.index%2!==0))continue;
  if(q.material===34&&campusID==='shahe'&&d2>(moving?23:158))continue;
  if(q.lod&&(air?!q.lod.far:d2<(q.lod.min??0)**2))continue;
  if(air&&!q.low&&!q.lod&&max(q.extent,q.tall)<2)continue;
  const norm=q.normal;
  if(norm&&norm[0]*(c.x-q.p[0][0])+norm[1]*(c.y-q.p[0][1])+norm[2]*(c.z-q.p[0][2])<=0)continue;
  const y=q.y-c.y,r=q.radius,dc=x*forward[0]+y*forward[1]+z*forward[2];
  if(dc+r<.2)continue;
  // Preserve silhouettes while moving; re-render fine surface details on
  // key release / pointer up. Motion, not device detection, controls LOD.
  if(moving&&q.material!==59&&q.material!==63&&(dc>.24&&r<dc*.017&&!q.low&&!q.leaf||
          q.material===25&&q.index%4!==0||
          q.material===18&&dc>30&&q.index%3!==0||
          q.material===17&&dc>34&&q.index%3===0||
          q.material===10&&dc>30&&q.tall<1.09||
          dc>149&&!q.leaf&&max(q.tall,q.extent)<3.4||
          q.low&&dc>49&&q.extent<1.1))continue;
  if(q.material===10&&q.tall<1.1&&dc>68)continue;

  const sc=x*side[0]+z*side[2];if(abs(sc)>sx*dc+r*marginX)continue;
  const uc=x*up[0]+y*up[1]+z*up[2];if(abs(uc)>sy*dc+r*marginY)continue;
  // Long road centres may be behind the horizon while their near ends
  // touch our shoes. Use their actual nearest point just for shading/LOD.
  let d=sqrt(d2);
  if(q.low&&q.extent>10&&!air&&q.material>=2&&q.material<=4&&q.p.length===4){
   const a=q.p[0],b=q.p[2];
   d=Math.hypot(max(0,abs(x)-abs(a[0]-b[0])*.5),max(0,abs(z)-abs(a[2]-b[2])*.5));
  }
  if(q.material!==59&&d-q.extent>cutoff)continue;
  if(q.leaf&&dc>.28&&document.createElement&&typeof software.drawImage==='function'){
    const scale=F*height*.5/dc;
    const w=q.extent*scale*1.12,h=q.tall*scale*.57;
    if(w<.6||h<.5)continue;
    const left=.5*width+sc*scale-w,top=.5*height-uc*scale-h;
    // A low hedge can sit immediately behind the long retaining wall.
    const depth=q.material===19&&dc>3&&abs(forward[0])>.91?dc+5.5:dc;
    faces.push({leaf:true,x:left,y:top,w:2*w,h:2*h,depth,c:q.c,d,raw:q});continue;
  }
  if(dc*.002>max(q.extent,q.tall)&&!q.low&&!q.leaf)continue;
  const points=q.p.map(v=>{const f=[v[0]-c.x,v[1]-c.y,v[2]-c.z];return [dot(f,c.side),dot(f,c.up),dot(f,c.front)]});
  if(points.every(v=>v[2]<.2))continue;
  const poly=[];
  for(let j=0;j<points.length;j++){
    const a=points[j],b=points[(j+1)%points.length],aOK=a[2]>=.2,bOK=b[2]>=.2;
    if(aOK)poly.push(a);
    if(aOK!==bOK){const f=(.2-a[2])/(b[2]-a[2]);poly.push([mix(a[0],b[0],f),mix(a[1],b[1],f),.2])}
  }
  const screen=poly.map(v=>[(1+v[0]*F/(v[2]*aspect))*width/2,(1-v[1]*F/v[2])*height/2]);
  if(screen.every(v=>v[0]<-1)||screen.every(v=>v[0]>width+1)||screen.every(v=>v[1]<-1)||screen.every(v=>v[1]>height+1))continue;
  let depth=points.reduce((a,p)=>a+p[2],0)/points.length;
  const v=q.p[0],flatX=q.p.every(w=>Math.abs(v[0]-w[0])<.00001),flatZ=q.p.every(w=>Math.abs(v[2]-w[2])<.00001);
  // The short return walls at the hall have windows and a through-opening.
  // Anchor these to their plane, not a centre often behind the balcony.
  const shortPier=campusID==='shahe'&&q.material===32&&q.extent>.64&&q.extent<4.4;
  const yanxi=campusID==='shahe'&&v[0]< -259&&v[0]> -422&&v[2]>149&&v[2]<222&&q.material>=16&&q.material<=32;
  const gallery=campusID==='shahe'&&flatX&&v[0]>179&&v[0]<252&&v[2]>21&&v[2]<132&&q.material>=16&&q.material<=32;
  // At the oblique gate postcard, centroids alone sort the wall over
  // its own gold caption, and the portal box over half a panel.
  const westGate=campusID==='shahe'&&v[0]< -420&&v[0]> -444&&abs(v[2])<21;
  if(flatX&&abs(c.front[0])>(westGate?.246:gallery||yanxi?.32:shortPier?.46:.68)){depth=(v[0]-c.x)/c.front[0]}
  if(flatZ&&Math.abs(c.front[2])>(westGate?.246:yanxi?.32:.68)){
   depth=(v[2]-c.z)/c.front[2];
   // Viewed from the south end of the name wall, a z-constant jamb is
   // physically behind the sign. Keep it there at grazing incidence.
   if(westGate&&c.x< -440&&c.z>10.74&&v[2]>7.6&&v[0]> -439.94&&c.front[0]>.246){
     depth=max(depth,(-439.78-c.x)/c.front[0]);
   }
  }
  // The angled teaching blocks have the same coplanar glass/
  // masonry painter's-order issue as axis-aligned walls. Only include
  // those authored planes, not leaves, angled ramps or background hills.
  else if(yanxi&&!flatX&&!flatZ&&norm&&norm[1]===0&&abs(norm[0]*forward[0]+norm[2]*forward[2])>.21){
   // The southwestern dorm follows the angled edge of the site.
   depth=((v[0]-c.x)*norm[0]+(v[2]-c.z)*norm[2])/(norm[0]*forward[0]+norm[2]*forward[2]);
  }
  else if(norm&&norm[1]===0&&campusID==='shahe'&&v[0]>156&&(v[2]< -8||v[2]>166||v[0]>179&&v[2]>20&&v[2]<132)&&q.material>=16&&q.material<=32&&abs(norm[0]*forward[0]+norm[2]*forward[2])>.43){
   const incidence=norm[0]*forward[0]+norm[2]*forward[2];
   depth=((v[0]-c.x)*norm[0]+(v[2]-c.z)*norm[2])/incidence;
  }
  else if(norm&&norm[1]===0&&abs(norm[0]*forward[0]+norm[2]*forward[2])<.41&&q.extent>2.3){
   // When looking along a broad wall its middle can be in front of the
   // windows at the far end. Sort by the back edge of that face instead.
   depth+=q.extent*.91;
  }
  // Resolve depth ties where the west sign wall meets the court.
  // A crossing façade's projected centre may be nearer than the wall
  // even though the whole façade starts behind it. Clamp to the nearer
  // edge of that wing, without moving the free-standing lettering.
  if(campusID==='shahe'&&q.x>=180.58&&q.x<251&&q.z>21&&q.z<98.12&&
     q.material>=16&&q.material<=32){
    if(c.x<180.9&&c.front[0]>.32&&!flatX&&q.z>45.98&&q.x>180.97){
      const minX=q.x>=191.1?189.034:181.001;
      depth=max(depth,(minX-c.x)/c.front[0]);
    }
    if(c.z>46&&c.front[2]<-.24&&!flatZ&&q.z<45.998&&q.x<=208){
      depth=max(depth,(45.997-c.z)/c.front[2]);
    }
  }
  // The climb is a 1.3 m ribbon on 3.2 m hillside quads. Sort it at
  // the front edge of its support, avoiding painter gaps every few metres.
  if(q.material===58&&q.y>.05)depth-=2.34;
  if(q.material===62)depth-=3.47;
  (q.low?ground:faces).push({screen,depth,c:q.c,d,shadow:q.shadow,isGlass:q.isGlass,index:q.index,raw:q});
 }
 if(!replay){
  faces.sort((a,b)=>b.depth-a.depth);ground.sort((a,b)=>a.index-b.index);
  software.clearRect(0,0,width,height);
  if(!air)season?.paintSky?.(software,c,width,height);
 }
 // Paint the water after the irregular bank margins but before the first
 // raised board. Otherwise triangles of the bank can cover the water.
 let waterEnd=-1;
 if(!air&&campusID==='shahe')for(let i=0;i<ground.length;i++){
  if((ground[i].raw.z>300)!==(c.z>300))continue;
  const m=ground[i].raw.material;
  if(m===7)waterEnd=ground.length;
  if(m===11&&waterEnd!==-1){waterEnd=i;break}
 }
 const queued=replay?replayStill(stillFrame,faces,width,height):ground.concat(faces);
 if(!queued)return;
 // Life emits only within 46 m in Canvas. Projected axis-aligned panels can
 // be sorted at a depth of 46/.68 so retain the full 72 m safety envelope.
 let cut=-1;
 if(canSave&&!replay){
  cut=ground.length;
  while(cut<queued.length&&queued[cut].depth>72&&!queued[cut].raw.animate)cut++;
 }
 try{paintQueue()}finally{if(replay)software.restore()}
 function paintQueue(){
 let first=0,grit;
 const soil=[],shadeMask=[];
 // Clip one texture per depth band. Never upload a screen-sized bitmap
 // per triangle: software compositors can otherwise copy it every draw.
 function flushSoil(){
  if(!soil.length)return;
  if(grit===undefined)grit=windPark()?.projectedGrit?.(software,c,width,height,moving)||null;
  if(grit)grit(soil,shadeMask);
  soil.length=shadeMask.length=0;
 }
 if(!air&&!replay&&ground[0]?.raw.material===1&&ground[0].shadow===undefined){
  const lawn=campusID==='shahe'?window.BuptShaheSurface:window.BuptHaidianPrecinct;
  if(lawn?.canvasMeadow?.(software,c,width,height,dusk,moving)){
   // Only replace the initial bare ground. Never skip actual cast shadows
   // or planted patches inserted later among paths or building footprints.
   while(first<ground.length&&ground[first].raw.material===1&&ground[first].shadow===undefined)first++;
  }
 }
 for(let idx=first;idx<=queued.length;idx++){
  if(idx===ground.length||idx===queued.length||idx===cut)flushSoil();
  if(idx===waterEnd)window.BuptShaheSurface?.canvasLake?.(software,c,faces,ground,width,height,dusk,moving,leafTile);
  if(idx===ground.length&&!air&&!replay)season?.paperRoad?.(software,c,ground,width,height,moving,windPark()?.bridge);
  if(idx===ground.length&&!air&&!replay&&campusID==='shahe')window.BuptShaheSurface?.canvasTimber?.(software,c,width,height,dusk,moving);
  if(idx===cut)saveStill(pose,queued,idx,width,height);
  if(idx===queued.length)break;
  const q=queued[idx];
  if(q.leaf){
   const image=leafTile(q);
   if(q.raw.leaf>0&&season&&season.current!=='original'&&q.raw.lod?.far&&!air&&software.fillRect){
    const w=Math.max(.58,q.w*.058);
    software.fillStyle='rgba(92,79,64,.72)';
    software.fillRect(q.x+q.w*.49-w*.5,q.y+q.h*.62,w,q.h*.99);
   }
   if(image)software.drawImage(image,q.x,q.y,q.w,q.h);
   continue;
  }

  const face=q.raw,m=face.material;
  if(!air&&q.d<24&&(m===58||m===63))soil.push(q.screen);
  else if(!air&&m===60&&face.y>12&&q.d<17)shadeMask.push(q.screen);
  if(m===46&&campusID==='shahe'&&!air&&window.BuptGateStructure?.canvasPierce?.(software,q,c,width,height,dot,dusk,moving))continue;
  // Do not build gradient objects or recalculate individual flecks while
  // walking. Quantizing fog only for this fast path also bounds the cache.
  if(moving||q.d>62||m===18||m===25||m===10||m===16&&q.d>9){
   const slot=(dusk?64:0)+min(63,q.d*.09|0);
   if(face.slot!==slot){
    face.slot=slot;
    const fog=1-Math.exp(-(slot%64)*.0128)*(1-(air?0:.095)*clamp((slot%64-3)/12,0,1));
    if(q.shadow!==undefined)face.css='rgba(33,42,51,'+q.shadow*(1-fog)+')';
    else{
     const v=finishColor(q.c,fog,dusk?1:0);
     face.css='rgb('+(v[0]*255+.5|0)+','+(v[1]*255+.5|0)+','+(v[2]*255+.5|0)+')';
    }
   }
   software.fillStyle=face.css;
   const pts=q.screen;
   software.beginPath();software.moveTo(pts[0][0],pts[0][1]);
   for(let j=1;j<pts.length;j++)software.lineTo(pts[j][0],pts[j][1]);
   software.closePath();software.fill();
   if(m===59&&q.raw.tall>2&&!moving){
    software.lineWidth=.63;software.strokeStyle=face.css;software.stroke();
   }
   continue;
  }
  const fog=1-Math.exp(-q.d*(air?.00040:.00127));
  const source=q.c;
  const rgb=finishColor(source,fog,dusk?1:0);

  const tone=(r,g,b)=>'rgb('+[r,g,b].map(x=>Math.round(clamp(x,0,1)*255)).join(',')+')';
  if(q.shadow!==undefined){software.fillStyle='rgba(33,42,51,'+q.shadow*(1-fog)+')'}
  else if(q.isGlass&&q.d<115&&!air){
   let y0=Math.max(-1,Math.min(...q.screen.map(p=>p[1]))),y1=Math.min(height+1,Math.max(...q.screen.map(p=>p[1])));
   if(y1-y0>3){
    const reflection=software.createLinearGradient(0,y0,0,y1);
    const w=clamp(q.raw.tall*.036,.18,.74), skyTint=clamp((q.raw.p[0][1]-2)/110,-.025,.087);
    reflection.addColorStop(0,tone(rgb[0]+.113*w,rgb[1]+.124*w+skyTint*.26,rgb[2]+.145*w+skyTint*.31));
    reflection.addColorStop(.25,tone(rgb[0]+.062*w,rgb[1]+.071*w,rgb[2]+.091*w));
    reflection.addColorStop(.56,tone(...rgb));
    reflection.addColorStop(.81,tone(rgb[0]*(1-.24*w),rgb[1]*(1-.23*w),rgb[2]*(1-.17*w)));
    reflection.addColorStop(1,tone(rgb[0]*(1-.38*w),rgb[1]*(1-.34*w),rgb[2]*(1-.25*w)));
    software.fillStyle=reflection;
   }else software.fillStyle=tone(...rgb);
  }
  else if(!air&&q.d<86&&(m===9||(m===7&&campusID!=='shahe')||(face.normal&&face.tall>3&&face.extent>6&&m<10))){
   const a=Math.max(0,Math.min(...q.screen.map(v=>v[1]))),b=Math.min(height,Math.max(...q.screen.map(v=>v[1])));
   if(b-a>5){
    const r=software.createLinearGradient(0,a,0,b);
    const k=m===9?.19:m===7?.14:.065;
    r.addColorStop(0,tone(rgb[0]+k*(m===9?.73:.85),rgb[1]+k,rgb[2]+k*(m===7?1.21:.43)));
    r.addColorStop(.58,tone(...rgb));
    r.addColorStop(1,tone(rgb[0]*(1-k*.96),rgb[1]*(1-k*1.33),rgb[2]*(1-k*.57)));
    software.fillStyle=r;
   }else software.fillStyle=tone(...rgb);
  }else software.fillStyle=tone(...rgb);
  software.beginPath();software.moveTo(q.screen[0][0],q.screen[0][1]);
  for(let j=1;j<q.screen.length;j++)software.lineTo(q.screen[j][0],q.screen[j][1]);software.closePath();software.fill();
  if(!air&&campusID==='shahe'&&!q.isGlass&&!q.low&&((m===0||m===20)&&q.d-q.raw.extent<14||m===32&&q.d-q.raw.extent<16*c.F||m===43&&q.d-q.raw.extent<18*c.F))cpuMortar(q,c,width,height,dot);
  if(!air&&campusID==='shahe'&&m===44&&q.d-q.raw.extent<18)window.BuptGateStructure?.canvasSlab?.(software,q,c,width,height,dot,dusk,moving);
  if(!air&&campusID==='shahe'&&m===11&&q.d<6&&q.screen.length===4){
    // Narrow parallel anti-slip cuts running along the physical board.
    const [a,b,c0,d0]=q.screen;
    const along=(u,v,t)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t];
    software.save();software.clip();software.beginPath();
    for(let j=1;j<7;j++){
     const t=j/7;software.moveTo(...along(a,d0,t));software.lineTo(...along(b,c0,t));
    }
    software.lineWidth=.73;software.strokeStyle='rgba(67,37,18,.27)';
    software.stroke();software.restore();
  }
  if(!air&&q.raw.material&&!(m===7&&face.z>300)&&q.d-q.raw.extent<42)drawGroundDetail(q,c,width,height,dot);
  if(!air&&!q.isGlass&&q.shadow===undefined&&q.d-q.raw.extent<38&&(m===58||m===63||(q.low&&m>0&&m<7)||m===9||m===11||m===12||(!q.low&&face.tall>1.8&&face.extent>2.9))){
   const grain=cpuGrain();if(grain){
    software.save();software.globalAlpha=q.low?.45:m===9?.31:m===11?.30:m===12?.52:.26;
    software.globalCompositeOperation='soft-light';software.fillStyle=grain;software.fill();software.restore();
   }
  }
  if(!air&&q.d<47&&face.normal&&!(m===20&&q.d-q.raw.extent<14)&&face.normal[1]===0&&face.tall>2&&face.extent>2.2&&q.c[0]>q.c[1]*1.1&&q.c[1]>q.c[2]*1.04&&m!==9&&m!==10){
   // Masonry courses live in model coordinates and foreshorten with the wall.
   const vertices=face.p, along=face.normal[0]?2:0, fixed=along===0?2:0;
   const aa=Math.min(...vertices.map(v=>v[along])),bb=Math.max(...vertices.map(v=>v[along])),p0=vertices[0][fixed],
     yy0=Math.min(...vertices.map(v=>v[1])),yy1=Math.max(...vertices.map(v=>v[1]));
   function proj(h,y){const f=along===0?[h-c.x,y-c.y,p0-c.z]:[p0-c.x,y-c.y,h-c.z];const z=dot(f,c.front);if(z<.2)return null;
    return [(1+dot(f,c.side)*F/(z*aspect))*width/2,(1-dot(f,c.up)*F/z)*height/2];}
   function stroke(h1,y1,h2,y2){const a=proj(h1,y1),b=proj(h2,y2);if(a&&b){software.moveTo(...a);software.lineTo(...b);}}
   software.save();software.clip();software.lineWidth=.66;software.strokeStyle='rgba(242,218,183,.28)';
   const scale=q.d>27?.445:.223;
   software.beginPath();
   for(let j=1;j*scale<yy1-yy0&&j<73;j++){const y=yy0+j*scale;stroke(aa,y,bb,y);
    if(q.d<21){const w=.52;for(let a=aa+w*(j%2?.5:1);a<bb&&a<aa+43;a+=w)stroke(a,y,a,Math.min(y+scale,yy1));}
   }
   software.stroke();software.restore();
  }

 }
 }
}
let skyYaw=9, surveyTarget=null;
let driveNet=[],car=null,driveMessage='',carLook=0,brakeHold=false;
const chase=window.BuptChase?.create();
const chaseActive=()=>!!(car&&mode==='drive'&&view==='street'&&chase?.state.external);
// Bicycles borrow the instruments and render layer, not the car's footprint.
const cycle=window.BuptBicycle?.create(window.BuptDriveModel,window.BuptChase);
let bike=null,cruise=0,bikeBrake=false,touchSprint=false,lastPedal=-Infinity;
let practiceHome=null,driftHold=false;
let trailHome=null,boostHold=false,hopTap=false;
const quietMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
if(quietMotion&&cycle){
 cycle.state.reduced=quietMotion.matches;
 quietMotion.addEventListener?.('change',e=>{cycle.state.reduced=e.matches});
}
const bikeActive=()=>!!(bike&&mode==='ride'&&view==='street'&&cycle?.state.external);
const follower=()=>bikeActive()?cycle:chaseActive()?chase:null;
const inFilm=()=>bikeActive()&&cycle.state.cinematic;
const bikeOpen=(x,z)=>!walkSurface(x,z)&&allowed(x,z);
function clearPedals(){
 cruise=0;keys.j=false;driftHold=bikeBrake=touchSprint=boostHold=hopTap=false;lastPedal=-Infinity;
}
function pauseRide(){
 clearPedals();if(!bike)return;
 if(bike.practice){
  // A blurred tab cannot finish an invisible trick. Park at the start
  // and wait for the next explicit attempt instead of auto-restarting.
  const ready=cycle.practice(driveNet,bikeOpen);
  if(ready){placeRider(ready);return}
 }
 cycle.halt(bike);
}
function toggleCruise(){
 if(!bike||bike.practice||view!=='street'||!touring)return;
 const launch=bike.race?.live?9.6:4.75;
 cruise=cruise||bike.braking||bike.blocked||bike.speed<0?0:bike.speed>=2?bike.speed:launch;
 paintDriveHUD();world.focus?.({preventScroll:true});
}
function mountBike(x,z,heading,roadOnly=false){
 if(!roadOnly&&windPark()?.height(x,z)>.01)[x,z,heading]=windPark().trailhead;
 const next=cycle?.board(driveNet,bikeOpen,x,z,heading,roadOnly);
 if(!next)return false;
 practiceHome=trailHome=null;
 placeRider(next);
 return true;
}
function placeRider(next){
 clearPedals();bike=next;cycle.reset(bike);carLook=0;
 pos=[bike.x,bike.z];yaw=bike.yaw;pitch=-.064;inspectedSpot=null;
}
function rideOrigin(){
 return {campus:campusID,x:bike.x,z:bike.z,yaw:bike.yaw,trailHome,
  race:bike.race?{...bike.race}:null,external:cycle.state.external,cinematic:cycle.state.cinematic};
}
function returnRide(home){
 if(!home)return;
 practiceHome=trailHome=null;keys={};brakeHold=false;drag=null;drivePointers.clear();
 if(campusID!==home.campus)select(home.campus);
 start();pos=[home.x,home.z];yaw=home.yaw;
 cycle.state.external=home.external;cycle.state.cinematic=home.cinematic;
 if(!setMode('ride'))reset();
 else if(home.race){trailHome=home.trailHome;bike.race=home.race}
 status();world.focus?.({preventScroll:true});
}
function leavePractice(){
 if(bike?.practice)returnRide(practiceHome);
 else if(bike?.race)returnRide(trailHome);
}
function startTrail(restart=false){
 if(!bike||bike.practice||!touring||view!=='street'||!window.BuptWindPark?.trail)return;
 if(bike.race&&!restart){leavePractice();return}
 const home=trailHome||rideOrigin(),best=bike.race?.best||0,choice=bike.race?.next||0;
 if(campusID!=='shahe'){
  if(!cs.shahe)return;
  select('shahe');start();setMode('ride');
 }
 const next=cycle.circuit(driveNet,bikeOpen);
 if(!next){returnRide(home);return}
 trailHome=home;keys={};brakeHold=false;drag=null;drivePointers.clear();
 cycle.state.external=true;cycle.state.cinematic=false;
 next.race.best=best;next.race.next=next.race.line=choice;
 placeRider(next);status();world.focus?.({preventScroll:true});
}
function hop(){
 if(bike&&!bike.practice&&view==='street'&&touring)hopTap=true;
}
function chooseLine(){
 if(!bike?.race||view!=='street'||!touring)return;
 cycle.routeLine(bike,driveNet);paintDriveHUD();world.focus?.({preventScroll:true});
}
function tryBackflip(){
 if(!bike||!touring||view!=='street')return;
 const p=bike.practice;
 if(p?.phase==='run'){bikeBrake=true;return}
 if(p?.phase==='air'||p?.phase==='land')return;
 const home=practiceHome||rideOrigin();
 // The only authored line lives beyond Shahe's boundary. Save both the
 // original place and camera; returning never produces a moving spawn.
 if(campusID!=='shahe'){
  if(!cs.shahe||!window.BuptWindPark?.jump)return;
  select('shahe');start();setMode('ride');
 }
 const next=cycle.practice(driveNet,bikeOpen,!!p);
 if(!next){
  if(campusID!==home.campus)returnRide(home);
  if(bike){bike.yielding=true;bike.reason='yield'}
  status();return;
 }
 practiceHome=home;keys={};brakeHold=false;drag=null;drivePointers.clear();
 cycle.state.external=true;cycle.state.cinematic=false;
 placeRider(next);status();world.focus?.({preventScroll:true});
}
function switchDriveCamera(){
 if(bike&&mode==='ride'&&view==='street'){
  if(bike.practice){cycle.state.sideOn=!cycle.state.sideOn;cycle.center()}
  else cycle.toggle(bike);
  carLook=0;pitch=-.064;drag=null;
  paintDriveHUD();status();world.focus?.({preventScroll:true});return;
 }
 if(!car||!chase||mode!=='drive'||view!=='street')return;
 chase.toggle(car);carLook=0;pitch=-.05;drag=null;
 paintDriveHUD();world.focus?.({preventScroll:true});
}
const trickLabels={
 ready:['后空翻','点「后空翻」或按 K 起跳'],run:['取消','助跑 · 空格可刹停'],
 air:['腾空','后空翻'],land:['落地','稳住 · 减速中'],done:['再来','后空翻 360° · 落地'],
 cancelled:['重试','已刹停'],cancel:['刹停','已取消 · 减速中'],blocked:['重试','前方有障碍 · 稍后再试']
};
function ridgeHUD(active,phase){
 const ridge=$('ridge'),button=$('bikeTrail'),r=bike?.race;
 const show=active&&(!!phase||!!r),trail=windPark()?.trail;
 if(button){
  button.hidden=!active||!!phase||!window.BuptWindPark?.trail;
  const title=r?'离开环线，返回原位 T':'去沙河风野公园的燕脊环线 T';
  if(button.title!==title){button.title=title;button.textContent=r?'返回':'山地'}
 }
 const road=$('driveRoad'),label=phase?'回跳台':r?!r.live&&!r.recovered?'回路标':'回起点':'回车道';
 if(road&&road.textContent!==label){
  road.textContent=label;road.title=label+' X';road.setAttribute('aria-label',label);
 }
 if(!ridge)return;
 ridge.hidden=!show;
 if(!show)return;
 const set=(id,v)=>{const el=$(id);if(el&&el.textContent!==v)el.textContent=v};
 set('ridgeWeather',dusk?'暮林':'晴昼');
 const weather=$('ridgeMood'),name=dusk?'切换为晴昼':'切换为暮林';
 if(weather?.getAttribute?.('aria-label')!==name)weather?.setAttribute?.('aria-label',name);
 const map=$('ridgeMap'),dot=$('ridgeDot');
 if(map?.style)map.style.display=phase?'none':'';
 const route=$('ridgeLine');
 if(route){
  route.hidden=!r;
  if(r&&trail){
   const queued=r.line!==r.next;
   set('ridgeLine',(queued?'下岔 · ':'换线 · ')+trail.lines[r.next]);
   if(ridge.dataset.line!==String(r.next))ridge.dataset.line=String(r.next);
  }
 }
 if(phase){
  set('ridgeTitle','风野 · 试跳台');
  set('ridgeTime',phase==='air'?Math.min(360,Math.round(180*bike.practice.turn/Math.PI))+'°':
   phase==='done'?'360° 落地':cycle.state.sideOn?'侧拍 · V':'跟拍 · V');
  return;
 }
 if(dot){
  const near=trail?.sample(bike.x,bike.z);
  if(dot.style)dot.style.display=near?.inside?'':'none';
  if(near?.inside){dot.setAttribute('cx',bike.x.toFixed(1));dot.setAttribute('cy',bike.z.toFixed(1))}
 }
 const seconds=t=>t.toFixed(1)+' s';
 const here=trail?.sample(bike.x,bike.z);
 set('ridgeTitle',r.notify>0?(r.best===r.last?'个人最佳':'上圈用时'):
    (here?.inside&&here.t>12&&here.t<73?here.name:'燕脊')+' · '+(r.laps+1)+' 圈');
 set('ridgeTime',r.notify>0?seconds(r.last):!r.live?r.recovered?'过线再计时':'已偏航':r.clock?seconds(r.clock):'顺时针 · P 巡航');
}
function trickHUD(active){
 const slip=$('bikeDrift'),jump=$('bikeJump'),back=$('bikeReturn');
 if(!jump||!slip||!back)return '';
 const phase=bike?.practice?.phase,held=!!(keys.j||driftHold);
 ridgeHUD(active,phase);
 for(const b of [$('bikeBoost'),$('mobileBoost')])if(b){
  b.hidden=!active||!!phase;
  const pressed=String(!!(keys.shift||touchSprint||boostHold));
  if(b.getAttribute?.('aria-pressed')!==pressed)b.setAttribute?.('aria-pressed',pressed);
 }
 const hopButton=$('bikeHop');
 if(hopButton){
  hopButton.hidden=!active||!!phase;
  const mode=bike?.hop?.phase||(bike?.hopCooldown>0?'rest':'');
  if(hopButton.dataset.phase!==mode)hopButton.dataset.phase=mode;
 }
 slip.hidden=!active||!!phase;jump.hidden=!active;back.hidden=!active||!phase;
 if(!active)return '';
 const item=trickLabels[phase],text=item?item[0]:'空翻台';
 if(jump.textContent!==text){
  jump.textContent=text;
  jump.title=phase?text+' K':'去沙河南门外的虚构风野练习后空翻 K，可返回原位';
 }
 const off=phase==='air'||phase==='land'||phase==='cancel';
 if(jump.disabled!==off)jump.disabled=off;
 if(phase==='air')jump.style?.setProperty?.('--turn',Math.round(100*bike.practice.turn/(2*Math.PI))+'%');
 if(jump.dataset&&jump.dataset.phase!==(phase||''))jump.dataset.phase=phase||'';
 if(slip.getAttribute?.('aria-pressed')!==String(held))slip.setAttribute?.('aria-pressed',String(held));
 if(item)return item[1];
 if(bike.hop?.phase==='air')return bike.hop.brake?'落地后制动':bike.hop.kicker?'飞台 · 腾空':'腾空';
 if(bike.hopHintTime>0)return bike.hopHint;
 if(Math.abs(bike.skid)>.085)return held?'漂移中 · 松开回正':'后轮回正';
 if(held)return bike.speed<3.12?'先骑到 12 km/h':bike.race?.assist>.7?'入弯自动漂移':'按住漂移并转向';
 if(bike.race){
  if(!bike.race.live&&!bike.race.recovered)return '偏离环线 · X 回路标';
  if(bike.speed<.18)return '按住冲刺 · 点时速巡航';
  const q=windPark()?.trail?.sample(bike.x,bike.z);
  if(q?.inside&&q.t>14&&q.t<66&&q.lane){
   if(q.lane===1&&!q.south&&q.t<30)return '迎白线冲刺 · F 提车';
   if(q.lane===2&&!q.south)return '栈桥 · 沿双线骑行';
   if(q.south)return q.lane===1?'泵道 · 坡顶点跳跃':'蛇弯 · 稳住方向';
  }
  if(bike.race.assist<.3)return '手动转向';
  if(bike.race.notify>0)return '最快一圈 '+bike.race.best.toFixed(1)+' s';
  if(bike.grade>.052)return '上坡 · 踩踏';
  if(bike.grade<-.052)return '下坡 · 顺势滑行';
  return cruise?'循线巡航':'循线 · 弯道按住漂移';
 }
 if(bike.surface==='track')return '燕脊环线 · 点山地计时';
 return '';
}
function paintDriveHUD(){
 const riding=!!bike,vehicle=bike||car,active=!!vehicle&&view==='street'&&touring;
 const practicing=!!bike?.practice,action=trickHUD(active&&riding);
 const hud=$('driveHUD'),hood=$('driveHood'),speed=$('driveSpeed'),gear=$('driveGear'),msg=$('driveNote');
 if(hud)hud.hidden=!active;if(hood)hood.hidden=!active||riding||chaseActive();
 const cameraButton=$('driveCamera'),layer=$('vehicleLayer');
 const cinema=inFilm();
 if(document.body?.dataset){
  const ds=document.body.dataset,now=riding?(cinema?'cinema':bikeActive()?'chase':view==='street'?'rider':view):'';
  if(ds.bikeCamera!==now)ds.bikeCamera=now;
  if(ds.bikeCruise!==(cruise?'on':'off'))ds.bikeCruise=cruise?'on':'off';
 }
 if(cameraButton){
  const title=practicing?(cycle.state.sideOn?'切换到跟拍':'切换到侧拍'):riding?(cinema?'切换到骑手视角':bikeActive()?'切换到电影跟骑':'切换到第三人称跟骑'):
   chaseActive()?'切换到车内视角':'切换到第三人称跟车';
  if(cameraButton.title!==title){
   cameraButton.title=title;cameraButton.setAttribute('aria-label',title);
   cameraButton.textContent=practicing?(cycle.state.sideOn?'跟拍 V':'侧拍 V'):riding?(cinema?'骑手 V':bikeActive()?'电影 V':'跟骑 V'):chaseActive()?'车内 V':'跟车 V';
  }
 }
 if(layer&&!follower()&&!layer.hidden)layer.hidden=true;
 if($('reticle'))$('reticle').hidden=!touring||view!=='street'||!!follower();
 const readout=speed?.parentElement,hint=hud?.querySelector?.('p');
 if(hint){
  const info=riding?'W 踏车 · Shift 冲刺 · F 跳跃 · 空格刹车 · P 巡航':'W/S 行驶 · A/D 转向 · 空格刹车 · R 后看';
  if(hint.textContent!==info)hint.textContent=info;
  if(hint.hidden!==cinema)hint.hidden=cinema;
 }
 const hasCruise=riding&&!practicing;
 const cabin=bike?.race?'course':hasCruise?'yes':practicing?'practice':'no';
 if(readout&&readout.dataset?.cyclist!==cabin){
  readout.dataset.cyclist=cabin;
  hud?.setAttribute?.('aria-label',riding?'骑行仪表':'驾驶仪表');
  readout.title=bike?.race?'点击切换环线巡航 P（手动转向接管，刹车退出）':hasCruise?'点击切换定速巡航 P（自行转弯，刹车退出）':'';
  readout.style.cursor=hasCruise?'pointer':'';
  if(hasCruise){
   readout.setAttribute('role','button');readout.setAttribute('aria-keyshortcuts','P');
   readout.tabIndex=0;readout.onclick=toggleCruise;
   readout.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)toggleCruise()}};
  }else{
   for(const k of ['role','aria-keyshortcuts','tabindex','aria-label','aria-pressed'])readout.removeAttribute(k);
   readout.onclick=readout.onkeydown=null;
  }
 }
 if(speed){const km=Math.round(Math.abs(vehicle?.speed||0)*3.6).toString();if(speed.value!==km)speed.value=km;}
 if(readout&&hasCruise&&readout.getAttribute('aria-pressed')!==String(!!cruise)){
  readout.setAttribute('aria-pressed',String(!!cruise));
  readout.setAttribute('aria-label',cruise?'退出定速巡航':bike.race?'环线巡航，手动接管，刹车退出':'定速巡航，自行转弯，刹车退出');
 }
 if(gear){
  const g=bike?.practice?.phase==='air'?'↻':bike?.hop?.phase==='air'?'跃':Math.abs(bike?.skid||0)>.085?'漂':brakeHold||keys[' ']||(riding?bike.braking||bikeBrake:chase?.state.braking)?'B':
   (vehicle?.speed||0)<-.07?'R':riding?(cruise?'巡':bike.fast?'快':'骑'):'D';
  if(gear.textContent!==g)gear.textContent=g;
 }
 if(msg){
  const note=practicing?action:vehicle?.yielding||vehicle?.reason==='yield'?'减速礼让':
   vehicle?.blocked?({water:'湖岸 · 请转向',tree:'树干 · 请绕行',boundary:'游览区边界',slope:'坡顶请步行'}[vehicle.reason]||(riding?'按 S 退推，或下车':'请倒车或转向')):
   action|| (riding&&cruise?'定速巡航':driveMessage||({grass:'草地 · 缓行',walk:'步道 · 慢行',plaza:'广场 · 慢行'}[vehicle?.surface]||
    (riding?(bike.fast?'加速骑行':!bike.effort&&bike.speed>.1?'滑行':bike.speed<-.07?'向后推车':'校园骑行'):'校园道路')));
  if(msg.textContent!==note)msg.textContent=note;
  msg.classList.toggle('drive-alert',!!(vehicle?.yielding||vehicle?.blocked));
 }
}
function setMode(value){
 if(value==='drive'&&!mountVehicle(pos[0],pos[1],yaw)){
  driveMessage='附近没有安全停车点';return false;
 }
 if(value==='ride'&&!mountBike(pos[0],pos[1],yaw)){
  driveMessage='附近没有安全骑行点';return false;
 }
 if(value!=='drive'){carLook=0;car=null;driveMessage='';brakeHold=false;if(chase)chase.state.external=true;}
 if(value!=='ride'){
  practiceHome=trailHome=null;bike=null;clearPedals();
  if(cycle){cycle.state.external=true;cycle.state.cinematic=false}
 }
 if(mode!==value){
  drag=null;brakeHold=false;
  const layer=$('vehicleLayer');
  if(software&&layer){layer.getContext?.('2d')?.clearRect?.(0,0,layer.width,layer.height);layer.hidden=true}
 }
 mode=value;
 const drive=$('drive'), ride=$('ride');
 drive?.classList.toggle('selected',value==='drive'); drive?.setAttribute('aria-pressed',String(value==='drive'));
 if(drive)drive.textContent=value==='drive'?'下车':'开车';
 ride?.classList.toggle('selected',value==='ride');ride?.setAttribute('aria-pressed',String(value==='ride'));
 if(ride){
  ride.textContent=value==='ride'?'下车':'骑行';ride.setAttribute('aria-keyshortcuts','B');
  ride.title=value==='ride'?'下车 B':'骑行 B · V 视角 · P 定速巡航';
 }
 if($('mobile'))$('mobile').dataset.traverse=value;
 paintDriveHUD();
 return true;
}
function snapToRoad(x,z,heading){return mountVehicle(x,z,heading,true)}
function mountVehicle(x,z,heading,roadOnly=false){
 if(!roadOnly&&windPark()?.height(x,z)>.06)[x,z,heading]=windPark().trailhead;
 const d=window.BuptDriveModel;
 const p=(roadOnly?d?.park:d?.board||d?.park)?.(driveNet,allowed,x,z,heading);
 if(!p)return false;
 driveMessage=roadOnly?'已返回车道':Math.hypot(x-p.x,z-p.z)>1.25?'已在附近上车':'';
 car={...p,speed:0,turn:0,blocked:false,surface:d.surface?.(driveNet,p.x,p.z)};
 carLook=0;chase?.reset(car);
 pos=[p.x,p.z];yaw=p.yaw;pitch=-.05;inspectedSpot=null;return true;
}
function render(){
 if(!gl&&!software)return;
 const px=Math.min(gl?1.55:1,window.devicePixelRatio||1), width=Math.max(1,Math.ceil(world.clientWidth*px)),height=Math.max(1,Math.ceil(world.clientHeight*px));if(world.width!==width||world.height!==height){world.width=width;world.height=height;if(gl)gl.viewport(0,0,width,height)}
 let x=pos[0],z=pos[1], y=mode==='drive'?1.23:mode==='ride'?1.585:1.68, a=yaw+(mode!=='walk'?carLook:0),p=pitch,F=mode==='drive'?1.28:(campus.streetFocal||1.12);
 if(view==='street'&&mode!=='drive')y+=walkSurface(x,z);
 // A few street-level reference angles were taken with a narrower lens.
 // Restore walking FOV gradually; never magnify map, survey or normal starts.
 if(view==='street'&&inspectedSpot?.lens){
   const weight=clamp(1-Math.hypot(x-inspectedSpot.x,z-inspectedSpot.z)/4.4,0,1);
   F=mix(F,inspectedSpot.lens,weight*weight*(3-2*weight));
 }
 if(view==='survey'&&surveyTarget){const u=surveyTarget;x=u.x;z=u.z+u.depth*.30;y=u.depth*.95;a=0;p=-1.28;F=1.09}
 if(view==='air'){const [l,t,r,b]=campus.worldBounds||campus.bounds; x=(l+r)/2;z=(t+b)/2+Math.max(r-l,b-t)*.42;y=Math.max(r-l,b-t)*.83;a=0;p=-1.09;F=.94}
 if(chaseActive())({x,y,z,a,p,F}=chase.frame(car,allowed,campus,width/height));
 else if(bikeActive())({x,y,z,a,p,F}=cycle.frame(bike,bikeOpen,driveNet,campus,width/height));
 else if(width/height<1)F*=Math.max(.68,width/height);
 if(view==='street'&&!bikeActive())y+=windPark()?.trail?.height(pos[0],pos[1])||0;
 if(view==='street'&&bike?.hop&&!bikeActive())y+=bike.hop.lift*(cycle.state.reduced?.39:.81);
 const sy=Math.sin(a),cy=Math.cos(a), sp=Math.sin(p), cp=Math.cos(p);
 if(Math.abs(Math.sin(a)-skyYaw)>.012){skyYaw=Math.sin(a);document.body.style.setProperty('--sun-x',Math.round(48+36*Math.cos(a+.32))+'%')}
 season?.pan(world,a,p,width/height,F);
 camera={x,y,z,side:[cy,0,sy],front:[sy*cp,sp,-cy*cp],up:[-sy*sp,cp,cy*sp],F,aspect:width/height};
 if(!gl){
  cpuRender(width,height);
  if(chaseActive())chase.cpuDraw($('vehicleLayer'),width,height,car,camera,dusk);
  if(bikeActive())cycle.cpuDraw($('vehicleLayer'),width,height,bike,camera,dusk);
  return;
 }
 season?.applyGL(gl,u,life?.time||0);
 const plants=herbarium?.bind(gl,u,campusID);
 const shadowBatches=viewBatches?(x,z,span,dx,dz)=>herbarium.renderShadow(gl,viewBatches,x,z,span,dx,dz):null;
 const sunlit=haidianSun?.beforeView(gl,u,campusID,camera,width,height,dusk,count,shadowBatches);
 const twoMaps=sunlit&&campusID==='shahe';
 window.BuptShaheSurface?.useMeadow?.(gl,u,campusID);
 if(twoMaps){gl.uniform1i(u('lakeMirror'),1);gl.activeTexture(gl.TEXTURE1)}
 let reflecting=false;
 try{
  reflecting=window.BuptShaheSurface?.beforeView(gl,u,campusID,camera,width,height,dusk);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(u('eye'),x,y,z);gl.uniform3f(u('side'),cy,0,sy);gl.uniform3f(u('front'),sy*cp,sp,-cy*cp);gl.uniform3f(u('up'),-sy*sp,cp,cy*sp);gl.uniform1f(u('focal'),F);gl.uniform1f(u('aspect'),width/height);gl.uniform1f(u('dusk'),dusk?1:0);gl.uniform1f(u('shaheScene'),campusID==='shahe'?1:0);
  if(viewBatches)herbarium.renderView(gl,viewBatches,camera);
  else gl.drawArrays(gl.TRIANGLES,0,count);
  drawLifeGL(camera);
  if(chaseActive())chase.glDraw(gl,program,buffer,car,camera,dusk);
  if(bikeActive())cycle.glDraw(gl,program,buffer,bike,camera,dusk);
 }finally{
  if(reflecting||sunlit)gl.bindTexture(gl.TEXTURE_2D,null);
  if(twoMaps){
   gl.activeTexture(gl.TEXTURE0);
   gl.bindTexture(gl.TEXTURE_2D,null);
   gl.uniform1i(u('lakeMirror'),0);
  }
  window.BuptShaheSurface?.endMeadow?.(gl);
  if(plants)herbarium.release(gl);
 }
}
function drawMap(){
 const W=map.width,H=map.height,[l,t,r,b]=campus.worldBounds||campus.bounds, s=Math.min((W-16)/(r-l),(H-16)/(b-t));const x=v=>(v-(l+r)/2)*s+W/2,z=v=>(v-(t+b)/2)*s+H/2; mapFit={x,z,s};mx.fillStyle='#293f35';mx.fillRect(0,0,W,H);mx.fillStyle='#526b53';mx.fillRect(x(l),z(t),(r-l)*s,(b-t)*s);
 windPark()?.map(mx,x,z,s);
 for(const q of [...campus.paths,...(window.BuptTrackStructure?.mapCourts?.(campusID)||[])]){
  mx.fillStyle=q.color||({road:'#a3a38c',plaza:'#989d82',field:'#71884e',track:campusID==='shahe'?'#557e9e':'#9e5a49',water:'#5b9da2',court:'#788f7e'})[q.type]||'#9b9b81';
  const left=x(q.x-q.w/2),top=z(q.z-q.d/2);
  if(q.type==='track'&&typeof mx.roundRect==='function'){
   mx.beginPath();mx.roundRect(left,top,q.w*s,q.d*s,Math.min(q.w,q.d)*s*.48);mx.fill();
  }else mx.fillRect(left,top,q.w*s,q.d*s);
 }
 mx.fillStyle='#c1b397';
 for(const q of campus.buildings){
  if(!q.turn){mx.fillRect(x(q.x-q.w/2),z(q.z-q.d/2),q.w*s,q.d*s);continue}
  mx.save();mx.translate(x(q.x),z(q.z));mx.rotate(q.turn);
  mx.fillRect(-q.w*s/2,-q.d*s/2,q.w*s,q.d*s);mx.restore();
 }
 mapPoints=campus.spots.map(o=>({spot:o,x:x(o.x),y:z(o.z)}));
 for(const p of mapPoints){mx.beginPath();mx.fillStyle='#f1d28a';mx.arc(p.x,p.y,2.8,0,Math.PI*2);mx.fill()}
 const px=x(pos[0]),pz=z(pos[1]);mx.save();mx.translate(px,pz);mx.rotate(yaw);mx.beginPath();mx.moveTo(0,-8);mx.lineTo(5,4);mx.lineTo(0,2);mx.lineTo(-5,4);mx.closePath();mx.fillStyle='#fef4dd';mx.fill();mx.strokeStyle='#273533';mx.stroke();mx.restore();
 if(view==='air'){mx.strokeStyle='#efd197bc';mx.strokeRect(x(l),z(t),(r-l)*s,(b-t)*s)}
}
function paintLabels(){
 const framed=inspectedSpot&&Math.hypot(pos[0]-inspectedSpot.x,pos[1]-inspectedSpot.z)<8;
 const show=touring&&view==='street'&&camera&&!framed&&!inFilm()&&!bike?.practice&&!bike?.race;
 for(const v of labelNodes){
  const el=v.el;
  if(!show){el.hidden=true;continue}
  const {x,y,z,front,up,side,F,aspect}=camera, dx=v.spot.x-x,dy=3.5-y,dz=v.spot.z-z;
  const p=a=>a[0]*dx+a[1]*dy+a[2]*dz,len=p(front), dist=Math.hypot(dx,dz);
  if(len<3||dist<6||dist>80){el.hidden=true;continue}
  const X=(1+p(side)*F/(len*aspect))*50,Y=(1-p(up)*F/len)*50;
  el.hidden=X<9||X>91||Y<18||Y>78||(follower()&&Math.abs(X-50)<21&&Y>48);if(el.hidden)continue;
  el.style.left=X.toFixed(2)+'%';el.style.top=Y.toFixed(2)+'%';el.style.opacity=String(Math.min(1,(88-dist)/26))
 }
}
function status(){
 const s=campus.spots.slice().sort((a,b)=>Math.hypot(a.x-pos[0],a.z-pos[1])-Math.hypot(b.x-pos[0],b.z-pos[1]))[0], distance=s?Math.round(Math.hypot(s.x-pos[0],s.z-pos[1])):null;
 const text=sceneError||(view==='survey'?campus.name+' · '+(surveyTarget?.title||'结构')+'俯看':view==='air'?campus.name+' · 鸟瞰':(touring&&s?campus.name+' · '+s.name+(distance>10?' '+distance+' m':''):campus.name+' · 户外漫游'));
 if($('status').textContent!==text)$('status').textContent=text;paintDriveHUD(); $('status').dataset.position=pos.map(x=>x.toFixed(2)).join(',');
 $('local').hidden=!touring||view!=='street'||inFilm()||!!bike?.practice||!!bike?.race||distance==null||distance>37;
 if(!$('local').hidden){$('nearName').textContent=s.name;$('nearText').textContent=s.description;const a=$('nearSource');a.hidden=typeof s.source!=='string'||!s.source.startsWith('https://');if(!a.hidden)a.href=s.source;}
}
function setStreet(){view='street';$('overlook').classList.remove('selected');$('overlook').textContent='鸟瞰';$('reticle').hidden=!touring}
function reset(){if(mode!=='walk')setMode('walk');inspectedSpot=null;const [x,z,a]=campus.spawn;pos=[x,z];yaw=(a||0)*rad;pitch=campus.spots.find(o=>o.x===x&&o.z===z)?.pitch??(campusID==='shahe'?-.038:-.042);setStreet();status()}
function start(){touring=true;setStreet();$('hero').hidden=true;$('mobile').hidden=!matchMedia('(pointer:coarse)').matches;status()}
// Reframe a wide, asymmetric court just once on arrival in portrait.
// Subsequent steering, driving, surveys and campus changes retain their
// own headings. A rotating viewport never yanks the camera away.
function spotHeading(o){
 return (world.clientWidth<world.clientHeight?o.portraitYaw:undefined)??o.yaw??0;
}
function spotFocus(o){start();
 if(o.walkingOnly&&mode!=='walk')setMode('walk');
 if(mode==='ride'){
  if(mountBike(o.x,o.z,spotHeading(o)*rad)){$('drawer').hidden=true;status();return}
  setMode('walk')
 }
 if(mode==='drive'){if(mountVehicle(o.x,o.z,(o.yaw||0)*rad)){$('drawer').hidden=true;status();return}setMode('walk')}inspectedSpot=o;pos=[o.x,o.z];yaw=spotHeading(o)*rad;pitch=o.pitch??({'未来学习大楼':.36,'音乐喷泉':.17,'北邮星塔':.32,'沙河图书馆':.22,'图书馆':-.035,'甲子钟':.13}[o.name]||.035);$('drawer').hidden=true;status()}
function select(id){
 if(!cs[id])return;campusID=id;campus=cs[id];touring=false;$('hero').hidden=false;$('mobile').hidden=true;$('drawer').hidden=true;$('local').hidden=true;
 driveNet=window.BuptDriveModel?.roads(campus)||[];setMode('walk');
 life=lifeAPI?.create(campus,id,allowed);windPark()?.decorateLife?.(life);if($('lifeReply'))$('lifeReply').hidden=true;
 $('headline').textContent=campus.name;$('eyebrow').textContent='BEIJING / '+(campus.en||id).toUpperCase();$('subhead').textContent=campus.subtitle||'';$('intro').textContent=campus.description||'';$('mapNote').textContent=campus.mapNote||'建筑与路径为近似重建。';
 labelNodes=campus.spots.map(spot=>{const el=document.createElement('span');el.textContent=spot.name;el.hidden=true;return {spot,el}});$('waypoints').replaceChildren(...labelNodes.map(v=>v.el));
 $('refs').replaceChildren(...[...(campus.sources||[]),...(season?.sources||[]),...((campusID==='shahe'?window.ShaheDetail:window.HaidianDetail)?.sources||[])].filter((o,i,links)=>links.findIndex(q=>q.url===o.url)===i).map(o=>{const li=document.createElement('li'),a=document.createElement('a');a.href=o.url;a.textContent=o.title;a.target='_blank';a.rel='noopener';li.append(a);return li}));
 const featured=o=>o.en==='Windfield / South Gate'||o.en==='Swallow Ridge';
 const spotMenu=windPark()?[...campus.spots.filter(featured),...campus.spots.filter(o=>!featured(o))]:campus.spots;
 $('spotList').replaceChildren(...spotMenu.map(o=>{const b=document.createElement('button'),s=document.createElement('small');b.type='button';b.dataset.landmarkIndex=String(campus.spots.indexOf(o));b.append(document.createTextNode(o.name));s.textContent=o.en||'';b.append(s);b.onclick=()=>spotFocus(o);return b}));
 all('[data-campus]').forEach(e=>{const current=e.dataset.campus===id;e.classList.toggle('active',current);e.setAttribute('aria-pressed',String(current));e.disabled=!cs[e.dataset.campus]});compileScene();reset();
}
// Floor overrides are only for the camera and walker. Keep the registered
// obstruction for vehicles, autonomous actors, and chase-camera clearance.
function walkSurface(x,z){
 if(campusID==='shahe')return window.BuptShaheTeachingDetail?.stepHeight?.(x,z)||window.BuptShaheCivicDetail?.floorHeight?.(x,z)||windPark()?.height(x,z)||0;
 if(campusID==='haidian')return window.BuptHaidianPrecinct?.floorHeight?.(x,z)||0;
 return 0;
}
function tryFootstep(x,z){
 const from=walkSurface(...pos),to=walkSurface(x,z);
 if(Math.abs(to-from)>.27)return false; // never jump over a cheek wall
 if(to>0&&mode==='ride'&&from===0)return false;
 // Only Shahe supplies a separate interior walkable mask. A raised kerb
 // in Haidian must still obey the existing gate, pier and facade guards.
 if(!(campusID==='shahe'&&to>0&&!windPark()?.height(x,z))&&!allowed(x,z))return false;
 pos[0]=x;pos[1]=z;return true;
}
function allowed(x,z){
 if(campusID==='haidian'&&window.BuptHaidianPrecinct?.blocked(x,z))return false;
 if(windPark()?.blocked(x,z))return false;
 const [l,t,r,b]=campus.worldBounds||campus.bounds;if(x<l+1||x>r-1||z<t+1||z>b-1)return false;
 // Beyond the municipal road all masks are authored by the park.
 if(campusID==='shahe'&&z>255&&windPark())return true;
 return !window.BuptGateStructure?.blocked?.(campusID,x,z)&&!campus.buildings.some(o=>window.BuptLibraryStructure?.blocks?.(campusID,o,x,z)??(campusID==='shahe'?(window.BuptShaheTeachingDetail?.blocks?.(o,x,z)??window.BuptShaheCivicDetail?.blocks?.(o,x,z)??window.BuptShaheFieldDetail?.blocks?.(o,x,z)):null)??(o.type!=='gate'&&Math.abs(x-o.x)<o.w/2+.43&&Math.abs(z-o.z)<o.d/2+.43))&&!campus.paths.some(o=>o.type==='water'&&Math.abs(x-o.x)<o.w/2+.16&&Math.abs(z-o.z)<o.d/2+.16)}
season?.bind(()=>{if(campus)compileScene()});
world.onpointerdown=e=>{
 if(!touring)start();if(view!=='street')return;
 drivePointers.set(e.pointerId,[e.clientX,e.clientY]);
 drag=[e.clientX,e.clientY];world.setPointerCapture(e.pointerId);
};
const drivePointers=new Map();
const fingerDistance=()=>{const [a,b]=drivePointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])};
world.onpointermove=e=>{
 if(!drag||!drivePointers.has(e.pointerId))return;
 const follow=follower(),pinch=follow&&drivePointers.size===2, old=pinch?fingerDistance():0;
 drivePointers.set(e.pointerId,[e.clientX,e.clientY]);
 const dx=(e.clientX-drag[0])*.005,dy=(e.clientY-drag[1])*.004;
 if(pinch)follow.wheel((old-fingerDistance())*.014);
 else if(follow)follow.move(dx,dy);
 else{
  if(mode!=='walk')carLook=clamp(carLook+dx,-.89,.89);else yaw+=dx;
  pitch=clamp(pitch-dy,mode==='drive'?-.34:-.72,mode==='drive'?.30:.72);
 }
 drag=[e.clientX,e.clientY];
};
world.onpointerup=world.onpointercancel=world.onlostpointercapture=e=>{
 drivePointers.delete(e.pointerId);drag=drivePointers.values().next().value||null;
};
world.onwheel=e=>{
 const follow=follower();if(!follow||e.ctrlKey||e.metaKey)return;
 e.preventDefault();follow.wheel(clamp(e.deltaY*(e.deltaMode===1?.105:.0031),-.85,.85));
};
world.ondblclick=e=>{const follow=follower();if(follow){e.preventDefault();follow.center()}};
function key(e,on){const k=e.key.toLowerCase();if(!on)keys[k]=false;if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName||'')||e.target?.isContentEditable)return;if(e.target instanceof HTMLButtonElement&&k===' ')return;if($('sources').open||$('photoDeck').open||$('auditDeck').open||$('structureDeck').open)return;
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(k==='b'&&on&&!e.repeat){e.preventDefault();$('ride').click();return}
 if((mode==='drive'||mode==='ride')&&view==='street'){
  if(bike&&k==='f'&&!bike.practice){e.preventDefault();if(on&&!e.repeat)hop();return}
  if(bike?.race&&k==='g'&&on&&!e.repeat){e.preventDefault();chooseLine();return}
  if(bike&&on&&k==='shift'&&!e.repeat)bikeBrake=false;
  if(bike&&k==='j'&&!bike.practice){e.preventDefault();keys.j=on;return}
  if(bike&&k==='k'&&on&&!e.repeat){e.preventDefault();tryBackflip();return}
  if(bike&&k==='t'&&on&&!e.repeat){e.preventDefault();startTrail();return}
  if((bike?.practice||bike?.race)&&k==='escape'&&on&&!e.repeat){e.preventDefault();leavePractice();return}
  if(k==='p'&&bike&&on&&!e.repeat){e.preventDefault();toggleCruise();return}
  if(bike&&on&&(k==='w'||k==='arrowup'))bikeBrake=false;
  if(bike&&on&&(k==='s'||k==='arrowdown'||k===' '))cruise=0;
  if(k==='v'&&on&&!e.repeat){e.preventDefault();switchDriveCamera();return}
  if(k==='x'&&on&&!e.repeat){e.preventDefault();$('driveRoad')?.click();return}
  if(k==='r'&&follower()){e.preventDefault();keys[k]=on;return}
 }
 if(k==='f'&&on&&!e.repeat&&!$('lifePrompt')?.hidden){e.preventDefault();greetLife();return;}
 if(k==='c'&&on&&!e.repeat){e.preventDefault();$('drive').click();return}if(k===' '&&(mode==='drive'||mode==='ride')){e.preventDefault();keys[k]=on;return;}
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','q','e'].includes(k)){e.preventDefault();if(on&&!touring)start();keys[k]=on}}
window.addEventListener('keydown',e=>key(e,true));window.addEventListener('keyup',e=>key(e,false));window.addEventListener('blur',()=>{keys={};brakeHold=false;drag=null;drivePointers.clear();if(car)car.speed=0;pauseRide()});
all('[data-key]').forEach(b=>{
 const k=b.dataset.key;b.onpointerdown=e=>{
  e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;
  if(bike&&k==='w'){
   bikeBrake=false;touchSprint=e.timeStamp-lastPedal<365;lastPedal=e.timeStamp;
  }
  if(bike&&k==='s')cruise=0;
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys[k]=false;if(k==='w')touchSprint=false};
});
if($('lifePrompt'))$('lifePrompt').onclick=greetLife;
$('begin').onclick=start;$('reset').onclick=()=>{start();reset()};all('[data-campus]').forEach(b=>b.onclick=()=>select(b.dataset.campus));
$('lighting').onclick=()=>{dusk=!dusk;$('lighting').querySelector('span').textContent=dusk?'黄昏':'白昼';document.body.classList.toggle('day',!dusk);compileScene()};
$('overlook').onclick=()=>{if(view!=='street'){setStreet();status();return}start();view='air';if(car)car.speed=0;pauseRide();$('reticle').hidden=true;$('overlook').classList.add('selected');$('overlook').textContent='街景';status()};
$('ride').onclick=()=>{const newMode=mode==='ride'?'walk':'ride';start();setMode(newMode);status();if(bike)world.focus?.({preventScroll:true})};
if($('drive'))$('drive').onclick=()=>{
 const newMode=mode==='drive'?'walk':'drive';start();
 if(!setMode(newMode)&&newMode==='drive'){const [x,z,a]=campus.spawn;if(snapToRoad(x,z,a*rad)){setMode('drive');driveMessage='已在校区起点附近上车';}}
 status();if(mode==='drive')world.focus?.({preventScroll:true});
};
// Optional rider designs; keep this row hidden on builds with only the old bicycle.
const riderDesign=window.BuptBicycle;
const riderControl=$('riderControl');
if(typeof riderControl?.querySelectorAll==='function'&&typeof riderDesign?.setRider==='function'){
 const riderKey='bupt-atlas-rider-outfit';
 const options=[...riderControl.querySelectorAll('button[data-rider]')];
 const syncRider=()=>options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rider===riderDesign.rider)));
 try{const saved=window.localStorage.getItem(riderKey);if(saved==='female'||saved==='male')riderDesign.setRider(saved)}catch{}
 for(const b of options)b.onclick=()=>{
  const next=b.dataset.rider;if(next!=='female'&&next!=='male')return;
  riderDesign.setRider(next);syncRider();
  try{window.localStorage.setItem(riderKey,next)}catch{}
  render();
 };
 syncRider();riderControl.hidden=false;
}
if($('driveCamera'))$('driveCamera').onclick=switchDriveCamera;
if($('bikeJump'))$('bikeJump').onclick=tryBackflip;
if($('ridgeLine'))$('ridgeLine').onclick=chooseLine;
if($('bikeHop')){
 const b=$('bikeHop');
 b.onpointerdown=e=>{if(e.button>0)return;e.preventDefault();hop()};
 b.onclick=e=>{if(!e?.detail)hop();world.focus?.({preventScroll:true})};
}
for(const b of [$('bikeBoost'),$('mobileBoost')])if(b){
 b.onpointerdown=e=>{
  if(e.button>0||!bike||bike.practice)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);boostHold=true;bikeBrake=false;
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>boostHold=false;
 b.onclick=e=>{if(e?.detail===0){boostHold=!boostHold;bikeBrake=false;paintDriveHUD()}};
}
if($('bikeTrail'))$('bikeTrail').onclick=()=>startTrail();
if($('ridgeMood'))$('ridgeMood').onclick=()=>{
 $('lighting').click();paintDriveHUD();world.focus?.({preventScroll:true});
};
if($('bikeReturn'))$('bikeReturn').onclick=leavePractice;
if($('bikeDrift')){
 const button=$('bikeDrift');
 button.onpointerdown=e=>{
  if(e.button>0||!bike||bike.practice)return;
  e.preventDefault();button.setPointerCapture(e.pointerId);driftHold=true;
 };
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{driftHold=false};
 // Screen readers and switch controls may issue a click without a pointer.
 button.onclick=e=>{if(e?.detail===0){driftHold=!driftHold;paintDriveHUD()}};
}
if($('driveRoad'))$('driveRoad').onclick=()=>{
 if(bike){
  if(bike.practice){
   const ready=cycle.practice(driveNet,bikeOpen);
   if(ready){keys={};brakeHold=false;placeRider(ready);status();world.focus?.({preventScroll:true})}
   return;
  }
  if(bike.race){
   if(!bike.race.live&&!bike.race.recovered){
    const b=cycle.recover(bike,driveNet,bikeOpen);
    if(b){keys={};brakeHold=false;placeRider(b);status();world.focus?.({preventScroll:true});return}
   }
   startTrail(true);return;
  }
  if(!mountBike(pos[0],pos[1],yaw,true)){
   const [x,z,a]=campus.spawn;mountBike(x,z,a*rad,true);
  }
  status();world.focus?.({preventScroll:true});return;
 }
 if(mode!=='drive')return;
 if(!snapToRoad(pos[0],pos[1],yaw)){
  const [x,z,a]=campus.spawn;snapToRoad(x,z,a*rad);
 }
 paintDriveHUD();world.focus?.({preventScroll:true});
};
if($('driveBrake')){
 const b=$('driveBrake');b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);brakeHold=true;cruise=0;};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>brakeHold=false;
 b.onclick=()=>{if(car)car.speed=0;if(bike){cruise=0;bikeBrake=true}b.blur();paintDriveHUD();};
}
$('showSpots').onclick=()=>{$('drawer').hidden=!$('drawer').hidden};$('closeSpots').onclick=()=>{$('drawer').hidden=true};$('sourcesBtn').onclick=()=>{$('sources').showModal()};$('closeSources').onclick=()=>{$('sources').close()};

const structureDeck=$('structureDeck');
function displayStructureGuide(){
 const items=window.BuptStructureGuide[campusID]||[];
 $('structureCampus').textContent=campus.name+' · 按地标核对';
 $('structureEntries').replaceChildren(...items.map(e=>{
  const item=document.createElement('article'), kind=document.createElement('small'), h=document.createElement('h3'), note=document.createElement('p'), group=document.createElement('div'), jump=document.createElement('button');
  kind.textContent=e.kind;h.textContent=e.title;note.textContent=e.what;
  for(const [label,url] of e.parts){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';group.append(a)}
  const spot=campus.spots.find(q=>q.name===e.spot);
  if(spot){jump.textContent='去模型视点';jump.type='button';jump.onclick=()=>{structureDeck.close();spotFocus(spot)};group.append(jump)}
  const isTrack=e.spot==='田径场'||e.spot==='体育场';
  const mark=isTrack?campus.paths.find(q=>q.type==='track'):e.survey?{x:e.survey[0],z:e.survey[1],d:e.survey[2]}:e.spot==='沙河图书馆'?campus.buildings.find(q=>q.name==='沙河校区图书馆'):null;
  if(spot&&mark){
   const airButton=document.createElement('button');airButton.type='button';airButton.textContent='俯看布局';
   airButton.onclick=()=>{structureDeck.close();spotFocus(spot);surveyTarget={x:mark.x,z:mark.z,depth:mark.d,title:e.title};view='survey';$('reticle').hidden=true;$('overlook').textContent='街景';$('overlook').classList.add('selected');status()};
   group.append(airButton);
  }
  item.append(kind,h,note,group);return item;
 }));
}
$('openStructure').onclick=()=>{keys={};displayStructureGuide();structureDeck.showModal();$('closeStructure').focus()};
$('closeStructure').onclick=()=>structureDeck.close();
const auditDeck=$('auditDeck');
function listAudit(){
 const pick=$('auditFilter').value,q=$('auditSearch').value.trim().toLowerCase();
 const rank=['matched','plan','reference','map','approx','unknown'];
 const rows=window.BuptEvidenceRows(campusID,campus).slice().sort((a,b)=>rank.indexOf(a.stage)-rank.indexOf(b.stage));
 const found=rows.filter(e=>(pick==='all'||e.stage===pick)&&(!q||[e.name,e.idHint].some(v=>v.toLowerCase().includes(q))));
 const via=rows.filter(v=>v.stage==='matched'||v.stage==='plan').length;
 $('auditCampus').textContent=campus.name+' · '+rows.length+' 条记录 · '+via+' 条有实拍或图纸参照的建模记录';
 $('auditCount').textContent=found.length?'显示 '+found.length+' 条，全文共 '+rows.length+' 条':'没有匹配的建筑或地表结构';
 $('auditEntries').replaceChildren(...found.map(e=>{
  const art=document.createElement('article'), title=document.createElement('h3'), stage=document.createElement('small'), why=document.createElement('p'), foot=document.createElement('div');
  title.textContent=e.name;stage.dataset.stage=e.stage;stage.textContent=window.BuptEvidenceLabels[e.stage];why.textContent=e.why;
  art.append(title,stage,why,foot);
  if(e.url){const a=document.createElement('a');a.textContent='查看依据';a.href=e.url;a.target='_blank';a.rel='noopener noreferrer';foot.append(a);}
  foot.append(document.createTextNode(e.idHint));
  return art;
 }));
}
$('openAudit').onclick=()=>{keys={};$('auditSearch').value='';$('auditFilter').value='all';listAudit();auditDeck.showModal();$('auditSearch').focus()};
$('closeAudit').onclick=()=>auditDeck.close();
$('auditSearch').oninput=listAudit;$('auditFilter').onchange=listAudit;
let photoIndex=0;
const photoPage=$('photoDeck');
function showPhoto(index){
 const photos=window.CampusPhotos[campusID];if(!photos?.length)return;
 photoIndex=(index+photos.length)%photos.length;
 const p=photos[photoIndex], next=photos.map((t,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=t.name;
  b.setAttribute('aria-pressed',String(i===photoIndex));b.onclick=()=>showPhoto(i);return b;
 });
 $('photoCampus').textContent=campus.name+' · '+photos.length+' 个实拍视角';
 $('photoPager').replaceChildren(...next);
 const im=$('realPhoto');im.alt=p.name;im.src='photo/'+p.file+'.webp';
 $('photoLabel').textContent=p.name;$('photoCaption').textContent=p.brief;
 const a=(label,url)=>{const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 $('photoCredit').replaceChildren(document.createTextNode(p.date+' · 摄影 '+p.credit+' · 缩放及转码 · '),
   a('照片原页','https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.src)),document.createTextNode(' · '),a('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'));
 $('photoFilms').replaceChildren(...window.CampusFilms[campusID].filter(v=>v.label&&v.url).map(v=>a(v.label,v.url)));
 const o=campus.spots.find(q=>q.name===p.spot);const jump=$('photoJump');jump.hidden=!o;
 jump.onclick=()=>{if(o){photoPage.close();spotFocus(o);}};
}
$('openPhotos').onclick=()=>{keys={};showPhoto(0);photoPage.showModal();$('closePhotos').focus()};
$('closePhotos').onclick=()=>photoPage.close();
photoPage.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showPhoto(photoIndex+(e.key==='ArrowRight'?1:-1));$('photoPager').querySelector('[aria-pressed="true"]').focus()}};
map.onclick=e=>{const r=map.getBoundingClientRect(), x=(e.clientX-r.left)*map.width/r.width,y=(e.clientY-r.top)*map.height/r.height; const d=p=>Math.hypot(x-p.x,y-p.y);const near=mapPoints.slice().sort((a,b)=>d(a)-d(b))[0];if(near&&d(near)<18)spotFocus(near.spot);else $('drawer').hidden=false};
let last=performance.now(), lastStatus=0;function frame(now){const dt=Math.min((now-last)/1000,.095);last=now;
 if(view==='street'&&touring&&mode==='drive'&&car){
  const dialog=$('sources').open||$('photoDeck').open||$('auditDeck').open||$('structureDeck').open;
  const driveInput={forward:!dialog&&(keys.w||keys.arrowup),reverse:!dialog&&(keys.s||keys.arrowdown),left:!dialog&&(keys.a||keys.q||keys.arrowleft),right:!dialog&&(keys.d||keys.e||keys.arrowright),brake:dialog||brakeHold||keys[' '],rear:!dialog&&keys.r,drag:!!drag};
  car=window.BuptDriveModel.step(car,driveNet,allowed,driveInput,dt);
  if(Math.abs(car.speed)>.28)driveMessage='';
  chase?.update(car,dt,driveInput);
  yaw=car.yaw;pos=[car.x,car.z];if(!drag&&Math.abs(car.speed)>.3)carLook*=Math.exp(-dt*2.4);
  paintDriveHUD();
 }else if(view==='street'&&touring&&mode==='ride'&&bike){
  const dialog=$('sources').open||$('photoDeck').open||$('auditDeck').open||$('structureDeck').open;
  const brake=dialog||brakeHold||bikeBrake||keys[' '],reverse=keys.s||keys.arrowdown;
  if(brake||reverse)cruise=0;
  const pedals={forward:!dialog&&(keys.w||keys.arrowup),reverse:!dialog&&reverse,
   left:!dialog&&(keys.a||keys.q||keys.arrowleft),right:!dialog&&(keys.d||keys.e||keys.arrowright),
   brake,fast:!dialog&&!bike.practice&&(keys.shift||touchSprint||boostHold),
   hop:!dialog&&hopTap,rear:!dialog&&keys.r,drag:!!drag,cruise,drift:!dialog&&(keys.j||driftHold)};
  hopTap=false;
  if(!bike.practice||!dialog)bike=cycle.step(bike,driveNet,bikeOpen,pedals,dt);
  if(bike.blocked||bike.yielding)cruise=0;
  if(!bike.speed)bikeBrake=false;
  cycle.update(bike,dt,pedals);
  yaw=bike.yaw;pos=[bike.x,bike.z];if(!drag&&Math.abs(bike.speed)>.15)carLook*=Math.exp(-dt*3.1);
  paintDriveHUD();
 }else if(view==='street'&&touring){const turn=(keys.e||keys.arrowright?1:0)-(keys.q||keys.arrowleft?1:0);yaw+=turn*dt*1.8;const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),side=(keys.d?1:0)-(keys.a?1:0);
 const pace=(keys.shift?5.2:2.8)*dt/Math.max(1,Math.hypot(f,side));
 const dx=pace*(Math.sin(yaw)*f+Math.cos(yaw)*side),dz=pace*(-Math.cos(yaw)*f+Math.sin(yaw)*side);
 if(dx)tryFootstep(pos[0]+dx,pos[1]);if(dz)tryFootstep(pos[0],pos[1]+dz);}
 updateLife(dt);render();drawMap();paintLabels();if(now-lastStatus>160){status();lastStatus=now;}requestAnimationFrame(frame)}
document.body.classList.toggle('day',!dusk);$('lighting').querySelector('span').textContent=dusk?'黄昏':'白昼';
initGL();if(cs.shahe||cs.haidian){select(cs.shahe?'shahe':'haidian');requestAnimationFrame(frame)}else{$('status').textContent='校区资料未加载'}
window.atlasState=()=>({campus:campusID,pos:[...pos],yaw,view,mode,dusk,speed:bike?.speed||car?.speed||0,driveView:mode!=='drive'?null:chaseActive()?'chase':view==='street'?'cockpit':view,
 rideView:!bike?null:inFilm()?'cinema':bikeActive()?'chase':view==='street'?'rider':view,
 bike:bike?{crank:bike.crank,spin:bike.spin,roll:bike.roll,fast:!!bike.fast,cadence:bike.cadence,cruise,
  skid:bike.skid,phase:bike.practice?.phase||null,lift:bike.practice?.lift||bike.hop?.lift||0,flip:bike.practice?.turn||0,
  hop:bike.hop?.phase||null,hopCooldown:bike.hopCooldown,lastHop:bike.lastHop,
  grade:bike.grade,ground:bike.ground,circuit:bike.race?{...bike.race}:null}:null,
 driveSurface:bike?.surface||car?.surface,driveBlocked:bike?.reason||car?.reason||null,yielding:!!(bike?.yielding||car?.yielding),
 braking:bike?bike.braking:!!car&&!!chase?.state.braking,steering:bike?.turn||car?.turn||0,eye:camera?[camera.x,camera.y,camera.z]:null,webgl:!!gl,software:!!software,triangles:count/3,life:life?{people:life.people.length,cats:life.cats.length,ducks:life.ducks.length,grass:life.patches.length,responded:life.responded,active:life.active?.p.type}:undefined});
