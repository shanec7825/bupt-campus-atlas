// Ground markings and architecture drawn from the campus sources, not textures.
// Shahe: 2025.08 BUPT plan (math.bupt.edu.cn ...774B1.pdf p.1), Sept 17
// 2025 opening run (BUPT / 2662541250, esp. floodlit aerial) and daylight
// views https://xsc.bupt.edu.cn/info/1021/1814.htm (Nov 2026).
// Haidian: https://vi.bupt.edu.cn/info/1102/1070.htm (2048x1367 original,
// md5 d8b5525657b121b62d7b72fccb3b4b1e), and April 2026 athletics meet.
// A standard track is fitted to each schematic envelope. Distances, stand
// modules, small-court uses and incidental training equipment are estimates.
(() => {
'use strict';
const pi=Math.PI, white='#f5f4e8', chalk='#f8f6de', steel='#9ea9ac';
const court=(x,z,w,d,color,kind)=>({x,z,w,d,type:'court',color,kind});
function mapCourts(id) {
 if(id!=='shahe')return [];
 // The campus plan shows a single file east and three adjoining groups
 // along the south edge. These rectangles also feed the locator map.
 const list=[];
 for(let i=0;i<5;i++)list.push(court(-275.3,-190+i*33.4,15.7,31.6,'#469ab9','basket'));
 for(let i=0;i<8;i++)list.push(court(-372.2+i*11.9,-27.8,11.4,16.6,i<4?'#5ba89e':'#477fad',i<4?'volley':'racket'));
 list.push(court(-275.3,-29.3,15.7,19.6,'#459bb7','half'));
 return list;
}
function build(id,campus,api) {
 const t=campus.paths.find(p=>p.type==='track');
 if(!t)return false;
 const {box,quad,tri,slab,flat,shade}=api, sh=id==='shahe';
 const X=t.x,Z=t.z, sx=Math.min(t.w/94.6,t.d/175.6),sz=t.d/180;
 const r=36.5,h=42.19,lw=1.22,R=r+8*lw;
 // y<=.041: keep paint on the ground pass in the canvas renderer.
 const pt=(x,z,y)=>[X+x*sx,y,Z+z*sz];
 const patch=(x,z,w,d,c,y=.028,mat='track')=>slab(X+x*sx,y,Z+z*sz,w*sx,d*sz,c,mat);
 const paint=(x,z,w,d,c=white,y=.040)=>flat(X+x*sx,y,Z+z*sz,w*sx,d*sz,c);
 const arc=(x,z,rad,start,end,thick,c=white,n=40,y=.04)=>{
  const p=(ang,b)=>pt(x+(rad+b)*Math.cos(ang),z+(rad+b)*Math.sin(ang),y);
  for(let i=0;i<n;i++){
   const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
   quad(p(a,-thick/2),p(b,-thick/2),p(b,thick/2),p(a,thick/2),c);
  }
 };
 const sides=[-1,1], apron=sh?'#529dca':'#289887', rubber=sh?'#245fa9':'#db603c';
 // The run-outs continue past the bends, with a full-width numbered start.
 const laneColor=j=>shade(rubber,[1.018,.998,1.026,1,.986,1.019,.992,1.015][j]);
 for(const s of sides) {
  patch(s*(r+4.95),0,12.5,131,apron,.0225);
  patch(s*(r+4.88),0,9.76,126,rubber,.024);
  // Fill the interior D and a narrow contrasting exterior safety border.
  const fan=pt(0,h*s,.0255);
  for(let i=0;i<52;i++){
   const a=i*pi/52,b=(i+1)*pi/52;
   const edge=ang=>pt(r*Math.cos(ang),s*(h+r*Math.sin(ang)),.0255);
   tri(fan,edge(a),edge(b),sh?'#548ebf':'#db613d');
  }
  arc(0,s*h,R+.53,0,s*pi,1.1,apron,52,.023);
  for(let i=0;i<8;i++) {
   const rad=r+lw*(i+.5);
   patch(s*rad,0,lw,2*h,laneColor(i),.029);
   arc(0,s*h,rad,0,s*pi,lw,laneColor(i),52,.029);
  }
 }
 // An infield of narrow axial mowing strips. Corners clipped inside the
 // bends instead of painting the side-lines over the inside running lane.
 const stripCount=14, wide=69.2/stripCount;
 patch(0,0,2*r,2*h,sh?'#397539':'#518434',.026,'field');
 for(let j=0;j<stripCount;j++){
  const x=-34.6+(j+.5)*wide;
  const turf=sh?['#48853b','#579540']:['#6c9f3b','#75a640'];
  const length=Math.min(53.68,h+Math.sqrt(r*r-(Math.abs(x)+wide/2)**2)-.12);
  patch(x,0,wide+.004,2*length,shade(turf[j%2],1+.018*Math.sin(2.3*j)),.031,'field');
 }
 for(const s of sides){
  for(let j=0;j<=8;j++){
   const rr=r+j*lw,thick=j===0?.129:.086;
   arc(0,s*h,rr,0,s*pi,thick,white,52);
   paint(s*rr,0,thick,126);
  }
  paint(s*(r+4.88),62.95*s,9.85,.1);
  paint(s*(r+4.88),s*60.9,9.85,.117);
  paint(s*(r+4.88),-s*39.1,9.85,.118);
  for(let j=0;j<8;j++){
   const center=r+(j+.5)*lw;
   // White stencilled lane numerals, laid flat in the runner's direction.
   const digit=['bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg'][j];
   const strokes={a:[0,-.66,.58,.135],b:[.28,-.33,.14,.66],c:[.28,.33,.14,.66],
    d:[0,.66,.58,.135],e:[-.28,.33,.14,.66],f:[-.28,-.33,.14,.66],g:[0,0,.58,.14]};
   for(const k of digit){const [x,z,w,d]=strokes[k];paint(s*(center+x),s*(61.93+z),w,d)}
   for(let n=0;n<10;n++)paint(s*(center-.36),s*(54-n*9.16),.33,.073,n%3===1?'#eacf75':chalk);
   // Staggered start mark follows each individual lane's normal.
   const a=.043+2*pi*j*lw/center;
   const P=(dr,da)=>pt(s*(center+dr)*Math.cos(a+da),s*(h+(center+dr)*Math.sin(a+da)),.0405);
   quad(P(-.59,0),P(.59,0),P(.59,.0026),P(-.59,.0026),white);
  }
 }
 // Paint the full pitch, including the penalty arcs, spots, corner arcs
 // and goal areas. Shahe has coloured cross-field practice lines as well.
 const L=52.5, W=34;
 if(sh)for(const s of sides){
  const c=s===1?'#c48a53':'#2c5d97';
  for(const k of [-1,1]){
   paint(k*30.7,s*25, .095,37.8,c,.035);
   paint(0,s*25+k*18.9,61.4,.095,c,.035);
  }
  paint(0,s*25,.095,37.8,c,.035);
  arc(0,s*25,5.8,0,2*pi,.095,c,32,.035);
 }
 paint(0,0,2*W,.151);arc(0,0,9.15,0,2*pi,.152,white,62);paint(0,0,.34,.34);
 for(const s of sides) {
  paint(s*W,0,.153,2*L);paint(0,s*L,2*W,.151);paint(0,s*(L-11),.29,.29);
  const a=Math.asin(5.5/9.15);
  arc(0,s*(L-11),9.15,-s*a,-s*(pi-a),.155,white,22);
  for(const [w,d] of [[40.32,16.5],[18.32,5.5]]){
   paint(0,s*(L-d),w,.15);for(const k of sides)paint(k*w/2,s*(L-d/2),.15,d);
  }
  for(const k of sides)arc(k*W,s*L,1,k>0?pi:0,(k>0?pi:0)+s*k*pi/2,.125,white,8);
  // Goal frame, sloped net, base and rear supports; no opaque net plane.
  const z=Z+s*L*sz, v=z+s*1.96, gw=7.32*sx, top=2.39;
  for(const k of sides){
   const x=X+gw/2*k;
   box(x,.031,z,.125,top,.13,white);box(x,.033,v,.071,1.91,.071,steel);
   box(x,.055,(z+v)/2,.09,.064,1.96,white);
   quad([x,top,z],[x,1.9,v],[x,1.98,v],[x,top+.08,z],white);
   for(let j=1;j<9;j++){
    const y=1.86*j/9;
    quad([x,y,v],[x,y,z],[x,y+.017,z],[x,y+.017,v],'#d1ded5');
   }
  }
  box(X,top,z,gw+.13,.13,.135,white);box(X,.04,v,gw,.09,.08,white);
  box(X,1.9,v,gw,.07,.07,steel);
  for(let j=1;j<24;j++){
   const x=X+gw*(j/24-.5);
   quad([x,.08,v],[x,1.91,v],[x+.018,1.91,v],[x+.018,.08,v],'#c8d1ca');
   quad([x,1.91,v],[x,top,z],[x+.017,top,z],[x+.017,1.91,v],'#d4dbd1');
  }
  for(let j=1;j<8;j++){
   const y=1.91*j/8;quad([X-gw/2,y,v],[X+gw/2,y,v],[X+gw/2,y+.019,v],[X-gw/2,y+.019,v],'#c7d6c9');
  }
 }
 // Mast height/positions are illustrative. The two photos resolve 3 x 4
 // (Shahe) and 3 x 5 (Haidian) lamp clusters.
 function tower(x,z,s) {
  const y=19.3,n=sh?4:5;
  box(x,0,z,.67,.48,.67,'#80898a');box(x,.45,z,.23,y,.23,'#9ca7a7');
  for(let k=-1;k<=1;k++){
   box(x,y+k*.74,z,.14,.122,n*.77,'#747e81');
   for(let i=0;i<n;i++){
    const p=z+(i-(n-1)/2)*.77,a=y+k*.74;
    box(x-.12*s,a-.23,p,.28,.49,.51,'#687270');
    quad([x-.35*s,a-.25,p-.214],[x-.35*s,a-.25,p+.214],
     [x-.29*s,a+.21,p+.214],[x-.29*s,a+.21,p-.214],'#ece9d6');
   }
  }
 }
 for(const s of sides)for(const k of sides)tower(X+s*(R+.62)*sx,Z+k*(sh?68:65.4)*sz,s);
 if(!sh)stand(campus,api);
 if(sh)shaheCourts(api);
 return true;
}
// West-side stand: low cyan plinth with high windows, alternating cyan
// and off-white seating banks. Only the central rostrum has a canopy.
function stand(campus,{box,quad}){
 const b=campus.buildings.find(v=>v.name==='看台');
 if(!b)return;
 const x=b.x,z=b.z,w=b.w,len=b.d,front=x+w/2, back=x-w/2, n=9,rows=8;
 const cyan='#219eb3',pale='#ebe7de',deck='#ced4ce',rail='#919e9c',chalkBlue='#73b6c1';
 const bay=(len/2-n)/4;
 const stripe=(x1,y1,z1,x2,y2,z2,th,c)=>quad([x1,y1,z1],[x2,y2,z2],[x2,y2+th,z2],[x1,y1+th,z1],c);
 for(const s of [-1,1]){
  const mid=z+s*(n+2*bay), run=4*bay;
  box(x,0,mid,w,2.45,run,chalkBlue);
  box(x,2.43,mid,w+.21,.12,run,deck);
  box(back+.1,2.54,mid,.18,2.87,run,pale);
  box(back+.11,5.4,mid,.28,.14,run,'#b6bfbd');
  for(let i=0;i<11;i++){
   const cz=z+s*(n+run*(i+.49)/11);
   box(front+.02,1.35,cz,.08,.86,1.66,pale);
   box(front+.07,1.42,cz,.055,.72,1.51,'#42585d');
   for(const offset of [-.32,.32])box(front+.11,1.42,cz+offset,.04,.72,.039,'#a9b6b7');
  }
  for(let i=0;i<rows;i++){
   const step=w/rows,top=2.55+.325*(i+1);
   const px=front-(i+.5)*step;
   for(let j=0;j<4;j++){
    const d=bay-(j===0||j===3?.97:.04);
    const cz=z+s*(n+bay*(j+.5)+(j===0?.46:j===3?-.46:0));
    const hue=j%2===0?cyan:pale;
    box(px,2.53,cz,step,top-2.53,d,hue);
    box(px-step*.33,top,cz,.095,.128,d,hue);
   }
   for(const off of [n+.44,len/2-.44]){
    box(px,2.53,z+s*off,step,top-2.52,.87,'#b7bdbb');
   }
  }
  for(const off of [n+.12,len/2-.12]){
   const cz=z+s*off;
   for(let i=0;i<=4;i++){
    const t=i/4;box(front-t*w,2.56+t*2.6,cz,.068,1,.068,rail);
   }
   stripe(front,3.56,cz,back,6.16,cz,.064,rail);
  }
  // Ground-level stairs flanking the central dais.
  for(let i=0;i<13;i++){
   const cz=z+s*(5+(i+.5)*.38);
   box(front+.76,0,cz,1.64,.196*(i+1),.38,'#cbcbc4');
   if(i%3===0)box(front+1.55,.196*(i+1),cz,.05,.82,.05,rail);
  }
  stripe(front+1.55,.91,z+s*5,front+1.55,3.44,z+s*9.94,.068,rail);
 }
 box(x,0,z,w+.025,2.52,18,pale);
 box(front+.04,0,z,.15,2.17,1.9,'#614f41');
 box(front+.22,2,z,.74,.17,2.37,'#397b90');
 box(x+.63,2.51,z,w+1.65,.25,n*2,'#dddcd3');
 // A recessed wall, two deep doorways, dark LED panel and paired speakers.
 box(back+.85,2.74,z,1.75,3.76,n*2,pale);
 for(const s of [-1,1]){
  box(back+1.75,2.75,z+s*6.2,.13,2.32,1.55,'#2f4b5e');
  box(back+1.83,2.75,z+s*6.2,.06,2.32,.08,'#8b969b');
  box(back+1.8,3.72,z+s*7.94,.12,1.03,1.05,'#465b60');
  box(front+1.01,4.62,z+s*8.16,.39,1.2,.48,'#353d45');
  box(x,5.99,z+s*8.15,w+.68,.26,.24,'#a2b0b4');
 }
 box(front+.86,5.47,z,.23,.72,12.67,'#43494a');
 box(front+.99,5.55,z,.054,.56,12.4,'#855846');
 box(front+1.44,2.75,z,.09,.23,17.96,'#296aa0');
 for(let i=-18;i<=18;i++)box(front+1.44,2.95,z+i*.49,.032,.7,.032,'#788586');
 box(front+1.44,3.63,z,.06,.045,17.98,rail);
 box(x+.43,6.19,z,w+2.59,.48,19.77,'#c7d1d3');
 box(front+1.76,6.18,z,.18,.48,19.82,'#e1e6e5');
 box(back+.23,6.66,z,1.22,.1,19.84,'#e0e5df');
 // Visible soffit in street view (the renderer's boxes have no underside).
 quad([back-.7,6.18,z-9.86],[front+1.69,6.18,z-9.86],[front+1.69,6.18,z+9.86],[back-.7,6.18,z+9.86],'#98a8af');
}
function shaheCourts({slab,flat,box,quad}){
 const blue='#3978a4',aqua='#8fc2cf';
 function fence(x,z,x1,z1,h){
  const dx=x1-x,dz=z1-z,L=Math.hypot(dx,dz),n=Math.ceil(L/3.6),line=dx!==0;
  for(let j=0;j<=n;j++)box(x+j*dx/n,0,z+j*dz/n,.079,h+.08,.079,blue);
  for(const y of [.18,h*.5,h]){
   box(x+dx/2,y,z+dz/2,line?L:.055,.06,line?.055:L,blue);
  }
  // Sparse wire suggests mesh without turning the daylight fence solid.
  for(let k=1;k<n*5;k++){
   if(k%5===0)continue;
   const a=x+k*dx/(n*5),b=z+k*dz/(n*5),wx=line?.014:0,wz=line?0:.014;
   quad([a,.18,b],[a+wx,.18,b+wz],[a+wx,h,b+wz],[a,h,b],'#568cab');
  }
 }
 const ring=(x,z,r,t,c,n=24,y=.04)=>{
  const pt=(a,v)=>[x+(r+v)*Math.cos(a),y,z+(r+v)*Math.sin(a)];
  for(let i=0;i<n;i++){
   const a=i*2*pi/n,b=(i+1)*2*pi/n;
   quad(pt(a,-t),pt(b,-t),pt(b,t),pt(a,t),c);
  }
 };
 for(const p of mapCourts('shahe')){
  const {x,z,w,d,color,kind}=p, basket=kind==='basket'||kind==='half';
  const ww=w*.434,dd=d*.431;
  slab(x,.023,z,w,d,basket?'#60b8cb':'#62a8ae','track');
  slab(x,.028,z,ww*2,dd*2,color,'track');
  for(const k of [-1,1]){
   flat(x+k*ww,.04,z,.092,2*dd,white);
   flat(x,.04,z+k*dd,2*ww,.092,white);
  }
  if(kind!=='half')flat(x,.04,z,2*ww,.088,white);
  if(basket){
   if(kind!=='half')ring(x,z,1.7,.05,white);
   for(const k of kind==='half'?[1]:[-1,1]){
    const f=z+k*dd;
    slab(x,.032,f-k*2.65,4.53,5.3,'#377ea7','track');
    for(const s of [-1,1])flat(x+s*2.27,.04,f-k*2.64,.084,5.3,white);
    flat(x,.04,f-k*5.29,4.58,.084,white);
    ring(x,f-k*5.29,1.54,.042,white);
    // Key, board, stanchion and hoop.
    box(x,.03,f+k*.65,.16,3.01,.17,'#4a7788');
    box(x,2.99,f-k*.25,.145,.135,1.92,'#5894a2');
    box(x,2.78,f-k*1.16,1.7,1.01,.082,aqua);
    box(x,3.76,f-k*1.16,1.72,.055,.11,white);
    box(x,3.024,f-k*1.28,.14,.066,.32,'#b55b38');
    ring(x,f-k*1.5,.218,.03,'#d36038',12,3.06);
   }
  } else {
   for(const k of [-1,1]){
    flat(x,.04,z+k*dd*.34,ww*2,.085,white);
    if(kind==='racket')flat(x+k*ww*.83,.04,z,.08,dd*2,white);
    box(x+k*(ww+.26),.025,z,.078,kind==='racket'?1.44:2.23,.078,blue);
   }
   const ht=kind==='racket'?1.39:2.18;
   box(x,ht,z,ww*2+.5,.052,.046,white);
   for(let j=1;j<=4;j++)box(x,ht-.144*j,z,ww*2+.5,.018,.022,'#435a60');
   if(kind==='racket')flat(x,.04,z,.07,dd*2,white);
  }
 }
 fence(-283.63,-206.4,-283.63,-41.8,3.53);
 fence(-267.23,-206.4,-267.23,-41.8,3.53);
 for(let j=1;j<5;j++)fence(-283.63,-206.7+33.4*j,-267.23,-206.7+33.4*j,3.53);
 fence(-378.23,-36.62,-330.72,-36.62,2.86);
 fence(-328.83,-36.62,-283.17,-36.62,2.86);
 fence(-378.23,-19.22,-330.72,-19.22,2.86);
 fence(-328.83,-19.22,-282.93,-19.22,2.86);
 // Green mesh visible immediately behind the Jiazi Clock in BUPT VI
 // 1074. Long loose spans remain the less detailed, lower blue fencing.
 function clockScreen(x,z,X,Z,h){
  const dx=X-x,dz=Z-z,L=Math.hypot(dx,dz),n=Math.ceil(L/3.68);
  const P=(u,y,off=0)=>[x+(dx*u-dz*off)/L,y,z+(dz*u+dx*off)/L];
  const paint='#4f755f';
  for(let j=0;j<=n;j++){
   const [u,,v]=P(j*L/n,0);
   box(u,.016,v,.104,h+.09,.104,paint);
   box(u,.10,v,.162,.192,.162,'#426453');
   box(u,h+.082,v,.123,.056,.123,'#8d9c80');
  }
  for(const y of [.191,2.383,h])box((x+X)*.5,y,(z+Z)*.5,Math.abs(dx)+.072,.074,Math.abs(dz)+.072,paint);
  // Two crossing families of trimmed wires; no translucent plane.
  for(const dir of [-1,1])for(let j=-21;j<=Math.ceil(L/.224);j++){
   const c=.224*j,l=Math.max(c,.009),r=Math.min(c+h-.18,L-.009);
   if(r-l<.04)continue;
   const a=dir>0?.18+l-c:h-l+c,b=dir>0?.18+r-c:h-r+c;
   quad(P(l,a),P(r,b),P(r,b+.016),P(l,a+.016),dir>0?'#75917c':'#849d8c');
  }
 }
 clockScreen(-282.93,-19.22,-267.26,-19.22,4.25);
 clockScreen(-267.26,-19.22,-267.26,-34.94,4.25);

 fence(-375.26,-207.87,-269.17,-207.87,3.07);
 // Keep the west and southeast walk-in gaps clear.
 for(const z of [-170,-136,-102,-68]){
  box(-267.24,.02,z,.14,7.16,.14,steel);
  box(-267.44,7.12,z,.56,.21,1.29,'#859499');
  box(-267.66,7.079,z,.22,.081,1.21,'#e4ecda');
 }
}
build.mapCourts=mapCourts;
window.BuptTrackStructure=build;
})();
