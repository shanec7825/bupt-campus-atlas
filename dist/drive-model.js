/* Simulation only; distances are relative to the atlas, not campus surveys. */
(function(root){
 const MAX=10.55,REV=3.2,HALF_W=.905,HALF_L=1.82,LANE=.14;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function roads(campus){return campus.paths.filter(p=>p.type==='road'&&p.w>2.35&&p.d>2.35)}
 function onRoad(net,x,z){return net.some(p=>Math.abs(x-p.x)<=p.w/2-LANE&&Math.abs(z-p.z)<=p.d/2-LANE)}

 // A road-only array remains useful for the recovery button. A full campus
 // additionally has a spatial index of physical solids, *not* a whitelist
 // of paved paths. Each 8 m tile sees the car's entire bounding circle.
 const CELL=8, REACH=Math.hypot(HALF_W,HALF_L)+.12;
 const tile=(x,z)=>Math.floor(x/CELL)+Math.floor(z/CELL)*65536;
 const limit={road:MAX,walk:8.15,plaza:8.8,grass:7.25};
 function terrain(campus,life,boxes=[],courts=[]){
  const net=roads(campus),tiles=new Map();
  function add(o,rx,rz){
   const xl=Math.floor((o.x-rx-REACH)/CELL),xr=Math.floor((o.x+rx+REACH)/CELL);
   const zt=Math.floor((o.z-rz-REACH)/CELL),zb=Math.floor((o.z+rz+REACH)/CELL);
   for(let i=xl;i<=xr;i++)for(let j=zt;j<=zb;j++){
    const key=i+j*65536;
    let a=tiles.get(key);if(!a)tiles.set(key,a=[]);
    a.push(o);
   }
  }
  for(const t of campus.trees||[]){
   if(courts.some(p=>Math.abs(t.x-p.x)<p.w/2+.42&&Math.abs(t.z-p.z)<p.d/2+.42))continue;
   const r=.19*(t.s||1)*(t.tint?.718:1)+.08;
   add({x:t.x,z:t.z,r,kind:'tree'},r,r);
  }
  for(const a of boxes){
   if(a.w<=0||a.d<=0)continue;
   const u=a.w*.5+.05,v=a.d*.5+.05;
   add({x:a.x,z:a.z,u,v,kind:'solid'},u,v);
  }
  for(const p of campus.paths)if(p.type==='water'){
   const u=p.w*.5+.2,v=p.d*.5+.2;
   add({x:p.x,z:p.z,u,v,kind:'water'},u,v);
  }
  const paths=campus.paths.filter(p=>!p.lakeMapOnly&&p.type!=='inlay').reverse();
  const actors=[...(life?.people||[]),...(life?.cats||[])];
  net.terrain={actors,paths,tiles,bounds:campus.worldBounds||campus.bounds,windPark:campus.windPark?root.BuptWindPark:null};
  return net;
 }
 function surface(net,x,z){
  if(!net.terrain||onRoad(net,x,z))return 'road';
  if(net.terrain.windPark?.isTrack(x,z))return 'walk';
  const path=net.terrain.paths.find(p=>Math.abs(x-p.x)<p.w*.5&&Math.abs(z-p.z)<p.d*.5);
  if(!path||path.type==='grass'||path.type==='field')return 'grass';
  return path.type==='walk'?'walk':path.type==='road'?'road':'plaza';
 }
 function disc(dx,dz,s,c,r){
  const u=Math.max(0,Math.abs(dx*c+dz*s)-HALF_W);
  const v=Math.max(0,Math.abs(dx*s-dz*c)-HALF_L);
  return u*u+v*v<r*r;
 }
 function collision(net,open,x,z,yaw,strict=false){
  const s=Math.sin(yaw),c=Math.cos(yaw),world=net.terrain;
  if(world){
   const S=Math.abs(s),C=Math.abs(c),rx=HALF_L*S+HALF_W*C,rz=HALF_L*C+HALF_W*S;
   if(world.windPark?.height(x,z)>.06)return 'slope';
   const [l,t,r,b]=world.bounds;
   if(x-rx<l+1||x+rx>r-1||z-rz<t+1||z+rz>b-1)return 'boundary';
   const items=world.tiles.get(tile(x,z));
   if(items)for(const o of items){
    const dx=o.x-x,dz=o.z-z;
    if(o.r){if(disc(dx,dz,s,c,o.r))return o.kind;continue}
    // Separating-axis test, including walls and posts thinner than a wheel.
    if(Math.abs(dx)>=o.u+rx||Math.abs(dz)>=o.v+rz)continue;
    if(Math.abs(dx*c+dz*s)>=HALF_W+o.u*C+o.v*S)continue;
    if(Math.abs(dx*s-dz*c)>=HALF_L+o.u*S+o.v*C)continue;
    return o.kind;
   }
   for(const p of world.actors){
    if(Math.abs(p.x-x)<3.5&&Math.abs(p.z-z)<3.5&&disc(p.x-x,p.z-z,s,c,p.type==='cat'?.58:.79))return 'yield';
   }
  }
  // Keep the site's irregular library, gates, dining court and other
  // protected outlines, independent of the decor generated above.
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const X=x+i*HALF_L*s+j*HALF_W*c,Z=z-i*HALF_L*c+j*HALF_W*s;
   if((strict||!world)&&!onRoad(net,X,Z))return 'edge';
   if(!open(X,Z))return 'solid';
  }
  return '';
 }
 function canFit(net,open,x,z,yaw){return !collision(net,open,x,z,yaw)}
 function park(net,open,x,z,yaw){
  const sx=Math.sin(yaw),sz=-Math.cos(yaw);
  const fit=(u,v,a)=>!collision(net,open,u,v,a,true);
  const runway=(u,v,a)=>{
   let reach=0;
   for(const d of [2,4,7,11,16,23]){if(!fit(u+d*Math.sin(a),v-d*Math.cos(a),a))break;reach=d}
   return reach;
  };
  if(Math.min(Math.abs(sx),Math.abs(sz))<.11&&fit(x,z,yaw)&&runway(x,z,yaw)>=16)return {x,z,yaw};
  let bestSpot=null;
  const roadDistance=r=>Math.hypot(Math.max(0,Math.abs(x-r.x)-r.w*.5),Math.max(0,Math.abs(z-r.z)-r.d*.5));
  const nearest=net.terrain?[...net].sort((a,b)=>roadDistance(a)-roadDistance(b)):net;
  for(const r of nearest){
   if(net.terrain&&bestSpot&&roadDistance(r)>bestSpot.s+12.2)break;
   const vertical=r.d>=r.w;
   const x1=clamp(x,r.x-r.w/2+2.05,r.x+r.w/2-2.05);
   const z1=clamp(z,r.z-r.d/2+2.05,r.z+r.d/2-2.05);
   const anchors=vertical?[[x1,z1],[r.x,z1]]:[[x1,z1],[x1,r.z]];
   for(let d=0;d<56;d+=2.0)for(const sign of d?[-1,1]:[1]){
    for(const [ax,az] of anchors){
     const u=ax+(vertical?0:d*sign),v=az+(vertical?d*sign:0);
     const a=vertical?0:Math.PI/2;
     for(const y of [a,a+Math.PI]){
      const err=Math.hypot(u-x,v-z),angle=Math.abs(wrap(y-yaw));
      if((!net.terrain&&err>74)||(bestSpot&&err+angle*1.2-12.2>bestSpot.s)||!fit(u,v,y))continue;
      const best=runway(u,v,y);
      const s=err+angle*1.2-12.2*best/23;if(!bestSpot||s<bestSpot.s)bestSpot={x:u,z:v,yaw:y,s};
     }
    }
   }
  }
  return bestSpot
 }
 // Enter in place when there is room. On obstructed landmark teleports,
 // try a nearby clearing before falling back to an actual road.
 function board(net,open,x,z,yaw){
  if(!net.terrain)return park(net,open,x,z,yaw);
  if(onRoad(net,x,z)){
   if(Math.abs(Math.sin(2*yaw))<.1&&canFit(net,open,x,z,yaw))return {x,z,yaw};
   const aligned=park(net,open,x,z,yaw);
   if(aligned&&Math.hypot(aligned.x-x,aligned.z-z)<2.6)return aligned;
  }
  if(canFit(net,open,x,z,yaw))return {x,z,yaw};
  for(let d=0;d<12;d+=1.25){
   for(let j=0;j<(d?10:1);j++){
    const a=yaw+j*Math.PI/5;
    const X=x-d*Math.sin(a),Z=z+d*Math.cos(a);
    for(const A of [yaw,0,Math.PI/2]){
     if(canFit(net,open,X,Z,A))return {x:X,z:Z,yaw:A};
    }
   }
  }
  return park(net,open,x,z,yaw);
 }
 function approach(a,b,n){return a===b?a:a<b?Math.min(b,a+n):Math.max(b,a-n)}
 function traffic(world,x,z,yaw,sign){
  const s=Math.sin(yaw),c=Math.cos(yaw);
  let gap=Infinity;
  for(const p of world.actors){
   const dx=p.x-x,dz=p.z-z;
   if(Math.abs(dx)>14||Math.abs(dz)>14)continue;
   const ahead=(dx*s-dz*c)*sign;
   if(ahead<=0||Math.abs(dx*c+dz*s)>HALF_W+(p.type==='cat'?.69:.92))continue;
   gap=Math.min(gap,ahead-(p.type==='cat'?2.91:3.34));
  }
  return Math.sqrt(14*Math.max(0,gap));
 }
 function step(state,net,open,input,dt){
  const d=clamp(dt,0,.14),slices=Math.max(1,Math.ceil(d/.017)),h=d/slices;
  let {x,z,yaw,speed,turn=0}=state;
  let blocked=false,reason='',yielding=false;
  const dir=Number(!!input.forward)-Number(!!input.reverse);
  const turning=Number(!!input.right)-Number(!!input.left);
  const kind=surface(net,x,z),max=limit[kind];
  for(let i=0;i<slices;i++){
   turn=approach(turn,turning,h*3.9);
   let goal=dir>0?max:dir<0?-REV:0,decel=dir?3.15:1.42;
   if(input.brake){goal=0;decel=12.4}
   else if(dir!==0&&speed*dir<-.025){goal=0;decel=8.1}
   else if(net.terrain&&(dir||speed)){
    const sign=Math.sign(speed||dir),cap=traffic(net.terrain,x,z,yaw,sign);
    if(cap<Math.max(Math.abs(goal),Math.abs(speed))){
     goal=sign*Math.min(Math.abs(goal),cap);
     if(Math.abs(speed)>=cap)decel=10;
     yielding=true;
    }
   }
   speed=approach(speed,goal,decel*h);
   if(!speed)continue;
   const steering=turn*Math.sign(speed)*Math.min(1.38,Math.abs(speed)*.29)/(1+.035*Math.abs(speed));
   const yy=wrap(yaw+steering*h),mid=steering*h*.5+yaw;
   const dx=Math.sin(mid)*speed*h,dz=-Math.cos(mid)*speed*h,nx=x+dx,nz=z+dz;
   const hit=collision(net,open,nx,nz,yy);
   if(!hit){x=nx;z=nz;yaw=yy;continue}
   if(net.terrain&&hit!=='yield'){
    // At a glancing contact, preserve motion along the wall instead of
    // locking both axes. An angled departure or reverse can still escape.
    if(turn&&canFit(net,open,nx,nz,yaw)){x=nx;z=nz;continue}
    const ax=Math.abs(dx),az=Math.abs(dz);
    if(ax>.47*az&&canFit(net,open,nx,z,yaw)){x=nx;speed=clamp(speed,-2.5,4.1);continue}
    if(az>.47*ax&&canFit(net,open,x,nz,yaw)){z=nz;speed=clamp(speed,-2.5,4.1);continue}
   }
   speed=0;blocked=true;reason=hit;
  }
  return {x,z,yaw,speed,turn,blocked,reason,yielding,surface:surface(net,x,z)};
 }
 const api={roads,onRoad,terrain,surface,board,park,canFit,step,MAX,REV};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.BuptDriveModel=api;
})(typeof window!=='undefined'?window:globalThis);
