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
   const state={id,people,cats,ducks,birds,patches,time:0,frame:0,responded:0,active:null,until:0,water,lawn,pedestrian,clearStep};
   root.BuptCampusEcology?.actors(state,campus,id);
   return state;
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
       if((p.guard||s.lawn)(X,Z)&&dist(X,Z,...p.a)<5.8){p.x=X;p.z=Z;p.yaw=aim;p.motion=1;}else p.motion=0;
     }else if(p.paused<=s.time&&dist(p.x,p.z,...p.a)>.32){
       const aim=Math.atan2(p.a[0]-p.x,-(p.a[1]-p.z)),X=p.x+sin(aim)*dt*.4,Z=p.z-cos(aim)*dt*.4;
       if((p.guard||s.lawn)(X,Z)){p.x=X;p.z=Z;p.yaw=aim;p.motion=1;}else p.motion=0;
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
   root.BuptCampusEcology?.advance(s,x,z,fast,dt);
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
   // A single silhouette at all distances. Never key a costume to p.phase:
   // it advances while walking and used to change the student's hair colour.
   for(const [ordinal,p] of s.people.entries()){
     if(!near(p.x,p.z,slow?41:67))continue;
     const range=dist(p.x,p.z,c.x,c.z),mid=range<(slow?8:15),close=mid&&!slow;
     const h=p.height/1.70,m=orient(p.x,0,p.z,p.yaw),k=sin(p.phase)*(p.motion||0);
     const winter=root.BuptSeasons?.current==='winter',style=ordinal%6, long=style%2===0;
     const tone=p.tone.map((u,i)=>(.78*u+.22*[.44,.373,.34][i])*(winter?.91:1));
     const dark=tint(tone,.69),edge=tint(tone,1.15);
     const hair=long?[.266,.179,.15]:[.177,.164,.189],ink=tint(hair,.64);
     const skin=p.skin.map((c,i)=>c*.74+[1,.853,.794][i]*.26);
     const denim=style%3===1?[.33,.315,.258]:[.221,.24,.285];
     const sole=[.79,.713,.631],shoe=[.236,.20,.208];
     const trim=style%3===2?[.274,.323,.391]:winter?[.71,.407,.259]:[.852,.72,.58];
     const bob=.017*Math.abs(k),waist=bob+.81;
     const nod=p.paused>t?.024*sin((p.paused-t)*5):0,dy=bob+nod;
     const pt=(u,v,w)=>m(u*h,v*h,w*h);
     function loft(rows,color,n=mid?6:5){
       let lo;
       for(let j=0;j<rows.length;j++){
         const [x,y,z,u,v,col]=rows[j];
         const hi=Array.from({length:n},(_,i)=>{
           const a=(i+.5)*2*PI/n;return pt(x+cos(a)*u,y,z+sin(a)*v)
         });
         if(lo)for(let i=0;i<n;i++){
           const a=(i+1)*2*PI/n,nx=(i+1)%n;
           f([lo[i],lo[nx],hi[nx],hi[i]],tint(col||color,.94+.132*cos(a-1.08)+.044*sin(a*2)));
         }
         lo=hi;
       }
     }
     const piece=(color,...points)=>f(points.map(q=>pt(...q)),color);
     const bias=(x,y,z,u,v,w,d,col)=>piece(col,[x-w,y,z],[x+w,y,z],[u+w,v,d],[u-w,v,d]);
     shadow(p.x,.024,p.z,.296,.208);
     actorMaterial=.45;
     for(const a of [-1,1]){
       const x=a*.089,stride=k*a,z=stride*.207,lift=Math.max(0,z)*.29;
       const knee=z*.51+.068*Math.abs(stride);
       const foot=[[x,.019+lift,z+.047,.062,.125],[x,.089+lift,z+.034,.061,.118],[x,.132+lift,z-.015,.046,.056]];
       if(mid)foot.splice(1,0,[x,.047+lift,z+.049,.065,.136,sole]);
       loft(foot,shoe,mid?6:4);
       const leg=[[x,.11+lift,z-.014,.046,.048],[x,.464+lift*.37,knee,.069,.07],[x,waist+.028,0,.084,.089]];
       if(mid){
         leg.splice(1,0,[x,.15+lift,z-.014,.053,.055,tint(denim,.77)],[x,.218+lift*.83,z-.012,.059,.055]);
         leg.splice(4,0,[x,.53+lift*.36,knee-.009,.065,.063,tint(denim,.91)],[x,.69+bob,.013,.078,.074]);
       }
       loft(leg,denim,mid?6:5);
       // Weight shifts to the opposing shoulder; one student holds a strap.
       const hold=p.pack&&a===1&&style%3===0, swing=-stride*.155;
       const wrist=hold?[.114,1.096+bob,.113]:[a*.19,.862+bob,swing];
       let sleeve=[[...wrist,.043,.043],[a*.213,1.036+bob,swing*.48,.054,.053],
        [a*.181,1.238+bob,swing*.08,.074,.069],[a*.137,1.3+bob,-.004,.034,.052]];
       if(hold){
         // Palm over the strap. Separate forearm and upper sleeve profiles
         // overlap at the elbow crease instead of folding back on themselves.
         sleeve[1]=[.202,.96+bob,.039,.054,.056];
         sleeve[0]=[.201,.905+bob,.047,.035,.042];
         loft([[.198,.906+bob,.057,.03,.043],[.196,.947+bob,.10,.054,.05],
            [.131,1.056+bob,.114,.042,.041],[...wrist,.036,.037,dark]],tone,mid?6:4);
       }
       if(mid&&!hold)sleeve.splice(1,0,[wrist[0]+.005*a,wrist[1]+.049,wrist[2]-swing*.18,.046,.046,dark]);
       if(close)sleeve.splice(sleeve.length-1,0,[a*.17,1.264+bob,-.004,.066,.065]);
       loft(sleeve,tone,mid?6:4);
       const [u,v,w]=wrist,dyHand=hold?.057:-.078;
       loft([[u,v+dyHand,w+.016,.018,.019],[u+.003*a,v+dyHand*.55,w+.012,.034,.033],[u,v,w,.032,.031]],skin,mid?5:4);
     }
     const hem=(long?.737:.795)+bob, shoulder=long?.168:.182;
     const coat=[[0,hem,0,.167,.117],[0,1.02+bob,.003,.154,.112],
       [0,1.233+bob,-.004,shoulder,.124],[0,1.333+bob,-.007,.071,.064]];
     if(mid){
       coat.splice(1,0,[0,hem+.034,0,.168,.117,dark]);
       coat.splice(4,0,[0,1.283+bob,-.007,shoulder*.88,.107,edge]);
     }
     loft(coat,tone,mid?8:6);
     if(mid){
       bias(0,hem+.033,.116,.003,1.229+bob,.005,.117,dark);
       for(const a of [-1,1])bias(.076*a,.865+bob,.096,.131*a,.944+bob,.004,.065,dark);
       if(close)bias(.007,1.151+bob,.119,.005,1.181+bob,.006,.119,trim);
     }
     loft([[0,1.321+bob,0,.048,.049],[0,1.441+dy,0,.045,.042]],tint(skin,.91),mid?7:5);
     const collar=[[0,1.277+bob,-.009,.128,.129],[0,1.318+bob,-.009,.126,.116],[0,1.354+bob,-.007,.061,.069]];
     if(mid){
       collar.splice(2,0,[0,1.331+bob,-.006,.097,.102,tint(trim,.86)]);
       if(long)piece(trim,[-.076,1.314+bob,.095],[.014,1.285+bob,.123],[.028,1.23+bob,.125],[-.044,1.266+bob,.108]);
     }
     loft(collar,trim,mid?8:5);
     if(p.pack){
       const bag=long?[.321,.226,.174]:[.56,.47,.36];
       const back=[[0,.869+bob,-.142,.113,.047],[0,.99+bob,-.152,.139,.074],
         [0,1.186+bob,-.141,.127,.074],[0,1.25+bob,-.09,.091,.046]];
       loft(back,bag,mid?6:4);
       if(mid){
         for(const a of [-1,1]){
           bias(.126*a,1.264+bob,.078,.107*a,1.119+bob,.017,.089,bag);
           bias(.107*a,1.119+bob,.089,.134*a,.936+bob,.015,.063,bag);
         }
         bias(0,1.015+bob,-.222,0,1.083+bob,.081,-.221,tint(bag,1.25));
         if(close)bias(0,1.026+bob,-.224,0,1.047+bob,.022,-.223,sole);
       }
     }
     // Deliberate chin, temples, crown and jaw, including the distant LOD.
     const skull=[[0,1.405+dy,.042,.022,.049],[0,1.454+dy,.009,.083,.092],
       [0,1.54+dy,0,.087,.098],[0,1.603+dy,-.012,.052,.062]];
     if(mid)skull.splice(1,0,[0,1.425+dy,.029,.05,.068]);
     if(close)skull.splice(3,0,[0,1.493+dy,.006,.086,.096]);
     loft(skull,skin,close?10:mid?8:6);
     const nape=long?1.37:1.429;
     const cap=[[0,nape+dy,-.065,long?.08:.063,long?.042:.04],
       [0,1.53+dy,-.043,.106,.097],[0,1.596+dy,-.005,.094,.107],[0,1.635+dy,-.011,.053,.062],
       [0,1.648+dy,-.012,.004,.008]];
     if(mid)cap.splice(2,0,[0,1.564+dy,-.013,.103,.119]);
     if(mid&&long)cap.splice(1,0,[0,1.412+dy,-.053,.119,.076]);
     loft(cap,hair,close?12:mid?8:6);
     if(!mid){
       for(const a of [-1,1]){
         piece(hair,[0,1.607+dy,.089],[.085*a,1.577+dy,.066],[.093*a,1.49+dy,.042],[.044*a,1.548+dy,.094]);
         piece(ink,[.012*a,1.492+dy,.104],[.055*a,1.511+dy,.097],[.025*a,1.503+dy,.107]);
       }
     }
     if(mid){
       const portrait=(color,...pts)=>piece(color,...pts.map(([x,y,z])=>[x,1.5+y+dy,z]));
       // Wrap the ink onto the faceted cheek, so an eye seen in profile
       // cannot hover ahead of the nose. Local units here are millimetres.
       const paint=(color,z,...pts)=>portrait(color,...pts.map(([x,y])=>{
         const u=Math.abs(x);
         const nose=.102-Math.max(0,y+.007)*.095;
         const curve=close?(u<.05?u*.36:.018+(u-.05)*1.54):.008+Math.max(0,(u-.032)*1.14);
         return [x,y,nose-(close?(u<.05?u*.36:.018+(u-.05)*1.54):curve)-.001+z*.001];
       }));
       for(const a of [-1,1]){
         const brow=tint(hair,.78);
         portrait(hair,[.014*a,.099,.093],[.082*a,.079,.053],[.103*a,.002,.027],[.061*a,.036,.083]);
         portrait(ink,[.061*a,.036,.083],[.103*a,.002,.027],[.084*a,long?-.063:-.019,.055]);
         paint([.91,.818,.735],2,[.014*a,-.001],[.045*a,-.005],[.051*a,.005],[.031*a,.008]);
         paint(brow,3,[.014*a,-.001],[.053*a,.005],[.048*a,.009],[.027*a,.007]);
         paint(ink,4,[.026*a,-.004],[.038*a,-.004],[.038*a,.006],[.026*a,.006]);
         if(close){
           paint(brow,2,[.014*a,.021],[.034*a,.027],[.053*a,.023],[.035*a,.022]);
           paint([.99,.92,.78],5,[.03*a,.004],[.033*a,.004],[.031*a,.002]);
           portrait(tint(hair,.87),[.071*a,.078,.074],[.104*a,.036,.021],[.113*a,long?-.09:-.011,.016],[.091*a,-.015,.043]);
           if(long){
             portrait(hair,[.099*a,.01,.02],[.109*a,-.073,.029],[.117*a,-.098,.002],[.104*a,-.137,-.017]);
             portrait(ink,[.085*a,.019,.049],[.097*a,-.039,.038],[.099*a,-.083,.015],[.088*a,-.114,.002]);
           }
           portrait(tint(hair,1.39),[.041*a,.111,.074],[.086*a,.064,.062],[.062*a,.078,.088]);
           portrait(hair,[.077*a,.05,.074],[.098*a,-.011,.034],[.1*a,long?-.123:-.034,.009]);
           portrait(tint(skin,.8),[.084*a,.008,.015],[.097*a,.009,.012],[.09*a,-.025,.009]);
         }
       }
       if(close){
         portrait(hair,[-.044,.104,.082],[.026,.102,.092],[.034,.065,.105],[-.018,.055,.109]);
         portrait(tint(hair,1.12),[-.029,.095,.094],[.008,.075,.107],[-.02,.049,.108],[-.049,.035,.094]);
         portrait(hair,[-.068,.034,.076],[-.023,.068,.103],[-.043,.033,.095],[-.077,.009,.069]);
       }
       portrait(hair,[-.061,.064,.089],[.038,.102,.094],[.007,.067,.109],[-.059,.04,.087]);
       if(close)portrait(ink,[.021,.081,.102],[.039,.058,.099],[.012,.027,.101]);
       portrait(tint(skin,.84),[-.005,-.011,.103],[.006,-.024,.103],[0,-.018,.115]);
       portrait(tint(skin,1.02),[-.005,-.011,.103],[0,.001,.102],[0,-.018,.115]);
       portrait([.446,.225,.188],[-.016,-.046,.099],[.001,-.048,.101],[.017,-.045,.099],[.001,-.051,.102]);
     }
     actorMaterial=.25;
   }
   const wildlife=root.BuptCampusEcology,brush={orient,near,f,bead,shadow,tint,c,slow,t,cube};
   if(wildlife){
     actorMaterial=.45;
     wildlife.perches(s,brush);
     for(const p of s.cats)wildlife.tabby(p,brush);
     actorMaterial=.25;
   }else for(const p of s.cats){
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
