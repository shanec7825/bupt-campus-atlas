/* Windfield / 风野公园 — an explicitly fictional landscape outside Shahe.
   School data is intact; only the playable world (not the survey footprint) expands. */
((root)=>{
'use strict';
const campusBox=[-481,-253,319,239], worldBox=[-481,-253,319,610];
// Schematic return fence, not a surveyed cadastral line. The gate's
// built stone wings define all three apertures at z=218. The metal fence
// joins their outermost 41.1 m shoulders, behind the south-west dorms.
const fenceZ=228, wingZ=220.98,gate=41.10,fenceEnds=[-471,310];
const fenceRuns=[
 [fenceEnds[0],fenceZ,-gate,fenceZ],[-gate,fenceZ,-gate,wingZ],
 [gate,wingZ,gate,fenceZ],[gate,fenceZ,fenceEnds[1],fenceZ]
];
const lake={x:-115,z:432,rx:66,rz:33};
const bridge={x:-116,w:4.8};
const trail=root.BuptWindTrail||(typeof require==='function'?require('./windfield-trail.js'):null);
const jump=trail?.jump;
const TAU=2*Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lakeDistance=(x,z)=>Math.hypot((x-lake.x)/lake.rx,(z-lake.z)/lake.rz);
const bridgeAt=(x,z)=>Math.abs(x-bridge.x)<bridge.w*.5 && Math.abs(z-lake.z)<lake.rz+8;
// Flatten the final five metres for the lookout; the gradients below the
// deck are shared by footsteps, vegetation and the surface tessellator.
const slope=(x,z)=>{
 if(z<452||z>568||x<30||x>172)return 0;
 const u=(x-101)/71,v=(z-510)/58;
 const q=clamp((1-u*u-v*v)/.992,0,1);
 return 13.5*q*q*q;
};
const lakeBlocked=(x,z)=>z>395&&z<469&&x>-185&&x<-45&&lakeDistance(x,z)<1.026&&!bridgeAt(x,z);
function blocked(x,z){
 if(z<216)return false;
 if(z>220&&z<229&&fenceRuns.some(([a,b,c,d])=>
   x>=Math.min(a,c)-.46&&x<=Math.max(a,c)+.46&&z>=Math.min(b,d)-.46&&z<=Math.max(b,d)+.46))return true;
 if(z>fenceZ-1&&z<243&&(x<fenceEnds[0]&&z>fenceZ-.46||x>fenceEnds[1]&&z>fenceZ-.46))return true;
 if(lakeBlocked(x,z))return true;
 if(z>392.9&&z<472.7&&Math.abs(Math.abs(x-bridge.x)-2.30)<.26)return true;
 if(Math.abs(x-101)<3&&Math.abs(z-510)<3){
  const u=Math.abs(x-101),v=Math.abs(z-510);
  if(Math.abs(u-1.825)<.29&&Math.abs(v-1.825)<.29||Math.abs(u-1.95)<.36&&v<1.557)return true;
 }
 const h=hillFoot(x,z);return h>0.35&&slope(x,z)===0; // only the unmapped scenic ridges are fenced off
}
function hillFoot(x,z){return z>578?Math.max(0,(z-578)*.22):0}
function spline(p,loop=false){
 const a=[], l=p.length; const at=i=>p[loop?(i+l)%l:clamp(i,0,l-1)];
 for(let i=0;i<(loop?l:l-1);i++)for(let j=0;j<8;j++){
  const t=j/8,u=t*t,v=t*u;const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2);
  a.push([0,1].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*v)));
 }
 a.push([...(loop?p[0]:p.at(-1))]);return a;
}
const routes = [
 {w:5.4,c:'#b7a283',line:spline([[0,252.94],[.12,265],[3,283],[-11,316],[-36,348],[-77,370],[-116,381]])},
 {w:4.8,c:'#b3a081',line:spline([[-116,381],[-175,370],[-227,393],[-246,436],[-219,478],[-168,503],[-111,508],[-53,493],[-22,452],[-25,407],[-67,381]],true)},
 {w:3.25,c:'#c2ad8e',line:spline([[-14,310],[38,317],[105,339],[176,377],[214,426],[200,484],[155,552],[107,571],[73,567],[28,548],[-62,520],[-111,508]])},
 {w:2.3,walkingOnly:true,c:'#c9b697',line:spline([[28,548],[36,523],[57,499],[87,489],[113,495],[128,513],[111,525],[100,516],[101,510]])},
 {w:3.2,c:'#ae9e7e',line:spline([[-227,393],[-273,378],[-319,389],[-356,425],[-386,471],[-358,523],[-305,538],[-233,517],[-168,503]])},
 {w:4.8,c:'#8e7965',bridge:true,line:[[-116,381],[-116,508]]},
 ...(trail?[{w:3.6,c:'#b99668',line:spline([[38,317],[31,327],[17,349],[22,370],[29,377],[35,379]])},
   {w:3.1,c:'#b99668',line:spline([[121,427],[115,424],[106,416],[99,414],[94,414]])}]:[]),
];
const grid=new Map(),cell=28, key=(x,z)=>x+4096*z;
for(const r of routes)for(let k=1;k<r.line.length;k++){
 const a=r.line[k-1],b=r.line[k],ox=b[0]-a[0],oz=b[1]-a[1],len=ox*ox+oz*oz;
 const seg={a,ox,oz,len,r};
 for(let i=Math.floor((Math.min(a[0],b[0])-6)/cell);i<=Math.floor((Math.max(a[0],b[0])+6)/cell);i++)
  for(let j=Math.floor((Math.min(a[1],b[1])-6)/cell);j<=Math.floor((Math.max(a[1],b[1])+6)/cell);j++){
   const k=key(i,j);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(seg);
  }
}
function distance(x,z){
 let d=trail?.clearance(x,z)??Infinity;
 for(const {a,ox,oz,len,r} of grid.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[]){
  const t=clamp(((x-a[0])*ox+(z-a[1])*oz)/len,0,1);
  d=Math.min(d,Math.hypot(x-a[0]-ox*t,z-a[1]-oz*t)-r.w*.5);
 }return d;
}
function spot(name,en,x,z,yaw,description){return{name,en,x,z,yaw,description:'虚构景观 · '+description}}
const points=[
 spot('风野公园 · 南门外','Windfield / South Gate',2.62,278,189,'南门外越过市政道路，弯道穿过树带。校园实景到此过渡为原创景观。'),
 spot('芦镜湖 · 木桥','Reedmere',-116,390.75,180,'别急着过桥，湖对面的松林与浅滩要绕半圈才能看全。'),
 {...spot('风铃坡 · 回望校园','Windbell Rise',101,510,0,'沿坡小路步行登顶，北向回望校园；耳边只有风。'),walkingOnly:true,pitch:-.12},
 spot('白桦野地','Birchfold',-356,425,210,'穿过疏林进入一片与校内尺度完全不同的草地。'),
 ...(trail?[spot('燕脊 · 山地环线','Swallow Ridge',trail.start.x,trail.start.z,90,'按 B 骑行、T 进环线。G 在主环、橙色飞坡和青色林桥之间换线，Shift 冲刺，F 跳跃，K 去空翻台。')]:[]),
];
function install(c){
 if(c.windPark)return;
 c.windPark=true;c.campusBoundary=campusBox.slice();c.worldBounds=worldBox.slice();
 c.paths.push({x:0,z:245,w:14.7,d:16,type:'road'},{x:-70,z:246,w:750,d:9.4,type:'road'});
 c.spots.push(...points);
 c.mapNote=(c.mapNote||'校内为近似重建。')+' 南侧校界为示意；南门外「风野公园」为虚构游览区。';
 c.sources.push({title:'沙河校区用地与周边四条道路 · 建筑方案资料',url:'https://tuijb.lsnu.edu.cn/info/1069/1476.htm'},{title:'开放景观构图参考 · 任天堂《旷野之息》官方资料（无原版资产）',url:'https://zelda.nintendo.com/features/'});
 // Sparse groves with room for the eye to travel across the meadow.
 const rand=(x,z)=>{const s=Math.sin(x*17.19+z*72.31)*43683.631;return s-Math.floor(s)};
 const grove=[
  // Two asymmetric curtains along the entrance and the bridge approaches.
  [-22,296,32,28,39],[29,293,22,39,20],[-104,357,38,32,20],
  [-151,394,30,23,19],[-78,395,27,19,18],[-143,486,32,22,22],
  [-342,430,40,42,77],[-386,435,27,56,43],
  [86,357,42,15,9],[143,442,38,12,7],[62,443,37,11,6],
  [-122,392,5.3,5,8],[-106,393,7,4,7],[-128,477,5,6,7],[-106,482,9,10,8],
  [-313,458,24,33,34],[-410,477,26,33,31],[-367,479,12,16,15],[-381,467,11,12,12],
 [-309,365,83,41,45],[-288,500,123,48,58],[-161,332,77,33,28],[151,337,102,52,38],[224,500,54,65,34],[-11,560,72,30,18]];
 for(const [cx,cz,rx,rz,n] of grove)for(let i=0;i<n;i++){
  const a=TAU*rand(i,cx),r=Math.sqrt(rand(cz,i)),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);
  if(z<268||z>572||distance(x,z)<2.1||lakeDistance(x,z)<1.12||slope(x,z)>.17)continue;
  const s=.83+rand(i+5,cx)*1.14,birch=x<-290&&z>332&&rand(i,cz)>.15;
  const leaves=birch?['#718646','#748b45','#83934e','#627c4c','#57754b']:['#466341','#52734c','#687a48','#4e6542','#658047'];
  c.trees.push({x,z,s,tint:leaves[i%5],park:true,birch});
 }
}
function geometry({box,flat,tri,quad,noise,shade,slab,mat,lowPoly},variant='original',plants=null){
 const autumn=variant==='autumn',winter=variant==='winter';
 const {PI,sin,cos,sqrt,pow,abs,min,max,hypot}=Math;
 const terrain=(x,z)=>slope(x,z);
 const tone=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
 function field(v,k){
  const n=Math.floor(v),q=v-n,u=q*q*(3-2*q);
  return (1-u)*noise(n,k)+u*noise(n+1,k);
 }
 // Winding rock spurs: each irregularly offset section descends from
 // its sunward cap to an atmospheric fold. Superellipse sweeps keep the
 // near edge outside every playable corner. No vertical billboard cutoffs.
 const earth=winter?['#96a4a6','#8799a9','#9faabb']:autumn?['#435b4d','#3f5963','#547188']:['#526e54','#497175','#71939e'];
 const peak=winter?['#c2c9cc','#d0d9db','#e0e4eb']:autumn?['#9d995d','#888e76','#adc4c8']:['#a1ae6e','#94a58b','#b6c2b9'];
 const sky=winter?['#bdc8ca','#b9c7ce','#acbcca']:['#70908c','#8198ac','#92adb9'];
 const brush=winter?['#617773','#859393','#748688']:['#315344','#4c6748','#597252'];
 const sun=(a,q)=>.90+.086*Math.cos(a*2+.231)+q;
 // Short, layered spruces on the near fringe and across the open water.
 function spruce(x,y,z,h,seed,distant=false){
  const radius=h*(.13+.12*noise(seed,1)),k=noise(51,seed);
  const base=brush[Math.floor(k*2.9999)];
  if(!distant){
   box(x,y,z,h*.037,h*.5,h*.037,'#655347');
  }
  if(plants){
   plants.spray(k>.55?4:5,distant?67:65,x,y-h*.04,z,radius*2.61,h*1.14,seed,.88+.31*k,distant?1:3);
   return;
  }
  const top=[x+h*(k-.5)*.078,y+h,z+h*(noise(62,seed)-.5)*.052];
  const n=distant?3:5;
  for(let j=0;j<(distant?1:3);j++){
   const r=radius*(1-.20*j),topy=y+h*(distant?1:.66+.17*j);
   const ring=a=>[x+r*cos(seed+a),y+h*((distant?.01:.19+.19*j)+.10*noise(seed+a,j)),z+r*sin(seed+a)];
   for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n,A=ring(a),B=ring(b);
    const t=[top[0],topy,top[2]],v=.81+.23*sin(a+seed+.22)+.11*j+.11*k;
    tri(A,B,t,base,v);
    if(winter&&!distant){
     tri(t,tone(t,A,.60),tone(t,B,.57),'#cad4d1',.92+v*.14);
    }
   }
  }
 }
 // Break a single broad silhouette into three distinct drainage systems.
 // Vertices on adjacent facets share height, position *and* illumination.
 // The outer rings recede both spatially and chromatically: the ravines
 // get cooler than the ridges and collect a little more valley haze.
 mat(59,()=>{
  for(let layer=2;layer>=0;layer--){
   const soft=plants?.soft;
   const n=(soft?[145,137,123]:[493,568,620])[layer],rows=soft?3:8;
   const distance0=[0,98,259][layer],rise=[39,112,201][layer];
   const phase=127+layer*59, X=rgb(earth[layer]),Y=rgb(peak[layer]),Z=rgb(sky[layer]);
   const strata=[];
   for(let i=0;i<=n;i++){
    const q=i/n,t=(q-.5)*81,theta=-.35+q*(PI+.70);
    const u=cos(theta),v=sin(theta),a=pow(u**6+v**6,-1/6),dx=u*a,dz=v*a;
    const level=(t,s=0)=>.395*field(t*.143+s,phase+1)+.30*field(t*.355-s*.4,phase+2)
      +.19*field(t*.81+s*.71,phase+3)+.085*field(t*1.91+s,phase+4)
      +.03*field(t*3.32-s,phase+5);
    const recess=field(t*.329,phase+6),pinch=field(t*.73,phase+9);
    // Each range drops away at a different saddle, inviting a distant view
    // down the valley rather than a sequence of precisely nested arches.
    const saddle=layer===2?2.7:layer===1?-2:4;
    const pass=1-.39*Math.exp(-(((t-saddle)/2.83)**2));
    const wing=clamp((.38+v)*3.1,0,1);
    const run=(71+layer*41)*(1+.57*(field(t*.145,phase+7)-.38));
    const row=[];
    for(let j=0;j<=rows;j++){
     const f=j/rows,k=level(t,(1-f)*.36);
     const riseProfile=.112+clamp((k-.138)*1.34,.04,1.04);
     const reach=distance0+run*f+(j===0?0:(15+12*layer)*(.45+f*.55)*recess);
     const turn=f*13*(field(t*.19,phase+101)-.5);
     const x=-80+dx*(436+reach)-dz*turn,z=340+dz*(246+reach)+dx*turn;
     const steep=sin(f*PI*.5);
     const alcove=field(t*.48+(1-f)*.67,phase+11);
     const y=j===0?-.112:wing*pass*rise*(riseProfile*(steep**1.41)+.18*(alcove-.5)*sin(f*PI))+.39;
     const back=field(t*.233,phase+10)*.56+.36*pinch+.10*alcove;
     const base=tone(X,Z,.48*((1-f)**2)+.053*layer);
     const cap=f*f*clamp(.025+.4*k+.35*back,.18,.81)*(layer===2?.76:.91);
     const col=tone(base,Y,cap);
     row.push({p:[x,y,z],c:col,k,back});
    }
    strata.push(row);
    if(!plants&&layer===0&&noise(i,54)>.09&&i%4===0){
     const [x,,z]=row[0].p;
     for(let j=0;j<6;j++){
      const r=(noise(i,j+1)-.5)*17,offset=noise(i,j+33)*9;
      spruce(x+r*dz-dx*offset,0,z-r*dx-dz*offset,2.1+12*noise(i+j,9)*recess,i*5.2+j,true);
     }
    }
    if(plants&&layer!==2&&i>1&&wing>.59){
     const [x,y,z]=row[0].p;
     const tuft=field(t*.79,143);
     const h=9.9+7.9*tuft+4.6*noise(i,53);
     const offset=8+noise(i,176)*6;
     if(layer===0||tuft>.5){
      plants.spray(7,67,x-dx*offset,y-.2*h,z-dz*offset,(soft?28:13.7)+3*noise(i,26),h,
       theta+PI*.5,.65+.21*tuft+.26*layer,1,0,.018,630);
     }
     // Needle-shaped crowns are rooted in the actual crest segment.
     // No terrain-facing rectangle can float over a steep-sided saddle.
     const start=strata[i-1][rows].p,end=row[rows].p;
     const h0=2.8+.9*layer+2.7*field(t*.61,47);
     const count=soft?1:layer===0?6:4;
     if(tuft>.16)for(let j=0;j<count;j++){
      const seed=i*103+j;
      const a=(j+.57)/count;
      const rad=(.39+.52*noise(seed,123))/count;
      const L=tone(start,end,max(0,a-rad)),R=tone(start,end,min(1,a+rad)),C=tone(start,end,a);
      C[1]+=h0*(.35+.61*noise(seed,phase))*(1-.19*layer);
      L[1]-=.11;R[1]-=.11;
      tri(L,R,C,layer?['#404f53','#41525e','#5d655d'][j%3]:brush[j%3],.71+.21*noise(seed,139));
     }
    }
   }
   // Smooth sun response from the *actual* two adjacent tangents. Sampling
   // only one triangle per point makes the lighting jump from side to side.
   for(let i=0;i<=n;i++)for(let j=0;j<=rows;j++){
    const p=strata[i][j];
    const V=strata[max(i-1,0)][j].p,W=strata[min(i+1,n)][j].p;
    const A=strata[i][max(j-1,0)].p,B=strata[i][min(j+1,rows)].p;
    const a=W[0]-V[0],b=W[1]-V[1],c=W[2]-V[2],x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2];
    const nx=c*y-b*z,ny=a*z-c*x,nz=b*x-a*y;
    const sun=(-.83*nx-.28*ny-.38*nz)/(hypot(nx,ny,nz)||1);
    const light=clamp(.27+.75*sun+.15*(p.back-.5),0,1);
    p.c=p.c.map((v,k)=>v*(.70+.34*light)+(.13-.081*light)*[.14,.25,.32][k]);
   }
   for(let i=1;i<strata.length;i++){
    const v=strata[i-1],w=strata[i];
    for(let j=1;j<v.length;j++){
     const A=v[j-1],B=w[j-1],C=w[j],D=v[j];
     if(lowPoly)lowPoly([A.p,B.p,C.p,D.p],[A.c,B.c,C.c,D.c],1);
     else quad(A.p,B.p,C.p,D.p,tone(A.c,C.c,.5));
    }
   }
  }
 });
 // One continuous world-space turf shader paints all flat ground. Only
 // model the rising land; a second flat tiled mesh would occlude shadows.
 const lookout=rgb(winter?'#cad4da':autumn?'#a89658':'#91a552'),skirt=rgb(winter?'#a9b3ac':autumn?'#828248':'#738948');
 mat(63,()=>{
  const step=3.2;
  const point=(x,z)=>{
   const h=slope(x,z),p=[x,h-.005,z];
   const gy=(slope(x+1,z)-slope(x-1,z))*.5,gz=(slope(x,z+1)-slope(x,z-1))*.5;
   const t=clamp(h*.065+.11*sin(.077*x+.12*z),0,1);
   const bright=.99+.32*gy+.16*gz+.045*(noise(x,z)-.5);
   return {p,c:tone(skirt,lookout,t).map(q=>q*bright)};
  };
  for(let z=451;z<569;z+=step)for(let x=29;x<173;x+=step){
   const pts=[point(x,z),point(x+step,z),point(x+step,z+step),point(x,z+step)];
   if(pts.every(q=>q.p[1]<-.002))continue;
   if(lowPoly)lowPoly(pts.map(q=>q.p),pts.map(q=>q.c),1);
   else quad(...pts.map(q=>q.p),pts[0].c);
  }
 });
 // South cut: framed park approach aligned on the existing South Gate.
 for(const [x,z,X,Z] of fenceRuns){
  const vertical=x===X,length=vertical?Math.abs(Z-z):Math.abs(X-x);
  const part=(s,y,w,h,d,col)=>box(Math.min(x,X)+(vertical?0:s),y,Math.min(z,Z)+(vertical?s:0),vertical?d:w,h,vertical?w:d,col);
  part(length/2,0,length,.47,.64,'#9d9382');
  part(length/2,.47,length,.09,.68,'#c6bca7');
  part(length/2,1.41,length,.075,.08,'#47504c');
  part(length/2,.83,length,.06,.08,'#47504c');
  for(let u=1.18;u<length-.13;u+=2.36)part(u,.50,.085,.99,.12,'#47504c');
  for(let u=vertical?0:6;u<length-.4;u+=14.5){part(u,0,.43,1.63,.51,'#b3a692');part(u,1.57,.52,.075,.6,'#d5c7ad')}
 }
 // The pedestrian crossing is paint over asphalt; terminate the dirt
 // path and its queued verge flowers beyond both edges of the road.
 mat(0,()=>{for(let i=-4;i<=4;i++)flat(i*1.05,.029,246,.66,8.49,'#d6d4c4')});
 // The water shares the campus reflection plane. Pull the shore inwards
 // a little at reed beds; keep the analytic no-entry margin conservative.
 const ring=(a,s=1,y=.036)=>[lake.x+cos(a)*lake.rx*s,y,lake.z+sin(a)*lake.rz*s];
 const bank=a=>.986+.017*sin(a*5+1.76)+.009*sin(11*a)+.005*sin(a*27+1);
 mat('water',()=>{
  const n=132;
  for(let i=0;i<n;i++){
   const a=i*TAU/n,b=(i+1)*TAU/n,A=ring(a,bank(a)),B=ring(b,bank(b));
   const U=ring(a,.8),V=ring(b,.8);
   quad(A,B,V,U,'#619693',.98+.034*noise(i,19));
   tri([lake.x,.036,lake.z],U,V,'#4a8587');
  }
 });
 // Rounded, tilted boulders. Scatter little chips near the bank and
 // step up to angular rock shoulders above the last bends of the trail.
 function stone(x,y,z,r,h,k,d=7){
  const pill=winter?'#a7afb6':k%2.2<1.12?'#8e8971':'#818271';
  const pale=winter?'#d2d7da':'#b7ac92';
  const layer=(f,scale,offset)=>Array.from({length:d},(_,i)=>{
   const a=k+i*TAU/d,s=r*scale*(.83+.31*noise(i+7,k));
   return [x+cos(a)*s+offset*r,y+h*(f+.091*sin(a+k)),z+sin(a)*s*.76];
  });
  const P=layer(-.06,1,0),M=layer(.51,.90,.03),T=layer(.92,.64,.08);
  for(let i=0;i<d;i++){
   const j=(i+1)%d,a=k+i*TAU/d;
   quad(P[i],P[j],M[j],M[i],pill,.73+.165*sin(a+.2));
   quad(M[i],M[j],T[j],T[i],pill,.93+.127*sin(a+.47));
   tri(T[i],T[j],[x+.076*r,y+h,z],pale,.94+.074*sin(a-.67));
  }
 }
 mat(60,()=>{
  for(let i=0;i<67;i++){
   const a=TAU*i/67,k=field(1.49*i,52);
   if(k<.39)continue;
   const [x,,z]=ring(a,bank(a)+.008);
   if(abs(x-bridge.x)<3.4)continue;
   for(let j=0;j<5;j++){
    const r=.27+noise(i,j)*.72;
    stone(x+(j-2)*cos(a+1.17)*.87,-.026,z+(j-2)*sin(a+1.13)*.82,r,r*(.33+.62*noise(j,i)),j+4.73*i,5);
   }
  }
 });
 // Crescent reed beds and cattails leave gaps at the bridge and the
 // broadest views over the water, with smaller reeds farther offshore.
 mat(61,()=>{
  const straws=winter?['#b3ac94','#bab397','#918964']:autumn?['#ac974d','#8a8443','#b29761']:['#496739','#719146','#7e9a4b'];
  for(let i=0;i<285;i++){
   const a=i*TAU/285,s=bank(a)+.019*(noise(i,34)-.5),[x,,z]=ring(a,s);
   if(abs(x-bridge.x)<3.28||.48*sin(a*12+.64)+.19*sin(a*21)-noise(i,15)<-.74)continue;
   const tall=.58+1.13*field(i*.085,38);
   if(plants){
    for(let j=0;j<4;j++){
     const u=x+cos(a)*(noise(i,61+j)-.62)*2.03+sin(a)*(j-1.5)*.61;
     const v=z+sin(a)*(noise(i,62+j)-.6)*2.36-cos(a)*(j-1.5)*.60;
     const h=tall*(.59+.64*noise(i,j));
     if(abs(u-bridge.x)<2.52)continue;
     plants.spray(j%3?12:13,66,u,-.034,v,1.2+h*.59,h*1.29,a+1.5+j*.68,.81+.36*noise(i,32+j),2,.072,.17,85);
    }
    continue;
   }
   for(let j=0;j<9;j++){
    const u=x+noise(i,j)*.88,v=z+noise(i,j+32)*.82;
    const h=tall*(.59+.68*noise(6+j,i)),dir=a+j*2.4,b=.035+.059*noise(i+58,j);
    const X=u+.217+cos(dir)*.18,Z=v+.095+sin(dir)*.17;
    const l=cos(dir)*b,w=sin(dir)*b;
    tri([u-l,0,v+w],[u+l,0,v-w],[X,h,Z],straws[j%3],.77+.35*noise(j+21,i));
    if(j<2){
     const c=winter?'#c7bfac':'#e1c68c';
     quad([X-.041,h-.11,Z],[X+.027,h-.053,Z-.023],[X+.143,h+.21,Z+.06],[X+.092,h+.22,Z+.07],c,j?1:.85);
    }
   }
  }
 });
 if(plants){
  // Two tapering spits edge the bridge, plus a pair on the opposite shore.
  // Pool-sized voids make the reflection readable between the reed beds.
  for(const [side,begin,end,girth,bias] of [[1,395.5,408.3,4.6,6.2],[-1,396,411.4,5.2,7.4],[1,444,467.8,5.1,5.8],[-1,454,468.6,5.7,7.5],[1,398,406,8.2,15.4],[-1,455,467.2,7.5,17.6]]){
   const cells=Math.floor((end-begin)*(plants.soft?2.37:6.5));
   for(let n=0;n<cells;n++){
    const seed=n+begin*3.7; const t=n/cells;
    const z=begin+t*(end-begin);
    const half=girth*sqrt(max(0,1-(2*t-1)**2));
    const offset=half*(noise(seed,35)*2-1);
    const u=max(3.34,bias+offset+.96*sin(t*6+begin));
    const x=bridge.x+side*u+.31*(noise(n,93)-.5);
    const h=.42+.98*(1-abs(offset/girth))*(.54+.82*field(.60*z+u*.26,31))+.37*noise(seed,95);
    const k=noise(seed,36)>.7?13:12;
    if(noise(seed,53)<.04){
     const r=.30+.43*noise(seed,16);
     mat(60,()=>stone(x,-.084,z,r,r*.51,seed,6));
    }
    if(lakeDistance(x,z)>1.049)continue;
    plants.spray(k,66,x,-.051,z,1.01+h*.48,h*1.24,seed*1.08+.74*noise(seed,57),.76+.33*noise(seed,48),2,.088,.22,91);
   }
  }
 }
 // A few blue pines frame the far end of the bridge. Their positions
 // are collision-tested and registered in the same scene as the cycle.
 mat(60,()=>{
  for(const [cx,cz,w,d,n] of [[-86,477,19,14,24],[-156,501,34,29,42],[-81,493,21,28,26],[-127,486,13,9,12],[-39,441,12,36,23],[-342,463,14,32,32],[-398,462,13,30,29],[-381,397,22,7,12],[-327,482,35,12,23],[-152,476,17,13,9],[-172,399,14,9,8],[-236,503,13,16,9],[20,410,16,23,10]]){
   for(let i=0;i<n;i++){
    const x=cx+w*(2*noise(i,cx)-1),z=cz+d*(2*noise(i,cz)-1);
    if(lakeDistance(x,z)<1.06||distance(x,z)<3||slope(x,z)>0)continue;
    spruce(x,0,z,4.1+noise(i+3,cz)*7.4,i+cx);
   }
  }
 });
 // Bare soil and two softly worn ribbons, never rectangular pavers. A
 // 1.3 m sampling interval on the climb follows the actual camera floor.
 for(const [idx,r] of routes.entries()){
  const samples=[r.line[0]];
  for(let j=1;j<r.line.length;j++){
   const a=r.line[j-1],b=r.line[j];
   const n=max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/(idx===3?1.32:4.8)));
   for(let k=1;k<=n;k++)samples.push(tone(a,b,k/n));
  }
  const ends=samples.map((g,i)=>{
   const v=samples[max(0,i-1)],w=samples[min(samples.length-1,i+1)],q=hypot(w[0]-v[0],w[1]-v[1])||1;
   return [g,[(w[1]-v[1])/q,(v[0]-w[0])/q],i];
  });
  const p=([a,n,j],k,lip=0)=>{
   const side=k<0?-1:1,t=abs(k);
   const w=k*r.w*.5+side*(field(j*1.11,side*5)-.5)*(t>.98?.26:t*.16);
   const x=a[0]+n[0]*w,z=a[1]+n[1]*w;
   return[x,(idx===3?.055:.014+idx*.0011)+slope(x,z)+lip,z];
  };
  const paint=rgb(winter?'#bcb59e':autumn?'#b59c82':'#b4a082'),edge=rgb(winter?'#cbd1ce':autumn?'#938248':'#879059');
  const widths=r.bridge?[-1.13,-.93,.93,1.13]:[-1.13,-.94,-.75,-.34,.34,.75,.94,1.13];
  const brightness=r.bridge?[.94,1,.94]:[.914,.965,1.022,.982,1.016,.968,.91];
  mat(58,()=>{
   for(let j=1;j<ends.length;j++){
    const L=ends[j-1],R=ends[j];
    if(r.bridge&&L[0][1]>393&&R[0][1]<472)continue;
    const band={x:L[0][0],z:L[0][1],r2:48*48,distant:false};
    if(lowPoly){
     const pts=[p(L,-1),p(L,1),p(R,1),p(R,-1)];
     lowPoly(pts,pts.map(()=>paint),.974,{...band,distant:true});
    }
    for(let k=1;k<widths.length;k++){
     const a=widths[k-1],b=widths[k],lip=idx===3?.022:0;
     const col=(e,w)=>tone(paint,edge,abs(w)>.98?.85:abs(w)>.82?.29:.019).map(q=>q*(.972+.052*field(e[2]*.54,15+k)));
     const points=[p(L,a,lip),p(L,b,lip),p(R,b,lip),p(R,a,lip)];
     const colors=[col(L,a),col(L,b),col(R,b),col(R,a)];
     if(lowPoly)lowPoly(points,colors,brightness[k-1],band);
     else quad(...points,tone(colors[0],colors[1],.5),brightness[k-1]);
    }
   }
  });
 }
 trail?.geometry({box,flat,tri,quad,noise,shade,slab,mat,lowPoly},variant);
 // A few low groups of weathered gravel sit over the worn verges only.
 // Flat triangles do not add more collision boxes or catch a tyre.
 mat(60,()=>{
  for(const [idx,r] of routes.entries()){
   if(r.walkingOnly||r.bridge)continue;
   for(let j=1;j<r.line.length;j++){
    const [x,z]=r.line[j-1],dx=r.line[j][0]-x,dz=r.line[j][1]-z,L=hypot(dx,dz);
    for(let k=0;k<2;k++){
     const seed=idx*500+j*2+k,t=noise(seed,133);
     const side=(k?1:-1)*r.w*(.213+noise(seed,134)*.268);
     const X=x+dx*t+side*dz/L,Z=z+dz*t-side*dx/L;
     if(Z<256||slope(X,Z)>0)continue;
     for(let e=0;e<5;e++){
      const u=X+(noise(seed,6+e)-.5)*.61,v=Z+(noise(163+e,seed)-.5)*.5;
      const rad=.015+.065*noise(e,seed),h=.021;
      tri([u-rad,h,v],[u,h,v+.56*rad],[u+1.1*rad,h,v-.27*rad],e%2?'#d3bb93':'#968264');
     }
    }
   }
  }
 });
 // Planks share one edge. Gaps are shaded in the material pass instead of
 // revealing the water at a grazing angle. Keep a single physical sleeper
 // under the entire deck; the perimeter, wheels and route remain unchanged.
 const tx=bridge.x,edge=bridge.w*.5,head=393.2;
 const width=2*edge;
 mat(11,()=>{
  for(let i=0;i<264;i++){
   const z=head+.3*i;
   const c=shade(winter?'#9b968b':'#887363',.918+.168*noise(i,37));
   flat(tx,.048,z+.15,width,.3,c);
  }
 });
 // Long weathered beams have eight facets, an eased top and a dark apron.
 // Their ends mortise into the same piers used by the collision corridor.
 // This way a tyre cannot catch on one of the ornamental steel clips.
 function beam(x,z,w,h,y,l,c,gain){
  if(plants?.soft){box(x,y,z,w,h,l,c);return}
  const f=w*.5,b=.014,e=h-b;
  const section=[[-f+b,0],[f-b,0],[f,b],[f,e],[f-b,h],[-f+b,h],[-f,e],[-f,b]];
  const tone=[.57,.68,.90,1.18,1.13,1.04,.76,.62];
  const p=(j,t)=>[x+section[j%8][0],y+section[j%8][1],z+t];
  for(let j=0;j<8;j++)quad(p(j,-l*.5),p(j+1,-l*.5),p(j+1,l*.5),p(j,l*.5),c,tone[j]*gain);
 }
 function chamfer(x,z,w,y,h,c){
  const f=.5*w,b=.016;
  const section=[[-f+b,-f],[f-b,-f],[f,-f+b],[f,f-b],[f-b,f],[-f+b,f],[-f,f-b],[-f,-f+b]];
  const p=(j,t)=>[x+section[j%8][0],y+t,z+section[j%8][1]];
  for(let j=0;j<8;j++){
   const gain=.862+.159*sin((j-1)*.78539);
   quad(p(j,0),p(j+1,0),p(j+1,h),p(j,h),c,gain);
   tri([x,y+h,z],p(j,h),p(j+1,h),c,1.17);
  }
 }
 for(const side of [-1,1]){
  const x=tx+side*(edge-.1);
  for(let i=0;i<23;i++){
   const z=head+i*3.6,lit=i%5===0;
   mat(68,()=>{
    // Retain the exact footprint in the drive net via an inset core.
    box(x,.029,z,.174,1.02,.174,'#584338');
    if(!plants?.soft)chamfer(x,z,.211,.026,1.12,'#72594b');
    box(x,.035,z,.214,.153,.214,'#4c473d');
    box(x,1.103,z,.224,.025,.224,'#403a32');
    if(!lit){
     if(plants?.soft)box(x,1.127,z,.218,.075,.218,'#7e6a52');
     else chamfer(x,z,.232,1.126,.078,'#78614d');
    }
   });
   // Oil-bronze straps on the lower post and narrow warm lanterns only
   // every fifth bay, so daylight still feels like a quiet timber bridge.
   mat(70,()=>{
    if(!plants?.soft){
     box(x,.147,z,.225,.037,.225,'#5b5951');
     box(x,.991,z,.223,.021,.223,'#5e574c');
    }
    if(!lit)return;
    box(x,1.127,z,.223,.043,.223,'#504b40');
    mat(71,()=>box(x,1.17,z,.16,.151,.16,'#d9c6a3'));
    if(!plants?.soft)for(const j of [-1,1])for(const k of [-1,1])
     box(x+j*.079,1.17,z+k*.079,.014,.154,.014,'#463f34');
    box(x,1.319,z,.222,.044,.222,'#423f38');
    if(!plants?.soft)chamfer(x,z,.187,1.363,.018,'#716556');
   });
   if(i===22)continue;
   mat(69,()=>{
    const shade0=.92+.13*noise(i,21);
    beam(x,z+1.8,.151,.158,.054,3.48,'#50473a',shade0);
    beam(x,z+1.8,.117,.119,.492,3.47,'#716252',shade0);
    beam(x,z+1.8,.143,.135,.884,3.47,winter?'#a49d90':'#806a58',shade0);
   });
  }
 }
 // An open timber lookout. The eyeline passes below the wind chimes;
 // the opening faces north, framing the campus beyond the ridge.
 const px=101,pz=510,H=slope(px,pz),roof=['#547475','#596c6b','#426064','#667d79'];
 const pt=(a,r,y)=>[px+cos(a)*r,H+y,pz+sin(a)*r];
 mat(60,()=>{
  for(let n=0;n<8;n++){
   const a=TAU*n/8,b=TAU*(n+1)/8;
   tri([px,H+5.50,pz],pt(a,3.54,3.61),pt(b,3.54,3.61),roof[n%4]);
   quad(pt(a,3.54,3.61),pt(b,3.54,3.61),pt(b,3.54,3.45),pt(a,3.54,3.45),'#634734');
   quad(pt(a+.393,2.745,.1),pt(b+.393,2.745,.1),pt(b+.393,2.745,-.03),pt(a+.393,2.745,-.03),'#6a4733');
   if(n%2===1){
    const [x,,z]=pt(a,2.58,0);box(x,H-.1,z,.22,3.78,.22,'#73513b');box(x,H+.07,z,.41,.23,.41,'#92846f');
    box(x,H+2.87,z,.245,.17,.245,'#b69c59');
   }
  }
  // Chord-cut cedar decking follows the octagonal footprint.
  mat(62,()=>{
   for(let i=-11;i<=11;i++){
    const offset=i*.22,span=2*min(2.54,3.586-abs(offset));
    flat(px,H+.11,pz+offset,span,.217,shade('#b28a64',.88+.24*noise(i,741)));
   }
  });
  for(const s of [-1,1]){
   box(px,H+3.26,pz+s*1.82,4.62,.223,.196,'#76543c');
   box(px+s*1.82,H+3.26,pz,.195,.223,4.62,'#805d43');
   box(px+s*1.95,H+.45,pz,.39,.14,2.85,'#936443');
   for(const k of [-1,1])box(px+s*1.95,H+.088,pz+k*1.12,.25,.38,.19,'#5d4d43');
  }
  box(px,H+4.12,pz,.11,1.35,.11,'#73513b');
  box(px,H+5.44,pz,.31,.22,.31,'#ae9351');
  for(let n=0;n<5;n++){
   const x=px-1.328+n*.664,z=pz-1.82;
   const h=2.405+.185*sin(n*1.72);
   box(x,H+h,z,.014,3.28-h,.014,'#624e35');
   box(x,H+h,z,.103,.05,.104,'#e2ad57');
   for(let k=0;k<4;k++)box(x+cos(k*1.571)*.047,H+h-.174-.023*k,z+sin(k*1.571)*.047,.021,.161+.023*k,.021,'#9b7643');
   quad([x-.044,H+h-.13,z],[x+.044,H+h-.13,z],[x+.147,H+h-.4,z+.059],[x+.078,H+h-.4,z+.062],n%2?'#d27541':'#589392');
  }
 });
 // Drifts of wildflowers and banks of leaning seed heads. Place clusters
 // by arc length, not random tiles, so the path edges read at eye height.
 const greens=winter?['#a09a81','#b3a88b','#b7b092']:autumn?['#8e8639','#b2a158','#827547']:['#516d36','#839f49','#6e803c'];
 const buds=autumn?['#f6ce69','#f5e2b2','#dc8339','#d8ba4d']:['#e5bd4f','#f4eed5','#ac99c9','#ee946d'];
 function tuft(x,z,seed,reach,bloom,n){
  if(z<254||lakeDistance(x,z)<1.036||distance(x,z)<.12||hypot(x-101,z-510)<3.32)return;
  const y=terrain(x,z)+(trail?.height(x,z)||0)+.016;
  if(plants){
   const k=bloom?10:noise(seed,903)>.45?9:8;
   plants.spray(k,66,x,y-.048,z,.84+reach*.95,reach*1.54,seed,.88+.27*noise(seed,261),2,.048);
   return;
  }
  for(let j=0;j<n;j++){
   const a=j*2.401+seed,h=reach*(.55+.56*noise(j,seed)),dx=cos(a),dz=sin(a);
   const u=x+dx*.34,v=z+dz*.28,w=.038+.037*noise(seed,j);
   const r=dx*w,t=dz*w,top=[u+h*(.31+.29*dx),y+h,v+h*dz*.37];
   tri([u-r,y-.044,v+t],[u+r,y-.044,v-t],top,greens[j%3],.85+.33*noise(37+j,seed));
   if(!bloom||j>1||winter)continue;
   const [X,Y,Z]=top;
   const bright=buds[Math.floor(noise(0,seed)*3.999)];
   const r0=.036+.036*noise(j+1,seed),ctr=[X,Y+.009,Z];
   for(let k=0;k<3;k++){
    const q=k*TAU/3+j;
    tri(ctr,[X+r0*cos(q-.80),Y+r0*.70,Z+r0*sin(q-.80)],[X+r0*cos(q+.80),Y+r0*.53,Z+r0*sin(q+.8)],bright,1+.08*sin(q));
   }
  }
 }
 mat(61,()=>{
  for(const [idx,r] of routes.entries()){
   for(let i=1;i<r.line.length;i++){
    const [u,v]=r.line[i-1],X=r.line[i][0]-u,Z=r.line[i][1]-v,L=hypot(X,Z),count=Math.ceil(L*.63);
    for(let j=0;j<count;j++){
     const k=28.21*idx+19.5*i+j,t=(j+noise(k,4))/count;
     if(noise(k,51)<.23)continue;
     const a=(noise(k,16)>.5?1:-1)*(r.w*.5+.53+noise(k,41)*2.45);
     const x=u+t*X+a*Z/L,z=v+t*Z-a*X/L;
     if(r.bridge&&z>392&&z<473)continue;
     const bright=noise(k,35)>.48;
     for(let b=0;b<3;b++)tuft(x+b*.46*sin(k),z+b*.44*cos(k),k+b,.21+.32*noise(k,b),bright,5);
    }
   }
  }
  for(const [x,z,n] of [[-116,390,42],[-116,475,30],[-357,424,55],[2,278,59],[-187,424,27],[101,510,35]]){
   for(let j=0;j<n;j++){
    const a=j*2.4,r=3+noise(j,z)*10;
    tuft(x+cos(a)*r,z+sin(a)*r,x*17+j,.23+.30*noise(x,j),j%3>0,5);
   }
  }
 });

 if(trail){
  // Small, asymmetric screens across the infield let the opposite lane
  // appear and disappear behind the trees. Keep a clear camera apron
  // on both sides of the jump line and leave the horizon to the west.
  mat(60,()=>{
   for(const [cx,cz,rx,rz,n] of [
    [161,398,11,19,17],[128,448,22,8,17],[77,358,22,9,19],
    [40,403,15,9,14],[101,398,18,5,12],[-6,399,8,14,13],
    [62,439,14,4,7],[87,450,7,3,4]
   ])for(let i=0;i<n;i++){
    const k=cx*41+i*7.21,a=k*2.39996,r=sqrt(noise(k,7));
    const x=cx+rx*r*cos(a),z=cz+rz*r*sin(a);
    if(distance(x,z)<4.6||lakeDistance(x,z)<1.08||terrain(x,z)>.03)continue;
    const h=(.7+.65*noise(k,22))*(9.2-3.4*r);
    spruce(x,0,z,h,k);
    if(i%3!==0)stone(x+.46,-.055,z-.27,.4+.71*noise(k,18),.41+.59*noise(k,15),k,5);
    if(plants)plants.spray(14,66,x-.82,-.043,z+.57,2.58,1.62,k,.81+.25*noise(k,4),2,.08,.15,85);
   }
   // Knee-high clumps rooted on the actual slope. The dark outer
   // shoulders make the timing of a slide readable at full speed.
   const spacing=plants?.soft ? .98 : .68;
   for(const side of [-1,1])for(let t=0;t<trail.length;t+=spacing){
    const k=t+side*331,a=t+.32*noise(k,73),w=side*(3.92+1.08*noise(k,11));
    const p=trail.at(a,w);
    if(distance(p.x,p.z)<.21)continue;
    const h=.16+.25*noise(k,77)+.09*sin(t*.84);
    tuft(p.x,p.z,k,h,!winter&&sin(t*.23+side)>0.32&&noise(t,7)>.23,4);
    if(noise(k,6)>.76){
     const q=trail.at(a,side*(6.57+1.69*noise(k,21)));
     if(distance(q.x,q.z)<.45)continue;
     const y=trail.height(q.x,q.z)-.045;
     if(plants)plants.spray(14,66,q.x,y,q.z,1.24+.8*noise(k,19),.58+.69*noise(k,26),k,.74+.24*noise(k,8),2,.05,.17,54);
     if(noise(k,24)>.69)stone(q.x,y,q.z,.33+.61*noise(k,97),.19+.43*noise(k,86),k,5);
    }
   }
   const axis=trail.jump;
   for(const side of [-1,1])for(let i=0;i<76;i++){
    const k=i+side*211,x=axis.x+2-i*.37,z=axis.z+side*(3.77+2.29*noise(k,91));
    tuft(x,z,k,.19+.24*noise(k,67),!winter&&noise(k,11)>.6,4);
   }
  });
 }
 if(plants){
  // Long, low islands of seed grass and cinquefoil carry the shallow
  // contours around the lake out to the treeline. The wheels still follow
  // the old ground plane and every sightline over the bridge stays open.
  for(const [x,z,w,d,count] of [
   [3,282,32,43,66],[-32,334,48,36,49],[-102,374,65,21,61],
   [-127,482,84,20,94],[-255,403,52,26,31],[-359,434,58,52,137],
   [-346,497,75,35,67],[-205,530,100,34,52],[141,458,83,93,61]
  ]){
   for(let i=0;i<count;i++){
    const k=53*x+201*z+i*9.2,a=k*2.4;
    const u=x+(2*noise(k,77)-1)*w,v=z+(2*noise(k,43)-1)*d;
    if(v<254||distance(u,v)<2||lakeDistance(u,v)<1.08||slope(u,v)>.06)continue;
    const tall=.25+.56*noise(k,74),length=3.1+noise(k,37)*4.2;
    const steps=plants.soft?4:11;
    const species=noise(k,91)>.52?11:9;
    for(let j=0;j<steps;j++){
     const f=j/steps,l=length*(f-.5);
     const h=tall*(.71+.41*noise(k,j+191)),r=1.62+.96*noise(k,j+257);
     const X=u+l*cos(a)+(noise(k,j+42)-.5)*2.13;
     const Z=v+l*sin(a)+(noise(k,j+12)-.5)*2.27;
     if(distance(X,Z)<.65||lakeDistance(X,Z)<1.04||Z<253)continue;
     const Y=slope(X,Z)-.041;
     const light=.76+.4*noise(k,j+145);
     if(j===0&&noise(k,29)>.69){
      plants.spray(14,66,X,Y,Z,1.92+.69*tall,.58+1.01*tall,a,light,2,.05,.22,92);
     }else{
      plants.spray(j%3===0?8:species,66,X,Y,Z,r,h*1.54,a+j*.74,light,2,.055,.22,58);
     }
    }
   }
  }
  // A strip of short, overlapping sheaves hugs the worn shoulder. Higher
  // islands of yarrow and sorrel are deliberately interrupted at junctions.
  for(const idx of [0,1,4,5]){
   const r=routes[idx];
   for(let i=1;i<r.line.length;i++){
    const [x,z]=r.line[i-1],dx=r.line[i][0]-x,dz=r.line[i][1]-z,L=hypot(dx,dz);
    for(let side of [-1,1])for(let j=0;j<L;j+=.53){
     const id=idx*701+i*37+side*18+j,t=(j+.28*noise(id,1))/L;
     const d=side*(r.w*.5+.28+noise(id,2)*.68);
     const X=x+dx*t+dz*d/L,Z=z+dz*t-dx*d/L;
     if(Z<254||r.bridge&&Z>392&&Z<473||distance(X,Z)<.29)continue;
     const h=.18+.38*field(id*.33,1);
     plants.spray(noise(id,3)>.71?11:8,66,X,-.034,Z,.53+.42*noise(id,11),h*1.19,id*2.73+noise(id,4),.92+.30*noise(id,5),2,.025,.16,26);
     if(noise(id,8)<.069){
      const a=side*(2.44+3*noise(id,14));
      plants.spray(14,66,X+dz*a/L,-.06,Z-dx*a/L,2.41,.97+noise(id,40)*.96,id,.72+.33*noise(id,6),2);
     }
    }
   }
  }
 }
}
function map(ctx,x,z,s){
 ctx.save();
 ctx.fillStyle='#738456';ctx.fillRect(x(-467),z(253),774*s,330*s);
 ctx.fillStyle='#799a9e';ctx.beginPath();
 for(let i=0;i<=36;i++){const a=i*TAU/36,px=x(lake.x+Math.cos(a)*lake.rx),pz=z(lake.z+Math.sin(a)*lake.rz);if(i)ctx.lineTo(px,pz);else ctx.moveTo(px,pz)}
 ctx.fill();
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const r of routes){ctx.strokeStyle=r.c;ctx.lineWidth=Math.max(1,r.w*s);ctx.beginPath();r.line.forEach((p,i)=>i?ctx.lineTo(x(p[0]),z(p[1])):ctx.moveTo(x(p[0]),z(p[1])));ctx.stroke();}
 trail?.map(ctx,x,z,s);
 ctx.lineWidth=1;ctx.strokeStyle='#c4b8a2';
 for(const [a,b,c,d] of fenceRuns){ctx.beginPath();ctx.moveTo(x(a),z(b));ctx.lineTo(x(c),z(d));ctx.stroke()}
 ctx.restore();
}
// Materials 58–63 belong to the invented landscape, not the school's
// architectural palette. The timber deck reuses the real boardwalk grain.
const fragment=`
 if(shaheScene>.5&&vPoint.z>300.&&
    (abs(m-11.)<.45||(m>67.5&&m<71.5))){
  if(m>70.5){
   c=mix(c*vec3(.93,.92,.92),vec3(1.,.786,.405),.032+.946*dusk);
  }else if(m>69.5){
   c+=vec3(.071,.064,.051)*(n(p*vec2(51.,77.)+vPoint.y*15.)-.43)*fine;
  }else{
   vec3 V=normalize(vPoint-eye);
   bool deck=m<11.5;
   bool post=m<68.5&&!deck;
   float screen=groundDistance*.00144/(deck?max(.126,abs(V.y)):1.);
   float close=1.-smoothstep(.002,.028,screen);
   float medium=1.-smoothstep(.024,.143,screen);
   vec2 uv=deck?vec2(p.x+116.,p.y-393.2):
    (post?vec2(vPoint.y,p.x+.69*p.y):vec2(p.y,p.x+vPoint.y));
   float row=floor(uv.y/.3);
   float unit=fract(uv.y/.3);
   float stamp=h(vec2(row,46.));
   float s=uv.y+stamp*9.4;
   vec2 local=vec2(uv.x,(unit-.5)*.3);
   float knotX=(stamp-.5)*4.;
   vec2 knotPos=local-vec2(knotX,.11*(h(vec2(row,1.))-.5));
   float knot=length(knotPos*vec2(5.3,12.4));
   float core=max(.0,1.-knot);
   float line=s+.036*n(vec2(uv.x*1.03,s*9.52))+.021*core*core*(knotPos.y<0.?-1.:1.);
   float band=n(vec2(uv.x*.57,line*23.));
   float split=n(vec2(uv.x*2.20,line*144.));
   float cut=n(vec2(uv.x*2.29+band,line*59.1));
   float undulation=sin(line*377.+2.8*band);
   c*=1.+.20*(band-.5)*medium+.134*(cut-.48)*medium+.13*(split-.48)*close;
   c+=vec3(.031,.029,.021)*undulation*close+grain*.055;
   c-=vec3(.148,.113,.077)*smoothstep(.35,.89,core)*medium;
   c+=vec3(.051,.036,.023)*sin(knot*22.)*core*medium;
   // A grazing, wide highlight on worn fibres, broken by water spots.
   vec3 skyDir=normalize(mix(vec3(.63,.395,.55),vec3(-1.36,.245,.69),dusk));
   float spec=pow(max(.0,dot(normalize(vec3(V.x,-V.y,V.z)),skyDir)),6.);
   float stain0=n(uv*vec2(.98,2.24)+.36*stain);
   c*=.914+.17*stain0;
   float wet=smoothstep(.43,.72,stain0+.23*(band-.54));
   float wash=(.16+.64*wet)*(.24+.86*spec)+.24*spec;
   if(deck){
    float edge=2.281-abs(uv.x);
    float gap=min(unit,1.-unit)*.30;
    float pixel=clamp(screen*.38,.0025,.045);
    float seam=1.-smoothstep(0.,.004+pixel,gap);
    float lip=1.-smoothstep(.001,.008+pixel,abs(gap-.012));
    float resolvable=1.-smoothstep(.003,.052,screen);
    float shadow=1.-smoothstep(.0,.44,edge);
    float grime=smoothstep(.15,.82,stain0+.18*cut)*shadow;
    c*=1.-.39*seam*resolvable+.068*lip*resolvable-.31*shadow-.11*wet;
    c=mix(c,vec3(.185,.189,.121),.50*grime);
    c+=vec3(.384,.298,.242)*wash*(1.-.61*shadow)*(.48+.41*cut);
    float bolt=length(vec2(min(abs(edge-.259),abs(uv.x)),local.y));
    float nail=1.-smoothstep(.007,.013+pixel,bolt);
    c=mix(c,vec3(.13,.13,.116)+.33*stamp,nail*resolvable);
    c+=.31*(1.-smoothstep(.002,.006,abs(bolt-.006)))*close;
    // A few autumn leaves curl into the seams and collect by the edge.
    #ifdef BUPT_WEATHER
    if(climate.x>.5&&climate.x<1.5&&fine>.0){
     vec2 id=floor(uv*vec2(5.,6.));
     float lik=h(id);
     float deposit=(1.-smoothstep(.12,.81,edge));
     if(lik>.991-.133*deposit){
      vec2 q=fract(uv*vec2(5.,6.))-.5;
      float a=6.283*h(id+2.);
      vec2 v=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
      float d=abs(v.y)+.64*abs(v.x)+.037*sin(v.x*54.);
      float alpha=1.-smoothstep(.116,.18,d);
      c=mix(c,mix(vec3(.471,.261,.079),vec3(.904,.651,.212),h(id+41.)),alpha*fine);
     }
    }
    #endif
   }else{
    c*=.75+.25*smoothstep(.03,.54,vPoint.y);
    float stride=mod(p.y-393.2+1.8,3.6)-1.8;
    float dx=abs(stride)-.164;
    float dh=min(abs(vPoint.y-.951),abs(vPoint.y-.55));
    float bolt=length(vec2(dx,dh));
    float boltEdge=1.-smoothstep(.016,.025+screen,bolt);
    if(!post)c=mix(c,vec3(.225,.216,.187)+.33*smoothstep(.0,.019,bolt),boltEdge*medium);
    c+=vec3(.196,.167,.149)*wash*max(.03,vPoint.y*.54);
    c=mix(c,c*vec3(.68,.82,.65),.72*wet*(1.-smoothstep(.08,.37,vPoint.y)));
   }
  }
 }else
 if(shaheScene>.5&&m>57.5&&m<63.5){
  if(m<58.5){
   // Hornblende grit, two soft wheel ruts, damp silt. Large dirt patches
   // reflect the same sun direction as grass and water instead of copying
   // a screen-space glow. Suppress grains smaller than a distant pixel.
   vec2 earth=mat2(.866,.5,-.5,.866)*p;
   float soil=n(earth*.42+stain*.29);
   float grit=n(earth*8.3);
   float pebble=n(earth*22.1+.5*grit);
   float clay=n(p*.148+.81*soil);
   float wet=smoothstep(.42,.74,clay-.32*soil+.22*stain+.12*grit);
   vec3 V=normalize(eye-vPoint);
   vec3 L=normalize(mix(vec3(.63,.395,.55),vec3(-1.36,.245,.69),dusk));
   float spec=pow(max(0.,dot(reflect(-L,vec3(0.,1.,0.)),V)),7.);
   c*=.941+.13*(soil-.53)+.099*stain+.137*(grit-.5)*fine+.13*(pebble-.52)*fine;
   c+=vec3(.113,.095,.057)*smoothstep(.61,.89,grit+.18*pebble)*fine+grain*.107;
   c*=1.-.22*wet-.067*(pebble<.207?fine:0.);
   c+=vec3(.29,.213,.14)*spec*(.29+.71*wet);
   #ifdef BUPT_WEATHER
   if(climate.x>.5&&climate.x<1.5&&fine>.0){
    vec2 id=floor(earth*3.5);
    float keep=h(id);
    if(keep>.94-.068*(soil-.52)){
     vec2 point=fract(earth*3.5)-.5;
     float a=6.283*h(id+2.);
     vec2 v=mat2(cos(a),-sin(a),sin(a),cos(a))*point;
     float d=abs(v.y)+.64*abs(v.x)+.037*sin(v.x*54.);
     float alpha=1.-smoothstep(.094,.146,d);
     c=mix(c,mix(vec3(.445,.241,.072),vec3(.853,.576,.191),h(id+41.)),alpha*fine);
    }
   }
   #endif
  }else if(m<59.5){
   vec2 spur=p+vec2(1.07,.72)*vPoint.y;
   float hue=n(spur*.035)-.5;
   float face=n(spur*.15+1.3*hue)-.5;
   float vein=n(vec2(spur.x*.48,spur.y*.124)+.54*face)-.5;
   float folds=n(spur*.046+2.31*hue);
   float boulder=n(spur*.258+.83*face);
   float talus=n(spur*.83+2.5*boulder);
   float catchlight=.036*smoothstep(.58,.86,talus);
   float crown=smoothstep(.31,.66,folds+.42*face+.28*vein+.14*boulder);
   float glade=smoothstep(.58,.79,folds+.19*boulder+.24*vein-.14*face);
   vec3 copse=mix(vec3(.101,.169,.175),vec3(.292,.334,.256),clamp(.19+face+.58*boulder+.33*talus,.0,1.));
   #ifdef BUPT_WEATHER
    if(climate.x>1.5)copse=mix(copse,vec3(.68,.761,.798),.378+.23*vein);
    else if(climate.x>.5)copse+=vec3(.177,.083,-.017)*glade;
   #endif
   c=mix(c,copse,.31+.31*crown)+catchlight*crown;
   vec3 wood=vec3(.042,.048,.023)*(n(spur*1.30)-.5);
   c+=vec3(.113,.097,.071)*hue+vec3(.074,.072,.047)*face+wood+vein*.067;
  }else if(m<60.5){
   vec2 grainUV=vec2(p.x+.66*p.y+vPoint.y*.18,vPoint.y+.32*p.y);
   float split=n(grainUV*vec2(4.,18.))-.5;
   c*=1.+(split*.125+stain*.13)*near+grain*.15;
  }else if(m<61.5){
   c*=1.02+.11*broad;
  }else if(m>62.5&&m<63.5){
   c*=1.+stain*.09+broad*.10+grain*.24+(n(p*8.9)-.5)*.142*fine;
  }
 }else`;
// Extend the site's ordinary flock and brush actors rather than allocating
// a second animation loop. Their reactions use the same collision/update path.
function decorateLife(life){
 if(!life||life.windPark||life.id!=='shahe')return;
 life.windPark=true;
 const onCampus=life.water;
 life.water=(x,z)=>z<280?onCampus(x,z):lakeDistance(x,z)<.93&&Math.abs(x-bridge.x)>2.8;
 for(const [x,z] of [[-129,418],[-103,440]])for(let i=0;i<3;i++){
  life.ducks.push({type:'duck',x:x+i*.86,z:z+i*.67,a:[x,z],phase:i*1.65+z,i,yaw:0});
 }
 for(const [x,z] of [[0,285],[-116,410],[-139,445],[-361,439],[104,502]]){
  for(let j=0;j<4;j++)life.birds.push({x,z,phase:j*.17+x*.1,r:7+j*1.23,y:slope(x,z)+6+j*.63});
 }
 const n=(x,z)=>{const p=Math.sin(x*47.3+z*95.96)*41768.339;return p-Math.floor(p)};
 for(const [u,v] of [[2,278],[-116,388],[-116,479],[-179,428],[-55,416],[-365,423],[0,325],[160,355],[-232,515]]){
  for(let j=0;j<68;j++){
   const x=u+56*(n(j,u)-.5),z=v+34*(n(v,j)-.5);
   if(z<254||distance(x,z)<1.28||slope(x,z)>0||lakeDistance(x,z)<1.08)continue;
   life.patches.push({x,z,seed:n(x,z),lean:0,bumpX:0,bumpZ:0});
  }
 }
}
const deckLift=(x,z)=>Math.abs(x-bridge.x)<2.45?
 .027*clamp(Math.min(z-392.4,473-z)*1.25,0,1):trail?.height(x,z)||0;

// Portable renderer: pin three scales of gravel and straw to world space.
// A local tangent follows the crest, so these details move with the path,
// not with the camera. Reuse one shaded tile for every visible patch.
let granular, canvas, frame;
function projectedGrit(out,c,width,height,moving){
 if(!out?.drawImage||!out.clip||typeof document==='undefined'||!document.createElement||!c.side||!c.up||!c.front)return null;
 const {abs,floor,min,max}=Math;
 const t=canvas??(canvas=document.createElement('canvas'));
 const ratio=min(1,(moving?302:864)/max(width,height));
 const w=max(2,Math.ceil(ratio*width)),h=max(2,Math.ceil(ratio*height));
 if(t.width!==w||t.height!==h){t.width=w;t.height=h;frame=null}
 const ctx=t.getContext('2d');if(!ctx?.createImageData||!ctx.putImageData)return null;
 if(!granular){
  granular=new Int8Array(256*256);
  let r=1309;
  for(let i=0;i<granular.length;i++){
   r=(Math.imul(r,1664525)+1013904223)|0;
   granular[i]=r>>24;
  }
 }
 const f=frame??(frame=ctx.createImageData(w,h)),data=f.data;
 const gx=(slope(c.x+1,c.z)-slope(c.x-1,c.z))*.5,gz=(slope(c.x,c.z+1)-slope(c.x,c.z-1))*.5;
 const eye=c.y-slope(c.x,c.z)-.018,fl=h*.5*c.F;
 data.fill(0);
 for(let j=0;j<h;j++){
  const v=(h*.5-j-.5)/fl;
  const dx=c.front[0]+v*c.up[0],dy=c.front[1]+v*c.up[1],dz=c.front[2]+v*c.up[2];
  const a=gx*dx+gz*dz-dy,b=gx*c.side[0]+gz*c.side[2];
  if(a+abs(b)*w*.5/fl<eye/24)continue;
  for(let i=0,k=4*j*w;i<w;i++,k+=4){
   const u=(i+.5-w*.5)/fl,den=a+u*b;
   if(den<=eye/24)continue;
   const d=eye/den;
   const x=c.x+(dx+c.side[0]*u)*d,z=c.z+(dz+c.side[2]*u)*d;
   if(abs(x-101)<2.7&&abs(z-510)<2.7)continue;
   const X=x*.91+z*.41,Z=z*.91-x*.41;
   const wx=X*2.7,wz=Z*2.7,ix=floor(wx),iz=floor(wz),fx=wx-ix,fz=wz-iz;
   const r0=256*(iz&255),r1=256*((iz+1)&255),p0=ix&255,p1=(ix+1)&255;
   const broad=(1-fz)*((1-fx)*granular[r0+p0]+fx*granular[r0+p1])+fz*((1-fx)*granular[r1+p0]+fx*granular[r1+p1]);
   const mid=granular[(floor(X*17)&255)+256*(floor(Z*17)&255)];
   const raw=granular[(floor(X*68)&255)+256*(floor(Z*68)&255)];
   const fine=clamp((10-d)/6,0,1),coarse=min(1,(24-d)/16);
   const tone=.18*broad+.21*mid*coarse+.22*raw*fine,light=tone>0;
   data[k]=light?246:71;data[k+1]=light?237:56;data[k+2]=light?206:38;
   data[k+3]=min(94,abs(tone)*coarse);
  }
 }
 ctx.putImageData(f,0,0);
 return (shapes,omit)=>{
  if(omit?.length){
   ctx.save();ctx.globalCompositeOperation='destination-out';
   ctx.scale(w/width,h/height);
   for(const p of omit){
    ctx.beginPath();ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);
    ctx.closePath();ctx.fill();
   }
   ctx.restore();
  }
  out.save();out.beginPath();
  for(const poly of shapes){
   const [a,b,c]=poly;
   const forward=(b[0]-a[0])*(c[1]-a[1])>(c[0]-a[0])*(b[1]-a[1]);
   out.moveTo(a[0],a[1]);
   for(let i=1;i<poly.length;i++){
    const p=poly[forward?i:poly.length-i];out.lineTo(p[0],p[1]);
   }
   out.closePath();
  }
  out.clip();out.drawImage(t,0,0,width,height);out.restore();
 };
}
// A vehicle called on the lookout goes to the nearby trailhead, not
// across the park to the closest municipal road or onto the steep path.
const trailhead=[28,548,Math.atan2(-90,28)];
// Project a physical direction, not a screen-space sunset. Two wind strata
// use different projected altitudes and speeds; reduced motion freezes both.
// The same view ray also goes through the reflected camera at Reedmere.
function atmosphere({quad,mat}){
 mat(73,()=>{
  const p=(i,j,k)=>[i*600,j*600,k*600];
  for(const s of [-1,1]){
   quad(p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1),'#ffffff');
   quad(p(1,s,-1),p(-1,s,-1),p(-1,s,1),p(1,s,1),'#ffffff');
   quad(p(1,-1,s),p(1,1,s),p(-1,1,s),p(-1,-1,s),'#ffffff');
  }
 });
}
const skyVertex=(sun)=>`
 if(material>72.5&&material<73.5){
  // The sky needs no translation and always goes behind world geometry.
  ${sun?'if(hdView.w>.75){gl_Position=vec4(2.,2.,2.,1.);return;}':''}
  float depth=dot(point,front);
  gl_Position=vec4(dot(point,side)*focal/aspect,dot(point,up)*focal,depth*.99998,depth);
  vPoint=point;
  return;
 }
`;
const skyFragment=`
 if(m>72.5&&m<73.5){
  vec3 ray=normalize(vPoint);
  float elev=clamp(ray.y,0.,1.);
  float time=0.,ice=0.;
  #ifdef BUPT_WEATHER
   time=climate.y*.0038*step(.5,climate.x);
   ice=step(1.5,climate.x);
  #endif
  vec3 source=normalize(mix(vec3(shaheScene>.5?.63:-.66,.395-.065*ice,.55),vec3(shaheScene>.5?-1.36:-1.22,.245,.69),dusk));
  float light=max(0.,dot(source,ray));
  float beam=pow(light,5.);
  vec3 haze=mix(vec3(.916,.889,.827),vec3(.93,.675,.502),dusk);
  vec3 zenith=mix(vec3(.251,.414,.601),vec3(.166,.266,.421),dusk);
  haze=mix(haze,vec3(.892,.893,.886),ice*.68);
  zenith=mix(zenith,vec3(.325,.468,.616),ice*.48);
  vec3 horizon=mix(haze,zenith,1.-exp(-3.56*elev));
  horizon+=vec3(.126,.083,.031)*beam+vec3(.19,.125,.047)*pow(light,28.);
  // Distinct low cumulus and thin high veils, softly unresolved at infinity.
  vec2 sky=ray.xz/(elev+.075);
  vec2 uv=sky*vec2(1.67,2.01)+vec2(time,7.6);
  mat2 curl=mat2(.83,-.55,.55,.83);
  float base=n(uv)*.46;
  vec2 v=curl*uv*2.15+vec2(base*1.4+.85,-time*.4);
  float bulge=.261*n(v);
  v=curl*v*2.097+2.132;
  float curl0=n(v);
  v=curl*v*2.17;
  float small=n(v);
  float bank=base+bulge+.148*curl0+.086*small+.053*n(curl*v*2.07)+.032*n(curl*v*4.07+7.193);
  float cloud=smoothstep(.438,.602,bank)*smoothstep(.025,.197,elev);
  float loft=.6*n(sky*vec2(1.13,3.11)+time*.73)+.4*n(v*.391);
  vec3 iceLight=mix(vec3(.979,.948,.903),vec3(1.,.82,.648),dusk);
  vec3 cold=mix(vec3(.568,.631,.717),vec3(.334,.39,.524),dusk);
  vec3 under=mix(cold,iceLight,.13+.17*curl0+.10*small+.19*beam);
  vec3 body=mix(iceLight,under,smoothstep(.486,.657,bank));
  vec3 rim=vec3(1.,.76,.43)*(.31+.85*dusk)*beam;
  body+=rim*(1.-smoothstep(.52,.68,bank));
  vec3 skyColor=mix(horizon,iceLight,.28*smoothstep(.49,.78,loft));
  skyColor=mix(skyColor,body,cloud*(.848-.20*beam));
  skyColor+=mix(vec3(1.,.88,.64),vec3(1.,.71,.42),dusk)*
    (.18*pow(light,153.)+.32*pow(light,703.)+1.22*smoothstep(.999922,.999968,light))*(1.-.67*cloud);
  gl_FragColor=vec4(skyColor,1.);
  return;
 }
`;
// Distance haze belongs to the atmosphere, not a beige filter painted onto
// each face of the hills. Warm grazing light survives near the waterline.
const haze=`
 if(shaheScene>.5&&vPoint.z>220.){
  float range=smoothstep(226.,278.,vPoint.z);
  float ridge=(abs(m-59.)<.45||abs(m-67.)<.45)?1.:0.;
  float high=smoothstep(0.,120.,vPoint.y);
  vec3 ray=normalize(vPoint-eye);
  vec3 sun=normalize(mix(vec3(.63,.395,.55),vec3(-1.36,.245,.69),dusk));
  float light=pow(max(0.,dot(sun,ray)),5.);
  vec3 skyTint=mix(vec3(.645,.719,.805),vec3(.741,.594,.554),dusk);
  fog=mix(fog,skyTint+vec3(.216,.149,.089)*light,range*(.57+.43*ridge));
  if(abs(m-1.)<.42&&vPoint.z>253.){
   float meadowBed=n(p*.122+.48*stain);
   float dirt=n(p*vec2(1.7,1.42)+.63*meadowBed);
   float hay=n(vec2(p.x+.29*p.y,p.y)*vec2(46.,16.));
   float under=smoothstep(.19,.84,meadowBed+.31*(dirt-.5));
   #ifdef BUPT_WEATHER
    if(climate.x>.5&&climate.x<1.5){
     vec3 blade=mix(vec3(.309,.322,.185),vec3(.722,.562,.332),under);
     c=mix(c,blade,.42)+.022*meadowBed;
    }
   #endif
   c*=.854+.20*dirt+.16*(hay-.52)*fine;
  }
  float lum=dot(c,vec3(.2126,.7152,.0722));
  c=mix(c,vec3(lum),range*(.12+.11*ridge));
  vec3 shadows=mix(vec3(-.027,-.015,.002),vec3(-.021,-.011,.015),dusk);
  vec3 sunlight=mix(vec3(.062,.024,-.012),vec3(.103,.039,-.018),dusk);
  c+=range*mix(shadows,sunlight*(.17+.76*light),smoothstep(.28,.88,lum));
  if(ridge>.5){
   c=mix(c,fog,.052*(1.-high)+.21*smoothstep(323.,761.,groundDistance));
   groundDistance*=.93;
  }
 }
`;
const api={clearance:distance,atmosphere,skyVertex,skyFragment,haze,install,geometry,fragment,projectedGrit,decorateLife,deckLift,lakeBlocked,blocked,trailhead,height:slope,isTrack:(x,z)=>z>252&&distance(x,z)<.09,map,points,campusBox,worldBox,fenceRuns,routes,lake,bridge,jump,trail};
root.BuptWindPark=api;if(typeof module==='object')module.exports=api;
})(typeof window==='object'?window:globalThis);
