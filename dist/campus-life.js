/* Animated, fictional campus life. Nothing here is a claim about current people or wildlife. */
(function(root){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), sin=Math.sin,cos=Math.cos, PI=Math.PI;
 const dist=(x,z,a,b)=>Math.hypot(x-a,z-b);
 const inside=(r,x,z,p=0)=>Math.abs(x-r.x)<r.w/2+p&&Math.abs(z-r.z)<r.d/2+p;
 const hash=(x,z)=>{const q=sin(x*12.593+z*81.277)*43758.5453;return q-Math.floor(q)};
 const tint=(c,s)=>c.map(v=>clamp(v*s,0,1));
 const cloth=[[.28,.38,.39],[.56,.34,.31],[.66,.57,.46],[.27,.36,.54],[.44,.51,.31],[.72,.68,.59]];
 const skins=[[.68,.48,.38],[.72,.53,.39],[.64,.43,.32],[.81,.63,.48]];
 function create(campus,id,open) {
   const people=[],cats=[],ducks=[],birds=[],patches=[];
   const paths=campus.paths, roads=paths.filter(p=>p.type==='road');
   const waters=paths.filter(p=>p.type==='water');
   const paving=paths.filter(p=>['road','walk','plaza','concrete','court','field','track','water','deck','step','dock'].includes(p.type));
   const lawn=(x,z)=>open(x,z)&&!paving.some(p=>inside(p,x,z,.26));
   const pedestrian=(x,z)=>open(x,z)&&!roads.some(p=>inside(p,x,z,.82));
   const sites=id==='shahe'?[[114,-8],[94,17],[151,-8],[122,84],[-75,-73],[-155,55],[-37,109],[6,172],[-3,-11],[-238,-156],[-465,0]]:[[-214,7],[-192,-10],[-156,2],[-93,-13],[-96,38],[39,-29],[70,31],[40,-166],[11,-294],[282,-146],[96,174]];
   for(let i=0;i<sites.length;i++){
     const [x,z]=sites[i];const seen=[];
     for(const r of paths) {
       if(!['walk','plaza'].includes(r.type)||dist(x,z,r.x,r.z)>Math.hypot(r.w,r.d)*.52+18)continue;
       const vert=r.d>r.w, span=Math.min(18,(vert?r.d:r.w)*.22);
       if(span<3)continue;
       const u=clamp(x,r.x-r.w/2+1,r.x+r.w/2-1),v=clamp(z,r.z-r.d/2+1,r.z+r.d/2-1);
       const axis=vert?[0,1]:[1,0];
       for(const off of [-1.38,1.38,0]){
         const X=u+axis[1]*off,Z=v+axis[0]*off;if(seen.some(a=>dist(a.x,a.z,X,Z)<5))continue;
         const way=[];
         for(let n=-span;n<=span;n+=1.2){const a=X+axis[0]*n,b=Z+axis[1]*n;if(inside(r,a,b,-.32)&&pedestrian(a,b))way.push([a,b]);else way.push(null);}
         let group=[],best=[];for(const q of [...way,null]){if(q)group.push(q);else{if(group.length>best.length)best=group;group=[]}}
         if(best.length<4)continue;
         const a=best[0],b=best.at(-1);seen.push({a,b,x:X,z:Z,score:dist(X,Z,x,z)});
       }
     }
     seen.sort((a,b)=>a.score-b.score);
     const route=seen.find(r=>people.every(p=>dist(r.x,r.z,p.cx,p.cz)>7));
     if(route){
       const n=1+Number(i%3===0);
       for(let j=0;j<n;j++){const U=hash(i+1,j+2),{a,b}=route,f=j?.63:.21;
         people.push({type:'person',a,b,t:f,dir:j?-1:1,x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,cx:route.x,cz:route.z,phase:U*6,height:1.50+U*.27,tone:cloth[(i+j)%cloth.length],skin:skins[(i+2*j)%skins.length],pack:(i+j)%3!==1,pace:1.07+U*.26,turn:0,yaw:0,paused:0});
       }
     }
     // Several mixed tufts, with an irregular edge, rather than uniform grass on paths.
     for(let k=0;k<96;k++){
       const u=hash(i+.17,k+.35),v=hash(k+.64,i+.97),X=x+(u-.5)*65,Z=z+(v-.5)*54;
       if(lawn(X,Z)&&lawn(X-.98,Z-.72)&&lawn(X+.98,Z-.72)&&lawn(X-.98,Z+.72)&&lawn(X+.98,Z+.72)){patches.push({x:X,z:Z,seed:hash(X,Z),lean:0,bumpX:0,bumpZ:0});}
     }
   }
   const catSites=id==='shahe'?[[110,-8],[-10,112],[-65,177],[142,44]]:[[-211,9],[-85,10],[48,-34],[13,-175]];
   for(let i=0;i<catSites.length;i++){
     const [x,z]=catSites[i];
     let best=null;
     for(let k=0;k<70;k++){
       const a=k*2.39996,r=k*.33,X=x+cos(a)*r,Z=z+sin(a)*r;
       if(lawn(X,Z)&&lawn(X+.95,Z)&&lawn(X,Z+.95)&&lawn(X-.95,Z)&&lawn(X,Z-.95)){best=[X,Z];break}
     }
     if(best)cats.push({type:'cat',x:best[0],z:best[1],a:best,phase:i*1.3,yaw:i*.79,tone:i%2?[.35,.32,.30]:[.59,.43,.28],paused:0});
   }
   const water=(x,z)=>waters.some(r=>inside(r,x,z,.002));
   if(waters.length){
     // Two plausible clusters use only water polygons; positions are fictional.
     const anchors=[[-22.35,143.35],[14.33,145.75]];
     for(const [x,z] of anchors)if(water(x,z)&&water(x+4,z)&&water(x,z+4)){
       for(let i=0;i<4;i++)ducks.push({type:'duck',x:x+i*.85,z:z+i*1.05,a:[x,z],phase:i*1.68,i,yaw:0});
     }
   }
   for(const [i,[x,z]] of sites.filter((p,i)=>i%3===0).entries())
     for(let j=0;j<3;j++)birds.push({x,z,phase:j*.13+i*.67,r:8+j*1.3,y:5.7+j*.62});
   const clearStep=(x,z)=>pedestrian(x,z)&&!(campus.trees||[]).some(t=>
     Math.abs(t.x-x)<1&&Math.abs(t.z-z)<1&&dist(x,z,t.x,t.z)<.37+.19*(t.s||1));
   return {id,people,cats,ducks,birds,patches,time:0,frame:0,responded:0,active:null,until:0,water,lawn,pedestrian,clearStep};
 }
 // Walk around a car on a shared path instead of freezing directly in
 // front of it. Retain the route coordinate, then ease back and continue.
 function sidestep(s,p,car,dt,d){
   const close=car&&d<8.7,homeX=p.a[0]+(p.b[0]-p.a[0])*p.t,homeZ=p.a[1]+(p.b[1]-p.a[1])*p.t;
   if(!p.aside&&close&&s.time>(p.retry||0)){
     const nx=cos(car.yaw),nz=sin(car.yaw),dx=p.x-car.x,dz=p.z-car.z;
     const side=nx*dx+nz*dz,along=(dx*nz-dz*nx)*(car.speed<0?-1:1);
     if(Math.abs(side)<1.97&&along>0&&(d<4.4||Math.abs(car.speed)>.22)){
       const first=side>=0?1:-1;
       for(const sign of [first,-first]){
         if(sign!==first&&(along<3.8||Math.abs(side)>1))break;
         const step=sign*2.28-side;
         let free=true;
         for(let i=1;i<=6;i++)if(!s.clearStep(homeX+nx*step*i/6,homeZ+nz*step*i/6)){
           free=false;break;
         }
         if(free){p.aside=[homeX+nx*step,homeZ+nz*step];break}
       }
       p.retry=s.time+.45;
     }
   }
   if(!p.aside)return false;
   const target=close?p.aside:[homeX,homeZ];
   const dx=target[0]-p.x,dz=target[1]-p.z,remaining=Math.hypot(dx,dz);
   if(remaining<.02){
     if(!close){p.aside=null;return false}
     p.yaw=Math.atan2(car.x-p.x,-(car.z-p.z));p.motion=0;return true;
   }
   const fraction=Math.min(1,dt*(close?1.74:1.19)/remaining);
   const xx=p.x+fraction*dx,zz=p.z+fraction*dz;
   if(car&&d<2.86&&dist(xx,zz,car.x,car.z)<d){p.motion=0;return true}
   p.x=xx;p.z=zz;p.yaw=Math.atan2(dx,-dz);p.motion=1;p.phase+=dt*8.4;
   return true;
 }
 function advance(s,dt,x,z,mode='walk',car=null) {
   dt=clamp(dt||0,0,.10);s.time+=dt;
   const fast=mode!=='walk';s.active=null;
   const consider=(p,d)=>{
     if(!fast&&d<(p.type==='duck'?12:3.15)&&(!s.active||d<s.active.d))s.active={p,d};
   };
   for(const p of s.people){
     const d=dist(x,z,p.x,p.z),span=dist(...p.a,...p.b);
     consider(p,d);
     if((p.aside||car)&&sidestep(s,p,mode==='drive'?car:null,dt,d))continue;
     // A crossing student can finish crossing in front of a yielding car.
     // Turn away before walking into a stationary or oncoming vehicle.
     if(mode==='drive'&&d<2.89&&p.paused<=s.time){
       if(((p.b[0]-p.a[0])*(p.x-x)+(p.b[1]-p.a[1])*(p.z-z))*p.dir<0)p.dir*=-1;
       if((p.t<=0&&p.dir<0)||(p.t>=1&&p.dir>0)){p.motion=0;continue}
     }
     if(p.paused>s.time||(mode!=='drive'&&d<(fast?3.6:1.72))){
       p.yaw=Math.atan2(x-p.x,-(z-p.z));p.motion=0;continue;
     }
     p.t+=p.dir*p.pace*dt/span;
     if(p.t<=0||p.t>=1){p.dir*=-1;p.t=clamp(p.t,0,1)}
     p.x=p.a[0]+(p.b[0]-p.a[0])*p.t;
     p.z=p.a[1]+(p.b[1]-p.a[1])*p.t;
     p.yaw=Math.atan2((p.b[0]-p.a[0])*p.dir,-(p.b[1]-p.a[1])*p.dir);
     p.motion=1;p.phase+=dt*7.1;
   }
   for(const p of s.cats){
     const d=dist(x,z,p.x,p.z);consider(p,d);
     if(d<(mode==='drive'?3.55:2.45)&&p.paused<s.time){
       const aim=Math.atan2(p.x-x,-(p.z-z)),v=fast?1.53:.85;
       const X=p.x+sin(aim)*dt*v,Z=p.z-cos(aim)*dt*v;
       if(s.lawn(X,Z)&&dist(X,Z,...p.a)<5.8){p.x=X;p.z=Z;p.yaw=aim;p.motion=1;}else p.motion=0;
     }else if(p.paused<=s.time&&dist(p.x,p.z,...p.a)>.32){
       const aim=Math.atan2(p.a[0]-p.x,-(p.a[1]-p.z)),X=p.x+sin(aim)*dt*.4,Z=p.z-cos(aim)*dt*.4;
       if(s.lawn(X,Z)){p.x=X;p.z=Z;p.yaw=aim;p.motion=1;}else p.motion=0;
     }else p.motion=0;
   }
   for(const p of s.ducks){
     const d=dist(x,z,p.x,p.z),a=s.time*.33+p.phase;
     consider(p,d);
     const r=3.2+p.i*.53,X=p.a[0]+cos(a)*r,Z=p.a[1]+sin(a)*r*.71;
     if(s.water(X,Z)){
       const dx=X-p.x,dz=Z-p.z;
       if(Math.hypot(dx,dz)>.0005)p.yaw=Math.atan2(-sin(a),-cos(a)*.71);
       const k=Math.min(1,dt*(p.paused>s.time?1:2.5));p.x+=dx*k;p.z+=dz*k;
     }
   }
   for(const g of s.patches){
     const d=dist(x,z,g.x,g.z), r=fast?4.0:2.2;
     const amount=clamp(1-d/r,0,1),recent=g.lean;
     g.lean=Math.max(amount,g.lean*Math.exp(-dt*2.2));
     if(amount>recent*.91&&d>.05){g.bumpX=(g.x-x)/d;g.bumpZ=(g.z-z)/d}
   }
   return s.active?.p.type;
 }
 function greet(s){const p=s?.active?.p;if(!p||s.time<s.until)return '';
   p.paused=s.time+(p.type==='person'?3.8:2.8);s.until=s.time+2.65;s.responded++;
   return p.type==='person'?'同学朝你点了点头。':p.type==='cat'?'猫停下来朝你摆了摆尾巴。':'水面散开一圈细细的波纹。';
 }
 function draw(s,c,emit,slow=false){
   if(!s)return; const t=s.time;
   const near=(x,z,r)=>dist(x,z,c.x,c.z)<r&&(x-c.x)*c.front[0]+(z-c.z)*c.front[2]>-4;
   function orient(x,y,z,a){const q=cos(a),r=sin(a);return (u,v,w)=>[x+u*q+w*r,y+v,z+u*r-w*q]}
   let actorMaterial=.25;
   const f=(p,col)=>emit(p,col,actorMaterial);
   function cube(m,x,y,z,w,h,d,c){
     const a=x-w/2,b=x+w/2,e=z-d/2,j=z+d/2,I=m(a,y,e),J=m(b,y,e),K=m(b,y,j),L=m(a,y,j),A=m(a,y+h,e),B=m(b,y+h,e),C=m(b,y+h,j),D=m(a,y+h,j);
     f([A,B,C,D],tint(c,1.13));f([I,J,B,A],tint(c,.93));f([J,K,C,B],tint(c,.81));f([K,L,D,C],tint(c,1.025));f([L,I,A,D],tint(c,.88));
   }
   function bead(m,x,y,z,w,h,d,C,n=7){
     const pts=[];
     for(let i=0;i<n;i++){const a=i*2*PI/n;pts.push([m(x+cos(a)*w,y,z+sin(a)*d),m(x+cos(a)*w*.70,y+h*.72,z+sin(a)*d*.70),m(x+cos(a)*w*.70,y-h*.66,z+sin(a)*d*.70)]);}
     for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],k=.86+cos(i*2*PI/n+.6)*.16;f([a[0],b[0],b[1],a[1]],tint(C,k*1.10));f([a[2],b[2],b[0],a[0]],tint(C,k*.88));f([a[1],b[1],m(x,y+h,z)],tint(C,k*1.15));}
   }
   const shadow=(x,y,z,w,d,blue=false)=>{const col=blue?[.29,.45,.43]:[.32,.36,.29];const poly=[];for(let i=0;i<10;i++){const a=i*PI/5;poly.push([x+w*cos(a),y,z+d*sin(a)])}for(let i=1;i<9;i++) f([poly[0],poly[i],poly[i+1]],col);};
   for(const g of s.patches){
     if(!near(g.x,g.z,slow?19:27))continue;
     const N=slow?4:7;
     for(let i=0;i<N;i++){
       const u=hash(g.seed+.5,i),v=hash(g.seed+4.1,i+.6),x=g.x+(u-.5)*1.9,z=g.z+(v-.5)*1.4;
       // Patch centres were sampled with clearance; blade roots stay close to them.
       const a=hash(u,v)*6.283,h=.13+u*.41, w=.028+v*.037;
       const lean=g.lean, q=sin(t*1.78+2*g.seed+x*.10)*(.047+u*.04), r=sin(a)*w,l=cos(a)*w;
       const top=[x+q+lean*g.bumpX*h*.91,h*(1-lean*.66),z+q*.7+lean*g.bumpZ*h*.91];
       const mid=[x+(top[0]-x)*.40,h*.39*(1-lean*.57),z+(top[2]-z)*.40];
       const climate=root.BuptSeasons?.current;
       const col=climate==='winter'?[.58+u*.15,.49+u*.17,.33+u*.1]:climate==='autumn'?[.42+u*.21,.43+u*.21,.18+u*.10]:[.28+u*.12,.40+u*.17,.19+u*.10];
       f([[x-r,.014,z-l],[x+r,.014,z+l],[mid[0]+r*.56,mid[1],mid[2]+l*.56],[mid[0]-r*.56,mid[1],mid[2]-l*.56]],tint(col,.84));
       f([[mid[0]-r*.56,mid[1],mid[2]-l*.56],[mid[0]+r*.56,mid[1],mid[2]+l*.56],top],tint(col,1.17));
       if(!slow&&i===0&&g.seed>.83){const H=top[1]+.02;f([[top[0]-.035,H,top[2]],[top[0],H+.04,top[2]+.033],[top[0]+.03,H,top[2]]],[.77,.69,.31]);}
     }
   }
   for(const p of s.people){
     if(!near(p.x,p.z,slow?41:67))continue;
     const h=p.height/1.70,m=orient(p.x,0,p.z,p.yaw),k=sin(p.phase)*(p.motion||0),jaw=p.paused>t?sin((p.paused-t)*5)*.009:0;
     if(dist(p.x,p.z,c.x,c.z)<(slow?8:15)){
       const winter=root.BuptSeasons?.current==='winter';
       const tone=winter?tint(p.tone,.90):p.tone, dark=tint(tone,.61), seam=tint(tone,1.22);
       const hair=p.phase>1.5?[.155,.125,.108]:[.24,.19,.145];
       const denim=p.phase>3?[.31,.30,.255]:[.23,.28,.33], rubber=[.16,.17,.165], sole=[.54,.49,.40];
       const bob=(p.motion||0)*(.014*Math.abs(k)), pt=(x,y,z)=>m(x,y*h,z);
       // Oval ring lofts create jacket and trouser silhouettes without round blob primitives.
       // Rings share positions and follow the gesture; hue shifts supply painted planes.
       function loft(a,b,col,n=8){
         const rings=[a,b].map(([x,y,z,u,v])=>Array.from({length:n},(_,i)=>{
           const q=(i+.5)*2*PI/n;return pt(x+cos(q)*u,y,z+sin(q)*v)
         }));
         for(let i=0;i<n;i++){
           const j=(i+1)%n, q=(i+1)*2*PI/n;
           f([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],tint(col,.94+.18*cos(q-1.08)+.06*sin(q*2)));
         }
       }
       function profile(rows,col,n=8){for(let i=1;i<rows.length;i++)loft(rows[i-1],rows[i],col,n);}
       function band(x,y,z,w,hg,color){f([pt(x-w/2,y,z),pt(x+w/2,y,z),pt(x+w/2,y+hg,z),pt(x-w/2,y+hg,z)],color)}
       shadow(p.x,.024,p.z,.30,.22);
       actorMaterial=.45;
       for(const a of [-1,1]){
         const x=a*.087, stride=k*a, z=stride*.208, lift=Math.max(0,z)*.31;
         profile([[x,.024+lift,z+.043,.061,.137],[x,.052+lift,z+.047,.063,.141],
                  [x,.086+lift,z+.035,.051,.107],[x,.123+lift,z-.031,.041,.040]],rubber);
         loft([x,.026+lift,z+.044,.063,.141],[x,.046+lift,z+.045,.064,.142],sole);
         const kneeZ=z*.53+.061*Math.abs(stride);
         profile([[x,.114+lift,z-.016,.044,.042],[x,.245+lift*.7,z-.014,.050,.048],
                  [x+.008*a,.471+lift*.35,kneeZ,.058,.058],[x,.686+bob,.009,.072,.063],
                  [x,.817+bob,0,.077,.071]],denim);
         if(!slow) f([pt(x+.045*a,.24+lift*.7,z+.002),pt(x+.051*a,.25+lift*.7,z+.001),
                  pt(x+.061*a,.62+bob,kneeZ*.27+.006),pt(x+.056*a,.62+bob,kneeZ*.27+.006)],tint(denim,1.25));
         const swing=-stride*.126;
         profile([[a*.188,.86+bob,swing,.035,.035],[a*.188,.929+bob,swing,.039,.039],
           [a*.204,1.047+bob,swing*.69,.050,.047],[a*.197,1.187+bob,swing*.24,.061,.058],
           [a*.149,1.287+bob,0,.052,.057]],tone);
         loft([a*.188,.873+bob,swing,.037,.037],[a*.189,.91+bob,swing,.037,.038],dark);
         profile([[a*.189,.797+bob,swing+.014,.019,.020],[a*.191,.831+bob,swing+.012,.031,.026],
           [a*.188,.875+bob,swing,.030,.029]],p.skin,6);
       }
       profile([[0,.749+bob,-.001,.148,.100],[0,.789+bob,-.001,.150,.101],
                [0,1.005+bob,.006,.156,.102],[0,1.195+bob,.001,.180,.112],
                [0,1.276+bob,-.010,.161,.101],[0,1.325+bob,-.010,.078,.074]],tone);
       loft([0,.753+bob,.001,.149,.101],[0,.785+bob,.002,.150,.103],dark);
       const front=.107;
       if(!slow){
         band(0,.812+bob,front,.012,.366,dark);
         band(.011,1.142+bob,front+.001,.009,.026,seam);
         for(const a of [-1,1])f([pt(a*.079,.872+bob,front-.012),pt(a*.137,.931+bob,front-.025),
           pt(a*.131,.941+bob,front-.025),pt(a*.075,.886+bob,front-.013)],dark);
       }
       profile([[0,1.272+bob,0,.064,.062],[0,1.337+bob,0,.059,.064],[0,1.360+bob,0,.053,.052]],winter?[.53,.39,.28]:dark);
       loft([0,1.335+bob,0,.046,.041],[0,1.418+bob,.006,.052,.044],p.skin);
       const nod=jaw+bob;
       profile([[0,1.387+nod,.018,.043,.056],[0,1.422+nod,.012,.078,.083],[0,1.480+nod,.006,.096,.092],
                [0,1.554+nod,.002,.095,.091],[0,1.605+nod,-.014,.064,.067],
                [0,1.615+nod,-.017,.032,.032]],p.skin,10);
       profile([[0,1.492+nod,-.043,.085,.062],[0,1.546+nod,-.021,.101,.090],
                [0,1.603+nod,-.014,.087,.084],[0,1.636+nod,-.014,.052,.062],
                [0,1.645+nod,-.014,.007,.012]],hair,10);
       for(const a of [-1,1]){
         if(!slow){
           bead(m,a*.091,(1.487+nod)*h,.009,.017,.026*h,.023,p.skin,5);
           band(a*.036,1.506+nod,.087,.030,.007,tint(hair,.87));
           band(a*.038,1.520+nod,.086,.028,.005,tint(hair,1.2));
         }
       }
       if(!slow){
         f([pt(-.013,1.503+nod,.084),pt(.014,1.505+nod,.084),pt(.004,1.476+nod,.110)],tint(p.skin,1.12));
         band(0,1.440+nod,.085,.031,.006,tint(p.skin,.68));
       }
       if(p.pack){
         const pack=p.phase>2.7?[.37,.29,.215]:[.28,.31,.268];
         profile([[0,.887+bob,-.145,.108,.048],[0,.930+bob,-.155,.129,.066],[0,1.114+bob,-.156,.124,.073],
           [0,1.195+bob,-.128,.104,.056],[0,1.228+bob,-.114,.060,.049]],pack);
         f([pt(-.083,.999+bob,-.226),pt(.083,.999+bob,-.226),pt(.066,1.054+bob,-.229),pt(-.066,1.054+bob,-.229)],tint(pack,1.21));
         for(const a of [-1,1]) if(!slow) f([pt(a*.136,1.264+bob,.069),pt(a*.11,1.274+bob,.073),
            pt(a*.094,.934+bob,.099),pt(a*.128,.934+bob,.089)],tint(pack,.72));
       }
       actorMaterial=.25;
       continue;
     }
     const denim=[.255,.275,.31], shoe=[.27,.26,.23];
     shadow(p.x,.024,p.z,.30,.22);
     for(const sign of [-1,1]){
       const x=sign*.084,z=k*sign*.16, lift=Math.max(0,z)*.39;
       cube(m,x,.03+lift,z,.116,.093*h,.236,shoe);
       const ankle=m(x,.11+lift,z),hip=m(x,.79*h,0);
       const P=(q,dx,dz)=>[q[0]+dx, q[1],q[2]+dz];
       const side=[cos(p.yaw),sin(p.yaw)],fw=[sin(p.yaw),-cos(p.yaw)];
       for(const v of [-1,1]){
        const U=v*.056;const a=P(ankle,U*side[0]+.052*fw[0],U*side[1]+.052*fw[1]),b=P(hip,U*side[0]+.067*fw[0],U*side[1]+.067*fw[1]);
        const A=P(ankle,U*side[0]-.052*fw[0],U*side[1]-.052*fw[1]),B=P(hip,U*side[0]-.067*fw[0],U*side[1]-.067*fw[1]);
        f([A,a,b,B],tint(denim,v===1?1:.84));if(v===1){for(const q of [-1,1]){const a=P(ankle,-U*side[0]+q*.052*fw[0],-U*side[1]+q*.052*fw[1]),b=P(hip,-U*side[0]+q*.067*fw[0],-U*side[1]+q*.067*fw[1]);f([a,P(ankle,U*side[0]+q*.052*fw[0],U*side[1]+q*.052*fw[1]),P(hip,U*side[0]+q*.067*fw[0],U*side[1]+q*.067*fw[1]),b],tint(denim,q===1?1.16:.83))}}
       }
       const swing=-k*sign*.145;cube(m,sign*.202,1.04*h,swing*.50,.094,.33*h,.105,p.tone);
       cube(m,sign*.202,.92*h,swing,.076,.142*h,.088,p.skin);
     }
     cube(m,0,.76*h,0,.336,.54*h,.215,p.tone);
     if(p.pack){cube(m,0,.96*h,-.154,.246,.33*h,.132,[.24,.27,.24]);cube(m,.081,.98*h,-.224,.12,.13*h,.013,[.36,.39,.32]);}
     cube(m,0,1.28*h,0,.094,.11*h,.105,p.skin);
     bead(m,0,1.515*h+jaw,.005,.113,.126*h,.104,p.skin,8);
     bead(m,0,1.59*h+jaw,-.020,.116,.060*h,.113,[.22,.185,.165],8);
   }
   for(const p of s.cats){
     if(!near(p.x,p.z,slow?23:36))continue;
     const m=orient(p.x,0,p.z,p.yaw),C=p.tone,twitch=sin(t*(p.paused>t?8:3)+p.phase);
     shadow(p.x,.023,p.z,.33,.21);
     for(const z of [-.168,.188])for(const sign of [-1,1]){
       const step=(p.motion||0)*sin(t*11+sign+z*13)*.06;
       cube(m,sign*.105,.022+Math.max(0,step*.44),z+step,.057,.195,.067,tint(C,.79));
     }
     bead(m,0,.223,-.024,.146,.125,.285,C,7);bead(m,0,.265,.212,.115,.123,.106,tint(C,1.16));
     for(const sign of [-1,1])f([m(.038*sign,.336,.277),m(.108*sign,.319,.228),m(.093*sign,.458,.233)],tint(C,1.19));
     const A=m(0,.23,-.275),B=m(.10*twitch,.35,-.46),D=m(.145*twitch,.405,-.58);
     f([A,m(.040,.21,-.28),m(.040+.10*twitch,.338,-.46),B],C);
     f([B,m(.040+.10*twitch,.338,-.46),D],tint(C,1.16));
   }
   for(const p of s.ducks){
     if(!near(p.x,p.z,slow?31:53))continue;
     const m=orient(p.x,0,p.z,p.yaw), bob=.02*sin(t*3+p.phase), dark=(p.i%3===0), body=dark?[.44,.38,.29]:[.62,.54,.37];
     bead(m,0,.18+bob,-.025,.155,.124,.254,body,7);
     bead(m,0,.322+bob,.134,.076,.077,.090,dark?[.20,.38,.31]:[.64,.55,.38]);
     cube(m,0,.285+bob,.233,.086,.026,.084,[.72,.48,.18]);
     const age=s.time-(p.paused-2.8),ripple=p.paused>t?Math.max(0,age):2,fac=1.0-ripple/2.8;
     for(const side of [-1,1]){
       const len=.71+(p.paused>t?ripple*.34:0), w=.22+(p.paused>t?ripple*.12:0);
       f([m(side*.083,.047,-.18),m(side*w,.047,-len),m(side*(w+.065),.048,-len),m(side*.108,.047,-.185)],tint([.50,.62,.55],fac*.35+.66));
     }
   }
   for(const b of s.birds){
     const a=t*.24+b.phase;const x=b.x+cos(a)*b.r,z=b.z+sin(a)*b.r;
     if(!near(x,z,slow?46:81))continue;
     const y=b.y+.45*sin(a*2.4),m=orient(x,y,z,-a), f1=.17*sin(t*9.1+b.phase*7);
     for(const d of [-1,1]){
       f([m(0,0,.15),m(d*.17,f1*.38,.036),m(d*.37,f1,-.114),m(d*.10,0,-.133)],[.33,.36,.39]);
     }
   }
 }
 const api={create,advance,greet,draw};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BuptCampusLife=api;
})(typeof window==='undefined'?globalThis:window);
