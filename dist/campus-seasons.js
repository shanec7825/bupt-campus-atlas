// Northern seasons for the two BUPT scenes. The seasonal planting and the
// extent of the snowfall are illustrations, not historic weather readings.
(() => {
 'use strict';
 const {abs, sin, cos, hypot, min, max, floor, sqrt, PI} = Math;
 const TAU=2*PI, fract=x=>x-floor(x), mix=(a,b,t)=>a+(b-a)*t;
 const random=(i,j)=>fract(sin(i*23.253+j*47.421)*43758.5);
 const cameraMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const modes=['original','autumn','winter'];
 const sources=[
  {title:'秋景参照 · 北邮后勤处｜两校区银杏季',url:'https://hq.bupt.edu.cn/info/1009/1647.htm'},
  {title:'冬景参照 · 北邮后勤处｜校园道路与台阶清雪',url:'https://hq.bupt.edu.cn/info/1009/1680.htm'}
 ];
 const autumnGold=['#b48a43','#caa158','#cfac53','#aa6d40','#c08944','#dab256'];
 const autumnOak=['#757b4d','#85834a','#91824c','#986343','#ab6241','#876038'];
 const evergreen=['#38544b','#425848','#5b6845','#405441','#426048','#505c40'];
 const palette={
  autumn:['#385448','#51613f','#788048','#ba9344','#bf7738'],
  winter:['#344a42','#3e5648','#47594a','#564839','#6e4d38']
 };
 let current='autumn', rebuild, site, winter=false, soft=false, dusk=false;
 const stands=new Map();
 // A pencil wake trails the rider. Motion is derived from world coordinates,
 // so rotating a stationary camera or teleporting does not produce a gust.
 const wake={start:null,last:null,traces:[]};
 function set(value){
  if(!modes.includes(value))return false;
  if(value!==current){
   current=value;winter=value==='winter';
   sync();
   rebuild?.();
   if(window.dispatchEvent&&typeof CustomEvent!=='undefined')
    window.dispatchEvent(new CustomEvent('bupt-season-change',{detail:{season:current}}));
  }
  return true;
 }
 function sync(){
  for(const el of document.querySelectorAll?.('#seasonControl [data-season]')||[]){
   const on=el.dataset.season===current;
   el.setAttribute('aria-pressed',String(on));
   el.classList?.toggle('active',on);
  }
 }
 function bind(fn){
  rebuild=fn;
  for(const el of document.querySelectorAll?.('#seasonControl [data-season]')||[])
   el.onclick=()=>set(el.dataset.season);
  sync();
 }

 // A horizontally repeating, procedurally painted cirrus layer. The sky
 // strips occupy real space on the horizon, so turning never shuffles them.
 const skies={
  autumn:[['#507ba1','#aebfcd','#f3e4c9','#ffeba7'],['#354863','#a5939a','#f2bc85','#ffc17f']],
  winter:[['#6487aa','#becfdf','#f0ebe0','#fff3de'],['#374a71','#888ca9','#eeb5a6','#ffb69b']]
 };
 const stratus=new Map(), cloudPaint=new Map();
 function cirrus(){
  if(!document.createElement)return '';
  const key=current+dusk;
  if(stratus.has(key))return stratus.get(key);
  const tex=document.createElement('canvas');
  if(typeof tex.toDataURL!=='function')return '';
  const W=1024,H=232;tex.width=W;tex.height=H;
  const g=tex.getContext('2d');
  if(!g?.createImageData)return '';
  const frame=g.createImageData(W,H),px=frame.data;
  const fade=t=>t*t*(3-2*t), table=new Float32Array(128*128);
  for(let i=0;i<table.length;i++)table[i]=random(1702,i)-.5;
  function n(x,y,repeat){
   x*=repeat;
   const a=floor(x),b=floor(y),u=fade(x-a),v=fade(y-b);
   const A=a&(repeat-1),B=(a+1)&(repeat-1),C=(b&127)<<7,D=((b+1)&127)<<7;
   return mix(mix(table[A+C],table[B+C],u),mix(table[A+D],table[B+D],u),v);
  }
  for(let j=0,idx=0;j<H;j++)for(let i=0;i<W;i++,idx+=4){
   const u=i/W,lat=j/H;
   const v=lat+(winter?.054:.088)*n(u,lat*4,8)+.062*n(u,3,4);
   const x=u+v*.14;
   const thin=n(x,v*14,16)*.58+n(x,v*32,32)*.31+n(x,v*77,64)*.16;
   const light=n(x,v*4,8)*.79+n(x,v*9,16)*.49+thin*.42;
   const amount=min(1,max(0,(light-.036)*2.48))*(.74+.5*thin);
   const veil=min(1,lat*6,(1-lat)*8);
   px[idx]=dusk?252:255;px[idx+1]=dusk?193+thin*35:247;
   px[idx+2]=dusk?149+22*light:winter?242:229;
   px[idx+3]=amount*veil*(winter?117:101);
  }
  g.putImageData(frame,0,0);
  cloudPaint.set(key,tex);
  const uri='url("'+tex.toDataURL()+'")';stratus.set(key,uri);return uri;
 }
 let lastSky;
 function sky(el){
  const style=el?.style;
  lastSky='';
  if(!style?.setProperty)return;
  if(current==='original'){
   for(const p of ['--sky-deep','--sky-mid','--sky-low','--sun-glow','--orb','--horizon','background-image','background-size','background-position','background-repeat'])
    style.removeProperty?.(p);
   return;
  }
  const tones=skies[current][+dusk];
  ['--sky-deep','--sky-mid','--sky-low','--sun-glow'].forEach((name,i)=>style.setProperty(name,tones[i]));
  const strip=cirrus();if(!strip)return;
  style.setProperty('background-image',[
   'radial-gradient(circle max(10px,1.72vh) at var(--orb,75% 37%),#fffce8 0%,#fff5d9 56%,#fffad587 66%,transparent 95%)',
   strip,
   'radial-gradient(circle max(25vw,32vh) at var(--orb,75% 37%),'+(dusk?'#ffc277bc':'#fff5d2ab')+',transparent 89%)',
   'linear-gradient(175deg,var(--sky-deep) calc(var(--horizon,50%) - 50%),var(--sky-mid) calc(var(--horizon,50%) - 17%),var(--sky-low) calc(var(--horizon,50%) + 5%),#b6b8b8 calc(var(--horizon,50%) + 36%))'
  ].join(','));
  style.setProperty('background-size','100% 100%, max(182%, 170vh) 61%, 100% 100%, 100% 100%');
  style.setProperty('background-repeat','no-repeat,repeat-x,no-repeat,no-repeat');
 }
 function pan(el,a,p,aspect,focal=1.12){
  if(current==='original'||!el?.style?.setProperty)return;
  const width=el.clientWidth,height=el.clientHeight;
  if(!(width&&height))return;
  const offset=Math.round(-fract(a/TAU)*max(1.82*width,1.7*height));
  const tilt=max(-.39,min(.47,Math.tan(p)*.5*focal));
  const shift=Math.round(tilt*height);
  // Project a fixed sun into this camera, with azimuth opposing the
  // render backend's existing shadow slope. Turning away hides it.
  const u=site==='shahe'?(dusk?-1.36:.63):(dusk?-1.22:-.66);
  const v=dusk?.69:.55;
  const y=dusk?.245:winter?.33:.395;
  const d=sin(a)*u-cos(a)*v,front=cos(p)*d+sin(p)*y;
  const scale=.5*focal/max(.001,front);
  const X=.5+scale*(cos(a)*u+sin(a)*v)/aspect;
  const Y=.5-scale*(cos(p)*y-sin(p)*d);
  const orb=front<=0||X< -1||X>2||Y< -1||Y>2?'-300vw -300vh':
   Math.round(X*width)+'px '+Math.round(Y*height)+'px';
  const key=offset+':'+shift+':'+orb+':'+aspect;
  if(lastSky!==key){
   el.style.setProperty('--orb',orb);
   el.style.setProperty('--horizon',(50+100*tilt).toFixed(2)+'%');
   el.style.setProperty('background-position','0 0,'+offset+'px '+shift+'px,0 0,0 0');
   lastSky=key;
  }
 }
 // Keep transparent CSS as fallback when a lightweight embedded view has no
 // drawImage or radial gradients. The same cloud strip follows view yaw; it
 // isn't regenerated each frame or composited over architecture.
 function paintSky(g,c,width,height){
  if(current==='original'||!g?.createRadialGradient||!g.drawImage||!g.fillRect)return;
  if(!cloudPaint.has(current+dusk))cirrus();
  const sky=cloudPaint.get(current+dusk);if(!sky)return;
  const t=skies[current][+dusk],cx=width*.5,cy=height*.5,base=cy*c.F;
  const u=site==='shahe'?(dusk?-1.36:.63):(dusk?-1.22:-.66),v=dusk?.69:.55;
  const sunY=dusk?.245:winter?.33:.395;
  const f=c.front[0]*u+c.front[1]*sunY+c.front[2]*v;
  const x=cx+base*(c.side[0]*u+c.side[2]*v)/f;
  const y=cy-base*(u*c.up[0]+sunY*c.up[1]+v*c.up[2])/f;
  const horizon=cy+base*c.front[1]/max(.001,c.up[1]);
  if(horizon<-height*.14)return;
  const h=min(height,max(0,horizon+height*.12));
  const grad=g.createLinearGradient(0,horizon-.67*height,0,horizon+.048*height);
  grad.addColorStop(0,t[0]);grad.addColorStop(.69,t[1]);grad.addColorStop(1,t[2]);
  g.fillStyle=grad;g.fillRect(0,0,width,h);
  const yaw=Math.atan2(c.front[0],-c.front[2]);
  const w=max(1.82*width,1.7*height),left=-fract(yaw/TAU)*w;
  for(let i=left;i<width;i+=w)g.drawImage(sky,i,horizon-.61*height,w,height*.61);
  if(f>.011&&x>-width&&x<2*width&&y>-height&&y<2*height){
   const R=max(width*.32,height*.44);
   const sunlight=g.createRadialGradient(x,y,0,x,y,R);
   sunlight.addColorStop(0,'#fffce8');sunlight.addColorStop(.017,'#fffce8');
   sunlight.addColorStop(.029,dusk?'#ffdda9cb':'#fff1cbbd');
   sunlight.addColorStop(.23,dusk?'#fead7883':'#fff7e16a');
   sunlight.addColorStop(1,dusk?'#feb48300':'#fff7e100');
   g.fillStyle=sunlight;g.fillRect(0,0,width,h);
  }
 }
 function begin(id,isDusk,software,el){
  site=id;dusk=isDusk;soft=software;stands.clear();wake.last=null;wake.start=null;wake.traces.length=0;
  sky(el);
 }
 // Keep the same specimen at every visit. A stand warms in groups rather
 // than as alternating individually random orange and green trees.
 function amber(o){
  if(!o.tint)return false;
  return parseInt(o.tint.slice(1,3),16)>parseInt(o.tint.slice(3,5),16)*.95;
 }
 function deciduous(o,i){
  // The authored conifers on the Haidian campus and the Shahe shore are
  // built separately. Preserve a cool understorey even where no type is known.
  if(o.tint)return amber(o)||random(i,o.x)>.48;
  return random(floor(o.x/27),floor(o.z/21)+56)*.53+.47*random(i,7)>.31;
 }
 function crown(o,i,original){
  if(current==='original')return original;
  const evergreenTree=!deciduous(o,i),t=random(o.z+42,o.x),pick=floor(6*t);
  if(evergreenTree)return evergreen[pick];
  if(winter)return null;
  const honey=amber(o)||(.68*random(floor((o.x+10)/28),floor((o.z+35)/41))+.32*random(i,81)>.471);
  register(o.x,o.z,o.s||1,113*i+31,honey);
  if(amber(o))return original;
  return (honey?autumnGold:autumnOak)[pick];
 }
 function register(x,z,s,seed,honey){
  if(current!=='autumn')return;
  const code=bucket(x,z);
  let stand=stands.get(code);
  if(!stand){stand=[];stands.set(code,stand)}
  stand.push({x,z,s,seed,honey});
 }
 function bank(kind,original){
  if(current!=='autumn'||kind==='pine')return original;
  return kind==='willow'?'#8a863c':kind==='young'?'#a09242':'#ae8130';
 }
 // Winter silhouettes are built on the existing root and trunk, not
 // billboard substitutions. Two crossed tapered strips work from any side.
 function ink(api,a,b,r,col,width=.35,lod=1){
  const {quad,tri}=api;
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dz)||1;
  const slope=dy/(hypot(dy,l)||1),lift=sqrt(max(0,1-slope*slope));
  const strip=(x,y,z,gain)=>{
   const A=[a[0]-x*r,a[1]-y*r,a[2]-z*r],B=[a[0]+x*r,a[1]+y*r,a[2]+z*r];
   if(!width)tri(A,B,b,col,gain);
   else quad(A,B,[b[0]+x*r*width,b[1]+y*r*width,b[2]+z*r*width],
                 [b[0]-x*r*width,b[1]-y*r*width,b[2]-z*r*width],col,gain);
  };
  strip(-dz/l,0,dx/l,.89);
  if(lod)strip(-dx/l*slope,lift,-dz/l*slope,1.07);
 }
 const offset=(a,angle,len,h)=>[a[0]+cos(angle)*len,a[1]+h,a[2]+sin(angle)*len];
 function winterCrown(api,o,i,mark,band){
  const {x,z,s=1}=o;
  const base=[x+.11*s,2.73*s,z-.09*s],phase=TAU*random(i,26);
  const wide=(.89+random(i,30)*.53)*s;
  const bark=['#655544','#56493d','#51483d','#796e61'][i%4];
  // Re-use the illumination slope when the fallback has no shadow map.
  const shadow=(a,b,r)=>{
   const k=site==='shahe'?(dusk?1.36:-.63):(dusk?1.22:.66),m=dusk?-.69:-.55;
   const A=[a[0]+k*a[1],a[2]+m*a[1]],B=[b[0]+k*b[1],b[2]+m*b[1]];
   const dx=B[0]-A[0],dz=B[1]-A[1],l=hypot(dx,dz)||1,X=r*dz/l,Z=r*dx/l;
   mark([[A[0]-X,A[1]+Z],[A[0]+X,A[1]-Z],[B[0]+X*.46,B[1]-Z*.46],[B[0]-X*.46,B[1]+Z*.46]],.25);
  };
  if(soft)shadow([x,0,z],base,.128*s);
  const n=5+i%3;
  api.mat(10,()=>{
   for(let j=0;j<n;j++){
    const a=phase+j*2.4+.81*random(x,j);
    const bottom=(2.01+.71*random(z,j))*s;
    const A=[x+.11*bottom/2.75,bottom,z-.09*bottom/2.75];
    const l=(.50+.77*random(j,115+i))*wide;
    const B=offset(j?A:base,a,j?l*.53:.153*s,(j?.49+random(i,j+4)*.84:1.41)*s);
    const C=offset(B,a+.39-random(i,j+18)*.73,j?l*.64:.31*s,(.31+1.07*random(i,j+39))*s);
    band(soft?131:0);
    ink(api,j?A:base,B,(j?.059:.092)*s,bark,.64);
    ink(api,B,C,(j?.041:.061)*s,bark,.53);
    if(soft&&j%2===0){shadow(A,B,.046*s);shadow(B,C,.03*s)}
    band(soft?52:0);
    const scale=s*(.79+.44*random(j,i+39));
    for(let k=-1;k<=1;k++){
     const angle=a+k*(.43+.67*random(37+j,k+i));
     const node=k===0?C:k===1?B:[mix(B[0],C[0],.53),mix(B[1],C[1],.53),mix(B[2],C[2],.53)];
     const E=offset(node,angle,(.17+.66*random(k+i,83+j))*scale,(.19+.91*random(j+i,k+17))*scale);
     ink(api,node,E,.028*scale,bark,.48,!soft);
     const F=offset(E,angle+random(i,j+k)*1.7-.89,(.14+.41*random(j+i,k))*scale,(.14+.69*random(9+i+j,k))*scale);
     ink(api,E,F,.016*scale,bark,0,!soft);
     if(!soft||k===0){
      const G=offset(E,angle-1.04-random(j+i,k),(.21+.34*random(j+i,k))*scale,(.045+.62*random(j,3*i+k))*scale);
      ink(api,E,G,.012*scale,bark,0,!soft);
      if(!soft){
       const H=offset(C,angle+1.32,(.26+.39*random(j,32+k))*scale,.62*scale);
       ink(api,C,H,.019*scale,bark,0);
       ink(api,H,offset(H,angle+.86,.31*scale,.26*scale),.011*scale,bark,0);
      }
     }
    }
   }
  });
  band(0);
 }
 function bankWinter(api,start,end,ang,s,willow,seed){
  api.mat(10,()=>{
   for(const k of [-1,0,1]){
    const a=ang+k*(.41+.55*random(seed,k)),S=s*(.54+.74*random(k,seed)),node=k?end:start;
    const tip=offset(node,a,.61*S,(willow?.12+.34*random(k,seed+4):.93)*S);
    ink(api,node,tip,.034*S,'#5e4b39',.44);
    for(const j of [-1,1]){
     const edge=offset(tip,a+.59*j,.33*S,willow?-.32*S:.49*S);
     ink(api,tip,edge,.018*S,'#705d4a',.53);
     if(!willow){
      const fine=offset(edge,a+.24*j,.33*S,.41*S);
      ink(api,edge,fine,.012*S,'#5e5143',.12);
      if(!soft)ink(api,edge,offset(edge,a+.9*j,.22*S,.13*S),.009*S,'#5e5143',0);
      continue;
     }
     // A dry willow's leaders bend, then hang almost vertically. The bases
     // remain fixed; the finer paired whips retain their distinctive curl.
     const angle=a+.21*j;
     const L=min(edge[1]-.59, (.58+1.39*random(k+seed,j+31))*S);
     const elbow=offset(edge,angle,.136*S,-.32*L);
     ink(api,edge,elbow,.0121*S,'#8a7355',.79);
     const whips=soft?1:2;
     for(let l=0;l<whips;l++){
      const h=(.44+.56*random(seed+3*k+l,j))*L;
      const b=offset(elbow,angle+1.83*l,.102*S,-.33*h);
      const c=offset(b,angle+2.9*l,.08*S,-.35*h);
      ink(api,elbow,b,.0093*S,'#6f5c48',.73,!soft);
      ink(api,b,c,.0078*S,'#927857',0,!soft);
     }
    }
   }
  });
 }
 // Fan-shaped ginkgos above the civic square. A staggered rim, arching
 // centre and lobes break the single-pyramid outline at street level.
 function spray(api,x,y,z,w,h,a,col){
  const {noise:n,tri:T}=api;
  const pt=(t,r,k)=>[x+cos(t)*r*w,y+h*k,z+sin(t)*r*w];
  const edge=[],cap=[];
  const top=pt(a+.45,.24,.82),low=pt(a-.12,.19,-.63);
  for(let j=0;j<7;j++){
   const v=a+TAU*j/7;
   edge.push(pt(v,.78+.38*n(x,j),.35*n(z,j)-.22));
   cap.push(pt(v+.28,.51+.33*n(j,x),.38+.28*n(j,z)));
  }
  for(let j=0;j<7;j++){
   const k=(j+1)%7,A=edge[j],B=edge[k],C=cap[j],D=cap[k];
   T(A,B,low,col,.67+.13*n(j,x));
   T(A,B,C,col,.89+.12*n(x,j));
   T(B,C,D,col,.98+.11*n(z,j));
   T(C,D,top,col,1.13+.09*n(z,j));
   if(n(j,x+.34)>.47)T(B,pt(a+TAU*k/7,1.22,.21),D,col,1.08);
  }
 }

 // Each leaf folds at its stem and has a recognisable fan-shaped notch.
 // Both ground litter and falling leaves use this silhouette. The former is
 // static and lit by the same shade atlas as the pavement; the latter is
 // drawn in the short-range actors pass with actual world depth.
 const gilt=[[.94,.68,.14],[.91,.59,.12],[.85,.48,.11],[.76,.45,.16],[.88,.74,.22]];
 const rust=[[.70,.36,.12],[.77,.38,.14],[.63,.31,.14],[.82,.56,.18],[.71,.48,.16]];
 function fan(draw,x,y,z,len,a,roll,c,detail){
  const u=cos(a)*len,v=sin(a)*len,w=sin(roll)*len,r=cos(roll);
  const point=(s,l,h)=>[x+l*u-s*v*r,y+s*w+h*len,z+l*v+s*u*r];
  const A=point(0,-.44,0),B=point(-.57,.23,.04),C=point(-.31,.56,.11);
  const D=point(0,.32,.12),E=point(.34,.54,.05),F=point(.57,.21,.02);
  if(!detail){draw([A,B,C,E,F],c);return}
  draw([A,B,C,D],c);
  draw([A,D,E,F],[c[0]*.94,c[1]*.92,c[2]*.88]);
 }
 const bucket=(x,z)=>floor(x/20)*8192+floor(z/20);
 function slipstream(emit,cheap,t,pos,mode){
  const last=wake.last;wake.last=[pos[0],pos[1],t];
  const traces=wake.traces;
  if(!last)return;
  const dx=pos[0]-last[0],dz=pos[1]-last[1],d=hypot(dx,dz),dt=t-last[2];
  if(d>4||dt>.48||dt<0){traces.length=0;wake.start=null;return}
  if(t!==last[2]&&d/dt>1.2){
   const spacing=mode==='drive'?.64:mode==='ride'?.4:.39;
   if(!wake.start||hypot(wake.start[0]-pos[0],wake.start[1]-pos[1])>spacing){
    wake.start=pos.slice();
    const k=bucket(pos[0],pos[1]);
    let count=0;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const group=stands.get(k+8192*i+j);if(!group)continue;
     for(const s of group)if(hypot(pos[0]-s.x,pos[1]-s.z)<6)count++;
    }
    if(count){
     const seed=pos[0]+pos[1]*72,limit=min(cheap?2:5,1+floor(.57*count));
     const norm=1/d;
     for(let i=0;i<limit;i++){
      const side=random(seed,i)<.5?-1:1;
      const launch=mode==='drive'?.77:mode==='ride'?.22:.18;
      const spin=random(i+37,seed);
      traces.push({x:pos[0]+dz*norm*side*launch,z:pos[1]-dx*norm*side*launch,
       u:norm*(dz*side*.93-dx*.53),v:norm*(-dx*side*.93-dz*.53),
       seed:spin,born:t,r:.91+.44*spin,lift:min(.44,.069+.037*d/dt)*(.72+spin*.5)});
     }
    }
   }
  }
  while(traces.length>0&&(traces.length>(cheap?15:38)||t-traces[0].born>1.41))traces.shift();
  for(const a of traces){
   const r=(t-a.born)/a.r;if(r>=1)continue;
   const f=min(1,14*r,(1-r)*6);if(f<.08)continue;
   const b=(r-r*r*.43)*(.88+a.seed),q=sin(PI*r);
   const x=a.x+a.u*b+.22*r+.063*sin(11*r),z=a.z+a.v*b;
   const y=.055+q*q*a.lift+.063*sin(PI*r*3)*q;
   fan(emit,x,y,z,(.085+a.seed*.054)*f,TAU*(r*1.53+a.seed),q*sin(12*r),gilt[floor(5*a.seed)],!cheap);
  }
 }
 function leaves(c,t,emit,cheap,pos,mode){
  if(current!=='autumn'||cameraMotion?.matches)return;
  if(pos)slipstream(emit,cheap,t,pos,mode);
  const k=bucket(c.x,c.z),radius=cheap?16:22;
  // Do not truncate at the end of an array of specimens: radial shrinking
  // keeps distant leaves from popping when a new grid cell becomes active.
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const group=stands.get(k+8192*i+j);if(!group)continue;
   for(const {x,z,s,seed,honey} of group){
    const dx=x-c.x,dz=z-c.z,d=hypot(dx,dz);if(d>radius||dx*c.front[0]+dz*c.front[2]<-4)continue;
    const q=sin(t*1.04+.18*x+.13*z)+.48*sin(t*1.72-.34*z);
    const total=cheap?2:honey?5:3;
    for(let a=0;a<total;a++){
     const b=seed+a,ph=random(b,2),speed=4.6+ph*4.9;
     const a0=TAU*random(b,88),u=fract(t/speed+random(b,3));
     // Branch release, fall, then a short skitter in the lee of the kerb.
     const lift=1-min(1,u*1.11),l=(.67+.71*ph)*s;
     const X=x+l*cos(a0)+1.83*u+.48*sin(a0+t*1.62)+.33*q;
     const Z=z+l*sin(a0)+.78*u+.46*sin(a0+t*2.04)+.12*q;
     const Y=.062+lift*(s*(2.88+random(b,13))+.23*sin(t*2.7+a0)+.071*q);
     const dist=hypot(X-c.x,Y-c.y,Z-c.z);
     const len=(.083+.045*random(b,6))*min(1,u*12,(1-u)*14,(radius-d)*.27,max(0,(dist-.37)*1.5));
     if(len<.016)continue;
     const tint=(honey?gilt:rust)[floor(ph*5)];
     fan(emit,X,Y,Z,len,a0+t*(.88+ph)+.69*q,lift>0?1.17*sin(t*5.2+a0)+.31:.042,tint,!cheap||d<6);
    }
   }
  }
 }
 function scatter(api,band){
  if(current!=='autumn')return;
  const draw=(p,c)=>{
   if(p.length===4)api.quad(...p,c);
   else for(let j=1;j<p.length-1;j++)api.tri(p[0],p[j],p[j+1],c);
  };
  band(21);
  for(const group of stands.values())for(const {x,z,seed,honey,s} of group){
   // Don't place leaves on top of water, and avoid duplicating Haidian's
   // authored, swept ginkgo lane with another layer of litter.
   if(site==='shahe'&&abs(x)<73&&abs(z-139)<28)continue;
   if(site==='haidian'&&x>164&&x<264&&abs(z+238)<7)continue;
   const n=soft?(honey?7:4):(honey?20:9);
   const colour=honey?gilt:rust;
   for(let j=0;j<n;j++){
    const radius=(.36+random(j,seed)*1.74)*min(s,1.84),a=TAU*random(seed+6,j);
    const X=x+cos(a)*radius+.55,Z=z+sin(a)*radius+.3;
    const size=.081+.068*random(j+1,seed);
    if(soft){
     api.tri([X,.027,Z],[X+size*cos(a),.029,Z+size*sin(a)],[X+size*cos(a+1.12),.03,Z+size*sin(a+1.12)],colour[j%5]);
    }else fan(draw,X,.04+.006*random(seed,j),Z,size,a,.036,colour[j%5],j%2===0);
   }
  }
  band(0);
 }
 // The main routes are cleared. A windrow piles up on the kerb lip, not in
 // the riding lane. Independent longitudinal variation avoids white rails.
 function curb(api,x,z,vert,side,span=1.25,base=0){
  if(current==='original')return;
  const along=vert?z:x,cross=vert?x:z,seed=cross*1.77+31*side;
  if(site==='haidian'&&x<-200&&x>-226&&abs(z)<5.35)return;
  if(!winter){
   // Fallen sprays are pushed into the gutter rather than evenly strewn.
   // Align to the kerb axis and vary the length and density of each fan.
   const t=random(x+3,z-4)+.16*cos(seed+along*.72);
   if(t>.139)return;
   const count=soft?2+floor((.139-t)*12):4+floor((.139-t)*20);
   for(let j=0;j<count;j++){
    const v=(random(j+x,z)-.5)*1.15;
    const w=-side*(.21+.75*random(j,z+.6*x)**3);
    const X=x+(vert?w:v),Z=z+(vert?v:w);
    const len=.072+.089*random(j-z,x),angle=random(x+j,z)*TAU;
    const shade=(random(seed+31,j)<.67?gilt:rust)[j%5],Y=.032+.006*random(x+j,z);
    if(soft)api.tri([X,Y,Z],[X+len*cos(angle),Y+.003,Z+len*sin(angle)],
     [X+len*cos(angle+1.13),Y+.004,Z+len*sin(angle+1.13)],shade);
    else fan((q,c)=>api.quad(...q,c),X,Y,Z,len,angle,.067,shade,true);
   }
   return;
  }
  const section=i=>{
   const k=along+i;
   const mass=.56+.23*sin(k*.91+seed)+.19*cos(k*.23-seed)+.14*(random(floor(k*8),seed)-.5);
   const height=.11+.134*mass;
   const pt=(w,y)=>vert?[cross+side*w,y+base,k]:[k,y+base,cross+side*w];
   return [pt(-.12-.55*mass,.03),pt(-.082-.067*mass,height),pt(.105,height-.017),pt(.22+.32*mass,.005)];
  };
  const A=section(-span*.5),B=section(span*.5);
  api.quad(A[0],A[1],B[1],B[0],'#c8d3da',.965+.048*random(x,z));
  api.quad(A[1],A[2],B[2],B[1],'#e2e8e9',1.01);
  api.quad(A[2],A[3],B[3],B[2],'#bac9d6',1.048);
 }
 function ground(base,m,y){
  if(current==='original')return base;
  if(m===1||site==='shahe'&&m===33){
   if(winter){
    const light=.922+.139*base[1];
    return [.856*light,.891*light,.912*light];
   }
   return [base[0]*1.073+.032,base[1]*.968,base[2]*.952+.008];
  }
  if(winter&&m===7)return [.294,.409,.452];
  if(winter&&m===2)return [base[0]*.91,base[1]*.96,base[2]*1.015];
  if(winter&&y<2.4&&(m===9||site==='shahe'&&(m===17||m===19)||site==='haidian'&&m===23)){
   const edge=.25+base[1]*.54;
   return [base[0]*.66+edge*.24,base[1]*.45+edge*.36,base[2]*.68+edge*.36];
  }
  return base;
 }
 // The perspective CPU lawn samplers retain their own straw/noise maps.
 // Use a local colour transform before the first putImageData, *not* a
 // fullscreen filter which would also bleach signs, paths and buildings.
 function meadow(px){
  if(current==='original')return;
  if(winter){
   const R=dusk?189:222,G=dusk?196:230,B=dusk?213:232;
   const mid=128;
   for(let i=0;i<px.length;i+=4){
    const g=px[i+1]-mid,k=g*.31+(px[i]-110)*.073;
    const ember=max(0,px[i]-px[i+1]-18)*.54;
    px[i]=R+k-ember;px[i+1]=G+k-ember*1.19;px[i+2]=B+k*.72-ember*1.62;
   }
  }else for(let i=0;i<px.length;i+=4){
   const gold=min(max(.08,(px[i+1]-px[i+2])*.007),.57);
   px[i]+=gold*46;px[i+1]-=gold*7;px[i+2]+=gold*7;
  }
 }
 // The software backend paints each lobe once, at its original world
 // position. Reuse three embossed density masks across every tone and LOD.
 // Dapple, perforation and the falloff at the rim break up circular puffs.
 const kernels=new Map();
 function brush(g,colour,variant){
  if(current==='original'||!g?.createImageData||!g.putImageData)return false;
  const W=144,tex=g.createImageData(W,W),out=tex.data;
  if(!kernels.has(variant)){
   const grain=new Float32Array(16384),mask=new Float32Array(W*W*3);
   for(let i=0;i<grain.length;i++)grain[i]=random(variant+9381,i)-.5;
   const noise=(x,y)=>{
    const i=floor(x),j=floor(y),a=i&127,b=(i+1)&127,c=(j&127)*128,d=((j+1)&127)*128;
    return mix(mix(grain[a+c],grain[b+c],x-i),mix(grain[a+d],grain[b+d],x-i),y-j);
   };
   for(let y=0,k=0;y<W;y++)for(let x=0;x<W;x++,k+=3){
    const u=x*2/W-1,v=y*2/W-1,r=hypot(u,v),a=Math.atan2(v,u)+variant*1.6;
    const broad=noise(u*3.7,v*3.9),clump=noise(u*8,v*11),leaf=noise(u*32,v*49);
    const light=.21*broad+.40*clump+.36*leaf;
    const edge=.721-r+.064*sin(a*5.5)+.039*sin(a*9)+light*1.3;
    const high=.135*grain[(x+y*W)&16383];
    const dapple=max(0,min(1,1.12+edge*6.6+leaf*.92+high));
    mask[k]=dapple;
    mask[k+1]=.91-.27*v-.097*u+.077*(1-r)+light+high;
    mask[k+2]=max(0,min(.84,(light-.122-.113*v+high)*3));
   }
   kernels.set(variant,mask);
  }
  const mask=kernels.get(variant);
  for(let j=0,i=0;j<out.length;j+=4,i+=3){
   const density=mask[i];
   if(!density)continue;
   // The lower canopy is lit by the sky, not by a darker version of gold.
   // Compress only the very bright sunlit tips, retaining the silhouette.
   const raw=mask[i+1],k=255*(raw-.47*max(0,raw-1.07)),frost=winter?mask[i+2]:0;
   const cool=min(1,max(0,1.01-raw)*1.2),warm=max(0,raw-1.06);
   out[j]=mix(k*colour[0]+3*cool+9*warm,217,frost);
   out[j+1]=mix(k*colour[1]+10*cool+6*warm,226,frost);
   out[j+2]=mix(k*colour[2]+18*cool+4*warm,233,frost);
   out[j+3]=255*density;
  }
  g.putImageData(tex,0,0);
  return true;
 }
 // Bake the canopy occupancy on the ground once, from the actual foliage
 // emitted by the scene. Quarter-strength translucent edges keep a cool,
 // dappled penumbra without baking shadows into the roads themselves.
 let shelter,paintMask,roadTile,paperMask;
 function startExposure(bounds){
  shelter=null;
  if(!soft||!bounds)return;
  const [l,t,r,b]=bounds, w=Math.ceil((r-l)*2)+64, h=Math.ceil((b-t)*2)+64;
  if(w*h>4200000||!(w>0&&h>0))return;
  shelter={map:new Uint8Array(w*h),w,h,l:l-16,t:t-16,
   dx:site==='shahe'?(dusk?1.36:-.63):(dusk?1.22:.66),dz:dusk?-.69:-.55};
 }
 // The library's open cut and raised links cannot be shaded with the
 // outline of its bounding box. Rasterise the actual roof and mullions
 // from the shared light vector once per exposure, not once per frame.
 function castArcade(b,faces,first){
  if(!shelter)return;
  const {ceil}=Math;
  const {dx,dz}=shelter, left=b.x-b.w*.5-19, top=b.z-b.d*.5-14;
  const scale=6,w=ceil((b.w+38)*scale),h=ceil((b.d+28)*scale);
  if(!(w*h>0&&w*h<1350000))return;
  const tex=new Uint8Array(w*h);
  const U=new Float32Array(4),V=new Float32Array(4);
  for(let i=first;i<faces.length;i++){
   const face=faces[i],ps=face.p,n=ps.length;
   if(face.leaf!==undefined||face.shadow!==undefined||n>4||n<3)continue;
   let lo=h,hi=0,rise=0;
   for(let a=0;a<n;a++){
    const p=ps[a],y=p[1]-.031;
    rise=max(rise,y);
    U[a]=(p[0]+dx*y-left)*scale;
    V[a]=(p[2]+dz*y-top)*scale;
    lo=min(lo,V[a]);hi=max(hi,V[a]);
   }
   if(rise<.38||hi-lo<.25)continue;
   for(let y=max(0,ceil(lo));y<hi;y++){
    let x0=w,x1=0;
    for(let a=0,e=n-1;a<n;e=a++)if((V[e]>y)!==(V[a]>y)){
     const q=U[e]+(U[a]-U[e])*(y-V[e])/(V[a]-V[e]);
     x0=min(x0,q);x1=max(x1,q);
    }
    if(x1>x0)tex.fill(255,w*y+max(0,ceil(x0)),w*y+min(w,ceil(x1)));
   }
  }
  shelter.arcade={tex,w,h,scale,left,top};
 }
 function canopy(x,y,z,r){
  if(!shelter||y<1.3||r<.3)return;
  const {map,w,h,l,t,dx,dz}=shelter;
  const u=(x+y*dx-l)*2, v=(z+y*dz-t)*2, radius=r*2.4+1.73;
  const left=max(0,floor(u-radius)),right=min(w-1,floor(u+radius)),bot=min(h-1,floor(v+radius));
  for(let j=max(0,floor(v-radius));j<=bot;j++)for(let i=left;i<=right;i++){
   const rr=((i-u)*(i-u)+(j-v)*(j-v))/(radius*radius);
   if(rr<1){
    const k=i+j*w;
    map[k]=min(223,map[k]+(1-rr)*93);
   }
  }
 }
 // A small ink tile carries stone aggregate and sky-facing patches at
 // three different scales. World-space lookup makes the marks stay put
 // when the rider stops, pivots or walks back over a spot.
 function grains(){
  if(roadTile)return roadTile;
  const ring=256,base=new Float32Array(ring*ring),edge=ring-1;
  let salt=93507263;
  for(let i=0;i<base.length;i++){
   salt=(Math.imul(salt,1664525)+1013904223)|0;
   base[i]=(salt>>>8)/16777216-.5;
  }
  const read=(x,y)=>base[((y&edge)<<8)+(x&edge)];
  const ink=(x,y,s)=>{
   const a=x/s,b=y/s,i=floor(a),j=floor(b),n=256/s-1;
   return mix(mix(read(i,j),read((i+1)&n,j),a-i),
    mix(read(i,(j+1)&n),read((i+1)&n,(j+1)&n),a-i),b-j);
  };
  const out=roadTile=new Float32Array(ring*ring);
  for(let y=0,k=0;y<ring;y++)for(let x=0;x<ring;x++,k++){
   out[k]=.42*base[k]+.36*ink(x,y,4)+.37*ink(x,y,16)+.29*ink(x,y,32);
  }
  return out;
 }
 function paperRoad(g,c,ground,width,height,moving,bridge){
  if(!document.createElement||!g.drawImage||!g.clip||!g.save||!ground.length||c.y>9||c.y<.1)return;
  const {round}=Math;
  const key=site==='shahe',deck=key&&bridge&&c.z>363&&c.z<503&&abs(c.x-bridge.x)<25;
  const west=!key&&c.x<-189&&abs(c.z)<39, lane=!key&&c.x<20&&c.x>-204&&abs(c.z)<25;
  const court=key&&c.x>14&&c.x<155&&c.z<-60&&c.z>-104;
  const shade=shelter?.arcade,arcade=shade&&c.x>shade.left-38&&c.x<shade.left+shade.w/shade.scale+38&&
   c.z>shade.top-38&&c.z<shade.top+shade.h/shade.scale+38?shade:null;
  const polys=[];
  let y0=height,y1=0;
  for(const q of ground){
   const f=q.raw,m=f.material;
   if(f.shadow!==undefined||f.extent<.32||q.d-f.extent>48)continue;
   if(!(m===2||m===3||m===4||!key&&(m>=16.5&&m<17.5||m===27)||
     deck&&m===11&&f.z>390&&f.z<475||court&&m===0&&f.y>=.028&&f.y<.035&&abs(f.z+83)<19))continue;
   let hi=0,lo=height,A=0,a=q.screen.at(-1);
   for(const b of q.screen){
    hi=max(hi,b[1]);lo=min(lo,b[1]);A+=a[0]*b[1]-b[0]*a[1];a=b;
   }
   if(hi<0||lo>height||abs(A)<16)continue;
   polys.push({points:q.screen,ccw:A<0});
   y0=min(y0,lo);y1=max(y1,hi);
  }
  if(!polys.length)return;
  const k=min(1,(moving?270:798)/max(width,height)),w=max(1,round(width*k)),h=max(1,round(height*k));
  const l=max(0,floor(y0*k)),r=min(h,Math.ceil(y1*k));
  if(r<=l)return;
  const tex=paperMask??(paperMask=document.createElement('canvas'));
  if(tex.width!==w||tex.height!==h){tex.width=w;tex.height=h;paintMask=null}
  const paint=tex.getContext('2d');if(!paint?.createImageData||!paint.putImageData)return;
  const frame=paintMask??(paintMask=paint.createImageData(w,h)),data=frame.data;
  const tile=grains(),f=h*.5*c.F,fx=c.front[0],fz=c.front[2];
  const slope=key?(dusk?1.36:-.63):(dusk?1.22:.66),depthSlope=dusk?-.69:-.55;
  const railOffset=deck?Math.sign(slope)*(bridge.w*.5-.1):0;
  const map=shelter?.map, w0=shelter?.w, h0=shelter?.h;
  const frost=winter?.74:1;
  // Inverse project one row at a time onto its floor. A fixed light with a
  // broad lobe gives a broken sheen, never a second sun stuck to the camera.
  for(let j=l;j<r;j++){
   const v=(h*.5-j-.5)/f,dy=c.front[1]+v*c.up[1];
   const d=((deck?.048:.02)-c.y)/min(-.0001,dy);
   if(d>69||d<.05){data.fill(0,j*w*4,(j+1)*w*4);continue}
   const fine=max(0,1-d/23),near=min(1,(69-d)/38);
   const step=d/f,s=(.5-w*.5)*step;
   const dx=step*c.side[0],dz=step*c.side[2];
   let x=c.x+d*(fx+v*c.up[0])+s*c.side[0],z=c.z+d*(fz+v*c.up[2])+s*c.side[2];
   for(let i=0,q=j*w*4;i<w;i++,q+=4,x+=dx,z+=dz){
    const t=tile[((floor(z*9.4-x*3.9)&255)<<8)+(floor(x*9.4+z*3.9)&255)];
    const grit=tile[((floor(z*76.3)&255)<<8)+(floor(x*80.9)&255)];
    const brush=tile[((floor(z*29.7+x*9.5)&255)<<8)+(floor(x*29.7-z*9.5)&255)];
    const u=x-c.x,b=z-c.z,sun=max(0,-u*slope-b*depthSlope);
    const spec=sun*sun/((u*u+b*b+.1)*(slope*slope+depthSlope*depthSlope));
    const sheen=spec*spec*(.5+min(.5,t+.062))*min(1,d*.31);
    let wash=3+(t*35+brush*25+grit*44)*(.28+.72*fine)+sheen*30;
    let cover=0, arch=0;
    if(deck&&abs(x-bridge.x)<bridge.w*.5&&z>393.2&&z<472.4){
     const along=(z-393.2)/.3;
     const throwY=(x-bridge.x+railOffset)/slope;
     const post=(z-393.2-throwY*depthSlope)/3.6;
     const bar=min(abs(throwY-.07),abs(throwY-.50),abs(throwY-.91));
     // The post and three rails leave separate, softened bands. Each is
     // anchored to its real height and timber spacing in the park model.
     const penumbra=max(.035,min(.32,step*.76));
     cover=clamp01((.115-abs(post-round(post))*3.6)/penumbra)*clamp01((1.15-throwY)*12)*clamp01((throwY+.12)*12);
     cover=max(cover,clamp01((.121+penumbra*.37-bar)/penumbra));
     wash+=grit*28+sheen*12;
     wash-=max(0,1-abs(along-round(along))*.30/max(.004,step*.26))*31*fine;
    }else{
     if(map){
      const a=(x-shelter.l)*2,b=(z-shelter.t)*2,i0=floor(a),j0=floor(b);
      if(i0>=0&&i0<w0-1&&j0>=0&&j0<h0-1){
       const z0=i0+w0*j0;
       const pen=mix(mix(map[z0],map[z0+1],a-i0),mix(map[z0+w0],map[z0+w0+1],a-i0),b-j0);
       cover=pen*(.004+.0035*brush+.0028*t);
      }
     }
     if(west&&x< -198){
      const pocket=clamp01((x+214)/3.4)*clamp01((-203-x)/3.);
      cover=max(cover,.91*pocket+.39*clamp01((abs(z)-4)/5)*(.56+t*1.8));
     }
     if(lane&&x< -10&&x> -201&&abs(z)<10&&abs(x+83)>8)
      cover=max(cover,clamp01((abs(z+1.5*sin(x*.8))-1.2)/5.8)*(.27+.89*max(0,t+brush*.36)));
     if(arcade){
      const u=(x-arcade.left)*arcade.scale,v=(z-arcade.top)*arcade.scale,I=floor(u),J=floor(v);
      if(I>=0&&I<arcade.w-1&&J>=0&&J<arcade.h-1){
       const p=I+J*arcade.w,a=arcade.tex;
       arch=mix(mix(a[p],a[p+1],u-I),mix(a[p+arcade.w],a[p+arcade.w+1],u-I),v-J)/255;
       wash-=arch*sheen*30;
      }
     }
    }
    wash=near*(wash-max(89*min(1,cover)*frost,136*arch));
    const positive=wash>=0;
    data[q]=positive?252:29;data[q+1]=positive?(dusk?211:241):46;data[q+2]=positive?(dusk?175:219):66+5*arch;
    data[q+3]=min(116+arch*63,abs(wash));
   }
  }
  paint.putImageData(frame,0,0,0,l,w,r-l);
  g.save();
  try{
   g.beginPath();
   for(const {points,ccw} of polys){
    let j=ccw?points.length-1:0;
    g.moveTo(points[j][0],points[j][1]);
    for(let i=1;i<points.length;i++){j+=ccw?-1:1;g.lineTo(points[j][0],points[j][1])}
    g.closePath();
   }
   g.clip();
   g.drawImage(tex,0,l,w,r-l,0,l*height/h,width,(r-l)*height/h);
  }finally{g.restore()}
 }
 const clamp01=x=>max(0,min(1,x));
 const lights={
  autumn:[[1.007,1.,.99],[1.065,.964,.878]],
  winter:[[.993,1.,1.012],[.933,.919,1.011]]
 };
 const haze={
  autumn:[[.699,.758,.801],[.809,.662,.571]],
  winter:[[.783,.847,.895],[.726,.681,.768]]
 };
 const vertexUniforms='\n#define BUPT_WEATHER\nuniform highp vec3 climate;\n';
 const vertex=`
  // X season, Y simulation time, Z campus. Keep broad motions travelling
  // through the stand, with high-frequency flutter at the tips only.
  if(climate.x>.5&&climate.y>0.&&point.y>1.08&&
    (abs(material-9.)<.2||(climate.z>.5?abs(material-17.5)<.76:abs(material-28.)<.2))){
    float tree=sin(dot(point.xz,vec2(.164,.136))+climate.y*1.04);
    float flicker=sin(dot(point,vec3(1.72,.89,.36))+climate.y*2.47);
    float swing=sin(.58*climate.y+.107*point.z)+.53*tree+.197*flicker;
    float amplitude=abs(material-18.)<.21?.12:.048;
    d+=vec3(.87*swing,.21*flicker,.52*swing-.31*tree)*amplitude*smoothstep(.8,3.,point.y);
  }
 `;
 const surfaceGL=`
  if(climate.x>.5){
   bool frost=climate.x>1.5;
   bool autumn=!frost;
   bool turf=abs(m-1.)<.35||(shaheScene>.5&&abs(m-33.)<.35);
   bool decid=abs(m-9.)<.35;
   bool bush=shaheScene>.5?(m>16.5&&m<19.5):(abs(m-20.)<.35||abs(m-23.)<.35);
   if(turf){
    // Keep the source lawn's clippings and tuft shadows; a wind-blown
    // snow cover thins to brown thatch in shallow strips, not solid white.
    float range=length(eye-vPoint);
    float px=1.-smoothstep(5.,34.,range);
    float bed=.45*n(p*.213)+.31*n(p*.72)+.17*stain+.13*broad+.113;
    if(frost){
     float powder=h(floor(p*82.))-.5;
     float rolls=n(p*vec2(3.6,7.3))-.5;
     float ridge=powder*.046*px+rolls*.047*px+(bed-.54)*.147;
     float shade0=clamp((c.g-.48)*.28,-.11,.082);
     vec3 snow=vec3(.874,.904,.922)+vec3(1.,.89,.71)*(shade0+ridge);
     float wear=1.-smoothstep(.048,.181,bed+powder*.176*px+rolls*.167);
     c=mix(snow,c*vec3(1.25,.83,.78),.58*wear);
    }else{
     float straw=smoothstep(.16,.89,bed+stain*.32);
     c*=mix(vec3(1.,.993,.977),vec3(1.22,.934,.899),straw);
     c+=vec3(.036,.010,.008)*straw;
    }
   }else if(decid||bush){
    vec2 leavesAt=p+vec2(.58,.79)*vPoint.y;
    float pod=.63*n(leavesAt*3.91)+.37*n(leavesAt*10.3);
    if(decid&&vPoint.y>1.44){
     float bundle=n(leavesAt*36.+vec2(73.,110.));
     float loose=.63*pod+.37*bundle;
     if(loose<.31)discard;
     float light=smoothstep(.31,.81,loose);
     c*=.85+.31*light;
     if(autumn&&vColor.r>vColor.g*.925)
      c+=vec3(.075,.068,.026)*smoothstep(.59,.77,loose);
    }
    if(frost){
     float icicle=smoothstep(.528,.728,pod+grain*.067+(vColor.g-.38)*.65);
     vec3 pine=c*vec3(.81,.84,.92)+vec3(.021,.04,.059);
     c=mix(pine,vec3(.813,.862,.897),.76*icicle);
    }
   }else if(frost&&abs(m-7.)<.41){
    c=mix(c,c*vec3(.87,.988,1.09)+vec3(.014,.017,.049),.8);
   }else if(frost&&abs(m-2.)<.41){
    float wet=smoothstep(.34,.76,broad+.53+stain*.33);
    c=mix(c,c*vec3(.75,.80,.88)+vec3(.027,.024,.018),wet);
   }else if(frost&&vPoint.y<.21&&vPoint.y>.025&&c.b>.71&&c.r>.66&&c.g>.71&&m<.45){
    c+=vec3(.045)*(grain+stain*.55+broad*.22);
   }
  }
 `;
 const aerialGL=`
  if(climate.x>.5){
   vec3 v=normalize(vPoint-eye);
   vec3 lightDir=mix(vec3(shaheScene>.5?.63:-.66,climate.x>1.5?.33:.395,.55),
                     vec3(shaheScene>.5?-1.36:-1.22,.245,.69),dusk);
   float sunbeam=pow(max(0.,dot(v,normalize(lightDir))),5.);
   if(climate.x>1.5){
    fog=mix(vec3(.783,.847,.895),vec3(.726,.681,.768),dusk);
    c*=mix(vec3(.993,1.,1.012),vec3(.933,.919,1.011),dusk);
    float luma=dot(c,vec3(.2126,.7152,.0722));
    c=mix(c,vec3(luma),.115)+vec3(.062,.025,.012)*dusk*smoothstep(.47,.91,luma);
    c=mix(c,fog,.168*smoothstep(28.,184.,groundDistance));
   }else{
    fog=mix(vec3(.699,.758,.801),vec3(.809,.662,.571),dusk);
    c*=mix(vec3(1.007,1.,.99),vec3(1.065,.964,.878),dusk);
   }
   c+=vec3(.075,.051,.021)*sunbeam*smoothstep(3.,83.,groundDistance);
   fog+=vec3(.166,.099,.032)*sunbeam;
  }
 `;
 function applyGL(gl,u,time){
  gl.uniform3f?.(u('climate'),modes.indexOf(current),cameraMotion?.matches?0:time,site==='shahe'?1:0);
 }
 window.BuptSeasons={
  set,bind,begin,pan,paintSky,startExposure,castArcade,canopy,paperRoad,sources,skies,crown,register,bank,winterCrown,bankWinter,spray,scatter,curb,leaves,
  vertexUniforms,vertex,surfaceGL,aerialGL,applyGL,ground,meadow,brush,
  get current(){return current},get winter(){return winter},
  get palette(){return palette[current]},get white(){return lights[current]?.[+dusk]},get haze(){return haze[current]?.[+dusk]}
 };
})();
