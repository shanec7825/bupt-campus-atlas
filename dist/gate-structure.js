/* Entrance elevations • ratios from the public photographic views below, not measured plans.
   Local u points to the right of an arriving visitor, v points out of campus.
   No raster texture, no external requests. Text is redrawn in strokes. */
(() => {
 'use strict';
 const panels = new Map(), title='北京邮电大学';
 const letters={
  '北':['3.8,.8 3.8,9.7','.54,4.4 3.66,4.2','.6,8.4 3.7,6.9','6.2,.75 6.06,8.5 6.43,9 8.56,9 9.3,8.4 9.4,6.96','9.45,3.15 6.17,5'],
  '京':['4.4,.4 5.28,1.75','.6,2.1 9.5,1.96','2.4,3.49 2.4,5.88','2.5,3.44 7.7,3.32 7.65,5.67 2.55,5.73','5.1,5.81 5,9.23 4.58,9.46 3.28,9.12','2.85,6.81 1,8.75','7.12,6.64 9.02,8.65'],
  '邮':['.8,2.89 .8,9','.87,2.9 5.05,2.86 5,8.54 .86,8.54','1,5.7 4.92,5.63','3,.6 2.9,8.41','6.55,1.14 6.47,9.78','6.64,1.16 9.4,1.04 8.04,4.39 9.3,5.91 9.2,7.5 8.3,7.85 7.53,7.6'],
  '电':['1.26,2.18 1.18,7.33','1.31,2.28 8.57,2.07 8.45,6.86 1.2,7','1.41,4.6 8.55,4.47','4.87,.43 4.78,8.37 5.1,9.21 8.79,9.17 9.32,8.52 9.46,7.67'],
  '大':['.65,3.9 9.38,3.48','5,.46 4.68,4.22 4,6.16 2.69,7.78 .65,9.4','5.23,3.7 6.02,5.63 7.24,7.46 9.57,9.12'],
  '学':['1.87,.75 3.02,2.4','4.36,.46 5.17,2.09','8.21,.46 6.91,2.71','1.21,2.79 .73,4.82','1.26,2.98 9.16,2.79 8.75,4.35','2.72,4.42 7.18,4.28 5.25,5.96 5.2,8.9 4.7,9.45 3.53,9.14','.51,6.82 9.66,6.62'],
 };
 function strokes(word,at,width,size,ink,Q,cast=false){
  let offset=-width*.5;
  for(const key of word){
   for(const s of letters[key]){
    const pts=s.split(' ').map(e=>e.split(',').map(Number));
    for(let j=1;j<pts.length;j++){
     const [a,b]=pts[j-1],[c,d]=pts[j];
     const f=.34/Math.hypot(c-a,d-b),dx=(c-a)*f,dy=(d-b)*f;
     const p=(u,v)=>at(offset+u*size*.1,(5-v)*size*.1);
     if(cast){
       // The relief at the West Gate is brushed, not a monoline font.
       // Offset the two edges differently to give long strokes ink weight.
       const A=j===1?1.24:.92,B=j===pts.length-1?.587:1.17;
       const rise=.079;
       const t=(x,y)=>p(x+(5-y)*.082,y+(4-x)*rise);
       Q(t(a-dy*A-dx*.81,b+dx*A-dy*.81),t(a+dy*A-dx*.37,b-dx*A-dy*.37),
         t(c+dy*B+dx*.71,d-dx*B+dy*.71),t(c-dy*B+dx*.12,d+dx*B+dy*.12),ink);
       if(j===pts.length-1&&Math.abs(c-a)>.88&&d>b+.56){
        Q(t(c+dy*B,d-dx*B),t(c+dx*2.17,d+dy*2.17),
          t(c+dx*2.09-dy*.19,d+dy*2.09+dx*.19),t(c-dy*B,d+dx*B),ink);
       }
       continue;
     }
     Q(p(a-dy-dx*.38,b+dx-dy*.38),p(a+dy-dx*.38,b-dx-dy*.38),
       p(c+dy+dx*.35,d-dx+dy*.35),p(c-dy+dx*.35,d+dx+dy*.35),ink);
    }
   }
   offset+=(width-size)/Math.max(1,word.length-1);
  }
 }
 // Condensed incised letters below the Chinese name, on stone/brick. 3×5 grid.
 const english='BEIJING UNIVERSITY OF POSTS AND TELECOMMUNICATIONS';
 const alphabet={A:'c17e 68',B:'c015786 89da',C:'2059ce',D:'c015be',E:'20ce 68',F:'20c 68',G:'2059ce86',I:'02 1d ce',J:'02 2ad9',K:'0c 26e',L:'0ce',M:'c042e',N:'c0e2',O:'139db51',P:'c01586',R:'c01586 7e',S:'2048ec',T:'02 1d',U:'09db2',V:'0d2',Y:'072 7d'};
 function smallText(at,w,h,c,Q){
   const dx=w/english.length,cell=h*.25;
   [...english].forEach((key,j)=>{
    for(const line of (alphabet[key]||'').split(' ')){
     const point=v=>[(j-english.length/2+.12+v%3*.36)*dx,(2-Math.floor(v/3))*cell];
     for(let i=1;i<line.length;i++){
      const [a,b]=point(parseInt(line[i-1],16)),[e,f]=point(parseInt(line[i],16));
      const t=h*.077/Math.hypot(e-a,f-b),x=t*(b-f),y=t*(e-a);
      Q(at(a+x,b+y),at(a-x,b-y),at(e-x,f-y),at(e+x,f+y),c);
     }
    }
   });
 }
 function frame(id,b,api){
   const {x,z,name}=b,{box,quad:Q,tri:T,shade:S,noise:N,slab}=api;
   const nx=name==='西门'?-1:name==='东门'?1:0,nz=nx?0:1;
   const p=(u,y,v)=>[x+u*nz+v*nx,y,z-u*nx+v*nz];
   const bounds=[];
   panels.set(id+name,bounds);
   function barrier(u,v,w,d){
     const [X,,Z]=p(u,0,v);
     bounds.push([X,Z,(nz?w:d)/2+.24,(nz?d:w)/2+.24]);
   }
   function B(u,y,v,w,h,d,c,solid=false){
     box(...p(u,y,v),nz?w:d,h,nz?d:w,c);
     if(solid)barrier(u,v,w,d);
   }
   const F=(u,y,v,w,d,c,m)=>slab(...p(u,y,v),nz?w:d,nz?d:w,c,m);
   const Z=(u,y,v,w,h,c,l=1)=>Q(p(u-w/2,y,v),p(u+w/2,y,v),p(u+w/2,y+h,v),p(u-w/2,y+h,v),c,l);
   const I=(u,y,v,w,h,c)=>strokes(title,(a,b)=>p(u+a,y+b,v),w,h,c,Q);
   const E=(u,y,v,w,h,c)=>smallText((a,b)=>p(u+a,y+b,v),w,h,c,Q);
   function windows(u,y,v,w,h,n,c='#63838b'){
     B(u,y,v-.074,w,h,.148,'#354751');
     const a=w/n;
     for(let j=0;j<n;j++){
      const x=u+(j+.5)*a-w/2,g=N(j,5);
      Z(x,y+.055,v+.014,a-.048,h-.116,S(c,.91+.17*g));
      Z(x,y+h*.74,v+.024,a-.065,h*.224,S(c,.73+.12*g));
      Z(x-a/2+.049,y+.061,v+.034,.028,h-.116,'#9badad');
     }
     B(u,y-.045,v-.025,w+.10,.061,.29,'#7f8988');
   }
   return {p,Q,T,S,N,B,F,Z,I,E,barrier,windows,M:(m,f)=>api.mat?api.mat(m,f):f()};
 }
 function bronze(at,Q,T){
  const pt=(i,r)=>at(r*Math.cos(i*Math.PI/24),r*Math.sin(i*Math.PI/24));
  for(let i=0;i<48;i++){
   for(const [o,k,c] of [[1,.95,'#603828'],[.95,.919,'#b19073'],[.919,.70,'#673a29'],[.70,.654,'#573023']])
    Q(pt(i,o),pt(i+1,o),pt(i+1,k),pt(i,k),c);
   if(i<24||i%2===0)Q(pt(i+.11,.877),pt(i+.49,.877),pt(i+.49,.734),pt(i+.11,.734),'#c39b74');
  }
  for(let i=-6;i<=6;i++){
   let h=-i*.063+.20,w=.59*Math.sqrt(1-h*h/.4);
   if(i<0)w*=.75;
   Q(at(-w,h),at(w,h),at(w,h-.022),at(-w,h-.022),'#694335');
  }
  T(at(-.58,.01),at(.50,.085),at(.64,-.04),'#663120');
  T(at(.03,-.11),at(.23,-.27),at(.30,-.54),'#633627');
 }
 // Shahe, facing north. Centre: built 2023 photograph, 510px opening / 247px total.
 // Left elevation: BUPT June 2026 admissions film, 72.88s; front dark bronze plaque
 // is on a lower wall, in front of neither the opening nor its floating upper wing.
 function south({p,Q,T,S,N,B,F,Z,I,E,windows}){
   const stone='#dbc8b6',cap='#3a3837',dark='#877c74',inner=6.48;
   F(0,.026,4.4,14.6,26.5,'#55565a','road');
   for(const s of [-1,1]){
    F(23.56*s,.027,8.15,32.4,24,'#b8b3aa','plaza');
    F(7.36*s,.029,11.15,.2,19.1,'#c8c0b2','concrete');
    F(7.53*s,.03,11.15,.16,19.1,'#807978','concrete');
    // Radius adapted to the 1:13 elevation. Two sill heights (upper portal,
    // middle return) and a shorter canopy over the ribbon of recessed glass.
    for(const [start,end,y0,y1,d] of [[inner,23.8,3.49,6.07,-.15],[12.4,26.5,3.08,5.34,.98],[16.2,29.2,2.69,4.54,2.03]]){
     const n=16,pos=(t,y,v)=>p(s*(start+t*(end-start)),y,d+.96*t*t+v);
     for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n;
      const layer=(a,b,f,col,k=1)=>Q(pos(u,a,f),pos(v,a,f),pos(v,b,f),pos(u,b,f),col,k);
      layer(y0,y1,.54,stone,.99+.04*N(i,y1));layer(y0,y1,-.61,stone,.81);
      layer(y1,y1+.132,.61,cap);layer(y1-.037,y1,.58,dark);
      layer(y1,y1+.132,-.64,cap);
      Q(pos(u,y1+.132,.61),pos(v,y1+.132,.61),pos(v,y1+.132,-.64),pos(u,y1+.132,-.64),cap,1.31);
      Q(pos(u,y0,.54),pos(v,y0,.54),pos(v,y0,-.61),pos(u,y0,-.61),dark);
      const rows=Math.round((y1-y0)/.316),dy=(y1-y0)/rows;
      for(let j=0;j<rows;j++){
       const a=y0+j*dy,k=u+(j%2?.46:.013)/n;
       layer(a,a+.014,.565,'#b19e91');
       Q(pos(k,a,.565),pos(k+.001,a,.565),pos(k+.001,a+dy,.565),pos(k,a+dy,.565),'#baa898');
      }
     }
     for(const t of [0,1]){
       Q(pos(t,y0,-.61),pos(t,y0,.54),pos(t,y1,.54),pos(t,y1,-.61),stone,.79);
       Q(pos(t,y1,-.64),pos(t,y1,.61),pos(t,y1+.132,.61),pos(t,y1+.132,-.64),cap);
     }
    }
    // Narrow, full-depth inner pylon. Upright name tablet faces the street.
    for(const [u,v,w,h,d] of [[9.19,0,.71,3.56,2.6],[13.13,.57,1,3.16,2.8],[16.77,1.1,1.02,3.11,3.9],[22.94,1.35,1.05,3,4.02],[26.62,1.56,.96,3.4,3.44]]){
      B(s*u,.018,v,w,h,d,stone,true);
      B(s*u,.018,v,w+.04,.12,d+.04,dark);
      for(let i=1;i* .318<h;i++)Z(s*u,.318*i,v+d/2+.014,w,.014,'#b7a99b');
    }
    if(s>0){
      B(9.19,.45,1.335,.54,2.59,.06,'#f5f0e5');
      [...title].forEach((a,i)=>strokes(a,(u,v)=>p(9.19+u,2.81-.41*i+v,1.39),.275,.276,'#302d29',Q));
    }
    B(s*20.06,.024,-.37,13.32,3.2,3.18,'#626762',true);
    windows(s*14.91,.21,1.32,3.71,2.89,4,'#547383');
    windows(s*19.84,.30,1.94,5.84,2.44,7,'#84a9b2');
    B(s*19.84,.02,1.83,5.91,.27,.42,'#454647');
    B(s*25.19,.018,1.95,4.4,2.83,2.08,stone,true);
    // Continuous pale return marked by a narrow joint between blocks;
    // the west section carries the crest. Far east return is inferred.
    for(const [u,w,v,h] of [[30.54,10.9,3.2,4.68],[38.77,5.28,3.47,4.85]]){
      B(s*u,.015,v-.49,w,h,.98,stone,true);
      B(s*u,h,v-.49,w+.09,.118,1.08,cap);
      for(let j=1;j<13;j++)Z(s*u,h*j/13,v+.017,w,.017,'#bba799');
      B(s*(u-w/2-.075),.02,v-.57,.15,h,.75,'#9b6d53',true);
    }
    F(32*s,.032,4.04,19,1.01,'#6a813b','grass');
    // Join the flanking fan of paving to, but not across, the central asphalt.
    for(const [r,w,c,dy] of [[18.46,.44,'#cbc5bd',.033],[21.85,.82,'#b9ada1',.034],[21.85,.77,'#a77864',.037]]){
      const a0=Math.asin(7.66/(r-w/2)),a1=r===21.85&&dy>.036?1.11:1.371;
      const at=(a,k)=>p(s*Math.sin(a)*(r+k),dy,Math.cos(a)*(r+k));
      for(let k=0;k<38;k++){
       const a=a0+(a1-a0)*k/38,b=a0+(a1-a0)*(k+.986)/38;
       Q(at(a,-w/2),at(a,w/2),at(b,w/2),at(b,-w/2),c,.968+N(k,r)*.06);
      }
    }
    for(let j=0;j<5;j++){
     const X=s*6.4,Y=5.92,V=-7-j*12.7;
     B(X,.02,V,.093,Y,.093,'#848e95');
     for(const a of [-1,1]){
      Q(p(X,Y,V),p(X+a*1.26,Y+.43,V),p(X+a*.54,Y+.31,V+.02),p(X,Y-.20,V+.01),'#1464a1');
      Q(p(X,Y+.18,V),p(X+1.64*a,Y+.61,V),p(X+1.64*a,Y+.566,V),p(X,Y+.115,V),'#254b69');
     }
    }
   }
   bronze((u,v)=>p(-32.51+.89*u,2.38+.89*v,3.253),Q,T);
   I(-29.52,2.57,3.261,4.05,.59,'#572d20');
   E(-29.52,1.966,3.26,4.06,.128,'#653422');
 }
 // Gate-specific cast brass. Keep the small engraved glyphs elsewhere.
 // An expanded 5 × 7 skeleton gives B, G and S distinct bowls at arm's
 // length. These are hand-drawn strokes, not an embedded typeface.
 function gateBrass(p,Q,u,y,z,w,h,ink){
   const type={
    A:'062046 1434',B:'06003041423344453606 0333',C:'4130100105163645',
    D:'06003041453606',E:'40000646 0333',F:'400006 0333',
    G:'41301001051636454323',I:'0040 2026 0646',J:'0040 3035261605',
    L:'000646',M:'0600244046',N:'06004640',O:'301001051636454130',
    P:'06003041423303',R:'06003041423303 2346',S:'413010010213334445361605',
    T:'0040 2026',U:'000516364540',V:'002640',Y:'002340 2326'
   };
   const glyphW=w/english.length;
   [...english].forEach((key,j)=>{
    if(!type[key])return;
    for(const line of type[key].split(' ')){
     for(let i=2;i<line.length;i+=2){
      const a=Number(line[i-2]),b=Number(line[i-1]),c=Number(line[i]),d=Number(line[i+1]);
      const x=(j-english.length/2+.14+a*.18)*glyphW,t=(3-b)*h/6;
      const dx=(c-a)*.18*glyphW,dy=(b-d)*h/6;
      const k=.061*h/Math.hypot(dx,dy),ex=k*dx,ey=k*dy;
      const at=(v,f)=>p(u+x+dx*v+ex*(v-.5)-ey*f,y+t+dy*v+ey*(v-.5)+ex*f,z);
      Q(at(0,-1),at(0,1),at(1,1),at(1,-1),ink);
     }
    }
   });
 }
 // The admissions photographs look inward along the right-hand wall and
 // outward past the centre pylon. The name is on the wall, not the pylon.
 // The pale paved forecourt continues *through* the gateway. The two
 // images show a slotted line under the centre plinth, yellow hatching
 // at the street end and a dark threshold. Exact extents are inferred.
 function westTerrace({p,Q,S,N,B,F,Z,M}){
   const top=(x,z,w,h,c,y=.051)=>Q(p(x-w/2,y,z-h/2),p(x+w/2,y,z-h/2),p(x+w/2,y,z+h/2),p(x-w/2,y,z+h/2),c);
   const strip=(u,v,x,z,t,h,c)=>{
     const e=t*.5/Math.hypot(x-u,z-v),dx=(z-v)*e,dz=(x-u)*e;
     Q(p(u-dx,h,v+dz),p(x-dx,h,z+dz),p(x+dx,h,z-dz),p(u+dx,h,v-dz),c);
   };
   M(44,()=>{
    for(const [u,w,shade] of [[-14.748,17.156,'#bebdb4'],[-5.863,.614,'#a5a59f'],[0,11.112,'#b8b9b6'],[5.863,.614,'#a6a7a1'],[12.956,13.572,'#bcbbb5']]){
     for(let k=0;k<3;k++)top(u,-6.814+11.81*k,w,11.81,shade);
    }
   });
   // Edge blocks laid individually with tiny dark reveals at their joins.
   for(const s of [-1,1]){
    for(let k=0;k<30;k++){
      const z=-12.7195+(k+.5)*1.181;
      top(6.167*s,z,.15,1.175,S('#92948f',.9+N(9,k)*.16),.056);
      top(6.216*s,z,.026,1.172,'#ddd7cd',.058);
      top(6.076*s,z,.031,1.176,'#747876',.057);
    }
   }
   // Narrow grate broken into rectangular removable sections.
   top(0,.9,.113,23.647,'#4d5454',.056);
   top(-.069,.9,.025,23.642,'#838786',.057);
   top(.061,.9,.022,23.642,'#8e928e',.057);
   for(let k=0;k<22;k++){
     const z=-10.223+1.067*k;
     top(0,z,.115,.038,'#939796',.058);
     for(let j=0;j<13;j++)top(0,z+.063+j*.081,.108,.023,'#747b7a',.058);
   }
   for(const z of [-8.641,-8.529]){
    top(0,z,15.41,.089,'#6f716d',.059);
    top(0,z-.031,15.41,.017,'#444b49',.061);
   }
   for(const u of [.734,-.734]){
     top(u,-2.593,.741,.526,'#5c6363',.056);
     for(let k=0;k<12;k++)top(u,-2.83+.043*k,.729,.015,'#8e9190',.058);
     for(let k=0;k<4;k++)top(u-.32+.21*k,-2.591,.017,.517,'#979791',.060);
   }
   // Worn diagonal paint: short offset chips break up a flat yellow line.
   for(const u of [-5.745,3.617])top(u,16.324,.088,8.981,'#cfa948',.064);
   for(const v of [11.845,20.805])top(-1.064,v,9.441,.088,'#d0a83e',.064);
   for(let j=-3;j<=3;j++){
     for(const s of [-1,1]){
       const q=j*2.341,lo=Math.max(-4.671,-4.469-q),hi=Math.min(4.671,4.469-q);
       strip(-1.064+lo,16.324+s*(lo+q),-1.064+hi,16.324+s*(hi+q),.072,.065+j*.0003+s*.00012,S('#d5ae51',.932+.102*N(j,s)));
     }
   }
   for(let j=0;j<8;j++){
    const q=.539*j;
    strip(2.104,9.871-q,4.098,9.871-q,.079,.064,'#cfa348');
   }
   // Small inset verge on the sheltered side of the name wall.
   const k=19.92;
   for(let j=0;j<20;j++){
     const r=10.22-.854*j;
     B(k,.065,r,.354,.123,.844,S('#bfb7aa',.87+.195*N(r,75)));
     B(k-.166,.061,r,.037,.042,.832,'#837e77');
   }
 }
 // p(u,y,v): south along the sign, elevation, west towards Nanfeng Road.
 function westCourt({p,Q,S,N,B,F,Z,M,barrier}){
   const u=13.87,v=7.905,w=11.61,d=.455,front=v+d*.5;
   M(43,()=>B(u,.031,v,w,2.391,d,'#b76046',true));
   // Coping laid on end, a return pier, two courses of darker brick.
   B(u,2.422,v,w+.05,.169,d+.04,'#a35942');
   for(let j=0;j<102;j++){
    const q=w/102;
    Z(u+(j-50.5)*q,2.43,front+.023,q-.011,.148,S('#a65444',.83+N(314,j)*.24));
   }
   for(let k=0;k<2;k++)Z(u,.276+k*.082,front+.007,w,.075,'#77382e');
   M(43,()=>B(u+w*.5+.063,.031,v,.39,2.647,.602,'#934733',true));
   // Lettering stands proud of the mortar. Two relief planes avoid a
   // baked cast shadow in the wall texture when the visitor moves.
   M(45,()=>{
    for(const [dx,dy,z,col] of [[.024,-.041,.039,'#451f16'],[0,0,.077,'#edbf63'],[-.009,.014,.08,'#ffe293']]){
     // Long horizontal strokes rise slightly on the cast inscription.
     strokes(title,(a,b)=>p(u-.37+dx+a+.051*b,1.566+dy+b+.012*(a%1.495),front+z),8.24,.938,col,Q,true);
     if(z<.08)gateBrass(p,Q,u+dx,.815+dy*.57,front+z,10.963,.226,z<.04?col:'#f5ce73');
    }
    // Stylised circular crest. Small-scale lettering on the real seal is
    // not transcribed. The rings are original, not texture-mapped photos.
    for(const [r,t,z,col] of [[.391,.08,.037,'#52251b'],[.381,.058,.078,'#f6d579'],[.276,.021,.079,'#ddaf57']]){
     const at=(i,a)=>p(8.73+Math.cos(Math.PI*i/16)*a,1.956+Math.sin(Math.PI*i/16)*a,front+z);
     for(let i=0;i<32;i++)Q(at(i,r),at(i+1,r),at(i+1,r-t),at(i,r-t),col);
    }
    const hub=(x,y)=>p(8.73+x,1.925+y,front+.084);
    for(let k=-1;k<2;k++){
     const a=.025+k*.067;
     Q(hub(-.221,a+.126),hub(.221,a-.013),hub(.215,a-.055),hub(-.224,a+.086),'#f2c56e');
    }
    Z(8.72,1.771,front+.08,.054,.353,'#ffdf81');
   });
   // A shallow bed with separate leaf and flower profiles instead of a
   // ribbon of coloured boxes. Colour order from the right-hand view.
   F(u,.057,v+1.533,w+.63,3.11,'#998674','plaza');
   // Keep the compost below the raised curb, in short raster spans:
   // the long planar top otherwise hides the plants in Canvas mode.
   barrier(u,9.52,w+.164,2.74);
   for(let j=0;j<18;j++)F(u+(j-8.5)*(w+.164)/18,.073,9.52,(w+.18)/18,2.74,'#3c4e27',3);
   B(u,.052,10.912,w+.19,.147,.121,'#a79f90');
   const tuft=(x,z,h,w,c,f)=>{
    const b=.126;
    const top=(a,y,d)=>p(x+w*a,b+h*y,z+w*d);
    const seed=N(x,z),a=N(z,x+.247);
    const l=top(-.65,.708+a*.247,.17),m=top(-.12,1,.35),r=top(.652,.732+seed*.207,.063);
    Q(top(-.61,0,.164),top(.63,0,.15),r,l,S(c,.776));
    Q(l,r,top(.568,.836+.218*a,-1.106),top(-.594,.673+.26*seed,-1.125),S(c,.987+seed*.27));
    Q(l,r,top(.553,.791+.214*a,.321),m,S(c,.68+seed*.36));
    if(f){
     // Break up straight edging with irregularly inclined petals and
     // leaves. The rear-facing petals ensure the flowers hold overhead.
     const ay=.854+.211*a,an=Math.PI*seed;
     for(let j=0;j<3;j++){
      const angle=an+j*Math.PI*.67,r=.224+.149*N(j+x,a);
      const dx=Math.sin(angle)*r,dz=Math.cos(angle)*r*1.446;
      const u=dx*.51+.281*(a-.381),v=dz*.81+.129-seed*.447;
      Q(top(u-dz*.34,ay,v+dx*.49),top(u+dx*.9,ay+.24,v+dz),
        top(u+dz*.42,ay+.247,v-dx*.59),top(u-dx*.49,ay+.11,v-dz*.39),S(f,.89+.29*N(z+j,x)));
     }
     Q(top(-.491,.757,.131),top(-.181,.789,.051),top(.126,1.097,-.894),top(-.263,.88,-.15),S(c,1.184));
    }
   };
   M(12,()=>{
    for(let j=0;j<31;j++){
     const a=N(73,j);
     tuft(20.37+.398*N(17,j),3.8+j*.294,.486+a*.529,.487,S('#4b682e',.735+.55*N(792,j)));
    }
    for(let k=0;k<6;k++)for(let j=0;j<51;j++){
     const g=N(j+31,k),x=u+(j-25)*.227+(g-.5)*.142,z=8.568+k*.432+.174*(N(k+8,j)-.5);
     tuft(x,z,k===0?.392+.122*g:.163+g*.136+.013*(5-k),.313,
      S(k===0?'#315126':'#507126',.722+.454*g),k===0?null:
      x<10.26+.78*(5-k)?'#f9c221':k<3?'#7462b4':g<.11?'#f16b3c':'#d72e35');
    }
   });
   // Thin welded railing, with a break at each guard house; open vehicle
   // lanes on either side of the centre marker and no gate across them.
   for(const s of [-1,1]){
    const a=s*7.748;
    for(const [near,far] of [[-11.143,-7.551],[7.554,8.005]]){
     const L=far-near,t=(near+far)*.5;
     for(const y of [.166,1.045])B(a,y,t,.061,.047,L+.066,'#8c979c');
     const num=Math.round(L/.186);
     for(let j=0;j<=num;j++){
      const post=j%11===0||j===num,v=near+L*j/num;
      if(post){
       B(a,.122,v,.064,1.015,.064,'#77878c');
       B(a,.042,v,.35,.103,.186,'#657377');
      }else{
       Q(p(a,.194,v),p(a+.022,.194,v+.02),p(a+.022,1.056,v+.02),p(a,1.056,v),'#79868b');
       Q(p(a,.194,v+.021),p(a+.019,.194,v),p(a+.019,1.056,v),p(a,1.056,v+.021),'#abb6b6');
      }
     }
    }
   }
 }
 // Decorative, deliberately non-encoded motifs in white pierced panels.
 // BUPT admissions W exterior and reverse cour d'honneur images show one small
 // 2 × 2 freestanding marker in the middle and a pair of much taller portals.
 function west(env){
   const {p,Q,S,N,B,F,Z,windows,M}=env;
   const brick='#843f32',paper='#ecebe5',iron='#5c6160',a=1.49;
   westTerrace(env);
   function panel(u,y,v,r,turn,inside=false){
    const at=(i,j,d)=>turn?p(u+d,y+j,v+i):p(u+i,y+j,v+d);
    const rect=(x,y,w,h,c,d)=>Q(at(x,y,d),at(x+w,y,d),at(x+w,y+h,d),at(x,y+h,d),c);
    rect(-r/2,0,r,r,'#7d8485',0);
    rect(-r/2+.023,.023,r-.046,r-.046,paper,inside?-.016:.016);
    const n=Math.abs(u)<1.6?19:inside?12:15,t=(r-.141)/n;
    const bit=(i,j)=>{
      const d=Math.min(Math.max(Math.abs(i-2),Math.abs(j-2)),Math.max(Math.abs(i-n+3),Math.abs(j-2)),Math.max(Math.abs(i-2),Math.abs(j-n+3)));
      return d<4?d===2||d===0:N(i+14+Math.floor(Math.abs(u)),j+6+Math.floor(y))>.51;
    };
    for(let j=0;j<n;j++)for(let i=0;i<n;){
      if(!bit(i,j)){i++;continue}
      const l=i++;while(i<n&&bit(i,j))i++;
      rect(-r/2+.079+l*t,r-.079-(j+1)*t,(i-l)*t,t,inside?'#606565':'#465255',inside?-.034:.034);
    }
   }
   function base(u,v,w,h,d){
     M(43,()=>B(u,.025,v,w+.11,h,d+.11,brick,true));
     for(let j=1;j<=13;j++)Z(u,h*j/14,v+d/2+.073,w+.06,.012,'#653328');
     B(u,h+.02,v,w+.16,.072,d+.16,'#ac6852');
   }
   const h=1.56;
   B(0,.024,0,5.07,.131,3.7,'#b2a998');
   base(0,0,3.34,h,2.93);
   B(0,1.65,0,2*a,2*a,2*a,iron);
   for(const s of [-1,1])for(let j=0;j<2;j++)for(const k of [-1,1]){
     panel(k*a*.5,1.65+j*a,s*(a+.01),a,false,s<0);
     panel(s*(a+.01),1.65+j*a,k*a*.5,a,true,s<0);
   }
   B(0,1.65+2*a,0,3.1,.078,3.1,paper);
   westCourt(env);
   // Admissions' inbound photo shows a white double-framed opening in
   // the lowest front row, but all four code planes on the reverse.
   B(.038,1.621,1.568,1.372,1.056,.092,'#e8e7df');
   for(const i of [-1,1]){
    Z(.038+i*.318,1.694,1.628,.572,.898,'#577685');
    Z(.038+i*.318,2.328,1.634,.552,.237,'#788c8b');
   }
   B(0,1.598,1.592,1.55,.074,.228,'#949fa3');
   for(const side of [-1,1]){
    const offset=side*1.694;
    // Reader boxes sit flush with the central plinth. No virtual
    // ticket barrier is introduced across the travel path.
    B(offset,.098,1.927,.353,.839,.322,'#d4a124');
    B(offset,.937,1.927,.353,.067,.322,'#e8c14a');
    Z(offset,.674,2.098,.238,.189,'#39484c');
    B(offset,.061,2.218,.135,.694,.13,'#5b5c50');
    for(let j=0;j<3;j++)Z(offset,.132+j*.206,2.29,.139,.083,'#efd64e');
   }
   // Compare the wall and the reverse photograph. Long QR elevation
   // recedes *along* the road, not across it. Each short return has two
   // panels. The side aperture spans the middle four bays of the ten.
   for(const s of [-1,1]){
    const u=s*9.25;
    const pier=(k)=>k<3||k>6;
    // White stripwork instead of printing black squares on a white box.
    // Openings reveal the sky, opposite screens and the shade inside.
    function lace(u,y,v,turn,side,seed){
     const uv=turn?(x,h)=>p(u,h+y,v+x):(x,h)=>p(u+x,h+y,v);
     const tone=turn?(s===side?.936:.793):side>0?.967:.841;
     // One face per bay. Procedural clipping in Shahe's shader, or a
     // single perspective-projected path on the Canvas fallback.
     M(46,()=>Q(uv(0,0),uv(a,0),uv(a,a),uv(0,a),S('#e5e8e5',tone+.046*N(u,v+y))));
    }
    for(const r of [-1,1]){
     // Masonry guard rooms at either end, with a narrow lintel, a
     // sliding window and lamps facing the centre line.
     const v=r*3.5*a;
     M(43,()=>B(u,.026,v,2*a+.098,h,3*a+.093,'#995341',true));
     B(u,h+.015,v,2*a+.128,.074,3*a+.123,'#a55b45');
     const foot=u-s*(a+.061),A=(i,j,d)=>p(foot-s*d,j,v+i);
     const face=(i,j,w,h,d,c)=>Q(A(i,j,d),A(i+w,j,d),A(i+w,j+h,d),A(i,j+h,d),c);
     face(-.847,.331,1.695,.998,.016,'#472f24');
     face(-.805,.383,1.614,.911,.038,'#c7cdd3');
     for(let j=0;j<2;j++){
       face(-.749+j*.76,.44,.725,.817,.046,j?'#355362':'#627579');
       face(-.749+j*.76,1.046,.725,.034,.05,'#a4b0bc');
     }
     B(foot-s*.092,.339,v,.154,.06,1.713,'#838d95');
     for(const k of [-1,1]){
       B(foot-s*.085,1.137,v+k*1.473,.151,.177,.132,'#5a5954');
       face(k*1.473-.054,1.171,.109,.109,.176,'#dbcea3');
     }
    }
    for(const side of [-1,1]){
     for(let k=0;k<10;k++)for(let j=pier(k)?0:2;j<4;j++)
       lace(u+side*a,1.65+j*a,(k-5)*a,true,side,j*11+k+14*s);
     for(const col of [2,5]){
      const v=col*a*side;
      for(let k=-1;k<1;k++)for(let j=0;j<(col===2?2:4);j++)
       lace(u+k*a,1.65+j*a,v,false,col===2?-side:side,side*j*7+k+col*19);
     }
     for(const q of [-2,2,-5,5]){
      B(u+side*(a-.026),1.647,q*a,.044,(Math.abs(q)===5?4:2)*a,.054,'#a3b2bf');
     }
     for(let j=0;j<5;j++){
      const len=j<2?3:10;
      for(const v of len===3?[-3.5*a,3.5*a]:[0])
       B(u+side*(a-.031),1.65+j*a,v,.065,.034,len*a,'#bdc5cd');
     }
    }
    // Soffit: transparent grid with deep ribs, no solid slab behind.
    for(let k=0;k<=9;k++)B(u,1.65+2*a,(k-4.5)*4*a/9,2*a,.048,.091,'#7f8482');
    for(let k=0;k<=4;k++)B(u+(k-2)*a*.5,1.66+2*a,0,.067,.069,4*a,'#868f95');
    for(let k=0;k<=4;k++)B(u,1.63+4*a,(k-2)*2.5*a,2*a,.065,.084,'#acb3be');
    for(const r of [-1,1])B(u,1.646+4*a,r*5*a,2*a+.053,.045,.061,'#f2f4ee');
   }
 }
 // Haidian west, VI 1055 and the 2026 film at 00:29. The earlier photograph
 // has changed fascia trim; preserve today's continuous cream slab and reveals.
 function westCity({B,F,Z,I}){
   const stone='#e5c6a5',base='#bc9f84',trim='#ebd6bf',joint='#ba9f84';
   for (const row of [-1,1]){
    const d=1.57*row;
    for(const u of [-9.27,-4.93,4.93,9.27]){
     B(u,.015,d,1.32,6.20,1.36,stone,true);
     for(let j=1;j<7;j++)Z(u,.89*j,d+.694,1.32,.009,'#ceb59e');
     B(u,6.215,d,1.44,.11,1.52,base);
     B(u,6.325,d,1.49,.73,1.58,stone);
     Z(u,6.383,d+.814,1.31,.61,base);
     Z(u,6.44,d+.839,1.21,.50,trim);
     B(u,7.055,d,1.59,.089,1.68,joint);
     B(u,7.144,d,1.61,.72,1.7,stone);
    }
    B(0,6.36,d,19.93,.595,1.024,stone);
    B(0,6.29,d,19.93,.07,.84,base);
    F(0,6.285,d,19.93,.84,'#8c7966');
    for(let j=-25;j<=25;j++){
     if(Math.abs(Math.abs(j*.37)-4.93)<.78||Math.abs(j*.37)>8.58)continue;
     B(.37*j,6.954,d,.141,.65,.50,stone);
    }
    B(0,7.50,d,19.93,.37,.84,base);
   }
   for(const u of [-9.27,-4.93,4.93,9.27])B(u,6.43,0,1.09,.57,3.14,base);
   for(const [y,h,w,d,c] of [[7.855,.21,22.33,5.29,stone],[8.065,.14,22.27,5.04,base],
     [8.205,.28,22.53,5.48,'#cebda5'],[8.485,.065,22.49,5.4,'#927e65'],
     [8.55,.65,22.68,5.62,trim],[9.20,.10,22.53,5.45,'#a69075'],[9.30,.15,22.81,5.68,stone]]){
     B(0,y,0,w,h,d,c);F(0,y-.004,0,w,d,'#ac9b83');
   }
   for(let j=-7;j<=7;j++)Z(j*1.46,8.55,2.83,.013,.65,'#d3c4ad');
   I(0,6.996,2.48,7.18,.967,'#715227');
   I(0,7.031,2.51,7.18,.967,'#ffdc75');
   for(const s of [-1,1]){
     const u=s*12.19;
     B(u,.024,.11,4.17,3.54,4.75,stone,true);
     B(u,3.56,.08,4.3,.64,4.9,stone);
     B(u,3.51,.08,4.26,.083,4.87,base);
     Z(u,.86,2.51,2.54,2.34,base);
     Z(u,.96,2.527,2.33,2.14,'#42545c');
     for(const q of [-1,1])Z(u+.64*q,.96,2.544,.063,2.14,'#b3b9b6');
     Z(u,2.61,2.557,2.37,.067,'#b3b9b6');
     F(u,.036,3.24,4.98,1.43,'#7e9a46','grass');
   }
 }
 // Haidian east, looking west, VI 1056 and N509FZ (March 2022).
 // Low red-lettered granite sign on the north/right, independent pavilion left.
 function eastCity({B,F,Z,I,E,N,S,windows,p,Q}){
   const u=9.48;
   B(u,.02,1.48,8.4,2.86,.91,'#a8a6a2',true);
   for(let j=1;j<3;j++)Z(u,.967*j,1.95,8.4,.017,'#747474');
   for(let j=1;j<6;j++)Z(u+(j-3)*1.4,.08,1.95,.014,2.8,'#8a8581');
   I(u,2.02,1.979,6.54,.993,'#592c2a');
   I(u,2.048,2.003,6.54,.993,'#bf302f');
   E(u,1.149,2.003,7.57,.165,'#9d2828');
   B(u,.024,2.34,7.83,.23,.76,'#5b554a');
   for(let j=0;j<22;j++)B(u+(j-10.5)*.348,.133,2.38,.37,.75+N(j,2)*.12,.75,S('#42572e',.87+.28*N(j,1)));
   const a=-8.58;
   B(a,.024,-.68,5.72,.951,4.43,'#868680',true);
   B(a,.972,-.935,5.64,2.11,3.76,'#5c605e');
   windows(a,.98,1.415,5.66,2.095,5,'#617677');
   Z(a,1.61,1.449,5.77,.090,'#d4dbd3');
   for(let j=-4;j<=4;j++)Z(a+j*.616,.99,1.47,.064,j%2===0?2.05:.61,'#d9dad0');
   for(const s of [-1,1]){
     B(a+s*2.795,.966,-.755,.1,2.126,4.369,'#4c666d');
     for(let j=-2;j<=2;j++)B(a+s*2.80,.97,-.717+j*1.037,.15,2.119,.098,'#d5d7ce');
   }
   B(a,3.082,-.62,6.52,.711,5.3,'#acaea8');
   F(a,3.078,-.62,6.52,5.3,'#676966');
   B(a,3.792,-.62,6.55,.098,5.34,'#c2c3bc');
   // The 2022 east elevation shows a metal return over the top of the
   // sports wing, not a solid blue curtain-wall box. Keep the blue temporary
   // tents, vehicles, pedestrians and winter leaf loss out of the base mesh.
   const shell='#bfc1bd',seam='#8a908f';
   B(-20.92,.025,-19.65,24.88,7.72,7.3,shell,true);
   for(let j=-3;j<=3;j++)Z(-20.92+j*3.12,.13,-15.95,.032,7.53,seam);
   for(let j=1;j<5;j++)Z(-20.92,1.547*j,-15.944,24.87,.031,seam);
   windows(-21.0,4.125,-15.71,18.44,1.155,19,'#727e81');
   B(-20.92,7.732,-16.09,25.12,.25,.75,'#ccd0cc');
   B(-20.92,7.81,-22.35,24.94,3.08,1.07,'#485154');
   B(-20.92,10.91,-18.11,25.24,.414,9.03,'#d2d5d1');
   for(let i=0;i<23;i++){
    const u=-33.21+i*1.109;
    Z(u,10.9,-13.57,.023,.441,'#656866');
    B(u,10.78,-18.14,.086,.142,8.79,seam);
   }
   const at=(x,t)=>p(x,7.871+t*3.05,-16.03+t*2.44);
   for(let j=0;j<17;j++){
    const x=-33.3+1.54*j;
    Q(at(x,0),at(x+.114,0),at(x+.114,1),at(x,1),'#dce1dd');
    B(x,7.73,-17.42,.139,3.17,.14,'#838989');
    B(x,7.73,-20.6,.102,3.17,.102,'#5e6769');
    for(const h of [8.37,9.62]){
     B(x,h,-18.89,.1,.093,3.33,'#697070');
    }
    if(j<16){
     const L=(A,H)=>p(x+A,H,-17.507);
     Q(L(0,7.98),L(.098,7.98),L(1.63,10.84),L(1.528,10.84),'#859296');
    }
   }
   for(let k=1;k<=5;k++)Q(at(-33.3,k/6),at(-8.5,k/6),at(-8.5,k/6+.02),at(-33.3,k/6+.02),'#adb5b4');
   // Turn the silver screen round the corner toward the booth. The beams
   // recede into the image, leaving open sky between the wall and the eave.
   const lo=-33.351,hi=-14.01,l=hi-lo,c=(lo+hi)/2,start=-16.01,stop=-3.73;
   const nr=(start+stop)*.5,run=stop-start;
   B(c,.025,nr,l,8.11,run,shell,true);
   B(c,8.103,nr,l+.179,.215,run+.137,'#d7d8d2');
   B(c-4.99,8.307,nr-.38,l-10,3.62,run-.83,'#505858');
   B(c+.902,11.916,nr+.849,l+1.882,.482,run+1.922,'#c3c5bf');
   B(c+.909,12.387,nr+.855,l+1.914,.106,run+1.99,'#dbddd8');
   for(let k=0;k<13;k++){
    const U=hi-.058-l*k/12;
    Z(U,.052,stop+.033,.03,8.119,'#989c94');
    B(U,8.238,stop-.051,.12,3.68,.146,'#778080');
    B(U,11.711,nr+.619,.162,.207,run+1.71,'#818889');
    Z(U,11.918,stop+1.842,.046,.513,'#757a76');
   }
   for(let j=1;j<6;j++)Z(c,1.361*j,stop+.028,l,.038,'#919690');
   windows(c,4.101,stop+.147,l-.514,1.251,18,'#7c8582');
   const side=(y,V,w,h,colour,u=hi+.031)=>Q(p(u,y,V-w*.5),p(u,y,V+w*.5),p(u,y+h,V+w*.5),p(u,y+h,V-w*.5),colour);
   for(let j=1;j<6;j++)side(1.361*j,nr,run,.036,'#969a98');
   for(let i=0;i<7;i++)side(.033,stop-.377-i*1.739,.026,8.075,'#8c8e8b');
   for(let k=0;k<13;k++)side(4.039,stop-.604-.909*k,.806,1.345,'#717a79',hi+.068);
   for(const rail of [3.93,5.398])B(hi+.058,rail,nr,.172,.105,run,'#d2d5cf');
   const elbow=(y,v)=>p(hi+.094+y*1.696,8.293+y*3.651,v);
   for(let j=0;j<11;j++){
    const v=stop-j*run/10;
    Q(elbow(0,v),elbow(0,v-.131),elbow(1,v+1.661),elbow(1,v+1.792),'#d9dad5');
    B(hi+.091,8.313,v,.152,3.628,.139,'#777a75');
    B(hi-.922,11.692,v,5.449,.249,.155,'#737979');
    B(hi+1.892,11.931,v+1.741,.082,.521,.054,'#868884');
    if(j<10)Q(p(hi+.207,8.354,v),p(hi+.207,8.354,v-.103),p(hi+.207,11.826,v-1.239),p(hi+.207,11.826,v-1.136),'#6c7b79');
   }
   for(let j=1;j<6;j++){
    const f=j/6,v=stop+1.776*f;
    Q(elbow(f,v),elbow(f,start),elbow(f+.018,start),elbow(f+.018,v),'#909997');
    Z(c,8.264+j*.605,stop+.044,l,.068,'#78807c');
   }
   // A lower silver return, with a thin clerestory and boxed cornice.
   B(-7.425,.025,-22.63,3.52,8.83,14.312,'#b7b9b6',true);
   B(-7.44,8.83,-22.05,3.98,.245,15.55,'#d0d2ce');
   for(let j=0;j<7;j++)Z(-7.411,.46+j*1.202,-15.466,3.501,.031,'#8e958f');
   for(let k=0;k<7;k++){
    B(-5.63,5.837,-16.644-k*1.83,.096,1.18,1.71,S('#7c8a8b',.91+.16*N(k,8)));
    B(-5.563,6.407,-16.644-k*1.83,.055,.049,1.82,'#cccabe');
   }
   // Low black iron rails continue the ends of the wall and pavilion.
   for(const s of [-1,1]){
    const edge=s<0?-11.596:14.112;
    for(let j=0;j<4;j++){
     const y=edge+j*3.56*s;
     B(y,.018,1.42,.564,2.651,.74,'#d1be97',true);
     B(y,2.638,1.42,.713,.129,.822,'#dfcca6');
     B(y,.021,1.42,.687,.395,.864,'#c1ac84');
     if(j===3)continue;
     const mid=y+1.78*s;
     B(mid,.023,1.443,3.166,.425,.642,'#ac9e87',true);
     for(const h of [.57,1.822,1.98])B(mid,h,1.43,3.128,.062,.098,'#323638');
     for(let i=0;i<17;i++){
      const q=mid+(i-8)*.175;
      B(q,.422,1.45,.046,1.774,.052,'#2f3537');
      B(q,2.134,1.45,.075,.058,.083,'#414345');
     }
    }
   }
   // Folded rail at the sign; the centre remains walkable.
   for(let j=0;j<7;j++){
    B(4.493+j*.115,.075,1.405,.046,1.39,.583,'#535456',true);
    B(4.493+j*.115,.079,1.709,.066,1.29,.044,'#b5b7b6');
   }
   for(let i=0;i<3;i++){
    const v=-.412-2.16*i;
    for(const h of [.188,.986])B(-3.316,h,v,.072,.048,2.16,'#deddd3',h>.9);
    for(let j=0;j<13;j++)B(-3.316,.203,v-.996+.161*j,.04,.8,.044,'#efede2');
    B(-3.316,.054,v-.997,.072,1.02,.071,'#c8c9c9',true);
    B(-3.316,.041,v-.997,.52,.092,.19,'#aaa9a3');
   }
 }
 // In the entrance photograph on the school guide, the opposite building
 // is a two-storey white block. That same map labels it 基建修缮部. Avoid
 // inferring the outer shape or today's operation of the parcel station.
 function westRepair(b,{p,Q,S,N,B,F,Z,M}){
   const w=b.w,d=b.d,y=b.h,v=d/2;
   const face='#dadcd8',light='#e7ebe9',trim='#c8cbc8';
   M(43,()=>{
    B(0,.026,0,w,y-.083,d,face);
    B(0,.028,0,w+.19,.361,d+.172,'#979e9e');
    B(0,y-.078,0,w+.089,.157,d+.086,trim);
    B(0,y+.077,0,w+.186,.064,d+.164,'#b0b9b8');
    // Concrete parapet and the fine shadow behind it.
    B(0,y-.31,v+.031,w+.074,.043,.067,'#b7bdbb');
    B(0,3.387,v+.028,w+.041,.046,.071,'#c4c9c9');
    B(0,.069,v+.315,w+.103,.079,.584,'#a5a8a6');
   });
   const bay=w/8;
   function pane(u,lv,dir){
    const t=lv*3.178+1.098,bg=dir*v,q=N(lv+u,14.7);
    const front=(a,h,l,H,c,r)=>Z(u+a,t+h,bg+dir*r,l,H,c);
    M(21,()=>{
     front(0,-.059,1.934,1.682,'#5c6464',.063);
     front(0,0,1.858,1.587,S('#356276',.88+q*.236),.087);
     front(0,1.169,1.856,.408,S('#3d5a67',1+q*.19),.097);
     // A few pale shades are visible behind the double panes.
     if(q>.37)front(q>.8?.47:-.47,.029,.854,.423+.731*q,S('#8badae',.91+q*.14),.108);
    });
    M(16,()=>{
     for(const i of [-1,0,1])front(.921*i,0,.048,1.589,light,.121);
     for(const n of [0,1.145,1.55])front(0,n,1.901,.048,light,.135);
     B(u,t-.098,bg+dir*.074,2.002,.078,.225,'#bec6c4');
     B(u,t+1.626,bg+dir*.071,1.995,.04,.154,'#e5e8e4');
    });
    if(dir<0)return;
    // Low external condensers, left of the window. Only the facade
    // visible from the west gate receives the grille, cuff and conduit.
    const o=u-1.067,k=t-.543;
    if(lv>0&&q<.21)return;
    M(16,()=>{
     B(o,k,bg+.208,.667,.489,.337,S('#c3caca',.831+q*.18));
     front(-1.092,-.493,.388,.385,'#728085',.392);
     for(let j=0;j<5;j++)front(-1.093,-.450+j*.071,.381,.017,'#9ca8a8',.408);
     for(const i of [-1,1])B(o+i*.216,k-.061,bg+.172,.055,.072,.423,'#788387');
     B(o-.294,k+.152,bg+.055,.038,.4,.061,'#9b9e9d');
    });
   }
   for(const dir of [-1,1])for(let j=0;j<8;j++)for(let lv=0;lv<2;lv++){
    const u=bay*(j-3.5);
    if(j===4&&!lv&&dir>0){
     Z(u,.087,v+.088,2.012,2.606,'#566369');
     for(const i of [-1,1])Z(u+i*.485,.104,v+.103,.914,2.322,'#47646d');
     for(const i of [-1,0,1])B(u+i*.959,.099,v+.112,.047,2.411,.046,light);
     B(u,2.72,v+.315,2.622,.106,.79,trim);
     B(u,.031,v+.263,2.278,.088,.555,'#999d9b');
    }else pane(u,lv,dir);
   }
   M(16,()=>{
    for(let j=1;j<8;j++)Z((j-4)*bay,.439,v+.043,.022,y-.751,trim);
    for(const side of [-1,1])for(let lv=0;lv<2;lv++)for(let j of [-1,1]){
      const at=(z,h)=>p(side*(w*.5+.012),lv*3.178+h,j*2.069+z);
      Q(at(-.879,1.065),at(.879,1.065),at(.879,2.644),at(-.879,2.644),'#456473');
      B(side*(w*.5+.034),lv*3.178+1.041,j*2.069,.075,1.632,.049,light);
      B(side*(w*.5+.031),lv*3.178+2.245,j*2.069,.076,.055,1.803,light);
    }
   });
   // Raised red roof title in the school photograph; no assumed neon.
   for(let i=0;i<6;i++){
    const u=(i-2.5)*2.971-3.16;
    B(u,y+.133,v-.482,.058,1.385,.062,'#67716f');
    B(u+.388,y+.133,v-.49,.039,.973,.057,'#71807a');
   }
   B(-3.16,y+.632,v-.49,16.47,.031,.049,'#697576');
   M(12,()=>{
    for(const [x,h,c] of [[.026,-.022,'#6e2630'],[0,0,'#ad2e41']]){
     strokes(title,(a,j)=>p(-3.16+x+a+.036*j,y+1.083+h+j,v-.332-x),16.267,1.403,c,Q);
    }
   });
   F(0,.043,v+1.741,w+.181,3.359,'#c4c3ba',3);
 }
 const models={shahe:{'南门':south,'西门':west},haidian:{'西门':westCity,'东门':eastCity}};
 function draw(id,b,api){
   if(id==='shahe'&&b.name==='基建修缮部'){
     westRepair(b,frame(id,b,api));return true;
   }
   if(b.type!=='gate')return false;
   const run=models[id]?.[b.name];
   if(!run)return false;
   if(id==='haidian'&&b.name==='西门'&&api.mat&&window.BuptHaidianPrecinct){
    api.mat(21,()=>run(frame(id,b,api)));
   }else run(frame(id,b,api));
   return true;
 }
 draw.blocked=(id,x,z)=>{
   if(!models[id])return false;
   for(const name in models[id]){
     const a=panels.get(id+name);
     if(a&&a.some(([X,Z,w,d])=>Math.abs(x-X)<w&&Math.abs(z-Z)<d))return true;
   }
   return false;
 };
 // Simulate pierced sheet, not black glyphs on solid white planes.
 // The pattern follows the negative space of corner targets; it is
 // deliberately unencoded. Path caches are independent of the camera.
 const masks=new Map();
 function cutGrid(seed,n){
   const key=n*23+seed;
   if(masks.has(key))return masks.get(key);
   const runs=[],rim=.043,gap=(1-2*rim)/n;
   const solid=(x,y)=>{
    const r=Math.min(Math.max(Math.abs(x-3),Math.abs(y-3)),Math.max(Math.abs(x-3),Math.abs(y-n+4)),Math.max(Math.abs(x-n+4),Math.abs(y-n+4)));
    if(r<5)return r===2||r===4;
    return ((x*217+y*77+x*y*303+seed*13*(x+y+2))%101)<55;
   };
   for(let j=0;j<n;j++)for(let i=0;i<n;){
    if(!solid(i,j)){i++;continue;}
    const l=i++;while(i<n&&solid(i,j))i++;
    runs.push(rim+l*gap,rim+j*gap,rim+i*gap,rim+(j+1)*gap);
   }
   runs.push(0,0,.993,rim,0,1-rim,.993,.994,0,rim,rim,1-rim,1-rim,rim,.993,1-rim);
   masks.set(key,runs);return runs;
 }
 // Perspective-correct scoring for the unaccelerated renderer. Reuse
 // the fill path as a clip so seams stop at curbs and movement masks.
 draw.canvasSlab=(g,q,cam,w,h,dot,dusk,moving)=>{
   const a=q.raw.p;
   const l=Math.max(Math.min(...a.map(v=>v[0])),cam.x-18),r=Math.min(Math.max(...a.map(v=>v[0])),cam.x+18);
   const t=Math.max(Math.min(...a.map(v=>v[2])),cam.z-18),b=Math.min(Math.max(...a.map(v=>v[2])),cam.z+18);
   if(l>=r||t>=b)return;
   const K=cam.F*h*.5,V=cam.front,U=cam.side,W=cam.up,dx=cam.x,dz=cam.z,dy=a[0][1]-cam.y;
   const line=(x,z,u,v)=>{
     let A=[x-dx,dy,z-dz],B=[u-dx,dy,v-dz],a=dot(A,V),b=dot(B,V);
     if(Math.max(a,b)<=.41)return;
     if(a<.41||b<.41){
       const C=A.map((p,i)=>p+(B[i]-p)*(.41-a)/(b-a));
       if(a<.41){a=.41;A=C}else{b=.41;B=C}
     }
     g.moveTo(w*.5+K*dot(A,U)/a,h*.5-K*dot(A,W)/a);
     g.lineTo(w*.5+K*dot(B,U)/b,h*.5-K*dot(B,W)/b);
   };
   g.save();g.clip();
   const draw=(offset)=>{
     g.beginPath();
     for(let j=Math.ceil((l+432-offset)/1.181);j*1.181-432+offset<r;j++){
       const x=j*1.181-432+offset;
       line(x,t,x,b);
     }
     for(let j=Math.ceil((t-offset)/.617);j*.617+offset<b;j++){
       const z=j*.617+offset;
       line(l,z,r,z);
     }
     g.stroke();
   };
   g.strokeStyle=dusk?'rgba(26,25,34,.32)':'rgba(33,35,40,.257)';
   g.lineWidth=Math.min(1.4,.53+.57*h/830);
   draw(0);
   if(!moving&&q.d-q.raw.extent<9){
     g.strokeStyle=dusk?'rgba(255,224,180,.054)':'rgba(242,246,242,.324)';
     g.lineWidth*=.74;draw(.017);
   }
   g.restore();
 };
 draw.canvasPierce=(g,q,cam,w,h,dot,evening,moving)=>{
   if(q.d>91)return false;
   const plane=q.raw.p;
   const X=cam.x,Y=cam.y,Z=cam.z;
   const O=[plane[0][0]-X,plane[0][1]-Y,plane[0][2]-Z];
   const U=[plane[1][0]-plane[0][0],0,plane[1][2]-plane[0][2]];
   const A=cam.F*.5*h,P=cam.front,R=cam.side,T=cam.up;
   const d0=dot(P,O),dx=dot(P,U),dy=P[1]*1.49;
   if(d0+Math.min(0,dx)+Math.min(0,dy)<.217)return false;
   const u0=dot(R,O),ux=dot(R,U),uy=R[1]*1.49;
   const v0=dot(T,O),vx=dot(T,U),vy=T[1]*1.49;
   const point=(a,b,first)=>{
     const q=A/(d0+dx*a+dy*b);
     const x=w*.5+(u0+ux*a+uy*b)*q,y=h*.5-(v0+vx*a+vy*b)*q;
     if(first)g.moveTo(x,y);else g.lineTo(x,y);
   };
   const bright=evening?.56:1, color=q.c;
   const seed=Math.floor(10*Math.abs(plane[0][0]+plane[0][1]*3.61+plane[0][2]))%23;
   const side=1.49*A/Math.max(.1,d0);
   const n=moving||side<28?15:21;
   if(side<8||(moving&&side<19))return false;
   const runs=cutGrid(seed,n);
   const paint=(c)=>'rgb('+color.map((x,k)=>Math.min(252,Math.round(17+(x*232+(evening?[-12,2,27][k]:0))*bright*c))).join(',')+')';
   g.fillStyle=paint(1);g.beginPath();
   for(let i=0;i<runs.length;i+=4){
      const x=runs[i],y=runs[i+1],X=runs[i+2],Y=runs[i+3];
      point(x,y,true);point(X,y);point(X,Y);point(x,Y);g.closePath();
   }
   g.fill();
   if(!moving&&side>=23){
     g.strokeStyle=paint(.668);g.lineWidth=Math.min(2.4,.4+side*.004);
     g.beginPath();point(.002,.991,true);point(.993,.991);point(.993,.002);g.stroke();
   }
   return true;
 };
 window.BuptGateStructure=draw;
})();
