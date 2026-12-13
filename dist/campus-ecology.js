/* Field notes • 北邮漫游
 * The teaching gardens use *motifs*, not coordinates, from BUPT HQ 1498.
 * The city inscription has a photographed low red/gold flower ring (VI 1062).
 * Windfield and the individual animals are imaginary. No imported imagery.
 */
((root)=>{
 'use strict';
 const {PI,cos,sin,min,max,abs,hypot,floor,sqrt}=Math,T=2*PI;
 const N=(x,y)=>{const v=sin(x*9.63843+y*31.3721)*64829.572;return v-floor(v)};
 const hue=(c,k)=>c.map(v=>min(255,max(0,v*k)));
 const AGED=[133,110,76], REED=[208,178,115], INK=[40,65,55];
 // Four 128 px miniatures in the unused sixteenth square of the Windfield
 // atlas. Each cluster has several unequal stems. Draw the shaded corollas
 // before the highlights, with receding rays on the rear disk. The ochre
 // border and purple spikes are especially visible at a cyclist's eye level.
 function paint(out,extent,season){
  const autumn=season==='autumn',winter=season==='winter';
  let ox,oy;
  function dab(x,y,rx,ry,col){
   const x0=max(4,floor(x-rx)),x1=min(123,Math.ceil(x+rx));
   const y0=max(4,floor(y-ry)),y1=min(123,Math.ceil(y+ry));
   for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
    if(((i-x)/rx)**2+((j-y)/ry)**2>1)continue;
    const q=((oy+j)*extent+ox+i)*4;
    out[q]=col[0];out[q+1]=col[1];out[q+2]=col[2];out[q+3]=255;
   }
  }
  function stroke(x,y,u,v,w,c,taper=.6){
   const l=Math.ceil(hypot(u,v)*1.42)+1;
   for(let n=0;n<=l;n++){
    const t=n/l,r=max(.65,w*(1-t*taper));
    dab(x+t*u,y+t*v,r,r,c);
   }
  }
  function spear(x,y,u,v,w,c,bend){
   const l=Math.ceil(hypot(u,v))+1;
   for(let i=0;i<=l;i++){
    const t=i/l,q=max(.65,w*(.17+sin(PI*t)));
    const h=y+t*v-bend*sin(PI*t),b=x+t*u;
    dab(b,h,q,q,hue(c,.75+.39*t));dab(b,h-q*.4,.69,.79,hue(c,1.25));
   }
  }
  for(let k=0;k<4;k++){
   ox=768+(k%2)*128;oy=768+floor(k/2)*128;
   const stem=winter?AGED:autumn?[123,133,69]:[95,131,70];
   const green=winter?[158,144,112]:autumn?[85,109,65]:[67,109,71];
   const rng=(i,j)=>N(i+17*k,j);
   const spikes=k===2, blue=k===3, yellow=k===1;
   const tops=[];
   for(let i=0;i<57;i++){
    const x=26+rng(i,53)*78,L=(i<29?1:.62)*(36+51*rng(i,28));
    const w=(rng(i,12)-.5)*36+(x-63)*.57,h=120-L;
    const bright=.71+.34*rng(i,32),q=rng(i,87);
    const lower=winter?AGED:q>.77&&autumn?[145,85,55]:green;
    const c=hue(lower,bright);
    stroke(x,125,w*.67,-L*.55,1.3,INK);
    spear(x+w*.67,125-L*.55,w*.35,-L*.45,1.5+1.63*q,c,rng(i,35)*6);
    for(let j=0;j<3;j++){
     const f=.25+.48*rng(i+j,61),sign=j%2?1:-1,dx=sign*(6+7*rng(i,j));
     spear(x+w*f,125-L*f,dx,-5-7*rng(i+19,j),1.6+rng(i+7,j)*1.7,hue(c,.71+.42*f),4);
    }
   }
   for(let i=0;i<(spikes?10:yellow?14:16);i++){
    const f=(i+rng(i,1)*.53)/(spikes?10:yellow?14:16),x=12+101*f;
    const y=(spikes?38:yellow?48:26)+27*rng(i,2)+19*abs(2*f-1);
    const u=31+x*.48, dx=x-u, dy=y-120;
    const bx=u+dx*.37,by=120+dy*.71;
    stroke(u,123,bx-u,by-123,1.51,INK);
    stroke(bx,by,x-bx,y-by,1.32,stem);
    for(let l=1;l<=5;l++){
     const t=l/5,sign=(l+i)%2?1:-1;
     const X=u+(bx-u)*t,Y=121+(by-121)*t;
     const G=hue(green,.73+t*.41+.16*rng(i,l));
     spear(X,Y,sign*(7+rng(i,l+52)*13),-4-rng(i,l+62)*13,1+rng(i+72,l)*1.68,G,4.5);
    }
    tops.push([x,y,4.2+rng(i,22)*2.9,i]);
   }
   for(const [x,y,r,i] of tops.sort((a,b)=>a[1]-b[1])){
    const tilt=(x-64)*.136+(rng(i,9)-.5)*11;
    if(winter){
     stroke(x,y,tilt*.63,-13,1.1,REED);
     for(let j=0;j<10;j++){
      const a=rng(i,j+10)*T;dab(x+tilt*.63+cos(a)*2.5,y-13+sin(a)*4.4,1.56,2.1,j%3?AGED:[199,198,172]);
     }
     stroke(x+tilt*.63-1.2,y-17,3,-1.2,1.7,[230,229,210]);
    }else if(spikes){
     const h=17+24*rng(i,2);
     stroke(x,y,tilt,-h,1.4,[66,69,82]);
     for(let j=0;j<24;j++){
      const f=j/24,d=(j%2?1:-1)*r*(.26+.74*(1-f))*(.57+.39*rng(i,j));
      const c=hue(j%2?[101,88,152]:[136,130,182],.64+f*.47+.14*rng(i+5,j));
      dab(x+f*tilt+d*.4,y-f*h+1,3,2.65,[63,57,89]);
      stroke(x+f*tilt,y-f*h,d,-3,1.97,c);
      if(j%3===1)dab(x+f*tilt+d,y-f*h-2.43,1.67,1.54,hue(c,1.39));
     }
    }else if(yellow){
     dab(x,y,r*1.08,r*.94,[155,87,38]);
     for(let j=0;j<23;j++){
      const a=j*2.39996,r0=r*sqrt((23-j)/23);
      dab(x+cos(a)*r0,y+sin(a)*r0*.88-1,1.95,2.16,hue(j%3?[247,178,56]:[252,205,99],.91-.19*sin(a)+rng(i,j)*.12));
     }
     dab(x+.38,y-1.72,2.8,1.7,[255,227,138]);
    }else{
     const col=blue?[162,184,236]:[247,240,212],tilt=.52+.39*rng(i,34);
     dab(x,y+1,r*.82,r*tilt,[124,108,80]);
     for(let j=0;j<11;j++){
      const a=j*T/11+i;
      const dx=r*cos(a),dy=tilt*r*sin(a);
      stroke(x,y,dx,dy,1.43,hue(col,.88-.13*sin(a)+rng(i,j)*.14),.08);
     }
     dab(x,y,r*.48,r*tilt*.51,[176,101,34]);dab(x-.1,y-.83,r*.32,r*.25,[254,207,92]);
    }
   }
  }
 }
 // Signed clearances against the real path widths, including curved
 // boardwalks not represented by the navigation rectangles. Cache region
 // lists at layout, never per animation frame.
 function land(c,id){
  const sh=id==='shahe',pond=root.BuptLakeStructure,park=root.BuptWindPark;
  const routes=c.paths.filter(o=>o.type!=='grass'&&o.type!=='inlay');
  const sides=[];
  if(sh&&pond?.walks)for(const line of pond.walks)for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],u=line[j][0]-x,v=line[j][1]-z;
   sides.push({x,z,u,v,l:u*u+v*v});
  }
  return (x,z,p=.34)=>{
   if(sh&&z>253){
    if(!park||z<254+p||park.blocked(x,z)||park.height(x,z)>.018||park.clearance(x,z)<p)return false;
    const lake=park.lake;
    return hypot((x-lake.x)/lake.rx,(z-lake.z)/lake.rz)>1.03+p/lake.rz;
   }
   const inside=o=>abs(o.x-x)<o.w*.5+p&&abs(o.z-z)<o.d*.5+p;
   if(routes.some(inside)||c.buildings.some(inside))return false;
   if(!sh){
    // The stock paving mask is deliberately wider than the photographed
    // Morse path: it protects both its raised lawns and their pine trunks.
    if(x< -10&&x> -224&&abs(z)<14){
     if(x< -211&&abs(z)<9.9||x> -113&&x< -101||x> -96&&x< -70)return false;
    }else if(root.BuptHaidianPrecinct?.paving(x,z))return false;
    return !root.BuptHaidianPrecinct?.blocked(x,z);
   }
   if(root.BuptShaheTeachingDetail?.paving?.(x,z))return false;
   if(z>110&&z<171&&abs(x)<78){
    if(pond?.inPool?.(x,z,p+.1)||pond?.onDeck?.(x,z,p))return false;
    for(const o of sides){
     const u=x-o.x,v=z-o.z,t=min(1,max(0,(u*o.u+v*o.v)/o.l));
     if(hypot(u-t*o.u,v-t*o.v)<1.36+p)return false;
    }
   }
   return true;
  };
 }
 function install(c,id){
  if(!c||c.fieldnotes)return;
  c.fieldnotes=true;
  const sh=id==='shahe',garden=land(c,id);
  if(!c.sources.some(s=>s.url.endsWith('/1453.htm')))c.sources.push({title:'北邮后勤部 · 杨树、白蜡与悬铃木的主要分布路段',url:'https://hq.bupt.edu.cn/info/1010/1453.htm'});
  // A few irregularly spaced edge trees keep the centre of the shot free.
  // Positions chosen for the model, not from a tree-by-tree census.
  const rows=sh?[
    [-455.97,9.13,1.67],[-455.77,-10,1.74],[-466.7,10,1.24],
    [119.5,-11.6,1.68],[126.5,-13,1.29],[133.8,-12.2,1.46],
    [103.3,-11.21,1.45],[91.3,-11.34,1.49],[75.7,-11.15,1.57],
    [-42.88,116.25,1.16],[-36.78,118.25,1.32],[-25.4,117.87,1.12],
    [74,120,1.18],[79.4,122.3,1.44],[85,125,1.34]
  ]:[[-189.05,-14.69,1.64],[-178.15,15.1,1.42],[-134.57,14.82,1.55],[-126,-15.33,1.46]];
  for(const [x,z,s] of rows){
   if(!garden(x,z,.48)||c.trees.some(t=>hypot(x-t.x,z-t.z)<3.27))continue;
   c.trees.push({x,z,s,noteTree:true});
  }
 }
 // Selected canopy shapes on authored roots replace—not add to—the old
 // opaque ball clusters. Keep dedicated lake willows, stone pines and the
 // documented crown shapes independent of this layer.
 function canopy(id,o,i,col,trunk,plants,branch){
  if(!col||!plants||o.park)return false;
  const {x,z,s=1}=o,sh=id==='shahe';
  const axis=sh?abs(z)<18&&x> -460&&x<155:x<90&&abs(z)<51;
  const wet=sh&&abs(x)<89&&z>112&&z<165;
  const wing=sh&&x>134&&x<160&&z> -127&&z< -18;
  if(!axis&&!wet&&!wing&&!o.noteTree)return false;
  const n=plants.soft?5:9,phase=T*N(x,z);
  const narrow=wet||wing||axis&&!sh&&N(x,z)<.38;
  const spread=narrow?1.38:2.37;
  const main=plants.winter?2:plants.autumn?(parseInt(col.slice(1,3),16)>parseInt(col.slice(3,5),16)*.96?(N(i,3)<.17?1:0):3):2;
  if(plants.winter||!plants.autumn&&o.tint&&id==='haidian')return false;
  const crown=(narrow?7.16:5.8)*s;
  const base=[x+.091*s,2.55*s,z-.06*s],leader=[x+.34*s*cos(phase),crown*.81,z+.34*s*sin(phase)];
  branch(base,leader,.093*s,trunk);
  for(let j=0;j<n;j++){
   const f=j/n,a=phase+j*2.398,r=(.65+.34*N(x,j))*spread*(1-f*.61)*s;
   const b=[x+r*cos(a),s*(2.84+.48*N(j,z))+(crown*.79-s*3)*f,z+r*sin(a)];
   const p=base.map((v,d)=>v+(leader[d]-v)*(.13+.68*f));
   branch(p,b,(j<4?.061:.047)*s,trunk);
   const k=main===0&&j<3&&N(i,j)>.34?3:main;
   const w=(narrow?1.53:2.46)*s*(.95+.24*N(x,j))*(plants.soft?1.22:1);
   const h=(narrow?2.8:2.12)*s;
   plants.spray(k,64,b[0],b[1]-.54*s,b[2],w,h,a+.75,.76+.19*f+.07*cos(a),2,.12*s,.51-.44*f,214);
  }
  plants.spray(main,64,leader[0],leader[1]-.55*s,leader[2],spread*1.55*s,s*2.4,phase,1.01,2,.05*s,.21,263);
  return true;
 }
 function geometry(c,id,plants,api){
  if(!plants)return;
  const sh=id==='shahe',ok=land(c,id),winter=plants.winter,soft=plants.soft;
  const {spray}=plants;
  const placement=[];
  const trunks=new Map();
  for(const o of c.trees){
   const k=floor(o.x/4)*65536+floor(o.z/4);
   if(!trunks.has(k))trunks.set(k,[]);
   trunks.get(k).push(o);
  }
  function nearTrunk(x,z){
   for(let i=floor((x-.4)/4);i<=floor((x+.4)/4);i++){
    for(let j=floor((z-.4)/4);j<=floor((z+.4)/4);j++){
     if(trunks.get(i*65536+j)?.some(o=>abs(o.x-x)<.4&&abs(o.z-z)<.4))return true;
    }
   }
   return false;
  }
  // Each ribbon consists of bursts separated by patches of bare grass. Its
  // outer edge remains below the rider's boot. Tall seed heads and flowers
  // are lofted in a shallower rear band, away from the footpath.
  function patch(x,z,dx,dz,pad,seed,group='border'){
   const length=hypot(dx,dz),nx=dz/length,nz=-dx/length;
   const park=group==='meadow',pine=group==='pine',shade=pine||group==='under';
   const step=soft?.47:.33;
   for(let i=0;i<length;i+=step){
    const t=(i+.12*N(seed,i))/length;
    const s=sin(i*.97+seed)*.22+sin(i*.35+seed*.31)*.45;
    if(s<-.37&&N(seed,i)<.81)continue;
    const thickness=max(.24,pad*(.57+.41*s+.32*N(seed,i+29)));
    for(let j=0;j<(thickness>.72?2:1);j++){
     const key=i*38+j+seed,k=N(seed,key),d=(j+(k-.5)*.61)*thickness*.65;
     const x0=x+t*dx+d*nx,z0=z+t*dz+d*nz;
     const width=(.55+.31*N(seed,key+3))*(park?1.37:1);
     if(!ok(x0,z0,.49*width+.06))continue;
     if(nearTrunk(x0,z0))continue;
     let species=8;
     const kind=sin(i*1.3+seed*.13);
     if(!shade||k>.90){
      if(k<.15)species=9;
      else if(k<.36)species=8;
      else if(park)species=kind>.12?19:16;
      else if(kind>.57)species=17;
      else if(kind<-.26)species=18;
      else species=16;
     }
     const h=(.42+.27*N(seed,key+22))*(species===18?1.31:1)*(park?1.08:pine?.53:shade?.68:1)*(winter?.76:1);
     const a=T*N(x0,z0),g=(shade?.75:.89)+.33*N(key,63);
     spray(species,66,x0,-.024,z0,width,h,a,g,2,.011,.22,shade?34:61);
     if(!soft&&species>=16&&k>.66){
      spray(8,66,x0,-.038,z0,width*1.28,h*.64,a+1.8,g*.88,2,.06,.22);
     }
     placement.push({x:x0,z:z0,w:width,k:species,group});
    }
   }
  }
  if(sh){
   patch(-468,6.97,12.57,0,1.42,81);
   patch(-466,-7.14,10.68,0,.78,118);
   patch(-455.51,7.73,-.72,7.8,1.36,28);
   patch(77,-6.76,55,0,.41,13);
   patch(124.4,-12.05,19.4,.06,1.5,45);
   patch(118.98,-11.19,18.55,-.04,.83,36,'under');
   patch(93.34,6.76,45.1,0,.43,39,'under');
   patch(-50.98,115.62,9.97,5.21,1.57,187);
   patch(-40.6,119.22,16.27,4.36,1.34,105);
   patch(-55.19,147.6,5.47,4.92,.91,191);
   patch(44.18,148.49,-9.21,9.77,.89,192);
   patch(-78.51,120.24,9.04,-3.53,1.42,139,'under');
   patch(6.83,121.65,10.76,1.54,1.06,126);
   patch(-18,168.4,5.8,.06,1.18,227);
   // Windfield is deliberately fictional: cream daisies, blue asters
   // and the gold shoulder grasses repeat in longer, looser measures.
   const park=root.BuptWindPark;
   if(park&&c.windPark){
    for(const [i,r] of park.routes.entries()){
     if(r.walkingOnly)continue;
     for(let j=1;j<r.line.length;j++){
      if(!r.bridge&&i!==0&&i!==4&&N(i,j)<.71)continue;
      const [x,z]=r.line[j-1],dx=r.line[j][0]-x,dz=r.line[j][1]-z,l=hypot(dx,dz);
      for(const sign of [-1,1]){
       if(!r.bridge&&i&&N(j,sign+(i+1)*3)<.57)continue;
       const off=sign*(r.w*.5+.71+1.17*N(i+sign,j));
       patch(x+off*dz/l,z-off*dx/l,dx,dz,1.76,501*i+sign*43+j,'meadow');
      }
     }
    }
    for(const row of [[-117.33,386,-8.6,7.1],[-111.96,388,11.37,4.63],[-121.21,472.23,-12.61,4.39],[-111,472.2,8.62,6.03],[-355,417,9.61,-2.03]]){
     patch(...row,2.13,row[1],'meadow');
    }
   }
  }else{
   // VI 1060: open grass under the pines. Retain large untouched gaps.
   for(const side of [-1,1]){
    for(const [x,l] of [[-189,10.3],[-168,4.3],[-155,9.4],[-130,10.8],[-100,5.85],[-69,9.8],[-46,7.23]]){
     patch(x,side*7.93,l,side*.34,1.15,abs(x)+side*17,'pine');
    }
    patch(-218.12,side*10.91,3.69,side*1.78,1.02,side*139,'under');
    patch(-99.1,side*12.9,18.52,side*.96,1.07,106+side*5,'pine');
   }
   // A low relief of real ray florets over the original red and yellow
   // seasonal bed, strictly INSIDE the already protected stone footprint.
   if(plants.autumn){
    const n=soft?49:95;
    for(let i=0;i<n;i++){
     const a=T*i/n,k=3.51+.06*N(i,103),x=-83+.828*k*cos(a),z=k*sin(a);
     spray(17,66,x,.047,z,.37,.218+.13*N(i,27),a,1.12,2,.005,.05,43);
     placement.push({x,z,w:.37,k:17,group:'motto'});
    }
   }
  }
  return placement;
 }
 // Common life state owns the clock and the player interaction. The
 // magpies use the true centre and height of a wooden cap; their excursion
 // is always on the water side, never a traversal of the cycle lane.
 function actors(s,c,id){
  const landTest=land(c,id),sh=id==='shahe',park=root.BuptWindPark;
  const sites=sh?[
   [-456.21,-7.01,-1.82],[109.62,-11.22, 1.96],[-44.46,116.91,-1.67],
   [-112.46,386.37,-1.25],[-355.43,430.54,-1.05],[5.88,285.43,-1.32]
  ]:[[-166.24,7.49,-1.05],[-97.52,-7.86,-1.85]];
  for(const [i,[x,z,yaw]] of sites.entries()){
   const trees=c.trees.filter(o=>hypot(o.x-x,o.z-z)<8.3);
   const guard=(u,v)=>s.lawn(u,v)&&landTest(u,v,.32)&&!trees.some(o=>hypot(o.x-u,o.z-v)<.51)
    &&(sh||abs(v)<8.16); // Inside the pine trunks, clear of paving.
   if(!guard(x,z))continue;
   s.cats.push({type:'cat',x,z,a:[x,z],guard,phase:4.2+i*1.73,yaw,
    tone:i===2||i===4?[.27,.34,.34]:[.77,.43,.19],paused:0});
  }
  s.perches=[];
  if(!sh||!park||!c.windPark)return;
  for(const [i,side] of [[1,-1],[4,1],[6,-1],[11,1],[18,-1],[22,1]]){
   const x=park.bridge.x+side*(park.bridge.w*.5-.1),z=393.2+i*3.6,y=i%5?1.204:1.381;
   s.perches.push({x,y,z,a:[x,y,z],side,yaw:-side*1.38,phase:i*1.63,launch:-1,flight:0,rearm:true});
  }
 }
 function advance(s,x,z,fast,dt){
  for(const p of s.cats){
   const a=p.facing??p.yaw;
   const target=p.paused>s.time?Math.atan2(x-p.x,p.z-z):p.yaw;
   const q=Math.atan2(sin(target-a),cos(target-a));
   p.facing=a+max(-6*dt,min(6*dt,q));
   p.stride=(p.stride||0)+((p.motion||0)-(p.stride||0))*(1-Math.exp(-11*dt));
  }
  for(const p of s.perches||[]){
   const [ox,oy,oz]=p.a,d=hypot(x-ox,z-oz);
   if(p.launch<0){
    if(d>5)p.rearm=true;
    if(d<(fast?2.75:2.1)&&p.rearm){p.launch=s.time;p.rearm=false}
    else continue;
   }
   const u=min(1,(s.time-p.launch)/5.8),wave=sin(PI*u),q=2*PI*u;
   p.flight=min(1,6*wave);
   p.x=ox+p.side*7.1*wave*wave;
   p.z=oz+3.25*sin(q)*wave;
   p.y=oy+wave*(3.37+.19*sin(q*4));
   const yaw=Math.atan2(p.side*14.2*cos(q*.5),-3.25*(2*cos(q)+2*cos(q*.5)**2));
   const base=-p.side*1.38;
   p.yaw=base+Math.atan2(sin(yaw-base),cos(yaw-base))*min(1,3.2*wave);
   if(u===1){p.launch=-1;p.flight=0}
  }
 }
 // A magpie's character comes from a white scapular stripe crossing its
 // ink wing and a projecting blue-green tail, not a pair of flat V marks.
 function perches(s,{orient,near,f,bead,cube,slow,tint,c}){
  const t=s.time,black=[.123,.166,.181],white=[.94,.905,.788],wing=[.12,.294,.34];
  for(const p of s.perches||[]){
   if(!near(p.x,p.z,slow?18:31))continue;
   const motion=p.flight,detail=hypot(c.x-p.x,c.z-p.z)<(slow?7:13);
   const tilt=(1-motion)*(.005+.009*sin(t*3+p.phase));
   const h=.174+tilt,head=.285+tilt*1.5-.057*motion;
   const m=orient(p.x,p.y,p.z,p.yaw+.076*sin(p.phase+t*2.3)*(1-motion));
   const turn=.39*sin(t*2+p.phase)**3*(1-motion);
   const face=orient(...m(0,head,.103),p.yaw+turn);
   bead(m,0,h,-.014,.089,.10,.154,white,detail?8:5);
   bead(m,0,h+.033,-.021,.093,.081,.134,black,detail?8:5);
   bead(face,0,0,0,.069,.069,.075,black,detail?9:6);
   for(const d of [-1,1]){
    const flick=.021*sin(t*3+p.phase),base=h+.049;
    f([m(0,base,-.109),m(d*.056,base-.009,-.143),m(d*.023,base-.08+flick,-.413),m(0,base-.085+flick,-.434)],wing);
    f([m(0,base+.009,-.106),m(d*.021,base,-.11),m(d*.019,base-.077+flick,-.402),m(0,base-.08+flick,-.437)],black);
    const tip=motion*(.271*sin(t*18+p.phase)),out=.099+motion*.327;
    const A=m(.075*d,h+.073,.079),B=m(.11*d,h+.053,-.062);
    const C=m(d*out,h+.013+tip,-.222),D=m(.067*d,h-.015,-.146);
    const E=m(d*out*.85,h+.043+tip*.87,-.071);
    f([A,B,E],white);f([B,E,C,D],wing);f([A,D,B],black);
    f([A,m(.091*d,h-.013,.015),D],wing);
    f([m(.083*d,h+.076,.081),m(.109*d,h+.022,.022),B],white);
    f([face(.033*d,-.02,.058),face(0,.014,.064),face(0,-.016,.148)],black);
    if(detail){
     bead(face,.06*d,.009,.028,.011,.011,.011,[.025,.041,.047],5);
     f([face(.073*d,.012,.027),face(.073*d,.016,.032),face(.073*d,.011,.036)],white);
     f([m(d*.096,h+.04,-.03),m(d*.092,h+.017,-.055),C],tint(wing,1.33));
    }
    if(motion<.5){
     cube(m,d*.029,0,0,.012,.135,.015,black);
     cube(m,d*.029,.001,.032,.017,.014,.088,black);
    }
   }
  }
 }
 // Cream bib and stockings against warm tabby fur. Taper the tail in 3D
 // so it is still readable when the cat turns to leave the player's path.
 function tabby(p,{orient,near,f,bead,shadow,tint,c,slow,t}){
  if(!near(p.x,p.z,slow?23:36))return;
  const detail=hypot(p.x-c.x,p.z-c.z)<(slow?6.7:14);
  const yaw=p.facing??p.yaw,m=orient(p.x,.006,p.z,yaw),C=p.tone,cream=[.981,.901,.731];
  const shade=tint(C,.57),ink=[.138,.117,.115];
  const gait=(p.stride||0),twitch=sin(t*(p.paused>t?8:3)+p.phase);
  const bob=.004*sin(3*t+p.phase)+gait*.014*sin(11*t);
  const turn=p.paused>t?0:.49*sin(.92*t+p.phase)**3;
  const face=orient(...m(0,.361+bob,.212),yaw+turn);
  shadow(p.x,.023,p.z,.17+.16*abs(sin(yaw)),.17+.16*abs(cos(yaw)));
  bead(m,0,.241+bob,-.042,.148,.14,.285,C,detail?9:6);
  bead(m,0,.254+bob,.152,.132,.13,.114,cream,detail?7:5);
  bead(face,0,0,0,.133,.125,.114,tint(C,1.07),detail?10:6);
  for(const d of [-1,1]){
   const ear=face(.102*d,.165+.015*sin(t*5+d),-.015),a=face(.03*d,.061,.052),b=face(.128*d,.04,.026),u=face(.072*d,.049,-.062);
   f([a,b,ear],shade);f([b,u,ear],C);f([a,u,ear],C);
   f([face(.051*d,.064,.057),face(.115*d,.057,.039),face(.097*d,.143,.011)],[.94,.62,.46]);
   for(const side of [-1,1]){
    const swing=sin(10*t+p.phase+(side*d<0?PI:0))*gait;
    const x=d*.088,z=.173*side-.024+swing*.057,lift=max(0,cos(10*t+p.phase+(side*d<0?PI:0)))*gait*.04;
    const joint=(q,r,h,u)=>m(x+r*cos(q),h,z+r*sin(q)+u);
    const count=detail?6:4;
    for(let j=0;j<count;j++){
     const a=T*j/count,b=T*(j+1)/count;
     const top=q=>joint(q,.054,.219+bob,-.043*swing);
     const foot=q=>joint(q,.029,.032+lift,0);
     f([top(a),top(b),foot(b),foot(a)],tint(C,.72+.1*cos(a)));
    }
    bead(m,x,.042+lift,z+.012,.043,.043,.06,cream,detail?6:4);
   }
   if(!detail)continue;
   bead(face,.034*d,-.042,.088,.054,.046,.042,cream,6);
   const eye=face(.047*d,.014,.119);
   f([face(.026*d,.022,.118),face(.072*d,.029,.100),face(.052*d,-.007,.116),face(.039*d,-.003,.114)],ink);
   f([eye,face(.05*d,.022,.121),face(.057*d,.015,.118)],cream);
   for(let j=0;j<3;j++){
    const z=.042-j*.088;
    f([m(d*.148,.255+bob,z),m(d*.141,.318+bob,z-.014),m(d*.124,.326+bob,z-.038)],shade);
    f([face(d*.047,-.031-j*.014,.124),face(d*.159,-.01-j*.029,.108),face(d*.049,-.026-j*.014,.124)],cream);
   }
  }
  f([face(-.025,-.026,.137),face(.025,-.026,.137),face(0,-.049,.14)],ink);
  for(let j=0,n=detail?6:3;j<n;j++){
   const point=u=>[twitch*.095*sin(u*1.93),.236+.346*u+.038*sin(PI*u+t*2),-.271-.183*sin(1.91*u)];
   const a=point(j/n),b=point((j+1)/n),r=.038-.014*j/n,R=r-.014/n;
   const tone=j===n-1?cream:j%2?shade:C;
   for(let k=0;k<4;k++){
    const local=([x,y,z],r,v)=>m(x+r*cos(v*PI*.5),y,z+r*sin(v*PI*.5));
    f([local(a,r,k),local(a,r,k+1),local(b,R,k+1),local(b,R,k)],tone);
   }
  }
 }
 const api={paint,canopy,geometry,land,install,actors,advance,perches,tabby};
 root.BuptCampusEcology=api;
 for(const id of ['shahe','haidian'])install(root.CAMPUSES?.[id],id);
})(typeof window==='object'?window:globalThis);
