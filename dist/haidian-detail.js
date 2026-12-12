/* 海淀 · 西土城路 10 号 / local architectural studies
   Original procedural geometry. Elevations inferred from BUPT VI 1055, 1057, 1058.
   Front of the west entrance and the tower: −X. +Z is the viewer's right.
   The footprints and all navigation remain in haidian.js. */
(() => {
'use strict';
const ivory='#e4e4dd', porcelain='#eff0ed', alloy='#a5b0b8', ink='#263e53', sill='#718392';
const pi=Math.PI,T=2*pi;
const word=[
 // 北 京 邮 电 大 学 : strokes in a 10x10 cell, in reading order facing east
 [[3.9,1,3.8,9],[1,4.6,3.8,4.3],[.8,8.1,3.7,6.8],[6.1,.9,5.9,8.1,6.4,8.9,8.9,8.8,9.4,7.1],[9,3.3,6.1,5.4]],
 [[4.6,.3,5.4,1.7],[.7,2.35,9.2,1.95],[2.3,3.35,2.45,5.55,7.7,5.3,7.75,3.1,2.4,3.35],[5.2,5.6,5.1,9,4.4,9.45,3.5,8.7],[3.2,6.7,1.05,8.6],[7.1,6.5,9.25,8.2]],
 [[1.1,2.9,1.35,8.5,5.2,8,5.1,2.5,1.1,2.9],[1.3,5.6,5.1,5.2],[3.1,.7,3.3,8.1],[6.4,1.7,6.45,9.5],[6.4,1.7,9.1,1.1,7.6,4.3,9,5.8,9,7.2,8.5,7.65,7.4,7.25]],
 [[1.65,2.55,2.05,7.6],[1.8,2.55,8.15,2,7.9,6.65,2,7.05],[1.95,4.75,8.05,4.4],[4.8,.45,4.85,8.2,5.45,8.95,8.75,8.85,9.4,7.3]],
 [[.85,4,9,3.35],[5.25,.6,4.85,4.25,3.95,6.4,2.5,8,.8,9.15],[5.15,3.85,6.35,6.3,8.1,8.05,9.5,8.95]],
 [[2,.9,3.1,2.55],[4.45,.4,5.25,2.25],[8.05,.65,6.7,2.65],[1.35,2.95,.7,4.85],[1.25,3.15,9.35,2.7,8.7,4.3],[2.85,4.7,7.1,4.4,5,6],[5,6,5.2,8.6,4.8,9.5,3.6,8.9],[.85,6.95,9.15,6.4]]
];
function study(b,{box,flat,quad,tri,drum,noise,shade,mat}){
 const M=(id,fn)=>mat?mat(id,fn):fn();
 const {name,x,z,w,d,h}=b;
 const W=(X,Z,Y,D,H,C)=>quad([X,Y,Z-D/2],[X,Y,Z+D/2],[X,Y+H,Z+D/2],[X,Y+H,Z-D/2],C);
 const N=(X,Z,Y,D,H,C)=>quad([X-D/2,Y,Z],[X+D/2,Y,Z],[X+D/2,Y+H,Z],[X-D/2,Y+H,Z],C);
 function inscription(X,Y,spacing,size,C,center=z,mirror=1){
   word.forEach((ch,j)=>{for(const pts of ch)for(let k=0;k<pts.length-2;k+=2){
     const a=pts[k],c=pts[k+1],u=pts[k+2],v=pts[k+3],length=Math.hypot(u-a,v-c);
     const q=(u-a)/length, s=(v-c)/length, z0=center+mirror*(j-2.5)*spacing;
     const point=(i,j,t,f)=>[X,Y+(5-j-s*f-q*t)*size/10,z0+mirror*(i-5+q*f-s*t)*size/10];
     const wb=k===0?.28:.4, we=k===pts.length-4?.32:.41;
     quad(point(a,c,wb,-.19),point(a,c,-wb,-.19),point(u,v,-we,.24),point(u,v,we,.24),C);
   }});
 }
 if(name==='东门'){
   // 2022-03-24 photograph, view from Xingtan Road: low name wall and separate side pavilion.
   const sign=z-8.1, sx=x+1.8;
   box(sx,0,sign,1.65,.90,10.25,'#4d5143');
   box(sx,.37,sign,1.20,1.72,10.0,'#aaa69a');
   box(sx,2.09,sign,1.31,.16,10.08,'#c1bdae');
   for(let j=0;j<12;j++)W(sx+.607,sign+(j-5.5)*.83,.42,.026,1.61,'#bdb9ac');
   inscription(sx+.621,1.46,1.25,.93,'#8d2d28',sign,-1);
   const hall=z+9;
   box(x-1.65,.23,hall,4.2,2.82,6.4,'#a9ada6');
   box(x-1.54,3.05,hall,4.55,.32,6.96,'#b8b9ae');
   for(let j=-2;j<=2;j++){W(x+.467,hall+j*1.13,.98,1.00,1.47,'#405258');W(x+.49,hall+j*1.13,.98,.049,1.47,'#b3b4ab');}
   for(let j=0;j<17;j++){
    box(sx+.93,.01,sign+(j-8)*.53,.55,.33,.48,shade('#555c39',.85+.22*noise(j,7)));
   }
   return true;
 }
 if(name==='大龙邮票石雕'){
   // Hand-built silhouette based on BUPT's 2025 report; no photo texture or exact survey.
   const at=(u,v)=>[x+u,.34+(u+1.2)*.36,z+v];
   box(x,0,z,2.55,.35,3.45,'#666d69');
   for(let i=0;i<12;i++)for(let j=0;j<14;j++){
    if(i>0&&i<11&&j>0&&j<13)continue;
    const u=-1.2+i*.20,v=-1.6+j*.23;
    quad(at(u,v),at(u+.19,v),at(u+.19,v+.204),at(u,v+.204),i%2===j%2?'#a6aba2':'#b4b9af');
   }
   quad(at(-1.0,-1.37),at(1,-1.37),at(1,1.4),at(-1,1.4),'#899d99');
   for(let j=0;j<7;j++){
    const t=-1.1+j*.35;quad(at(-.86,t),at(.86,t),at(.86,t+.075),at(-.86,t+.075),'#aebdb8');
   }
   const line=(a,b,c,d)=>quad(at(a,b-.026),at(a,b+.026),at(c,d+.026),at(c,d-.026),'#d3ad61');
   for(let i=0;i<33;i++){
    const t=i*.25,q=t+.25;line(.58*Math.sin(t),.65*Math.cos(t),.58*Math.sin(q),.65*Math.cos(q));
   }
   return true;
 }
 if(name==='音乐喷泉'){
   // VI 1058: a shallow circular ground fountain, not a raised blue swimming pool.
   // Seven lower jets, taller ranks behind, a dark concentric grate and wet paving.
   const radius=Math.min(w,d)*.494, n=56;
   // Seasonal study, not a live operating schedule. In the snow scene
   // keep the dry paving, grilles and heads, but remove the water layer.
   const dry=window.BuptSeasons?.winter;
   const at=(a,r,y,cx=x,cz=z)=>[cx+r*Math.cos(a),y,cz+r*Math.sin(a)];
   const band=(r,R,Y,C,steps=n)=>{for(let i=0;i<steps;i++){
     const a=T*i/steps, b=T*(i+.997)/steps;
     quad(at(a,r,Y),at(a,R,Y),at(b,R,Y),at(b,r,Y),C,.94+.115*noise(i,r));
   }};
   // A flush dry deck: wet stone continues the course lines of the square.
   // Keep the ground-facing layers below .041 m so the software painter
   // does not sort a wedge in front of the nozzles at a grazing angle.
   if(!dry)M(17.25,()=>{
    for(let i=0;i<n;i++){
     const a=T*i/n,b=T*(i+1)/n;
     tri([x,.028,z],at(a,radius,.028),at(b,radius,.028),'#909696',.968+.056*noise(i,radius));
    }
   });
   // A row of dark interlocking drainage channels, each with a lip and
   // closely spaced transverse bars. No raised blue rim around this fountain.
   M(38.25,()=>{
    for(const [r,d] of [[radius*.963,.218],[radius*.748,.092],[radius*.425,.105]]){
     band(r-d*.5,r+d*.5,.033,'#41464a');
     band(r-d*.5-.032,r-d*.5,.034,'#a6aaac');
     band(r+d*.5,r+d*.5+.032,.034,'#706f6b');
     const count=Math.round(r*54);
     for(let i=0;i<count;i++){
      const a=T*i/count,b=T*(i+.44)/count;
      quad(at(a,r-d*.5,.036),at(a,r+d*.5,.036),at(b,r+d*.5,.036),at(b,r-d*.5,.036),'#898e90',.81+.19*noise(i,r));
     }
    }
   });
   // Soft broken glints on the rippling film. In Canvas these double as
   // reflected streaks of the light piers, with no camera-space decals.
   if(!dry)for(let i=0;i<182;i++){
     const r=Math.sqrt(noise(i,7))*radius*.858,a=T*noise(i,22);
     const [X,Y,Z]=at(a,r,.032);
     const drop=.018+.035*noise(i,1),width=.099+.346*noise(i,2);
     flat(X,Y,Z,drop,width,noise(i,6)<.54?'#bfc8c9':'#7b8585');
   }
   function spray(X,Z,H,seq,tall){
     M(18,()=>{
      for(let i=0;i<14;i++){
       const a=T*i/14,b=T*(i+1)/14;
       quad(at(a,.175,.037,X,Z),at(b,.175,.037,X,Z),at(b,.066,.041,X,Z),at(a,.066,.041,X,Z),'#8c8980',1+.22*Math.sin(a));
       tri([X,.04,Z],at(a,.069,.04,X,Z),at(b,.069,.04,X,Z),'#344146');
       if(i%2===0)tri(at(a,.14,.041,X,Z),at(b-.16,.14,.041,X,Z),at(a,.104,.041,X,Z),'#414343');
      }
     });
     if(dry)return;
     M(17.375,()=>{
     for(let m=0;m<(tall?5:3);m++){
       const a=seq+m*2.39996, R=.22+.35*noise(m,seq), k=tall?1.12:.75;
       const V=H*(.83+.17*noise(m+3,seq));
       const p=(t,j)=>[X+Math.cos(a)*R*t*t+j*.034*k,.041+V*(1.98*t-.98*t*t),Z+Math.sin(a)*R*t*t+j*.055*k];
       for(let i=0;i<4;i++){
         const t=i/4, v=t+.25, size=.9-.48*t;
         quad(p(t,-size),p(t,size),p(v,size-.11),p(v,-size+.11),m%3===0?'#e6f0ec':'#bdd4dc',1.025-.05*i);
       }
       for(let j=0;j<(tall?23:11);j++){
         const t=.39+noise(j*3+m,seq)*1.48;
         const [u,y,v]=p(t,0);
         const X1=u+.41*(noise(j,seq+m)-.5), Z1=v+.47*(noise(j+11,seq+m)-.5);
         const size=.013+.026*noise(seq+j,m);
         tri([X1,y,Z1-size],[X1-.015,y+size*3.1,Z1],[X1,y,Z1+size],'#e2f0f3',.83+.23*noise(j,seq));
       }
     }
     });
     for(let i=0;i<15;i++){
       const a=T*noise(i,seq), r=.32+noise(i+38,seq)*.44;
       quad(at(a,r,.038,X,Z),at(a+.15,r,.038,X,Z),at(a+.15,r+.029,.038,X,Z),at(a,r+.029,.038,X,Z),'#cadcdd');
     }
   }
   for(let i=-3;i<=3;i++)spray(x-1.94,z+i*1.71,2.14+.39*noise(i,1),i+61,false);
   for(let i=-2;i<=2;i++)spray(x+1.23,z+i*2.27,h*(1-Math.abs(i)*.148),i+81,true);
   for(let s of [-1,1])for(let i=0;i<5;i++){
     const X=x-4.6+i*2.37,Z=z+s*12.72;
     flat(X,.035,Z,2.27,6.5,shade('#b4b3ac',.96+.1*noise(i,s)));
     flat(X,.037,Z-s*3.25,2.3,.114,'#656a68');
   }
   return true;
 }
 if(name==='校训石'){
   // Warm Taishan rock: fractured shoulder, sloped crown and a flatter inscription plane.
   const outline=[[-2.11,.035],[-2.41,.63],[-2.30,1.54],[-2.04,2.38],[-1.38,3.19],[-.55,3.30],[.56,3.18],[1.37,2.61],[2.24,1.74],[2.42,1.18],[2.07,.057],[.41,.033]];
   const front=[[-1.49,.045],[-1.63,.65],[-1.48,1.66],[-1.74,2.40],[-1.2,2.95],[-.46,2.94],[.6,2.81],[1.30,2.31],[1.73,1.59],[1.79,.91],[1.49,.055],[.04,.032]];
   const rings=[front.map(([q,y])=>[x-2+y*.14,y,z+q]),outline.map(([q,y],i)=>[x-.63+.43*noise(i,5),y,z+q]),outline.map(([q,y],i)=>[x+.64+.47*noise(i,9),y*(.89+.076*noise(i,11)),z+.96*q]),outline.map(([q,y],i)=>[x+1.54+.45*noise(i,29),y*.61,z+.74*q])];
   const sand='#c4ae8b';
   M(21.25,()=>{
   for(let i=0;i<front.length;i++){
     const j=(i+1)%front.length;
     tri([x-1.79,1.5,z+.2],rings[0][i],rings[0][j],sand,.93+.092*noise(i,3));
     tri([x+2.13,.91,z],rings[3][i],rings[3][j],sand,.63+.18*noise(i,6));
     for(let k=0;k<3;k++){
       const a=rings[k],r=rings[k+1];
       const l=(i>=3&&i<=6?1.04:(i===1||i===8?.67:.77))-.057*k;
       tri(a[i],a[j],r[i],sand,l+.13*noise(i+1,k));
       tri(r[i],r[j],a[j],sand,l+.18*noise(i,k));
     }
   }
   for(let i=0;i<55;i++){
     const a=1.8*noise(i,1)-.76,y=.26+2.46*noise(i,33);
     const p=(u,v)=>[x-2.008+v*.14,v,z+u];
     tri(p(a,y),p(a+.1+.17*noise(i,8),y+.068),p(a+.14,y+.054),i%2?'#ad9a7c':'#e9d9bd');
   }
   const fiss=[[-1.18,2.93],[-.964,2.586],[-.781,2.082],[-.715,1.564],[-.54,1.124],[-.344,.679],[.008,.052]];
   for(let i=1;i<fiss.length;i++){
     const [a,y]=fiss[i-1],[u,V]=fiss[i];
     const p=(t,s,o)=>[x-2.041+s*.14-o*.14,s,z+t+o];
     quad(p(a,y,0),p(a,y,-.215),p(u,V,-.215),p(u,V,0),'#8a7963');
     quad(p(a,y,-.215),p(a,y,-.29),p(u,V,-.29),p(u,V,-.215),'#f1ddba');
   }
   });
   // Original single-line stroke studies for 厚德博学 / 敬业乐群, right to
   // left. A sloped baseline matches the incised face. Stroke width is
   // perpendicular to the segment in (z,-y), including on the diagonals.
   const motto=[
    [[5,3,22,2],[5,4,4,15,2,21],[9,6,9,12],[9,6,19,5,19,11,9,12],
     [9,9,19,8],[7,15,19,14,14,17],[14,17,14,22,13,23,10,22],[5,19,22,17]],
    [[7,2,2,7],[7,7,1,14],[5,10,5,22],[9,4,22,3],[15,1,14,7],[10,8,10,12],
     [10,8,21,7,21,11,10,12],[13,8,13,11],[17,7,17,11],[8,15,22,14],
     [10,18,8,21],[12,17,12,20,13,22,18,22,19,20],[15,17,17,19],[20,17,23,20]],
    [[1,10,8,9],[5,2,5,23],[9,5,22,4],[15,1,15,14],[19,1,21,2],[10,8,10,14],
     [10,8,20,7,20,14],[11,11,19,10],[11,13,20,12],[8,17,23,16],[18,14,18,22,15,22],
     [10,18,13,20]],
    word[5].map(p=>p.map(n=>n*2.43)),
    [[1,5,12,4],[4,2,4,7],[9,1,9,7],[5,7,3,11,1,13],[4,9,11,8,11,21,10,22,7,21],
     [4,13,4,18],[4,13,8,12,8,17,4,18],[17,1,15,7,12,11],[15,7,23,6],
     [20,7,19,12,16,18,12,22],[14,10,15,14,18,19,23,22]],
    [[2,8,5,14,6,16],[9,2,9,21],[15,1,15,21],[21,7,17,16],[1,22,23,20]],
    [[20,2,15,4,5,6],[5,6,3,13,22,11],[13,7,13,21,12,23,9,21],[7,15,5,18,1,21],
     [17,15,20,18,22,20]],
    [[2,3,10,2,10,11,2,12],[1,8,12,7],[6,3,5,12,1,18],[5,16,5,22],
     [5,16,10,15,10,21,5,22],[14,2,16,5],[21,1,19,5],[12,7,22,6],
     [13,12,21,11],[12,17,23,16],[17,7,17,23]]
   ];
   motto.forEach((paths,l)=>{
    const base=l<4?.348:-.197;
    for(const pts of paths)for(let i=0;i<pts.length-2;i+=2){
     const u=pts[i+2]-pts[i],v=pts[i+3]-pts[i+1],length=Math.hypot(u,v);
     const width=.0124+.003*Math.abs(v)/length;
     const p=(j,k)=>{
      const h=2.532-l%4*.472-pts[j+1]*.0176+k*u/length;
      return [x-2.024+.14*h,h,z+base+pts[j]*.0171+k*v/length];
     };
     const start=i?width:width*.74,end=i+4===pts.length?width*.87:width;
     quad(p(i,-start),p(i,start),p(i+2,end),p(i+2,-end),'#a93626');
     tri(p(i+2,end),p(i+2,-end),p(i+2,.001).map((a,j)=>a+[0,-v,u][j]*end*.73/length),'#972c21');
    }
   });
   return true;
 }
 if(name==='西门'){
   for(let j=0;j<3;j++)box(x-1.65-j*.10,h+.08+j*.12,z,3.8+j*.20,.074,d+1.7+j*.13,j%2?'#b7b8ad':'#5c615c');
   // Beam and raised standing seam above two parallel rows of square granite posts.
   const stone='#e5d7bd', edge='#f8efda', reveal='#978675', amber='#ffda80';
   for(const face of [-1,1]){
     const X=x+1.48*face;
     for (const station of [-10.22,-5.55,5.55,10.22]){
       const f=X+face*.664;
       box(X,0,station,1.32,6.19,1.37,stone);
       box(X,.02,station,1.38,.18,1.42,'#a59685');
       for(let v=1;v<6;v++)W(f,station,.14+v*.99,1.37,.022,'#bfb19e');
       box(X,6.19,station,1.40,.14,1.47,reveal);
       box(X,6.33,station,1.45,.79,1.50,stone);
       W(X+face*.73,station,6.41,1.24,.60,'#bba98f');
       W(X+face*.736,station,6.455,1.14,.51,edge);
       box(X,7.12,station,1.53,.075,1.59,reveal);
       box(X,7.195,station,1.58,.78,1.68,stone);
       box(X,7.975,station,1.66,.09,1.74,edge);
     }
     box(X,6.36,0,1.04,.66,21.32,stone);
     box(X,7.57,0,.84,.325,21.36,'#cfbda4');
     for(let i=-24;i<=24;i++){
       if(Math.abs(Math.abs(i*.395)-5.55)<.73)continue;
       box(X,7.02,i*.395,.55,.55,.143,stone);
     }
   }
   for(const j of [-10.22,-5.55,5.55,10.22])box(x,6.42,j,3,.57,1.13,'#c3b295');
   flat(x,7.89,0,4.5,25.6,'#988775');
   box(x,7.895,0,4.5,.29,25.6,'#d6c6ae');
   box(x,8.185,0,4.36,.23,25.36,'#b3a089');
   box(x,8.415,0,4.5,.69,25.8,edge);
   box(x,9.105,0,4.16,.14,25.5,reveal);
   box(x,9.245,0,4.5,.18,26,stone);
   for(let j=-7;j<=7;j++)W(x-2.256,j*1.65,8.425,.014,.666,'#cec1a9');
   inscription(x-2.281,7.117,1.39,1.11,'#644624');
   inscription(x-2.301,7.155,1.39,1.11,amber);
   W(x-2.155,5.55,2.07,1.01,.56,'#1f4880');
   for(const side of [-1,1]){
     box(x,0,side*12.28,4.0,3.85,2.29,stone);
     box(x,3.85,side*12.28,4.12,.3,2.40,edge);
     W(x-2.01,side*12.28,.98,1.65,2.16,ink);
     W(x-2.02,side*12.28,2.41,1.65,.075,sill);
     W(x-2.02,side*12.28,.98,.07,2.16,sill);
     // Retracted gate leaves the central axis and side passages walkable.
     for(let j=0;j<7;j++)box(x,0,side*(9.39-.118*j),.48,1.57,.064,'#374149');
     box(x,0,side*8.55,.6,1.71,.32,'#8c918e');
     W(x-.305,side*8.55,1.18,.28,.32,'#345878');
   }
   return true;
 }
 if(name==='未来学习大楼'){
   // Two five-bay wings framing a full-height blue notch. Curtain wall and ribs
   // intentionally occupy different planes; side returns are visible when walking.
   const A=x-w/2, B=x+w/2, half=d/2, top=h-.68;
   box(x+.62,0,z,w-1.24,h-5.25,d,'#dee2e2');
   box(x+.46,0,z,w-1.12,top,36.1,alloy);
   for(const S of [-1,1]){
     const side=z+S*half;
     for(const u of [A+3.45,B-1.84])box(u,0,side-S*2.7,3.36,h-5.21,5.4,ivory);
     for(let j=0;j<11;j++){
       const Y=16.54+j*3.22;
       N(x,side+S*.021,Y,20.85,1.49,shade('#4f6a81',.85+.26*noise(j,S)));
       N(x,side+S*.025,Y,20.85,.112,'#a1b5c2');
     }
     for(let j=-3;j<=3;j++)box(x+j*3.24,15.02,side,.28,h-20.24,.32,porcelain);
     // Separate capstone on each bank; the dark glass notch falls just below it.
     box(x,top,z+S*10.12,w,.68,15.76,porcelain);
     box(x,14.67,z+S*10.12,w,.77,15.76,porcelain);
     for(const face of [-1,1]){
       const X=face<0?A:B;
       const axis=z+S*10.12;
       W(X+face*.016,axis,15.45,15.56,top-15.45,'#93a0af');
       W(X+face*.028,axis,top-3.23,15.5,3.23,'#728ba0');
       for(let j=0;j<12;j++){
         const Y=15.72+j*3.345;
         for(let i=0;i<5;i++){
           const Z=z+S*(3.836+3.13*i);
           const C=noise(i+S*51,j+face*121);
           M(19.25,()=>W(X+face*.051,Z,Y,2.45,1.77,shade(j>9?'#4b6578':'#33475e',.847+C*.41)));
           W(X+face*.089,Z,Y+1.682,2.403,.107,'#253441');
           W(X+face*.092,Z,Y+.013,2.36,.059,'#51626b');
           W(X+face*.086,Z,Y+1.83,2.40,.036,'#b6c1c6');
           W(X+face*.102,Z,Y,.043,3.345,'#424f59');
           if(j>9)W(X+face*.058,Z,Y+.83,2.45,.054,'#9eafb8');
           if(C<.13)W(X+face*.064,Z-.46,Y+.27,.94,1.34,'#7d8d9a');
         }
       }
       for(let i=0;i<5;i++){
         const Z=z+S*(3.836+3.13*i);
         W(X+face*.08,Z,15.51,.10,top-15.51,'#dae1e4');
         W(X+face*.075,Z-1.04*S,15.49,.175,top-15.49,'#52667a');
       }
       for(let i=0;i<=5;i++){
         const Z=z+S*(2.267+3.13*i);
         box(X+face*.092,15.28,Z,1.12,top-15.28,.91,porcelain);
         W(X+face*.665,Z,15.28,.89,top-15.28,'#e8eae7');
       }
       box(X+face*.14,top-.24,axis,1.31,.92,16.57,porcelain);
       box(X+face*.17,14.725,axis,1.19,.79,16.56,porcelain);
     }
   }
   for(const face of [-1,1]){
     const X=face<0?A:B;
     M(19.25,()=>W(X+face*.035,z,0,4.25,top-.43,'#435a6c'));
     for(let j=0;j<16;j++){
       const Y=1.84+j*3.33;
       M(19.25,()=>W(X+face*.048,z,Y,4.18,1.49,shade('#36516c',.91+.18*noise(j,1))));
       W(X+face*.059,z,Y+.08,4.18,.09,'#264157');
       W(X+face*.059,z,Y+2.18,4.18,.052,'#293f51');
     }
     for(let j=-2;j<=2;j++)W(X+face*.069,z+j*.82,.25,.061,top-.71,'#324f65');
   }
   // Side wall / flat rear of the lower flanking volumes.
   for(const s of [-1,1]){
     box(127,.02,s*28.04,28,14.83,8.9,ivory);
     box(127,14.85,s*28.04,28,.16,8.9,alloy);
     for(const j of [2.2,6.37,10.54])N(127,s*32.51,j,26,2.38,'#4a677d');
     for(let k=-3;k<=3;k++)box(127+k*3.8,.03,s*32.52,.79,14.9,.34,porcelain);
   }
   // Rising eaves over a concave portico. Both height and plan are bowed.
   const X=q=>109.04-3.55*(q/32.48)**2, H=q=>12.64+5.23*(1-Math.cos(pi*q/32.48))*.5;
   const point=(q,e=0,t=0)=>[X(q)+e,H(q)+t,z+q];
   const verts=(q,e,y)=>[X(q)+e,y,z+q];
   // The curved cornice is continuous, but the glazing is assembled in
   // straight bays between deep stone fins (VI 1057). Lay the mullions,
   // transoms and rebates on those individual planes, not one blue ribbon.
   // An x-constant plane per bay also has a stable CPU painter order.
   for(let i=-10;i<10;i++){
     const a=3.248*i,c=3.248*(i+1),q=(a+c)*.5;
     const mid=X(q),head=Math.max(H(a),H(c))-.042,axis=Math.abs(i+.5)<2;
     const cap=(e,Y,C)=>quad(point(a,e),point(c,e),point(c,e,Y),point(a,e,Y),C);
     const panel=(u,y,w,h,color,d=.051)=>W(mid-d,q+u,y,w,h,color);
     const glass=(u,y,w,h,color,d)=>M(19.25,()=>panel(u,y,w,h,color,d));
     const span=3.249;
     panel(0,.032,span,head,'#747e86',-.041);
     // Pale metal spandrels on the flanks. The four inner bays retain
     // glazing across the slab edges, meeting the central glass spine.
     const storey=(head-1.63)/3;
     for(let j=0;j<3;j++){
       const y=1.63+j*storey,h=axis?storey-.045:storey*.562;
       const key=noise(i,j);
       if(!axis){
        panel(0,y+h,span,storey-h,shade('#a7afb6',.87+.113*key),.012);
        panel(0,y+h,span,.093,'#4f5964',.027);
        panel(0,y+storey-.087,span,.063,'#3c4958',.033);
        panel(.01,y+h,.043,storey-h,'#616a73',.04);
       }
       glass(0,y,span,h,shade(j?'#405567':'#213343',.831+.333*key),.044);
       panel(0,y,span,.092,'#202c35',.088);
       if(j>0||!axis){
        const lintel=y+h*(axis?.59:.755);
        panel(0,lintel,span,.086,'#28323b',.089);
        panel(0,lintel+.076,span,.024,'#819196',.095);
        // Some partially drawn blinds are visible through the lower bank.
        if(!axis&&j>0&&key<.24){
         const from=(key<.1?-.613:.61);
         panel(from,y+.074,1.092,h*.568,'#8b9399',.077);
         for(let k=0;k<7;k++)panel(from,y+.18+k*h*.071,1.06,.054,'#5b646d',.079);
        }
       }
     }
     for(const u of axis?[-.541,.541]:[0]){
      panel(u,1.63,.083,head-1.66,'#27333b',.106);
      panel(u-.027,1.63,.021,head-1.66,'#8b979d',.11);
     }
     // The apron and underside are separate solids: a dark drip groove
     // continues around the upturned corners under a bright leading edge.
     cap(-.77,1.06,'#eceeec');
     cap(-.786,.073,'#b9bec0');
     quad(point(a,-.77),point(c,-.77),point(c,.13),point(a,.13),'#92989b');
     quad(point(a,-.599,-.011),point(c,-.599,-.011),point(c,-.555,-.011),point(a,-.555,-.011),'#525a60');
     quad(point(a,-.77,1.06),point(c,-.77,1.06),[113.83,13.7,c],[113.83,13.7,a],alloy);
     if(i===-10)quad(verts(a,0,.025),point(a),[113.85,13.65,a],[113.85,0,a],'#9fa9b2');
     if(i===9)quad(verts(c,0,.025),point(c),[113.85,13.65,c],[113.85,0,c],ivory);
   }
   for(let i=-10;i<=10;i++){
     const t=i*3.248;
     if(i===0)continue;
     const wide=Math.abs(i)>6?1.36:.91;
     box(X(t)-.167,.04,t,1.03,H(t)+.19,wide,'#e7e7e2');
     W(X(t)-.692,t,.04,wide,H(t)+.21,'#e6e7e7');
     W(X(t)-.713,t-.5*wide+.028,.047,.043,H(t)+.16,'#aeb4ba');
     for(let v=1;v<H(t)/2;v++)W(X(t)-.703,t,2*v,wide,.023,'#c3c7c6');
   }
   // Recessed double doors, risers, slatted canopy soffit and an upswept brim.
   // Nested reveals and the blue strip on the vestibule glass. The slender
   // blue panels are only colour cues, not invented wording.
   W(108.799,0,1.48,5.63,3.52,'#28333a');
   for(let i=-3;i<3;i++){
     const u=.917*(i+.5);
     M(19.25,()=>W(108.761,u,1.51,.865,3.29,shade('#1a2c36',.81+.22*noise(i,5))));
     W(108.724,u,1.51,.866,.173,'#7b8383');
     W(108.72,u,2.85,.868,.116,'#36739f');
     W(108.716,u,2.867,.787,.011,'#8fbbdd');
     W(108.731,u,4.18,.879,.068,'#465057');
     W(108.729,u,4.222,.87,.017,'#85929c');
     const side=i%2?-1:1;
     M(18,()=>{
      box(108.648,2.029,u+.335*side,.042,1.315,.038,'#93989b');
      for(const y of [2.133,3.265])box(108.692,y,u+.335*side,.089,.047,.054,'#8e9294');
     });
   }
   for(let i=-3;i<=3;i++)W(108.713,.917*i,1.49,.057,3.31,'#40484a');
   W(108.704,0,4.732,5.604,.167,'#414746');
   W(108.702,0,4.91,5.609,.038,'#737a78');
   for(let i=0;i<10;i++){
    const u=105.62+i*.329,span=19.65-i*.18,h=.021+(i+1)*.146;
    box(u,.021,0,.34,h-.021,span,'#c7c4bc');
    W(u-.178,0,h-.062,span,.045,'#e4e2dc');
    W(u-.178,0,h-.089,span,.023,'#756f68');
    flat(u-.088,h+.006,0,.055,span,'#9c9991');
    for(let j=-6;j<=6;j++)flat(u,h+.009,j*1.436+.091*(i%2),.321,.012,'#8d8a82');
   }
   for(const s of [-1,1]){
     box(107.15,0,s*10.09,3.08,1.5,1.12,porcelain);
     box(107.15,1.418,s*10.09,3.193,.092,1.22,'#cacdcb');
     box(107.22,1.48,s*10.14,2.65,.46,.79,'#516443');
     for(const k of [4.28,5.379,8.17]){
      const a=X(s*k)-.134,offset=k*s;
      W(a,offset,1.63,.714,3.01,'#162c39');
      W(a-.018,offset,1.65,.583,2.86,k===4.28?'#125190':'#124575');
      for(let i=0;i<7;i++)W(a-.027,offset,3.87-.193*i,.147,.064,'#7bb2c9');
     }
   }
   const eave=(j,off,dy)=>[105.1-.64*(j/8)**2+off,5.08+.91*(j/8)**2+dy,j*1.554];
   for(let j=-8;j<8;j++){
     quad(eave(j,0,0),eave(j+1,0,0),eave(j+1,0,.57),eave(j,0,.57),'#f2f2ed');
     quad(eave(j,0,.57),eave(j+1,0,.57),eave(j+1,4.45,.57),eave(j,4.45,.57),'#aaafac');
     quad(eave(j,0,0),eave(j+1,0,0),eave(j+1,4.45,0),eave(j,4.45,0),j%2?'#8a8b87':'#93938e');
     for(const u of [.126,.667,1.44,2.18,2.95,3.67])quad(eave(j,u,-.011),eave(j+1,u,-.011),eave(j+1,u+.033,-.011),eave(j,u+.033,-.011),'#676560');
     if(j%2===0)for(const u of [1.04,2.81])quad(eave(j+.41,u,-.02),eave(j+.59,u,-.02),eave(j+.59,u+.108,-.02),eave(j+.41,u+.108,-.02),'#e8dec5');
   }
   return true;
 }
 // The five satellite footprints are the lower portion of the same building.
 if(b.type==='library'&&!name&&(x===109||x===123)&&Math.abs(z)<33)return true;
 return false;
}
study.sources=[{title:'北邮校友会 · 西门校训石与摩斯电码路',url:'https://xyh.bupt.edu.cn/__local/D/9A/2C/9B7B65BB12868D588D52C43183D_8EABFC97_1182555.pdf#page=2'},{title:'北邮视觉系统 · 未来学习大楼立面',url:'https://vi.bupt.edu.cn/info/1102/1057.htm'}];
window.HaidianDetail=study;
})();
