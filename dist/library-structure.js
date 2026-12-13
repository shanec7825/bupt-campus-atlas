/*
 * Library geometry. All primary sources below were inspected as images.
 *
 * Shahe 4.2: https://tuijb.lsnu.edu.cn/info/1069/1476.htm
 *  /__local/9/91/09/B959D3E3AC51557AF2C133A0A24_A458EF1F_1B7EC.jpg (plan)
 *  /__local/9/57/5C/8DC4FBC8A4E6F22DB970126B145_1E545999_19637.jpg (cutaway)
 * Built: https://zsb.bupt.edu.cn/info/1044/1694.htm and
 *        https://dmxcute.fun/images/tushuguan.png (opposite face).
 * Haidian: https://vi.bupt.edu.cn/info/1092/1036.htm (both line plates)
 *          https://vi.bupt.edu.cn/info/1102/1061.htm (built).
 * The drawn layout, public elevations and photos are constraints, not a survey.
 * Trim, planting, unseen sides and precise roof finishes are reconstructions.
 */
(() => {
'use strict';
const PI=Math.PI,deg=PI/180, cos=Math.cos,sin=Math.sin;
const pale='#d6d5cd',brick='#974f3d',brick2='#894837',trim='#c2bab0',rail='#7d888d';
const silver='#b8c4c6';
// Original atlas lettering, drawn as strokes rather than text sprites.
const letters={
  '北':['3.8,.8 3.8,9.7','.54,4.4 3.66,4.2','.6,8.4 3.7,6.9','6.2,.75 6.06,8.5 6.43,9 8.56,9 9.3,8.4 9.4,6.96','9.45,3.15 6.17,5'],
  '京':['4.4,.4 5.28,1.75','.6,2.1 9.5,1.96','2.4,3.49 2.4,5.88','2.5,3.44 7.7,3.32 7.65,5.67 2.55,5.73','5.1,5.81 5,9.23 4.58,9.46 3.28,9.12','2.85,6.81 1,8.75','7.12,6.64 9.02,8.65'],
  '邮':['.8,2.89 .8,9','.87,2.9 5.05,2.86 5,8.54 .86,8.54','1,5.7 4.92,5.63','3,.6 2.9,8.41','6.55,1.14 6.47,9.78','6.64,1.16 9.4,1.04 8.04,4.39 9.3,5.91 9.2,7.5 8.3,7.85 7.53,7.6'],
  '电':['1.26,2.18 1.18,7.33','1.31,2.28 8.57,2.07 8.45,6.86 1.2,7','1.41,4.6 8.55,4.47','4.87,.43 4.78,8.37 5.1,9.21 8.79,9.17 9.32,8.52 9.46,7.67'],
  '大':['.65,3.9 9.38,3.48','5,.46 4.68,4.22 4,6.16 2.69,7.78 .65,9.4','5.23,3.7 6.02,5.63 7.24,7.46 9.57,9.12'],
  '学':['1.87,.75 3.02,2.4','4.36,.46 5.17,2.09','8.21,.46 6.91,2.71','1.21,2.79 .73,4.82','1.26,2.98 9.16,2.79 8.75,4.35','2.72,4.42 7.18,4.28 5.25,5.96 5.2,8.9 4.7,9.45 3.53,9.14','.51,6.82 9.66,6.62'],
  '图': ['1,1 1,9.7','1,1 9,1 9,9.7 8,9.2','1,9 9,9','4.5,1.5 2.7,4','3.9,2.6 6.8,2.6 5.6,4.3 2.3,6.2','3.4,3.4 5.6,4.8 7.9,5.8','4.5,5.6 5.9,6.4','3.6,6.8 6.1,8'],
  '书':['1.8,2.5 7.2,2.2 6.9,5','0.5,5.4 9.2,5 8.9,8 8.3,8.7 7,8.4','4.4,.3 4.3,9.9','8.1,1.2 9.4,2.2'],
  '馆':['2,.5 .4,4.5','1.4,2.5 3.6,2.3 3,3.8','2.1,4 2,9 3.7,7.6','6.3,.4 6.9,1.7','4.3,1.6 4,3','4.2,1.9 9.4,1.8 9,3','5,3.3 5,9.6','5,3.5 8.5,3.3 8.4,5.4 5,5.4','5,6.6 8.8,6.6 8.8,9.7','5,9.1 8.8,9.1'],
 '沙':['.7,1.2 2.2,2.2','.3,4 2,4.9','.5,9.4 2.8,6.5','4.5,2.5 3.3,5.9','6.1,.5 6.1,6.2','7.6,2.3 9.5,5.2','8.6,5.6 6.4,8 3.1,9.5'],
 '河':['.6,1 2.3,2.1','.3,4 2.2,4.8','.5,9.3 2.6,6.5','3.1,1.6 9.7,1.6','8.4,1.7 8.4,9.2 6.4,9','3.6,3.8 6.1,3.8 6.1,6.4 3.6,6.4 3.6,3.7'],
 '校':['.3,3.1 3.9,3.1','2.3,.4 2.3,9.5','.2,7 2.1,3.4 3.8,5.4','6.1,.4 7.1,1.9','4,2.4 9.6,2.4','5.2,3.2 3.9,5.4','7.8,3.2 9.6,5.1','5,5.1 6.5,7.6 9.6,9.5','8.3,5.1 6.5,7.6 3.7,9.5'],
 '区':['9.3,1.1 1.4,1.1 1.4,9.1 9.6,9.1','3.1,3 8,7.6','8,2.2 5.9,5.4 3,7.5']
};
function label(Q,at,word,size,gap,colour,vertical=false){
 for(let k=0;k<word.length;k++){
  const off=(k-(word.length-1)/2)*gap;
  const pt=(a,b)=>at((a-5)*size/10+(vertical?0:off),(5-b)*size/10-(vertical?off:0));
  for(const stroke of letters[word[k]]){
   const p=stroke.split(' ').map(a=>a.split(',').map(Number));
   for(let i=1;i<p.length;i++){
    const [x,y]=p[i-1],[u,v]=p[i],s=.39/Math.hypot(x-u,y-v),dx=(u-x)*s,dy=(v-y)*s;
    Q(pt(x-dy-.4*dx,y+dx-.4*dy),pt(x+dy-.4*dx,y-dx-.4*dy),pt(u+dy+.4*dx,v-dx+.4*dy),pt(u-dy+.4*dx,v+dx+.4*dy),colour);
   }
  }
 }
}
// Coordinates on the 1056 x 800 reference frame of the Shahe plan. Independent
// checks: 538 drawing units = 104.10 m, 590 = 114.10 m, 114 = 22.20 m.
// The circular datum is deliberately NOT the centre of the rectangular plinth.
const K=104.10/538,cx=574,cz=393;
const arc=(r,a)=>[cx+r*cos(a*deg),cz+r*sin(a*deg)];
function shahe(b,api){
 const {box:B,flat:F,quad:Q,tri:T,shade:S,noise:N,crown}=api;
 const X=u=>b.x+(u-565)*K,Z=v=>b.z+(v-393)*K,p=(a,y)=>[X(a[0]),y,Z(a[1])];
 const A=(r,a,y)=>p(arc(r,a),y);
 const box=(x1,z1,x2,z2,y,h,c)=>B(X((x1+x2)/2),y,Z((z1+z2)/2),(x2-x1)*K,h,(z2-z1)*K,c);
 const wall=(a,d,y,t,c,n=null,light=1)=>Q(p(a,y),p(d,y),p(d,t),p(a,t),c,light,n);
 const floorQ=(a,d,e,f,y,c,n=null)=>Q(p(a,y),p(d,y),p(e,y),p(f,y),c,1,n);
 const ring=(r,s,a,d,y,c)=>floorQ(arc(r,a),arc(r,d),arc(s,d),arc(s,a),y,c);
 const column=(r,a,y,t,w)=>{
  const [x,,z]=A(r,a,0),count=14;
  for(let i=0;i<count;i++){
   const turn=2*PI/count,l=i*turn,u=l+turn;
   const v=(theta,h,offset=0)=>[x+(w+offset)*cos(theta),h,z+(w+offset)*sin(theta)];
   const n=[cos(l+turn/2),0,sin(l+turn/2)], lit=.85+.14*sin(l-.50);
   Q(v(l,y),v(u,y),v(u,t),v(l,t),'#d7dad4',lit,n);
   // The pale external skin reads as cladding, with narrow panel joints
   // and a grounded base rather than a pure-white extruded cylinder.
   for(let h=y+.88;h<t-.24;h+=1.47)
    Q(v(l,h-.008,.003),v(u,h-.008,.003),v(u,h+.009,.003),v(l,h+.009,.003),'#a3aca7',lit*.89,n);
   if(t-y>10)Q(v(l,y,.006),v(u,y,.006),v(u,y+.24,.006),v(l,y+.24,.006),'#b7beb4',lit*.88,n);
  }
 };
 const strip=(x1,z1,x2,z2,y,c)=>F(X((x1+x2)/2),y,Z((z1+z2)/2),(x2-x1)*K,(z2-z1)*K,c);
 const steel=(a,d,r,c)=>{
  const dx=d[0]-a[0],dz=d[2]-a[2],s=r/Math.max(.0001,Math.hypot(dx,dz)),v=(a,i,h)=>[a[0]+dz*s*i,a[1]+h*r,a[2]-dx*s*i];
  Q(v(a,-1,-1),v(d,-1,-1),v(d,-1,1),v(a,-1,1),c);
  Q(v(a,1,-1),v(d,1,-1),v(d,1,1),v(a,1,1),c,.8);
  Q(v(a,-1,1),v(d,-1,1),v(d,1,1),v(a,1,1),c,1.18);
 };
 // Courtyard paving continues through the building under both bridges.
 const paving=api.slab?(x1,z1,x2,z2,y,c,m)=>api.slab(X((x1+x2)/2),y,Z((z1+z2)/2),(x2-x1)*K,(z2-z1)*K,c,m):strip;
 paving(220,303,899,436,.029,'#b7b4ad','plaza');
 paving(220,331,898,408,.032,'#c4beb1','plaza');
 // Wide joints still convey the plan at a distance. The paving material
 // resolves the much smaller slab grid underfoot without extra geometry.
 for(let i=0;i<15;i++)strip(226+i*45,310,226.30+i*45,429,.037,'#a4a098');
 paving(218,644,565,720,.031,'#af755e','walk');
 paving(218,440,265,657,.034,'#aa705b','walk');
 for(let j=0;j<36;j++){
  const a=3+j*1.89,d=a+1.89;
  ring(79,311,a,d,.028,'#c4c1b7');
  // Separate radial aisles between concentric ribbons. Never a field of stairs.
  for(const [r,s,m] of [[137,145,0],[150,178,1],[183,190,0],[193,210,1],[220,240,0],[244,263,1],[268,288,0],[294,301,0]]){
   if(j>0&&j%9>0&&j%9<8){
    const col=m?(Math.floor(j/9)+(r>185?1:0))%2?'#8b9e5b':'#70864a':'#938e83';
    if(m&&window.BuptSeasons?.winter&&api.mat)api.mat(1,()=>ring(r,s,a,d,.034,col));
    else ring(r,s,a,d,.034,col);
    if(!m)ring(s-2,s,a,d,.039,'#77776f');
   }
  }
 }
 // A few trees on the retained grove line, away from the step silhouette.
 if(crown)for(const [u,v,r] of [[706,449,1.9],[745,450,2.3],[790,451,2.5],[828,450,1.94],[846,479,2.3],[786,501,1.85]]){
  const x=X(u),z=Z(v);
  if(window.BuptSeasons&&window.BuptSeasons.current!=='original'&&window.BuptShaheBanks){
   B(x,.032,z,.26,.46,.26,'#74604a'); // keep the existing collision bounds
   window.BuptShaheBanks.tree(api,x,z,r*.39,'poplar');continue;
  }
  B(x,.032,z,.26,3.7,.26,'#74604a');
  crown(x,4.3,z,r,r*1.1,'#55753f');crown(x-.84,3.89,z-.6,r*.73,r*.95,'#617e45');
 }
 // Brick work: the north bookend is four stories, the southwest office
 // block two. The west end of the internal street passes BETWEEN them.
 const H=23.45,soffit=22.62,deck=5.32;
 function brickBlock(x1,z1,x2,z2,h,rows,side=true){
  box(x1,z1,x2,z2,.035,h-.16,brick);box(x1-1,z1-1,x2+1,z2+1,h-.135,.18,trim);
  box(x1+3,z1+3,x2-3,z2-3,h+.044,.03,'#9b907b');
  const row=(a,d,norm,count)=>{
   const dx=(d[0]-a[0])/count,dz=(d[1]-a[1])/count;
   for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
    const low=.93+(h-.25)*j/rows,top=(h-.25)*(j+1)/rows-.57;
    const at=(v,f)=>[a[0]+(i+v)*dx+norm[0]*f,a[1]+(i+v)*dz+norm[2]*f];
    wall(at(.302,.22),at(.698,.22),low,top,'#452e28',norm);
    wall(at(.375,.39),at(.694,.39),low+.10,top-.12,'#263f49',norm,.80+.23*N(i,j));
    wall(at(.287,.84),at(.733,.84),top,top+.17,'#c6bdae',norm);
    wall(at(.31,.78),at(.69,.78),low-.12,low,'#847c70',norm);
    if(i%3===0)wall(at(.53,.60),at(.55,.60),low,top,'#9e9991',norm);
   }
  };
  if(side)row([x1,z1],[x1,z2],[-1,0,0],Math.round((z2-z1)/27));
  else row([x2,z1],[x2,z2],[1,0,0],Math.round((z2-z1)/26));
  if(z1===122)row([x1,z1],[x2,z1],[0,0,-1],Math.round((x2-x1)/25));
 }
 brickBlock(264,122,431,303,16.55,4);
 brickBlock(665,122,803,303,16.55,4,false);
 brickBlock(264,436,441,659,9.25,2);
 // The sign occupies the very last west-facing blind bay, not the eave.
 box(263,623,268,659,.05,9.02,brick);
 label(Q,(u,v)=>[X(261.8),6.00+v,Z(638)+u],'图书馆',1.07,1.42,'#e3c596',true);
 // Stepped south-west parapet and separate narrow flight beside the brickwork.
 box(263,658,443,662,.04,9.08,brick);box(262,658,444,663,9.12,.15,trim);
 box(328,662,449,688,.045,5.46,brick2);box(327,661,450,689,5.50,.16,trim);
 box(279,688,473,712,.035,4.98,brick);box(278,688,474,713,5.00,.15,trim);
 for(let i=0;i<30;i++){
  const start=263+i*2.16;
  box(start,664,start+2.16,688,.032,.18*(i+1),i%2?'#aaa69e':'#b4aea6');
 }
 steel(p([263,663],1),p([328,663],6.22),.06,rail);
 // Northern and southern wings at ground, with independently modelled portals.
 box(290,166,775,302,.04,5.4,brick2);
 box(345,138,761,170,.04,5.4,brick);
 box(419,302,620,312,.04,5.4,'#67574a');
 box(665,301,803,316,.04,5.4,brick2);
 box(290,437,620,557,.05,deck,brick);
 box(420,427,619,439,.05,deck,'#62544c');
 box(441,557,522,583,.05,deck,brick);
 box(483,551,597,599,.05,deck,'#62564d');
 box(611,414,656,554,.04,deck,brick2);
 box(797,230,842,322,.04,deck,brick2);
 glazing([842.25,237],[842.25,316],.45,4.83,8,[1,0,0],'#435a61');
 box(797,235,854,327,deck-.22,.35,'#978c7d');
 {
  const side=1,z=316.8;
  for(let i=0;i<6;i++){
   const u=671+21*i;
   wall([u,z],[u+8,z],.85,4.5,'#352d29',[0,0,side]);
   wall([u+.94,z+.27*side],[u+7.9,z+.27*side],1.03,4.17,'#304450',[0,0,side]);
   wall([u-.34,z+.62*side],[u+8.51,z+.62*side],4.47,4.70,'#bcafa1',[0,0,side]);
  }
 }
 for(let i=0;i<6;i++){
   const v=422+i*21;
   wall([656.4,v],[656.4,v+11],.64,4.12,'#4a3028',[1,0,0]);
   wall([656.8,v+.6],[656.8,v+10.4],.79,4.02,'#294556',[1,0,0]);
   wall([657.5,v-.4],[657.5,v+11.4],4.07,4.22,trim,[1,0,0]);
 }
 function glazing(a,d,y,t,n,norm,colour){
  const at=(f,s)=>[a[0]+f*(d[0]-a[0])+norm[0]*s,a[1]+f*(d[1]-a[1])+norm[2]*s];
  for(let i=0;i<n;i++){
   const f=(t)=>at((i+t)/n,0);
   const split=y+(t-y)*.58, upper=S(colour,.98+.12*N(i,y)), lower=S(colour,.88+.14*N(i+31,y));
   wall(f(0),f(1),y,split,lower,norm);
   wall(f(0),f(1),split,t,upper,norm);
   // Occasional inset opening casements are visible in the inner-street
   // reference. This is not a claim about exactly which bays are open.
   if(t-y>2.4&&N(i+53,y+11)>.74){
    const lo=y+(t-y)*.16,hi=split-.12;
    wall(at((i+.57)/n,.14),at((i+.89)/n,.14),lo,hi,'#53686f',norm);
    wall(at((i+.60)/n,.20),at((i+.86)/n,.20),lo+.041,hi-.045,'#415860',norm);
   }
   wall(at(i/n,.36),at((i+.036)/n,.36),y,t,silver,norm);
   wall(at(i/n,.29),at((i+1)/n,.29),t-.098,t,'#aebcba',norm);
   wall(at(i/n,.30),at((i+1)/n,.30),split-.019,split+.041,'#86999c',norm);
  }
 }
 for(const side of [-1,1]){
  const z=side===1?313:426,n=[0,0,side];
  glazing([422,z],[618,z],.18,4.68,18,n,'#35505b');
  box(422,z-1,618,z+1,4.69,.65,'#7d7b74');
  for(let j=0;j<4;j++)box(457+j*41,z-1.5,459+j*41,z+1.5,.09,4.64,trim);
  box(491,z-8,548,z+8,3.40,.34,'#a19f95');
  for(let k=0;k<4;k++){
   const a=499+10*k;
   wall([a,z+side*3],[a+10,z+side*3],.16,3.38,'#293d45',n);
   wall([a,z+side*3.3],[a+.48,z+side*3.3],.16,3.38,silver,n);
   wall([a+8,z+side*3.4],[a+8.55,z+side*3.4],1.09,1.88,pale,n);
  }
 }
 // Recessed vertical wall of the west crossing and the glazed *east*
 // connector over clear ground, not a freestanding solid annex.
 function link(x1,x2,z1,z2,lo,hi,base,levels){
  box(x1,z1,x2,z2,lo,hi-lo,base);
  floorQ([x1,z1],[x1,z2],[x2,z2],[x2,z1],lo-.006,'#544f46',[0,-1,0]);
  for(let j=0;j<levels;j++){
   const y=lo+(hi-lo)*j/levels,h=(hi-lo)/levels;
   for(const s of [-1,1]){
    const u=s===1?x2+.6:x1-.6;
    glazing([u,z1],[u,z2],y+.25,y+h-.28,13,[s,0,0],j===0?'#476273':'#638997');
   }
  }
 }
 link(289,403,302,439,5.41,22.68,'#776c5f',4);
 link(626,663,300,432,7.96,21.97,'#89989a',3);
 for(const end of [0,1]){
  const z=end?411:317;
  box(621,z-3,666,z+3,.02,8.13,brick2);
 }
 // Inner facades of the north and south stacks, facing the open street.
 for(const s of [-1,1]){
  const z=s===1?312:427;
  for(let j=0;j<4;j++){
   const y=5.32+j*4.29;
   wall([397,z],[629,z],y,y+4.31,'#b1aaa0',[0,0,s]);
   glazing([403,z+s],[625,z+s],y+.36,y+3.72,18,[0,0,s],'#5c7a86');
   if(s>0)glazing([667,317],[794,317],y+.39,y+3.48,10,[0,0,s],'#56717e');
  }
 }
 // Roof mesh: clipped circular plate over each wing, two genuinely open
 // penetrations. No triangle runs across the southeast court or through
 // the open-to-sky centre. Southern eave follows the footprint to x=663.
 const R=299, northEnd=332, southStart=408, edge=663;
 const limits=(v,north)=>{const half=Math.sqrt(Math.max(0,R*R-(v-cz)*(v-cz)));return [cx-half,Math.min(north?867:edge,cx+half)]};
 function plate(lo,hi,north){
  const cuts=[lo,hi];
  for(let i=1;i<108;i++){const v=cz+R*cos(i*PI/108);if(v>lo&&v<hi)cuts.push(v)}
  if(!north)cuts.push(cz+Math.sqrt(R*R-(edge-cx)**2));
  cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
   const u=cuts[i-1],v=cuts[i],[l,r]=limits(u,north),[L,U]=limits(v,north);
   const a=[l,u],d=[r,u],e=[U,v],f=[L,v];
   floorQ(a,d,e,f,H,'#a7a79f',[0,1,0]);
   floorQ(a,d,e,f,soffit,'#625e57',[0,-1,0]);
   wall(a,f,soffit,H,'#b7b4ac',null,.94);
   wall(d,e,soffit,H,'#d0ccc2',null,.99);
  }
  const v=north?hi:lo,[l,r]=limits(v,north);
  wall([l,v],[r,v],soffit,H,'#bab9b4');
 }
 plate(cz-R,northEnd,true);plate(southStart,cz+R,false);
 box(275,331,404,409,soffit,H-soffit,'#aaa79e');
 box(626,331,663,409,21.95,.40,'#a2a39f');
 // West block in the deep curve. Opaque spandrels and vertical sunshades
 // use the angular position of each bay; there is no uniform cylindrical drum.
 function curtain(radius,start,end,count,louvers,baseH=deck){
  for(let j=0;j<count;j++){
   const step=(end-start)/count,a=start+step*j,d=a+step,mid=(a+d)*deg*.5;
   const normal=[cos(mid),0,sin(mid)],P=(t,r=0)=>arc(radius+r,a+t*step);
   const glow=.89+.095*sin(3.1*mid)+.05*sin(7*mid);
   for(let f=0;f<4;f++){
    const y=baseH+f*(soffit-baseH)/4,t=y+(soffit-baseH)/4;
    const col=S((louvers?['#67858e','#748e99','#76949e','#6e8893']:['#637c86','#6a8b99','#6e8c99','#566f7b'])[f],glow+.13*N(f+9,j));
    const solid=louvers?.55:1.08;
    wall(P(0),P(1),y,y+solid,louvers?'#80969e':'#bec6c4',normal);
    wall(P(0),P(1),y+solid,t,col,normal);
    for(const delta of [solid,solid+.94,solid+1.94])wall(P(0,.29),P(1,.29),y+delta-.04,y+delta+.033,'#b5c3c6',normal);
    wall(P(0,.18),P(1,.18),t-.105,t,'#354e5a',normal);
    if(louvers&&N(j,f+18)>.84){
     wall(P(.23,.38),P(.77,.38),y+1.55,t-.32,'#d2d8d8',normal);
     wall(P(.29,.45),P(.71,.45),y+1.67,t-.47,'#546f7d',normal);
    }
   }
   wall(P(0,.62),P(.037,.62),baseH,soffit,silver,normal);
   if(louvers){
    const max=radius+2.4,low=baseH+.25+1.18*(1+sin(.134*j));
    for(const t of [0,.5]){
     const m=a+t*step;
     wall(arc(max-2,m),arc(max,m),low,soffit-.05,'#718594');
     wall(arc(max,m),arc(max,m+step*.079),low,soffit-.05,'#d5d9d9',normal,.91+.08*sin(mid));
     wall(arc(max,m+step*.079),arc(max-2,m+step*.079),low,soffit-.05,'#90a5b1');
    }
   }
  }
 }
 curtain(283,107,347.15,126,true);
 // A different, recessed glass radius; the entrance returns *radially*
 // from the screen and then follows the inside of the broad portico.
 curtain(223,66.48,107,18,false);
 for(let j=0;j<4;j++){
  const y=deck+4.325*j;
  glazing(arc(223,107),arc(283,107),y,y+4.31,6,[.956,0,.292],'#557b8c');
  glazing([663,411],[663,597.45],y+.96,y+4.31,16,[1,0,0],'#648492');
  wall([663,411],[663,597.45],y,y+.96,'#bdc5c6',[1,0,0]);
  glazing([797,329],arc(283,347.15),y,y+4.31,6,[0,0,1],'#7797a4');
 }
 // Cast-concrete portico, beams perpendicular to the eave; double edge.
 const edgeAngle=Math.acos((edge-cx)/R)/deg;
 for(let j=0;j<26;j++){
  const a=edgeAngle+(107-edgeAngle)*j/26,d=edgeAngle+(107-edgeAngle)*(j+1)/26;
  wall(arc(R-1,a),arc(R-1,d),22.38,22.64,'#706e68');
  wall(arc(285,a),arc(285,d),21.86,22.64,'#aea99f');
  ring(283,285,a,d,21.86,'#85827b');
  if(j%2===0){
   const endR=Math.min(291,cos(a*deg)>0?(edge-cx)/cos(a*deg):291);
   wall(arc(222,a),arc(endR,a),22.04,soffit,'#4f4b46');
   ring(222,endR,a,a+.51,22.04,'#827970');
  }
 }
 for(const a of [72.55,79.21,85.87,92.53,99.19,105.85]){
  column(284,a,.045,22.21,.511);
  column(284,a,21.82,22.45,.553);
 }
 // Low inner skirt, broad entrance stepping west around the curved portico.
 for(let i=0;i<26;i++){
  const a=66.7+i*1.56,d=a+1.56;
  wall(arc(219,a),arc(219,d),.05,deck,'#776353');
  ring(185,228,a,d,deck,'#a4a19b');
  if(i<18){
   wall(arc(220,a),arc(220,d),.34,4.43,'#38505b');
   wall(arc(220.5,a),arc(220.5,a+.10),.31,4.51,silver);
  }
 }
 // The plan's tread lines run roughly N–S, in two groups with a landing
 // between them. The visitor approaches from the south and climbs westward.
 // Across the southern arc the outer radius flares into the forecourt.
 strip(468,636,671,732,.031,'#a86e5a');
 for(let j=0;j<18;j++)ring(228,293,71+j,72+j,.059,'#aca59a');
 const stair=(a,f)=>arc(229+98*f,a);
 const ah=89.5;
 const angle=i=>ah+i*.50+(i>15?3:0);
 function pad(a,d,y){floorQ(stair(a,0),stair(a,1),stair(d,1),stair(d,0),y,'#b2b0a9',[0,1,0]);wall(stair(a,1),stair(d,1),.045,y,'#934f3f');}
 pad(88.7,ah,.07);
 for(let i=0;i<30;i++){
  const low=.07+i*(deck-.07)/30,y=.07+(i+1)*(deck-.07)/30,a=i===15?angle(i)+3:angle(i),d=a+.50;
  if(i===15)pad(a-3,a,low);
  const l=stair(a,0),m=stair(a,1),e=stair(d,1),f=stair(d,0);
  floorQ(l,m,e,f,y,i%2?'#bab7af':'#c7c4bc',[0,1,0]);
  wall(l,m,low,y,'#7b7873');
  wall(m,e,.044,y,'#89766c');
  wall(l,f,.044,y,'#8f6b57');
  for(const v of [.07,.41,.79,.99]){
   const u=stair(a,v);
   if(i%5===0)B(X(u[0]),low,Z(u[1]),.060,1.01,.060,rail);
   steel(p(u,low+.94),p(stair(d,v),y+.94),.046,silver);
   if(i===15)steel(p(stair(a-3,v),low+.94),p(u,low+.94),.046,silver);
  }
 }
 pad(107.5,108.2,deck);
 // Tiny brick coping on the outer, southwestern end, with a setback.
 box(444,663,472,708,.04,deck+.1,brick);
 box(443,662,473,709,deck+.14,.16,trim);
 // Stepped terrace behind the steps. The red-brick western cheek meets
 // the side stair; the eastern cheek has three separate portals + name.
 for(let i=0;i<18;i++){
  const a=107+i*1.45,d=a+1.45;
  ring(160,294,a,d,deck,'#a2a098');
  wall(arc(294,a),arc(294,d),.05,deck,'#804332');
 }
 box(409,559,473,668,.05,deck-.06,brick);
 const cheek=(f)=>arc(294,71.5+17.63*f);
 for(let i=0;i<24;i++){
  const a=cheek(i/24),d=cheek((i+1)/24),back=u=>[u[0]-.55,u[1]-3.3];
  const portal=(i>=7&&i<=10)||(i>=13&&i<=16)||(i>=19&&i<=22);
  const h=portal?3.72:.045;
  wall(a,d,h,5.52,brick);wall(back(a),back(d),h,5.52,brick2);
  floorQ(a,d,back(d),back(a),5.54,trim);
  if(portal){
   const recess=f=>arc(264,71.5+17.63*f/24);
   wall(recess(i),recess(i+1),.05,3.71,i>=13&&i<17?'#394e55':'#783e31');
   if([7,13,19].includes(i))wall(a,back(a),.035,3.72,'#77352e');
   if([10,16,22].includes(i))wall(d,back(d),.035,3.72,'#633027');
   wall(a,d,3.71,3.83,trim);
  }
 }
 // East-facing silver lettering on the built brick wall; orientation follows
 // the chord, not the camera. Inscriptions are not mirrored on the west.
 const namePoint=(u,v,y)=>{
  const pos=cheek(.14-u/(K*90));
  return [X(pos[0])+.06,y+v,Z(pos[1])+.10];
 };
 label(Q,(u,v)=>namePoint(u,v,4.12),'图书馆',.76,.97,'#ede9dd');
 label(Q,(u,v)=>namePoint(u,v,3.40),'北京邮电大学沙河校区',.29,.365,'#e5dfd2');
}
// West elevation constrained by the university's 70th anniversary VI plate:
// 31 bays in the top row, four rows total, twin solid projecting ends, shallow
// parapet. The east elevation has not been verified; no invented glazed tower.
function haidian(b,{box:B,quad:Q,shade:S,noise:N,mat}){
 const glass=(...args)=>mat?mat(19,()=>panel(...args)):panel(...args);
 const x=b.x-b.w/2,z=b.z,span=b.d,h=span*.259,pitch=span*.0262;
 const panel=(off,centre,width,y,height,c)=>{
  const a=z+centre-width*.5,d=a+width;
  Q([x-off,y,a],[x-off,y,d],[x-off,y+height,d],[x-off,y+height,a],c,1,[-1,0,0]);
 };
 const white='#edece5';
 B(b.x+.7,0,z,b.w-1.4,h-.44,span*.89,'#d8d8d1');
 B(b.x,.015+h-.48,z,b.w+.72,.54,span+.54,'#d7d6cd');
 for(const side of [-1,1]){
  B(b.x-.15,.03,z+side*span*.463,b.w+.25,h-.45,span*.065,'#dbd9ce');
  B(x+.45,.08,z+side*span*.432,.92,h-.55,.29,'#b6b9b8');
 }
 const fH=(h-.58)/4;
 for(let j=0;j<4;j++){
  const bottom=.64+j*fH,height=fH*.61;
  for(let i=-15;i<=15;i++){
   if(!j&&Math.abs(i)<4)continue;
   const centre=i*pitch;
   panel(-1.31,centre,pitch*.79,bottom-.052,height+.095,'#687675');
   glass(-1.23,centre,pitch*.704,bottom,height,S('#465d6d',.75+.31*N(j,i)));
   panel(-1.18,centre,pitch*.704,bottom+height*.59,.045,'#bbc9c7');
   panel(-1.15,centre-.122,.038,bottom,height,'#cdd5cf');
   panel(-1.12,centre+.236,.035,bottom,height*.595,'#cdd5cf');
   for(const k of [-1,1])B(x+1.23,bottom-.032,z+centre+k*pitch*.405,.36,height+.078,.093,'#e8e7df');
  }
  B(x+1.10,bottom+height+.06,z,.62,j===3?.39:fH-height-.11,span*.84,white);
  B(x+.94,bottom+height-.039,z,.45,.11,span*.84,'#a2a49e');
  B(x+1.12,bottom-.089,z,.69,.088,span*.84,'#c7c9c0');
  // Quiet rear window arrangement is approximated from the public elevation.
  for(let i=-13;i<=13;i++){
   const w=.97,xx=x+b.w+.018,u=z+i*pitch;
   Q([xx,bottom,u-w/2],[xx,bottom,u+w/2],[xx,bottom+height,u+w/2],[xx,bottom+height,u-w/2],'#627d87',.88,[1,0,0]);
  }
 }
 for(let i=-16;i<=15;i++)B(x+1.085,.17,z+(i+.5)*pitch,.53,h-.65,pitch*.224,'#e9e8e0');
 // Recessed entry, glass panels, flat metal canopy, lettering and stair.
 B(x+.60,.31,z,1.89,2.69,span*.166,'#435e64');
 for(let i=-3;i<=3;i++){
  glass(.40,i*1.12,1.06,.39,2.31,i%2?'#42545a':'#2e454b');
  panel(.43,i*1.12+.52,.054,.39,2.35,'#a0b0b1');
  panel(.47,i*1.12+.37,.04,1.19,.63,white);
 }
 for(const j of [-1,1])for(const k of [1.31,3.54])B(x-2.34,.26,z+j*k,.47,2.72,.47,'#d1c6ae');
 B(x-1.02,2.87,z,4.8,.48,span*.19,'#dedfd9');
 for(let i=-4;i<=4;i++)B(x-1.45,2.82,z+i*.99,3.73,.06,.047,'#867f76');
 for(let j=0;j<3;j++)B(x-1.92-j*.25,.02,z,4.85+j*.5,.40-j*.125,10.12+.35*j,'#bbb7ac');
 B(x-3.272,3.313,z,.118,1.104,3.427,'#e3e2d9');
 label(Q,(u,v)=>[x-3.46,3.86+v,z+u],'图书馆',.955,1.12,'#197598');
 // The seven-column sculpture now belongs to the landscaped forecourt.
 // VI 1061 and VI 1036: deep white end frames and side-facing ribbon
 // windows. Unseen east-facing returns are interpreted rather than traced.
 for(const side of [-1,1]){
  const Z=z+side*span*.497;
  const pane=(u,y,v,w,H,c)=>Q([u-w/2,y,v],[u+w/2,y,v],[u+w/2,y+H,v],[u-w/2,y+H,v],c,.93,[0,0,side]);
  for(let j=0;j<4;j++)for(let i=0;i<15;i++){
   const xx=x+3.1+i*3.23,Y=.83+j*fH,H=fH*.61;
   pane(xx,Y,Z,2.46,H,S('#507480',.79+.19*N(j,i)));
   pane(xx,Y+H*.61,Z+side*.022,2.5,.058,'#b5b9ae');
   pane(xx,Y,Z+side*.023,.063,H,'#e3e0d9');
   B(xx,Y-.12,Z,2.7,.126,.36,'#d6d3c4');
  }
  for(let i=0;i<16;i++)B(x+1.485+i*3.23,.24,Z,.39,h-.69,.44,'#ebeae2');
  for(let i=0;i<4;i++)B(x-.19,.48+fH*i,z+side*24.96,.32,.081,3.37,'#c0c2b9');
 }
 for(const sign of [-1,1])for(const k of [1.31,3.54]){
  const u=z+sign*k;
  B(x-2.34,.34,u,.556,.39,.556,'#79786f');
  B(x-2.34,2.67,u,.59,.19,.59,'#d4cfc2');
 }
 B(x-3.45,2.902,z,.065,.118,span*.195,'#6f7576');
 B(x-3.47,3.30,z,.098,.071,span*.198,'#ebe9dd');
}
function draw(site,b,api){
 if(site==='shahe'&&b.name==='沙河校区图书馆'){shahe(b,api);return true}
 if(site==='haidian'&&b.name==='图书馆'){
  if(api.mat&&window.BuptHaidianPrecinct)api.mat(22,()=>haidian(b,api));else haidian(b,api);
  return true;
 }
 return false;
}
draw.blocks=(site,b,x,z)=>{
 if(site!=='shahe'||b.name!=='沙河校区图书馆')return undefined;
 const u=(x-b.x)/K+565,v=(z-b.z)/K+393;
 if(u<261||u>844||v<119||v>721)return false;
 if(v>323&&v<405)return false;
 if(v<=323)return (u>=797&&v>=230)||(u>=261&&u<=806&&v<=319)||(u>=618&&u<=669);
 return (u<475&&v>=432&&v<715)||(u>=407&&u<=662&&v>=424&&v<564)||
        (u>=618&&u<=668&&v<427)||(v>=540&&u>465&&u<672&&Math.hypot(u-cx,v-cz)<302)||
        (u>=472&&u<584&&v>=673&&v<=721);
};
window.BuptLibraryStructure=draw;
})();
