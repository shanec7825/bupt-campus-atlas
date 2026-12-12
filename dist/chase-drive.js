/* Campus Atlas / 金丝雀. Original metre-scale 3D model, shared by GL and Canvas.
 * The vehicle stays in road coordinates. Only the spring arm moves; a view
 * change never rewrites input, speed, steering, collision or map position. */
(function(root){
'use strict';
const pi=Math.PI, TAU=pi*2;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const damp=(v,to,k,dt)=>Math.abs(v-to)<1e-5?to:to+(v-to)*Math.exp(-k*dt);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const mix=(a,b,t)=>a+(b-a)*t;
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
function unit(q){const n=Math.hypot(...q)||1;return q.map(a=>a/n)}
const R=.316, AX=1.108, BASE=.02;
const paint=0,lacquer=1,rubber=2,carbon=3,metal=4,glass=5,red=6,
 stop=7,white=8,reverse=9,plate=10,ink=11,shadow=12,reflector=13,
 beamFloor=14,smoke=15,gunmetal=16,lampFloor=17;
const palette=[
 [1,.685,.101],[.046,.061,.078],[.045,.055,.068],[.094,.116,.133],
 [.784,.818,.835],[.042,.080,.103],[.73,.023,.028],[.221,.028,.038],
 [1,.985,.88],[.269,.302,.329],[.934,.90,.83],[.063,.085,.116],
 [.025,.032,.046],[.491,.046,.032],[1,.88,.62],[.044,.059,.077],
 [.37,.414,.463],[.88,.038,.018]
];

/* Indexed lofts for the body and daylight opening, with the lower sill cut
 * around the four tyres. Wheel pivots are local to their own mesh groups. */
function model(){
 const verts=[],indices=[];
 let part=0;
 function add(p,n,m,alpha=1){verts.push(p[0],p[1],p[2],n[0],n[1],n[2],m,part,alpha);return verts.length/9-1}
 function face(a,b,c,d){indices.push(a,b,c);if(d!=null)indices.push(c,d,a)}
 function quad(a,b,c,d,m){
  const n=unit(cross(sub(b,a),sub(d||c,a)));
  face(add(a,n,m),add(b,n,m),add(c,n,m),d&&add(d,n,m));
 }
 // A rail is a grid of rows, each an open section of the car. Derivatives
 // are shared by both sides of a panel; trim can use a different material.
 function rail(rows,mat){
  const last=rows.length-1,L=rows[0].length-1;
  const cache=rows.map(r=>r.map(()=>({})));
  const point=(i,j,k)=>{
   const bucket=cache[i][j];
   if(bucket[k]!=null)return bucket[k];
   const tx=sub(rows[i][Math.min(L,j+1)],rows[i][Math.max(0,j-1)]);
   const tz=sub(rows[Math.min(last,i+1)][j],rows[Math.max(0,i-1)][j]);
   return bucket[k]=add(rows[i][j],unit(cross(tx,tz)),k);
  };
  for(let i=0;i<last;i++)for(let j=0;j<L;j++){
   const k=typeof mat==='function'?mat(i,j):mat;
   face(point(i,j,k),point(i,j+1,k),point(i+1,j+1,k),point(i+1,j,k));
  }
 }
 function beam(a,b,r,m,faces=5){
  const d=unit(sub(b,a)), A=unit(cross(d,Math.abs(d[1])>.88?[1,0,0]:[0,1,0])), B=cross(d,A);
  const ids=[];
  for(let i=0;i<faces;i++){
   const t=i/faces*TAU, n=A.map((v,j)=>v*Math.cos(t)+B[j]*Math.sin(t));
   ids.push([a,b].map(p=>add(p.map((v,j)=>v+r*n[j]),n,m)));
  }
  for(let i=0;i<faces;i++){const p=ids[i],q=ids[(i+1)%faces];face(p[0],p[1],q[1],q[0])}
 }
 function box(x,y,z,w,h,d,m){
  const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
  for(const u of [a,b])quad([u,c,f],[u,e,f],[u,e,g],[u,c,g],m);
  for(const v of [c,e])quad([a,v,f],[b,v,f],[b,v,g],[a,v,g],m);
  for(const q of [f,g])quad([a,c,q],[b,c,q],[b,e,q],[a,e,q],m);
 }
 function disk(x,z,w,h,op,y=BASE+.013,m=shadow){
  const center=add([x,y,z],[0,1,0],m,op),rings=[];
  for(const [scale,val] of [[.62,.87],[.85,.54],[1,.0001]]){
   const ring=[];
   for(let n=0;n<28;n++)ring.push(add([x+Math.sin(n*TAU/28)*w*scale,y,z+Math.cos(n*TAU/28)*h*scale],[0,1,0],m,op*val));
   rings.push(ring);
  }
  for(let i=0;i<28;i++){const j=(i+1)%28;
   face(center,rings[0][i],rings[0][j]);
   for(let k=0;k<2;k++)face(rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]);
  }
 }
 // Horizontal light pools and contact patches use separate, slightly
 // offset depths. Ground on both existing campuses lies near y=.01.
 part=5;
 disk(.095,.09,1.23,2.18,.58);
 disk(0,0,.98,2.12,.61,.035);
 for(let s of [-1,1]){
  for(const z of [-AX,AX])disk(.737*s,z,.236,.422,.85,.037);
  disk(.57*s,1.79,.458,.645,.257,.039,lampFloor);
  disk(.73*s,-3,1.07,1.91,.179,.038+s*.0007,beamFloor);
 }
 part=0;
 box(0,.315,0,1.29,.285,3.11,carbon);
 // z, half-width at shoulder, height at hood, lower apron.
 const sections=[
 [-1.763,.593,.662,.242],[-1.722,.707,.718,.213],[-1.607,.790,.763,.2],
 [-1.446,.83,.792,.2],[-1.287,.847,.814,.2],[-1.108,.851,.835,.2],
 [-.936,.842,.851,.2],[-.745,.819,.868,.2],[-.56,.808,.88,.2],
 [-.17,.811,.895,.2],[.29,.815,.91,.2],[.62,.824,.923,.2],[.78,.84,.931,.2],
 [.95,.854,.941,.2],[1.108,.857,.948,.2],[1.275,.853,.942,.2],
 [1.458,.84,.93,.209],[1.59,.813,.902,.229],[1.719,.748,.872,.24],[1.764,.658,.862,.253]
 ];
 const interpolate=(z,col)=>{
   let i=0;while(i<sections.length-2&&sections[i+1][0]<z)i++;
   return mix(sections[i][col],sections[i+1][col],clamp((z-sections[i][0])/(sections[i+1][0]-sections[i][0]),0,1));
 };
 const samples=sections.map(p=>p[0]);
 for(const off of [-AX,AX])for(let n=-7;n<=7;n++)samples.push(off+.371*Math.sin(n*pi/14));
 samples.sort((a,b)=>a-b);
 const zs=samples.filter((v,i)=>!i||v-samples[i-1]>.004);
 function crossBody(s,z){
  const w=interpolate(z,1), y=interpolate(z,2), apron=interpolate(z,3);
  const delta=Math.abs(Math.abs(z)-AX);
  const arch=delta<.372?R+Math.sqrt(Math.max(0,.371**2-delta*delta))+.009:apron;
  const edge=arch>.25?arch:apron, mid=Math.max(edge+.045,y-.18);
  return [[s*(w-.125),edge+.005,z],[s*(w-.021),edge,z],[s*w,edge+.043,z],
   [s*(w-.017),mix(edge+.043,mid,.55),z],[s*(w-.01),mid,z],
   [s*w,y-.071,z],[s*(w-.018),y-.018,z],[s*(w-.107),y+.005,z],
   [s*(w-.219),y+.018,z],[0,y+.026,z]];
 }
 for(const s of [-1,1]){
  rail(zs.map(z=>crossBody(s,z)),(i,j)=>j<2?carbon:paint);
  for(const z of [zs[0],zs[zs.length-1]]){
   const end=crossBody(s,z);
   for(let i=1;i<end.length-1;i++){
    const a=end[i],b=end[i+1];
    quad([0,a[1],z],a,b,[0,b[1],z],i<2?carbon:paint);
   }
  }
  // Deep wheel wells and the raised arch bead.
  for(const center of [-AX,AX]){
   const outline=[];
   for(let i=0;i<=20;i++){
    const t=-.16+(pi+.32)*i/20, y=R+Math.sin(t)*.362,z=center+Math.cos(t)*.362,x=interpolate(z,1);
    outline.push([[s*(x-.163),y,z],[s*(x+.001),y,z],[s*(x+.008),y+.03*Math.sin(t),z+.03*Math.cos(t)]]);
   }
   rail(outline,(i,j)=>j===0?rubber:carbon);
  }
  // Lower blades, door shut lines and inset handles.
  box(s*.803,.239,.012,.044,.079,1.456,carbon);
  box(s*.828,.276,.018,.009,.018,1.42,metal);
  for(const z of [-.671,.194]){
   const x=interpolate(z,1),y=interpolate(z,2);
   beam([s*(x+.002),y-.04,z],[s*(x-.006),.665,z-.016],.0054,carbon);
   beam([s*(x-.006),.665,z-.016],[s*(x-.002),.286,z-.052],.0054,carbon);
  }
  for(const z of [.016,.809]){
   const x=interpolate(z,1),y=interpolate(z,2);
   box(s*(x+.005),y-.081,z,.019,.035,.146,carbon);
   box(s*(x+.015),y-.077,z,.006,.012,.114,metal);
  }
  // Sculpted side mirrors stay inside the conservative collision envelope.
  beam([s*.735,.932,-.509],[s*.82,1.004,-.543],.029,lacquer,7);
  const mirror=[[-.644,.023],[-.61,.053],[-.547,.061],[-.506,.054],[-.488,.033]].map(([z,r])=>
    Array.from({length:11},(_,i)=>[s*(.825+r*Math.cos(i*pi/5)),1.017+.80*r*Math.sin(i*pi/5),z]));
  rail(mirror,(i,j)=>i===3?glass:j<5?paint:lacquer);
  box(s*.825,1.017,-.489,.085,.053,.009,glass);
 }
 // Swept windscreen, floating panoramic roof and dark rear hatch glazing.
 // Each row is z, sill half width, sill y, roof half width, roof crown y.
 const canopy=[
 [-.851,.68,.878,.576,.897],[-.753,.729,.888,.611,1.005],[-.482,.761,.899,.600,1.266],
 [-.335,.76,.903,.599,1.372],[-.239,.759,.904,.59,1.412],[.05,.76,.911,.59,1.453],
 [.231,.761,.917,.599,1.465],[.327,.762,.92,.601,1.466],[.623,.769,.927,.606,1.46],
 [.976,.772,.94,.599,1.432],[1.061,.769,.941,.594,1.418],[1.187,.757,.951,.594,1.389],
 [1.376,.728,.944,.613,1.307],[1.531,.703,.928,.615,1.179],[1.635,.694,.90,.62,1.016],
 [1.678,.664,.889,.55,.893]
 ];
 for(const s of [-1,1]){
  const rows=canopy.map(([z,w,b,t,h])=>{
   const height=h-b;
   const u=[s*w,b,z],q=[s*(t+.081),h-height*.143,z];
   return [[s*(w-.027),b-.035,z],u,
    [s*mix(w,t+.081,.6),b+height*.535,z],q,
    [s*(t+.039),h-height*.054,z],[s*t,h-.024,z],
    [s*t*.916,h-.017,z],[s*t*.68,h-.009,z],[s*t*.32,h-.002,z],[0,h,z]];
  });
  rail(rows,(i,j)=>{
   if(j===0)return lacquer;
   if(j<4)return i===6||i<=1||i>=9||j===3?lacquer:glass;
   if(j===4)return lacquer;
   if(i<4||i>10)return glass;
   if(j===5)return metal;
   return i===4||i===10?lacquer:smoke;
  });
  const trim=rows.slice(1,-1).map(row=>row[1]);
  for(let j=1;j<trim.length;j++)beam(trim[j-1],trim[j],.0095,metal,4);
  // Liftgate spoiler: separate lower black blade and painted upper lip.
  const spoiler=[[1.104,1.434,.61],[1.243,1.438,.665],[1.362,1.42,.635],[1.374,1.389,.588]];
  rail(spoiler.map(([z,y,x])=>[[s*x,y-.05,z],[s*(x-.045),y-.019,z],[0,y,z]]),(i,j)=>i===2||j===0?lacquer:paint);
  beam([0,1.397,1.383],[s*.359,1.383,1.383],.012,stop,5);
  // Tail face, upper black band with a continuous red position light.
  const tail=[[0,1.784],[.398,1.784],[.579,1.783],[.65,1.778],[.738,1.746],[.802,1.677],[.822,1.588],[.849,1.417]];
  rail(tail.map(([x,z])=>[[s*x,.868,z],[s*x,.814,z+.004],[s*x,.718,z],[s*x,.692,z-.006]]),lacquer);
  rail(tail.map(([x,z],i)=>[[s*x,.829,z+.009],[s*x,.802-(i>1?.008:0),z+.009]]),red);
  const lamp=[[.404,1.794,.789],[.585,1.793,.789],[.653,1.788,.786],[.742,1.755,.779],[.804,1.684,.797],[.831,1.592,.804]];
  rail(lamp.map(([x,z,y])=>[[s*x,y,z],[s*x,y-(x>.45?.046:.012),z+.003]]),red);
  for(let i=0;i<5;i++)beam([s*(.454+i*.043),.744,1.797],[s*(.431+i*.043),.784,1.798],.006,stop,4);
  beam([s*.416,.721,1.794],[s*.57,.721,1.794],.009,reverse,4);
  // Thick rear valance, vertical fins, reflectors and scuff guards.
  rail([[.0,1.785],[.43,1.786],[.586,1.787],[.72,1.744],[.802,1.651]].map(([x,z])=>
    [[s*x,.412+.066*x,z-.007],[s*x,.362,z+.009],[s*x,.246,z-.04],[s*x,.192,z-.127]]),(i,j)=>j===1?carbon:rubber);
  beam([s*.57,.431,1.787],[s*.719,.447,1.75],.017,reflector);
  for(let n=0;n<3;n++)box(s*(.169+n*.127),.315,1.777,.025,.08,.035,gunmetal);
  rail([[.44,1.772],[.611,1.776],[.662,1.772],[.738,1.736],[.801,1.638],[.84,1.563]].map(([x,z])=>
   [[s*x,.35,z],[s*x,.246,z+.01],[s*x,.195,z-.019]]),carbon);
  // Subtle crown in the stamped tail panel; a bright reveal over the number plate.
  rail([[0,1.77],[.24,1.772],[.444,1.774],[.6,1.77],[.651,1.766],[.74,1.73]].map(([x,z])=>
   [[s*x,.691,z],[s*x,.663,z+.01],[s*x,.63,z-.002],[s*x,.521,z-.003],[s*x,.465,z+.005],[s*x,.4,z-.005]]),paint);
  beam([0,.659,1.79],[s*.267,.659,1.79],.011,metal,5);
  beam([s*.435,.363,1.799],[s*.695,.372,1.757],.009,metal);
  // Low nose and inset grille, rising ivory running lights.
  const nose=[[0,-1.78],[.356,-1.78],[.56,-1.775],[.69,-1.741],[.77,-1.666],[.803,-1.554],[.841,-1.394]];
  rail(nose.map(([x,z])=>[[s*x,.656+.088*x,z],[s*x,.559+.094*x,z-.002]]),lacquer);
  rail(nose.map(([x,z],i)=>[[s*x,.64+.082*x,z-.007],[s*x,.626+.082*x-(i>1?.018:0),z-.007]]),white);
  rail(nose.map(([x,z],i)=>[[s*x,.447-(i>=2?.02:0),z],[s*x,.31,z-.004],[s*x,.218,z+.029]]),(i,j)=>j===0?carbon:rubber);
  for(let i=1;i<6;i++)box(s*.086*i,.372,-1.791,.019,.115,.012,gunmetal);
  beam([s*.574,.415,-1.783],[s*.658,.416,-1.76],.016,white);
  beam([s*.584,.849,-1.108],[s*.5,.785,-1.607],.006,paint,4);
  beam([s*.584,.849,-1.108],[s*.589,.873,-.82],.006,paint,4);
 }
 // The rear graphics are all geometry (no font, photo, texture or network).
 beam([-.019,.957,1.688],[.397,1.026,1.647],.011,lacquer);
 beam([-.014,.951,1.688],[.096,.989,1.668],.017,lacquer);
 box(0,.562,1.777,.475,.139,.024,lacquer);
 box(0,.562,1.792,.445,.115,.012,plate);
 const code=['1101010101110111','1011010101000001','1100111001110010','1010010001010100','1100010001110100'];
 for(let j=0;j<5;j++)for(let i=0;i<16;i++)if(code[j][i]==='1'){
  const x=(i-7.5)*.021+(i>=8?.013:-.013);
  quad([x-.009,.609-j*.019,1.8],[x+.009,.609-j*.019,1.8],[x+.009,.59-j*.019,1.8],[x-.009,.59-j*.019,1.8],ink);
 }
 for(const s of [-1,1])quad([0,.718,1.795],[s*.088,.767,1.795],[s*.037,.761,1.795],[0,.744,1.795],metal);
 // Four independent wheels. Local x points out of the car on either side.
 for(part=1;part<=4;part++){
  const ring=(r,x,i,n)=>[x,r*Math.cos(TAU*i/n),r*Math.sin(TAU*i/n)];
  const profile=[[-.097,.082],[-.098,.269],[-.085,.30],[-.059,R],[.059,R],[.087,.302],[.097,.265],[.099,.225],[.102,.217],[.1,.2],[.089,.196],[.074,.192],[.073,.106],[.079,.037],[.109,.032],[.109,.0001]];
  const rim=Array.from({length:25},(_,i)=>profile.map(([x,r])=>ring(r,x,i,24)));
  rail(rim,(i,j)=>j<7?rubber:j===7||j===8||j===13?metal:j<11?carbon:gunmetal);
  for(let i=0;i<10;i++){
   const a=TAU*i/10+(i%2===0?0:-.21), r=([d,ang])=>[.103,d*Math.cos(a+ang),d*Math.sin(a+ang)];
   quad(r([.038,-.129]),r([.038,.138]),r([.21,.128]),r([.21,-.028]),i%2===0?metal:gunmetal);
  }
  for(let i=0;i<5;i++){const a=TAU*i/5;box(.107,Math.cos(a)*.057,Math.sin(a)*.057,.016,.015,.015,metal)}
 }
 return {v:new Float32Array(verts),i:new Uint16Array(indices)};
}

function vehicle(){
 const mesh=model(), source=mesh.v, n=source.length/9;
 const packed=new Float32Array(n*7);
 let last='';
 // One world-space dynamic stream shared between both renderers. The road
 // shader accepts negative material as pre-lit vehicle RGBA. A skydome /
 // tree-line approximation in reflection space moves across the glazing.
 function prepare(car,cam,dusk,state){
  const {spin,braking,bank,nod}=state;
  const key=[car.x,car.z,car.yaw,cam.x,cam.y,cam.z,spin,braking,bank,nod,car.turn,dusk,car.speed<-.07].join('/');
  if(key===last)return false;
  last=key;
  const yaw=car.yaw,s=Math.sin(yaw),c=Math.cos(yaw);
  const sw=Math.sin(spin),cw=Math.cos(spin),steer=(car.turn||0)*.48,
   sa=Math.sin(steer),ca=Math.cos(steer),roll=Math.sin(bank),cr=Math.cos(bank),sn=Math.sin(nod),cn=Math.cos(nod);
  const deck=root.BuptWindPark?.deckLift?.(car.x,car.z)||0;
  for(let i=0,d=0;i<source.length;i+=9,d+=7){
   let x=source[i],y=source[i+1],z=source[i+2],nx=source[i+3],ny=source[i+4],nz=source[i+5],m=source[i+6],p=source[i+7],alpha=source[i+8],a,b;
   if(p===0){
    a=x*cr-(y-.62)*roll;b=x*roll+(y-.62)*cr;x=a;y=b*cn-z*sn+.62+BASE;z=b*sn+z*cn;
    a=nx*cr-ny*roll;b=nx*roll+ny*cr;nx=a;ny=b*cn-nz*sn;nz=b*sn+nz*cn;
   }else if(p!==5){
    const side=p%2?1:-1, front=p<3;
    x*=side;nx*=side;
    a=cw*y-sw*z;z=sw*y+cw*z;y=a;
    a=cw*ny-sw*nz;nz=sw*ny+cw*nz;ny=a;
    if(front){
     a=x*ca-z*sa;z=x*sa+z*ca;x=a;
     a=nx*ca-nz*sa;nz=nx*sa+nz*ca;nx=a;
    }
    x+=side*.735;y+=R+BASE;z+=front?-AX:AX;
   }
   const X=car.x+x*c-z*s,Z=car.z+x*s+z*c;
   y+=deck;packed[d]=X;packed[d+1]=y;packed[d+2]=Z;
   const col=palette[m];
   let redC=col[0],g=col[1],blue=col[2];
   if(p===5){
    if(m===lampFloor)alpha*=braking?(dusk?.96:.47):dusk?.224:.009;
    if(m===beamFloor)alpha*=dusk?1:.009;
   }else if(m===red||m===white||m===reverse||m===stop){
    if(m===reverse&&car.speed<-.07){redC=.98;g=1;blue=1}
    else if(m===red){redC=braking||dusk?1:.84;g=braking?.26:.025;blue=braking?.155:.039}
    else if(m===stop&&braking){redC=1;g=.52;blue=.32}
   }else{
    a=nx*c-nz*s;nz=nx*s+nz*c;nx=a;
    let vx=cam.x-X,vy=cam.y-y,vz=cam.z-Z;
    const inv=1/(Math.sqrt(vx*vx+vy*vy+vz*vz)||1);
    vx*=inv;vy*=inv;vz*=inv;
    let ndv=nx*vx+ny*vy+nz*vz;
    if(ndv<0){nx=-nx;ny=-ny;nz=-nz;ndv=-ndv}
    const sun=dusk?Math.max(0,-.774*nx+.342*ny-.531*nz):Math.max(0,-.442*nx+.799*ny-.408*nz);
    const rx=2*ndv*nx-vx,ry=2*ndv*ny-vy,rz=2*ndv*nz-vz;
    const edge=1-ndv, fres=edge*edge*edge;
    const dome=clamp(.5+(ry-.105)*3.3,0,1);
    const line=.11*Math.sin(11*rx+2*rz)+.05*Math.sin(23*rz+4*rx)+.04*Math.sin(32*rx);
    const gap=clamp((ry-.11-line)*10+.5,0,1);
    const horizon=clamp(1-1.44*Math.abs(ry-.20),0,1);
    const ambient=Math.max(.20,.58+.17*ny+.388*sun+.068*dome);
    const silhouette=.73*gap+.27*dome;
    const arc=ry-.30-.15*rx+.08*rz;
    const streak=1/(1+arc*arc*850);
    const hx=dusk?-.774:-.442,hy=dusk?.342:.799,hz=dusk?-.531:-.408;
    const beam=Math.max(0,rx*hx+ry*hy+rz*hz);
    const power=Math.pow(beam,44);
    if(m===glass||m===smoke||m===lacquer){
     const tint=m===smoke?.65:m===lacquer?.49:1;
     const reflection=(.34+.53*fres)*silhouette;
     const light=tint*(reflection*(.52+.41*horizon)+.16*streak+power*.81);
     redC+=light*(dusk?1:.74);g+=light*(dusk?.815:.94);blue+=light*(dusk?.72:1.17);
    }else if(m===paint){
     const gloss=.049*silhouette+.081*streak+.048*dome+.31*fres+.61*power;
     const diffuse=(.224+ambient*.766)*(dusk?.85:1);
     redC=diffuse+.84*gloss;g=g*diffuse*(dusk?.85:1)+gloss*.89;blue=blue*diffuse+gloss*.98;
    }else{
     const metallic=m===metal||m===gunmetal;
     const glow=metallic?.32*streak+.12*power+.14*fres:.045*fres;
     const lum=ambient*(metallic?.44+.67*dome:1)*(dusk?.85:1);
     redC=redC*lum+glow;g=g*lum+glow;blue=blue*lum+glow;
    }
   }
   packed[d+3]=Math.min(1,redC);packed[d+4]=Math.min(1,g);packed[d+5]=Math.min(1,blue);packed[d+6]=-Math.max(.0001,alpha);
  }
  return true;
 }
 return {packed,index:mesh.i,prepare};
}

function gpu(){
 let context=null,array,elements,attrib;
 function draw(gl,program,worldBuffer,mesh,dirty){
  const fresh=gl!==context;
  if(fresh){
   context=gl;array=gl.createBuffer();elements=gl.createBuffer();
   attrib=['point','color','material'].map(n=>gl.getAttribLocation(program,n));
  }
  function bind(b){
   gl.bindBuffer(gl.ARRAY_BUFFER,b);
   gl.vertexAttribPointer(attrib[0],3,gl.FLOAT,false,28,0);
   gl.vertexAttribPointer(attrib[1],3,gl.FLOAT,false,28,12);
   gl.vertexAttribPointer(attrib[2],1,gl.FLOAT,false,28,24);
  }
  bind(array);
  if(dirty||fresh)gl.bufferData(gl.ARRAY_BUFFER,mesh.packed,gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
  if(fresh)gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.index,gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.drawElements(gl.TRIANGLES,mesh.index.length,gl.UNSIGNED_SHORT,0);
  gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
  bind(worldBuffer);
 }
 return {draw};
}

/* Canvas2D fallback. Rasterise only the projected bounds, perspective-correct
 * interpolation and z test. The separate transparent layer never dirties the
 * cached campus canvas, even when steering or braking at a standstill. */
function raster(){
 let state='',ctx=null,points,depth,image,clear;
 function draw(layer,w,h,camera,mesh,dirty){
  if(!layer)return;
  const scale=w*h>2100000?1:w*h>980000?1.25:1.5;
  const width=Math.round(w*scale),height=Math.round(h*scale);
  const key=[width,height,camera.F,...camera.front].join('/');
  if(!dirty&&key===state&&!layer.hidden)return;
  state=key;
  if(!ctx)ctx=layer.getContext('2d',{alpha:true});
  if(!ctx)return;
  layer.hidden=false;
  if(layer.width!==width||layer.height!==height){layer.width=width;layer.height=height;clear=null}
  else if(clear)ctx.clearRect(...clear);
  const {side,front,up,F}=camera,{packed:v,index:ids}=mesh, f=height*.5*F;
  const p=points||(points=new Float32Array(v.length/7*3));
  let x0=width,x1=0,y0=height,y1=0;
  for(let i=0,j=0;i<v.length;i+=7,j+=3){
   const x=v[i]-camera.x,y=v[i+1]-camera.y,z=v[i+2]-camera.z;
   const d=x*front[0]+y*front[1]+z*front[2];
   if(d<=.12){p[j+2]=0;continue}
   const px=width*.5+(x*side[0]+z*side[2])*f/d,py=height*.5-(x*up[0]+y*up[1]+z*up[2])*f/d;
   p[j]=px;p[j+1]=py;p[j+2]=1/d;
   x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py);
  }
  x0=Math.max(0,Math.floor(x0));x1=Math.min(width,Math.ceil(x1));y0=Math.max(0,Math.floor(y0));y1=Math.min(height,Math.ceil(y1));
  const W=x1-x0,H=y1-y0;
  if(W<=0||H<=0)return;
  if(!image||image.width<W||image.height<H){
   const ww=Math.ceil(W/64)*64,hh=Math.ceil(H/64)*64;
   image=ctx.createImageData(ww,hh);
   depth=new Float32Array(ww*hh);
  }
  const pitch=image.width, pixels=image.data;
  depth.fill(0,0,pitch*H);pixels.fill(0,0,pitch*H*4);
  const farX=x1-1,farY=y1-1;
  for(let f=0;f<ids.length;f+=3){
   const ia=ids[f]*3,ib=ids[f+1]*3,ic=ids[f+2]*3;
   const za=p[ia+2],zb=p[ib+2],zc=p[ic+2];
   if(!za||!zb||!zc)continue;
   const ax=p[ia],ay=p[ia+1],bx=p[ib],by=p[ib+1],cx=p[ic],cy=p[ic+1];
   const minX=Math.max(x0,Math.ceil(Math.min(ax,bx,cx)-.5)),maxX=Math.min(farX,Math.floor(Math.max(ax,bx,cx)-.5));
   const minY=Math.max(y0,Math.ceil(Math.min(ay,by,cy)-.5)),maxY=Math.min(farY,Math.floor(Math.max(ay,by,cy)-.5));
   if(minX>maxX||minY>maxY)continue;
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
   if(Math.abs(det)<1e-6)continue;
   const d0=(by-cy)/det,d1=(cx-bx)/det,d2=(cy-ay)/det,d3=(ax-cx)/det;
   const a=ids[f]*7+3,b=ids[f+1]*7+3,c=ids[f+2]*7+3;
   const opaque=v[a+3]===-1;
   for(let y=minY;y<=maxY;y++){
    let u=d0*(minX+.5-cx)+d1*(y+.5-cy),v1=d2*(minX+.5-cx)+d3*(y+.5-cy),off=(y-y0)*pitch+minX-x0;
    for(let x=minX;x<=maxX;x++,off++,u+=d0,v1+=d2){
     const w=1-u-v1;
     if(u<-.00001||v1<-.00001||w<-.00001)continue;
     const A=u*za,B=v1*zb,C=w*zc,z=A+B+C;
     if(z<=depth[off])continue;
     depth[off]=z;
     const k=off*4;
     let factor=255/z,under=0,alpha=1;
     if(!opaque){
      const a1=-(A*v[a+3]+B*v[b+3]+C*v[c+3])/z,prev=pixels[k+3]/255*(1-a1);
      alpha=a1+prev;if(alpha<.0001)continue;
      factor*=a1/alpha;under=prev/alpha;
     }
     pixels[k]=(A*v[a]+B*v[b]+C*v[c])*factor+pixels[k]*under;
     pixels[k+1]=(A*v[a+1]+B*v[b+1]+C*v[c+1])*factor+pixels[k+1]*under;
     pixels[k+2]=(A*v[a+2]+B*v[b+2]+C*v[c+2])*factor+pixels[k+2]*under;
     pixels[k+3]=255*alpha;
    }
   }
  }
  ctx.putImageData(image,x0,y0,0,0,W,H);clear=[x0,y0,W,H];
 }
 return {draw};
}

/* Collision-aware spring arm. Sample the existing campus blockers rather than
 * inventing a second footprint model. When a wall shortens the arm, raise the
 * eye around the pivot to keep the hatch and tyre contact points on screen.
 * Recovery is slower than retraction to avoid oscillation around a corner. */
function create(){
 let mesh=null,glRender,canvasRender;
 const state={external:true,spin:0,bank:0,nod:0,braking:false};
 let lag=0,lens=0,orbit=0,zoom=0,zoomTarget=0,lift=0,back=false,
  speed=0,lagSpeed=0,arm=Infinity,dt=0,settle=0,resetFrame=true,previous=null,ray=null;
 function reset(car){
  lag=car?.yaw||0;lens=lagSpeed=speed=car?.speed||0;orbit=lift=0;back=false;
  arm=Infinity;dt=0;settle=0;resetFrame=true;previous=ray=null;
  state.spin=state.bank=state.nod=0;state.braking=false;
 }
 function toggle(car){
  state.external=!state.external;lag=car.yaw;lift=orbit=0;arm=Infinity;back=false;previous=ray=null;
  return state.external;
 }
 function move(dx,dy){
  orbit=wrap(orbit+dx);lift=clamp(lift+dy,-.18,.79);settle=.58;
 }
 function center(){orbit=lift=zoom=zoomTarget=0;settle=0}
 function wheel(delta){zoomTarget=clamp(zoomTarget+delta,-1.2,2.65)}
 function update(car,elapsed,input={}){
  dt=clamp(elapsed,0,.11);
  const angular=wrap(car.yaw-lag);
  lag=Math.abs(angular)<1e-5?car.yaw:wrap(car.yaw-angular*Math.exp(-dt*7.9));
  lagSpeed=damp(lagSpeed,car.speed,5.2,dt);
  lens=damp(lens,Math.abs(car.speed),3.6,dt);
  zoom=damp(zoom,zoomTarget,13,dt);
  state.braking=!!(input.brake||car.blocked||(car.yielding&&Math.abs(car.speed)<=Math.abs(speed))||(input.reverse&&speed>.04)||(input.forward&&speed<-.04));
  if(speed||car.speed)state.spin=wrap(state.spin-(speed+car.speed)*.5*dt/R);
  state.bank=damp(state.bank,.0042*car.turn*Math.abs(lagSpeed),8.9,dt);
  state.nod=damp(state.nod,clamp((lagSpeed-car.speed)*.031,-.023,.042),10,dt);
  speed=car.speed;back=!!input.rear;
  if(input.drag)settle=.54;
  else if((settle-=dt)<=0&&Math.abs(speed)>.31){
   orbit=damp(orbit,0,4.3,dt);lift=damp(lift,0,3.5,dt);
  }
 }
 function frame(car,allowed,campus,aspect){
  const a=wrap(lag+orbit+(back?pi:0)),sn=Math.sin(a),cs=Math.cos(a),ratio=clamp(lens/10.55,0,1);
  const focal=(1.436-.153*ratio)*clamp(aspect*1.135,.54,1);
  const distance=5.92+zoom+.525*ratio,base=clamp(.339+lift+.033*ratio,.16,1.21);
  const pivot=.684,desired=Math.cos(base)*distance;
  // Anchor the sampling lattice to the road instead of the moving eye.
  // On a straight run the next frame then shares most exact locations with
  // this one. Steering, changing campus or an off-axis orbit invalidates all
  // cached probes. The true endpoint and foliage height are always tested.
  const ahead=car.x*sn-car.z*cs,lateral=car.x*cs+car.z*sn;
  if(!ray||ray.a!==a||ray.campus!==campus||ray.open!==allowed||Math.abs(ray.lateral-lateral)>1e-7){
   ray={a,campus,open:allowed,lateral,probes:new Map()};previous=null;
  }
  if(!previous||previous.x!==car.x||previous.z!==car.z||previous.desired!==desired||previous.base!==base){
   let safe=desired;
   const near=(campus.trees||[]).filter(q=>Math.abs(q.x-car.x)<12&&Math.abs(q.z-car.z)<12);
   const stride=.24,probes=ray.probes,tan=Math.tan(base);
   if(probes.size>128)probes.clear();
   for(let cell=Math.floor(ahead/stride);;cell--){
    const r=Math.min(desired,Math.max(0,ahead-cell*stride)),x=car.x-r*sn,z=car.z+r*cs;
    let blocked=r<desired?probes.get(cell):undefined;
    if(blocked===undefined){
     blocked=!allowed(x,z)||!allowed(x+.24*cs,z+.24*sn)||!allowed(x-.24*cs,z-.24*sn);
     if(r<desired)probes.set(cell,blocked);
    }
    if(blocked||near.some(q=>{
     const scale=q.s||1,ey=pivot+r*tan;
     const radius=ey<2.05*scale?.33:1.62*scale;
     return (x-q.x)**2+(z-q.z)**2<radius*radius;
    })){safe=Math.max(0,r-.31);break}
    if(r===desired)break;
   }
   previous={x:car.x,z:car.z,base,desired,safe};
  }
  const safe=previous.safe;
  if(resetFrame||!isFinite(arm)||arm>safe)arm=safe;
  else arm=damp(arm,safe,6.2,dt);
  resetFrame=false;
  // Shrink the boom a little before lifting it, avoiding a sudden camera
  // jump at the first branches while remaining above the car roof.
  const available=Math.min(distance,Math.max(4.55,arm/Math.cos(base),distance-.52));
  const height=Math.sqrt(Math.max(0,available*available-arm*arm));
  const beta=Math.atan2(height,arm);
  const F=Math.round(10000*focal*clamp(1-.21*(beta-.38),.79,1))/10000;
  const framing=clamp(.227-(beta-.339)*.095+.031*Math.min(0,zoom)-.106*Math.max(0,1-aspect),.045,.256);
  return {x:car.x-arm*sn,y:pivot+height,z:car.z+arm*cs,a,p:-beta+Math.atan(framing/F),F,arm,safe};
 }
 function glDraw(gl,prog,buffer,car,camera,dusk){
  if(!mesh)mesh=vehicle();
  if(!glRender)glRender=gpu();
  glRender.draw(gl,prog,buffer,mesh,mesh.prepare(car,camera,dusk,state));
 }
 function cpuDraw(layer,w,h,car,camera,dusk){
  if(!mesh)mesh=vehicle();
  if(!canvasRender)canvasRender=raster();
  canvasRender.draw(layer,w,h,camera,mesh,mesh.prepare(car,camera,dusk,state));
 }
 return {state,reset,toggle,move,center,wheel,update,frame,glDraw,cpuDraw};
}
const api={create,gpu,raster};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.BuptChase=api;
})(typeof window!=='undefined'?window:globalThis);
