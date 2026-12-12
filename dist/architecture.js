/* Street elevations inferred from the primary views in building-audit.js.
   Names key the hand-built meshes; unrecognized blocks retain their explicitly approximate massing. */
(() => {
'use strict';
const glass='#496678', dark='#283e47', frame='#dbdcd5', red='#95624f', tan='#c7b59b', pale='#cbc9c0', TAU=2*Math.PI;
function layer(B,x,z,w,d,y,h,c){B(x,y,z,w,h,d,c)}
function plane(Q,x,z,u,wide,y,h,facing,c){
 const [a,b,c1,d]=facing==='west'||facing==='east'?[[x,y,z+u-wide/2],[x,y,z+u+wide/2],[x,y+h,z+u+wide/2],[x,y+h,z+u-wide/2]]:[[x+u-wide/2,y,z],[x+u+wide/2,y,z],[x+u+wide/2,y+h,z],[x+u-wide/2,y+h,z]];
 Q(a,b,c1,d,c,1,facing==='west'?[-1,0,0]:facing==='east'?[1,0,0]:facing==='north'?[0,0,-1]:[0,0,1]);
}
function belt(Q,x,z,u,span,y,h,n,side,color=glass){
 plane(Q,x,z,u,span,y,h,side,dark);
 const da=side==='west'?-.027:side==='east'?.027:0,db=side==='north'?-.027:side==='south'?.027:0;
 for(let i=0;i<n;i++){
  const s=span/n,v=u-span/2+(i+.5)*s;
  plane(Q,x+da,z+db,v,s*.94,y+.08,h-.17,side,color);
  plane(Q,x+da*2,z+db*2,v+s*.13,.069,y+.10,h*.83,side,'#acbfc0');
 }
}
function cap(T,P,Y,col,cx,cz){for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];T([cx,Y,cz],[a[0],Y,a[1]],[b[0],Y,b[1]],col)}}
function poly(Q,P,lo,hi,col){for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];Q([a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],hi,b[1]],[a[0],hi,a[1]],col,.90+.11*Math.sin(i*.47))}}
function cylinder(Q,T,x,z,r,y,h,c){
 const P=Array.from({length:12},(_,i)=>[x+r*Math.cos(i*TAU/12),z+r*Math.sin(i*TAU/12)]);
 poly(Q,P,y,y+h,c);cap(T,P,y+h,c,x,z);
}
function shaheLibrary(b,{box:B,flat:F,quad:Q,tri:T,shade:S,noise:N}){
 const {x,z,w,d}=b, h=24, rx=w*.425,rz=d*.421;
 // Round western side; right side terminates in a straight edge beyond its curve.
 const n=72;
 const pt=(i,k,y)=>{
  // Three quarters of an oval, then the two straight sides of the open SE quadrant.
  if(i===72)return [x,y,z];
  const a=Math.PI/2+1.5*Math.PI*i/71;
  return [x+rx*k*Math.cos(a),y,z+rz*k*Math.sin(a)];
 };
 const shape=(k=1,y=0)=>Array.from({length:n+1},(_,i)=>pt(i,k,y));
 const roofAt=(i,k,y)=>i===72?[x+rx*.70*k,y,z+rz*.74*k]:pt(i,k,y);
 const floor=4.3,roof=23.1;
 // Corner stair is a separate exterior volume, not a tiny stair across a solid rectangle.
 const L=x-w*.49,R=x+w*.49, A=z-d*.49,Z=z+d*.49;
 B((L+x+w*.25)*.5,0,(A+z+d*.15)*.5,x+w*.25-L,floor,z+d*.15-A,red);
 B(x-w*.145,0,(Z+z+d*.15)*.5,w*.69,floor-.18,Z-z-d*.15,red);
 B(x+w*.355,0,z-d*.13,w*.27,floor,d*.67,'#9d6651');
 const arc=(j,y,r)=>{const a=.16+j*1.24/28;return [x+14+r*Math.cos(a),y,z+7+r*Math.sin(a)]};
 for(let j=0;j<28;j++)for(let k=0;k<14;k++){
  const y=.15+k*.256,r=33.2-k*.57;
  Q(arc(j,y,r),arc(j+1,y,r),arc(j+1,y,r-.57),arc(j,y,r-.57),S('#aeaaa0',.96+.075*N(k,j)));
  Q(arc(j,y-.246,r),arc(j+1,y-.246,r),arc(j+1,y,r),arc(j,y,r),'#827e74');
 }
 const under=shape(1.02,floor), eave=Array.from({length:n+1},(_,i)=>roofAt(i,1.12,roof));
 const ft=under.map(v=>[v[0],v[2]]);
 cap(T,ft,floor,'#a79e8b',x,z);
 for(let j=0;j<under.length;j++){
  const i=(j+1)%under.length;
  for(let f=0;f<4;f++){
   const yy=floor+f*4.52, Y=yy+4.52, a=pt(j,1,yy),b=pt(i,1,yy);
   const tint=S(['#7899a5','#7899a7','#7194a5','#6e8f9f'][f],.86+.20*N(j,f)+.08*Math.sin(j*.17));
   Q(a,b,[b[0],Y,b[2]],[a[0],Y,a[2]],tint);
   Q([a[0],Y-.34,a[2]],[b[0],Y-.34,b[2]],[b[0],Y+.029,b[2]],[a[0],Y+.029,a[2]],'#435e6e');
   const u=.037, X=a[0]+(b[0]-a[0])*u,Z1=a[2]+(b[2]-a[2])*u;
   Q(a,[X,yy,Z1],[X,Y-.34,Z1],[a[0],Y-.34,a[2]],'#b4c2c3');
  }
  const a=eave[j],b=eave[i];
  Q(a,b,[b[0],h,b[2]],[a[0],h,a[2]],j%3?'#9c9f9a':'#a8aba4');
  const k=pt(j,.996,roof-.05),l=pt(i,.996,roof-.05);
  Q(a,b,l,k,'#666d68');
  if(j%4===0){
   const a=shape(1.045,floor)[j]; if(j<25||j>66)cylinder(Q,T,a[0],a[2],.33,floor,roof-floor-.13,'#dde0d8');
  }
 }
 cap(T,eave.map(s=>[s[0],s[2]]),h,'#9a9f99',x,z);
 for(let j=0;j<7;j++){
  const a=.1+j*.212, X=x+rx*1.07*Math.cos(a), Z1=z+rz*1.07*Math.sin(a);
  cylinder(Q,T,X,Z1,.44,floor-.34,roof-floor+.24,'#e5e5dc');
  const b=.1+(j+1)*.212;
  const P=(q,y)=>[x+rx*1.12*Math.cos(q),y,z+rz*1.12*Math.sin(q)];
  Q(P(a,roof-.40),P(b,roof-.40),P(b,h),P(a,h),'#b1b2ab');
  T([x,roof-.39,z],P(a,roof-.39),P(b,roof-.39),'#7e837c');
  T([x,h,z],P(a,h),P(b,h),'#a0a29d');
 }
 // Red-brick low wall has silver corner signage; the main approach is open to the terrace.
 for(let i=-8;i<=5;i++)belt(Q,x,Z+.054,i*3.5,2.40,1.04,2.13,2,'south','#52707a');
 B(x+w*.20,floor-.13,z+d*.32,w*.22,.19,d*.15,'#b3aca1');
 for(let j=1;j<12;j++)B(x+w*.05+j*.87,floor,z+d*.386,.065,.89,.07,'#aab3b1');
}
function haidianLibrary(b,{box:B,flat:F,quad:Q,tri:T,shade:S}){
 const {x,z,w,d}=b,h=b.h,front=x-w/2;
 B(x,0,z,w,h*.87,d,'#b6a185');
 B(x+w*.06,h*.87,z,w*.72,h*.13,d*.79,'#bfb2a0');
 for(let j=0;j<5;j++){
  const y=3.1+j*(h-3.9)/5;
  for(const side of [-1,1]){
   belt(Q,front-.056,z,side*d*.274,d*.329,y,1.46,10,'west','#7396a7');
   belt(Q,x,z+side*(d*.50+.037),0,w*.86,y,1.51,20,side<0?'north':'south','#577786');
  }
  B(front-.095,y-0.28,z,.24,.36,d+.11,'#e0dccb');
 }
 B(front-.56,0,z-.04,2.78,h*.84,d*.238,'#456775');
 belt(Q,front-1.972,z,0,d*.226,1.15,h*.84-1.28,7,'west','#415f78');
 for(const e of [-1,1]){
  const X=front-2.02+e*.155,r=d*.108;
  for(let j=0;j<30;j++){
   const a=j*Math.PI/30,c=(j+1)*Math.PI/30;
   const p=(t,rad)=>[X,h*.82+rad*.72*Math.sin(t),z+rad*Math.cos(t)];
   Q(p(a,r),p(c,r),p(c,r+.27),p(a,r+.27),'#ece5d7');
   if(e===1)T([X+.20,h*.82,z],p(a,r-.018),p(c,r-.018),'#58778a');
  }
  B(front-.84,.12,z+e*d*.177,2.50,2.55,1.13,'#ded6c3');
  B(front-1.36,.10,z+e*d*.27,2.59,2.61,1.14,'#ded6c3');
 }
 B(front-1.1,2.81,z,5.9,.23,d*.62,'#e3dfd0');
 for(let j=0;j<4;j++)B(front-2.37-j*.38,.04,z,3.5+j*.44,.46-j*.110,d*.73+j*.85,'#a8a398');
}
function haidianTeaching(b,{box:B,quad:Q,flat:F,noise:N},three){
 const {x,z,w,d,h}=b,s=three?-1:1,which=three?'north':'south',Z=z+s*d/2, yMax=three?h*.76:h;
 B(x,0,z,w,yMax,d,'#bba98d');
 if(three){
  B(x+w*.105,yMax*.69,z+d*.235,w*.69,h-yMax*.69,d*.55,'#c0bfb1');
  for(let j=0;j<4;j++)belt(Q,x,z+d*.043,w*.105,w*.63,yMax*.72+j*2.44,1.42,14,'north','#617a88');
  B(x+w*.107,h-.13,z+d*.235,w*.76,.36,d*.68,'#bdc2bb');
 }
 const face=(u,a,y,H,c)=>plane(Q,x,Z+s*.071,u,a,y,H,which,c);
 const mid=w*(three?.31:.24);
 // Separate projecting entry frame and nine small attic recesses, with unconnected wing glazing.
 B(x,.08,Z+s*.81,mid+1.2,yMax+.78,1.87,'#d7d0be');
 B(x,.19,Z+s*1.62,mid*.96,yMax-1.13,.27,'#b4a58e');
 for(let q=0;q<4;q++){
  const y=3.9+(yMax-5.4)/4*q;
  for(const k of [-1,0,1])belt(Q,x,Z+s*1.81,k*mid*.31,mid*.288,y,(yMax-6)*.15,3,which,three?'#547788':'#6d8991');
  for(const k of [-1,1])belt(Q,x,Z+s*.10,k*w*.332,w*.292,y,1.67,12,which,'#607b86');
 }
 for(let i=-4;i<=4;i++)plane(Q,x,Z+s*1.79,i*mid*.103,mid*.077,yMax-1.11,.58,which,'#756f61');
 for(let k=-1;k<=1;k++)belt(Q,x,Z+s*1.81,k*mid*.27,mid*.247,.35,2.52,3,which,'#334956');
 B(x,2.96,Z+s*2.59,mid*.87,.26,2.8,'#e1ddcc');
 for(const j of [-1,1]){
  B(x+j*mid*.52,.02,Z+s*1.58,.52,yMax+.72,.4,'#e8e6d8');
  if(!three)for(let k=0;k<24;k++){const at=x+j*(mid*.61+k*.68),v=.94+N(k,4)*1.93;B(at,.08,Z+s*.18,.86,v,.42,['#555d35','#5a6942','#617448'][k%3]);}
 }
 const outside=Z+s*4;
 F(x,.056,outside,mid+4,4.8,'#ada598');
 for(const k of [-1,1])F(x+k*mid*.41,.062,outside,.12,4.7,'#5a5953');
}
function shahePublic(b,{box:B,quad:Q,tri:T,shade:S,noise:N}){
 const {x,z,w,d,h,name}=b,east=true;
 const X=x+(east?1:-1)*w*.38,Z=z+d*.5;
 B(x,0,z-d*.13,w,h,d*.68,'#a47c67');
 B(x-w*.37,0,z+d*.28,w*.26,h,d*.47,'#9a715e');
 const inner=x+w*.12,depth=z+d*.29;
 B(x+w*.09,h-2.16,z+d*.29,w*.82,2.10,d*.46,'#b6a997');
 for(let i=0;i<12;i++)B(x-w*.31+i*w*.054,h-2.49,depth,.18,.54,d*.44,'#77786b');
 for(const k of [-1,1])B(x+k*w*.34,.02,depth,.84,h-2.10,.84,'#b1a699');
 for(let j=0;j<8;j++)B(inner,.052+j*.146,Z+.44-j*.52,w*.66,.146,3.15,'#a09d91');
 for(let i=0;i<6;i++)belt(Q,x,Z+.021,-w*.43+i*w*.13,w*.096,3.02,h*.28,2,'south','#466773');
 if(east){
  const pts=[];
  for(let k=0;k<=24;k++){
   const a=k*Math.PI/48;pts.push([X-w*.217+w*.29*Math.cos(a),Z-d*.18+d*.19*Math.sin(a)]);
  }
  poly(Q,pts,3.0,h-2.18,'#8c7163');
  for(let i=0;i<pts.length-1;i++){
   const a=pts[i],b=pts[i+1];
   Q([a[0],4.2,a[1]+.04],[b[0],4.2,b[1]+.04],[b[0],11.7,b[1]+.04],[a[0],11.7,a[1]+.04],S('#507685',.84+.2*N(i,4)));
  }
 }
}
function shaheCentre(b,{box:B,quad:Q}){
 const {x,z,w,d,h}=b;
 B(x,0,z,w,10.7,d,'#945944');
 for(let i=0;i<3;i++)belt(Q,x-w*.501,z,0,d*.843,1.39+i*3.1,1.86,16,'west','#5d777c');
 B(x-w*.09,9.2,z+d*.06,w*1.24,7.8,d*.75,'#a0a6a6');
 belt(Q,x-w*.718,z+d*.06,0,d*.727,10.31,5.7,20,'west','#334d57');
 belt(Q,x,z+d*.439,0,w*1.04,10.31,5.7,17,'south','#324750');
 for(let i=0;i<12;i++)B(x-w*.58,1.3+i*.42,z-d*.42+i*1.85,2.25,.41,1.86,'#b0b0a3');
}
function shaheLabs(b,{box:B,quad:Q,flat:F},part){
 const {x,z,w,d,h}=b;
 const west=x-w*.50,east=x+w*.50;
 const n=part===1||part===3?4:5;
 const step=part===1||part===3;
 for(let f=0;f<n;f++){
  const A=step?west+f*(w*.07):west, span=east-A;
  B((A+east)*.5,f*3.65,z,span,3.64,d,'#9d6d5a');
  B((A+east)*.5,f*3.65+3.46,z,span+.25,.19,d+.13,'#c1aa98');
  for(const e of [-1,1])belt(Q,(A+east)*.5,z+e*(d*.5+.035),0,span*.89,1.0+f*3.65,1.68,Math.floor(span/2.4),e<0?'north':'south','#4e6773');
  if(step&&f>0)F(A-w*.031,f*3.65+.009,z,w*.06,d*.87,'#626c47');
 }
}
function campusGym(b,{box:B,quad:Q,tri:T}){
 const {x,z,w,d,h}=b, side=z-d*.50,south=z+d*.50;
 B(x,0,z,w,h*.55,d,'#b5b6ad');
 for(let j=0;j<16;j++){
  const u=x-w*.50+(j+.5)*w/16;
  belt(Q,x,side-.07,u-x,w*.045,h*.12,h*.28,2,'north','#526a72');
 }
 const P=(f,z)=>[x+f*w*.5,h*(1-.25*Math.abs(f)),z];
 for(let j=0;j<12;j++){
  const Z=side+j*d/11;
  for(const e of [-1,1]){
   const P0=P(e,Z),P1=P(0,Z);
   Q([P0[0],P0[1]-.31,Z],[P1[0],P1[1]-.31,Z],[P1[0],P1[1]+.03,Z],[P0[0],P0[1]+.03,Z],'#d7dbd5');
   const R=x+e*w*.49;
   Q([R-.12,.15,Z],[R+.13,.15,Z],[R-e*1.8,h*.73,Z+1.8],[R-e*2.08,h*.73,Z+1.8],'#e0e0d7');
   Q([R-.12,.15,Z],[R+.13,.15,Z],[R-e*1.8,h*.73,Z-1.8],[R-e*2.08,h*.73,Z-1.8],'#d3d6cc');
  }
 }
 for(const e of [-1,1])Q(P(e,side),P(0,side),P(0,south),P(e,south),'#a6ada9');
}
function teachTwo(b,{box:B,quad:Q,flat:F}){
 const {x,z,w,d,h}=b,Z=z-d*.50;
 B(x,0,z,w,h,d,'#c2b39b');
 for(let i=0;i<4;i++)for(const s of [-1,1])belt(Q,x,Z-.045,s*w*.29,w*.34,3.92+i*2.65,1.62,10,'north','#576f78');
 belt(Q,x,Z-.095,0,w*.29,1.10,2.49,9,'north','#3b5157');
 B(x,3.62,Z-1.97,w*.46,.46,4.2,'#bfbbae');
 for(const a of [-.43,-.18,.18,.43])B(x+a*(w*.41),.98,Z-3.15,.17,2.8,.17,'#d9d6ca');
 for(let j=0;j<6;j++)B(x,.022+j*.163,Z-5.4+j*.32,w*.43,.164,1.31,'#a19d91');
 for(const e of [-1,1])B(x+e*w*.234,.02,Z-3.18,.48,.64,4.38,'#908a79');
}
function hall(b,{box:B,quad:Q,tri:T},type){
 const {x,z,w,d,h}=b;
 const hall=type==='science';
 const lo=hall?'#c8b998':'#976354';
 B(x,0,z,w*.94,h*.77,d*.92,lo);
 if(hall){
  for(let i=0;i<3;i++)B(x-w*.12,h*(.65+.11*i),z-d*.12,w*(.71-.13*i),h*.124,d*(.77-.17*i),'#d4c8af');
  for(let j=-4;j<=5;j++)belt(Q,x,z-d*.462,j*w*.076,w*.049,2.85,h*.46,2,'north','#667879');
  B(x-w*.258,2.85,z-d*.48,w*.48,.54,3.68,'#e6dfcb');
  belt(Q,x,z-d*.47,-w*.27,w*.29,.56,2.19,10,'north','#334f62');
  for(let n=0;n<4;n++)B(x-w*.23,n*.14,z-d*.55+n*.39,w*.49-.4*n,.14,2.4,'#b8b1a2');
 }else{
  for(let i=0;i<3;i++)belt(Q,x-w*.471,z,d*.18,d*.5,1.11+i*2.54,1.77,9,'west','#456273');
  const radius=d*.30,cx=x-w*.44,cz=z-d*.23,n=32;
  const p=(j,y,s=1)=>[cx+radius*s*Math.cos(j*TAU/n),y,cz+radius*s*Math.sin(j*TAU/n)];
  for(let j=0;j<n;j++){
   const r=j+1;
   Q(p(j,.43),p(r,.43),p(r,h*.81),p(j,h*.81),'#658591',.85+.12*Math.sin(j*.36));
   for(const y of [h*.39,h*.80])Q(p(j,y,1.025),p(r,y,1.025),p(r,y+.15,1.025),p(j,y+.15,1.025),'#e1e3da');
   T([cx,h*.83,cz],p(j,h*.83,1.03),p(r,h*.83,1.03),'#d2d1c7');
   if(j>7&&j<25)for(let k=0;k<4;k++)Q(p(j,k*.13,1.32-k*.07),p(r,k*.13,1.32-k*.07),p(r,k*.13,1.25-k*.07),p(j,k*.13,1.25-k*.07),'#aaa69a');
  }
 }
}
window.BuptArchitecture=function(site,b,api){
 const n=b.name;
 if(site==='shahe'){
  if(n==='沙河校区图书馆'){shaheLibrary(b,api);return true}
  if(n==='公共教学楼'){shahePublic(b,api);return true}
  if(n==='学生活动中心'){shaheCentre(b,api);return true}
  if(b.auditPart==='labs'){shaheLabs(b,api,b.part);return true}
 }else{
  if(n==='图书馆'){haidianLibrary(b,api);return true}
  if(n==='教二楼'){teachTwo(b,api);return true}
  if(n==='体育馆'){campusGym(b,api);return true}
  if(n==='教三楼'||n==='教四楼'){haidianTeaching(b,api,n==='教三楼');return true}
  if(n==='科学会堂'||n==='学生活动中心'){hall(b,api,n==='科学会堂'?'science':'centre');return true}
 }
 return false;
};
})();
