/* Shahe. Original procedural reconstruction from public photographs.
 * The dimensions used here are relative to the walkable campus plan, NOT
 * survey data. Neither a panorama nor a photographic texture is embedded.
 */
(() => {
 'use strict';
 const tau=Math.PI*2;
 // Single-line, hand-drawn strokes. Coordinates are local to the inscription.
 const letters={
  // Lettering above the entry apron in the 2021 S1/S2/S3 series.
  // Traditional forms on the wall, simplified forms in the map UI.
  '馬':['1.6,6.07 1.6,.94 8.59,.94','1.6,2.62 8.02,2.62','1.6,4.28 8.13,4.28','4.58,1.03 4.58,5.94','1.6,5.94 9.08,5.94 8.63,8.53 8.38,9.24 7.16,8.96','.96,6.98 .34,8.95','2.57,6.93 2.99,8.57','4.28,6.98 4.98,8.37','6.01,6.83 6.94,8.04'],
  '克':['.86,2.06 9.16,2.06','4.91,.2 4.91,3.68','2.05,3.55 2.05,5.82 7.76,5.82 7.76,3.55 2.05,3.55','3.87,5.89 3.51,7.33 2.75,8.44 .61,9.49','5.87,5.87 5.87,8.46 6.23,9.08 8.61,9.08 9.32,8.76 9.47,7.26'],
  '思':['1.83,.96 1.83,5.05 8.04,5.05 8.04,.96 1.83,.96','1.85,2.93 8.05,2.93','4.86,.99 4.86,5.04','1.62,6.12 .92,8.41','3.08,6.02 3.08,8.69 3.73,9.08 6.58,9.08 7.19,8.73 7.46,7.55','4.45,5.82 5.79,7.11','7.71,6.05 9.33,7.94'],
  '主':['4.15,.28 5.64,1.58','1.16,2.38 8.71,2.38','4.97,2.47 4.97,8.9','1.97,5.53 8.09,5.53','.59,8.95 9.43,8.95'],
  '義':['2.84,.27 3.74,1.49','6.89,.24 6.05,1.49','1.4,1.52 8.41,1.52','4.98,1.56 4.98,4.04','1.78,2.8 8.13,2.8','.93,4.06 9.05,4.06','4.49,4.77 3.46,5.01 1.04,5.29','2.98,5.13 2.98,9.17 1.76,8.74','.76,6.27 9.32,6.27','.79,8.09 4.86,7.3','5.34,4.58 5.79,6.9 6.58,8.01 7.97,9.03 8.86,9.23 9.26,7.94','7.34,4.64 8.45,5.51','7.88,6.84 6.91,7.7 4.43,9.28'],
  '學':['3.27,.44 1.56,1.01 1.81,4.85','1.71,2.18 3.11,2.18','1.75,3.49 3.12,3.49','3.91,.58 5.96,2.27','5.97,.54 3.93,2.28','3.88,2.62 5.83,4.18','5.95,2.64 3.96,4.12','6.78,.87 8.38,.87 8.12,4.76','6.76,2.12 8.3,2.12','6.76,3.47 8.11,3.47','.83,6.16 .94,4.81 9.11,4.81 8.85,6.12','2.68,6.16 7.08,6.16 5,7.42 5,9.45 3.84,9.09','1.02,7.77 9.06,7.77'],
  '院':['.76,9.54 .76,.96 3.08,.96 1.82,3.73 2.96,5.31 2.98,6.52 2.51,6.97 1.57,6.83','5.86,.35 6.51,1.44','3.43,3.03 3.47,1.68 9.29,1.68 9.11,3.1','4.27,3.61 8.5,3.61','3.51,5.33 9.24,5.33','5.26,5.43 5.01,7.07 4.38,8.38 3.12,9.36','7.1,5.38 7.1,8.66 7.5,9.06 8.91,9.06 9.45,8.83 9.56,7.39'],
  '医':['1.21,.95 1.21,9.02 9.25,9.02','1.21,.95 9.11,.95','4.19,1.48 3.55,2.97 2.75,3.98','3.67,2.85 8.32,2.85','2.47,5.09 8.97,5.09','5.69,2.85 5.69,4.62 5.34,5.99 4.28,7.29 2.73,8.01','5.7,5.12 6.74,6.74 8.89,8.03'],
  '务':['3.81,.29 3.01,1.89 1.23,3.24','3.16,1.56 7.6,1.56 6.29,3.45 4.62,4.31 2.71,4.93 .66,5.21','2.86,2.32 4.9,3.83 6.97,4.59 9.44,4.98','1.82,6.24 7.99,6.24 7.42,8.99 6.91,9.42 5.54,9.22','4.81,4.83 4.23,6.94 3.41,8.44 1.33,9.56'],
  '室':['4.54,.47 5.34,1.6','1.29,1.62 1.09,3.04','1.36,1.76 9,1.76 8.54,3.06','2.41,3.48 7.76,3.48','4.43,3.48 2.31,5.6 7.48,5.11','6.43,4.32 8.11,5.98','4.99,5.74 4.99,9.01','1.78,7.13 8.18,7.13','.74,9.13 9.42,9.13'],
  '甲':['1.4,.96 1.4,7.11','1.45,.96 8.62,.96 8.62,7.11','1.43,3.46 8.58,3.46','1.43,6.28 8.58,6.28','5.02,.97 5.02,9.71'],
  '子':['1.5,1.15 8.51,1.15 5.08,3.67 5.08,8.87 4.63,9.35 3.14,9.22','.52,5.13 9.48,5.13'],
  '钟':['2.55,.59 1.79,2.61 .54,4','1.76,2.29 4.12,2.29','1.44,4.06 4.05,4.06','.56,5.96 4.35,5.96','2.38,4.28 2.38,9.03 4.18,7.57','4.91,2.51 4.91,7.19','4.91,2.51 9.18,2.51 9.18,7.19','4.96,6.44 9.18,6.44','7.06,.37 7.06,9.72'],
  '国':['.99,.82 .99,9.46','1.04,.82 9.02,.82 9.02,9.46','1.02,9 8.98,9','2.42,2.52 7.63,2.52','5.02,2.52 5.02,7.1','2.71,4.68 7.34,4.68','2.04,7.29 7.98,7.29','6.24,5.62 7.03,6.46'],
  '西':['.6,1.11 9.4,1.11','1.07,3.3 1.07,9.37','1.13,3.3 8.91,3.3 8.91,9.36','1.15,8.62 8.91,8.62','3.84,1.28 3.84,3.83 3.69,5.21 3.05,6.34 2.1,7.01','6.05,1.23 6.05,5.88 6.16,6.3 6.53,6.5 7.95,6.5'],
  '脉':['1.24,.84 1.24,5.82 .98,8.22 .57,9.33','1.26,.84 3.85,.84 3.85,8.91 3.4,9.39 2.64,9.17','1.29,3.51 3.84,3.51','1.28,5.99 3.84,5.99','5.97,.48 7.95,1.53','5.31,2.63 7.07,2.63 7.07,8.9 6.58,9.46 5.77,9.29','4.45,4.17 5.95,4.17 5.24,6.71 4.33,8.18','7.06,3.42 8.08,6.35 9.56,8.14','9.36,3.38 7.87,5.04'],
  '生':['3,.9 2.3,2.9 .9,4.5','2.4,2.7 8.9,2.7','5.2,.55 5.2,9','1.8,5.7 8.1,5.7','.5,9 9.6,9'],
  '活':['1.1,.7 2.55,2','1,3.4 2.3,4.55','.7,9 2.9,6.05','8.7,.75 6.6,1.45 3.8,1.8','6.44,1.48 6.38,5.85','3.15,3.97 9.66,3.94','4.14,5.89 4.14,9.52','4.14,5.89 8.73,5.85 8.72,9.55','4.14,8.9 8.72,8.9'],
  '动':['1.13,1.87 4.6,1.78','.48,4.07 5.18,3.97','2.84,4.21 .93,8.19 4.28,7.47','3.74,6.17 4.82,8.34','5.06,3.25 9.25,3.08 8.99,8.31 8.54,9.28 7.2,9.18','6.87,.52 6.71,4.02 6.26,6.84 4.87,9.5'],
  '中':['1.04,2.51 1.08,7.22','1.08,2.54 8.98,2.52 8.97,7.15','1.08,6.49 9.03,6.48','5.02,.4 5.05,9.62'],
  '心':['1.51,4.22 .62,7.52','2.92,3.25 3.04,8.17 3.36,8.77 4.85,8.92 6.72,8.88 7.33,8.35 7.61,6.79','4.53,.79 6.11,2.83','8.04,3.12 9.43,6.52'],
  '鸿':['1,.8 2.2,2.1','.53,3.57 1.91,4.7','.61,8.55 2.2,5.65','2.65,2.5 5.15,2.45','3.94,2.47 3.93,6.73','2.43,7.43 5.11,6.2','7.37,.35 6.9,1.73','6.14,1.76 8.92,1.7 8.76,4.26 7.72,4.36','6.18,1.72 6.13,5.63 9.39,5.6 9.24,8.49 8.93,9.35 7.89,9.16','6.87,2.56 7.63,3.49','4.16,7.48 8.17,7.46'],
  '雁':['1.81,1.02 9.52,1.02','1.86,1.07 1.7,6.61 .67,9.25','3.92,1.84 2.96,4.35 2.14,5.21','3.41,3.84 3.41,9.55','6.17,1.77 5.2,3.64 4.26,4.82','5.1,3.53 5.07,9.61','6.93,1.74 7.61,3.26','5.32,3.4 9.41,3.36','5.13,5.12 9.12,5.07','5.13,6.9 9.11,6.9','5.17,8.79 9.58,8.76','7.18,3.37 7.17,8.78'],
  '路':['.99,1.03 3.67,1 3.72,3.82 .98,3.83 .99,1.03','2.54,3.82 2.54,8.2','.9,5.15 .89,8.74','.5,9.16 4.13,7.73','2.56,5.88 4.23,5.83','6.18,.42 5.11,2.23 4.26,3.01','5.72,1.68 8.98,1.68 7.85,3.31 6.68,4.38 4.23,5.74','5.38,2.43 6.8,4.15 9.61,5.55','5.37,5.99 5.37,9.55','5.38,5.99 8.86,5.99 8.86,9.61','5.36,8.96 8.85,8.96'],
  '北':['3.8,.8 3.8,9.7','.54,4.4 3.66,4.2','.6,8.4 3.7,6.9','6.2,.75 6.06,8.5 6.43,9 8.56,9 9.3,8.4 9.4,6.96','9.45,3.15 6.17,5'],
  '京':['4.4,.4 5.28,1.75','.6,2.1 9.5,1.96','2.4,3.49 2.4,5.88','2.5,3.44 7.7,3.32 7.65,5.67 2.55,5.73','5.1,5.81 5,9.23 4.58,9.46 3.28,9.12','2.85,6.81 1,8.75','7.12,6.64 9.02,8.65'],
  '邮':['.8,2.89 .8,9','.87,2.9 5.05,2.86 5,8.54 .86,8.54','1,5.7 4.92,5.63','3,.6 2.9,8.41','6.55,1.14 6.47,9.78','6.64,1.16 9.4,1.04 8.04,4.39 9.3,5.91 9.2,7.5 8.3,7.85 7.53,7.6'],
  '电':['1.26,2.18 1.18,7.33','1.31,2.28 8.57,2.07 8.45,6.86 1.2,7','1.41,4.6 8.55,4.47','4.87,.43 4.78,8.37 5.1,9.21 8.79,9.17 9.32,8.52 9.46,7.67'],
  '大':['.65,3.9 9.38,3.48','5,.46 4.68,4.22 4,6.16 2.69,7.78 .65,9.4','5.23,3.7 6.02,5.63 7.24,7.46 9.57,9.12'],
  '学':['1.87,.75 3.02,2.4','4.36,.46 5.17,2.09','8.21,.46 6.91,2.71','1.21,2.79 .73,4.82','1.26,2.98 9.16,2.79 8.75,4.35','2.72,4.42 7.18,4.28 5.25,5.96 5.2,8.9 4.7,9.45 3.53,9.14','.51,6.82 9.66,6.62'],
  '图': ['1,1 1,9.7','1,1 9,1 9,9.7 8,9.2','1,9 9,9','4.5,1.5 2.7,4','3.9,2.6 6.8,2.6 5.6,4.3 2.3,6.2','3.4,3.4 5.6,4.8 7.9,5.8','4.5,5.6 5.9,6.4','3.6,6.8 6.1,8'],
  '书':['1.8,2.5 7.2,2.2 6.9,5','0.5,5.4 9.2,5 8.9,8 8.3,8.7 7,8.4','4.4,.3 4.3,9.9','8.1,1.2 9.4,2.2'],
  '馆':['2,.5 .4,4.5','1.4,2.5 3.6,2.3 3,3.8','2.1,4 2,9 3.7,7.6','6.3,.4 6.9,1.7','4.3,1.6 4,3','4.2,1.9 9.4,1.8 9,3','5,3.3 5,9.6','5,3.5 8.5,3.3 8.4,5.4 5,5.4','5,6.6 8.8,6.6 8.8,9.7','5,9.1 8.8,9.1']
 };
 function strokes(word,at,width,size,ink,Q){
  let offset=-width*.5;
  for(const key of word){
   for(const s of letters[key]){
    const pts=s.split(' ').map(e=>e.split(',').map(Number));
    for(let j=1;j<pts.length;j++){
     const [a,b]=pts[j-1],[c,d]=pts[j];
     const f=.34/Math.hypot(c-a,d-b),dx=(c-a)*f,dy=(d-b)*f;
     const p=(u,v)=>at(offset+u*size*.1,(5-v)*size*.1);
     Q(p(a-dy-dx*.38,b+dx-dy*.38),p(a+dy-dx*.38,b-dx-dy*.38),
       p(c+dy+dx*.35,d-dx+dy*.35),p(c-dy+dx*.35,d+dx+dy*.35),ink);
    }
   }
   offset+=(width-size)/Math.max(1,word.length-1);
  }
 }
 function library(b,{box:B,flat:F,quad:Q,tri:T,shade:S,noise:N}){
  const {x,z,w,d,h}=b,L=x-w/2,R=x+w/2,Z=z+d/2,A=z-d/2;
  const plinth=.74, roof=10.56, soffit=7.28, back=Z-9.3;
  const brick='#a65e49', reveal='#643e34', cap='#c8b8a7', stone='#c6b9a5';
  const x0=x-4.3,x1=x+21;
  const face=(x0,x1,y0,y1,Z,c,m=1)=>Q([x0,y0,Z],[x1,y0,Z],[x1,y1,Z],[x0,y1,Z],c,m);
  const end=(X,z0,z1,y0,y1,c,m=1)=>Q([X,y0,z0],[X,y0,z1],[X,y1,z1],[X,y1,z0],c,m);
  // Retaining wall and broad stair on the south apron. The high brick
  // lintel frames a genuinely recessed lobby, not a dark mark on a slab.
  B(x,0,z,w,plinth,d,'#938578');
  B(x,plinth,(back+A)/2,w,roof-plinth,back-A,brick);
  B((L+x0)/2,plinth,(Z+back)/2,x0-L,roof-plinth,Z-back,brick);
  B((R+x1)/2,plinth,(Z+back)/2,R-x1,roof-plinth,Z-back,brick);
  B((x0+x1)/2,soffit,(Z+back)/2,x1-x0,roof-soffit,Z-back,'#a05844');
  F((x0+x1)/2,soffit-.016,(Z+back)/2,x1-x0,Z-back,'#503a32');
  F((x0+x1)/2,plinth+.012,(Z+back)/2,x1-x0,Z-back,'#8f877b');
  for(let i=0;i<6;i++){
   const a=3.18-.47*i;
   B(x+3,i*.12+.028,Z+a/2,46,.12,a,S(stone,.99-.018*i));
   face(x-20,x+26,i*.12+.031,i*.12+.075,Z+a+.01,'#847c6d');
  }
  // Masonry bond courses where the deep shade of the entrance meets the sun.
  for(let k=0;k<27;k++){
   const y=.89+k*.355;
   if(y<=soffit){face(L,x0,y,y+.026,Z+.016,'#784638');face(x1,R,y,y+.026,Z+.016,'#784638')}
   else face(L,R,y,y+.026,Z+.016,'#814534');
  }
  for(const [lo,hi] of [[L,x0],[x1,R]]){
   for(let j=1;j<=6;j++){
    const u=lo+(hi-lo)*j/7;
    face(u,u+.052,plinth,roof-.1,Z+.021,'#814a3d');
   }
  }
  // Horizontal side glazing set behind a row of deep terracotta fins.
  for(const side of [-1,1]){
   const X=x+side*w*.5, X1=X+side*.048;
   const lighting=side<0?.91:1.05;
   for(const [bottom,top] of [[1.47,3.94],[5.67,8.25]]){
    const start=A+3, stop=Z-3.65, spacing=(stop-start)/19;
    for(let i=0;i<19;i++){
     const k=start+i*spacing;
     end(X1,k,k+spacing,bottom,top,'#293c42',lighting);
     end(X+side*.073,k+.21,k+spacing-.17,bottom+.14,top-.17,
       i%11===1?'#a69478':'#506d75',lighting*(.86+.19*N(i,bottom)));
     end(X+side*.104,k+spacing*.52,k+spacing*.52+.085,bottom,top,'#262f32');
     end(X+side*.107,k,k+spacing,bottom+1.66,bottom+1.76,'#233139');
     B(X+side*.15,bottom-.05,k,.34,top-bottom+.1,.31,S(brick,lighting*(.95+.15*N(i,3))));
    }
    B(X+side*.15,bottom-.18,(start+stop)/2,.35,.14,stop-start,cap);
   }
  }
  for(let k=0;k<17;k++){
   const u=L+3.6+k*(w-7.2)/17;
   face(u,u+3.65,1.5,7.7,A-.064,'#30494a');
   face(u+.19,u+3.46,1.69,4.31,A-.091,'#516c74');
   face(u+.19,u+3.46,4.54,7.5,A-.091,'#516c74',.88+N(k,26)*.25);
  }
  // The recessed glass at the foot of the drum faces the forecourt.
  const e=(x1-x0)/12;
  face(x0,x1,plinth,soffit,back+.02,'#202e31');
  for(let i=0;i<12;i++){
   const a=x0+i*e;
   face(a+.06,a+e-.06,.86,4.72,back+.065,i%5===0?'#87775e':'#47636a',.72+.24*N(i,24));
   face(a+.06,a+e-.06,4.85,7.08,back+.064,'#497079',.78+.26*N(i,44));
   if(i>=3&&i<=8){
    face(a+.12,a+e-.12,.88,3.55,back+.13,'#2d444c');
    face(a+(i%2===1?e-.37:.29),a+(i%2===1?e-.29:.37),1.48,2.54,back+.17,'#d6c6ac');
   }
   if(i%3===1)B(a+e*.5,plinth,Z-3.2,.64,soffit-plinth,.64,'#948679');
  }
  for(const side of [x0+.018,x1-.018])end(side,back,Z,plinth,soffit,reveal);
  B(x,roof-.14,z,w+.18,.15,d+.16,cap);
  const inscription=(u,v)=>[x+8.4+u,8.86+v,Z+.102];
  strokes('图书馆',inscription,8.55,2.15,'#f4c569',Q);
  // The front-left elevation contains a deep, dark band, divided by four piers.
  for(const [lo,hi,cols] of [[L+4,x0-3,5],[x1+4,R-3,3]]){
   const width=(hi-lo)/cols;
   for(let i=0;i<cols;i++){
    const u=lo+i*width, v=u+width-1.13;
    face(u,v,2.04,4.96,Z+.063,'#47322d');
    face(u+.16,v-.16,2.23,4.59,Z+.087,'#34474d');
    face(u+.17,v-.17,4.18,4.57,Z+.104,'#527078');
    face((u+v)/2-.055,(u+v)/2+.055,2.2,4.6,Z+.13,'#212e33');
    B((u+v)*.5,1.93,Z+.15,v-u+.14,.13,.35,cap);
   }
  }
  // Unitized curved curtain wall. Rows follow the captured spandrel rhythm;
  // hue changes smoothly around the arc; narrower seams catch the sky.
  const n=112,rx=w*.449,rz=d*.46;
  const pt=(i,Y,r=0)=>[x+(rx+r)*Math.cos(i*tau/n),Y,z+(rz+r)*Math.sin(i*tau/n)];
  const panel=(i,j,lo,hi,r,c,m=1)=>Q(pt(i,lo,r),pt(j,lo,r),pt(j,hi,r),pt(i,hi,r),c,m);
  const L0=roof-.02,H=h-.42;
  const bands=[0,.088,.19,.307,.475,.588,.684,.801,.94,1];
  for(let i=0;i<n;i++){
   const a=(i+.5)*tau/n;
   const glint=Math.pow(Math.max(0,Math.cos(a-2.61)),16);
   const light=.81+.14*Math.cos(a-2.69)+.095*Math.cos(5*a)+.22*glint;
   for(let j=0;j<bands.length-1;j++){
    const lo=L0+(H-L0)*bands[j],hi=L0+(H-L0)*bands[j+1];
    const k=N(i+9,j+11);
    const tint=j===0?'#3f5354':j===3?'#547586':j===7?'#87acbc':j===8?'#97b8c5':j===5?'#557c8e':'#7699a9';
    panel(i,i+1,lo,hi,0,tint,light*(.93+.135*k));
    panel(i,i+1,lo,lo+(j===4?.18:.076),.025,j===4?'#283f4c':'#334e5b',.95+glint*.27);
    if(j===2||j===6)panel(i,i+1,hi-.08,hi,.032,'#a2b6ba',.91+.13*N(i,6));
   }
   panel(i-.022,i+.022,L0,H,.054,'#284452',light);
   panel(i+.022,i+.041,L0,H,.062,'#a6bcc0',light);
   panel(i,i+1,H,H+.34,.15,'#ced3cd',.95+.1*Math.sin(a));
   panel(i,i+1,H+.34,H+.43,.18,'#52636b');
   T([x,h,z],pt(i,h,.17),pt(i+1,h,.17),'#9c9e98',1.015);
   panel(i,i+1,h+.66,h+.716,-.29,'#626f73');
   if(i%2===0)panel(i-.019,i+.019,h,h+.71,-.29,'#465861');
  }
  // Low central skylight above the roof; parapet remains dominant at eye level.
  const m=32;
  for(let j=0;j<m;j++){
   const pos=(k,r,Y)=>[x+r*Math.cos(tau*k/m),Y,z+r*Math.sin(tau*k/m)];
   Q(pos(j,14,h),pos(j+1,14,h),pos(j+1,13.5,h+.7),pos(j,13.5,h+.7),'#677f84');
   T([x,h+1.12,z],pos(j,13.5,h+.7),pos(j+1,13.5,h+.7),'#98b0b6',.92+.08*N(j,80));
  }
 }
 function clock(b,a){
  const {x,z,h}=b,{quad:Q,tri:T,box:B}=a,M=a.mat||((m,f)=>f());
  // VI 1074. From the south, the four white leaves converge on ONE
  // left-hand knuckle. The old symmetric corkscrew missed that silhouette.
  const white='#e3e5e2',k=h/8,square=1.17*k,shift=.573*k;
  const p=(u,y,v)=>[x+u*k,y*k,z+v*k];
  M(22,()=>{
   // Splayed granite plinth with a short bevel at the upper rim.
   const base=(s,y,dx)=>p(s*(1.63-y*.536),y,dx*(1.24-y*.506));
   for(const side of [-1,1]){
    Q(base(-1,.02,side),base(1,.02,side),base(1,.565,side),base(-1,.565,side),'#b6aca2',side>0?1.03:.82);
    Q(base(side,.02,-1),base(side,.02,1),base(side,.565,1),base(side,.565,-1),'#a7a59b',side>0?.98:.83);
    for(const u of [-1,1])Q(base(side,.02,u*.567),base(side,.02,u*.557),base(side,.56,u*.557),base(side,.56,u*.567),'#8c8e88');
   }
   B(x,.55*k,z,2.663*k,.062*k,1.916*k,'#aaa89e');
   strokes('甲子钟',(u,y)=>p(u,.343+y,1.269-.506*(.343+y)),1.149,.231,'#885447',Q);
   // Close the clipped support at its reverse as well. Vary the actual
   // relief of the four folds to retain shadows as the viewer walks by.
   const foot=[[-1.204,2.213,.411],[-.17,.591,.417],[.694,.591,.417],[1.073,.913,.421],[.828,1.067,.423],[1.089,2.314,.463]];
   const fill=(f,g,col,w)=>{
    for(let j=1;j<g.length-1;j++)T(f(g[0]),f(g[j]),f(g[j+1]),col,w);
   };
   const lower=(U)=>p(U[0],U[1],U[2]),rear=(U)=>p(U[0],U[1],-.418);
   fill(lower,foot,white,.963);fill(rear,foot,'#c9ccc8',.91);
   for(let j=0;j<foot.length;j++){
    const u=foot[j],v=foot[(j+1)%foot.length];
    Q(lower(u),lower(v),rear(v),rear(u),j===5?'#93958b':'#bfc1b8',j===0?.852:1);
   }
   const origin=[-1.204,2.213],tip=[.777,6.826];
   const leaves=[
     [[.21,6.832],tip,[1.006,6.177],[.714,5.634]],
     [[.714,5.634],[1.145,5.17],[.85,4.7]],
     [[.85,4.7],[.981,3.354],[.805,3.239]],
     [[.805,3.239],[.981,2.351],[1.092,2.335],[.913,2.146]]
   ];
   for(let j=0;j<4;j++){
    const q=[origin,...leaves[j]],d=.428+.087*j;
    const front=U=>p(U[0],U[1],U===origin?.412:d),back=U=>p(U[0],U[1],-.418);
    fill(front,q,white,[1.102,1.015,.94,1.059][j]);
    fill(back,q,'#b0b9b9',.951);
    for(let i=0;i<q.length;i++){
     const u=q[i],v=q[(i+1)%q.length];
     if(i===0&&j===0)Q(front(u),front(v),back(v),back(u),'#99a3a4');
     if(i>0&&i<q.length-1)Q(front(u),front(v),back(v),back(u),'#b3bcb7',.952);
    }
    const end=q.at(-1),out=p(end[0],end[1],d+.087);
    T(front(end),out,front(origin),'#abaea8',.959);
   }
   B(x+shift,h-square-.102*k,z,square*.852,.108*k,square*.855,'#8a8c80');
   B(x+shift,h-square,z,square,square,square,'#d9e2dd');
  });
  const dial=h-square*.5;
  for(let side=0;side<4;side++){
   const t=side*tau/4;
   const at=(u,v,d)=>[x+shift+Math.cos(t)*(square*.5+d)+Math.sin(t)*u,dial+v,z+Math.sin(t)*(square*.5+d)-Math.cos(t)*u];
   const pointer=(t,r0,r1,w,c,dep,delta=0)=>{
    const pt=(r,u)=>at((r*Math.sin(t)+(u+delta)*Math.cos(t))*square,(r*Math.cos(t)-(u+delta)*Math.sin(t))*square,dep*k);
    Q(pt(r0,-w),pt(r0,w),pt(r1,w),pt(r1,-w),c);
   };
   // Only 12 applied bars are visible. The quarter positions are split.
   for(let j=0;j<12;j++){
    const major=j%3===0,tick=tau*j/12;
    for(const s of major?[-1,1]:[0]){
     pointer(tick,major?.251:.279,.413,.025,'#757b77',.011,s*.027);
     pointer(tick,major?.263:.282,.427,major?.014:.022,'#202d30',.025,s*.027);
    }
   }
   pointer(-Math.PI*.49,-.034,.263,.021,'#253137',.043);
   pointer(Math.PI,-.044,.378,.013,'#27312f',.055);
   for(let i=0;i<10;i++){
    const q=t=>at(Math.cos(t)*.05*k,Math.sin(t)*.05*k,.068*k);
    T(at(0,0,.068*k),q(i*tau/10),q((i+1)*tau/10),'#363b39');
   }
  }
 }
 function star(b,a){
  const {x,z,h}=b,{box:B,quad:Q,tri:T,shade:S,noise:N}=a,M=a.mat||((m,f)=>f());
  // BUPT VI 1084. The span is nearly four fifths of the full height.
  // A thin central mast supports three bowed outriggers; the "rungs"
  // visible between them are transverse ties, not a habitable stair tower.
  const steel='#dbdcd2',chalk='#e7e4d9',k=h/36,cs=.539,sn=.8423;
  const p=(u,y,v)=>[x+(u*cs+v*sn)*k,y*k,z+(v*cs-u*sn)*k];
  const polar=(t,y,r)=>p(r*Math.cos(t),y,r*Math.sin(t));
  function band(ox,oz,r,R,y,Y,n,col,cap=false){
   const pt=(i,y,r)=>p(ox+r*Math.cos(i*tau/n),y,oz+r*Math.sin(i*tau/n));
   const c=p(ox,Y,oz);
   for(let i=0;i<n;i++){
    const l=.855+.183*Math.cos(i*tau/n+.49),u=pt(i,Y,R),v=pt(i+1,Y,R);
    Q(pt(i,y,r),pt(i+1,y,r),v,u,col,l);
    if(cap)T(u,v,c,col,1.075);
   }
  }
  const beam=(u,v,r,c)=>{
   const dx=v[0]-u[0],dy=v[1]-u[1],dz=v[2]-u[2];
   const m=Math.hypot(dx,dy,dz),t=Math.hypot(dx,dz);
   const i=t===0?[r,0,0]:[-r*dz/t,0,r*dx/t];
   const j=t===0?[0,0,r]:[-r*dy*dx/(m*t),r*t/m,-r*dy*dz/(m*t)];
   const edge=(p,a,b)=>p.map((k,l)=>k+i[l]*a+j[l]*b);
   const dirs=[[1,1],[-1,1],[-1,-1],[1,-1]];
   for(let k=0;k<4;k++){
    const a=dirs[k],b=dirs[(k+1)%4];
    Q(edge(u,...a),edge(v,...a),edge(v,...b),edge(u,...b),c,[1.08,.86,.71,.97][k]);
   }
  };
  // Thin cables need not cost four faces apiece. For the very shallow
  // bottom wires use vertical ribbons, with a separate sail-edge profile.
  const wire=(u,v,w=.014,col='#787873')=>{
   const off=(q,h)=>[q[0],q[1]+h,q[2]];
   Q(off(u,-w),off(v,-w),off(v,w),off(u,w),col);
  };
  const foot=.64,y1=22.34,y2=26.09,y3=33.76;
  const angle=(i,f)=>tau*(i/3+1/12)+.083*f+.795*f*f*f;
  const radius=f=>1.109+11.18*(1-f)*(1-f)*(1+.361*f-.803*f*f);
  const rib=(i,f)=>polar(angle(i,f),foot+(y1-foot)*f,radius(f));
  const through=(i,f,w,dy=0)=>{
   const t=angle(i,f);
   return polar(t,foot+(y1-foot)*f+dy,.418+(radius(f)-.418)*w);
  };
  M(4,()=>{
   for(let i=0;i<36;i++){
    const t=tau*i/36,u=tau*(i+1)/36;
    Q(polar(t,.039,5.41),polar(u,.039,5.41),polar(u,.039,7.44),polar(t,.039,7.44),S('#c5b7a1',.89+.112*N(i,x)));
   }
   for(let j=0;j<12;j++){
    const z0=6.33+j*1.72,y=.041;
    Q(p(-1.097,y,z0),p(1.097,y,z0),p(1.097,y,z0+1.699),p(-1.097,y,z0+1.699),S('#b3a99b',.91+.112*N(j,x)));
   }
  });
  M(22,()=>{
   band(0,0,5.46,5.42,.034,.13,40,'#b9ac98');
   band(0,0,5.42,5.12,.13,.13,40,'#d6c8b6');
   band(0,0,5.12,5.08,.12,.23,40,'#a59787',true);
   band(0,0,4.44,4.44,.229,.25,36,'#5b642f',true);
   band(0,0,1.19,1.12,.22,.37,22,'#a3755f',true);
   band(0,0,1.09,.89,.37,1.92,22,'#b58068',true);
   band(0,0,.58,.52,1.92,2.12,18,'#75716c',true);
   band(0,0,.492,.344,2.12,y1,16,'#ded8d0');
   band(0,0,.344,.231,y1,y2,10,'#d1ccc0');
   for(let i=0;i<3;i++){
    const t=angle(i,0),u=radius(0)*Math.cos(t),v=radius(0)*Math.sin(t);
    const [X,,Z]=p(u,0,v);
    band(u,v,1.26,1.24,.035,.73,16,'#a5745a',true);
    band(u,v,1.25,1.25,.73,.79,16,'#ba8971',true);
    B(X,.09,Z,1.59,.53,1.59,'#9d745d');
    for(let j=0;j<31;j++){
     const f=j/31;
     beam(rib(i,f),rib(i,f+1/31),.19-.067*f,steel);
    }
    // The low stepped patches of white sail hang on two wire sets. Their
    // free inside edge is curved; the spine is not an opaque web.
    for(let j=0;j<56;j++){
     const f=.0455+j*.01045;
     wire(through(i,f,0),through(i,f,1),.0208,'#8a837c');
    }
    for(let j=0;j<5;j++){
     const f=.067+j*.102,tip=through(i,f+.038,1),from=through(i,f-.039,0);
     const e=t=>through(i,f-.035+.07*t,.439+Math.sin(t*Math.PI)*.036,.067*t);
     wire(from,e(0),.019);wire(e(0),tip,.019);wire(e(1),tip,.018);
     for(let k=0;k<6;k++){
      T(e(k/6),e((k+1)/6),tip,j%2?'#e5e1d5':'#f1eee1',.82+.174*Math.sin(k*.54+i*1.82));
      wire(e(k/6),e((k+1)/6),.0165);
     }
    }
    // Deeper, staggered stringers bunch at the twisting throat.
    for(let j=0;j<12;j++){
     const f=.623+.336*(1-Math.pow(1-j/12,1.43));
     beam(rib(i,f),rib(i+1,f+.028),.056+.049*(1-f),'#d7cfba');
    }
    const crown=polar(angle(i,1)+.57,y2,1.51);
    beam(rib(i,1),crown,.123,steel);
    beam(rib(i,1),rib(i+1,1),.07,'#b5ab98');
   }
   // A blue fluted drum with three twisted outer fins,
   // following the crest and curved ribs in the official photograph.
   band(0,0,1.23,1.23,y2-.19,y2,28,'#a69b81',true);
   band(0,0,1.18,1.23,y2,y3,42,'#302375');
   band(0,0,1.24,1.24,y3,y3+.083,30,steel,true);
   for(let i=0;i<3;i++){
    const theta=angle(i,1)+.57;
    const edge=(u,w)=>{
     const t=theta+u*2.37,fold=Math.sin(Math.PI*u);
     return polar(t,y2+u*(y3-y2),1.28+(.17+fold*.86)*w);
    };
    for(let j=0;j<22;j++){
     const u=j/22,v=(j+1)/22;
     Q(edge(u,0),edge(u,1),edge(v,1),edge(v,0),chalk,.825+.158*Math.cos(j*.27+i*2.08));
     beam(edge(u,1),edge(v,1),.036,'#92887e');
     if(!(j%5))beam(edge(u,0),edge(u,1),.017,'#918b83');
    }
    beam(polar(theta,y2-.09,1.44),polar(theta,y3+.07,1.44),.073,'#d1c5ad');
    // Raised spiral on the flat blue section, drawn, not a pasted bitmap.
    const front=theta-.514;
    const crest=(u,v)=>polar(front+u/1.31,30.21+v,1.306);
    const swirl=(j,d)=>{const t=j*tau*1.53,r=.105+.66*j+d;return crest(Math.cos(t)*r,Math.sin(t)*r)};
    for(let j=0;j<36;j++){
     const t=j/36;
     Q(swirl(t,-.064),swirl(t,.061),swirl(t+1/36,.061),swirl(t+1/36,-.064),chalk);
    }
    beam(polar(theta,y3+.01,1.13),p(0,34.28,0),.045,steel);
   }
   band(0,0,.27,.15,33.77,34.35,10,'#93373c',true);
   beam(p(0,34.32,0),p(0,36,0),.018,steel);
  });
  // Trimmed bed circling the mast. Leave out temporary anniversary
  // signs and construction hoardings, neither is a permanent landmark.
  M(9,()=>{
   if(!a.crown)return;
   for(let i=0;i<42;i++){
    const t=i*tau/42,pl=polar(t,.47,3.54+.23*N(i,z)),v=N(x,i),color=S('#496036',.76+.391*v);
    a.crown(pl[0],pl[1],pl[2],.812+.19*v,.431+.137*N(i,x),color,6);
    if(i%2===0){
     const q=polar(t,.78,3.89);
     a.crown(q[0],q[1],q[2],.18,.172,'#a74939',4);
    }
   }
  });
 }
 function west(b,{box:B,quad:Q,shade:S,noise:N}){
  const {x,z,h}=b;
  // A relief of pierced aluminium against the rust brick base. Decorative
  // modules are non-encoded; the campus QR marks are not reproduced as URLs.
  const base=1.34, red='#a0523d', white='#dcdcd6';
  for(const e of [-1,1]){
   const u=z+e*13.48;
   B(x,.02,u,2.72,.17,11.65,'#aaa396');
   B(x,.19,u,2.1,base-.19,11.23,red);
   B(x,base-.055,u,2.14,.064,11.29,'#c48b6c');
   const front=(i,j)=>[x-1.105,.783+j,u+i];
   strokes('北京邮电大学',front,7.8,.894,'#ffcf83',Q);
   for(const side of [-1,1]){
    const a=e*side*.28, A=Math.cos(a),D=Math.sin(a);
    const pos=(v,Y,d)=>[x+v*D-d*A,Y,u+side*2.385+v*A+d*D];
    const panel=(l,r,m,n,d0,d1,c)=>{
     const p=(u,y)=>pos(u,y,d0),q=(u,y)=>pos(u,y,d1);
     Q(q(l,m),q(r,m),q(r,n),q(l,n),c);
     Q(p(l,m),p(r,m),p(r,n),p(l,n),c,.83);
     Q(p(l,m),q(l,m),q(l,n),p(l,n),c,.69);
     Q(p(r,m),q(r,m),q(r,n),p(r,n),c,.76);
     Q(p(l,n),q(l,n),q(r,n),p(r,n),c,1.08);
     Q(p(l,m),q(l,m),q(r,m),p(r,m),c,.65);
    };
    const hw=2.24,high=h-.084,size=23;
    const mark=(i,j)=>{
     const cell=Math.max(Math.abs(i-3),Math.abs(j-3));
     const cell2=Math.max(Math.abs(i-(size-4)),Math.abs(j-3));
     const cell3=Math.max(Math.abs(i-3),Math.abs(j-(size-4)));
     const k=Math.min(cell,cell2,cell3);
     if(k<5)return k===3||k<2;
     return N(i+side*12,j+e*3)>.463;
    };
    // A recessed, dark web keeps every isolated module attached.
    panel(-hw,hw,base,high,-.125,-.02,'#444d50');
    panel(-hw-.06,-hw,base,high,-.13,.257,white);
    panel(hw,hw+.06,base,high,-.13,.257,white);
    panel(-hw-.06,hw+.06,high,high+.065,-.13,.257,white);
    const r=(high-base)/size,s=2*hw/size;
    for(let j=0;j<size;j++){
     for(let i=0;i<size;){
      if(!mark(i,j)){i++;continue}
      const t=i;while(i<size&&mark(i,j))i++;
      panel(-hw+t*s,-hw+i*s,high-(j+1)*r,high-j*r,-.015,.228+.041*N(j,t),S(white,.971+.057*N(t,j)));
     }
    }
   }
  }
 }
 function south(b,{box:B,quad:Q,shade:S,noise:N}){
  const {x,z,h,w}=b;
  // 2023-12-02 built reference. The two pale wings never cross the central opening.
  const stone='#bcb7a8', edge='#313735', n=24, half=w*.168;
  for(const e of [-1,1]){
   const point=(t,y,d)=>[x+e*(half+w*.322*t),y,z+Math.sin(t*Math.PI*.82)*1.44+d];
   const top=t=>h*(.97-.06*t);
   for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n, b0=top(u)-2.66,b1=top(v)-2.66;
    const band=(s0,s1,t0,t1,wd,col,r=1)=>Q(point(u,s0,wd),point(v,s1,wd),point(v,t1,wd),point(u,t0,wd),col,r);
    for(const d of [-1.20,1.20]){
     band(b0,b1,top(u),top(v),d,stone,1.01+.06*N(i,e));
     band(top(u),top(v),top(u)+.18,top(v)+.18,d*1.038,edge);
     for(let j=1;j<8;j++){const o=j*.323;band(b0+o,b1+o,b0+o+.022,b1+o+.022,d*1.007,'#8e8d82');}
     for(let j=0;j<8;j++){
      if((i+j)%2===1){const o=j*.323,vv=u+.009;
       Q(point(vv,b0+o,d*1.011),point(vv+.001,b0+o,d*1.011),point(vv+.001,b0+o+.32,d*1.011),point(vv,b0+o+.32,d*1.011),'#a2a194');
      }
     }
    }
    Q(point(u,top(u),-1.21),point(v,top(v),-1.21),point(v,top(v),1.21),point(u,top(u),1.21),'#7e8279');
    Q(point(u,b0,-1.19),point(v,b1,-1.19),point(v,b1,1.19),point(u,b0,1.19),'#8b887c');
   }
   B(x+e*(half+.83),0,z,1.8,3.49,2.18,'#a6a49b');
   B(x+e*(half+.83),0,z,1.92,.33,2.3,'#6e716a');
   B(x+e*(half+w*.28),0,z+1,1.9,3.45,2.4,'#a7a49a');
   if(e===1){
    B(x+half+.83,.54,z+1.10,.77,2.50,.053,'#d6d4ca');
    [...'北京邮电大学'].forEach((char,i)=>{
     // strokes() expects at least 2 glyphs for spacing; rendering a single glyph uses only the initial offset.
     strokes(char,(u,v)=>[x+half+.83+u,2.78-i*.354+v,z+1.134],.28,.281,'#353632',Q);
    });
   }
  }
  // Slender blue paired-wing lamps visible beyond the gate in the 2023 photograph.
  for(let j=0;j<5;j++)for(const e of [-1,1]){
   const X=e*7.1,Z=z-7-j*13,Y=6.2;
   B(X,.02,Z,.105,Y,.105,'#8c9595');
   Q([X,Y,Z],[X-e*1.19,Y+.48,Z+.12],[X-e*.78,Y+.54,Z+.02],[X,Y+.31,Z-.10],'#42658a');
   Q([X,Y,Z],[X+e*1.38,Y+.63,Z+.16],[X+e*1.0,Y+.65,Z+.02],[X,Y+.31,Z-.10],'#51789f');
  }
 }
 window.ShaheDetail=(b,api)=>{
  if(b.type==='library'){library(b,api);return true}
  if(b.type==='bell'){clock(b,api);return true}
  if(b.type==='tower'){star(b,api);return true}
  if(b.type==='gate'&&b.orientation==='west'){west(b,api);return true}
  if(b.type==='gate'&&b.orientation==='south'){south(b,api);return true}
  return false;
 };
 window.ShaheDetail.strokes=strokes;
 window.ShaheDetail.sources=[
  {title:'北邮招生网 · 图书馆入口与玻璃幕墙实景',url:'https://zsb.bupt.edu.cn/__local/0/2F/99/65769E684F8343E79175522FDC5_6AFAC660_137511.png'},
  {title:'北邮招生网 · 沙河西门立体二维码墙实景',url:'https://zsb.bupt.edu.cn/info/1044/1700.htm'},
  {title:'北邮新闻网 · 甲子钟与景观牌实景',url:'https://news.bupt.edu.cn/ddh15/info/1005/1566.htm'},
  {title:'N509FZ · 2023 年 12 月沙河南门建成实拍（CC BY-SA 4.0）',url:'https://commons.wikimedia.org/wiki/File:BUPT_Shahe_Campus_(20231202143149).jpg'},
  {title:'北京邮电大学 · 南门弧墙设计效果图（非竣工测绘）',url:'https://n.sinaimg.cn/spider20210525/541/w1080h261/20210525/ad98-kqpyffz5757553.jpg'},
  {title:'北邮视觉形象识别系统 · 星塔塔身与顶部实景',url:'https://vi.bupt.edu.cn/__local/F/31/27/F9983E2BB7A2F164E26F01C4573_D9FEFE66_DD520F.jpg'}
 ];
})();
