/* Shahe teaching precinct. x east, +z south. Distances interpreted in atlas units.
 * Design-team sections 4.1 (built photo, site plan, axon) and 4.4 (design, not as-built):
 * https://tuijb.lsnu.edu.cn/info/1069/1476.htm
 * BUPT VI 1043/1045 and built view 1077. This is not construction documentation. */
(()=>{
'use strict';
const brick='#8c5140', red='#995946', shadow='#663d31',grey='#a7a39a',metal='#38454b',glass='#515c60',stone='#b8b2a4';
const key=b=>b.auditPart==='labs'?'u':b.name==='公共教学楼'?'p':b.name==='智慧教学楼'?'s':b.name==='人文学院楼'?'h':b.name==='马克思主义学院楼'?'m':b.auditPart==='eng-wing'?'e':'';
// The published south view shows a broad bottom flight, a dividing wall,
// and two landings at slightly different heights. Treads and gait consume
// the same centreline. The wheelchair route around the base stays level;
// as-built ramps to upper floors have not been confirmed.
const stairProfile={foot:98.47,rise:1.425,run:3.44,pitch:4.139,base:.081,westLift:.219};
// Door recess at the west edge of the eastern courtyard. In the model
// the covered back descends gently; no surveyed ramp is implied.
const passage={toe:180.409,head:181.58,back:188.75,end:196.35,left:59.496,right:71.204,level:.553,base:.081};
function stepHeight(x,z){
 if(x>180&&x<196.74&&z>passage.left+.303&&z<passage.right-.303){
  const {toe,head,back,end,level,base}=passage;
  if(x<toe)return base*(x-180)/(toe-180);
  if(x<head)return base+(level-base)*(x-toe)/(head-toe);
  if(x<back)return level;
  if(x<end)return level+(.099-level)*(x-back)/(end-back);
  return .099*(196.74-x)/(196.74-end);
 }
 if(x<=-74.43||x>=-50.485||z>=99.20||z<79.035)return 0;
 if(z<95.47){
  if(x<=-68.456){
   if(z<89.92&&(x< -73.67||x> -69.93))return 0;
  }else if(x< -66.304||z<83.19||x> -56.853&&z<86.92)return 0;
 }
 const {foot,rise,run,pitch,base,westLift}=stairProfile;
 const west=x< -68.45;
 // Round just the grade breaks instead of moving 16 cm on every tread.
 const round=t=>t<-.204?0:t>.204?t:(t+.204)*(t+.204)/.816;
 let y=base*Math.min(1,(99.20-z)/.73);
 for(let i=0;i<3;i++){
  const t=foot-i*pitch-z;
  y+=(rise+(west&&i>0?westLift*.5:0))*(round(t)-round(t-run))/run;
 }
 return y;
}


// Eastern courts. Campus guide, map dated 2025.08: the open elbow at
// Network, the two skewed Automation fingers, one rotated Media square
// and the north-facing U of Science. Different dates for mass and facade,
// no claim that an intake of students or the unseen returns was surveyed.
function academyBlock(b,x,z){
 const t=b.turn||0,c=Math.cos(t),s=Math.sin(t),dx=x-b.x,dz=z-b.z;
 const u=dx*c+dz*s,v=-dx*s+dz*c,L=b.w/2,R=b.d/2;
 if(Math.abs(u)>L+1.12||Math.abs(v)>R+4.95)return false;
 const inside=(a,A,d,D)=>u>a-.39&&u<A+.39&&v>d-.39&&v<D+.39;
 switch(b.academy){
  case 'media':
   return inside(-L,L,-R,16.91)||inside(-L,-13.03,16.3,20.16)||inside(-.19,L,16.7,20.16);
  case 'network':
   return inside(-L,L,-R,R)||inside(17.31,L,-13.07,-R)||inside(2.72,3.98,-12.34,-R);
  case 'science':return inside(-L,L,-R,R)||inside(-22.81,-21.62,-11.56,-R)||inside(20.42,22,-11.56,-R)||[-11.58,-3.122,5.46,13.7].some(q=>inside(q-.13,q+.13,-11.53,-11.19));
  case 'auto':return inside(-L,L,-R,R)||inside(-29.83,-11.47,R,10.865);
  default:return Math.abs(u)<L+.39&&Math.abs(v)<R+.39;
 }
}
function schoolCourt(b,a){
 const {box:B,quad:Q,tri:T,noise:N,shade:S,mat:M=(_,f)=>f()}=a;
 const turn=b.turn||0,c=Math.cos(turn),s=Math.sin(turn),L=b.w/2,D=b.d/2,H=b.h,id=b.academy;
 const grey='#757a7e',cool='#747c80',shadow='#323b44',sky='#46677c',pale='#cfc9bd',chalk='#d9d5c8',ink='#222b32',red='#7d4c41',iron='#545b5c';
 const point=(u,y,v)=>[b.x+c*u-s*v,y,b.z+s*u+c*v],normal=(nx,nz)=>[nx*c-nz*s,0,nx*s+nz*c];
 const block=(l,r,v,w,y,h,col,m=32)=>M(m,()=>{
  if(!turn){B(b.x+(l+r)/2,y,b.z+(v+w)/2,r-l,h,w-v,col);return;}
  const Y=y+h,p=(x,z)=>point(x,y,z),q=(x,z)=>point(x,Y,z);
  Q(q(l,v),q(r,v),q(r,w),q(l,w),col,1.16,[0,1,0]);
  Q(p(l,v),p(r,v),q(r,v),q(l,v),col,.86,normal(0,-1));
  Q(p(l,w),p(r,w),q(r,w),q(l,w),col,1.028,normal(0,1));
  Q(p(l,v),p(l,w),q(l,w),q(l,v),col,.775,normal(-1,0));
  Q(p(r,v),p(r,w),q(r,w),q(r,v),col,.97,normal(1,0));
 });
 const pad=(l,r,v,w,y,col,m=3)=>M(m,()=>Q(point(l,y,v),point(r,y,v),point(r,y,w),point(l,y,w),col,1,[0,1,0]));
 // Coordinates on the four sides use increasing local x or z.
 const project=(side,v)=> {
   const hor=side==='n'||side==='s',dir=side==='s'||side==='e'?1:-1;
   const p=(x,y,d=0)=>hor?point(x,y,v+d*dir):point(v+d*dir,y,x);
   const n=hor?normal(0,dir):normal(dir,0);
   const lit=({n:.913,s:1.02,w:.781,e:.943})[side];
   const rect=(l,r,y,Y,color,z=.046,m=16)=>M(m,()=>Q(p(l,y,z),p(r,y,z),p(r,Y,z),p(l,Y,z),color,lit,n));
   const glass=(l,r,y,Y,count,rows=1,tint=sky,o=0)=>{
    rect(l,r,y,Y,ink,.051+o);
    for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
     const u=(r-l)/count,h=(Y-y)/rows,x=l+i*u,t=y+j*h;
     rect(x+.056,x+u-.043,t+.055,t+h-.061,S(tint,.795+.26*N(i+x,j+t)),.075+o,23);
    }
   };
   const window=(x,y,w,h,F=0)=>{
    const l=x-w/2,r=x+w/2,Y=y+h;
    const col=S(F===2?'#384a56':F===1?'#3c5b75':'#4c6479',.758+.537*N(x,y));
    rect(l-.049,r+.044,y-.041,Y+.048,'#485057',.084);
    rect(l,r,y,Y,ink,.11);
    rect(l+.083,r-.085,y+.095,Y-.105,col,.144,21);
    const q=l+w*(F===1?.702:.33);
    rect(q-.035,q+.042,y+.064,Y-.058,ink,.161);
    if(F!==2)rect(l+.036,r-.039,Y-.732,Y-.667,ink,.168);
    if(F===2&&N(x,y)<.43)rect(l+.108,r-.09,Y-.61,Y-.115,'#74797a',.155,22);
    M(22,()=>{
     Q(p(l-.049,y-.033,.024),p(r+.065,y-.033,.024),p(r+.065,y-.033,.241),p(l-.049,y-.033,.241),'#b3b0a7',1,[0,1,0]);
     Q(p(l,y,.063),p(l,y,.226),p(l,Y,.226),p(l,Y,.063),shadow,.86);
    });
   };
   const row=(l,r,y,num,w=1.759,h=2.469,f=0)=>{
    for(let i=0;i<num;i++)window(l+(r-l)*(i+.5)/num,y,w,h,f);
   };
   const portal=(l,r,y=0,count=4)=>{
    glass(l,r,y+.124,y+3.961,count,2,'#273a43');
    const x=(l+r)/2;
    rect(x-1.594,x+1.594,y+.14,y+2.952,'#222d32',.117);
    for(const k of [-1,1]){
     const q=x+k*.758;
     rect(q-.69,q+.69,y+.227,y+2.832,'#374a50',.128,23);
     const u=x+k*.192;
     rect(u-.043,u+.043,y+.882,y+1.613,'#d0cfc6',.155,22);
    }
   };
   return {p,rect,glass,window,row,portal};
 };
 const north=t=>project('n',t),south=t=>project('s',t),east=t=>project('e',t),west=t=>project('w',t);
 const secondary=(f,l,r,n,levels=5)=>{
  for(let i=0;i<levels;i++){
   const h=H/levels,y=i*h+.797;
   for(let j=0;j<n;j++){
    const x=l+(j+.5)*(r-l)/n,w=Math.min((r-l)/n*.298,1.162);
    f.rect(x-w,x+w,y,y+h*.595,ink,.044);
    f.rect(x-w+.127,x+w-.106,y+.123,y+h*.57,S('#455c6d',.743+.391*N(x,i)),.071,21);
    f.rect(x+w*.322,x+w*.382,y+.076,y+h*.575,ink,.09);
    f.rect(x-w+.079,x+w-.066,y+h*.411,y+h*.425,ink,.099);
   }
  }
 };
 const offside=(l=-L,r=L,n=true,s=true)=>{
  if(n)secondary(north(-D),l,r,Math.max(3,Math.round((r-l)/3.98)));
  if(s)secondary(south(D),l,r,Math.max(3,Math.round((r-l)/3.98)));
 };
 const edge=(l,r,t,T,Y)=>block(l,r,t,T,Y,.156,iron,16);
 const sprout=(x,z,h)=>{const q=point(x,0,z);window.BuptShaheBanks?.tree(a,q[0],q[2],h,'young')};
 const hedge=(x,z,w,h)=>{const q=point(x,0,z);window.BuptShaheBanks?.shrub(a,q[0],q[2],w,h)};
 const slabLane=(l,r,t,z)=>{
   pad(l,r,t,z,.067,'#aba79e',3);
   const width=r-l,depth=z-t;
   for(let k=1;k<width/2.52;k++)pad(l+k*2.52,l+k*2.52+.019,t,z,.073,'#747372',16);
   for(let k=1;k<depth/1.31;k++)pad(l,r,t+k*1.31,t+k*1.31+.02,.073,'#7e7c73',16);
 };

 if(id==='media'){
  // The red volume stands above a shadowed portal. Seven bays over four
  // storeys inside a light stone frame, not an extra brick tower.
  block(-L,L,-D,16.91,0,H,pale,22);
  block(-L,-13.03,16.8,20.16,0,H,pale,22);
  block(-.19,L,16.81,20.16,0,4.841,'#aba699',22);
  block(13.71,L,16.8,20.16,4.84,16.023,pale,22);
  block(-13.04,L,16.8,20.16,20.85,H-20.85,pale,22);
  block(-14.84,11.88,16.92,22.54,4.869,16.94,red,20);
  block(-14.92,11.96,16.87,22.58,4.767,.134,iron,16);
  M(16,()=>Q(point(-14.77,4.724,16.87),point(11.86,4.724,16.87),point(11.86,4.724,22.51),point(-14.77,4.724,22.51),'#363330',1,[0,-1,0]));
  const fa=south(22.54),wall=south(20.16),entry=south(16.91);
  for(let j=0;j<4;j++)fa.row(-14.01,11.28,5.97+j*4.13,7,2.01,2.39,1);
  for(const [l,r] of [[-L,-14.918],[13.71,L]]){
   for(let y=1.95;y<H;y+=1.978)wall.rect(l,r,y,y+.033,'#aaa79f');
   for(let q=l+1.88;q<r;q+=1.93)wall.rect(q,q+.022,.13,H-.043,'#aaa79f');
  }
  // Flush full-height glazing and a dark soffit beneath the cantilever.
  entry.glass(-13.01,-.19,.145,4.71,10,2,'#27393d');
  entry.portal(-9.94,-4.04,.014,4);
  block(-13.117,-12.982,16.8,20.128,.05,4.69,shadow,16);
  block(-.31,-.191,16.84,20.12,.01,4.721,'#8f887c',22);
  for(const side of [-1,1]){
   const f=side<0?west(-L):east(L);
   f.rect(-D+.68,12.31,4.15,H-.79,'#a66559',.041,20);
   for(let j=0;j<4;j++)f.row(-D+1.27,12,5.1+j*4.07,8,1.718,2.26,1);
   for(let j=1;j<11;j++)f.rect(12.37,D,j*1.948,j*1.948+.022,'#aaa79f');
  }
  offside(-L,L,true,false);
  edge(-L,L,-D,19.98,H);
  slabLane(-17,17,20.15,25.4);
  pad(-13.02,-.106,16.95,20.166,.068,'#827a70');
  for(const z of [20.99,21.58]){
   for(let i=0;i<=15;i++)block(.9+i*1.119,.951+i*1.119,z,z+.049,.102,.94,'#7e8887',16);
   for(const y of [.32,.55,.78,.997])block(.9,17.744,z,z+.054,y,.043,'#98a0a2',16);
  }
  // Light granite edging around narrow lawn tongues.
  for(const [l,r,v,d] of [[-1.779,15.2,22.083,1.895],[-3.87,15.6,24.443,.803]]){
   pad(l,r,v,v+d,.096,'#7d913a',33);
   for(const f of [v,v+d])block(l-.063,r+.063,f-.066,f+.065,.059,.132,'#bfc0b3',22);
   for(const x of [l,r])block(x-.08,x+.069,v,v+d,.061,.131,'#b6b7ad',22);
  }
  sprout(10.75,22.89,1.157);sprout(16.16,20.93,.729);
  sprout(-21.79,16.34,1.092);sprout(-21.59,10.63,.842);sprout(21.52,23.44,1.469);
  for(let j=0;j<5;j++)hedge(20.65,18.81-j*1.4,.95,.88);
  return true;
 }
 if(id==='science'){
  // North plaza: a low white canopy runs across a recessed entrance.
  // The east escape staircase is its own wing (see science-east below).
  block(-L,L,-D,D,0,H,'#535c62');
  edge(-L,L,-D,D,H);
  offside(-L,L,false,true);
  const n=north(-D);
  for(let j=0;j<3;j++)n.row(-L+1.42,L-1.21,9.581+j*4.026,17,1.982,2.424,j%2);
  n.glass(-28.3,22.82,5.109,8.374,32,1,'#2c4047');
  n.glass(-26.26,26.4,.117,4.624,31,2,'#26383c');
  n.portal(-6,5.35,0,8);
  block(-22.81,24.76,-11.56,-D+.1,4.37,.535,'#b8b7ae',22);
  block(-22.81,-21.62,-11.56,-D+.1,.052,4.346,'#bab8ae',22);
  block(20.42,22,-11.52,-D+.1,.052,4.346,'#a09f97',22);
  block(-22.85,24.76,-11.59,-11.42,4.243,.167,ink,16);
  for(const x of [-11.58,-3.122,5.46,13.7])block(x-.129,x+.124,-11.51,-11.21,.02,4.36,'#b7b7ae',16);
  for(const x of [-20.8,-17.14,-13.48,-9.82])block(x,x+2.126,-8.4,-7.52,5.135,2.823,'#cfcec3',22);
  slabLane(-27.73,27.83,-16.19,-7.44);
  slabLane(-4.04,6.015,-39.21,-16.23);
  for(const [l,r] of [[-22.52,-4.21],[6.19,21.68]]){
   pad(l,r,-38.13,-16.26,.077,'#879e43',33);
   for(const x of [l,r])block(x-.091,x+.093,-38.13,-16.2,.049,.144,'#bdbeb2',22);
   block(l,r,-38.33,-38.15,.054,.117,'#c5c3b6',22);
  }
  // The approach crosses a darker band with a flush break at the
  // entry path. This is a pedestrian surface, not a new driving link.
  pad(-55.22,65.64,-44.987,-39.492,.076,'#716968',24);
  for(const [l,r] of [[-55.21,-4.103],[6.118,65.66]]){
    block(l,r,-39.45,-39.21,.046,.076,'#b9b7ae',22);
    block(l,r,-45.16,-44.972,.047,.08,'#bcbeb3',22);
    for(let x=l+.047;x<r-.2;x+=2.194)for(const v of [-39.46,-45.174])pad(x,x+.023,v,v+.245,.13,'#716b65',16);
  }
  for(let j=0;j<11;j++)hedge(7.41+1.31*j,-31.1,1.08,.666);
  for(const [x,z,v] of [[-19.23,-30.41,.88],[-14.57,-30.41,.931],[6.77,-29.4,1.281],[15.41,-24.69,1.031],[19.06,-21.11,.827]])sprout(x,z,v);
  return true;
 }
 if(id==='science-east'){
   block(-L,L,-D+3.95,D,0,H,'#747a7c');
   block(-L+1.56,L,-D,-D+4.13,H-1.62,1.62,'#555c61');
   block(-L+1.555,-1.433,-D,-D+3.98,0,H-1.6,'#545c62');
   block(4.077,L,-D,-D+3.98,0,H-1.6,'#535b62');
   block(-L,-L+1.555,-D+.88,-D+4.12,0,H,grey);
   const back=north(-D+3.95);
   back.rect(-1.443,4.12,.03,H-1.5,'#1d262c');
   block(-1.42,4.064,-D,-D+.31,.04,1.216,'#b8b7af',22);
   for(let i=0;i<4;i++){
    const x=i%2?4.062:-1.44,X=i%2?-1.44:4.062,Y=.86+i*4.012;
    const pt=(u,h,v)=>point(x+(X-x)*u,Y+4.012*u+h,v-D);
    M(22,()=>{
      Q(pt(0,0,.49),pt(1,0,.49),pt(1,1.421,.49),pt(0,1.421,.49),'#b9b9b3');
      Q(pt(0,0,.49),pt(1,0,.49),pt(1,0,1.8),pt(0,0,1.8),'#767979');
      Q(pt(0,1.421,.43),pt(1,1.421,.43),pt(1,1.491,.43),pt(0,1.491,.43),'#d7d6cc');
    });
    block(-1.42,4.056,-D+2.41,-D+3.893,Y,.254,'#7b8082');
   }
   for(let i=0;i<5;i++){
     west(-L).row(-12.6,4.25,.79+4.148*i,5,1.826,2.43,2);
     if(i<4)block(-L-.191,-L+.07,-D+.88,-D+4.155,4.26*(i+1),.194,'#c3c3b5',22);
   }
   secondary(east(L),-D+4.25,D,9);
   edge(-L,L,-D+1.01,D,H);
   for(let i=0;i<8;i++)hedge(-6.5+i*1.928,-D-1.02,1.105,.735);
   return true;
 }
 if(id==='science-annex'){
   block(-L,L,-D,D,0,H,pale,22);
   edge(-L-.218,L+.214,-D-.216,D+.214,H);
   north(-D).glass(-5.92,3.54,1.843,3.733,6);
   east(L).portal(-8.23,-3.74);
   east(L).row(-3.51,1.74,1.51,2);
   for(let i=0;i<5;i++)hedge(9.29,-1.3-i*1.34,1.07,.72);
   sprout(-2.14,-19.31,1.138);sprout(1.41,-20.24,1.261);
   return true;
 }

 if(id==='network'){
   // The tall framed corner is a glass recess behind two long masonry
   // reveals. Keep the two office bands below its three tall storeys.
   block(-L,L,-D,D,.04,H-.039,'#838a8c');
   const n=north(-D),e=east(L),k=40.46;
   for(let j=0;j<3;j++){
    const y=9.695+j*4.037;
    for(const [a,d,m] of [[-55.04,-22.97,9],[-20.94,-9.56,3],[-7.61,6.78,4],[10.02,21.83,3],[23.56,39.32,4]])
      n.row(a,d,y,m,1.912,2.624,2);
    e.row(-D+.31,D,9.68+j*4.049,5,1.78,2.49,2);
   }
   const deep=north(-13.07);
   block(k,L,-13.07,-D+.16,0,4.501,cool);
   block(17.31,k,-13.07,-D+.02,0,4.51,pale,22);
   deep.glass(19.32,43.89,.549,3.58,11);
   deep.rect(45.98,52.91,.07,3.82,'#2b3433');
   deep.rect(46.14,52.69,.24,3.65,'#263331');
   deep.rect(48.33,49.923,2.131,2.169,'#919f98');
   block(2.72,17.38,-12.34,-9.41,4.039,.436,'#b7b6ae',22);
   block(2.72,3.98,-12.34,-9.422,.052,4.028,'#b7b6ae',22);
   n.portal(7.16,16.17);
   n.row(-L+.91,3.51,.797,16,1.828,2.744,2);
   for(const [l,r,m] of [[-55.62,-22.73,13],[-21.11,3.19,11],[4.55,18.62,8],[20.69,38.43,9],[39.16,55.74,9]])
    n.glass(l,r,4.742,8.201,m,1,'#30494f');
   n.glass(k+.33,L-.552,8.786,H-.805,8,6,'#3b78aa');
   for(const y of [12.97,17.33])block(k+.39,L-.59,-12.42,-9.48,y,.275,'#1a2b35',16);
   block(k,k+.905,-12.62,-9.423,8.17,14.241,cool);
   block(L-.742,L,-12.62,-9.432,8.178,14.232,cool);
   block(k,L,-12.62,-9.445,8.17,.795,cool);
   block(k,L,-12.62,-9.445,H-1.078,1.078,cool);
   pad(k+.63,L-.712,-12.5,-9.415,H-1.109,'#28323a',16);
   for(const y of [9.07,13.218,17.59]){
    deep.glass(k+.96,L-.81,y,y+1.12,8,1,'#436584',-.65);
    block(k+.875,L-.83,-12.48,-12.374,y+1.095,.072,'#354e57',16);
   }
   e.glass(-D+.02,D,4.817,8.257,9,1,'#273f44');
   e.row(-D+.014,D-.079,.79,5,1.89,2.42,2);
   offside(-L,L,false,true);
   // Keep the open planted court separated from the cross-path.
   pad(-32,32,D+.21,35.61,.068,'#8a9b51',33);
   for(const x of [-32,32])block(x-.083,x+.084,D+1.46,35.59,.056,.134,'#b5b6ae',22);
   block(-32,32,35.56,35.741,.06,.127,'#a4a49e',22);
   for(const x of [-24.4,-18.8,-5.11,8.63,22.13,28.44])sprout(x,31.21-.743*N(x,6),.98+N(x,11)*.222);
   for(const [x,z,y] of [[-14.266,18.78,1.32],[-2.77,21.86,1.38],[18.5,17.091,1.07],[24.41,23.64,1.17]])sprout(x,z,y);
   edge(-L,L,-D,D,H);
   slabLane(-L,L,-15.901,-D+.02);
   pad(7.812,51.891,-21.85,-17.14,.073,'#66887f',24);
   for(let i=0;i<5;i++)pad(7.87+8.65*i,10.94+8.65*i,-19.536,-19.259,.082,'#b8b7a3',16);
   for(const x of [-39.61,-19.72,.99,20.45,28.13,40.51]){
     pad(x-1.3,x+1.3,-15.36,-13.41,.087,'#847359',22);
     sprout(x,-14.498,.754+N(x,7)*.286);
   }
   return true;
 }
 if(id==='auto'){
   // A nine-bay grey brick front at the road with a visibly recessed
   // eastern loggia, off-white sills and a single-storey foyer.
   block(-L,L-9.401,-D,D,0,H,'#4f565b');
   block(L-9.407,L,-D,D-2.625,0,H,cool);
   const f=south(D),r=south(D-2.625);
   for(let i=0;i<4;i++){
    f.row(-L+1.54,L-10.52,5.261+4.176*i,9,2.513,2.894,1);
    r.glass(L-9.239,L-.447,4.75+i*4.183,8.357+i*4.183,5,2,'#3e5867');
   }
   for(let i=0;i<5;i++)block(L-9.614,L-.038,D-2.637,D+.116,.177+i*4.172,.705,pale,22);
   block(L-9.51,L,D-2.64,D,H-1.312,1.313,grey);
   block(L-.624,L,D-2.729,D,.084,H-.083,cool);
   block(L-9.562,L-9.021,D-2.714,D,.063,H-.062,cool);
   block(-29.83,-11.47,D-.09,10.865,.044,4.588,'#cecac1',22);
   const p=south(10.865);
   p.glass(-26.072,-15.803,.086,4.20,7,2,'#304049');
   f.glass(-10.65,15.24,.226,4.108,15,2,'#344852');
   f.portal(-9.94,-4.21);
   for(let i=0;i<2;i++)f.rect(-26.041,-15.854,4.744+i*.201,4.851+i*.201,ink);
   secondary(east(L),-D,D-2.65,4);
   secondary(west(-L),-D,D,5);
   offside(-L,L-9.512,true,false);
   edge(-L,L,-D,D,H);
   slabLane(-L,L,D,14.11);
   for(const u of [-27.23,-21.006,-15.174,13.97,19.04,25.67]){
    pad(u-.879,u+.887,11.41,13.59,.081,'#787859',22);
    sprout(u,12.631,.893+N(u,4)*.343);
   }
   for(let j=0;j<15;j++)hedge(4.2+j*1.446,12.53,.875,.63);
   return true;
 }
 // Beyond the photographed facades the arms are plan-based volumes with
 // subordinate windows. In particular, do not label the circulation
 // towers as additional schools.
 const network=id.startsWith('net-');
 const body=network?'#747a7f':'#696f75';
 block(-L,L,-D,D,0,H,body);
 edge(-L,L,-D,D,H);
 const n=Math.max(3,Math.round(b.d/3.61));
 secondary(west(-L),-D+.534,D-.319,n);
 secondary(east(L),-D+.534,D-.319,n);
 offside(-L,L,id!=='net-east'&&id!=='net-west',true);
 if(id==='auto-tip'){
   for(let i=0;i<8;i++)hedge(-L-.953,-D+1.21+i*1.908,.84,.498+.339*N(i,8));
   sprout(-L-.976,-D+3.06,1.129);sprout(-L-1.493,D-1.604,.945);
 }
 if(id==='net-east'){
   // The linked strip is marked on the campus plan, without a section.
   // Keep a clear walkway beneath this schematic open footbridge.
   const v=D-.14,w=-65.651-b.z;
   block(-2.63,2.63,v,w,8.12,.324,'#797f80');
   for(const x of [-2.554,2.554]){
     for(const y of [8.482,9.031,9.578])block(x-.041,x+.041,v,w,y,.081,iron,16);
     for(let u=v+.31;u<w;u+=1.193)block(x-.049,x+.049,u-.053,u+.053,8.441,1.217,iron,16);
   }
 }
 if(id==='net-east'||id==='auto-east'){
   const side=id==='net-east'?1:-1;
   for(let i=0;i<4;i++){
    const y=4.255*i+.075,v=D*side;
    const front=side>0?south(v):north(v);
    front.rect(-2.944,3.186,y,y+4.264,'#202729',.156);
    const q=front.p;
    M(22,()=>{
     const l=i%2===0?-2.854:3.124,r=i%2===0?3.124:-2.854;
     Q(q(l,y,.181),q(r,y+4.22,.182),q(r,y+5.28,.185),q(l,y+1.064,.186),pale);
    });
   }
 }
 return true;
}

function build(b,api){
 if(b.academy)return schoolCourt(b,api);
 const k=key(b);if(!k)return false;
 const {box:B,quad:Q,tri:T,flat:F,noise:N,shade:S,mat:M=(_,fn)=>fn()}=api;
 const V=(x1,x2,z1,z2,y,h,col)=>{
   const block=()=>B((x1+x2)/2,y,(z1+z2)/2,x2-x1,h,z2-z1,col);
   if(col===red||col===brick||col===shadow)M(20,block);
   else if(col===stone||col===grey)M(22,block);
   else block();
 };
 // A façade is a directed line; positive relief is to the right when looking down.
 function facade(x,z,ex,ez){
   const l=Math.hypot(ex-x,ez-z),dx=(ex-x)/l,dz=(ez-z)/l;
   const pt=(u,y,r)=>[x+u*dx-r*dz,y,z+u*dz+r*dx],norm=[-dz,0,dx];
   const plane=(u,y,w,h,c,r=.04)=>Q(pt(u,y,r),pt(u+w,y,r),pt(u+w,y+h,r),pt(u,y+h,r),c,.93+dx*.09+dz*.04,norm);
   function band(start,end,y,h,n,ratio=.63,accent=0){
    const step=(end-start)/n,w=step*ratio;
    for(let i=0;i<n;i++){
     const u=start+i*step+(step-w)/2;
     const tint=S(glass,.76+.37*N(i+x,z+y));
     M(16,()=>plane(u,y,w,h,'#262a2b'));
     M(21,()=>plane(u+.087,y+.115,w-.174,h-.21,tint,.064));
     M(16,()=>plane(u+.07,y+h*.72,w-.14,.07,metal,.085));
     if(accent){
      const s=accent===2?.68:.36;plane(u+w*s,y+.1,.061,h*.62,metal,.084);
      Q(pt(u-.045,y,.025),pt(u+w+.045,y,.025),pt(u+w+.045,y,.23),pt(u-.045,y,.23),'#c5b7a7',.95,[0,1,0]);
      Q(pt(u,y,.09),pt(u,y+h,.09),pt(u,y+h,.32),pt(u,y,.32),'#493f3b',.79);
     }
    }
   }
   function curtain(y,h,n,rows=2){
    M(16,()=>plane(0,y,l,h,'#252425'));
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++)M(23,()=>plane(i*l/n+.05,y+h*j/rows+.07,l/n-.1,h/rows-.14,S(glass,.45+.28*N(i+x,j+z)+j*.03),.069));
   }
   // Mid-storey opening vs. paired classroom windows under the parapet.
   function light(mid,y,w,h,cols=1,col='#485057',light=1,curtain=false){
    const u=mid-w/2,a=.056;
    const mat=(m,u,y,width,height,c,r)=>M(m,()=>plane(u,y,width,height,c,r));
    const black='#292b2e';
    mat(16,u,y,w,h,'#302e2d',.032);
    mat(16,u+.037,y+.035,w-.074,h-.064,'#464143',.064);
    const sh=h*(cols>1?.257:.304),wh=h-sh-.132;
    const wid=cols===3?[.266,.458,.276]:[1];
    let l=u+a;
    for(let j=0;j<cols;j++){
     const D=wid[j]*(w-2*a),opening=cols===1||j!==1;
     const v=y+sh+.063,glaze=curtain?23:21;
     mat(glaze,l+.028,v,D-.056,wh,S(col,light*(.89+.195*N(l,y))),.091);
     if(opening){
      mat(glaze,l+.035,v+wh*.748,D-.07,wh*.233,S('#667074',light*(.83+.19*N(l,y))),.096);
      mat(16,l+.002,v+wh*.700,D-.004,.059,black,.116);
     }
     mat(16,l-.023,v-.019,.053,wh+.053,'#2b2927',.122);
     if(y>13.5&&N(l,23)>.57&&D>.77)mat(28,l+.41*D,v+.61*wh,.092,.38,'#c3b78c',.106);
     l+=D;
    }
    mat(16,u+.03,y+sh-.01,w-.06,.056,black,.123);
    // Reveals are shallow on both sides and catch a narrow rim of sun.
    M(16,()=>{
     for(const i of [u,u+w])Q(pt(i,y,.01),pt(i,y+h,.01),pt(i,y+h,.144),pt(i,y,.144),'#352f2b',i===u?.67:.94);
     Q(pt(u-.025,y,.016),pt(u+w+.022,y,.016),pt(u+w+.022,y,.178),pt(u-.025,y,.178),'#877669',.87,[0,1,0]);
     Q(pt(u,y+h,.008),pt(u+w,y+h,.008),pt(u+w,y+h,.151),pt(u,y+h,.151),'#343238',.77);
    });
   }
   return {band,plane,curtain,light,l};
 }
 const south=(z,x,X)=>facade(x,z,X,z), north=(z,x,X)=>facade(X,z,x,z),west=(x,z,Z)=>facade(x,z,x,Z),east=(x,z,Z)=>facade(x,Z,x,z);
 function steps(x,z,X,Z,w,y0,y1,n){
   const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz),a=-dz/d*w/2,b=dx/d*w/2;
   const p=(i,s,y)=>[x+dx*i/n+s*a,y,z+dz*i/n+s*b];
   for(let i=0;i<n;i++){
     const y=y0+(y1-y0)*i/n,t=y0+(y1-y0)*(i+1)/n;
     M(22,()=>{
       Q(p(i,-1,y),p(i,1,y),p(i,1,t),p(i,-1,t),'#665f58',.94+.061*N(i,x));
       Q(p(i,-1,t),p(i,1,t),p(i+1,1,t),p(i+1,-1,t),'#a49f95',i%2?.98:1.02,[0,1,0]);
       Q(p(i-.026,-1,t-.061),p(i-.026,1,t-.061),p(i-.026,1,t),p(i-.026,-1,t),'#8c8278');
     });
     for(let s of [-1,1])Q(p(i,s,y0),p(i,s,t),p(i+1,s,t),p(i+1,s,y0),'#817e78');
   }
 }
 function glazing(f,n,base,fl,h,accent=0){
   for(let j=0;j<fl;j++)f.band(.88,f.l-.88,base+j*h+.72,h*.63,n,.64,accent);
 }
 if(k==='u'){
   // 4.1 floor plan: four western stair slots, paired wings, a centre lecture hall
   // distinct from the eastern return. Western flight in each slot ascends N/S.
   if(b.part===1||b.part===3){
    const s=b.part===1?-1:1,outer=60+s*44,inner=60+s*15;
    const Z=a=>outer-s*a;
    const block=(a,A,u,U,y,h,c)=>V(a,A,Math.min(Z(u),Z(U)),Math.max(Z(u),Z(U)),y,h,c);
    const cuts=[24,40.6,51.2,59.2,67.5,127.5];
    const step=4.55;
    for(let j=0;j<5;j++){
     const a=cuts[j],A=cuts[j+1],top=(j+1)*step, span=A-a;
     const recessed=s===1&&j===4;
     if(recessed){
       // Five storeys visible beyond the eastern shore in the wide view.
       // The large dark bays are open to a set-back facade, not blue stripes.
       block(a,A,3.87,29,0,top,shadow);
       block(a,A,0,3.91,17.61,top-17.61,brick);
       const offsets=[[0,6.24],[9.98,11.18],[21.68,26.68],[29.92,35.87],[38.92,44.12],[47.64,53.13],[56.38,60]];
       for(let [l,r] of offsets){
        block(a+l,a+r,0,3.95,0,17.66,brick);
        const skin=south(outer,a+l,a+r);
        const n=Math.floor((r-l)/1.63);
        for(let f=0;f<4;f++)for(let i=0;i<n;i++)skin.light((i+.5)*(r-l)/n,.91+4.36*f,.82,2.88,1,'#50545a',.76+.25*N(i,f));
       }
       const deep=south(Z(3.87),a+11.18,a+21.68);
       deep.curtain(.35,16.58,6,8);
       for(let [l,r] of [[6.24,9.98],[26.68,29.92],[35.87,38.92],[44.12,47.64],[53.13,56.38]]){
        const inside=south(Z(3.87),a+l,a+r);
        for(let t=0;t<4;t++){
         const y=4.40*t;
         inside.curtain(y+.31,3.85,3,2);
         block(a+l,a+r,.31,3.90,y,.44,'#55413c');
         block(a+l,a+r,.6,1.05,y+.44,.87,shadow);
         block(a+l,a+r,.55,1.07,y+1.29,.06,'#806155');
        }
       }
       for(const [l,r] of [[11.18,14.48],[18.38,21.68]])block(a+l,a+r,1.67,4,.05,17.6,shadow);
       south(Z(2.3),a+14.5,a+18.37).curtain(.44,16.72,3,8);
       block(a,A,0,3.93,17.46,.33,'#5a3b32');
       block(83,91,7,14,top+.24,1.77,brick);
     }else block(a,A,0,29,0,top,j%2?brick:red);
     block(a,A,0,29,0,.54,'#625e58');
     block(a,A,0,29,top,.22,'#af8972');
     block(a,A,0,.43,top+.22,.66,red);
     block(a,A,28.57,29,top+.22,.66,brick);
     block(a+.28,A-.28,1.2,27.8,top+.22,.06,j===4?'#938a7e':'#777f4a');
     const f=s===1?south(outer,a,A):north(outer,a,A);
     const g=s===1?north(inner,a,A):south(inner,a,A);
     const n=Math.max(2,Math.round((span-1.6)/2.45));
     for(let t=0;t<=j;t++){
       const y=t*step+1.04;
       if(recessed){
        if(t===4)for(let i=0;i<31;i++)f.light(1.32+i*1.909,18.665,.867,3.28,1,'#52595c',.66+.29*N(2,i));
       }else if(s===1){
        for(let i=0;i<n;i++)f.light(.65+(i+.5)*(span-1.3)/n,y,1.05,2.89,1,'#535557',.77+.17*N(i,t));
       }else f.band(.7,span-.7,y,2.67,n,.58,1);
       if(j===4)g.band(.8,span-.8,y,2.68,n,.58,1);
       else if(t<j)g.band(.69,span-.69,y,2.50,n,.56);
     }
     if(j===4&&!recessed){
      // Two-storey inset bays of the outer elevation and vertical cores.
      for(let xx of [78.8,99.6,118.8]){
       block(xx-2.4,xx+2.4,-.17,.2,.5,17.13,shadow);
       (s===1?south(Z(-.17),xx-2.15,xx+2.15):north(Z(-.17),xx-2.15,xx+2.15)).curtain(.6,16.92,3,8);
       block(xx-2.7,xx+2.7,-.95,.4,17.67,.32,red);
      }
      block(83,91,7,14,top+.24,1.77,brick);
     }
     if(j<4){
      // Stepped parapet + cross flight, as in VI 1043. Use actual treads, not a gradient.
      const X=A-1.47;
      steps(X,Z(3),X,Z(17.3),2.92,top+.3,top+step+.27,23);
      block(X-1.48,X+1.48,17.3,19,top+.25,step,stone);
      for(const xx of [X-1.52,X+1.52]){
       const p=(u,y)=>[xx,y,Z(u)];
       Q(p(3,top+.22),p(17.3,top+step+.2),p(17.3,top+step+1.17),p(3,top+1.19),red);
      }
      block(a+.2,a+.62,0,29,top+.22,.72,brick);
      block(a+.76,A-3,19.5,25,top+.29,.05,'#969184');
      const edge=west(a,Z(0),Z(29));
      if(!j)edge.band(1.2,26.2,.68,2.7,9,.58,1);
      else block(a-.4,a+.1,19,27,top-2.91,1.52,shadow);
     }
    }
    // Projecting corner shelter on the first terrace.
    block(22.6,24.1,2,24,3.82,1.43,red);
    for(let u of [2,9,16,23])block(22.7,23.4,u,u+.55,.03,3.8,brick);
    const ret=east(127.5,Math.min(inner,outer),Math.max(inner,outer));
    glazing(ret,10,0,5,step);
   }else if(b.part===2){
    // Western open court, recessed stage apron, and central auditorium. Do not
    // excavate the shared ground mesh: indicate the sunken court by its coping.
    F(74,.066,60,110,29.95,'#b3a999');
    F(43,.077,60,24,14,'#8e877d');
    for(let s of [-1,1]){
     B(43,.08,60+7.33*s,24,.38,.63,stone);
     B(43,.46,60+7.33*s,24,.09,.71,'#dbcfb7');
    }
    V(63,89.2,49.9,70.1,0,10.26,brick);
    V(63,89.2,49.9,70.1,10.26,.53,'#b4987f');
    V(64,87,51,69,10.79,.23,'#90796d');
    west(63,51,69).curtain(1.49,7.9,9,4);
    east(89.2,51,69).curtain(.45,7.4,9,3);
    for(let j=0;j<=16;j++){
     const t=j*Math.PI/16,z=60-8.7*Math.cos(t),h=7.4+2.03*Math.sin(t);
     if(j<16){
      const t1=(j+1)*Math.PI/16,Z=60-8.7*Math.cos(t1),H=7.4+2.03*Math.sin(t1);
      Q([62.72,h,z],[62.72,H,Z],[62.72,10.33,Z],[62.72,10.33,z],red);
     }
    }
    steps(58.9,60,62.93,60,18,.09,1.56,9);
    V(71,76,44.93,75.07,14.01,4.16,red);
    west(71,45,75).curtain(14.39,3.42,16);
    east(76,45,75).curtain(14.39,3.42,16);
    V(71,76,45,75,13.72,.3,'#9a9288');
    for(const j of [45.8,73.6])B(73.5,0,j,1.6,13.73,.68,brick);
   }else{
    // East axis cuts through beneath the return. Side passages around the auditorium remain open.
    V(111,127.5,45,56.9,0,22.75,brick);V(111,127.5,63.1,75,0,22.75,brick);
    V(111,127.5,56.9,63.1,5.6,17.15,brick);
    V(111,127.5,45,75,22.75,.22,'#af8972');
    for(let f of [west(111,45,75),east(127.5,45,75)]){
     f.band(1,10,.9,3.06,4);f.band(20,29,.9,3.06,4);
     glazing(f,12,4.55,4,4.55,1);
     f.curtain(6.17,2.23,16,1);
    }
    V(109.5,129,55.7,64.3,5.46,.38,'#aaa497');
   }
   return true;
 }
 if(k==='p'){
  // Public teaching: the school's VI 1077 photo and 1045 line drawing agree
  // on the tall open corner, deeply recessed glazing and adjacent detached wing.
  // South wing: the owner view records a band of wide, three-light classroom
  // windows over three rows of narrower paired units and a largely blind base.
  V(-133,-85,21,95,0,20.67,brick);
  V(-133.08,-84.94,20.9,95.08,20.67,.12,'#4b4644');
  V(-85,-23,21,48,0,19.8,red);
  V(-75,-46,48,77.75,0,19.45,red);
  glazing(north(21,-133,-23),38,0,5,3.84);
  glazing(west(-133,21,95),24,0,5,3.84);
  const upper=(skin,n,phase)=>{
   const margin=phase===0?.85:1.45,step=(skin.l-3.88-margin)/n;
   for(let i=0;i<n;i++){
    const u=margin+step*(i+.5);
    for(let r=0;r<3;r++)for(const j of [-1,1]){
     const tint=.72+.39*N(i*5+j,r+phase);
     skin.light(u+j*.244*step,4.91+3.915*r,step*.279,2.73,1,'#55565a',tint);
    }
    skin.light(u,16.59,step*.777,2.64,3,'#5a6265',.85+.22*N(i,phase+4));
   }
  };
  upper(south(95,-133,-85),10,0);
  upper(east(-85,48,95),10,1);
  glazing(west(-75,48,77.75),10,.3,5,3.74);
  M(16,()=>V(-132.94,-85.11,95,95.05,0,.28,'#605145'));
  // A low curtain-wall service door, the brick return and the louvred
  // enclosure sit on opposite sides of the same stone walk.
  const shop=south(95.05,-124,-112.6);
  shop.curtain(.12,3.76,9,2);
  const shop2=south(95.05,-110.7,-91.95);
  shop2.curtain(.22,3.70,15,2);
  V(-112.68,-110.41,95,95.91,0,4.16,red);
  M(16,()=>{
   const pipe=(i,u)=>[-112.22+Math.cos(i*Math.PI/5)*.054,.344+Math.sin(i*Math.PI/5)*.055-u*.088,95.906+u*.164];
   for(let i=0;i<10;i++){
    Q(pipe(i,.00),pipe(i+1,.00),pipe(i+1,1),pipe(i,1),'#aa7461',.97+.22*Math.sin(i*.628));
    T(pipe(i,1),pipe(i+1,1),[-112.22,.256,96.07],'#563933');
   }
   B(-110.45,.125,95.54,.31,.19,.295,'#aea590');
   B(-110.42,.311,95.53,.214,.121,.152,'#ad6253');
  });
  for(let i=0;i<16;i++)M(16,()=>V(-110.72+i*1.248,-110.64+i*1.248,95.12,95.26,.16,3.9,'#343536'));
  for(const x of [-110.47,-99.31]){
   M(16,()=>{
    V(x,x+2.61,95.1,96.68,2.79,.11,'#292d30');
    V(x+.06,x+2.56,95.1,96.68,2.90,.042,'#a2a3a1');
    for(const j of [.04,1.24,2.50])V(x+j,x+j+.096,95.18,96.78,2.69,.13,'#373a38');
   });
  }
  V(-112.08,-103.46,99.13,99.54,0,1.049,shadow);
  for(let i=0;i<70;i++)V(-112.09+i*.124,-111.97+i*.124,99.115,99.553,1.049,.099,i%3?'#9e614b':'#945544');
  // Small detached masonry screen with a recessed steel door and vents.
  V(-111.68,-94.1,100.96,104.43,0,3.75,brick);
  V(-111.67,-111.42,100.94,104.45,0,3.77,red);
  M(22,()=>V(-111.73,-111.64,101.25,104.39,.13,2.58,'#7c796c'));
  M(16,()=>V(-111.78,-111.72,101.32,104.3,.82,1.21,'#2d3538'));
  M(16,()=>V(-109.33,-107.98,100.899,100.98,.12,2.58,'#2c2d30'));
  M(22,()=>V(-109.42,-107.88,100.81,100.96,2.7,.195,'#a99a85'));
  M(16,()=>{
   for(let i=0;i<9;i++)V(-111.80,-111.77,101.26,104.4,.9+.13*i,.04,'#78766f');
   for(const x of [-106.99,-105.48,-103.97,-102.46]){
    V(x,x+1.39,100.91,100.96,.73,1.65,'#303434');
    for(let i=0;i<12;i++)V(x+.03,x+1.36,100.845,100.94,.799+.129*i,.047,'#787974');
   }
   for(let i=0;i<5;i++)B(-111.76+i*1.047,.08,100.76,.049,.91,.049,'#424949');
   for(let i=0;i<5;i++)V(-111.82,-107.56,100.734,100.784,.27+i*.171,.032,'#56595a');
  });
  // Low plinth, lintelled slots and dark rooms in the return.
  V(-93.89,-88.32,95,103.98,0,4.03,brick);
  V(-97.93,-94.1,97.19,103.97,0,1.11,shadow);
  V(-97.94,-94.09,97.18,103.98,1.11,.08,'#bfb09c');
  for(let j=0;j<5;j++){
   const z=95.89+j*1.52;
   M(16,()=>V(-93.96,-93.89,z,z+.82,1.14,1.98,'#4a3228'));
   V(-94,-93.89,z-.04,z+.87,3.11,.11,'#b7a18b');
  }
  V(-93.96,-88.4,103.99,104.03,.1,3.31,red);
  M(16,()=>V(-91.89,-89.32,104,104.08,.11,2.74,'#302926'));
  M(22,()=>V(-91.97,-89.18,104.01,104.23,2.85,.19,'#bcaa94'));
  M(20,()=>V(-91.92,-91.77,104.02,104.32,.1,2.75,shadow));
  M(20,()=>V(-89.62,-89.28,104.02,104.32,.1,2.75,shadow));
  // The west return is a distinct lower portico. Here the pale concrete
  // columns and square soffit match the closer view from the north shore.
  V(-85,-67.1,48,75.05,0,14.41,shadow);
  V(-85,-67.1,75,86.04,4.20,.38,'#695c52');
  V(-85,-67.1,75,89.6,13.30,.45,'#514e4d');
  V(-85,-67.1,75,89.6,13.75,1.66,brick);
  V(-85,-67.1,89.47,89.91,13.28,.19,'#beb197');
  V(-85,-67.1,75,89.68,15.40,.122,'#5b5247');
  south(77.77,-85,-67.8).curtain(4.58,8.74,10,6);
  V(-85,-66.9,77.71,77.765,4.58,8.73,'#202329');
  for(let x=-84.1;x<-66.95;x+=3.22)V(x-.074,x+.074,77.78,89.58,12.93,.36,'#726e64');
  for(let z=78;z<89.49;z+=3)V(-84.93,-67.14,z-.083,z+.083,12.99,.31,'#66635c');
  for(const x of [-82.45,-75.93]){
   V(x-.59,x+.59,88.14,89.25,4.54,1.02,shadow);
   M(22,()=>V(x-.405,x+.405,88.26,89.06,5.56,7.74,'#b3aa98'));
   for(let j=1;j<4;j++)V(x-.408,x+.408,88.25,89.07,5.55+1.93*j,.018,'#887f70');
  }
  V(-69.46,-67.02,78,88.35,4.53,8.95,shadow);
  V(-85,-75.451,89.2,89.762,4.17,.59,brick);
  V(-85,-75.451,89.21,89.77,4.76,.091,'#bfab92');
  V(-85,-75.451,77.9,90.75,0,3.98,shadow);
  V(-88.52,-75.451,90.74,94.77,3.055,1.82,brick);
  V(-88.52,-75.451,93.99,94.84,4.87,.09,'#bcaa91');
  south(90.755,-85,-75.44).curtain(.21,2.79,5,2);
  for(const [l,r] of [[-88.45,-86.44],[-81.43,-80.8],[-77.1,-76.4]]){
   V(l,r,90.75,94.77,0,3.06,brick);
   V(l-.05,r+.12,94.61,94.81,3.02,.13,'#b8a189');
  }
  F(-77.9,.085,94.005,21,6.5,'#857b71');
  V(-85,-82,98.2,98.57,0,1.09,brick);
  V(-80.9,-75.73,98.2,98.57,0,1.08,brick);
  V(-80.91,-75.72,98.19,98.58,1.07,.057,'#b39c87');
  // Convex south-east auditorium façade. Leave the south-west bay open.
  const arc=(t,y,r=1)=>[-67+44*r*Math.sin(t),y,47+48*r*Math.cos(t)];
  const roof=20.05;
  for(let j=0;j<24;j++){
    const a=j*Math.PI/48,c=(j+1)*Math.PI/48;
    M(20,()=>Q(arc(a,18.33),arc(c,18.33),arc(c,roof),arc(a,roof),red));
    T([-67,roof,47],arc(a,roof),arc(c,roof),'#a58b77');
    T([-67,18.33,47],arc(a,18.33),arc(c,18.33),'#615a50');
    if(j>=8){
     const u=arc(a,0),v=arc(c,0);M(20,()=>Q(u,v,arc(c,18.33),arc(a,18.33),brick));
     T([-67,0,47],u,v,shadow);
     if(j<15){
      let f=facade(u[0],u[2],v[0],v[2]);f.band(.22,f.l-.22,.82,17.56,1,.83,1);
      for(let r=1;r<12;r++)f.plane(.38,1+r*1.4,f.l-.76,.09,metal,.118);
     }else if(j<23)glazing(facade(u[0],u[2],v[0],v[2]),1,0,5,3.8);
    }
  }
  const edge=arc(Math.PI/6,0);
  // Roof return and piers seen obliquely on the official VI drawing.
  V(-45,-42.96,48,edge[2],0,18.33,brick);
  // Segment in depth. A single 17 m face sorted behind its reverse
  // windows in the Canvas painter when ascending beside the pier.
  const pier=(l,r,t,z,y,h)=>{
   const n=Math.ceil((z-t)/2.04),d=(z-t)/n;
   for(let j=0;j<n;j++)V(l,r,t+d*j,t+d*(j+1),y,h,red);
  };
  pier(-68,-66.84,78,95,0,18.6);
  V(-68,-66.85,48,95,18.32,1.76,brick);
  V(-67,-45,77.72,80,4.22,14.11,'#2b2928');
  south(80,-66.8,-46).curtain(4.46,13.62,14,8);
  V(-67,-45,79.91,86.02,0,4.18,shadow);
  V(-67,-45,79.91,86.14,4.18,.17,'#aea397');
  for(let x of [-55.93,-52.67,-49.40,-46.13])pier(x-.52,x+.54,80,86.3,4.2,14.13);
  for(let x=-66;x<-45;x+=2.49){
    const end=47+48*Math.sqrt(1-((x+67)/44)**2);
    V(x-.095,x+.095,80,end,17.97,.37,'#736b5b');
  }
  for(let z=82;z<95;z+=2.38){
    const end=Math.min(-45,-67+44*Math.sqrt(1-((z-47)/48)**2));
    V(-67,end,z-.12,z+.12,17.92,.4,'#746d61');
  }
  const {foot,rise,run,pitch,base,westLift}=stairProfile;
  // VI plates 1077/1045: a single lower flight splits beside the
  // brick fin. The shorter branch on the west continues to the portico.
  const truss=(u,v,y,U,V,Y,w,c)=>{
    const dx=U-u,dz=V-v,d=Math.hypot(dx,dz)||1,f=w*.50/d,ox=dz*f,oz=-dx*f;
    Q([u-ox,y-w/2,v-oz],[U-ox,Y-w/2,V-oz],[U-ox,Y+w/2,V-oz],[u-ox,y+w/2,v-oz],c);
    Q([u+ox,y-w/2,v+oz],[U+ox,Y-w/2,V+oz],[U+ox,Y+w/2,V+oz],[u+ox,y+w/2,v+oz],c,.85);
    Q([u-ox,y+w/2,v-oz],[U-ox,Y+w/2,V-oz],[U+ox,Y+w/2,V+oz],[u+ox,y+w/2,v+oz],c,1.2);
  };
  // Dark grey flights, chamfered pale nosings, subtle course variation.
  function flight(l,r,Z,y,h,n,k){
    const p=(x,t,Y)=>[x,Y,Z-t],W=r-l;
    M(22,()=>{
     for(let i=0;i<n;i++){
      const d=i*run/n,D=(i+1)*run/n,u=y+i*h/n,Y=y+(i+1)*h/n;
      Q(p(l,d,u),p(r,d,u),p(r,d,Y),p(l,d,Y),S('#575e67',.88+.136*N(i,k)));
      Q(p(l,d,Y),p(r,d,Y),p(r,D,Y),p(l,D,Y),S('#909ba4',.923+.151*N(i+4,k)),.984,[0,1,0]);
      Q(p(l,d-.009,Y-.027),p(r,d-.009,Y-.027),p(r,d-.009,Y),p(l,d-.009,Y),'#9fa5a8');
      for(let j=0;j<4;j++){
       const x=l+(j+.08+.47*N(j+4,i+k))*W/4;
       const c=S('#646c76',.74+.336*N(j+i,k));
       Q(p(x,d-.016,u+.036),p(x+1.20,d-.016,u+.036),p(x+1.20,d-.016,Y-.032),p(x,d-.016,Y-.032),c);
      }
     }
     const Y=y+h;
     V(l,r,Z-pitch-.007,Z-run,Y-.189,.189,'#818890');
    });
  }
  flight(-75.056,-50.026,foot,base,rise,9,1);
  for(let i=1;i<=2;i++){
    const z=foot-i*pitch;
    flight(-66.86,-50.026,z,base+i*rise,rise,9,i+1);
    flight(-75.056,-67.995,z,base+i*rise+(i-1)*westLift/2,rise+westLift/2,9,i+4);
  }
  // Tie the public landing into the actual threshold. The camera can now
  // ascend, turn under the canopy and walk back down without entering glass.
  M(22,()=>{
   V(-66.85,-50.03,82.618,86.053,4.206,.15,'#868781');
   V(-75.05,-68.01,78.05,86.053,4.42,.155,'#90918c');
  });
  // Side wing's wall, metallic flashing and two sections of handrail;
  // the centre fin stops *before* the bottom of the stairs.
  const cheek=(x,z0,z1,y,h1,h2,w)=>{
    const p=(dx,z,Y)=>[x+dx,Y,z];
    M(20,()=>{
     for(const d of [-w,w])Q(p(d,z0,y),p(d,z1,y),p(d,z1,h2),p(d,z0,h1),brick);
     Q(p(-w,z0,y),p(w,z0,y),p(w,z0,h1),p(-w,z0,h1),red);
     Q(p(w,z1,y),p(-w,z1,y),p(-w,z1,h2),p(w,z1,h2),red);
    });
    M(22,()=>Q(p(-w-.034,z0,h1),p(w+.034,z0,h1),p(w+.034,z1,h2),p(-w-.034,z1,h2),'#cebeab'));
  };
  cheek(-75.251,98.60,94.31,.042,1.04,2.372,.193);
  cheek(-75.251,94.31,85.89,.042,2.372,5.419,.193);
  cheek(-49.881,98.61,94.24,.05,.747,2.282,.144);
  cheek(-49.881,94.24,85.65,.05,5.733,5.733,.144);
  V(-50.023,-49.73,85.85,94.23,5.73,.101,'#c4b3a1');
  for(const x of [-74.862,-50.292]){
    const sw=x< -70;
    for(let i=0;i<3;i++){
      const Z=foot-i*pitch,y=base+i*rise+(sw&&i===2?westLift/2:0);
      const h=rise+(sw&&i>0?westLift/2:0);
      M(16,()=>{
       for(let j=0;j<3;j++){
        const z=Z-j*run/2;
        B(x,y+j*h/2,z,.048,.99,.053,'#36393b');
        B(x,y+j*h/2+.924,z,.082,.073,.075,'#4a4840');
       }
       truss(x,Z,y+.951,x,Z-run,y+h+.951,.055,'#3f4041');
       truss(x,Z-run,y+h+.951,x,Z-pitch,y+h+.951,.055,'#444346');
      });
    }
  }
  // Closely spaced pale vertical returns on the open west flank.
  for(let i=0;i<7;i++){
   const v=92.012-i*2.31;
   M(23,()=>Q([-68.054,5.06,v],[-68.054,5.06,v-2.18],[-68.054,17.94,v-2.18],[-68.054,17.94,v],'#49555b',.74,[-1,0,0]));
   M(22,()=>V(-68.298,-67.934,v-.109,v+.11,5.036,12.89,'#c0b7a6'));
   M(20,()=>V(-68.396,-67.934,v-.18,v+.173,4.49,.897,red));
  }
  // Recessed foyer: thin sill, canopy coffer and the small side balcony.
  M(16,()=>{
    V(-66.85,-57.08,82.18,82.75,6.461,.368,'#33383a');
    for(const x of [-65.753,-65.489,-62.92,-62.72,-59.99,-59.769]){
     B(x,5.05,82.65,.043,.522,.068,'#c5b9a3');
     for(const y of [5.076,5.548])B(x,y,82.585,.045,.042,.166,'#b4b1ad');
    }
  });
  M(22,()=>{
    V(-57.48,-53.891,86.36,88.46,10.004,.241,'#958974');
    V(-57.48,-53.891,88.231,88.49,10.24,1.244,'#bbb09e');
    V(-57.48,-57.303,86.36,88.231,10.24,1.244,'#a99f91');
  });
  for(let x of [-66.36,-64.96,-63.57,-62.18,-60.8,-59.41,-58.02])M(16,()=>B(x,4.36,82.56,.082,2.19,.082,'#272b2a'));
  M(16,()=>B(-62.2,6.56,82.54,8.44,.11,.13,'#242424'));
  south(82.45,-66.37,-58.0).curtain(4.38,2.15,6,1);
  return true;
 }
 // The 2021 completion photographs show the long folded apron between
 // the classroom wings, a narrow west gallery and a dark grey brick sign
 // wall. Public map and design §4.4 supply the massing; hidden walls
 // and the back of the three-step entry remain approximations.
 const ash='#96948f',nearAsh='#9a9690',silver='#aeafb0',under='#45474a';
 const rect=(x,X,z,Z,y,h,c=ash,m=32)=>M(m,()=>B((x+X)/2,y,(z+Z)/2,X-x,h,Z-z,c));
 const pave=(x,X,z,Z,y,c,m=3)=>M(m,()=>Q([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],c,1,[0,1,0]));
 const soffit=(x,X,z,Z,y,c=under)=>M(16,()=>Q([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],c,1,[0,-1,0]));
 const lip=(x,X,z,Z,h)=>rect(x-.059,X+.059,z-.051,Z+.051,h,.16,'#555c63',16);
 const panel=(plane,x,y,w,h,c,d=.09,m=16)=>M(m,()=>plane.plane(x,y,w,h,c,d));
 const plant=(x,z,s)=>window.BuptShaheBanks?.tree(api,x,z,s,'young');
 function courtBays(face,n,floors,step,spec={}){
   // A dark, setback transom, a thin bright sill and a lightly shaded
   // opaque lower pane under each operable, split classroom window.
   const rest=spec.trim??.749,pitch=(face.l-rest*2)/n,w=pitch*(spec.ratio??.656);
   for(let i=0;i<n;i++)for(let j=0;j<floors;j++){
    if(spec.skip?.(i,j))continue;
    const x=rest+pitch*(i+.5)-w*.5,y=.637+j*step,h=step*.604;
    const cc=S('#344954',.83+.37*N(i+x,j+6)),narrow=w<1.574;
    panel(face,x-.059,y-.054,w+.122,h+.11,'#343a41',.071);
    panel(face,x,y,w,h,'#23282d',.083);
    panel(face,x+.079,y+.097,w-.161,h-.204,cc,.107,21);
    if(!narrow)panel(face,x+w*.683,y+.061,.051,h-.097,'#273644',.12);
    if(j>0){
     panel(face,x+.079,y+.102,w-.152,h*.259,S('#707579',.799+.29*N(i,j+4)),.127,22);
     panel(face,x+.043,y+h*.271,w-.09,.067,'#303b40',.136);
    }
    panel(face,x-.032,y-.063,w+.071,.087,'#adb0ad',.167);
    if(!narrow&&N(j+48,i)>.73)panel(face,x+.126,y+h*.702,w*.522,h*.238,'#7a8182',.13,16);
   }
 }
 function courtBox(z,y,w,h,d){
   // Two raised window groups project into the central court. Bright
   // reveals have depth; the glass is not drawn flush with the sill.
   rect(249-d,249.03,z,z+w,y,.262,'#535658');
   rect(249-d,249.03,z,z+w,y+h-.217,.217,'#52585b');
   rect(249-d,249.03,z,z+.24,y,.01+h,'#666f74');
   rect(249-d,249.03,z+w-.24,z+w,y,h,'#595e61');
   west(249-d+.23,z+.239,z+w-.239).curtain(y+.255,h-.465,4,2);
 }
 function hardscape(){
   const beam='#737271',pale='#bcb7ae';
   // The photo places a stepped, angled mosaic on a lawn, not a ball
   // court. The grass islands interleave stone, grey and muted rose bands.
   pave(188.79,249.4,46.02,77.91,.067,'#94a34c',33);
   for(const [l,r,z,Z,c] of [
     [188.63,208.11,57.47,69.34,pale],[194.33,201.11,54.22,72.73,'#bab7af'],
     [211.81,220.33,51.65,71.87,'#cbbcb0'],[204.59,232.29,55.664,68.05,'#b5b4b1'],
     [223.13,239.184,52.273,69.19,'#c6bfb4'],[232.12,249.07,49.67,74.17,'#b2afaa'],
     [198.76,211.98,69.32,72.64,'#9d9795'],[190.92,195.12,58.09,66.48,'#a3a29e'],
     [234.78,241.72,70.7,76.1,pale],[243.84,249.01,46.18,77.98,'#999996']
   ])pave(l,r,z,Z,.076+.0006*(r-188.63),c);
   const strip=(x,X,z,Z,w,h,c)=>M(3,()=>Q([x,h,z],[X,h,Z],[X+w,h,Z],[x+w,h,z],c,1,[0,1,0]));
   strip(209.097,222.15,53.24,71.676,6.42,.12,'#b48d84');
   strip(207.089,213.312,55.67,62.55,1.649,.127,'#737b7b');
   strip(223.65,228.75,60.66,66.43,3.15,.129,'#8d8684');
   strip(221.02,230.77,49.82,58.24,2.58,.12,'#c7bcb3');
   strip(231.27,235.96,59,64,8.52,.127,'#b9988c');
   strip(194.93,194.93,61.37,66.93,7.97,.122,'#cec2b3');
   for(const [x,X,z,Z] of [[190.97,249.07,46.08,47.1],[189.82,248.91,76.51,77.98],[237.16,248.92,70.54,72.71]]){
    pave(x,X,z,Z,.116,'#8d8b86');
   }
   for(const [x,z,d] of [[199.74,72.91,3.274],[213.04,71.434,3.77],[224.31,58,2.124],[230.49,51.42,5.82],[237.13,70.45,4.19]]){
    for(const u of [x+.21,x+d-.474])rect(u,u+.213,z,z+.662,.09,.336,beam,16);
    rect(x,x+d,z-.07,z+.74,.405,.169,'#96928b',22);
    rect(x,x+d,z-.063,z+.718,.57,.036,pale,22);
   }
   for(const [x,z] of [[201.32,51.8],[219.23,50.58],[233.61,72.42],[211.69,73.74]]){
    rect(x-.045,x+.045,z-.043,z+.043,.072,3.49,metal,16);
    rect(x-.12,x+.805,z-.125,z+.125,3.514,.1,'#495153',16);
    rect(x+.123,x+.79,z-.111,z+.114,3.485,.034,'#cdc5af',16);
   }
 }
 function marxWall(){
   // The gold traditional forms and narrow small-cap line are legible
   // in the close view. The inner pattern of the seal stays schematic.
   const centre=82.056;
   const pos=(u,y,d)=>[180.985-d,y,centre+u];
   const normal=[-1,0,0];
   function coin(r,base,col){
    const a=i=>pos(Math.cos(i*Math.PI/18)*r,3.972+Math.sin(i*Math.PI/18)*r,base);
    for(let j=0;j<36;j++)T(pos(0,3.972,base),a(j),a(j+1),col);
   }
   function glyphs(x,y,span,str,c,d){
    const parts={
     A:'063066 1454',B:'06005061625364655606 0353',C:'6150100105165665',
     D:'06004061654606',E:'60000666 0353',F:'600006 0353',H:'0006 0363 6066',
     I:'103050 3036 1656',L:'000666',M:'0600336066',O:'105061655616050110',
     P:'06005061625303',R:'06005061625303 3366',S:'615010010213536465561605',
     T:'0060 3036',U:'000516566560',X:'0066 6006',',':'25352616'
    };
    const step=span/str.length,unit=step*.121,sw=.078*step;
    for(let i=0;i<str.length;i++){
     const u=x+step*i;
     if(str[i]===' ')continue;
     for(const path of parts[str[i]].split(' ')){
      const l=(j,o)=>Number(path[j+o]);
      for(let j=2;j<path.length;j+=2){
       const a=l(j-2,0),b=l(j-2,1),X=l(j,0),Y=l(j,1);
       const r=sw/Math.max(.001,Math.hypot(a-X,b-Y));
       const e=(Y-b)*r,g=(X-a)*r;
       const p=(a,b,k)=>pos(u+a*unit+e*k,y+(3-b)*unit*1.14+g*k,d);
       Q(p(a,b,-1),p(a,b,1),p(X,Y,1),p(X,Y,-1),c,1,normal);
      }
     }
    }
   }
   M(16,()=>{
    coin(.627,.029,'#502623');coin(.603,.04,'#ebdfcd');coin(.559,.051,'#b32d32');
    coin(.453,.064,'#f6ede3');coin(.433,.068,'#be2c32');
    for(let i=0;i<18;i++){
     const u=Math.cos(i*Math.PI/9)*.514,v=3.972+Math.sin(i*Math.PI/9)*.514;
     Q(pos(u-.014,v-.021,.074),pos(u+.014,v-.021,.074),pos(u+.014,v+.021,.074),pos(u-.014,v+.021,.074),'#e0ceca',1,normal);
    }
    for(const k of [-1,1]){
     Q(pos(.071*k,3.822,.077),pos(.35*k,4.081,.077),pos(.35*k,3.952,.077),pos(.059*k,3.712,.077),'#eed6cc',1,normal);
     T(pos(0,3.821,.079),pos(.244*k,4.169,.079),pos(.028*k,4.229,.079),'#f4e9db');
    }
    const draw=window.ShaheDetail?.strokes;
    if(draw)for(const [o,h,c,d] of [[.022,-.037,'#674125',.038],[0,0,'#f9c36b',.079]]){
      draw('馬克思主義學院',(u,v)=>pos(u+o,2.715+v+h,d),8.437,1.061,c,Q);
    }
    glyphs(-4.241,1.851,8.502,'SCHOOL OF MARXISM STUDIES, BUPT','#e6b25b',.067);
   });
 }
 function arcade(){
  // The long west wall wraps a shaded, shallow tunnel open at two
  // separate bays. Preserve a level passage beside the stepped one.
  rect(181,189,46,98,4.136,1.55,nearAsh);
  rect(181.338,188.71,52,95,5.68,.148,'#737272',22);
  lip(181,189,46,98,5.615);
  // Soldier course below the cap, then a narrow shadow gap. The relief
  // is shallow enough not to change the entry's clear width.
  const front=west(181,46,98);
  panel(front,0,5.265,52,.323,'#898680',.038,32);
  panel(front,0,5.57,52,.055,'#494641',.070,16);

  for(const [a,b] of [[46,48.497],[52.918,54.08],[58.859,59.38],[71.359,71.994],[71.972,98.085]]){
    panel(front,a-46,.34,b-a,3.799,'#96918c',.006,32);
  }
  panel(front,0,4.139,52,1.126,'#96918c',.006,32);
  soffit(181,189,46,98,4.123,'#3e3b36');
  for(let z=46;z<98;z+=4.82)rect(181.29,188.79,z,z+.244,3.904,.252,'#565451');
  // Low masonry bays and a continuous panel with the school sign.
  for(const [z,Z] of [[46,48.497],[52.918,54.08],[58.859,59.38],[71.359,71.994],[71.972,98.085]]){
    rect(181,189,z,Z,.062,4.117,nearAsh);
    rect(180.964,181.012,z,Z,.036,.34,'#746e65',22);
  }
  west(185.38,48.522,52.907).curtain(.157,3.785,4,2);
  rect(185.45,189.02,48.485,52.969,.06,4.13,'#554f47');
  for(const [z,Z] of [[54.072,58.875],[59.35,71.373]]){
    for(const yy of [z,Z-.029]){
      rect(181.24,188.792,yy,yy+.032,.161,3.916,'#535150');
    }
    for(const x of [182.66,185.798,187.921])rect(x-.083,x+.067,z+.231,Z-.217,4.091,.044,'#afa79b',16);
  }
  // Three shallow treads are visible from the street. Grade back down
  // under the unpictured side to meet the reconstructed garden level.
  const {toe,head,back,end,left,right,level,base}=passage;
  const z=(left+right)*.5;
  pave(172.814,toe,left-.31,right+.31,base,'#bab6aa');
  steps(toe,z,head,z,right-left,base,level,3);
  rect(head,back,left,right,.041,level-.041,'#a89f91',22);
  for(let i=0;i<11;i++)rect(head+.02,back-.02,left+i*(right-left)/11,left+.022+i*(right-left)/11,level,.008,'#746f67',16);
  for(const q of [left-.16,right+.16]){
    rect(toe-.06,head+.877,q-.142,q+.142,.046,.965,'#a5a198',22);
    rect(toe-.083,head+.93,q-.166,q+.163,1.01,.074,'#beb6aa',22);
  }
  M(3,()=>{
   const p=(x,z,y)=>[x,y,z];
   Q(p(back,left,level),p(end,left,.099),p(end,right,.099),p(back,right,level),'#a29d93',.99,[.052,1,0]);
   for(const a of [left,right])Q(p(back,a,level),p(end,a,.099),p(end,a,.061),p(back,a,.061),'#90887e');
  });
  // The clear bay enters the same court without crossing the steps.
  pave(170.03,201.18,54.088,58.794,.137,'#aca697');
  // Perforated grey blocks alternate with the narrower rose band
  // along the approach. The yellow-grey longitudinal runners are flush.
  pave(163.7,174.6,21.79,101.12,.071,'#b9b3a7',39);
  pave(168.27,170.25,21.79,101.12,.082,'#b4897d',39);
  pave(173.474,180.966,47.18,49.28,.095,'#aaa49d');
  pave(174.041,180.947,72.195,97.97,.082,'#889946',33);
  pave(174.02,177.476,77.347,99.97,.091,'#b9b3a7',39);
  pave(174.024,177.482,75.984,77.347,.091,'#b4897d',39);
  for(const x of [163.74,168.238,170.246,174.026])pave(x,x+.093,21.79,101.12,.096,'#d1cab9',16);
  for(const z of [75.943,77.314])pave(174.04,177.495,z,z+.078,.097,'#d1cbbb',16);
  for(const z of [45.43,52.911,58.815,72.72,81.18,91.37,98.74]){
    const offset=z>77?3.267:0;
    rect(174.50+offset,174.733+offset,z,z+.247,.079,.741,'#777e80',16);
    rect(174.54+offset,174.72+offset,z+.049,z+.224,.815,.103,'#cfccbc',16);
    rect(174.491+offset,174.749+offset,z-.014,z+.258,.914,.045,'#939591',16);
  }
  // Recede the lamps into the planting strip, not into the main path.
  for(const z of [49.118,101.154]){
   rect(175.179,175.307,z-.063,z+.061,.078,5.671,'#555b5b',16);
   rect(174.219,175.347,z-.088,z+.094,5.69,.094,'#696f6b',16);
   rect(174.148,174.904,z-.134,z+.142,5.594,.097,'#bbbcbc',16);
  }
  for(const [x,z,s] of [[175.917,40.69,1.35],[176.679,46.124,1.106],[161.472,78.62,1.198],[161.384,97.919,1.294]])plant(x,z,s);
  marxWall();
 }
 if(k==='s'){
   rect(187.18,264,22,46,0,25,ash);
   rect(181,187.202,22,26.1,0,25,ash);
   rect(181,187.201,43.24,46,0,25,ash);
   rect(181,187.21,26.053,43.341,0,4.66,nearAsh);
   rect(181,187.221,26.053,43.341,22.83,2.17,ash);
   const f=west(187.18,25.94,43.36);
   panel(f,0,4.52,17.42,18.58,'#252b2e');
   // Wide black slots between horizontal masonry sills, with the
   // staircase set back so another flight stays visible in profile.
   for(let i=0;i<4;i++){
    const y=4.661+i*4.62;
    rect(181,187.207,26.03,43.442,y,.985,ash);
    rect(181.032,182.397,26.12,43.4,y+.966,.121,'#6d7374',16);
    soffit(181,187.18,26.04,43.38,y-.006);
    const z=i%2?40.95:28.18,Z=69.2-z;
    M(16,()=>{
      Q([182.17,y+.223,z],[182.17,y+4.843,Z],[182.17,y+5.61,Z],[182.17,y+.99,z],'#545957',.81,[-1,0,0]);
      Q([182.16,y+.98,z],[182.16,y+5.59,Z],[182.16,y+5.674,Z],[182.16,y+1.062,z],'#828884',1,[-1,0,0]);
    });
   }
   lip(181,264,22,46,25);
   // The Hongyan-facing elevation is an extrapolation, without
   // reproducing the former invented mid-façade random balconies.
   courtBays(north(22,181,264),26,5,4.929,{skip:(i,j)=>j===0&&i>=15&&i<=18});
   // In the west entrance photo two thin lights flank the recessed
   // group. The lintel and deep sun-side reveal are visible even at
   // low sun. Keep the regular bays behind this first group.
   courtBays(south(46,197.33,249),15,5,4.944);
   const g=south(46,181,197.34);
   for(let j=1;j<5;j++){
    const y=5.665+(j-1)*4.944;
    for(const u of [2.392,4.628,12.513,14.79]){
      const w=u>9?1.386:1.041;
      panel(g,u-.052,y-.052,w+.104,3.367,'#474748',.064);
      panel(g,u,y,w,3.274,'#26333a',.071);
      panel(g,u+.077,y+.091,w-.151,3.079,'#536370',.102,21);
      panel(g,u+.055,y+2.078,w-.117,.116,'#29373e',.128);
      panel(g,u-.061,y-.093,w+.103,.092,'#aca69e',.134);
    }
    const left=6.46,right=11.881;
    panel(g,left-.126,y-.198,right-left+.271,3.68,'#424442',.119);
    south(46.133,181+left,181+right).curtain(y+.189,2.991,6,1);
    rect(181+left-.142,181+left,46,46.413,y-.1,3.549,'#736d64');
    rect(181+right,181+right+.109,46,46.409,y-.1,3.549,'#5b584f');
    rect(181+left-.132,181+right+.171,46,46.421,y-.1,.233,'#9a9388');
    rect(181+left-.14,181+right+.142,46,46.396,y+3.321,.159,'#736d63');
    panel(g,left,y+2.171,right-left,.137,'#21282c',.216);
    for(let i=0;i<5;i++)panel(g,left+.186+i*1.092,y+.224,.183,1.831,'#809295',.211,21);
   }
   glazing(east(264,22,46),7,0,5,4.95);
   north(21.851,204.02,216.88).curtain(.092,4.245,7);
   rect(203,217,19.4,22,4.28,.38,'#979b9a');
   for(const x of [203.09,216.41])rect(x,x+.39,19.482,22,.024,4.292,'#a2a197');
   pave(202.92,217.15,15.76,22,.075,'#b7b5af');
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)pave(201.75+i*11.5,212.25+i*11.5,24+j*11,33+j*11,25.19,'#737c5f',16);
   hardscape();
   arcade();
 }else if(k==='h'||k==='e'){
   const z=k==='h'?46:78,Z=k==='h'?78:151;
   const x=k==='h'?249:251;
   rect(x,265,z,Z,0,25,ash);
   lip(x,265,z,Z,25);
   const f=east(265,z,Z);glazing(f,k==='h'?10:25,0,5,4.95);
   const az=k==='h'?61:122;
   east(265.26,az-3.4,az+3.4).curtain(.34,23.14,5,10);
   if(k==='h'){
    const h=west(249,46,78);
    courtBays(h,11,5,4.93,{skip:(i,j)=>j===0&&i<5||j===3&&i===2||j===4&&i===7});
    courtBox(50.02,15.329,6.4,3.607,1.012);
    courtBox(66.674,20.153,4.379,3.665,.936);
    rect(244.861,249.06,48.536,61.014,4.085,.755,'#aaa9a3',22);
    for(const a of [48.551,60.189])rect(244.879,249,a,a+.715,.09,4.001,'#92918e',22);
    west(248.91,49.172,60.127).curtain(.102,3.92,7);
    soffit(244.891,249,48.893,60.208,4.059);
    for(const d of [52.44,54.263,56.15])rect(248.774,248.878,d,d+.053,.122,2.787,'#73807e',16);
   }else glazing(west(251,98,131),10,.1,5,4.94);
 }else if(k==='m'){
   rect(190.59,251,78,98,0,21.4,ash);
   rect(186.998,190.615,78,98,0,5.76,ash);
   rect(186.997,190.612,81.016,98,5.68,15.72,'#6f7477');
   // Set the glass behind a cap so the bright corner reads obliquely.
   rect(184.622,186.997,78.016,81.012,11.422,3.927,'#62635f');
   rect(184.55,185.212,84.24,91.368,10.983,1.101,'#696b6b');
   rect(184.534,185.217,84.212,91.371,12.081,.086,'#888985',16);
   const glint=(face,u,y,w,h,n)=>{
    const pitch=w/n;
    panel(face,u,y,w,h,'#303536',.042);
    for(let i=0;i<n;i++)panel(face,u+i*pitch+.044,y+.076,pitch-.091,h-.144,S('#859eab',.846+.18*N(i,w)),.087,21);
   };
   glint(west(184.619,78.025,81.012),0,6.620,2.987,3.742,2);
   rect(184.621,186.993,78.015,78.303,5.709,.909,'#696b69');
   lip(186.994,251,78,98,21.4);
   courtBays(north(78,190.59,249),19,4,5.223,{ratio:.587});
   courtBays(south(98,196,251),16,4,5.208);
   // The set-back, glazed corner and balcony edge sit over the
   // gallery, not directly on top of the lettering.
   rect(184.626,190.604,78,95.87,20.206,1.192,'#6a6e70');
   rect(184.62,187.03,91.34,98,5.684,15.712,'#656361');
   for(let j=0;j<3;j++){
    const y=5.74+j*4.826;
    rect(184.6,190.639,78,91.393,y,.841,'#6e7276');
    rect(184.572,186.203,78,91.39,y+.816,.106,metal,16);
    soffit(184.61,190.596,78,91.38,y-.011);
    const fx=j===1?186.672:186.89;
    if(j===0){
      glint(south(81.054,184.624,fx+.08),0,y+.873,fx+.08-184.624,3.741,2);
      rect(184.612,184.715,80.981,81.139,y+.879,3.753,'#404b50',16);
      rect(184.551,184.647,78,81.039,y+.804,.067,'#414541',16);
    }
    if(j===0)glint(west(fx,81.014,90.811),0,y+.873,9.797,3.741,5);
    else{
     west(fx,78.224,90.811).curtain(y+.873,3.741,6,1);
     if(j===1)rect(184.592,186.975,78.115,79.506,y+.856,3.869,'#565b5e');
    }
    north(78.167,fx-.038,190.62).curtain(y+.873,3.742,3,1);
    rect(185.205,187.023,90.64,91.153,y+.81,4.12,'#5f6267');
   }
   rect(186,196,98,106,0,21.4,'#71777a');
   rect(186,196,106,131,18.84,2.56,ash);
   rect(186,196,106,131,4.45,.57,ash);
   rect(186,186.35,106,131,5.02,.85,ash);
   // Photo 3: dark lateral openings either side of grey inclined
   // panels. Preserve the old lower cross-axis to the second court.
   rect(195.41,195.98,106.01,130.98,5.008,13.976,'#293036',16);
   for(let i=0;i<3;i++){
    const z=i%2?127:111,Z=i%2?111:127;
    const y=5+i*4.42;
    const p=(t,h)=>[186.853,h,t];
    M(32,()=>Q(p(z,y-.47),p(Z,y+3.95),p(Z,y+5.355),p(z,y+.935),'#686e72',.88,[-1,0,0]));
    Q(p(z,y),p(Z,y+4.42),[190.9,y+4.42,Z],[190.9,y,z],stone);
    rect(186.817,195.47,Z-3.87,Z+3.87,y+4.01,.906,'#747777');
   }
 }
 return true;
}
// Footprints of the supplemental gallery paving. Suppress tufts that
// would otherwise be seeded along generic road edges under the walk.
build.paving=(x,z)=>x>163.23&&x<249.91&&z>20.96&&z<102.06&&
 ((x<177.9&&z<102.06)||(z>45.41&&z<78.51));
build.blocks=(b,x,z)=>{
 if(b.yanxi)return window.BuptShahePhoto?.yanxiSolid?.(b,x,z);
 if(b.academy)return academyBlock(b,x,z);
 const inside=(L,R,A,D)=>x>L-.39&&x<R+.39&&z>A-.39&&z<D+.39;
 switch(key(b)){
 case 'u':return b.part===1?inside(23,127.5,16,45):b.part===3?inside(23,127.5,75,104):b.part===2?inside(58.9,89.2,49.9,70.1):inside(111,127.5,45,56.9)||inside(111,127.5,63.1,75);
 case 'p':return inside(-133,-85,21,95)||inside(-85,-23,21,48)||inside(-75,-45,48,80)||inside(-85,-67,48,94.83)||inside(-88.5,-85,90.6,94.8)||inside(-75.45,-49.71,79,98.68)||inside(-49.71,-43,79,86.2)
  ||inside(-112.68,-110.41,95,95.91)||inside(-112.08,-103.46,99.13,99.54)||inside(-111.68,-94.1,100.96,104.43)
  ||inside(-93.9,-88.32,95,104.17)||inside(-97.94,-94.09,97.18,103.98)||inside(-85,-82,98.2,98.57)||inside(-80.9,-75.73,98.2,98.57)||(x>=-45&&z>47&&((x+67)/44.5)**2+((z-47)/48.5)**2<1);
 case 's':return inside(181,264,22,46)||inside(181,189,46,54.067)||inside(181,189,58.859,59.38)||inside(181,189,71.359,98.085)
   ||inside(180.35,182.458,59.182,59.478)||inside(180.35,182.458,71.233,71.532)
   ||inside(203.09,203.48,19.482,22)||inside(216.41,216.8,19.482,22);
 case 'h':return inside(249,265,46,78)||inside(244.879,249,48.551,49.266)||inside(244.879,249,60.189,60.904);
 case 'm':return inside(187,251,78,98)||inside(186,196,98,106);
 case 'e':return inside(251,265,78,151);
 default:return undefined;
 }
};
build.stepHeight=stepHeight;
window.BuptShaheTeachingDetail=build;
})();
