/* Shahe • two pools either side of the north/south axis.
   Plan: BUPT Maths campus map (2025.08 drawing, 2026 guide p.1), conference guide p.44.
   Landscape cues: BUPT admissions film 2026, ~01:14.24. Paths also identified as
   separate east/west walks on where-to-study.cn. No other site's meshes or assets.
   Manual, approximate stationing. Neither trees nor jets are surveyed objects. */
(()=>{
 'use strict';
 const film='https://zsc.bupt.edu.cn/info/1015/1260.htm';
 // Stations: distance from Guomai Rd axis, north edge, south edge.
 // Notice the re-entrant west bank and the narrower, northward-pointing east tip.
 const basins=[
  [-1,[[7.5,134,156],[13,133,157],[18,131,160],[25,130,161],[30,129,158],[33,128,148],[38,127,146],[46,125,148],[51,122,145],[55,117.18,138],[61,117.18,133],[65,117.18,132],[66,118,131],[68,121,126],[68.6,123,123]]],
  [ 1,[[7.5,135,157],[13,134,156],[19,132,158],[24,131,156],[30,128,153],[35,126,149],[38,127,145],[43,124,142],[48,121,136],[53,118,134],[58,117,138],[62,116.8,138],[65,117,134],[66,120,127],[67.6,122,122]]]
 ];
 function edge(a,b,t){return a+(b-a)*t}
 function span(side,u){
  const r=basins[side<0?0:1][1];
  for(let i=1;i<r.length;i++)if(u<=r[i][0]&&u>=r[i-1][0]){
   const a=r[i-1],b=r[i],t=(u-a[0])/(b[0]-a[0]);return [edge(a[1],b[1],t),edge(a[2],b[2],t)];
  }
 }
 function inPool(x,z,m=0){
  const s=span(x,Math.max(7.5,Math.abs(x)-m*.3));
  return !!s&&Math.abs(x)>=7.5-m&&z>=s[0]-m&&z<=s[1]+m;
 }
 // Independent walks: dip around the west indentation, and clear the
 // asymmetric head of the east pool. These are inferred routes, not a survey.
 const walks=[
  [[-5.3,130],[-13,130],[-25,127],[-38,124],[-46,122],[-54,115],[-62,113.1],[-69,114],[-72,121],[-70,133],[-64,136],[-58,138],[-54,147],[-47,151.5],[-38,149.5],[-35.6,151],[-33.4,159.5],[-29,163],[-24,164],[-17,162.8],[-11,160],[-5.3,160]],
  [[5.3,131],[14,131],[25,127.6],[32,124.5],[38,123.5],[47,118.2],[53,114.2],[63,113],[68,114.5],[71,121],[69.5,130],[66,140],[58,141.7],[53.7,138.4],[50.7,139.3],[45.3,145],[41.5,146],[36,152.8],[29,157],[25.5,160],[19,161],[12,159],[5.3,160]]
 ];
 const campus=window.CAMPUSES?.shahe;
 if(campus){
  const paths=campus.paths;
  for(let i=paths.length-1;i>=0;i--){
   const p=paths[i];
   if(p.type==='water'&&Math.abs(p.x)<80&&p.z>110&&p.z<170){paths.splice(i,1);continue}
   if(p.type==='plaza'&&p.x===-68&&p.z===109&&p.d===17){p.z=106;p.d=11;continue}
   if(!['plaza','walk'].includes(p.type)||p.d<=p.w||Math.abs(p.x)<7||Math.abs(p.x)>68)continue;
   const z0=p.z-p.d/2,z1=p.z+p.d/2;
   if(z0>=166||z1<=114)continue;
   const section=span(p.x,Math.abs(p.x)+p.w/2);
   if(!section)continue;
   const border=section[0]-3.8;
   if(z1>border){
    if(z0>=border)paths.splice(i,1);else{p.z=(z0+border)/2;p.d=border-z0}
    if(z1>169)paths.push({...p,z:(z1+165)/2,d:z1-165});
   }
  }
  // Thin transects serve only minimap and stock walk/ride collision.
  for(const [side,r] of basins)for(let i=1;i<r.length;i++){
   const a=r[i-1],b=r[i],n=Math.ceil((b[0]-a[0])/.54),w=(b[0]-a[0])/n;
   for(let j=0;j<n;j++){
    const u=a[0]+(j+.5)*w,[lo,hi]=span(side,u);
    paths.push({x:side*u,z:(hi+lo)/2,w,d:hi-lo,type:'water',lakeMapOnly:true});
   }
  }
  for(let i=campus.trees.length-1;i>=0;i--){
   const {x,z}=campus.trees[i];if(Math.abs(x)<73&&z>113&&z<165)campus.trees.splice(i,1);
  }
  const s=campus.spots.find(p=>p.name==='景观湖');
  if(s)Object.assign(s,{x:-5.3,z:151,yaw:-65,pitch:-.085,source:film,description:'向西看，水岸在公共教学楼前折向西北。中间的南北通道把两片水面分开。岸线按校图估绘。'});
  if(!campus.spots.some(p=>p.name==='东湖岸边'))campus.spots.push({name:'东湖岸边',en:'East lakeside',x:6.45,z:154.8,yaw:64,pitch:-.066,lens:2.15,source:film,description:'低喷泉、木桩护岸和对岸垂柳参照北邮招生片 01:14。机位、喷泉位置与植被为近似，不代表实时开放。'});
  for(const [id,title] of [[1147,'北邮后勤部 · 湖岸花境、景石与座椅'],[1498,'北邮后勤部 · 2026 校园绿化与花境']]){
    const url='https://hq.bupt.edu.cn/info/1009/'+id+'.htm';
    if(!campus.sources.some(s=>s.url===url))campus.sources.push({title,url});
  }
  if(!campus.sources.some(s=>s.url===film))campus.sources.push({title:'北邮招生网 · 2026 招生片 01:14 近岸木桩、喷泉和远岸垂柳',url:film});
 }
 // Deck origin, end, depth, facing sign, number of panels. The
 // same extents mask rocks, grasses and low branches on both renderers.
 const decks=[
  [-64.56,116.84,-55.19,116.84,3.73,1,6],
  [-44.47,147.35,-38.32,145.9,2.24,-1,4],
  [34.3,149.53,38.8,144.52,2.34,-1,5]
 ];
 function onDeck(X,Z,margin=0){
  return decks.some(([x,z,A,B,w,sign])=>{
   const u=A-x,v=B-z,l=Math.hypot(u,v);
   const t=((X-x)*u+(Z-z)*v)/l;
   const r=sign*((X-x)*v-(Z-z)*u)/l;
   return t>=-margin&&t<=l+margin&&r>=-.1-margin&&r<=w+margin;
  });
 }
 function lake(id,api){
  if(id!=='shahe')return;
  const {quad,tri,box,noise,shade,crown,mat=(_,fn)=>fn()}=api;
  const pt=(x,z,h=.036)=>[x,h,z],P=(a,h)=>pt(a[0],a[1],h);
  // Ribbon corners share vertices, avoiding stair-step banks and overlaid road cuts.
  function ribbon(row,w,y,color){
   let last;
   row.forEach(([x,z],j)=>{
    const a=row[Math.max(0,j-1)],b=row[Math.min(j+1,row.length-1)],dx=b[0]-a[0],dz=b[1]-a[1],f=w*.5/Math.hypot(dx,dz);
    const pair=[pt(x+dz*f,z-dx*f,y),pt(x-dz*f,z+dx*f,y)];
    if(last)quad(...last,pair[1],pair[0],color);
    last=pair;
   });
  }

  // Keep the hard timber line; make only the soil-to-turf margin uneven.
  // Walkable area and the two water outlines are unchanged. The unequal
  // widths and staggered stations are shared by the Canvas and GL meshes.
  function margin(row,e,side){
   let prev;
   for(let j=1;j<row.length;j++){
    const [x,z]=row[j-1],dx=row[j][0]-x,dz=row[j][1]-z;
    const len=Math.hypot(dx,dz),cnt=Math.ceil(len/.39);
    for(let i=j===1?0:1;i<=cnt;i++){
     const t=i/cnt,X=x+t*dx,Z=z+t*dz;
     const f=(.42+.26*noise(X,side+j)+.086*Math.sin(3*X+6*Z))*side*e/len;
     const next=[pt(X,Z,.041),pt(X-dz*f,Z+dx*f,.007)];
     if(prev)quad(...prev,next[1],next[0],shade('#576436',.89+.17*noise(X,Z)));
     prev=next;
    }
   }
  }
  function walk(r){
   ribbon(r,2.45,.021,'#888577');
   mat(16,()=>ribbon(r,2.15,.028,'#736e67'));
  }
  for(const [e,r] of basins){
   mat('water',()=>{
    for(let i=1;i<r.length;i++){
     const [x,a,b]=r[i-1],[u,c,d]=r[i];
     const A=pt(e*x,a),B=pt(e*u,c),C=pt(e*u,d),D=pt(e*x,b);
     if(c===d)tri(A,B,D,'#507560');else quad(A,B,C,D,'#507560');
    }
   });
   const north=r.map(([x,z])=>[e*x,z]),south=r.map(([x,,z])=>[e*x,z]);
   for(const bank of [north,south]){
    mat(35,()=>margin(bank,e,bank===north?-1:1));
    mat(36,()=>ribbon(bank,.43,.049,'#655c41'));
   }
   walk(walks[e<0?0:1]);
   // Irregular granite edge at the far bank.
   for(let i=0;i<53;i++){
    const u=9+i*1.09,z=span(e,u)[0],x=e*u;
    if(noise(i,e)<.24)continue;
    const s=.25+noise(e,i)*.43;
    if(onDeck(x,z,s+.05))continue;
    crown(x,.08,z,s,s*.56,shade('#989078',.74+.32*noise(59,i)),5);
   }
   // A hand-placed extent, not a count of surveyed timbers. Walk each
   // bank by arc length so a steep return does not open metre-wide gaps.
   mat(37,()=>{
    const rim=u=>{
     // Average tangent at corners, so the two adjacent segments use the
     // very same start point instead of offsetting it twice.
     const dz=span(e,u+.03)[1]-span(e,u-.03)[1],dx=.06;
     const offset=.127/Math.hypot(dx,dz);
     return [e*(u+dz*offset),span(e,u)[1]-dx*offset];
    };
    // Higher and lower cuts alternate in the foreground of the film.
    let step=0,post=0;
    for(let j=1;j<r.length&&r[j-1][0]<32.57;j++){
     const lo=Math.max(10,r[j-1][0]),hi=Math.min(32.57,r[j][0]);
     if(lo>=hi)continue;
     const [x0,z0]=rim(lo),[x1,z1]=rim(hi),dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);
     for(;step<L;step+=.271+.027*noise(post,e)){
      const x=x0+dx*(step/L),z=z0+dz*(step/L);
      const h=(post%2?.16:.269)+.027*noise(post,e)+.016*Math.sin(x*1.79+z*.244),t=.123+.017*noise(e,post);
      const angle=noise(post,91)*.91,tilt=.016*(noise(post,7)-.5);
      const top=[],base=[];
      for(let i=0;i<8;i++){
       const a=i*Math.PI*.25+angle,s=t*(.978+.047*noise(post,i));
       const X=s*Math.cos(a),Z=s*Math.sin(a);
       top.push([x+X,h+.077*X+.034*Z,z+Z]);
       base.push([x+X-tilt,.012,z+Z]);
      }
      const cut=shade('#b4a182',.91+.14*noise(x,post));
      for(let i=0;i<8;i++){
       const k=(i+1)&7,dir=angle+(i+.5)*Math.PI*.25;
       const light=.84+.173*Math.cos(dir-.75)+.106*(noise(post,i)-.5);
       quad(base[i],base[k],top[k],top[i],'#7e6c56',light);
      }
      // Three faces leave fewer seams than a triangle fan and follow the
      // same small tilt as the top of the stake.
      for(const [a,b,c,d] of [[0,1,2,7],[7,2,3,6],[6,3,4,5]])quad(top[a],top[b],top[c],top[d],cut);
      post++;
     }
     step-=L;
    }
   });
  }
  // A panel has a small reveal from the upright, a frame below the cap
  // and closely spaced bars. Each diagonal terminates on the frame, not
  // somewhere in the span of its neighbour. The slope reverses by panel.
  function rail(x,z,X,Z,count){
   const w=Math.hypot(X-x,Z-z),tx=(X-x)/w,tz=(Z-z)/w,step=w/count;
   const p=(u,y,v=0)=>[x+tx*u-tz*v,y,z+tz*u+tx*v];
   function railBar(lo,hi,base,top,r,col){
    const a=p(lo,base,-r),b=p(hi,base,-r),c=p(hi,top,-r),d=p(lo,top,-r);
    const A=p(lo,base,r),B=p(hi,base,r),C=p(hi,top,r),D=p(lo,top,r);
    quad(a,b,c,d,col,.94);quad(A,B,C,D,col,.76);quad(c,d,D,C,col,1.42);
    quad(a,A,D,d,col,.70);quad(b,B,C,c,col,.89);
   }
   mat(16,()=>{
    railBar(0,w,1.065,1.114,.054,'#494c4c');
    railBar(0,w,1.049,1.066,.041,'#2c3233');
    for(let i=0;i<=count;i++){
      let o=i*step;
      railBar(o-.037,o+.037,.073,1.06,.039,'#393d40');
      railBar(o-.061,o+.061,.07,.093,.060,'#393936');
      if(i===count)break;
      const l=.127,r=step-.127,b=.202,t=1.005,d=t-b;
      railBar(o+l-.032,o+l,b-.035,t+.035,.017,'#383b3e');
      railBar(o+r,o+r+.032,b-.035,t+.035,.017,'#383b3e');
      for(const h of [b-.035,t])railBar(o+l,o+r,h,h+.034,.018,'#353a3d');
      for(const u of [o+.065,o+step-.065])for(const h of [.276,.918])railBar(u-.033,u+.033,h,h+.032,.013,'#313538');
      const xx=k=>o+(i%2?step-k:k);
      for(let q=l-d+.121;q<r-.05;q+=.188){
       const a=Math.max(q,l),a1=Math.min(r,q+d),y=b+(a-q),Y=b+(a1-q);
       quad(p(xx(a),y+.014),p(xx(a),y-.014),p(xx(a1),Y-.014),p(xx(a1),Y+.014),'#42484a');
       quad(p(xx(a),y,.01),p(xx(a),y,-.01),p(xx(a1),Y,-.01),p(xx(a1),Y,.01),'#323739');
      }
    }
   });
  }
  for(const side of [-1,1]){
   const x=side*7.38;
   box(x,.016,146,.19,.052,21.72,'#524637');
   rail(x,135.2,x,156.8,14);
  }
  // Angled north-side timber walk facing the teaching precinct. Its end
  // points are an estimate; the camera can turn from deck to wall in situ.
  const board=(x,z,X,Z,w,side,panels)=>{
   const length=Math.hypot(X-x,Z-z),tx=(X-x)/length,tz=(Z-z)/length,
      p=(i,j,h=.073)=>[x+tx*i+side*tz*j,h,z+tz*i-side*tx*j];
   quad(p(0,-.1,.059),p(length,-.1,.059),p(length,w,.059),p(0,w,.059),'#413a2e');
   mat(15,()=>{
    const n=Math.round(length/.145),k=length/n;
    for(let i=0;i<n;i++){
     const r=i*k+.003,v=(i+1)*k-.003;
     const split=.18+noise(Math.floor(i/4),42)*(w-.38);
     for(const [a,b] of [[-.1,split-.003],[split+.003,w]]){
      quad(p(r,a),p(v,a),p(v,b),p(r,b),'#ae8569',.925+.139*noise(i,b));
     }
    }
   });
   rail(x,z,X,Z,panels);
  };
  for(const deck of decks)board(...deck);
  // Flush apron and seat slats visible just behind the far edge.
  for(const [x,z] of [[35.8,150.4],[37.7,148.35]]){
   const q=(u,v,h)=>[x+.668*u+.744*v,h,z-.744*u+.668*v];
   for(const d of [-.73,.73]){
    const pt=q(d,0,.07);box(...pt,.10,.37,.16,'#434847');
   }
   mat(16,()=>{
    for(let j=-2;j<=2;j++)quad(q(-.93,j*.088-.04,.448),q(.93,j*.088-.04,.448),q(.93,j*.088+.04,.448),q(-.93,j*.088+.04,.448),'#885f43');
   });
  }
  // Thin seat slats on the small opposing terrace, not a pavilion.
  for(let i=0;i<2;i++){
   const x=-42.5+i*2.58,z=148.64-i*.56;
   for(const dx of [-.72,.72])box(x+dx,.06,z,.075,.415,.47,'#333739');
   mat(16,()=>{for(let j=0;j<5;j++)box(x,.46,z+(j-2)*.094,1.88,.05,.086,'#885f43')});
  }
  // A low cone of aerated water and a broken, light ring. Avoid repeating
  // parabolic white lines around the pond. These are the two same east jets.
  for(const [x,z,r] of [[23.8,146,1.94],[29.85,131.8,1.25]]){
   const pos=(s,t,y)=>[x+t*Math.cos(s),y,z+t*Math.sin(s)];
   // A blue float sits just clear of the foam. The narrow central fan
   // and the outer droplet fall are separate, as visible at 01:14.
   mat(16,()=>{
    const a=.109*r;
    for(let i=0;i<14;i++){
     const t=i*Math.PI/7,T=(i+1)*Math.PI/7;
     quad(pos(t,a,.028),pos(T,a,.028),pos(T,a,.105),pos(t,a,.105),'#3c95b1',.92+.26*noise(i,1));
     tri(pos(t,a,.105),pos(T,a,.105),[x,.132,z],'#6dc1d5');
    }
   });
   mat(25,()=>{
    // Offset from the skin just enough for Canvas painters to keep the
    // near rim above the resampled water. Break the ring into short crests.
    for(let j=0;j<55;j++){
     const a=j*2*Math.PI/55,b=(j+1.1)*2*Math.PI/55;
     const distance=r*(.88+.09*noise(j,z));
     quad(pos(a,distance,.053),pos(a,distance+r*.12,.049),pos(b,distance+r*.132,.051),pos(b,distance,.058),'#efefda',.80+.25*noise(j,r));
    }
    for(let j=0;j<130;j++){
     const s=j*2.39996,cut=.13+.313*noise(x,j),height=r*(.397+.185*noise(j,z)),radius=r*(.82+.23*noise(j,x));
     const p=(u,h=0)=>pos(s,radius*u,.095*(1-u)+.052+height*4*u*(1-u)+h);
     const tint=shade('#f6f8ee',.82+.27*noise(j,x+.4));
     const t=p(cut+.11+.16*noise(j,24));
     tri(p(.002),p(cut,-.038),p(cut,.042),tint);
     tri(p(cut,-.038),p(cut,.042),t,tint,.95);
     for(let i=0;i<3;i++){
      const q=.38+.61*noise(i+44,j),dy=.128*noise(i+9,j);
      tri(p(q,dy),p(q+.016,dy+.019),p(q+.026,dy-.009),tint,.86+.18*noise(j,i));
     }
    }
   });
  }

  // Shoreline plants are individual drooping branches, with open sky and
  // dark boughs visible through their leaves. The other street trees use
  // the central engine; these specimens belong to the lake and plaza only.
  const bankTree=window.BuptShaheBanks?.tree;
  if(bankTree){
   for(const [x,z,s] of [
    [-12,132,1],[-32.6,126.8,1.26],[-46,123.7,.91],[-52.9,116.3,1.1],[-46,149.7,1.2],[-66.6,136.4,1.15],
    [11,133,.95],[30.7,127,1.35],[45,121.3,1.07],[65,115.3,1.38],[53.4,140.1,1.31],[40.55,146.12,1.24],[17.3,158.9,1.13],
    [60.7,140,1.03],[-26,162.1,1.2]
   ])bankTree(api,x,z,s,'willow');
   for(const [x,z,s] of [
     [27.2,164,1.1],[43,163,.94],[49.3,149.5,1],[65.2,150.8,1.45],[72.2,138.5,1.18],[79,155,1.1],[78,144,1.22],[72.1,158.2,.75],
     [-38,160.1,1.03],[-49.8,154.8,1.23],[-56,145.8,1.13],[-55,154.9,.91],[-71,143.3,1.25],[-83.2,125,1.22],[85.2,145.2,1.37],[77.5,151.6,1.12],[79.4,133.7,.97],[81.4,140.7,1.33],[78.4,162.7,1.62],[69.8,169.6,1.04],[58.2,166.4,1.18],[46.8,170.1,1.07]
   ])bankTree(api,x,z,s,'poplar');
   for(const [x,z,s] of [
    [62,149,.9],[62.8,152,.8],[54,154.3,1.08],[49.8,153,.77],[42.2,158.3,.83],[34.7,161.8,.64],
    [-64.3,148.5,.86],[-42,160.9,.99],[-79,133.4,1.01],[-84.9,131.2,.83],[-82,140.1,.98]
   ])bankTree(api,x,z,s,'pine');
  }
  if(window.BuptShaheBanks)for(const [e,r] of basins){
   for(let k=0;k<90;k++){
    const u=9+noise(k*11,e)*58,z=span(e,u)[k%2]+(k%2?1:-1)*(.51+noise(9,k)*.72);
    if(onDeck(e*u,z,.84))continue;
    if(noise(e,k)>.39)window.BuptShaheBanks.shrub(api,e*u,z,.31+.55*noise(k,e*2),.26+.46*noise(e,k));
   }
  }
 }
 lake.decks=decks;lake.onDeck=onDeck;lake.walks=walks;lake.inPool=inPool;lake.span=span;window.BuptLakeStructure=lake;
})();

/* Wind-swept crown silhouettes: explicit trunks, twigs and veils. */
(()=>{
 'use strict';
 const tau=2*Math.PI;
 function stem(a,A,B,r,s,col){
  const [x,y,z]=A,[X,Y,Z]=B;
  for(let j=0;j<3;j++){
   const t=j*2.0944+.42,b=t+2.0944;
   const p=(u,h,k,r,t)=>[u+r*Math.cos(t),h,k+r*Math.sin(t)];
   a.quad(p(x,y,z,r,t),p(x,y,z,r,b),p(X,Y,Z,s,b),p(X,Y,Z,s,t),col,.94+.175*Math.cos(t));
  }
 }
 function clump(api,x,y,z,s,l,r,angle,tone){
  if(api.softwareLeaves?.(x,y,z,(s+r)*.489,l*.817,tone,x+y+z,24))return;
  const {quad,tri,noise:N}=api,c=Math.cos(angle),d=Math.sin(angle);
  const point=(u,v,w)=>[x+u*s*c-w*r*d,y+l*v,z+u*s*d+w*r*c];
  const low=point(.03,-.81,.11),top=point(-.16,.76,-.04),n=6;
  const ring=Array.from({length:n},(_,j)=>{
    const k=tau*(j+.006)/n;
    return point(Math.cos(k)*(.85+.3*N(x,j)),(N(y,j)-.5)*.49,Math.sin(k)*(.83+.29*N(z,j)));
  });
  for(let j=0;j<n;j++){
   let A=ring[j],B=ring[(j+1)%n];
   const k=tau*(j+.5)/n;
   const a=point(.67*Math.cos(k),.37+N(j,x)*.22,.63*Math.sin(k));
   const t=k+tau/n,b=point(.67*Math.cos(t),.37+N((j+1)%n,x)*.22,.63*Math.sin(t));
   tri(A,B,a,tone,.89+.18*N(j,x));tri(B,b,a,tone,.92+.15*N(j,x));
   tri(a,b,top,tone,1.10+.10*N(j,z));tri(B,A,low,tone,.67+.17*N(j,z));
  }
 }
 function shrub(api,x,z,w,h){
  const {mat=M,noise:N,shade:S}=api;
  mat(19,()=>{
   const c=S(N(x,z)<.56?'#687042':'#516332',.88+N(x,z)*.19);
   for(let j=0;j<3;j++)clump(api,x+w*.41*Math.cos(j*2.1),h*.44,z+.36*w*Math.sin(j*2.1),w*.71,h*(.39+.33*N(j,z)),w*.64,j*.58,c);
  });
 }
 const M=(_,fn)=>fn();
 function tree(api,x,z,s,kind){
  const {tri:T,quad:Q,mat:mat=M,noise:N,shade:S}=api;
  const a0=N(x,z)*tau,willow=kind==='willow',evergreen=kind==='pine',wispy=kind==='young';
  const shift=(t,v,y)=>[x+Math.cos(t)*v*s,s*y,z+Math.sin(t)*v*s];
  const bent=(t,v,y,a,b)=>[x+Math.cos(t)*v*s+a*s,y*s,z+Math.sin(t)*v*s+b*s];
  const stemColor=evergreen?'#675742':'#615345',base=evergreen?'#354930':willow?'#617640':wispy?'#70804b':'#607347';
  const ca=window.BuptSeasons?.bank(kind,base)||base, bare=!evergreen&&window.BuptSeasons?.winter;
  if(!evergreen)window.BuptSeasons?.register(x,z,s,x*19+z,!willow);
  const baseRadius=s*(evergreen?.125:wispy?.077:.186),tip=willow?4.8:evergreen?6.1:wispy?5.9:8.2;
  const root=shift(a0,0,0),bend=shift(a0,.13,1.52),core=shift(a0+.29,.16,2.72),upper=shift(a0-.37,.31,tip-.45);
  mat(10,()=>{
   stem(api,root,bend,baseRadius*1.6,baseRadius*1.04,stemColor);
   stem(api,bend,core,baseRadius*1.04,baseRadius*.83,stemColor);
   stem(api,core,upper,baseRadius*.87,baseRadius*.16,stemColor);
  });
  const n=evergreen?10:wispy?9:willow?12:13;
  for(let j=0;j<n;j++){
   const t=a0+j*2.39996+.21*N(x,j);
   const hr=evergreen?.87+4.93*j/n:willow?2.35+N(j,x)*1.23:2.04+(tip-2.7)*j/n;
   const radius=evergreen?(.95+.42*N(z,j))*(1-j/n)+.24:willow?1.31+1.62*N(x,j+31):(.68+N(j,x+.8)*1.32)*(wispy?.64:1.0)*(1-.3*j/n);
   const y1=evergreen?hr+.51:willow?hr+1.04+1.56*N(x,j+4)-.28*(radius-2):hr+.38+1.54*N(x,j+58);
   const p0=shift(a0,.18,hr),p1=shift(t,radius*.6,(hr+y1)*.48+.04),p2=shift(t,radius,y1);
   const tone=S(ca,.75+.39*N(1.5*j,z)+.10*(y1/tip));
   mat(10,()=>{
    stem(api,p0,p1,baseRadius*.41,baseRadius*.22,stemColor);
    const q=shift(t+.04,radius*.6,(hr+y1)*.48+.04);
    T(p1,q,p2,'#544a3c');T(p1,shift(t,radius*.6,p1[1]/s-.054),p2,'#494134');
   });
   if(bare){window.BuptSeasons.bankWinter(api,p1,p2,t,s,willow,x+j);continue}
   const rw=evergreen?.73:willow?.84:wispy?.57:.88;
   mat(17,()=>{
    const n0=evergreen?3:willow?5:3;
    for(let m=0;m<n0;m++){
     const angle=t+2.39*m,rr=(.66+.48*N(m+j,z))*rw;
     const q=bent(t,radius*(m===0?.58:1),y1+N(m,j)*.63-.16+(willow&&m===0?.5:0),Math.cos(angle)*rr*.67,Math.sin(angle)*rr*.76);
     clump(api,...q,rr*s,rr*(willow?1.18:evergreen?.79:1.54)*s,rr*.82*s,angle,S(tone,.85+.37*N(m+j,x)));
    }
   });
   if(willow)mat(18,()=>{
    for(let m=0;m<9;m++){
     const a=t+(m-4)*.138,rx=radius+.25+N(m+13,j)*.67,ln=Math.min(y1-.67,1.17+N(m+j*11,x)*3.02),w=.12+.18*N(j,x+m);
     const p=(r,q)=>bent(a+q*w/rx,rx+.27*Math.sin(r*2.64),y1+.43-r*ln,.21*r,.13*r*r);
     if(api.softwareLeaves?.(...bent(a,radius+.136+N(m+13,j)*.44,y1+.16-.48*ln,.09,.03),w*1.13*s,ln*.47*s,tone,j*9+m,m%2===0?4:3))continue;
     Q(p(0,-.76),p(0,.9),p(.63,.69),p(.63,-.62),tone,.97+.27*N(j+m,z));
     T(p(.61,-.65),p(.61,.68),p(1,-.11),tone,.98);
     if(m%2===0)T(p(.42,.029),p(.48,.25),p(.97,1.23),tone,1.18);
    }
   });
  }
  if(!bare)mat(17,()=>clump(api,...upper,1.03*s,1.21*s,.92*s,a0,ca));
 }
 window.BuptShaheBanks={tree,shrub};
})();
