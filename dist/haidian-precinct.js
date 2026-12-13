/* Xitucheng: the west entrance, the two facing classroom portals and the walk
 * to the library. VI numbers refer to vi.bupt.edu.cn/info/1102/. The school's
 * plan is schematic; no dimensions or vegetation here are survey measurements.
 * These are original meshes; no photographic plates are shipped with them. */
(() => {
 'use strict';
 const {PI,sin,cos,hypot,abs,max,min}=Math, TAU=2*PI;
 const STONE=16, GRANITE=17, STEEL=18, GLASS=19, NEEDLE=20, HEDGE=23;
 const PANEL=38,ROCK=38.25;
 const fixtures=[];
 // Register walkable upper faces while building the actual meshes. These
 // surfaces affect eye height only; they never change the street graph or
 // make a building's footprint passable. Ramps are linear along one of the two world axes.
 const treads=[];
 function deck(x,z,w,d,h0,h1=h0,across=false){
  treads.push({x,z,a:w/2,b:d/2,h0,h1,across});
 }
 function floorHeight(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))return 0;
  let h=0;
  for(const p of treads){
   if(abs(x-p.x)>p.a||abs(z-p.z)>p.b)continue;
   const t=p.across?(x-p.x)/p.a:(z-p.z)/p.b;
   h=max(h,p.h0+(p.h1-p.h0)*(.5+t*.5));
  }
  return h;
 }
 function solid(x,z,w,d){fixtures.push([x,z,w*.5+.24,d*.5+.24])}
 function blocked(x,z){
  if(((x+83)/3.65)**2+(z/4.4)**2<1)return true;
  for(const [cx,cz,dx,dz] of fixtures)if(abs(cx-x)<dx&&abs(cz-z)<dz)return true;
  return false;
 }
 // Keep generic lamps and grass off dedicated paved surfaces and beds.
 function paving(x,z){
  if(x< -7&&x> -159&&z< -225&&z> -277){
   if(abs(z-walkZ(x))<1.67||abs(x+30.62)<.86&&abs(z+256.84)<2.18)return true;
   if(min(abs(x+43),abs(x+122))<(z< -269||z> -234?5.19:1.18))return true;
  }
  if(abs(x-83)<10.12&&z> -63.69&&z< -50.9)return true;
  if(abs(x-83)<(z>59.63?16.14:4.271)&&z>46.43&&z<76.71)return true;
  if(abs(z+144)<8.35&&(abs(x)<10.9||abs(x-162)<7.8))return true;
  if(x>202.7&&x<211.8&&z> -253&&z< -241.4)return true;
  if(x>171.3&&x<255.7&&abs(z+191)<22.99)return true;
  if(abs(x-182)<1.93&&z> -235&&z< -214)return true;
  if(x>165&&x<260&&abs(z+238)<7.41)return true;
  if(x>294&&x<346&&abs(z+144)<20)return true;
  if(x>6&&x<26&&z> -342&&z< -302)return true;
  if(x>176&&x<226&&z> -51&&z< -26)return true;
  if(x>196&&x<238&&z> -304&&z< -288)return true;
  if(x>65&&x<87&&z>298&&z<317)return true;
  if(x>6&&x<77&&z> -169&&z< -154)return true;
  if(x< -9&&x> -221&&abs(z)<11.38)return true;
  if(abs(x+83)<12.1&&z> -83.7&&z<70)return true;
  if(x>17.39&&x<48.75&&z> -191.44&&z< -159.39)return true;
  if(abs(z+188.6)<1.7&&x>6.4&&x<56.69)return true;
  if(abs(x-182.827)<2.5&&z>17.9&&z<43.1)return true;
  if(x>47&&x<89&&abs(z+190)<22.2)return true;
  return x>21.1&&x<109&&abs(z)<24.5;
 }
 // A separate surface response for each material stops cream gate stone and
 // painted window bars being classified as brick by the generic colour test.
 const surfaceGL=`
 }else if(m>15.5&&m<16.5){
  vec2 a=vec2(p.x+p.y,vPoint.y);
  vec2 t=a/vec2(.385,.103);
  float edge=min(abs(fract(t.x)-.5)*.77,abs(fract(t.y)-.5)*.206);
  float mortar=1.-smoothstep(.0016,.005,edge);
  float chip=h(floor(a*180.));
  c*=1.+(n(a*.92)-.5)*.074+(n(a*12.)-.5)*.048+(chip-.5)*.107*fine;
  c+=(h(floor(t+.5))-.5)*.04*near;
  c-=mortar*vec3(.11,.104,.102)*(1.-smoothstep(4.,30.,distanceV));
 }else if(m>17.32&&m<17.5){
  // Real geometry marks the spray trajectories. Break each into short,
  // backlit droplets rather than turning the dry-deck jets into white rods.
  float flow=0.;
  #ifdef BUPT_WEATHER
   flow=climate.y;
  #endif
  vec2 jet=vec2(p.x*1.31+p.y,vPoint.y-.84*flow);
  float s=n(jet*vec2(52.,19.));
  if(s<.11+.19*smoothstep(.6,4.1,vPoint.y))discard;
  c=mix(c*.81,vec3(.96,.985,1.),smoothstep(.17,.78,s));
 }else if(m>16.5&&m<17.5){
  // The tiled strips match the model's half-metre Morse inlays. In the
  // tower forecourt alternate half-length offsets; do not carry those
  // over the dark longitudinal insets. Fade the kerf before it aliases.
  float d0=length(eye-vPoint), df=1.-smoothstep(5.,27.,d0);
  bool west=p.x< -93.&&p.x> -193.&&abs(p.y)<7.;
  bool court=p.x>21.75&&p.x<108.5&&abs(p.y)<24.&&vPoint.y<.087;
  vec2 sizeTile=west?vec2(.5):court?vec2(1.16,.536):vec2(.97,.59);
  vec2 q=p/sizeTile;
  if(west)q.y+=.5;
  else q.x+=mod(floor(q.y),2.)*.5;
  vec2 uv=fract(q),e=min(uv,1.-uv)*sizeTile;
  float a=min(e.x,e.y),chip=h(floor(p*163.)),frost=n(p*40.);
  float close=1.-smoothstep(3.,22.,d0);
  float tile=h(floor(q))-.50;
  if(court||west){
   float oblique=1.-clamp((eye.y-vPoint.y)/max(d0,.1),0.,1.);
   float wide=clamp(.00104*d0*(1.+oblique*.17*d0),.003,.09);
   float seam=(1.-smoothstep(.001,.004+wide,a))*min(1.,.006/wide);
   float lip=(1.-smoothstep(.002,.005+wide,abs(a-.008)))*min(1.,.007/wide);
   c*=1.+tile*.078*(1.-smoothstep(13.,57.,d0))+stain*.050+broad*.085;
   c+=((chip-.5)*.067+(frost-.5)*.038)*df;
   c=c*(1.-.34*seam)+.034*lip;
   // The open sky reflects faintly along honed joints, strongest at a
   // shallow angle. Dark inlays are less rough than the flame-finished stone.
   vec3 ray=normalize(vPoint-eye);
   float polish=.029+.088*(1.-smoothstep(.30,.59,c.r));
   float phong=smoothstep(.3,.99,oblique);
   float glints=pow(max(0.,dot(ray,normalize(vec3(.84,-.27,-.42)))),14.);
   vec3 sky=mix(vec3(.59,.716,.801),vec3(.95,.763,.571),dusk);
   c=mix(c,sky,phong*polish*(.83+.5*tile+.24*stain));
   c+=vec3(1.,.916,.8)*glints*(.052+.044*tile+.013*broad+.018*stain)*(1.-seam);
   if(court&&m>17.125){
    // Anchor a reflected elevation on the camera ray and the real wall at
    // x≈109. This is an analytic proxy for the curved skirt and tower ribs,
    // not a second scene, static photo, or an expensive extra frame buffer.
    vec2 V=p-vec2(65.,0.);
    float r=length(V),time=0.;
    #ifdef BUPT_WEATHER
     time=climate.y;
    #endif
    vec2 phase=p*vec2(5.26,12.31)+time*.53;
    float ripple=(n(phase)-.5)*1.7+(n(phase*2.31+time*.34)-.5)*.78;
    float rings=sin(length(V-vec2(1.23,2.27*floor(V.y/2.27+.5)))*34.-5.*time)*.54;
    float wave=ripple+.47*rings+.29*(frost-.5);
    vec3 mirrorColor=sky;
    float fresnel=pow(oblique,2.2),k=(109.-p.x)/max(.13,ray.x);
    float y=-ray.y*k+wave*.88;
    float z=abs(p.y+ray.z*k+wave*.77);
    if(ray.x>.38&&z<33.&&y<57.){
     float eave=12.64+2.616*(1.-cos(.096723*z));
     float ch=1.-smoothstep(32.,32.5,z);
     float span=y<eave+1.?3.248:3.13;
     float pier=(y<eave+1.?0.:2.267);
     float u=abs(fract((z-pier)/span+.5)-.5)*span;
     float ivory=(1.-smoothstep(.28,.84,u))*smoothstep(1.81,2.3,z);
     float border=1.-smoothstep(.28,.99,abs(y-eave-.45));
     float frame=max(ivory,border);
     vec3 facade=mix(vec3(.167,.252,.325),vec3(.86,.848,.79),frame);
     float mass=y<eave+1.?ch:1.-smoothstep(21.,23.,z);
     mirrorColor=mix(sky,facade,mass);
    }else if(ray.x<.38){
     float high=n(ray.xz*11.+.47*wave);
     mirrorColor=mix(vec3(.178,.234,.16),sky,smoothstep(.12,.34,-ray.y+.15*high));
    }
    float wet=(1.-smoothstep(5.5,7.89,r+.41*wave-.64*broad));
    float pool=wet*(.40+.39*fresnel)*(.93+.09*ripple);
    c=mix(c*(1.-.24*wet),mirrorColor,pool*(1.-.36*seam));
    c+=vec3(.123,.163,.177)*smoothstep(.69,.99,wave)*wet;
   }
  }else{
   c*=1.+tile*.088*(1.-smoothstep(15.,71.,d0))+stain*.085+broad*.099;
   c+=((chip-.5)*.088+(frost-.5)*.071)*df;
   c*=1.-.29*(1.-smoothstep(.001,.007,a))*close;
   c+=.035*(1.-smoothstep(.006,.013,a))*close;
  }
  if(p.y< -167. && p.x>47. && p.x<88.){
   vec2 base=abs(p-vec2(76.5,-184.15))-1.64;
   vec2 rim=abs(p-vec2(p.x<65.76?55.9:75.62,-190.+sign(p.y+190.)*16.81))-vec2(6.82,5.82);
   float contact=1.-smoothstep(.01,.56,min(length(max(base,0.)),length(max(rim,0.))));
   vec2 delta=p-vec2(76.5,-184.15);
   float line=delta.y-delta.x*.52;
   float post=(1.-smoothstep(.34,.45,abs(line-.19*sin(3.*delta.x))))*(1.-smoothstep(3.,3.5,delta.x))*step(0.,delta.x);
   float canopy=smoothstep(82.5,86.,p.x)*(1.-smoothstep(5.2,5.53,abs(p.y+190.)));
   c*=1.-.26*contact-.27*post-.245*canopy;
  }
  if(p.x< -11.&&abs(p.x+83.)<12.56){
   vec2 edge=vec2((p.x+83.)/.83,p.y);
   c*=.66+.34*smoothstep(4.18,4.91,length(edge));
   float curb=(1.-smoothstep(5.6,6.18,abs(p.x+83.)))*smoothstep(4.57,5.71,abs(p.x+83.));
   if(abs(p.y)>45.&&abs(p.y)<69.)c*=1.-curb*.16;
  }
  if(p.y< -169.&&p.x<50.3&&p.x>16.9){
   vec2 g=p-vec2(35.48,-172.55);
   float r=length(g);
   float arc=smoothstep(11.28,12.,r)*(1.-smoothstep(15.63,16.34,r));
   float striped=abs(fract(atan(g.x,-g.y)*27.844+.5)-.5);
   float vine=n(g*1.08)*.55+n(g*4.66)*.45;
   c*=1.-arc*(.118+.21*smoothstep(.40,.60,vine)+.12*(1.-smoothstep(.05,.16,striped)));
  }
  // Dappled light on the two shoulders of the pine-lined west walk.
  if(p.x< -10. && p.x> -201. && abs(p.y)<10. && abs(p.x+83.)>8.){
   float patch=n(p*.74)*.36+n(p*2.7)*.37+n(p*14.)*.27;
   float edgeShade=smoothstep(1.2,7.,abs(p.y+1.5*sin(p.x*.8)));
   c*=1.-edgeShade*(.08+.22*smoothstep(.38,.64,patch));
  }
 }else if(m>17.5&&m<18.5){
  vec3 v=normalize(eye-vPoint);
  float glint=pow(.5+.5*sin((v.x+v.z*.65)*12.+(p.x+p.y)*3.),10.);
  c=c*vec3(.96,1.,1.05)*(.89+.11*smoothstep(0.,4.,vPoint.y))+.16*glint;
 }else if(m>19.125&&m<19.5){
  // The notched tower keeps blue sky aloft, the concave podium picks up
  // the band of trees in the square. Break reflections at each pane.
  vec2 w=vec2(p.y,vPoint.y);
  vec2 tile=floor(w*vec2(.92,.57));
  vec3 v=normalize(vPoint-eye);
  vec2 ray=vec2(v.z,-v.y)+.014*(vec2(h(tile),h(tile+39.))-.5);
  float shade=smoothstep(-.17,.26,ray.y);
  float skyline=.038+.12*n(vec2(ray.x*10.+p.y*.021,17.9))+.058*n(ray*vec2(44.,9.));
  float leaves=1.-smoothstep(.015,.071,-ray.y-skyline);
  vec3 tint=mix(vec3(.247,.318,.283),vec3(.445,.60,.715),1.-smoothstep(-.14,.03,ray.y));
  float branch=n(ray*65.+p.y*.16)*.66+n(ray*122.)*.34;
  tint*=1.-shade*.37*(.67+.43*branch);
  float glare=1.-abs(v.x);
  float room=h(tile+38.);
  c*=.882+room*.15;
  c=mix(c,tint,.108+.17*glare+.122*leaves);
  float blind=step(.83,room)*smoothstep(.1,.24,fract(w.y*.57));
  c=mix(c,vec3(.637,.611,.532),blind*.242*near);
  c+=vec3(.014,.016,.018)*near*(n(w*.83)-.5);
 }else if(m>18.5&&m<19.5){
  vec3 v=normalize(vPoint-eye);
  vec2 refl=vec2(v.x+v.z,v.y)+vec2(p.x+p.y,vPoint.y)*.012;
  float sky=smoothstep(.06,.32,refl.y+n(refl*8.)*.18);
  float treetop=1.-smoothstep(.12,.16,v.y-.12*n(refl*11.)-.046*n(refl*47.));
  float f=.7+.3*smoothstep(.0,.19,v.y);
  c=mix(c*f,vec3(.54,.705,.82),sky*.34+.09*n(refl*16.));
  c=mix(c,c*vec3(.47,.60,.47),treetop*(.4+.47*n(refl*54.)));
 }else if(m>20.125&&m<20.5){
  // Needle tufts break up into lighter horizontal sprays. The high-frequency
  // mask is faded before each tuft becomes smaller than a pixel.
  vec2 p1=vec2(p.x+.75*p.y,vPoint.y-.23*p.x+.29*p.y);
  float spray=n(p1*vec2(5.25,8.25))*.43+n(p1*vec2(11.1,24.1))*.31;
  float g=h(floor(p1*vec2(48.,71.))), d=spray+.21*g+.13*n(p1*3.1);
  float edge=1.-smoothstep(25.,95.,distanceV);
  if(d<.427*edge)discard;
  c*=mix(.837,1.25,smoothstep(.28,.70,spray))+.34*(g-.48)*edge;
  c+=vec3(.109,.102,.031)*smoothstep(.61,.835,d)*edge;
 }else if(m>19.5&&m<20.5){
  vec2 p1=vec2(p.x+p.y*.71,vPoint.y-p.x*.19+p.y*.13);
  float twig=n(p1*7.19)*.56+n(p1*26.)*.44;
  float tip=h(floor(p1*72.));
  float density=twig*.57+tip*.17+n(p1*3.93)*.26;
  if(density<.372*near)discard;
  c*=.395+1.24*twig;
  c+=vec3(.165,.169,.069)*smoothstep(.61,.81,density)*near;
 }else if(m>21.125&&m<21.5){
  // Taishan stone: folded warm beds, dark veins crossing the shoulder,
  // weathered light quartz and a darker contact strip down at the base.
  vec2 f=vec2(p.y+.41*(p.x+85.),vPoint.y);
  f.y+=.115*sin(3.76*f.x+f.y)+.127*sin(2.19*f.x-2.07*f.y);
  float flake=n(f*vec2(2.1,5.11));
  float fold=f.y-.511*f.x+.488*flake+.102*n(f*8.9);
  float cream=n(vec2(f.x*1.61,fold*16.35)+n(f*5.9)*1.31);
  float seam=1.-smoothstep(.006,.019,abs(fract(fold*2.02+flake*.2)-.5));
  float crack=1.-smoothstep(.007,.029,abs(f.x+.46+(f.y-1.33)*.28+.119*sin(f.y*3.42)+.17*flake));
  vec3 rock=mix(vec3(.89,.866,.864),vec3(1.101,1.104,1.121),smoothstep(.21,.87,cream));
  c*=rock*(1.-.145*seam-.235*crack);
  c=mix(c,c*vec3(.638,.583,.51),1.-smoothstep(.074,.398,vPoint.y));
  c*=1.+.134*(h(floor(f*202.))-.5)+.163*(n(f*27.)-.54)+.068*(n(f*74.)-.5);
  c+=vec3(.075,.078,.062)*smoothstep(.59,.74,n(f*vec2(3.7,28.)))*smoothstep(.4,.72,flake);
  #ifdef BUPT_WEATHER
   if(climate.x>1.5&&vPoint.y>2.55){
    float q=vPoint.y+.18*f.x+.106*n(f*9.);
    c=mix(c,vec3(.81,.851,.887)+.115*flake,smoothstep(2.925,3.13,q));
   }
  #endif
 }else if(m>20.5&&m<21.5){
  // Honed warm granite and the three slatted stainless edges of the gate.
  vec2 wall=vec2(p.x+p.y,vPoint.y);
  float salt=h(floor(wall*156.)),silica=n(wall*39.);
  float warm=smoothstep(.02,.13,c.r-c.b);
  float mottled=(n(wall*.94)-.5)*.048+(silica-.5)*.101+(salt-.5)*.133*fine;
  float sun=1.-.26*smoothstep(5.65,7.65,vPoint.y)*(1.-smoothstep(7.82,8.3,vPoint.y));
  sun*=1.-.24*smoothstep(-213.12,-210.94,p.x);
  if(vPoint.y>1.6 && vPoint.y<6.2){
   float u=mod(abs(p.y)-.71,4.34);
   sun*=1.-.11*(1.-smoothstep(0.,.37,min(u,abs(1.24-u))));
  }
  c*=1.+mottled;
  if(!(c.r>.93&&c.g>.76&&c.b<.54))c*=sun+warm*.015;
 }else if(m>21.5&&m<22.5){
  // Pale grey academic façade; cast shadow on the projecting gridded piers.
  vec2 f=vec2(p.x+p.y,vPoint.y);
  vec2 course=fract(f/vec2(.305,.103));
  vec2 uv=min(course,1.-course)*vec2(.305,.103);
  float joints=1.-smoothstep(.001,.006,min(uv.x,uv.y));
  float fiber=(n(f*29.)-.5)*.055+(h(floor(f*148.))-.5)*.122;
  float shade=.92+.09*smoothstep(1.,7.,vPoint.y);
  shade*=1.-.22*smoothstep(88.26,88.78,p.x)*(1.-smoothstep(89.5,91.,p.x));
  c*=shade+n(f*.815)*.044+fiber*fine-joints*fine*.145;
 }else if(m>22.5&&m<23.5){
  // Foliage specific to the clipped beds. Perforated fringes at close range.
  vec2 q=p+vec2(.51,.63)*vPoint.y;
  float t=n(q*5.35)*.39+n(q*15.5)*.32+n(q*38.3)*.29;
  float a=h(floor(q*122.6));
  if(t+a*.093<.38*near)discard;
  c*=.36+t*1.16+a*.13;
  c+=vec3(.12,.12,.046)*smoothstep(.59,.69,t)*near;
 }else if(m>23.5&&m<24.5){
  vec2 t=vec2(p.x+p.y*1.64,p.y-p.x*.42+vPoint.y*.37);
  float knot=n(t*vec2(1.8,7.6));
  float grain=n(t*vec2(3.2,73.)+1.54*knot);
  c*=.88+.13*knot+.097*grain+.035*(n(t*164.)-.5)*fine;
 }else if(m>24.5&&m<25.5){
  vec3 normal=normalize(vPoint-vec3(76.106,4.689,-184.945));
  vec3 ray=reflect(normalize(vPoint-eye),normal);
  vec3 gold=mix(vec3(.38,.197,.032),vec3(.83,.59,.147),smoothstep(-.56,-.02,ray.y));
  gold=mix(gold,vec3(.94,.715,.24),smoothstep(.034,.73,ray.y));
  float grove=1.-smoothstep(.009,.12,abs(ray.y-.37*n(ray.xz*4.77)));
  float spec=pow(max(dot(ray,normalize(vec3(-.68,.74,-.35))),0.),38.);
  c=gold*(1.-.45*grove)+vec3(.84,.733,.43)*spec;
 }else if(m>25.5&&m<26.5){
  vec2 q=vec2(p.x+p.y,vPoint.y);
  float row=floor(q.y/.096);
  vec2 uv=q/vec2(.247,.096)+vec2(mod(row,2.)*.5,0.);
  vec2 edge=min(fract(uv),1.-fract(uv))*vec2(.247,.096);
  float mortar=1.-smoothstep(.0027,.005,min(edge.x,edge.y));
  float grain=h(floor(q*98.));
  c*=.89+.13*h(floor(uv))+.108*grain;
  c=mix(c,vec3(.65,.56,.49),mortar*(1.-smoothstep(9.,28.,distanceV))*.47);
 }else if(m>26.5&&m<27.5){
  float s=1.-smoothstep(7.,48.,length(vPoint-eye));
  float flake=n(p*78.)-.5;
  c*=1.+.12*stain+.135*broad+(grain*.122+.125*flake)*s;
  if(p.x< -198.){
   float d=smoothstep(-214.,-210.6,p.x)*(1.-smoothstep(-206.,-203.,p.x));
   float shade=smoothstep(.38,.68,n(p*1.3)*.6+n(p*18.)*.4);
   c*=1.-d*.341-smoothstep(3.5,9.41,abs(p.y))*.27*shade;
  }
 }else if(m>28.125&&m<28.5){
  // Lobed leaves are drawn in their branches' world coordinates; the
  // chipped edges resolve into a porous canopy rather than a sphere.
  vec2 st=vec2(p.x-.28*p.y+.33*vPoint.y,vPoint.y+.127*p.x+.53*p.y);
  float k=1.-smoothstep(35.,93.,distanceV);
  float fold=.48*n(st*1.83)+.31*n(st*5.14)+.21*n(st*11.03);
  vec2 cell=st*vec2(6.27,7.45)+vec2(n(st*3.229),n(st*2.87+64.81))*2.412;
  vec2 q=fract(cell)-.5;
  float seed=h(floor(cell));
  float phi=seed*6.283,ca=cos(phi),sa=sin(phi);
  q=mat2(ca,sa,-sa,ca)*q;
  float leaf=1.-smoothstep(.308,.434,length(q*vec2(.93,1.13))-.07*cos(21.*q.x+6.8*q.y));
  float flecks=h(floor(st*48.));
  if(fold+.21*leaf+.122*flecks<mix(.352,.632,k))discard;
  c*=.649+.60*fold+(.29*(leaf-.36)+.19*(flecks-.46))*k;
  c+=vec3(.121,.094,.037)*leaf*k*(.67+.41*seed);
 }else if(m>27.5&&m<28.5){
  // Thin the canopy where cloudlets separate; keep the mask in world space
  // so turning in place does not change a single leaf on a given branch.
  vec2 st=vec2(p.x-.65*p.y+.26*vPoint.y,vPoint.y+.311*p.x+.517*p.y);
  float d=length(vPoint-eye);
  float focus=1.-smoothstep(8.,43.,d);
  float branch=.43*n(st*2.83)+.33*n(st*7.8)+.24*n(st*16.85);
  vec2 cell=st*vec2(10.9,12.3)+vec2(n(st*4.65),n(st*3.5+56.91))*2.95;
  vec2 q=fract(cell)-.5;
  float seed=h(floor(cell));
  float phi=seed*6.283, ca=cos(phi),sa=sin(phi);
  q=mat2(ca,sa,-sa,ca)*q;
  float w=q.y+.26;
  float inner=min(w*.91-abs(q.x),.453-length(q*vec2(.87,1.06)));
  inner=min(inner,max(abs(q.x)-.045,q.y<.21?.08:-.03));
  float fan=smoothstep(-.061,.011,inner);
  float blade=fan*.43+seed*.17+h(floor(st*54.))*.13;
  if(branch+blade*focus<mix(.295,.816,focus))discard;
  float cover=.58+.71*branch+.24*(blade-.34)*focus;
  c*=cover*vec3(1.024,.993,.913);
  c+=vec3(.17,.14,.039)*focus*fan*(.47+.53*seed);
  c-=vec3(.107,.102,.055)*(1.-fan)*focus;
 }else if(m>37.5&&m<38.5){
  // Neutral anodised panels and riven-stone blocks on the civic strip.
  // Neither the slate canopy nor the dry blue-grey roof is a window.
  vec2 wall=vec2(p.x+p.y,vPoint.y);
  float near=1.-smoothstep(5.,27.,length(vPoint-eye));
  if(m>38.37){
   // Earth-red herringbone bond: for i-j modulo 4 the first two cells
   // form a horizontal paver and the remaining two one vertical paver.
   // Rotating the metric grid puts the joints on the bias, not in rows.
   vec2 unit=vec2(p.x+p.y,p.y-p.x)*5.704;
   vec2 origin=floor(unit),size=vec2(1.);
   float lane=mod(origin.x-origin.y,4.);
   if(lane>1.5){origin.y-=3.-lane;size.y=2.;}
   else{origin.x-=lane;size.x=2.;}
   vec2 offset=unit-origin;
   vec2 edge=min(offset,size-offset);
   float join=min(edge.x,edge.y),w=.027+.108*(1.-near);
   float grit=(h(floor(p*221.))-.5)*.135+(n(p*43.)-.5)*.096;
   float bed=(h(origin)-.5)*.148+(n(p*.475)-.5)*.061;
   float a=1.-smoothstep(1.8,13.7,length(vPoint-eye));
   c*=1.135+near*(grit+bed)-.389*(1.-smoothstep(.003,w,join))*a;
   c+=.044*a*(1.-smoothstep(.003,.065,abs(join-.059)));
  }else if(m>38.125){
   float plate=n(wall*vec2(24.2,31.8));
   float fleck=h(floor(wall*177.));
   c*=.917+.17*plate+near*(.127*(n(wall*83.)-.5)+.173*(fleck-.5));
  }else{
   float grit=n(wall*vec2(56.,6.));
   float grain=h(floor(wall*118.));
   c*=.995+.031*(n(wall*1.4)-.5)+near*((grit-.5)*.045+(grain-.5)*.072);
  }
  c*=.856+.144*smoothstep(.082,1.35,vPoint.y);
 }else if(m>29.5&&m<31.5){
  // In the Xitucheng campus only. Camber, asphalt aggregate, twin wheel
  // paths and concrete edge bands fade before they start to alias.
  bool ns=m<30.5;
  float q=ns?(p.x<100.?p.x:p.x-162.):p.y+144.;
  float along=ns?p.y:p.x;
  float width=ns?(p.x<100.?7.:4.):4.5;
  float d=length(eye-vPoint), detail=1.-smoothstep(2.,15.,d);
  float roll=1.-smoothstep(7.,46.,d);
  float meet=ns?abs(p.y+144.)-4.5:min(abs(p.x)-7.,abs(p.x-162.)-4.);
  float mid=smoothstep(1.,6.,meet);
  float sag=n(vec2(along*.14,floor(q+9.)))-.5;
  float groove=abs(abs(abs(q)-.47*width+.073*sag)-.831);
  float tracks=(1.-smoothstep(.072,.46,groove))*mid;
  float grind=n(p*12.4)-.5;
  float grit=h(floor(p*115.73))-.5;
  float chips=h(floor(p*58.23+grind))-.5;
  float seam=abs(fract((abs(q)+.024*grind)/width+.5)-.5);
  float tar=(1.-smoothstep(.0015,.008,seam))*mid*roll;
  float verge=smoothstep(width-.68,width-.11,abs(q)+.019*broad)*mid;
  c*=1.+.085*stain+.074*broad-.064*tracks-.14*tar-.095*verge;
  c+=vec3(.009,.007,.001)*(1.-smoothstep(0.,width,abs(q)))*mid;
  c+=vec3(.035,.026,.008)*verge;
  c+=(.069*grit+.052*chips+.043*grind)*detail+.118*grain;
  float line=abs(abs(q)-width+.268);
  float gap=smoothstep(.16,.35,abs(fract(along*.107)-.5));
  float paint=1.-smoothstep(.023,.058,line);
  c=mix(c,vec3(.70,.67,.54),paint*(1.-gap)*mid*roll*(.35+grind*.34));
 }else if(m>32.5&&m<33.5){
  // Cold traffic paint worn thin enough for the road to show through.
  float d=length(eye-vPoint);
  float grit=(1.-smoothstep(2.,15.,d))*(h(floor(p*119.))-.5);
  float flakes=n(p*13.641);
  float wear=(1.-smoothstep(.023,.175,flakes+.065*broad))*(1.-smoothstep(5.,27.,d));
  c*=1.+.101*stain+.09*broad-.46*wear;
  c+=.206*grain+.11*grit;
 }else if(m>28.5&&m<29.5){
  // World-space basketball markings; evaluate on the original blue slab.
  // In a grazing view a five-centimetre stroke is often subpixel. Give
  // these lines a gradually wider but fainter footprint, not floating tape.
  vec2 b=abs(vec2(mod(p.x-171.5,21.)-10.5,p.y+191.));
  float d=length(eye-vPoint);
  float margin=max(b.x-7.5,b.y-14.);
  float edge=abs(margin);
  float line=min(abs(length(b)-1.8),b.y);
  vec2 key=vec2(b.x-2.45,8.2-b.y);
  line=min(line,abs(max(key.x,key.y)));
  vec2 hoop=b-vec2(0.,12.425);
  float corner=length(vec2(6.6,1.413));
  line=min(line,abs(length(vec2(b.x,min(hoop.y,-1.413)))-corner));
  if(hoop.y<.0)line=min(line,abs(length(hoop)-1.25));
  if(b.y<8.2)line=min(line,abs(length(b-vec2(0.,8.2))-1.8));
  float dash=abs(fract((b.y-8.7)/.872)-.5);
  if(b.y>8.47&&b.y<12.38&&b.x>2.45&&b.x<2.66)line=min(line,dash*.872);
  float r=min(.38,.006+d*.00082*(1.+.27*d/max(1.4,eye.y)));
  float ink=1.-smoothstep(.026-r,.026+r,min(edge,max(line,margin)));
  float bright=1.-smoothstep(-.012,.015,max(key.x,key.y));
  c=mix(c,vec3(.164,.42,.596),smoothstep(-.022,.022,margin));
  c=mix(c,vec3(.167,.431,.591),bright*(1.-smoothstep(-.022,.022,margin)));
  float wear=n(p*.91)*.36+.64*n(p*4.71);
  c*=1.+.06*broad+.095*(wear-.5);
  c+=.163*grain+.034*(h(floor(p*142.))-.5)*(1.-smoothstep(1.7,16.,d));
  c=mix(c,vec3(.92,.931,.875),ink*min(1.,.09/max(.09,r)));
 `;

 function toolkit(api){
  const {box:B,quad:Q,tri:T,noise:N,shade:S,flat:F}=api;
  const M=(mat,f)=>api.mat?api.mat(mat,f):f();
  const pave=(x,z,w,d,c='#c0b8a6',y=.023)=>M(GRANITE,()=>F(x,y,z,w,d,c));
  // Rectangular sections follow the plan chord at curved paving edges.
  function beam(x,z,X,Z,y,h,w,c){
   const k=w*.5/hypot(X-x,Z-z),a=(Z-z)*k,b=(x-X)*k;
   const corners=[[x+a,z+b],[X+a,Z+b],[X-a,Z-b],[x-a,z-b]];
   const q=(i,H)=>[corners[i%4][0],H,corners[i%4][1]];
   Q(q(0,y+h),q(1,y+h),q(2,y+h),q(3,y+h),c,1.12,[0,1,0]);
   for(let i=0;i<4;i++)Q(q(i,y),q(i+1,y),q(i+1,y+h),q(i,y+h),c,i%2?.77:i===0?.86:.96);
   Q(q(0,y),q(1,y),q(2,y),q(3,y),c,.63,[0,-1,0]);
  }
  // Low rounded masses with a dark skirt and uneven coloured tips. Their
  // centres are deliberately offset from each planting bay's rhythm.
  function shrub(x,z,r,y,h,c,seed=0){
   const n=7,a=[],b=[],d=[];
   for(let i=0;i<n;i++){
    const u=TAU*i/n+seed,k=.85+.31*N(x+i,z-seed),dx=r*k*cos(u),dz=r*k*sin(u);
    a.push([x+dx*.86,y,z+dz*.86]);
    b.push([x+dx,y+h*(.45+.19*N(i+1,seed)),z+dz]);
    d.push([x+dx*.69,y+h*(.76+.24*N(z,i)),z+dz*.69]);
   }
   M(HEDGE,()=>{for(let i=0;i<n;i++){
    const j=(i+1)%n,l=.89+.17*cos(i*TAU/n)+.094*N(i,x);
    Q(a[i],b[i],b[j],a[j],c,l*.69);Q(b[i],d[i],d[j],b[j],c,l);
    T(d[i],d[j],[x+r*.087,y+h,z],c,l*1.1);
   }});
  }
  function bulbs(x,z,w,d,qty,c,y){
   for(let i=0;i<qty;i++){
    const u=x+(N(i,z)-.5)*w,v=z+(N(i+73,x)-.5)*d;
    const k=.044+.07*N(i,x),t=y+N(i,z+22)*.11;
    const tone=S(c,.91+.17*N(i,z+33));
    T([u,t-k,v],[u-k,t,v+k],[u+k*.65,t+k*.54,v-k],tone);
    T([u+k,t-k*.51,v],[u-k,t+k*.4,v],[u,t,v+k*.9],tone,1.06);
   }
  }
  // One short casting base, a fluted shaft and opal diffuser at walking scale.
  function lamp(x,z,h=3.82){
   B(x,0,z,.27,.135,.27,'#908e7e');B(x,.135,z,.17,.67,.17,'#404645');
   B(x,.8,z,.087,h-.8,.087,'#4f5655');B(x,h-.2,z,.17,.14,.17,'#414444');
   B(x,h-.07,z,.37,.062,.37,'#414444');B(x,h,z,.29,.30,.29,'#e9e3ca');
   B(x,h+.3,z,.40,.055,.40,'#394441');B(x,h+.36,z,.31,.052,.31,'#515951');
   for(const a of [-1,1])for(const b of [-1,1])B(x+a*.146,h,z+b*.146,.023,.31,.023,'#525451');
   solid(x,z,.19,.19);
  }
  return {...api,B,Q,T,N,S,F,M,pave,beam,shrub,bulbs,lamp};
 }

 // A section in facade coordinates. +v points from the entry towards the
 // pavement and +u follows the visitor's right hand, on either elevation.
 function section(t,x,z,s,side=false){
  // Turn facade coordinates a quarter-turn for west/east-facing entrances.
  const {Q,M}=t,normal=side?[-s,0,0]:[0,0,s];
  const p=side?(u,y,v)=>[x-v*s,y,z+u*s]:(u,y,v)=>[x+u*s,y,z+v*s];
  const B=side?((a,b,c,w,h,d,k)=>t.B(a,b,c,d,h,w,k)):t.B;
  const F=side?((a,b,c,w,d,k)=>t.F(a,b,c,d,w,k)):t.F;
  const treadFace=(u,v,w,d,h)=>side?deck(x-s*v,z+s*u,d,w,h):deck(x+s*u,z+s*v,w,d,h);
  const b=(u,y,v,w,h,d,c,m)=>m?M(m,()=>B(...p(u,y,v),w,h,d,c)):B(...p(u,y,v),w,h,d,c);
  function panel(u,y,v,w,h,c,l=1,m=0){
   const at=(a,h)=>p(u+w*a,y+h,v);
   const paint=()=>Q(at(-.5,0),at(.5,0),at(.5,h),at(-.5,h),c,l,normal);
   m?M(m,paint):paint();
  }
  function span(u,y,v,a,h,d,w,th,c){
   const dx=a-u,dy=h-y,k=w*.5/hypot(dx,dy);
   const a1=(side,sgn,l)=>p(u+dx*side+dy*k*sgn,y+dy*side-dx*k*sgn,v+(d-v)*side+l*th/2);
   for(const j of [-1,1]){
    Q(a1(0,j,-1),a1(1,j,-1),a1(1,j,1),a1(0,j,1),c,j<0?1.08:.64);
    Q(a1(0,-1,j),a1(0,1,j),a1(1,1,j),a1(1,-1,j),c,j>0?.96:.76);
   }
  }
  // The vertical joints stop at the edge nosing. Every riser is backed by
  // a solid tread (including the top landing, not a floating door sill).
  function stair(u,level,v,width,steps,tread,pad,c='#aaa397'){
   const h=(level-.033)/steps;
   for(let i=0;i<steps;i++){
    const a=level-h*i,d=pad+i*tread,w=width+.04*i,j=v+d;
    b(u,a-h,v+d*.5,w,h+.001,d,c,GRANITE);
    b(u,a-.037,j+.019,w+.035,.045,.082,'#c8c4b9');
    treadFace(u,v+d*.5,w,d,a+.001);
    treadFace(u,j+.019,w+.035,.082,a+.008);
    if(i===steps-1){
     if(side)deck(x-s*(j+.31),z+s*u,.5,w+.035,s>0?0:.033,s>0?.033:0,true);
     else deck(x+s*u,z+s*(j+.31),w+.035,.5,s>0?.033:0,s>0?0:.033);
    }
    panel(u,a-h+.013,j+.004,w-.03,h*.24,'#756f65');
    for(let k=-5;k<=5;k++){
     const off=(k+(.5*(i%2)))*1.76;
     if(abs(off)>w*.5-.04)continue;
     F(...p(u+off,a+.003,j-(i?tread:pad)*.5),.009,i?tread:pad,'#716d64');
    }
   }
  }
  // A short return at the end of a threshold; placement and gradient are
  // schematic. No assertion of wheelchair accessibility is made.
  function slope(u,n,y,n2,y2,width,c){
   const m=width*.5;
   if(side)deck(x-s*(n+n2)*.5,z+s*u,n2-n,width,s>0?y2:y,s>0?y:y2,true);
   else deck(x+s*u,z+s*(n+n2)*.5,width,n2-n,s>0?y:y2,s>0?y2:y);
   for(const s of [-1,1]){
    const v=u+s*m;
    Q(p(v,.026,n),p(v,y,n),p(v,y2,n2),p(v,.026,n2),c,.78);
    Q(p(v,y+.002,n),p(v,y2+.002,n2),p(v-.076*s,y2+.002,n2),p(v-.076*s,y+.002,n),'#86857d');
   }
   M(GRANITE,()=>Q(p(u-m,y,n),p(u+m,y,n),p(u+m,y2,n2),p(u-m,y2,n2),c,1,[0,1,0]));
  }
  function leaf(u,y,v,w,h,brass=false,open=false){
   const metal=brass?'#a58e64':'#949e9c';
   panel(u,y,v,w+.09,h+.02,'#282d2b');
   if(open){
    const l=p(u-w*.5,y,v+.04),r=p(u+w*.3,y,v-.44);
    Q(l,r,[r[0],y+h,r[2]],[l[0],y+h,l[2]],'#253b42',.84);
   }else panel(u,y+.041,v+.027,w-.053,h-.12,'#22383f',.9,GLASS);
   for(const k of [-1,1]){
    b(u+k*(w*.5-.024),y,v+.053,.048,h,.089,metal);
    if(!open)b(u+k*.097,y+.61,v+.14,.041,.85,.048,brass?'#c5a86d':'#ced3c9',STEEL);
   }
   if(!open){
    b(u,y,v+.055,.052,h,.08,metal);
    panel(u,y+.04,v+.113,w,.143,metal);
    panel(u,y+1.358,v+.115,w,.041,'#bb9c57');
   }
   b(u,y+h-.059,v+.044,w,.061,.072,metal);
  }
  return {b,p,panel,span,stair,slope,leaf};
 }

 // The second teaching hall. The north entrance is based on the photograph
 // captioned 宁静的港湾——教二楼, 2011 (not a claim about today's cladding).
 // The three bays and the inset glazed ridge are more distinctive than the
 // undifferentiated strip windows formerly used for the entire facade.
 function teachingII(bld,t){
  const {x,z,w,d,h,hdWing}=bld,{B,Q,T,S,N,M,F}=t;
  const tile='#a5a7ac',periwinkle='#93989e',stone='#85858a',cap='#c8c7c2';
  const Z=z-d/2;
  M(STONE,()=>{
   B(x,0,z,w,h,d,tile);
   B(x,0,z,w+.231,.67,d+.23,stone);
   B(x,h-.36,z,w+.27,.37,d+.27,'#858589');
  });
  B(x,h-.06,z,w+.791,.22,d+.79,cap);
  // Reverse the local axis on each wall, so the window surrounds are
  // shaded on their reveals and the side wings do not inherit fake doors.
  function elevation(ns,sign,width,count){
   const at=(u,y,v)=>ns?[x+sign*u,y,z+sign*(d/2+v)]:[x+sign*(w/2+v),y,z-sign*u];
   const face=(u,y,v,ww,hh,c,lit=1,material=0)=>{
    const a=at(u-ww/2,y,v),b=at(u+ww/2,y,v);
    M(material,()=>Q(a,b,at(u+ww/2,y+hh,v),at(u-ww/2,y+hh,v),c,lit,ns?[0,0,sign]:[sign,0,0]));
   };
   const cube=(u,y,v,ww,hh,dd,c)=>B(...at(u,y,v),ns?ww:dd,hh,ns?dd:ww,c);
   const k=(width-1.3)/count,hero=!hdWing&&ns&&sign<0;
   for(let row=0;row<4;row++){
    const y=1.45+row*3.755;
    cube(0,y+2.268,.074,width,.108,.205,'#898a8c');
    for(let i=0;i<count;i++){
     const u=(i-(count-1)/2)*k;
     if(hero&&((row===0&&abs(u)<10.91)||(row===1&&abs(u)<3.9)))continue;
     if(hdWing&&!ns&&abs(u)<1.63&&row===0)continue;
     const r=N(i+x*sign,row+sign),wide=abs(u)<.05?k*.77:k*(i%3?.515:.448);
     face(u,y-.06,.018,wide+.226,2.298,'#64666b');
     face(u,y-.02,.027,wide+.132,2.222,'#d8d7cd');
     face(u,y+.03,.046,wide,2.108,S('#425455',.68+.41*r),.93,GLASS);
     face(u+wide*.095,y+.015,.073,.049,2.134,'#c3c6bf');
     face(u,y+1.65,.082,wide,.065,'#b3b6ae');
     // A few casements are ajar. At ground level some windows have bars.
     if(hero&&row===0)for(let k=-3;k<=3;k++)face(u+wide*k/8,y+.056,.104,.022,1.606,'#a5a7a3');
     if(r>.79)face(u-wide*.155,y+.077,.095,wide*.365,1.52,'#a5a69b',.74);
     if(!hero||r<.46||abs(u)<10.86&&row===1)continue;
     // The off-white AC compressors hang below one side of a window.
     const a=u+wide*.268;
     cube(a,y-.513,.172,.836,.538,.422,'#c1bfb4');
     face(a-.1,y-.421,.393,.383,.344,'#86867d');
     for(let j=0;j<5;j++)face(a-.1,y-.376+j*.06,.405,.388,.013,'#bcbab1');
     cube(a-.33,y-.594,.233,.041,.087,.383,'#82827c');
     cube(a+.33,y-.594,.233,.041,.087,.383,'#82827c');
    }
   }
   for(let j=-1;j<=1;j+=2){
    const dx=j*(width*.5-.45);
    cube(dx,.01,.12,.129,h-.32,.179,'#cdd0c8');
   }
   if(hdWing&&!ns){
    face(0,.493,.091,3.65,2.43,'#394543',1,GLASS);
    for(const u of [-1.26,0,1.26])cube(u,.442,.137,.074,2.56,.122,'#9b9e9b');
    cube(0,2.934,.78,4.52,.175,1.72,'#c0beb4');
    for(let i=0;i<3;i++)cube(0,.022+i*.145,1.3-.16*i,4.82,.151,2.57-.32*i,'#9f9485');
   }
  }
  for(const sign of [-1,1]){
   elevation(true,sign,w,hdWing?5:21);
   if(hdWing)elevation(false,sign,d,15);
  }
  if(hdWing)return;
  const {b,p,panel,leaf,stair,span}=section(t,x,Z,-1);
  // The stairwell behind the canopy uses many more, shorter panes.
  panel(0,4.28,.086,9.62,3.174,'#d3d3cd');
  for(let i=-4;i<=4;i++)for(const y of [4.391,5.771,6.823])
   panel(i*1.046,y,.095,.983,y>6.8?.532:y>5.77?.98:1.303,'#394a4f',.88,GLASS);
  // Steps span the full colonnade. Their landing is physically backed.
  stair(0,.796,0,17.832,5,.341,3.12,'#ae9c8e');
  for(const side of [-1,1]){
   const u=side*7.69;
   b(u,.74,1.52,2.29,4.945,2.907,periwinkle,STONE);
   b(u-.418*side,.744,2.842,.986,5.092,.643,'#858588',STONE);
   b(u,5.53,1.66,2.32,.217,3.1,'#8b8780');
   b(u,5.74,1.66,2.498,.422,3.23,cap,STONE);
   b(u,6.137,1.66,2.614,.104,3.328,'#e0dbca');
   // Two lower return walls flank the stairs. The dark band runs round
   // the corner rather than through the upper tread.
   b(side*9.31,.02,2.02,.921,1.166,4.066,periwinkle,STONE);
   b(side*9.31,1.171,2.02,.933,.094,4.106,'#343630');
   b(side*9.31,1.266,2.02,.982,.111,4.162,'#bfb7ae');
   b(side*2.152,.78,2.293,.468,3.664,.612,'#8e8f94',STONE);
  }
  b(0,4.338,1.824,18.223,.448,3.936,stone,STONE);
  b(0,4.735,1.824,18.31,.067,3.96,'#aba9a3');
  panel(0,4.341,3.807,18.242,.096,'#625f58');
  b(0,4.275,1.64,12.2,.081,2.79,'#777673');
  // Steel framing and shallow translucent roof above the middle bay.
  for(const side of [-1,1]){
   const tip=p(0,5.67,3.169),edge=p(side*4.44,4.794,3.169);
   M(GLASS,()=>{
    T(tip,p(0,4.793,3.169),edge,'#668f89');
    Q(tip,edge,p(side*4.44,4.794,.154),p(0,5.67,.154),'#7d9e98');
   });
   span(0,5.687,3.202,4.471*side,4.811,3.202,.093,.112,'#b7bcb1');
   for(let i=0;i<4;i++){
    const u=side*i*1.084,y=5.643-i*.214;
    b(u,4.782,3.209,.047,y-4.78,.046,'#b9b6a8');
    b(u,y,.5*(3.169+.154),.077,.061,3.105,'#9ba49b');
   }
  }
  // Amber frames, paired contact bars and the three narrow safety bands
  // (red, yellow and blue-green) picked out in the low-resolution original.
  for(const u of [-4.31,0,4.31]){
   panel(u,.801,1.804,4.299,3.562,'#393f3c');
   panel(u,3.265,1.853,4.225,.985,'#465853',.9,GLASS);
   for(const k of [-1,1]){
    leaf(u+k*.897,.801,1.901,1.779,2.492,true);
    b(u+k*1.807,.806,1.991,.072,3.488,.061,'#a59982');
   }
   b(u,3.27,1.969,3.97,.058,.174,'#baa581');
   b(u,3.297,1.961,.06,.994,.052,'#a09c8a');
   ['#1f8482','#bfa334','#ae4941'].forEach((c,i)=>panel(u,1.872+i*.105,2.035,3.606,.078,c));
  }
  // The columns, not the entire forecourt, stop pedestrians.
  for(const k of [-1,1]){
   solid(x+k*7.69,Z-1.62,2.28,3.013);
   solid(x+k*9.31,Z-2.02,.93,4.093);
   solid(x+k*2.152,Z-2.293,.465,.62);
  }
  solid(x,Z-.924,13.31,1.85);
 }
 // North and south of the axial plaza, the doors of I and II face each
 // other. The first hall is still plan-only. Do not copy a historic facade
 // onto that building or suggest that a schematic slope is a surveyed ramp.
 function schoolFronts(t){
  const {B,F,M,pave,shrub,beam}=t;
  const {b,p,panel,stair,leaf,slope}=section(t,83,-63.5,1);
  // Walk from the main path and bend out to the wider landing.
  pave(83,-57.21,19.71,12.65,'#b4afa0',.029);
  for(const s of [-1,1]){
   pave(83+s*8.293,-57.92,.279,10.92,'#767262',.032);
   b(s*6.777,.031,.333,.476,3.217,.724,'#a7957f',STONE);
   b(s*6.777,3.204,1.02,.47,.151,2.29,'#ad9b80',STONE);
   b(s*6.798,.038,1.86,.221,.711,2.196,'#9c8d79',STONE);
   b(s*6.798,.747,1.86,.26,.071,2.25,'#cebc9e');
  }
  stair(0,.46,.032,13.97,3,.371,1.951,'#a19c8e');
  b(0,3.195,.967,14.171,.189,2.377,'#ac9a82',STONE);
  b(0,3.351,.987,14.211,.079,2.412,'#decbb0');
  panel(0,2.939,.427,13.309,.098,'#796e5e');
  for(let i=-2;i<=2;i++){
   leaf(i*2.524,.471,.388,2.36,2.458);
   for(const s of [-1,1])b(i*2.524+s*1.219,.447,.468,.069,2.502,.135,'#6c6759');
  }
  b(-7.468,.029,1.041,1.388,.424,2.078,'#b7b1a2',GRANITE);
  deck(83-7.468,-63.5+1.041,1.388,2.078,.453);
  slope(-7.494,2.072,.45,7.65,.036,1.337,'#b5ada0');
  // A second, bluer grey asphalt apron, like the photograph at Hall II.
  M(27,()=>{
   F(83,.025,53.43,8.012,14.21,'#888783');
   F(83,.029,69.277,31.813,14.771,'#85847f');
   F(83,.028,61.53,13.628,1.32,'#85847f');
  });
  const bend=(u,v)=>[83+u,.028,59.69+v];
  // Two low, rounded tree beds; keep a four-metre clear walk on either side.
  for(const s of [-1,1]){
   const skin=(u,v)=>bend(s*u,v);
   for(let i=0;i<6;i++){
    const at=j=>skin(6.31-2.31*cos(j*PI/12),2.31*sin(j*PI/12));
    const a=at(i),b=at(i+1);
    M(27,()=>t.T(skin(3.99,2.366),a,b,'#888783'));
    beam(a[0],a[2],b[0],b[2],.021,.113,.179,'#b6afa2');
   }
   B(83+s*4.096,.015,53.046,.199,.113,13.321,'#bcb8ae');
   B(83+s*11.24,.017,61.942,9.816,.133,.19,'#c2b9af');
   B(83+s*15.899,.021,69.218,.192,.117,14.597,'#bcb2a0');
   for(let j=0;j<6;j++)shrub(83+s*(6.78+1.294*j),60.935,.691,.021,.482+j%2*.16,j%2?'#576d42':'#657241',j);
  }
  cycleCourt(t,70.171,69.553,-1);
  // Small cut-outs for the trees at each corner of the Hall II entrance.
  for(const [x,z] of [[72.84,71.977],[96.141,68.974]]){
   B(x,.026,z,1.23,.075,1.302,'#706d60');
   F(x,.106,z,1.083,1.184,'#564531');
   for(let j=-4;j<=4;j++){
    if(abs(j)<2)continue;
    F(x+j*.112,.108,z,.061,1.131,'#393c33');
   }
   solid(x,z,.33,.33);
  }
  // Keep the additional detail off the navigation graph. The drive and
  // walk code already handle the building envelopes.
 }
 // School VI photo 1065: clay-coloured tiles, a triangular end wall, three
 // deep central bays above the red-brown stone entrance and the wide stair.
 // This is the south entrance. The returns behind the tree line are inferred.
 function teachingIV(bld,t){
  const {N,S,Q,T,M}=t,{x,z,d,w}=bld;
  const {p,b,panel,span,stair,leaf}=section(t,x,z+d*.5,1);
  const shell='#cda98f',facing='#cbab97',base='#858781',grout='#8b7364';
  const eave=14.71,apex=17.78,side=5.79;
  b(0,0,-d*.5-.88,w,eave,d-1.76,shell,26);
  b(0,.022,-1.77,w,2.02,.25,base,16);
  b(0,2.034,-1.683,w,.163,.21,'#a69989');
  // Long pitched roof and clay caps, with a separate perpendicular ridge
  // above the middle rather than pasted triangles on a flat parapet.
  const roof='#9c5544',edging='#67554c';
  const top=(u,y,v)=>p(u,y,v);
  for(const sign of [-1,1]){
   const tip=-d*.54+sign*d*.513;
   Q(top(-w/2,eave,tip),top(w/2,eave,tip),top(w/2,apex-.64,-d*.54),top(-w/2,apex-.64,-d*.54),roof,sign>0?1:.79);
   b(0,eave-.12,tip,w+.07,.234,.21,edging);
   for(let j=0;j<6;j++){
    const a=(j+.04)/6,v=tip+(-d*.54-tip)*a;
    b(0,eave+a*(apex-eave-.64),v,w,.05,.08,'#a5634e');
   }
  }
  b(0,apex-.7,-d*.54,w,.11,.183,'#734739');
  b(0,0,-.859,side*2,eave,1.889,facing,16);
  M(16,()=>T(p(-side,eave,.084),p(side,eave,.084),p(0,apex,.084),facing));
  for(const k of [-1,1]){
   const u=k*(side+.363);
   Q(p(0,apex+.135,.56),p(u,eave+.02,.56),p(u,eave+.02,-d*.54),p(0,apex+.135,-d*.54),roof,k===1?.92:1.06);
   span(0,apex+.125,.56,u,eave+.016,.56,.194,.23,'#635748');
   span(0,apex-.04,.49,u,eave-.112,.49,.074,.19,'#b2ad9f');
   b(k*(side-.047),.02,.092,.112,eave-.01,.157,'#575851');
   b(k*(side-.047),.02,.134,.052,eave-.01,.093,'#9b9382');
   b(k*(side-.03),.04,-.744,.12,eave-.18,1.53,'#b99380');
  }
  // Narrow mullions, deeply set blue-green panes and stone drips.
  function win(u,y,v,width,h,seed,center=false){
   panel(u,y-.048,v+.008,width+.142,h+.138,'#655b4e');
   const c=S('#455f69',.84+.37*N(seed,y));
   panel(u,y,v+.019,width,h,c,center?.91:1,GLASS);
   for(const dx of [-.5,.5])panel(u+dx*width,y,v+.048,.057,h,'#c2bfb3');
   panel(u,y,v+.063,.052,h*.78,'#a0a299');
   panel(u,y+h*.765,v+.064,width,.068,'#c2c4b8');
   panel(u,y+h-.056,v+.059,width,.055,'#b4b19f');
   b(u,y-.101,v+.074,width+.21,.087,.206,'#b4a591');
   if(N(seed+9,y)>.71)panel(u+width*.3,y+.03,v+.042,width*.32,h*.7,'#637576');
   if(N(seed+5,y)<.28&&!center){
    b(u+width*.61,y-.415,v+.138,.58,.49,.41,'#acaea8');
    panel(u+width*.61,y-.344,v+.35,.41,.344,'#606862');
    for(let j=0;j<4;j++)panel(u+width*.61,y-.288+j*.076,v+.355,.42,.026,'#aaa99e');
   }
  }
  const rear=section(t,x,z-d*.5,-1);
  for(let i=0;i<4;i++){
   const y=1.16+i*3.56;
   for(const k of [-1,1]){
    for(let j=0;j<12;j++){
     const u=k*(7.22+j*3.096);
     win(u,y,-1.76,1.89,1.955,j*3+13*k);
     rear.panel(-u,y-.04,.023,2.02,2.06,'#8c7c70');
     rear.panel(-u,y,.043,1.87,1.948,S('#526b77',.84+.23*N(26+j,y)),1,GLASS);
     rear.panel(-u,y,.069,.054,1.948,'#bdbeb2');
     rear.panel(-u,y+1.454,.073,1.87,.057,'#bdbeb2');
    }
    if(i)win(k*4.27,y,.088,1.494,1.94,k);
    else win(k*5.09,y,.086,1.055,1.91,k+13);
   }
  }
  // Three dark, narrow shafts framed by four projecting masonry ribs.
  b(0,4.67,.16,5.79,8.85,.299,'#be9c89',16);
  for(let i=-1;i<=1;i++){
   const u=i*1.678;
   for(let j=0;j<3;j++){
    const y=4.93+j*3.17;
    win(u,y,.316,1.047,1.88,12+i,true);
    if((i===-1&&j===2)||(i===1&&j===1)){
     b(u+.228,y-.733,.535,.445,.641,.378,'#b4b4a4');
     panel(u+.228,y-.65,.735,.367,.448,'#8a9292');
     for(let k=0;k<7;k++)panel(u+.228,y-.65+k*.065,.736,.367,.023,'#c5c3b9');
    }
   }
  }
  for(let j=0;j<4;j++){
   const u=(j-1.5)*1.678;
   b(u,4.81,.425,.61,8.90,.353,'#d9b697',16);
   panel(u-.227,4.81,.608,.115,8.9,'#cbaa93');
  }
  b(0,13.685,.35,5.68,.44,.505,'#d1ae8d',16);
  // The central doorway is recessed; leave the landing in stone grey.
  const red='#8e4f3c';
  for(const k of [-1,1]){
   b(k*3.358,.045,.173,2.521,4.72,.389,red,16);
   for(const h of [.995,3.905])panel(k*3.358,h,.371,2.526,.158,'#623526');
   for(let j=0;j<3;j++){
    const u=k*(j===0?3.715:3.366+(j-1)*.677),y=j===0?2.746:2.27;
    b(u,y,.4,.637,.387,.066,'#b59554',STEEL);
    for(let n=0;n<3;n++)panel(u,y+.088+n*.066,.438,n===2?.279:.466,.022,'#675334');
   }
  }
  b(0,3.945,.19,9.246,.944,.426,'#844534',16);
  b(0,4.856,.201,9.315,.083,.463,'#6b3b31');
  for(const k of [-1.5,-.5,.5,1.5])b(k*1.865,.454,.162,.55,3.546,.425,red,16);
  for(let i=-1;i<=1;i++){
   const u=i*1.865;
   leaf(u,.614,.103,1.347,2.365,true,i===0);
   panel(u,3.04,.21,1.38,.604,'#274448',.81,GLASS);
   b(u,3.686,.256,1.38,.196,.169,'#6e3829');
  }
  stair(0,.612,-.092,8.23,5,.337,1.28,'#969188');
  for(const k of [-1,1])b(k*4.225,.04,1.083,.174,.53,2.268,'#89887e');
 }
 // VI 1064 is an oblique photograph. The cylindrical stair volume, eight
 // belts of glazing, steel crown, fins and west wing openings are observable;
 // the middle door and the return elevations are shortened reconstructions.
 function teachingIII(bld,t){
  const {N,Q,S,T,M}=t,{x,z,h,d,w}=bld;
  const {p,b,panel,span,stair,leaf,slope}=section(t,x,z-d*.5,-1);
  const ivory='#d2d1c7',grey='#b4bcbc',edge='#d4d8d0',blue='#356385';
  const height=29.17,step=3.565,start=-3.58;
  b(0,.026,(start-d)*.5,w,height,d+start,ivory);
  b(0,height,(start-d)*.5,w+.424,.211,d+start+.52,'#b6baaf');
  b(0,.036,start+.07,w,.65,.228,'#989c95');
  // Recessed paired windows on the long wings and across the rear.
  const back=section(t,x,z+d*.5,1);
  function facade(e,left,right,v,bays,stack,rear=false){
   const unit=(right-left)/bays;
   for(let i=0;i<bays;i++){
    const u=left+(i+.5)*unit;
    for(let j=0;j<stack;j++){
     const y=.924+step*j,H=j===0?2.17:2.08,dw=unit*(rear?.686:.752);
     e.panel(u,y-.06,v+.018,dw+.17,H+.154,'#404942');
     e.panel(u,y,v+.057,dw,H,S('#526775',.76+.25*N(i,j+u)),1,GLASS);
     e.panel(u,y,v+.074,.041,H,'#a9b2ac');
     e.panel(u,y+H*.75,v+.082,dw,.044,'#b5bbb4');
     if(!rear){
      e.panel(u+dw*.30,y,v+.075,.044,H,'#a2b0b0');
      e.panel(u-dw*.30,y,v+.075,.044,H,'#9eaaa7');
      e.b(u,y-.136,v+.118,dw+.231,.117,.268,'#a6aeaa');
     }
    }
   }
  }
  facade({panel,b},-58.3,-17.15,start,10,8);
  facade({panel,b},19.18,58.68,start,10,8);
  facade(back,-58.6,58.6,.0,30,8,true);
  for(const k of [-1,1]){
   // The oblique camera at the street corner sees the end wall as well.
   const side=x+k*w*.5,dx=k;
   function sidePanel(a,y,v,W,H,c){
    const at=(e,h)=>[side+dx*v,h,z+a+e*W];
    Q(at(-.5,y),at(.5,y),at(.5,y+H),at(-.5,y+H),c,.9,[dx,0,0]);
   }
   for(let i=0;i<7;i++)for(let j=0;j<8;j++){
    const a=-13.54+i*4.886,y=.82+step*j;
    M(GLASS,()=>sidePanel(a,y,.046,3.31,2.18,'#49637b'));
    sidePanel(a,y,.075,.064,2.19,'#a2aba5');sidePanel(a,y+1.42,.062,3.31,.061,'#bdc1bb');
   }
  }
  // One 126-degree glazed drum with convex reveals. The continuous ledge
  // turns with the facade; the steel glazing bars are not planar stickers.
  const R=9.211,U=-9.405,V=-9.016,div=22;
  const ax=.958,at=(j,y,off=0)=>p(U+(R+off)*sin((j/div-.5)*ax*2),y,V+(R+off)*cos((j/div-.5)*ax*2));
  for(let j=0;j<div;j++){
   const light=.94+.119*cos((j/div-.5)*2.3+.84);
   const band=(a,b,c,k=0,l=light)=>Q(at(j,a,k),at(j+1,a,k),at(j+1,b,k),at(j,b,k),c,l);
   for(let i=0;i<8;i++){
    const bottom=i*step,lower=bottom+(i===0?.44:.288),H=i===0?2.83:1.539,upper=lower+H;
    const top=bottom+step+.027;
    band(bottom,lower,'#c2b89e',.087);
    M(GLASS,()=>band(lower,upper,S('#86a6b4',.92+.128*N(i,.87*j)),0));
    band(upper,top,'#d2bfa2',.087);
    band(upper,upper+.097,'#977f6a',.099);
    band(top-.08,top,'#f3dec1',.113);
    Q(at(j,lower,.045),at(j+.06,lower,.045),at(j+.06,upper,.045),at(j,upper,.045),'#b2bcb8',light);
    if(i<5||j%2)band(lower+H*.67,lower+H*.67+.056,'#a4b2b3',.042);
    if(j%2!==0)band(lower+.123,lower+.168,'#55686c',.07);
    if(N(i+1,j)>.73)band(lower+.18,lower+H*.631,'#a7afa7',.026,.81);
   }
   band(28.52,29.102,'#ddd0b1',.112);
   band(29.11,29.305,'#364651',.233);
   T(at(j,29.27,.246),at(j+1,29.27,.246),p(U,29.27,V),'#697278',.76);
   // Crown: repeated blue-grey triangular trusses under the canopy.
   const rim=(J,y,r)=>at(J,y,r);
   Q(rim(j,29.22,.347),rim(j+1,29.22,.347),rim(j+1,30.78,1.517),rim(j,30.78,1.517),'#6a879e',.8+.18*N(j,4));
   Q(rim(j,30.73,1.55),rim(j+1,30.73,1.55),rim(j+1,30.96,1.55),rim(j,30.96,1.55),'#3a5264');
   Q(rim(j,29.2,.39),rim(j+.133,29.2,.39),rim(j+.133,30.845,1.55),rim(j,30.845,1.55),'#2d414d');
   if(j%2===0)Q(rim(j,29.254,.408),rim(j+.129,29.254,.408),rim(j+2,30.864,1.612),rim(j+1.865,30.864,1.612),'#304553');
  }
  // Blue window stack and deep cooling fins to the right of the drum.
  b(3.96,0,-2.346,11.41,29.51,2.56,grey);
  for(let j=1;j<8;j++){
   const y=.257+step*j;
   for(let i=0;i<6;i++){
    const u=-.767+i*1.851,H=step-.355;
    panel(u,y,-1.039,1.807,H,S(blue,.754+.301*N(i,j)),1,GLASS);
    panel(u,y,-1.02,.033,H,'#b0b6b0');
    panel(u,y+H*.714,-.989,1.811,.05,'#91aab1');
   }
   b(3.914,y-.34,-.371,11.49,.38,1.82,grey);
   b(3.914,y-.364,.545,11.53,.109,.086,edge);
  }
  for(const u of [-1.455,3.899,9.175])b(u,.0,-.411,.526,29.39,2.01,'#c6cfd5');
  b(4.032,28.86,-.446,12.05,.493,2.48,edge);
  b(4.154,29.353,-.46,12.24,.19,2.58,'#647179');
  b(14.162,.045,-1.906,9.552,29.83,3.636,'#d6d7d2');
  b(14.142,29.885,-1.89,9.813,.23,3.979,'#9b9c96');
  for(let j=0;j<8;j++){
   const y=.76+j*step;
   for(let r=0;r<3;r++)for(let k=0;k<3;k++)
    panel(10.74+k*.537,y+r*.536,-.051,.377,.376,'#5d737d');
   for(let k=0;k<5;k++){
    const u=13.662+k*.978;
    panel(u,y,-.059,.637,2.27,'#526978',1,GLASS);
    b(u+.268,y,-.006,.065,2.35,.167,'#c4b084');
    b(u,y+2.266,.052,.702,.072,.318,'#c7ab84');
   }
  }
  // Ground-level porch and a shallow service return kept outside the avenue.
  for(let k=-1;k<=2;k++)leaf(k*2.048+1.12,.456,-.669,1.884,2.425);
  b(2.63,3.124,.625,13.771,.254,3.931,'#979d9a');
  b(2.63,3.36,.615,14.076,.254,4.058,'#c4c7c0');
  b(2.63,3.608,.615,14.132,.081,4.135,'#65777b');
  for(const k of [-1,1])b(2.646+k*6.17,.417,.102,.351,2.756,1.614,'#b1b9b8');
  stair(2.52,.452,-.731,13.85,3,.36,2.564);
  slope(-4.964,-.69,.449,4.35,.043,1.456,'#b6b3a7');
  for(let i=0;i<5;i++)b(-1.964+i*2.07,3.098,1.55,1.49,.045,.179,'#f5efd8');
 }
 // VI 1065: two small parking groups beside, not over, the entry steps.
 // Close details are only compiled for the short approach in Canvas.
 function cycleCourt(t,x,z,side){
  const {B,Q,T,M,N,pave,beam}=t;
  pave(x,z,5.08,2.59,'#9e978b',.033);
  const tones=['#4c575a','#624037','#a4aba1','#293638','#797d79','#77483b'];
  function assemble(){
   for(let j=-2;j<=2;j++){
    const X=x+j*.961,Z=z+N(j,side)*.33-.16,tone=tones[(j+4+side)%6];
    const a=side*.37+.18*N(j,6),u=sin(a),v=cos(a);
    const p=(s,y,n)=>[X+u*n+v*s,y,Z+v*n-u*s];
    for(const k of [-1,1]){
     const tire=(i,r)=>p(0,.291+sin(i*TAU/12)*r,k*.621+cos(i*TAU/12)*r);
     for(let i=0;i<12;i++)Q(tire(i,.247),tire(i+1,.247),tire(i+1,.156),tire(i,.156),'#333a3b');
     for(let i=0;i<6;i++)T(tire(i*2,.157),tire(i*2+.33,.157),p(0,.291,k*.621),'#909697');
     B(...p(0,.241,k*.609),.129,.299,.078,'#717972');
    }
    const beamAt=(i,n,j,d,y,h,w,c)=>{
     const [X,,Z]=p(i,y,n),[xx,,zz]=p(j,y,d);
     beam(X,Z,xx,zz,y,h,w,c);
    };
    beamAt(0,-.7,0,.61,.341,.121,.322,tone);
    beamAt(0,-.633,0,-.139,.449,.227,.345,tone);
    beamAt(0,-.754,0,-.096,.663,.117,.365,'#2a3034');
    B(...p(0,.381,.533),.237,.537,.209,tone);
    B(...p(0,.831,.592),.107,.331,.098,'#383b3a');
    beamAt(-.342,.583,.342,.583,1.11,.051,.063,'#343838');
    beamAt(-.137,.517,.137,.517,.993,.118,.18,'#c3c8b7');
   }
  }
  if(t.distanceBand)t.distanceBand({max:33},assemble);else assemble();
  solid(x,z,4.817,1.79);
 }
 function limewash(t){
  // Reuse the trunk profile rather than placing white cuboids over the bark.
  const {N,Q}=t;
  const rows=window.CAMPUSES?.haidian?.trees||[];
  rows.forEach(({x,z,s,tint,lectureTree},i)=>{
   if(!lectureTree)return;
   const r=.15*s*(tint?.718:1),a=[],b=[];
   for(let j=0;j<7;j++){
    const u=j*6.283/7,dx=(r+.008)*(.87+N(i,j)*.29)*cos(u),dz=(r+.008)*(.87+N(j,i)*.29)*sin(u);
    const h=1.12+.068*N(i,3)+.035*N(i,j),p=h/(2.75*s);
    a.push([x+dx,.049,z+dz]);
    b.push([x+dx*(1-.37*p)+.11*s*p,h,z+dz*(1-.36*p)-.09*s*p]);
   }
   for(let j=0;j<7;j++){
    const k=(j+1)%7;
    Q(a[j],a[k],b[k],b[j],'#cdcfc0',.84+.28*N(j,i));
   }
  });
 }
 function lectureLight(t,x,z,s){
  const {B,Q}=t;
  B(x,.008,z,.21,.24,.23,'#70716b');
  B(x,.236,z,.079,3.119,.084,'#6f7773');
  const p=(u,h,v)=>[x+u*s,h,z+v];
  const f=(k,l,v)=>p(.212+k*.354,l?3.627:3.165,v*(l?.284:.231));
  for(const j of [-1,1]){
   Q(f(j,0,-1),f(j,0,1),f(j,1,1),f(j,1,-1),'#bab6a7');
   Q(f(-1,0,j),f(1,0,j),f(1,1,j),f(-1,1,j),'#d6ccb2');
  }
  Q(f(-1,0,-1),f(1,0,-1),f(1,0,1),f(-1,0,1),'#f0e3bb');
  Q(f(-1,1,-1),f(1,1,-1),f(1,1,1),f(-1,1,1),'#a9a799');
  solid(x,z,.187,.176);
 }
 function teachingGarden(t,three){
  const {B,F,pave,shrub,lamp,N,S}=t, sign=three?1:-1, end=three?69.5:83.5, street=three?43:51;
  // The final two courts and their flanking planted raised margins.
  pave(-83,sign*(end+street)*.5,11,end-street+1.17,'#cec4af',.025);
  pave(-83,sign*(end-4.65),30,9.3,'#c9bdad',.026);
  for(const s of [-1,1]){
   const a=-83+s*5.3;
   F(a,.031,sign*(end+street)*.5,.23,end-street,'#7b756b');
   F(a-s*.29,.031,sign*(end+street)*.5,.068,end-street,'#837b70');
   for(let j=0;j<9;j++){
    const x=-83+s*(11.92+j*2.92),za=sign*(end-2.42);
    if(!three&&j>7)continue;
    shrub(x,za,1.74,.095,1.28+N(x,j)*.74,j%3?'#526340':'#5d6f37',j);
    shrub(x+.31,za-2.15*sign,1.17,.06,.72+N(x,j)*.41,j%4?'#7b882d':'#794743',j+2);
   }
   for(let j=0;three&&j<4;j++){
    const center=street+5.81+j*(end-street-13.6)/4,w=three?3.18:4.27,near=sign*center;
    const x=-83+s*8.52;
    B(x,.035,near,5.04,.21,w-.045,'#898677');
    B(x,.245,near,5.2,.116,w-.02,'#cec5b0');
    B(x,.36,near,4.87,.067,w-.26,'#554c39');
    for(let k=-1;k<=1;k++)shrub(x+k*1.46,near,1.18,.42,.69+N(x,j+k)*.61,j%2?'#55713a':'#677f31',k+j);
    solid(x,near,4.97,w-.14);
   }
   for(const k of [street+4,end-9.48]){
    if(three)lamp(-83+s*5.77,k*sign,4.21);
    else lectureLight(t,-83+s*5.32,k*sign,-s);
   }
   // The dark, uninterrupted band either side of the crossing is asphalt.
   pave(-83+s*12,street*sign,15,6.58,'#777973',.024);
   for(let i=0;i<8;i++)F(-83+s*(i+.5)*.91,.039,street*sign,.45,4.71,'#e3decf');
   if(!three)cycleCourt(t,-83+s*5.661,-79.466,s);
  }
  F(-83,.0265,street*sign,18,6.65,'#747777');
  for(let i=0;i<14;i++){
   F(-83,.035,sign*(end-5-i*1.16),10.31,i%4?.029:.089,i%4?'#b0a893':'#948875');
  }
 }
 function libraryCourt(t){
  const {B,Q,T,F,M,N,S,pave,shrub,lamp,bulbs}=t, x=76.5,z=-184.15;
  // Match the three west-facing slabs in library-structure.js:haidian.
  const lib=window.CAMPUSES?.haidian?.buildings?.find(b=>b.name==='图书馆');
  if(lib)for(let j=0;j<3;j++)deck(lib.x-lib.w*.5-1.92-j*.25,lib.z,4.85+j*.5,10.12+.35*j,.42-j*.125);
  pave(67.72,-190,40.14,43.3,'#bbb5aa');
  // The shared approach from the avenue runs into both courts.
  pave(41.94,-158,69.77,6.04,'#c2b7a4',.019);
  pave(48.62,-165.04,49.32,15.97,'#c2b7a4',.019);
  for(const s of [-1,1])pave(15.54,-158+s*2.73,16.91,.19,'#837964',.023);
  // VI 1061: changing scale of the approach, raised stone threshold and
  // planting at either side; keep a clear walk to the central portico.
  for(const s of [-1,1]){
   const u=-190+s*8.56;
   pave(70.14,u,35.3,.31,'#77756f',.032);
   pave(70.14,u+s*.42,35.3,.055,'#88867e',.033);
   for(const k of [0,1]){
    const a=55.9+19.72*k,v=u+s*8.25;
    B(a,.03,v,13.47,.22,11.49,'#928677');B(a,.25,v,13.64,.102,11.63,'#d2cabc');
    M(1,()=>F(a,.355,v,13.27,11.16,'#708548'));
    solid(a,v,13.3,11.23);
    for(let j=0;j<11;j++){
     const m=a+(j-5)*1.12,p=v-4.35*s;
     shrub(m,p,.81,.34,.75+N(m,p)*.57,j%3?'#556d3b':'#7b8136',j+2);
     if(j%2===0)bulbs(m,p-.69*s,1.23,.54,23,j%3?'#e493ae':'#e9c2cd',.74);
    }
    for(let j=0;j<4;j++)shrub(a+(j-1.5)*2.31,v+1.39*s,2,.32,1.59+.88*N(v,j),j%2?'#415939':'#65723c',j);
    lamp(a+(k===0?-5.46:5.68),v-s*6.3);
   }
  }
  // The seven independent tubular stems are not seven detached totems.
  // Their stainless ribbons rise together and part around a gold sphere.
  // Sources: BUPT Alumni (2018, 2), p.2 and VI 1061. Curves are inferred.
  solid(x,z,3.16,3.34);
  for(const side of [-1,1])for(const n of [1.31,3.54])solid(85.16,-190+side*n,.51,.51);
  for(let j=0;j<3;j++){
   const w=3.22-.31*j;
   B(x,.041+j*.127,z,w,.132,w,'#a39983'); B(x,.17+j*.127,z,w+.027,.024,w+.027,'#d4cfc6');
  }
  B(x,.454,z,1.65,.43,1.66,'#575e5a');B(x,.888,z,1.73,.059,1.73,'#c8cac0');
  for(let j=0;j<7;j++){
   const a=(j-3)/3,dx=.34*sin(a*2.12),dz=.384*a;
   const path=u=>{
    const peak=max(0,u-.43)/.57;
    return [x+dx*(1+1.05*peak)+.21*a,u*5.17+.94+.74*peak*(1-abs(a)),z+dz+sin(peak*PI)*(.58+.17*a)-peak*peak*1.57];
   };
   const point=(u,r)=>{const [X,Y,Z]=path(u),k=.061+u*.018;return [X+k*cos(r),Y,Z+k*sin(r)]};
   M(STEEL,()=>{
    for(let i=0;i<14;i++){
     const u=i/14,v=(i+1)/14;
     for(let k=0;k<7;k++){
      const ra=TAU*k/7,rb=TAU*(k+1)/7;
      Q(point(u,ra),point(u,rb),point(v,rb),point(v,ra),'#a6b6b9',.82+.32*sin(ra-.77)+.12*a);
     }
     if(i>5&&j!==3){
      const margin=([u,y,v],w)=>[u-.035,y+.27*w,v+w*(a>0?1:-1)*.38];
      Q(path(u),path(v),margin(path(v),v),margin(path(u),u),'#a7b1af',.88+.32*sin(i*.79+j));
     }
    }
   });
  }
  const sphere=(i,j)=>[x-.394+.447*cos(TAU*i/18)*sin(PI*j/10),4.689+.447*cos(PI*j/10),z-.795+.447*sin(TAU*i/18)*sin(PI*j/10)];
  M(25,()=>{for(let i=0;i<18;i++)for(let j=0;j<10;j++)Q(sphere(i,j),sphere(i+1,j),sphere(i+1,j+1),sphere(i,j+1),'#d79c2c',.89+.26*cos(j*PI/10)+.27*cos(i*TAU/18-PI))});
  // Folded metal plates meet at the upper fork of the sculpture.
  M(STEEL,()=>{for(const k of [-1,1]){
   const a=[x,5.68,z-.75],b=[x,6.85,z-1.66],c=[x+1.26*k,7.21,z-2.29],d=[x+.50*k,6.32,z-1.52];
   T(a,b,d,'#899998',.95);T(d,c,b,'#d6dedd');T(c,d,[x+1.01*k,6.72,z-2.27],'#96a6a5');
  }});
  // Joints cross the approach only. Avoid the former uniform checkerboard.
  for(let k=0;k<7;k++)pave(53.25+k*4.45,-190,.104,16.84,'#968e80',.035);
 }

 // VI 1068. A slatted open tower carries square clock faces; a rough
 // granite wall continues as a run of low tilted tablets. The photograph
 // does not determine the full plan, precise count or inscription text.
 function timeGarden(t){
  const {B,Q,T,F,M,N,S,shrub,pave}=t;
  const X=27.964,Z=-185.146,r=.746,H=6.947;
  pave(33.19,-175.427,30.875,31.92,'#bbb3a5',.031);
  pave(31.52,-188.599,50.115,3.283,'#c8bfae',.036);
  for(let i=-2;i<=2;i++){
   pave(34.34+i*5.619,-174.115,.086,23.323,'#a09a8d',.032);
  }
  // Pebble strip and curb below the tablets, open to the west and east.
  B(38.386,.032,-185.573,15.991,.077,2.226,'#c5ae95');
  M(GRANITE,()=>B(38.386,.042,-184.468,16.057,.12,.18,'#a49784'));
  for(let i=0;i<137;i++){
   const x=30.486+N(i,483)*15.681,z=-184.658-N(626,i)*.514;
   const a=.039+.061*N(i,92),c=S('#d2c1a5',.68+.459*N(64,i));
   T([x-a,.114,z-.026],[x-.01,.151,z+a*.67],[x+a,.118,z+.027],c);
  }
  // Maintain a band of grass towards the photographer, with the
  // pavement on the clock side. Slots through the curb are walkable.
  const stripX=38.386,stripZ=-182.583;
  M(1,()=>F(stripX,.052,stripZ,16.013,3.552,'#798b3d'));
  for(const u of [-8.057,8.057])B(stripX+u,.031,stripZ,.098,.061,3.633,'#b5aea1');
  B(stripX,.031,stripZ+1.82,16.193,.064,.124,'#c0bcb0');
  for(let i=0;i<192;i++){
   const x=stripX+(N(60,i)-.5)*15.976,z=stripZ+(N(i,225)-.5)*3.521;
   const h=.067+.074*N(111,i),u=.016+.039*N(i,46);
   T([x-u,.053,z],[x+u,.053,z+.018],[x+.012,h,z+.032],i%4?'#8f9e55':'#b3a854');
  }
  // Set the metal tower on a small stone pad, not bare asphalt.
  pave(X,Z,3.122,2.977,'#a39284',.047);
  B(X,.047,Z,1.716,.102,1.736,'#aca596');
  solid(X,Z,1.821,1.841);
  // Full-height steel rails and fine slats; the central shaft is recessed.
  for(const s of [-1,1])for(const q of [-1,1]){
   B(X+r*s,.109,Z+r*q,.105,H,.105,'#76848a');
   M(STEEL,()=>B(X+(r+.038)*s,.118,Z+(r+.038)*q,.049,H-.018,.049,'#c5ccc9'));
   B(X+(r+.012)*s,.116,Z+(r+.012)*q,.132,.226,.132,'#747871');
  }
  B(X,H+.08,Z,r*2+.174,.083,r*2+.174,'#757472');
  B(X,H+.159,Z,r*2+.24,.048,r*2+.24,'#c8c4b9');
  function face(s,side){
   const p=(u,y,v)=>side?[X-v*s,y,Z+u*s]:[X+u*s,y,Z+v*s];
   const n=side?[-s,0,0]:[0,0,s];
   const plate=(u,y,v,w,h,c,l=1)=>Q(p(u-w/2,y,v),p(u+w/2,y,v),p(u+w/2,y+h,v),p(u-w/2,y+h,v),c,l,n);
   // Opal internal shaft, diagonal tie rods and a white dial set on one
   // corner. Both orthogonal faces are visible in the campus news image.
   plate(0,.426,r-.227,1.044,5.997,'#bdcdca',.865);
   for(let j=0;j<4;j++){
    const y=.595+j*1.168;
    Q(p(-.583,y,r-.204),p(-.583,y+.047,r-.204),p(.583,y+1.062,r-.204),p(.583,y+1.015,r-.204),'#5d6567',.91,n);
   }
   M(STEEL,()=>{
    for(let i=0;i<59;i++){
     const y=.153+i*.1162;
     plate(0,y,r,r*2,.028,i%3?'#a4a8a8':'#a5adae');
     Q(p(-r,y+.025,r),p(r,y+.025,r),p(r,y+.031,r-.086),p(-r,y+.031,r-.086),'#d9d7cf',1.02,[0,1,0]);
    }
   });
   const y=5.568;
   function dial(width,d,c){
    Q(p(-width,y,r+d),p(0,y-width,r+d),p(width,y,r+d),p(0,y+width,r+d),c,1,n);
   }
   for(const k of [-1,1])for(const j of [-1,1])
    Q(p(0,y+j*.708,r),p(k*.728,y,r),p(k*.728,y,r+.134),p(0,y+j*.708,r+.134),'#576064',j===1?1.15:.79);
   dial(.741,.142,'#384147');
   dial(.709,.164,'#edeee9');
   function mark(u,v,a,w,len,k,j){
    const at=(i,h)=>p(u+sin(a)*h+cos(a)*w*i,y+v+cos(a)*h-sin(a)*w*i,r+.175+k);
    Q(at(-1,0),at(1,0),at(1,len),at(-1,len),j,.96,n);
   }
   for(let i=0;i<12;i++){
    const a=i*TAU/12,dist=i%3?.391:.467;
    mark(dist*sin(a),dist*cos(a),a,.033,i%3?.063:.128,.014,'#26343f');
   }
   mark(0,0,TAU*.192,.022,.402,.035,'#274568');
   mark(0,0,TAU*.273,.035,.252,.044,'#173865');
   plate(0,y-.046,r+.242,.087,.093,'#1c3346');
  }
  for(const s of [-1,1]){face(s,false);face(s,true)}
  // Short alternating blue and white low fence surrounds the clock.
  for(let i=-5;i<=5;i++){
   const u=X+i*.216;
   const c=i%2?'#467eb3':'#d7ddd7';
   B(u,.056,Z+1.093,.064,.379,.057,c);
   B(u,.43,Z+1.093,.051,.029,.052,c);
  }
  for(const h of [.15,.31])B(X,h,Z+1.084,2.174,.037,.049,'#607f90');
  solid(X,Z+1.091,2.181,.084);
  const z=-185.59,x=33.85;
  // A recessed, warm-grey core allows the mortar joints to read at
  // pedestrian distances. Each course has a different split end.
  B(x,.099,z,5.973,1.574,.625,'#8f8c84');
  for(let i=0;i<7;i++){
   const count=i%2?9:8;
   let left=-2.9865;
   for(let j=0;j<count;j++){
    const width=(i%2&&(j===0||j===8))?.3733:.7466;
    const depth=.676+.078*N(i,j),colour=S('#d7d0c1',.849+.17*N(j,i));
    const a=x+left+.012,r=x+left+width-.012,y=.107+i*.225,V=z+depth*.5;
    M(ROCK,()=>B((a+r)*.5,y,z,r-a,.204,depth,colour));
    Q([a,y,V],[r,y,V],[r,y+.017,V+.002],[a,y+.017,V+.002],'#a8a092');
    Q([a,y+.204,V],[r,y+.204,V],[r-.009,y+.214,V-.029],[a+.009,y+.214,V-.029],'#ede4d8');
    left+=width;
   }
  }
  B(x,1.687,z,6.028,.058,.756,'#ebe2d0');
  B(x-2.17,1.457,z+.378,1.223,.131,.031,'#a58a74');
  solid(x,z,6.071,.765);
  B(41.643,.108,z,9.712,.461,.564,'#b8b0a5');
  B(41.643,.566,z,9.764,.078,.61,'#cecac1');
  for(let i=0;i<6;i++){
   const u=37.809+i*1.535;
   B(u,.105,z+.101,.796,.741,.651,'#757674');
   for(let j=0;j<3;j++){
    const h=.767+.129*j;
    B(u,h,z+.091,.886,.104,.717,'#98988f');
    B(u,h-.018,z+.071,.849,.022,.695,'#656562');
   }
   const v=(a,d)=>[u+a*.887,1.097+.412*d,z+.473-.592*d];
   Q(v(-.5,0),v(.5,0),v(.5,1),v(-.5,1),'#b6b5ab',1.109);
   for(const s of [-.5,.5])T(v(s,0),v(s,1),[u+s*.887,1.097,z-.119],'#87867e');
   B(u,1.049,z-.139,.883,.447,.066,'#85847d');
  }
  solid(41.643,z+.071,9.8,.866);
  for(const u of [31.47,38.05,44.625]){
   B(u,.012,-183.357,.135,.51,.135,'#545558');
   B(u,.52,-183.357,.159,.198,.159,'#eee6c8');
   for(let j=0;j<4;j++)B(u,.527+.06*j,-183.357,.177,.026,.177,'#4c5252');
   B(u,.726,-183.357,.185,.043,.185,'#3c4344');
   solid(u,-183.357,.155,.155);
  }
  for(const s of [-1,1]){
   shrub(X+.913*s,Z-.704,.501,.053,.654,'#486735',s+.54);
   shrub(X+.828*s,Z+.468,.453,.056,.454,'#638037',s+.91);
  }
  // Same path to the east as the school photograph, with its narrow
  // grass margin and shallow granite seat along the rear of the tablets.
  for(const u of [24.37,29.51]){
   const q=u===24.37?16.93:9.75;
   M(1,()=>F(u,.051,-174.02,2.321,q,'#82a545'));
   B(u-1.195,.034,-174.02,.087,.063,q,'#c5bca7');
   B(u+1.195,.034,-174.02,.087,.063,q,'#c5bca7');
  }
  for(let i=0;i<5;i++){
   const x=37.18+i*1.965;
   B(x,.079,-186.147,1.712,.283,.432,'#8f938c');
   B(x,.357,-186.148,1.944,.126,.558,'#c5beb2');
   solid(x,-186.148,1.953,.571);
  }
  for(const k of [-1,1]){
   const U=33.64+k*12.182;
   M(1,()=>F(U,.052,-174.81,3.196,17.94,'#73894b'));
   for(let i=0;i<7;i++){
    const z=-181.67+i*2.112;
    shrub(U+k*.43,z,.953,.054,.466+.692*N(i,U),i%2?'#475f34':'#688243',i+k);
   }
  }
 }
 // A low, nearly flush perimeter (VI 1062). The alumni photo also
 // records a red floral display; keep it low and seasonal, not a broad
 // cream planter hiding the lower half of the actual stone.
 function flowerRing(t){
  const {Q,T,S,N,M}=t,x=-83,z=0,n=72;
  const floral=window.BuptSeasons?.current==='autumn';
  const p=(a,r,y)=>[x+r*.828*cos(a),y,z+r*sin(a)];
  for(let i=0;i<n;i++){
   const a=i*TAU/n,b=(i+.998)*TAU/n;
   const wall=(r,R,y,h,c)=>Q(p(a,r,y),p(b,r,y),p(b,R,h),p(a,R,h),c,.958+.035*cos(a-1)+.051*N(i,r));
   M(GRANITE,()=>{
    wall(.01,3.375,.033,.033,'#b6b0a4');
    wall(3.38,3.44,.039,.039,'#7c7b72');
    wall(3.44,4.21,.037,.037,floral?'#676c42':'#a49f95');
    wall(4.205,4.28,.04,.04,'#696b69');
    wall(4.28,4.597,.036,.036,'#a9a49c');
    wall(4.60,4.63,.039,.039,'#696963');
   });
   if(floral){
    wall(4.195,4.195,.041,.093,'#675043');
    wall(4.195,4.038,.093,.109,'#978275');
   }
  }
  if(!floral)return;
  for(let i=0;i<3;i++){
   const r=3.469+i*.219,count=127+13*i;
   for(let j=0;j<count;j++){
    const a=TAU*(j+N(i,j)*.73)/count,u=r-.088+.176*N(j,i),[X,,Z]=p(a,u,0);
    const h=.106+.097*N(i-2,j)-i*.012,k=.088+.042*N(j,i+4);
    const col=S(['#d8af4f','#c64635','#ad3628'][i],.83+.32*N(i+13,j));
    M(9,()=>T([X-k,.042,Z+k],[X+k,.039,Z-k],[X,h+.066,Z],'#647533',.79+.27*N(i,j)));
    T([X,h-.058,Z-k],[X+k,h+.064,Z],[X-.09,h+.052,Z+k],col,1.02);
    T([X-k,h,Z],[X,h+.065,Z-k],[X+k,h+.023,Z+k*.69],col,.91);
    T([X-k*.5,h+.042,Z-.012],[X+k*.25,h+.069,Z-.04],[X,h+.074,Z+k*.62],col,1.11);
   }
  }
 }

 // Tiered evergreen branchlets. A trunk remains visible under and through
 // the crown instead of being capped with the generic broadleaf cluster.
 function pine(t,x,z,s,seed){
  const {B,Q,T,N,S,M}=t;
  const top=10.36*s,k=(N(x,z)-.5)*.31,bark='#554734';
  const pt=(a,r,y)=>[x+k*y/top+r*cos(a),y,z-k*.48*y/top+r*sin(a)];
  const tone=seed%3?'#34513b':'#395a49';
  M(10,()=>{for(let j=0;j<8;j++){
   const a=TAU*j/8,b=TAU*(j+1)/8;
   Q(pt(a,.235*s,0),pt(b,.235*s,0),pt(b,.062*s,top*.78),pt(a,.062*s,top*.78),bark,.71+.27*cos(a-.77));
   if(x> -196&&abs(z)<10){
    const h=1.173+.02*N(j,seed),low=.242*s;
    Q(pt(a,low,.047),pt(b,low,.047),pt(b,low-h*.02,h),pt(a,low-h*.02,h),'#cdccc1',.855+.198*cos(a-.77));
   }
  }});
  // In software the far stand is a silhouette rather than every branchlet.
  const near=()=>M(NEEDLE,()=>{for(let row=0;row<8;row++){
   const alpha=row/8,y=top*(.195+alpha*.796),nr=row<6?9:6,rad=(1-alpha*.84)*s*(2.94-.38*abs(row-2)/4);
   for(let j=0;j<nr;j++){
    const a=TAU*(j+.67*N(row,seed))/nr+row*.91;
    const length=rad*(.67+.55*N(seed+row,j)),h=s*(.84+.48*N(j+1,seed-row));
    const c=S(tone,.82+.15*cos(a-1.4)+.36*alpha+.17*N(j+row,seed));
    const main=pt(a,length,y-.10*s+N(row+seed,j)*.69*s);
    const apex=pt(a,length*.24,min(y+1.28*h,top)),ankle=pt(a,.046,y+.32*h);
    const l=pt(a-2.77/nr,length*.63,y+.12*h),r=pt(a+2.77/nr,length*.67,y+.19*h);
    T(l,main,apex,c,1.04);T(main,r,apex,c,.98);T(l,main,ankle,c,.61);T(main,r,ankle,c,.64);
    for(const side of [-1,1]){
     const end=pt(a+side*1.95/nr,length*(.87+.26*N(j,side*row)),y+h*(.09+.58*N(j+seed,side)));
     const fork=pt(a+side*2.51/nr,length*.51,y+h*.74);
     T(main,fork,end,c,.98+.16*N(side+seed,j));
     if(row<5){
      const fine=pt(a+side*3.6/nr,length*(.77+.13*N(j+row,seed)),y+h*(.35+.29*N(seed,j)));
      T(fork,end,fine,c,.93+.16*N(seed+side,j));
     }
    }
   }
  }});
  if(!t.distanceBand)near(); else {
   t.distanceBand({max:55},near);
   t.distanceBand({min:53,far:true},()=>{
    for(let j=0;j<8;j++)for(let row=0;row<3;row++){
     const a=TAU*j/8,b=TAU*(j+1)/8,r=(2.46-.69*row)*s,y=s*(2.02+row*2.41);
     T(pt(a,r,y),pt(b,r,y),pt(a,0,min(top,y+4.88*s)),tone,.68+.21*cos(a-.36)+.11*row);
    }
   });
  }
  solid(x,z,.36*s,.36*s);
 }
 // The blue roadside sign (Admissions 1695) hangs on a narrow rectangular
 // iron frame. Its tiny landscape is drawn from primitives, not a photograph.
 // Graphic placeholders below the title do NOT encode live links.
 function codePost(t){
  const {B,Q,T}=t,x=-102.64,z=7.62,frame='#282d31',iron='#373939';
  const p=(u,y,v=0)=>[x+v,y,z-u];
  const box=(u,y,v,w,h,d,c)=>B(...p(u,y,v),d,h,w,c);
  const plate=(u,y,v,w,h,c)=>{
   Q(p(u-w/2,y,v),p(u+w/2,y,v),p(u+w/2,y+h,v),p(u-w/2,y+h,v),c,1,[1,0,0]);
  };
  const filament=(u,y,U,Y,d,v,c)=>{
   const n=d*.5/hypot(U-u,Y-y),dx=(Y-y)*n,dy=(u-U)*n;
   Q(p(u-dx,y-dy,v),p(u+dx,y+dy,v),p(U+dx,Y+dy,v),p(U-dx,Y-dy,v),c);
  };
  box(-.59,.014,0,.188,.046,.212,iron);
  box(-.59,.026,0,.102,1.97,.113,frame);
  box(-.052,1.857,0,1.013,.095,.102,frame);
  box(-.127,.122,0,.87,.093,.077,frame);
  for(const u of [-.268,.253])box(u,1.72,0,.033,.149,.034,frame);
  for(let i=0;i<9;i++){
   const a=.296+i*.169,s=i%2?1:-1;
   filament(-.529,a,-.40,a+.075,.021,0,iron);
   for(let j=0;j<7;j++){
    const b=TAU*j/7,k=b+TAU/7;
    filament(-.465+.056*cos(b),a+.043+.064*sin(b)*s,-.465+.056*cos(k),a+.043+.064*sin(k)*s,.015,.015,iron);
   }
  }
  box(0,.209,0,.765,1.567,.067,'#17223d');
  plate(0,.225,.035,.738,1.082,'#182877');
  plate(0,1.323,.035,.738,.431,'#75afcc');
  // A tiny avenue, central building and treeline framing a vanishing point.
  plate(0,1.442,.036,.142,.132,'#d7d3c7');
  for(let i=-2;i<=2;i++)plate(i*.027,1.444,.037,.018,.119,'#7b9fbf');
  plate(0,1.323,.038,.738,.149,'#395330');
  const gap=(k,i)=>p(k*(i?.037:.352),i?1.483:1.323,.039);
  Q(gap(-1,0),gap(1,0),gap(1,1),gap(-1,1),'#b7bbaf');
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const u=s*(.297-.043*i),r=.072-i*.008;
   const base=1.344+i*.021;
   plate(u,base,.04,r*.18,.173-i*.014,'#4b4d31');
   T(p(u-r,base+.139-i*.014,.041),p(u+r,base+.137-i*.014,.041),p(u,1.751-.037*i,.041),i%2?'#38502d':'#345739');
  }
  for(let i=0;i<5;i++)plate(0,1.331+i*.027,.04,.208-.037*i,.009,'#566465');
  write(Q,'摩斯码',.092,.118,(a,b,c)=>p(a+b,1.207+c,.041),'#f3f1e9');
  plate(0,1.112,.04,.197,.013,'#b9cadf');
  for(let i=0;i<8;i++){
   const w=i===7?.428:.62-(i===4?.095:0);
   plate((w-.62)*.5,1.012-i*.033,.041,w,i%4===0?.017:.012,i===0?'#d6e4e7':'#a4b5cc');
  }
  for(let i=0;i<18;i++){
   const a=TAU*i/18,b=TAU*(i+1)/18;
   filament(-.181+.091*cos(a),.437+.091*sin(a),-.181+.091*cos(b),.437+.091*sin(b),.012,.042,'#bcceca');
  }
  for(let i=0;i<3;i++)plate(-.181,.385+i*.029,.043,.106,.015,'#bec5cf');
  // A simple framed code motif, deliberately not a copy of the QR square.
  plate(.197,.352,.042,.178,.178,'#c4cfcf');
  plate(.197,.365,.043,.152,.152,'#354872');
  for(let i=-1;i<=1;i++){
   plate(.197+i*.045,.473,.044,.021,.021,'#bdcfcd');
   plate(.197,.407+i*.021,.044,.097,.009,'#bdcfcd');
  }
  solid(x,z,.17,1.1);
 }
 // The lantern sweeps up like a pair of open pages. On both broad
 // faces a segmented white lens tapers into the small circular reflectors.
 function wingLight(t,x,z){
  const {Q,T,B}=t,paint='#485255',lumen='#e7e5d8';
  const p=(u,y,v)=>[x+v,y,z-u];
  const body=[[.028,.09],[1.31,.08],[1.51,.099],[1.81,.139],[2.13,.154],[2.46,.14],[2.72,.087],[2.81,.066],[3.066,.23]];
  B(x,.013,z,.202,.058,.268,'#55584e');
  for(const k of [-1,1]){
   for(let i=1;i<body.length;i++){
    const [a,l]=body[i-1],[b,h]=body[i];
    Q(p(-k*l,a,k*.069),p(k*l,a,k*.069),p(k*h,b,k*.069),p(-k*h,b,k*.069),i===8?'#475451':paint);
    Q(p(k*l,a,-.069),p(k*l,a,.069),p(k*h,b,.069),p(k*h,b,-.069),'#69726b');
   }
   const lens=[.021,.052,.074,.086,.092,.086,.074,.052,.018];
   for(let i=0;i<8;i++){
    const a=1.49+i*.139,b=a+.122,l=lens[i],h=lens[i+1];
    Q(p(-l,a,k*.071),p(l,a,k*.071),p(h,b,k*.071),p(-h,b,k*.071),'#cbd2c9');
   }
   for(let i=0;i<5;i++){
    const y=.932+i*.113,r=.028-i*.003;
    for(let j=0;j<6;j++){
     const a=TAU*j/6,b=TAU*(j+1)/6;
     T(p(0,y,k*.073),p(r*cos(a),y+r*sin(a),k*.073),p(r*cos(b),y+r*sin(b),k*.073),lumen);
    }
   }
   const flap=(i,s,o)=>{
    const a=i/7,r=.047+.614*(a*.64+a*a*.36);
    return p(k*r,3.059+.419*(1-(1-a)**2.43)-o*(.094-.077*a),s*(.142+.085*sin(PI*a)));
   };
   for(let i=0;i<7;i++){
    for(const side of [-1,1])Q(flap(i,side,1),flap(i+1,side,1),flap(i+1,side,0),flap(i,side,0),'#d0cdbd');
    Q(flap(i,-1,0),flap(i,1,0),flap(i+1,1,0),flap(i+1,-1,0),'#f3f1e5');
    Q(flap(i,-1,1),flap(i,1,1),flap(i+1,1,1),flap(i+1,-1,1),'#f1ebcf');
   }
  }
  B(x,3.027,z,.315,.071,.217,'#d1cdbb');
  solid(x,z,.158,.21);
 }
 // HQ 1679 locates the labelling activity north of the motto stone.
 // Recreate only the paired plaque shapes, not an inferred species or QR.
 function treeLabel(t){
  const {B,Q,T,N}=t,rows=window.CAMPUSES?.haidian?.trees||[];
  const i=rows.findIndex(o=>o.z===-15&&o.x< -93&&o.x> -97);
  if(i<0)return;
  const {x,z,s,tint}=rows[i],r=.15*s*(tint?.718:1);
  const centre=z-.044,front=x+.148+r*(.87+N(i,0)*.29);
  const p=(u,y,v=0)=>[front+v,y,centre-u];
  const disc=(a,b,w,h,d,c)=>{
   for(let j=0;j<20;j++){
    const u=TAU*j/20,v=TAU*(j+1)/20;
    T(p(a,b,d),p(a+w*cos(u),b+h*sin(u),d),p(a+w*cos(v),b+h*sin(v),d),c);
   }
  };
  const tag=(u,y,w,h,d,c)=>{
   Q(p(u-w*.5,y,d),p(u+w*.5,y,d),p(u+w*.5,y+h,d),p(u-w*.5,y+h,d),c);
  };
  for(const y of [1.361,1.747]){
   B(front-.134,y-.027,centre,.268,.059,.069,'#57544b');
   const ring=(j,h)=>{
    const a=j%7*6.283/7,L=.147*s*(tint?.718:1);
    return [x+.04*y+L*(.87+N(i,j%7)*.29)*cos(a),y+h,z-.033*y+L*(.87+N(j%7,i)*.29)*sin(a)];
   };
   for(let j=0;j<7;j++)Q(ring(j,0),ring(j+1,0),ring(j+1,.013),ring(j,.013),'#9eaa9f');
  }
  disc(0,1.733,.179,.179,0,'#334a86');disc(0,1.733,.162,.162,.003,'#dfdfd3');
  tag(0,1.734,.13,.026,.004,'#4d6692');
  for(let i=0;i<2;i++)tag(0,1.66+i*.035,.192,.009,.005,'#8197a1');
  tag(0,1.287,.268,.159,0,'#cbd8d2');
  for(const k of [-1,1])disc(k*.134,1.366,.076,.08,.002,k<0?'#354f93':'#cbd8d2');
  for(let i=0;i<4;i++)tag(.047,1.327+i*.027,.211-i*.015,.011,.005,'#345486');
  tag(.034,1.294,.29,.02,.006,'#3c6289');
 }
 // VI 1060 / 1062: high umbrella-shaped pines, crooked bare boles, then
 // islands of needles. Grow the forks and their clusters from a shared seed
 // so the joints meet in both the full mesh and the software leaf cards.
 function avenuePine(t,x,z,s,seed,plane=false){
  const {Q,T,N,S,M,softwareLeaves}=t,axis=TAU*N(seed,31.3),drift=(.336+N(seed,44)*.84)*s;
  const height=(9.45+N(seed,5)*1.54)*s,lean=cos(axis)*drift,sway=sin(axis)*drift;
  const at=(h,k=h/height)=>[x+lean*(k+.18*sin(k*8)),h,z+sway*(k+.17*sin(k*7))];
  const mix=(u,v,t)=>u.map((m,i)=>m+(v[i]-m)*t);
  // Platanus has a paler trunk, crooked forks higher in the canopy
  // and spreads with a shallower taper than the west avenue evergreens.
  const winter=plane&&window.BuptSeasons?.winter,autumn=plane&&window.BuptSeasons?.current==='autumn';
  const foliage=autumn?['#af8531','#9b8033','#b67930','#aa8c3b','#965b25'][seed%5]:plane?'#6c8139':'#526835';
  const leafMaterial=plane?(t.distanceBand?9:28.25):20.25;
  const bark=S(plane?'#99866c':'#685641',.86+N(seed,20)*.29),color=S(foliage,.90+.24*N(seed,21));
  const y0=1.14+.068*N(x,seed),y1=height*(.29+.16*N(seed,5.4));
  const wh=plane||x> -196&&abs(z)<10;
  const tube=(p,q,r,R,shade,n=3)=>{
   const [dx,dy,dz]=q.map((v,j)=>v-p[j]),L=hypot(dx,dy,dz)||1,D=hypot(dx,dz);
   const ux=D?-dz/D:1,uz=D?dx/D:0;
   const point=(a,P,u)=>[P[0]+u*(ux*cos(a)+uz*dy/L*sin(a)),
    P[1]-u*D/L*sin(a),P[2]+u*(uz*cos(a)-ux*dy/L*sin(a))];
   for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n,k=shade*(.96+.22*(ux*cos(a)+uz*dy/L*sin(a)));
    Q(point(a,p,r),point(b,p,r),point(b,q,R),point(a,q,R),bark,k);
   }
  };
  const trunk=[[x,.012,z],at(y0),at(y1),at(height*.62),at(height*.859)];
  M(10,()=>{
   // A slightly fluted root collar and broken whitewash line.
   const sizes=[.253,.20,.155,.105,.068];
   for(let i=0;i<4;i++){
    const P=trunk[i],V=trunk[i+1],r=sizes[i]*s,R=sizes[i+1]*s;
    const p=(j,U,r,idx)=>{
     const a=axis+j*TAU/9,t=(1+.12*sin(3*a+idx*.75))*r;
     return [U[0]+t*cos(a),U[1]+(idx===1?.034*cos(4*a):0),U[2]+t*sin(a)];
    };
    for(let j=0;j<9;j++){
     const k=.85+.20*cos(axis+j*TAU/9+.34)+N(seed,j)*.13;
     Q(p(j,P,r,i),p(j+1,P,r,i),p(j+1,V,R,i+1),p(j,V,R,i+1),wh&&!i?'#c5c1b2':bark,k);
     if(i===0){
      const base=[x+.63*s*cos(axis+j*TAU/9),.012,z+.63*s*sin(axis+j*TAU/9)];
      T(p(j,P,r,i),base,p(j,mix(P,V,.27),r,i),bark,k*.86);
     }
    }
   }
  });
  // Each tuft is a ragged double-sided lens, not a solid ball. The CPU
  // draws the same lobes with cached cut-out sprites instead of foliage
  // polygons whose relative depth can change when seen from below.
  function tuft(A,r,h,k,angle,tone){
   if(winter)return;
   const [X,Y,Z]=A;
   if(softwareLeaves?.(X,Y,Z,r*1.09,h*1.19,tone,k,22))return;
   const q=(j,u=1,v=0)=>{const a=angle+j*TAU/7,t=r*u*(.75+.37*N(k,j%7));
    return [X+t*cos(a),Y+h*(v+.53*(N(j%7,k)-.41)+.18*sin(a)),Z+t*sin(a)]};
   const U=[X+.12*r,Y+h*.93,Z-.13*r],V=[X-.23*r,Y-.61*h,Z+r*.12];
   for(let j=0;j<7;j++){
    const a=q(j),b=q(j+1),lit=.98+.17*cos(j*TAU/7+angle-.62);
    T(a,b,U,tone,lit);T(a,b,V,tone,.65*lit);
    if(j%2===0){
     const spray=q(j+.3,1.338,.16),end=q(j+.80,1.19,.51);
     T(a,spray,U,tone,1.077*lit);T(spray,end,b,tone,1.01*lit);
    }
   }
  }
  const branches=()=>{
   for(let i=0;i<18;i++){
    const alpha=i/18,key=i+seed*23.76,a=axis+i*2.399963+.308*sin(key);
    const v=alpha*1.98,index=2+Math.floor(v),P=mix(trunk[index],trunk[index+1],v%1);
    const r=s*(plane?3.86-alpha*1.03:3.35-1.58*alpha*alpha)*(.67+.48*N(seed,i+5));
    const y=Math.min(height*.93,P[1]+((plane?1.08:.41)+1.68*N(i+1,seed-8))*s);
    const q=(b,r,h)=>[P[0]+r*cos(b),h,P[2]+r*sin(b)];
    const C=q(a-.23,r*.39,(P[1]+y)*.46),D=q(a,r*.78,.28*P[1]+.72*y);
    const A=q(a,r,y),B=q(a+.49,r*.79,y+.31*s),F=q(a-.43,r*.73,y-.25*s);
    M(10,()=>{
     if(t.distanceBand){
      if(winter||i%2===0)for(const d of [[.081*s,0,.021*s],[.014*s,0,.081*s]]){
       const off=(p,k)=>p.map((v,j)=>v+d[j]*k);
       Q(off(P,-1),off(P,1),off(C,.68),off(C,-.68),bark,.79);
       T(off(C,-.68),off(C,.68),A,bark,.88);
      }
      return;
     }
     tube(P,C,.086*s,.069*s,.94,4);
     tube(C,D,.069*s,.027*s,.94);
     tube(C,B,.046*s,.018*s,.86);
     tube(D,A,.030*s,.013*s,.88);
     if(i%3)tube(C,F,.038*s,.01*s,.98);
     if(winter||plane&&i%3===0){
      tube(B,q(a+.63,r*.97,B[1]+.97*s),.019*s,.0021*s,.96);
      tube(D,q(a+.41,r*1.07,y+.54*s),.022*s,.004*s,.93);
      tube(A,q(a-.18,r*1.28,y+.83*s),.016*s,.002*s,.89);
     }
    });
    M(leafMaterial,()=>{
     const lum=.86+.19*cos(a-.65)+.36*alpha+.17*N(i+2,seed);
     const w=(.91+.38*N(seed,i+1))*s*(plane?1.235:1);
     tuft(A,w,.78*w,key,a,S(color,lum));
     tuft(B,w*.81,w*.62,key+.34,a+.33,S(color,lum*1.06));
     if(i%3)tuft(F,w*.85,w*.65,key+.71,a-.6,S(color,lum*.94));
    });
   }
   M(leafMaterial,()=>tuft(at(height*.93),1.39*s,s*1.12,seed+53,axis,color));
  };
  if(t.distanceBand&&!winter){
   t.distanceBand({max:66},branches);
   t.distanceBand({min:62,far:true},()=>M(leafMaterial,()=>{
    for(let j=0;j<6;j++){
     const a=axis+j*2.4,r=(j===5?.2:1.96)*s;
     const P=at(height*(.539+.063*j));
     tuft([P[0]+r*cos(a),P[1],P[2]+r*sin(a)],s*2.42,s*2.27,j+seed*11,a,S(color,.85+.068*j));
    }
   }));
  }else branches();
  solid(x,z,.36*s,.36*s);
 }

 // The painter has no fragment shader. Give its foreground the same
 // half-metre Morse grid and long, half-bonded plaza courses as WebGL.
 // Short strips cull by actual camera distance, and are drawn before
 // the text and drain inlays so neither gets sliced by a mortar joint.
 function closePaving(t,plaza){
  if(!t.distanceBand)return;
  const {F,N,S}=t;
  t.distanceBand({max:plaza?14.5:12.5},()=>{
   if(plaza){
    for(let j=-26;j<26;j++){
     const z=j*.536;
     for(let k=0;k<8;k++)F(27.125+10.25*k,.021,z,10.25,.013,'#a8a59d');
     for(let i=20;i<89;i++){
      const x=(i+(j&1)*.5)*1.16;
      F(x,.021,z+.268,.013,.536,S('#a29f98',.947+.084*N(i,j)));
      // Occasional lighter stone near the joint, not another grid.
      if(N(j,i+21)<.11)F(x+.58,.022,z+.268,1.138,.514,'#bfbab1');
     }
    }
   }else{
    for(let j=-13;j<=14;j++){
     const z=j*.5-.25;
     for(let i=0;i<10;i++)F(-188+10*i,.026,z,10,.011,'#a4a49e');
    }
    for(let i=-385;i<-186;i++){
     const x=i*.5;
     for(let k=0;k<3;k++)
      F(x,.026,(k-1)*4.5,.012,4.5,S('#a4a49f',.97+.069*N(i,k)));
    }
   }
  });
 }
 function westWalk(t){
  const {F,Q,N,S,M,pave,shrub}=t;
  // Pale, flush stone courses. A second pass over the inlays puts them
  // AFTER the apron in the software painter as well as above it in GLES.
  pave(-101.85,0,184.3,13.98,'#b7b6af',.024);
  closePaving(t,false);
  for(const x of [-102.75,-178.75])pave(x,0,.5,13.94,'#827f77',.032);
  const rows=window.CAMPUSES?.haidian?.paths||[];
  for(const q of rows){
   if(q.type!=='inlay'||q.x< -190||q.x> -95||abs(q.z)>=3)continue;
   pave(q.x,q.z,q.w,q.d,q.color,.039);
  }
  // Interlocking joints on the outer granite shoulders; separate the
  // slabs in the low-power painter without drawing a giant chessboard.
  for(const s of [-1,1]){
   F(-141.8,.032,s*6.95,100.2,.086,'#868985');
   F(-141.8,.032,s*3.01,100.2,.029,'#888984');
   for(let x=-190;x<-92;x+=1.5)
    F(x,.032,s*4.872,.013,3.73,'#92948d');
  }
  // Short curved links in the grass, shaped around the signage and trunks.
  function spur(ax,side,lean){
   const edge=(i,a)=>{
    const v=i/10,turn=3.13*v*.85,dx=lean*4.46*(1-cos(turn)),dz=6.15*sin(turn*.78);
    const u=lean*11.87*sin(turn),w=12.79*cos(turn*.78),r=.809/hypot(u,w);
    return [ax+dx-w*r*a,.0248,side*(6.971+dz+u*r*a)];
   };
   for(let j=0;j<10;j++){
    M(GRANITE,()=>Q(edge(j,-1),edge(j,1),edge(j+1,1),edge(j+1,-1),'#bdbcb2',j%2?.986:1,[0,1,0]));
   }
  }
  spur(-106.66,1,-1);spur(-104.1,-1,-1);
  let j=0;
  // Photograph 1060 shows grass and pine trunks beneath the crowns
  // rather than the former continuous metre-deep rows of planter walls.
  for(const [a,b,steps] of [[-193,-164,4],[-156,-96,8],[-69,-24,6]]){
   const unit=(b-a)/steps;
   for(let i=0;i<steps;i++)for(const s of [-1,1]){
    const x=a+(i+.5)*unit+(N(i,s)-.5)*.58,z=s*(8.49+.8*N(j,-1));
    if(x< -103&&x> -110){
     // Open lawn for the two curved path entrances.
     j++;continue;
    }
    avenuePine(t,x,z,1.02+.36*N(j+3,-2),j++);
    if(j%6===2||j%6===1)shrub(x+.72,z+s*.93,.64,.013,.49,'#596f42',j);
   }
  }
  for(const x of [-185.1,-169.6,-150.29,-133.88,-119.38,-105.05,-63.2,-42.2]){
   for(const k of [-1,1])M(27,()=>wingLight(t,x+(x===-105.05&&k<0?2.23:0),k*7.337));
  }
  for(const x of [-199.5,-205.8,-215.2])for(const s of [-1,1])
   avenuePine(t,x,s*(x< -210?14.04:9.61),1.18+.21*N(x,s),j++);
  M(27,()=>{codePost(t);treeLabel(t)});
  flowerRing(t);
 }

 function gateApron(t){
  const {B,Q,F,M}=t;
  // 2025 west approach (roadside CC photograph in the atlas). Removable
  // traffic hardware is depicted open so a visitor can walk down the axis.
  M(27,()=>{
   F(-224.26,.020,0,14.16,21.81,'#505354');
   F(-213.87,.025,0,14.22,20.03,'#656460');
   F(-213.57,.026,0,10.23,8.21,'#6f4a40');
   F(-201.254,.021,0,14.505,14.02,'#9d9383');
   // Canvas orders ground by submission, not elevation: the road above
   // would otherwise erase the existing west crossing below the camera.
   if(t.distanceBand)for(const q of window.CAMPUSES?.haidian?.paths||[]){
    if(q.type==='inlay'&&q.x===-226)F(q.x,.036,q.z,q.w,q.d,q.color);
   }
  });
  F(-217.1,.034,0,6.49,.105,'#ce9949');
  for(let i=-9;i<=9;i++)B(-215.57,.032,i*.42,.33,.061,.416,i%3===0?'#d4a848':'#353531');
  for(let k=-4;k<=4;k++)F(-220.78,.035,1.18*k,.091,.83,'#dfddd2');
  for(const z of [-7.05,6.51]){
   for(let k=0;k<24;k++){
    const m=Math.PI*k/12,n=m+Math.PI/12;
    const p=(r,a)=>[-222.84+r*cos(a),.031,z+r*sin(a)];
    Q(p(.58,m),p(.59,n),p(.53,n),p(.53,m),'#373a39');
    Q(p(.51,m),p(.51,n),p(.04,n),p(.04,m),'#575955',k%2?.93:1.04);
   }
  }
  for(const s of [-1,1]){
   // Guard rails either side of the open route.
   const z=4.48*s;
   M(STEEL,()=>{
    for(const x of [-218.42,-216.14,-213.85]){
     B(x,.045,z,.23,.075,.27,'#66655c');B(x,.12,z,.091,.83,.091,'#d9ded9');
     B(x,.951,z,.12,.05,.12,'#e5e5da');
    }
    for(let k=0;k<24;k++)B(-218.25+.183*k,.188,z,.041,.57,.041,'#e6e6dd');
    for(const y of [.153,.727])B(-216.11,y,z,4.62,.084,.073,'#d7d7cf');
   });
   solid(-216.11,z,4.65,.13);
   // Half-folded portable fence outside the side kiosks.
   for(let k=0;k<6;k++){
    const z1=s*(10.13+k*.553),z2=z1+s*.548;
    for(const [a,b] of [[.15,1.05],[1.05,.15]]){
     const at=(Z,Y)=>[-214.31,Y,Z];Q(at(z1,a),at(z1,a+.067),at(z2,b+.067),at(z2,b),k%2?'#262724':'#d7a332');
    }
    B(-214.29,.064,z1,.073,1.062,.078,'#cc9830');
    B(-214.29,.044,z1,.42,.071,.099,'#343432');
   }
   for(const u of [4.93,9.27]){
    for(const x of [-212.57,-209.43]){
     const v=s*u;
     B(x,.02,v,1.426,1.455,1.437,'#84827c');
     for(const y of [.367,1.277,1.482])B(x,y,v,1.48,.107,1.479,y>1.45?'#a79e90':'#59595a');
     // Silver inlaid channels against the warm stone.
     B(x-.704,1.576,v,.054,4.579,.074,'#c4c7c4');
    }
    B(-213.377,1.604,s*u,.069,.47,u>6?.93:.80,'#14508a');
    for(let k=0;k<2;k++)F(-218,.042,s*(u+k*.17),3.1,.042,'#e8e1d3');
    // White arrows, not invented permit wording on the small blue plates.
    const v=s*u,dir=u>6?s:-s;
    const at=(offset,y)=>[-213.418,1.846+y,v+dir*offset];
    Q(at(-.247,-.026),at(-.247,.026),at(.143,.026),at(.143,-.026),'#d6e4ec');
    for(const sign of [-1,1])Q(at(.02,sign*.119),at(.053,sign*.157),at(.218,0),at(.148,0),'#d6e4ec');
    for(const k of [-1,1])B(-213.384,1.64,v+k*.34,.079,.031,.03,'#97a2a2');
   }
   B(-211.59,.053,s*3.75,.47,1.08,.57,'#3d4141');
   B(-211.59,1.13,s*3.75,.53,.128,.616,'#b1b0a7');
   for(let i=0;i<4;i++)B(-211.59,1.26+i*.67,s*3.75,.081,.67,.096,i%2?'#eee4d8':'#be4934');
   solid(-211.59,s*3.75,.53,.62);
   for(const h of [8.273,8.68,9.086]){
    B(-213.857,h,s*5.585,.118,.238,11.17,'#373837');
    B(-213.93,h+.203,s*5.585,.219,.148,11.17,'#bcbfb9');
    B(-213.988,h+.327,s*5.585,.193,.044,11.17,'#d4d3cb');
    for(let k=0;k<=3;k++)B(-214.04,h+.194,s*(1.61+k*3.145),.043,.198,.034,'#575850');
   }
  }
  // Layered square guard windows, a dark extrusion under each sill,
  // and the edge strips of the open lanes (2025 west-gate photograph).
  for(const side of [-1,1]){
   const u=12.19*side;
   const panel=(x,z,y,w,h,c)=>Q([x,y,z-w*.5],[x,y,z+w*.5],[x,y+h,z+w*.5],[x,y+h,z-w*.5],c);
   M(GLASS,()=>{
    for(let j=0;j<3;j++){
     const m=[-.925,0,.925][j];
     for(const k of [0,1])
      panel(-213.581,u+m,k?2.660:1.024,j===1?1.156:.449,k?.39:1.526,
       k?'#557081':j===1?'#305569':'#49677a');
    }
   });
   M(STEEL,()=>{
    for(const z of [-1.177,-.639,.639,1.177]){
     B(-213.61,.915,u+z,.077,2.223,.059,'#818d8f');
     panel(-213.652,u+z-.016,.934,.017,2.18,'#e1dfcc');
    }
    for(const y of [.962,2.614,3.096])B(-213.619,y,u,.098,.076,2.417,'#b0b4af');
    for(const y of [1.66,1.79])for(const z of [-.701,.702])B(-213.67,y,u+z,.069,.058,.068,'#c6c6b8');
   });
   M(21,()=>{
    B(-213.564,.811,u,.162,.057,2.67,'#756354');
    B(-213.564,.859,u,.225,.079,2.668,'#d9c1a6');
    B(-213.57,3.116,u,.135,.083,2.564,'#827567');
    B(-213.512,3.215,u,.228,.088,2.76,'#e9cfad');
    B(-213.554,3.48,u,.263,.052,4.267,'#998979');
    B(-213.569,4.136,u,.297,.069,4.39,'#efd6bb');
   });
   for(const col of [4.93,9.27]){
    const v=side*col;
    for(const x of [-212.57,-209.43]){
     for(const j of [-1,1]){
      const q=v+j*.665;
      Q([x-.714,1.561,q],[x-.632,1.561,q],[x-.632,6.191,q],[x-.714,6.191,q],'#8f8279');
      for(let step=2;step<=6;step++){
       const y=step*.89;
       Q([x-.687,y,q],[x+.687,y,q],[x+.687,y+.013,q],[x-.687,y+.013,q],'#ac9784');
      }
      panel(x-.713,v+.621*j,1.563,.046,4.69,j===1?'#cdb69f':'#ebd6be');
     }
     panel(x-.757,v,.146,1.423,.064,'#aaa69f');
     panel(x-.758,v,.487,1.413,.034,'#6a645d');
     panel(x-.757,v,1.394,1.439,.035,'#b9b1a5');
    }
    // Blue plates: silver bezel and small rivets, no fake wording.
    const w=col>6?.93:.8;
    for(const y of [1.611,2.063])panel(-213.422,v,y,w,.015,'#c2cfce');
    for(const j of [-1,1])panel(-213.422,v+j*(w*.5-.01),1.609,.015,.468,'#becdcc');
   }
   // The pedestrian crossing is already in the road. Keep lane-end
   // markings on its inner edge; nothing here changes route collisions.
   for(let j=0;j<6;j++)F(-220.27,.039,side*(.88+1.34*j),.204,.59,'#c9c7ba');
   const p=(x,z)=>[-218.791+side*x,.038,side*(2.431+z)];
   Q(p(-1.24,-.097),p(-1.24,.097),p(.086,.097),p(.086,-.097),'#e3dfce');
   for(const k of [-1,1])Q(p(-.1,k*.368),p(.071,k*.426),p(.786,0),p(.373,0),'#dfdccf');
  }
  // Narrow clips between the metal lips and their darker shims.
  M(STEEL,()=>{
   for(const h of [8.273,8.68,9.086]){
    B(-214.075,h+.129,0,.054,.032,22.32,'#7b807e');
    B(-214.114,h+.273,0,.024,.022,22.38,'#dfddd0');
    for(let i=-9;i<=9;i++){
     B(-214.103,h+.144,i*1.181,.067,.177,.044,'#545a58');
     B(-214.143,h+.258,i*1.181,.029,.032,.033,'#dbdcd1');
    }
   }
  });
  // A narrow shaded soffit rather than a bright flat strip above the name.
  F(-211,7.84,0,4.94,20.7,'#5c5143');
  M(21,()=>{
   B(-213.25,7.013,0,.267,.711,8.16,'#4e4033');
   for(let i=-5;i<=5;i++)B(-213.393,7.007,i*.751,.024,.719,.016,'#2c2824');
   for(const y of [6.994,7.698])B(-213.405,y,0,.032,.027,8.23,'#aa875c');
  });
  B(-213.05,6.861,0,.10,.12,8.079,'#786453');
  for(const s of [-1,1]){
   B(-213.19,7.497,s*7.05,.218,.239,2.97,'#654e3f');
   for(let i=-2;i<=2;i++)B(-213.02,6.947,s*(7.06+i*.46),.093,.456,.124,'#8c8e88');
  }
  for(let i=-2;i<=2;i++){
    B(-213.44,7.875,i*1.354,.36,.071,.19,'#564a39');
    B(-213.63,7.75,i*1.354,.172,.153,.23,'#423e39');
  }
 }
 function towerCourt(t){
  const {pave,B,bulbs,lamp,shrub,N}=t;
  pave(65.13,0,86.38,47.96,'#b9b3aa',.018);
  closePaving(t,true);
  for(const s of [-1,1]){
   for(const ix of [0,1]){
    const z=s*(10.31+ix*.52);
    pave(64.6,z,84.72,ix?.092:.32,ix?'#847d72':'#998f83',.025);
   }
   for(const x of [31.5,48.6,65.7,82.8,99.9]){
    const z=s*18.6,d=x>92?3.8:5.7;
    B(x,.032,z,11.2,.24,d,'#888579');B(x,.26,z,11.35,.117,d+.15,'#ddd1b8');B(x,.377,z,10.95,.08,d-.17,'#626435');
    solid(x,z,11.31,d);
    // HQ 1453 records the plane trees around this building. VI 1057/1058
    // frame the court with mature foliage. Keep them inside the existing
    // lateral beds; exact tree positions, size and seasonal tints inferred.
    const index=Math.round((x-31.5)/17.1);
    for(const dir of [-1,1]){
     const shift=sin(index*2.37+s*8+dir*.67);
     avenuePine(t,x+dir*3.328+.49*shift,s*(18.94+.41*shift),1.149+.162*shift,110+index*4+s+dir*2,true);
    }
    for(let i=0;i<9;i++){
     const u=x+(i-4)*1.19;
     shrub(u,z,1.12,.385,.69+.61*N(u,z),i%2?'#667b33':'#526931',i+2);
     shrub(u,z-s*(d*.5-.81),.74,.385,.42,'#65753c',i+9);
     bulbs(u,z-s*(d*.5-.79),1.25,1,16,i%3?'#d890aa':'#edc3cc',.74);
    }
    lamp(x-5.96,z-s*(d*.5+.6),4.14);
   }
  }
  for(const x of [30,43,56,74,87,100])pave(x,0,.19,21.42,'#9f998b',.029);
 }
 // Facade lettering is drawn in our own stroke grid; names are labels, not
 // tracings or embedded logos. Local u follows the visitor's right hand.
 const glyphs={
  '摩':'40 51/11 91/11 16 09/23 53/31 35/33 24/33 44/53 93/71 75/73 54/73 94/25 85/27 87/18 98/55 59 49',
  '斯':'01 51/11 16/41 46/13 43/14 44/06 56/17 09/37 59/61 91/61 66 59/64 94/84 89',
  '码':'01 41/21 03/14 34 38 18 14/52 92 85/62 55 95 89 79/46 86',
  '学':'11 23/41 43/81 73/05 03 93 85/25 75 57 59 49/07 97',
  '生':'23 05/14 84/51 59/26 86/09 99',
  '活':'01 12/04 15/07 18 29/32 81/62 65/24 94/36 39 89 86 36',
  '动':'12 42/03 53/33 07 47/36 49/51 92 89 79/71 75 59',
  '中':'13 16 86 83 13/50 59',
  '心':'04 17/33 38 68 77/41 53/75 97',
  '科':'31 02/03 53/31 39/33 06/33 46/51 63/54 66/80 89/47 96',
  '会':'05 50 95/34 74/06 96/46 18 88/77 99',
  '堂':'10 22/51 53/81 72/05 03 93 95/34 74 76 36 34/56 59/27 87/09 99',
  '校':'21 29/03 43/23 07/24 36/51 62/32 92/53 35/73 95/45 78 99/75 58 39',
  '史':'12 82 85 15 12/50 56 47 29 09/26 48 99',
  '馆':'10 03/12 32 34/14 19 37/51 62/43 42 92 93/54 84 85 55 59 89 87 57'
 };
 function write(Q,word,size,spacing,loc,ink){
  [...word].forEach((key,j)=>{
   const offset=(j-(word.length-1)/2)*spacing;
   for(const stroke of glyphs[key].split('/')){
    const points=stroke.split(' ').map(d=>[(Number(d[0])-4.5)/10,(4.5-Number(d[1]))/10]);
    for(let k=1;k<points.length;k++){
     const [x,y]=points[k-1],[X,Y]=points[k],dx=X-x,dy=Y-y,t=.041/(hypot(dx,dy)||1);
     const p=(x,y,s)=>loc(offset,size*(x+dy*t*s),size*(y-dx*t*s));
     Q(p(x,y,-1),p(x,y,1),p(X,Y,1),p(X,Y,-1),ink);
    }
   }
  });
 }

 // The new museum: VI 1035 for the asymmetric front, paired box frames and
 // stepped entrance; 2025-09-06 opening photograph for the slate and glass.
 // Its proportions come from the elevation, not a survey. The rear is quiet.
 function museum(b,t){
  const {B,Q,M,N,S,pave,shrub}=t;
  const {x,z,w,d}=b,Z=z+d/2,front=(u,y,k)=>[x+u,y,Z+k];
  const box=(u,y,k,W,H,D,c)=>B(...front(u,y,k),W,H,D,c);
  const panel=(u,y,k,W,H,c)=>Q(front(u-W/2,y,k),front(u+W/2,y,k),front(u+W/2,y+H,k),front(u-W/2,y+H,k),c,1,[0,0,1]);
  const hi='#c4cece',slate='#8a9ca8',dark='#536877',metal='#52626e';
  box(0,.02,-d*.5,w,5.581,d,'#93a6b3');
  box(0,5.602,-d*.5,w+.14,.145,d+.09,'#c2caca');
  box(0,5.748,-d*.5,w+.19,.056,d+.17,'#728391');
  box(0,.02,.07,w,.453,.24,'#7a858c');
  // Long, closely paired piers to the left and four to the right.
  for(const [start,end,count] of [[-16.58,3.28,16],[11.56,16.61,4]]){
   const pitch=(end-start)/count;
   for(let i=0;i<count;i++){
    const u=start+(i+.5)*pitch;
    panel(u,.62,.068,pitch-.042,4.36,dark);
    for(const s of [-1,1]){
     const a=u+s*pitch*.242;
     panel(a,.714,.103,pitch*.418,4.19,S('#a9b8be',.92+.12*N(i,s)));
     for(let j=0;j<4;j++)panel(a,.801+j*.99,.115,pitch*.409,.024,metal);
    }
    for(const k of [-.48,0])box(u+k*pitch,.51,.183,k?.12:.066,4.612,.319,k?hi:slate);
    box(u,.49,.217,pitch-.021,.131,.402,'#b6bcbb');
    box(u,4.941,.183,pitch-.019,.353,.371,slate);
   }
  }
  // Glazed entry, larger lintel at the head and three nested sandstone strips.
  const door=7.38;
  box(door,.16,.292,8.34,5.15,.56,'#455968');
  for(let i=0;i<12;i++){
   const u=door+(i-5.5)*.606;
   M(GLASS,()=>panel(u,.534,.668,.585,4.56,i%4?'#385c71':'#476e81'));
   for(const h of [2.59,3.76,4.51])panel(u,h,.701,.609,.037,'#9aacb6');
   box(u-.286,.481,.736,.043,4.61,.091,'#839aa7');
   if(i>2&&i<9)box(u+.187*(i%2?1:-1),1.16,.786,.024,.83,.058,'#cfd0c9');
  }
  for(const s of [-1,1]){
   box(door+s*3.87,.433,.689,.417,4.815,1.385,'#81929c');
   box(door+s*4.16,.048,.292,.324,5.192,.827,'#abb9bb');
  }
  box(door,5.064,.502,8.688,.671,1.515,'#8396a0');
  box(door,5.633,.524,8.782,.162,1.641,'#cccecc');
  box(door,5.719,.50,8.817,.089,1.71,'#53636a');
  box(door,3.183,1.52,7.489,.108,2.28,'#455764');
  for(let i=0;i<9;i++)box(door+(i-4)*.837,3.295,1.49,.061,.049,2.22,metal);
  for(let i=0;i<3;i++){
   box(door,.019,1.821+i*.186,9.63+.297*i,.49-.153*i,3.39+.37*i,'#979d9c');
   box(door,.493-.153*i,3.525+i*.369,9.648+.298*i,.039,.073,'#dddccf');
  }
  for(const s of [-1,1]){
   box(door+s*4.97,.017,2.041,.33,.574,4.238,'#778995');
   box(door+s*4.97,.583,2.041,.37,.124,4.238,'#9eabb1');
   solid(x+door+s*4.97,Z+2.041,.33,4.20);
  }
  const lettering=(o,u,v)=>front(door+o+u,4.216+v,.859);
  write(Q,'校史馆',.872,1.32,lettering,'#f3e4b3');
  pave(220,-296.9,34.74,13.24,'#bdbaaf');
  pave(220,-289.76,36.47,3.08,'#b0aaa3',.028);
  for(let i=0;i<2;i++){
   const X=i?235.37:213.23,W=i?3.8:17.25;
   B(X,.03,-301.56,W,.186,2.11,'#9c9f95');
   B(X,.217,-301.56,W-.24,.079,1.92,'#5e5e45');
   for(let j=0;j<Math.round(W/.76);j++)shrub(X-W*.5+.42+j*.765,-301.66,.65,.245,.67+N(j,i)*.38,j%3?'#627a43':'#7e833f',j);
   solid(X,-301.56,W,2.03);
  }
 }

 // VI 1067: tiled pitched roof, fired-brick pilasters, a dark metal
 // vestibule, narrow white reveals and metal lettering. The campus map
 // places the entrance on the west; roof depth and side bays are estimates.
 function centre(building,t){
  const {B,Q,T,M,N,S,pave,shrub,bulbs,F}=t;
  const {x,z,w,d}=building,X=x-w/2;
  const {p,b,panel,leaf,stair}=section(t,X,z,1,true);
  const floor=.462,roof=7.938,rise=3.943,W=d*.5+.79;
  const brick='#9c4530',clay='#b6573a',stone='#e9e1d6';
  b(0,.012,-(w+1.127)*.5,d,roof-.009,w-1.127,brick,STONE);
  b(0,.023,-.469,d,.426,1.146,'#98928a',GRANITE);
  for(const sign of [-1,1]){
   b(sign*13.21,.438,-.663,10.549,roof-.43,1.091,brick,STONE);
   const back=section(t,x,z+sign*d/2,sign);
   for(let i=0;i<9;i++){
    const u=(i-4)*4.164;
    for(const h of [.962,4.626]){
     back.panel(u,h,.02,1.519,2.12,'#e1d9cc');
     back.panel(u,h+.132,.051,1.227,1.866,'#3c4a4e',1,GLASS);
     back.b(u,h+.121,.076,.045,1.89,.043,'#b2afa6');
     back.b(u,h,.095,1.53,.105,.19,stone);
    }
   }
  }
  // The west front has its own steeper, slate grey eave. A lower
  // connecting flat roof is used where the photo cannot see the rear.
  const ridge=roof+rise,run=6.414;
  for(const sign of [-1,1]){
   const end=z+sign*d*.5;
   T([X,roof-.053,end],[X+run*2,roof-.053,end],[X+run,ridge,end],brick);
   for(let i=-2;i<=2;i++){
    const u=X+run+i*.804;
    Q([u-.226,8.403,end+sign*.014],[u+.226,8.403,end+sign*.014],
      [u+.226,9.425,end+sign*.014],[u-.226,9.425,end+sign*.014],'#613329');
   }
  }
  for(const side of [-1,1]){
   const at=(u,a,dy=0)=>p(u,ridge+(roof-ridge)*a+dy,-run+side*(run+1.047)*a);
   const normal=[side*-.467,.885,0];
   Q(at(-W,0),at(W,0),at(W,1),at(-W,1),'#637181',.98,normal);
   for(let i=0;i<14;i++){
    const a=i/14,A=(i+1)/14;
    Q(at(-W,a,.004),at(W,a,.004),at(W,A,.036),at(-W,A,.036),S('#66758a',.915+.148*N(i,31)),1,normal);
    Q(at(-W,A,.037),at(W,A,.037),at(W,A,-.01),at(-W,A,-.01),'#404756');
   }
   for(let j=-23;j<=23;j++){
    const u=j*.809;
    Q(at(u,0,.054),at(u+.034,0,.054),at(u+.034,1,.054),at(u,1,.054),'#899094',.974,normal);
   }
   b(0,roof-.352,-run+side*(run+.909),W*2,.347,.253,'#767477');
   b(0,roof-.038,-run+side*(run+1.031),W*2,.056,.091,'#403f43');
  }
  b(0,ridge-.022,-run,W*2,.173,.317,'#434a50');
  b(0,roof-.092,-(w+run*2)*.5,d+.431,.294,w-run*2+.41,'#777576');
  b(0,roof-.448,-.094,W*2,.159,1.895,'#c5b8a7');
  b(0,roof-.48,-.071,d,.05,1.141,'#613624');
  // Continuous lintel interrupted by red brick piers in deep relief.
  for(let i=-2;i<=2;i++){
   const u=i*3.764;
   b(u,.442,-.484,.791,7.066,1.386,clay,STONE);
   b(u,.446,.193,.858,.257,.198,'#9b8779');
   if(i===2)continue;
   const a=u+1.882;
   b(a,7.057,-.421,3.047,.432,.719,brick,STONE);
   for(let j=-10;j<=10;j++)panel(a+j*.139,7.078,-.054,.012,.362,'#79331f');
   panel(a,3.932,-.431,3.006,3.151,S('#43565c',.87+.174*N(i,9)),1,GLASS);
   b(a,3.803,-.213,3.062,.168,.499,stone);
   b(a,6.919,-.323,3.065,.083,.255,'#583629');
   b(a,3.968,-.343,.048,2.964,.184,'#484948');
   for(const k of [-1,1])b(a+k*1.469,3.923,-.311,.08,3.007,.27,'#654635');
   for(const k of [-1,1])leaf(a+k*.718,floor,-.262,1.376,2.607);
   panel(a,3.092,-.255,2.871,.462,'#31434d',1,GLASS);
  }
  // The small windows have light-coloured, deep square-cut surrounds.
  for(const sign of [-1,1])for(let i=0;i<3;i++)for(const h of [1.039,4.371]){
   const u=(9.659+3.238*i)*sign;
   b(u,h,-.018,1.752,2.443,.273,stone);
   panel(u,h+.181,.131,1.377,2.042,'#b9ac9e');
   panel(u-.074,h+.248,.137,1.213,1.924,'#434848',1,GLASS);
   b(u-.057,h+.209,.169,.059,1.981,.06,'#655751');
   b(u,h+.046,.14,1.796,.125,.235,'#d0c9bd');
  }
  b(0,3.271,.832,15.887,.541,2.388,'#636469');
  b(0,3.813,.832,15.916,.081,2.431,'#939598');
  b(0,3.248,1.986,15.897,.07,.157,'#424248');
  for(let j=-6;j<=6;j++)panel(j*1.218,3.314,2.033,.018,.482,'#8f8e8b');
  for(const k of [-1,1]){
   b(k*7.814,floor,1.032,.259,2.835,2.004,'#525860');
   solid(X-1.032,z+k*7.814,2.004,.259);
  }
  write(Q,'学生活动中心',.469,.556,(o,u,v)=>p(7.522+u,5.669-o+v,.279),'#be944a');
  stair(0,floor,-.318,16.094,3,.366,3.086,'#b6aba0');
  pave(15.8,-325.43,18.98,29.63,'#bab4ab');
  for(const sign of [-1,1]){
   const U=19.222,V=z+sign*11.911;
   B(U,.048,V,10.232,.163,6.624,'#b6afa3');
   M(1,()=>F(U,.216,V,9.941,6.361,'#788b56'));
   for(let i=-3;i<=3;i++){
    shrub(U+i*1.284,V+sign*.646,.863,.211,.721+.46*N(i,91),'#637741',sign+i);
    shrub(U+i*1.268,V-sign*1.598,.921,.243,.53+.25*N(i,65),'#97901e',i+4);
   }
   bulbs(U,V-sign*1.716,9.324,1.221,84,'#e6b71a',.888);
   solid(U,V,10.232,6.624);
   for(let i=0;i<2;i++)M(GRANITE,()=>F(15.238,.032,z+sign*(4.592+3.163*i),17.236,.193,'#8d8a81'));
  }
 }
 // VI 1066, compared against the actual west-campus plate. The red lining
 // continues from the sides under the pale frame. Only the north entrance
 // and the position of the smaller south access are on the campus plan.
 function auditorium(building,t){
  const {B,Q,T,F,M,pave,shrub,bulbs,N,S}=t;
  const {x,z,w,d}=building,Z=z-d/2;
  const {p,b,panel,stair,leaf}=section(t,x,Z,-1);
  const pale='#dededb',oxide='#903b2f',seal='#353536',nickel='#9ca4aa';
  // The plan behind the portico is modelled as a plain auditorium.
  b(0,.015,-(d+2.59)*.5,w,11.88,d-2.59,'#bdbeb8',22);
  b(0,11.832,-(d+2.29)*.5,w+.42,.276,d-2.06,pale);
  b(0,12.104,-(d+2.29)*.5,w+.52,.084,d-1.92,'#8e9592');
  b(.1,12.185,-24.95,w-7.52,3.54,d-14.72,'#adada4');
  b(.1,15.71,-24.95,w-7.21,.23,d-14.41,'#777e7a');
  // An off-white reveal with extremely light metal cladding joints.
  b(-18.263,.015,-1.31,11.473,12.037,2.62,pale);
  b(1.504,9.555,-1.281,28.139,2.497,2.594,pale);
  b(19.689,.015,-1.281,8.619,12.037,2.613,pale);
  for(const u of [-21.831,-19.659,-17.487,-15.315,-13.143,17.483,19.655,21.827])
   panel(u,.191,.029,.013,11.874,'#afb2ad');
  for(let j=1;j<=9;j++){
   panel(-18.265,j*1.236,.032,11.423,.014,'#b6b7b2');
   panel(19.704,j*1.236,.031,8.576,.014,'#b6b7b2');
  }
  for(let i=0;i<13;i++)panel(-12.472+i*2.162,9.571,.033,.014,2.453,'#b9bbb8');
  panel(1.482,11.123,.034,28.023,.014,'#bebfb9');
  // Recessed full-height sections on the red glazing; five tall
  // mullioned openings, of which the middle three are entrance doors.
  b(0,.047,-2.393,25.372,9.556,.542,'#753930');
  b(-12.447,.021,-1.016,.337,9.57,2.31,oxide);
  b(.141,9.421,-1.019,25.38,.137,2.311,oxide);
  b(.141,9.517,.147,25.401,.06,.086,'#ba624c');
  for(let i=-2;i<=2;i++){
   const u=i*4.864;
   const glass=S('#354544',.89+.27*N(i,41));
   for(const k of [-1,1]){
    panel(u+k*1.041,.747,-2.104,2.052,8.224,glass,.97,GLASS);
    b(u+k*2.079,.732,-1.984,.083,8.318,.279,seal);
    b(u+k*1.968,.766,-1.998,.023,8.18,.249,'#677070');
    b(u+k*2.427,.582,-1.149,.648,8.876,2.202,i===2&&k===1?'#934031':oxide);
    b(u+k*2.427,.58,-.041,.28,8.886,.196,'#a44a36');
    b(u+k*2.315,.58,.061,.021,8.79,.039,'#b05440');
   }
   b(u,.72,-1.928,.073,8.32,.356,seal);
   for(const y of [.788,3.637,4.799,6.131,8.986])b(u,y,-1.951,4.192,.08,.393,seal);
   if(Math.abs(i)<2){
    // Slim continuous handles and a red cut-paper diamond.
    for(const k of [-1,1])leaf(u+k*1.023,.756,-1.592,2.009,2.752);
    for(const k of [-1,1])b(u+k*.097,1.114,-1.348,.041,1.579,.067,'#bc9764',STEEL);
    Q(p(u-.233,2.181,-1.27),p(u,1.872,-1.27),p(u+.233,2.181,-1.27),p(u,2.49,-1.27),'#b54129');
    b(u,3.746,-.2,4.726,1.267,3.856,'#627582');
    for(let j=-2;j<=2;j++)panel(u+j*.943,3.764,1.742,.929,1.214,j%2?'#97a4ad':'#9ba8b0');
    b(u,4.984,1.729,4.77,.056,.094,'#afb7bb');
    b(u,3.727,1.726,4.744,.057,.102,'#50585f');
    for(let j=-1;j<=1;j++)b(u+1.405*j,3.698,.833,.542,.037,.213,'#ffefc8');
   }else{
    b(u,.73,-1.49,4.158,.734,1.27,'#626c76');
    b(u,1.437,-1.475,4.208,.084,1.314,'#929da1');
   }
  }
  // The portal returns into a graphite panel on the right. On the left
  // are dark bronze vertical characters (not the generic red roof sign).
  b(14.256,.379,-1.044,4.47,9.125,2.296,'#464e56');
  panel(14.283,.445,.131,4.09,8.937,'#414954');
  b(14.256,.787,.165,4.46,.105,.373,'#686f77');
  write(Q,'科学会堂',1.224,1.588,(o,u,v)=>p(-14.517+u,5.218-o+v,.124),'#785136');
  stair(0,.742,-2.34,25.682,5,.365,4.673,'#bbbbb6');
  for(const s of [-1,1]){
   const u=s*12.997;
   for(let j=0;j<5;j++){
    const v=2.416+.365*j;
    b(u,.023,v,.28,.728-.1418*j,.37,'#989b9b');
    b(u,.726-.1418*j,v,.344,.082,.42,'#d8d5cb');
   }
   // Long gravel bed, low blue edging and palms in stone tubs seen on
   // the approach. Counts and depth here are estimates rather than a survey.
   const U=x+s*18.6;
   b(s*18.6,.024,2.255,10.722,.369,4.564,'#969c9b');
   b(s*18.6,.384,2.269,10.89,.123,4.636,'#c2c4bf');
   b(s*18.6,.508,2.269,10.475,.059,4.191,'#65563d');
   solid(U,Z-2.269,10.89,4.636);
   for(let i=-3;i<=3;i++)shrub(U+i*1.392,Z-2.381,1.082,.517,.638+.486*N(i,s),'#59653c',s+i);
   for(let i=-1;i<=1;i++)shrub(U+i*1.395,Z-1.317,1.109,.567,1.38+.4*N(i,s),'#365438',s-i);
   for(let i=-4;i<=4;i++)b(s*18.6+i*1.346,.509,4.454,.044,.686,.045,'#2b5170');
   b(s*18.6,1.111,4.454,10.904,.041,.045,'#416284');
   // Only the silhouette and side slots are inferred beyond the photograph.
   for(let i=0;i<9;i++){
    const A=x+s*(w*.5+.017),v=Z+5.025+i*4.43,W=2.11;
    M(GLASS,()=>Q([A,1.13,v-W/2],[A,1.13,v+W/2],[A,9.59,v+W/2],[A,9.59,v-W/2],'#41525a'));
    B(A,1.11,v,.18,8.52,.08,nickel);
    for(let j=0;j<4;j++)B(A,2.17+j*1.75,v,.16,.067,W,nickel);
   }
  }
  // Slim dark bowl lamps flank the foreground in the VI photograph.
  for(const [u,v] of [[182.293,-41.55],[221.053,-41.472]]){
   B(u,.018,v,.29,.188,.29,'#4d4c47');
   B(u,.202,v,.151,3.612,.151,'#404240');
   for(let j=0;j<10;j++){
    const ring=(k,r,y)=>[u+r*cos(k*TAU/10),y,v+r*sin(k*TAU/10)];
    Q(ring(j,.091,3.732),ring(j+1,.091,3.732),ring(j+1,.359,3.965),ring(j,.359,3.965),'#dfddd2');
    Q(ring(j,.438,3.964),ring(j+1,.438,3.964),ring(j+1,.454,4.042),ring(j,.454,4.042),'#373d3e');
    T(ring(j,.461,4.036),ring(j+1,.461,4.036),[u,4.139,v],'#424747');
   }
   solid(u,v,.28,.28);
  }
  // Smaller rear opening marked on the plan. Detail remains conjectural.
  const rear=section(t,x-18.173,z+d/2,1);
  rear.b(0,3.016,.686,5.38,.214,1.432,'#7a8283');
  rear.leaf(-.874,.218,.025,1.702,2.668);rear.leaf(.874,.218,.025,1.702,2.668);
  rear.stair(0,.217,-.021,4.591,2,.32,1.052);
  pave(x-18.173,30.425,4.972,24.92,'#b7b7ac',.037);
  pave(x,Z-10.66,48.61,22.47,'#bdbbb5');
  for(const s of [-1,1]){
   const U=x+s*19.847,v=Z-9.07;
   B(U,.032,v,7.591,.247,3.968,'#969994');
   B(U,.271,v,7.797,.076,4.068,'#ced0c5');
   M(1,()=>F(U,.352,v,7.43,3.824,'#798a49'));
   for(const k of [-1,0,1])shrub(U+2.253*k,v,1.271,.332,.937+.515*N(k,s),'#577449',k+s);
   bulbs(U,v-1.291,6.94,.885,35,'#9da85d',.59);
   solid(U,v,7.797,4.068);
  }
 }
 // The east-gate plate shows a buff return and shallow stacked glazed bays
 // with a thin dark-red drip line above the grey podium. The 2026 plan and
 // BYR's east locker directions place no. 29 here. We have not verified a
 // measured facade, the unseen elevations or the number of window bays.
 function edgeWing(b,t){
  const {B,Q,N,S,M,pave}=t;
  const {x,z,w,d,h}=b;
  const base='#989894',buff='#dbc393',band='#93423a',frame='#e7e2cd';
  const tone='#656965',glass='#536168';
  const levels=13,step=(h-.873)/levels,split=4*step+.393;
  pave(x,z,w+5.2,d+4.28,'#b6ad9f');
  M(STONE,()=>B(x,.02,z,w,split,d,base));
  M(21,()=>B(x,split,z,w,h-split,d,buff));
  B(x,.021,z,w+.33,.566,d+.331,'#76766e');
  B(x,split-.239,z,w+.62,.159,d+.62,band);
  B(x,split-.091,z,w+.67,.089,d+.68,'#bc7861');
  B(x,h-.246,z,w+.312,.402,d+.312,'#c3ad7e');
  B(x,h+.152,z,w+.532,.206,d+.532,'#d4c7ae');
  B(x,h+.358,z,w+.55,.03,d+.545,'#979788');
  B(x,h+.361,z-8.15,8.12,2.89,6.46,'#cdb889');
  B(x,h+3.25,z-8.15,8.34,.21,6.66,'#b8af9b');
  // Four lateral runs, with the close, east-facing bays deeper than the
  // inferred back. Leave each end as a solid return at the residential wing.
  const face=(side,sign)=>{
   const span=side?d:w, n=side?8:3, inc=(span-(side?6.338:2.034))/n;
   const normal=side?[sign,0,0]:[0,0,sign],wide=sign===1;
   const at=(u,y,v)=>side?[x+sign*(w/2+v),y,z+u]:[x+u,y,z+sign*(d/2+v)];
   const wall=(u,y,v,a,g,c,L=1)=>Q(at(u-a/2,y,v),at(u+a/2,y,v),at(u+a/2,y+g,v),at(u-a/2,y+g,v),c,L,normal);
   const cub=(u,y,v,a,g,c,c1)=>B(...at(u,y,v),side?c1:a,g,side?a:c1,c);
   for(let i=0;i<n;i++){
    const center=(i-n*.5+.50)*inc,size=inc*.475,l=center-inc*.138,r=center+inc*.292;
    const rise=side?.57:.403;
    // A continuous bay with two reveals. Slab edges, corner mullions,
    // short vent panels and the sill below the air conditioner cast shadows.
    cub(l,.551,rise*.5,size,h-.911,frame,rise);
    cub(l,.595,rise+.027,size-.216,h-1.372,'#494a48',.059);
    for(const u of [-1,1])cub(l+u*(size*.5-.091),.558,rise+.065,.081,h-1.226,'#f3e9c8',.065);
    for(let j=0;j<levels;j++){
     const y=.481+j*step,num=N(i,j+81*sign);
     const col=j>=4?buff:base,wt=size-.218;
     const bh=step*.736,sillY=y+.357,front=rise+.081;
     // Mixed coloured curtains, some panes catching the sky. Keep a warm
     // reveal along the stacked glass rather than a single blue strip.
     const fill=num>.86?'#968c74':num>.64?'#72766f':S(glass,.69+.42*N(j,i+20));
     M(GLASS,()=>wall(l,sillY,front,wt,bh,fill));
     wall(l,sillY+bh*.72,front+.025,wt,.046,frame);
     for(const k of [-1,1])wall(l+wt*.18*k,sillY,front+.024,.055,bh,frame);
     wall(l,y,front+.036,wt,.365,col);
     wall(l,sillY+bh,front+.035,wt,step-.363-bh,col);
     if(j===4)cub(l,y-.354,rise+.108,size+.062,.177,band,.154);
     if(wide||j<3)cub(l,sillY-.093,rise+.057,size+.111,.092,frame,.236);
     else wall(l,sillY-.095,front+.047,size+.106,.09,frame);
     // A narrower, recessed opening alongside each projecting bay.
     const u=r-.018,wd=inc*.26;
     wall(u,y+.793,.037,wd+.182,1.976,tone);
     M(GLASS,()=>wall(u,y+.897,.06,wd,1.777,S('#596367',.74+.32*num)));
     wall(u,y+.898,.083,.058,1.78,frame);
     if(!wide||!side)continue;
     cub(u,y+.714,.267,wd+.226,.109,frame,.563);
     wall(u,y+2.27,.094,wd,.056,frame);
     if((i+j)%4!==2){
      cub(u+.12,y+.116,.327,.792,.529,'#bebbb0',.463);
      wall(u+.123,y+.166,.581,.644,.397,'#7a7d79');
      for(let k=0;k<3;k++)wall(u+.123,y+.204+.133*k,.601,.664,.031,'#a6a49c');
     }
    }
   }
  };
  for(const sign of [-1,1]){face(false,sign);face(true,sign)}
  // Break the large residential plinth into short stone courses.
  for(let j=1;j<36;j++){
   const y=.613+j*.345;
   Q([x+w/2+.013,y,z-d/2],[x+w/2+.013,y,z+d/2],
    [x+w/2+.013,y+.022,z+d/2],[x+w/2+.013,y+.022,z-d/2],'#6d726f');
  }
 }
 // Roadside of Xingtan Road. March 2022 view: the short zebra is in
 // front of, not across, the egress. Summer trees are an interpretation.
 // The 2026 plan fixes the two N–S streets and the E–W link to East Gate.
 // The HQ works notice mentions the road along the library and the main
 // avenues; individual grates, scuffs and on-campus markings are inferred.
 // None of these surfaces is a collider or an extra driving connection.
 function avenue(t){
  const {F,M,Q,T,S,N,beam,pave,distanceBand}=t,stone='#b7b0a3',tar='#565858';
  const close=fn=>distanceBand?distanceBand({max:57},fn):fn();
  function stripe(ns,axis,u,v,w,d,c,y=.035){
   ns?F(axis+u,y,v,w,d,c):F(v,y,axis+u,d,w,c);
  }
  function stretch(ns,axis,a,b,width){
   const len=18;
   M(ns?30:31,()=>{
    for(let start=a;start<b;start+=len){
     const d=min(len,b-start);
     stripe(ns,axis,0,start+d*.5,width,d,tar,ns?.0244:.0273);
    }
   });
   // Cheap software equivalents for the shoulder and tyre tracks. Keep the
   // same concrete width and do not carry either seam across the other road.
   if(distanceBand)distanceBand({max:98},()=>{
    for(let start=a;start<b;start+=8.4){
     const d=min(8.4,b-start),v=start+d*.5;
     if(ns?abs(v+144)<9.2:abs(v)<12||abs(v-162)<9.22)continue;
     stripe(ns,axis,0,v,.049,d,'#494b48',.0281);
     for(const side of [-1,1]){
      const h=N(start,side),u=side*(width*.5-.104);
      stripe(ns,axis,u,v,.201,d,'#494b48',.0283);
      stripe(ns,axis,u-side*.195,v,.071,d*.43,S('#9a9583',.72+h*.26),.029);
      for(const s of [-1,1])stripe(ns,axis,side*(width*.236+s*.819),v,.4,d,S(tar,.922+.04*h),.0289);
     }
    }
   });
  }
  // Paint complete widths at all junctions. In particular, a tan walk
  // must not extend halfway across the street to the lane centreline.
  stretch(true,0,-414,-7.01,14.01);stretch(true,0,7.01,271,14.01);
  stretch(true,162,-410,130,8.01);
  stretch(false,-144,-160,298.011,9.01);
  // Keep the stone plaza running uninterrupted down the west axis.
  pave(0,0,14.03,14.034,'#b9b5ab',.026);
  for(const s of [-1,1]){
   pave(0,s*6.753,14.01,.176,'#6d6b61',.032);
   F(0,.034,s*6.95,14.05,.067,'#393b39');
  }
  function curve(axis,half,s,f){
   const R=3.71,x=axis+half*s,z=-144+4.5*f;
   const o=[x,.0301,z],p=(a,r,y)=>[x+s*(R-r*cos(a)),y,z+f*(R-r*sin(a))];
   for(let i=0;i<8;i++){
    const a=PI*i/16,b=a+PI/16,g=p(a,R,.0301),h=p(b,R,.0301);
    M(31,()=>T(o,g,h,tar));
    const u=p(a+.0018,R-.105,.032),v=p(b-.0018,R-.105,.032);
    beam(u[0],u[2],v[0],v[2],.004,.115,.213,S(stone,.90+.11*N(i,s*f)));
    Q(g,h,p(b,R+.184,.0312),p(a,R+.184,.0312),'#454641');
   }
   // Close the dry joint to the non-aligned, 1.25 m straight kerb units.
   // The path planner still sees the original uninterrupted street.
   const finish=(n,a,dir)=>{
    const i=(n+dir*3.93-a)/1.25;
    return a+(dir===1?Math.ceil(i-1e-5):Math.floor(i+1e-5))*1.25-.605*dir;
   };
   const toX=finish(x,-159.4,s),toZ=finish(z,axis===0?-422.4:-409.4,f);
   const fade=(v,d)=>Math.sign(v)*d>.04;
   if(fade(toX-x-s*R,s))beam(x+s*R,z+f*.105,toX,z+f*.105,.006,.113,.216,stone);
   if(fade(toZ-z-f*R,f))beam(x+s*.105,z+f*R,x+s*.105,toZ,.006,.113,.216,stone);
  }
  for(const i of [-1,1])for(const j of [-1,1]){
   curve(0,7,i,j);curve(162,4,i,j);
  }
  function grate(ns,axis,offset,v){
   const paint=(u,w,d,c,y)=>stripe(ns,axis,offset+u,v,w,d,c,y);
   paint(0,.46,.732,'#8d8982',.031);
   paint(0,.367,.674,'#373a37',.0334);
   close(()=>{
    for(let i=-5;i<=5;i++)
     stripe(ns,axis,offset,v+i*.059,.357,.023,'#75716b',.036);
    paint(-.036,.035,.66,'#848177',.037);
   });
  }
  function crossing(ns,axis,z,width,count,len){
   const delta=width/count;
   for(let j=0;j<count;j++){
    const u=(j+.5)*delta-width*.5,shade=N(j,z+axis),c=S('#dddcd2',.86+.11*shade);
    const along=z+.052*(N(z,j)-.5),w=.481*delta;
    M(33,()=>stripe(ns,axis,u,along,w,len,c,.0346));
    // Irregular broken edges give these stripes scale, but avoid a field
    // of high-contrast fragments in distant views or software motion.
    close(()=>{
     for(let i=0;i<5;i++){
      const b=i%2?1:-1,L=.051+.183*N(i,z+j);
      const s=(N(i+j+42,z)-.5)*w*.75;
      stripe(ns,axis,u+s,along+b*(len*.5-L*.5),w*.196,L,S('#a49e92',.7+.51*N(i,j)),.0379);
     }
    });
   }
   for(const s of [-1,1]){
    const u=(width/2+.471)*s;
    // A broken band outside the road, not a raised obstacle on it.
    for(let i=-4;i<=4;i++)stripe(ns,axis,u,z+i*.306,.282,.293,S('#b8a485',.87+.15*N(i,z)),.032);
    grate(ns,axis,s*(width/2-.305),z+s*(len*.5+1.79));
   }
  }
  // Low-contrast repair seams: small, irregular runs instead of a repeated
  // tiled texture. Preserve the crown and all transverse walking strips.
  for(const [x,z,dx,dz,w] of [[4.73,-114.2,.047,-1,1.3],[-5.11,-33.21,.112,1,1.81],
    [2.91,82.11,-.072,1,2.12],[143.14,-145.32,1,.059,1.24],[13.431,-141.98,1,.052,.97],
    [163.98,-154.35,-.03,-1,1.25],[-89.33,-143.32,1,.054,.94],[-2.183,-313.2,.041,-1,1.45]]){
   const side=abs(dx)>abs(dz)?31:30;
   const pt=(n,s,y)=>{
    const v=n*.723,u=(w*.5+.078*(N(x+n,s)-.5))*s;
    return [x+v*dx-u*dz,y,z+v*dz+u*dx];
   };
   for(let i=0;i<5;i++){
    M(side,()=>Q(pt(i,-1,.031),pt(i,1,.031),pt(i+1,1,.031),pt(i+1,-1,.031),'#4d5152'));
    close(()=>{
     for(const s of [-1,1])Q(pt(i,s,.032),pt(i,s*.937,.032),pt(i+1,s*.937,.032),pt(i+1,s,.032),'#424746');
    });
   }
  }
  for(const z of [-301,-158,-51,43,129])crossing(true,0,z,14,15,3.48);
  for(const z of [-238,-51,43])crossing(true,162,z,8,9,3.26);
  crossing(false,-144,75,9,10,3.02);
  // Utility lids are flat painted discs. Keep them below the ground pass
  // threshold on Canvas, with distance-limited metalwork.
  for(const [x,z] of [[-2.68,-126.47],[5.584,-35.67],[-3.93,13.86],[-4.61,66.22],
    [165.025,-128.71],[161.43,-93.21],[159.07,-216.76],[153.02,-141.124],
    [85.61,-145.572],[39.24,-146.21],[-43.42,-142.11],[227.11,-145.03]]){
   const at=(j,r,y=.031)=>[x+r*cos(j*PI/9),y,z+r*sin(j*PI/9)];
   for(let j=0;j<18;j++){
    T([x,.031,z],at(j,.44),at(j+1,.44),'#393b38');
    T([x,.034,z],at(j,.381,.034),at(j+1,.381,.034),'#63625c');
   }
   close(()=>{
    for(let i=-4;i<=4;i++){
     const r=.645*Math.sqrt(1-(i*.21)**2);
     F(x,.0362,z+i*.072,r,.012,'#474843');
    }
    for(const s of [-1,1])F(x+s*.251,.0379,z,.041,.083,'#282d2a');
   });
  }
 }
 function eastStreet(t){
  const {B,T,F,M,S,N,pave,shrub}=t;
  M(27,()=>{
   F(333,.02056,-144,12.11,89,'#726e6b');
   F(323.016,.02091,-144,8.14,20.61,'#756f6c');
   F(308.56,.02033,-144,21.12,9.075,'#676561');
  });
  M(4,()=>F(318.562,.0262,-144.08,7.463,9.929,'#a66654'));
  // Local drains, flush against the transition from the compacted paving
  // to the road. Reduce the stripe's apparent whiteness at its worn ends.
  for(let i=-8;i<=8;i++)for(let j=0;j<6;j++){
   const k=N(i+42,j+9),len=.15+.136*k,h=.027+N(i,j)*.001;
   const z=-144+i*1.18+(N(j,i+1)-.5)*.435;
   const side=j%2?1:-1,x=325.53+side*(1.49-.5*len);
   T([x+side*len*.5,h,z-.027],[x-side*len*.5,h,z],[x+side*len*.5,h,z+.047],S('#8f8982',.85+.46*k));
  }
  B(322.197,.023,-144.163,.24,.014,10.33,'#3e4040');
  for(let j=0;j<136;j++)F(322.203,.039,-149.236+j*.0755,.237,.029,'#7f7e72');
  for(const sign of [-1,1]){
   const Z=-144+sign*20.96;
   pave(324.311,Z,5.24,20.98,'#baa995');
   // The stone fence has pale ochre paving immediately outside it.
   pave(323.7,-144+sign*8.11,1.35,6.16,'#b09d89',.026);
   for(let k=0;k<22;k++){
    const z=-144+sign*(10.881+k*.96);
    B(326.9,.011,z,.182,.118,.946,S('#c3b5a1',.9+.14*N(k,sign)));
   }
   for(let k=0;k<6;k++){
    const x=326.49-k*.564,z=-144+sign*(10.121-.038*k);
    B(x,.021,z,.557,.069,.181,'#d4ba8a');
    B(x,.085,z,.553,.031,.182,k%2?'#d6b778':'#d1b075');
   }
   const z=-144+sign*5.394;
   const a=sign>0?285.4:288.6,b=sign>0?312.7:293.2;
   B((a+b)/2,.012,z,b-a,.194,1.458,'#716c5c');
   solid((a+b)/2,z,b-a,1.46);
   B((a+b)/2,.12,z-.7*sign,b-a+.1,.13,.18,'#b9b09e');
   for(let i=0;a+.37+i*.697<b;i++){
    shrub(a+.37+i*.697,z,.528,.169,.40+.169*N(i,2),i%3?'#5b7336':'#73823d',i);
   }
   // Long transition at both ends: a dark asphalt texture must not draw a
   // hard line across the perpendicular street.
   for(let k=0;k<8;k++){
    M(27,()=>F(333,.021,-144+sign*(44.5+k*.59),12.11,.609,S('#6b6966',1-k*.009)));
   }
  }
  // The school sign sits above a clipped shrub bed, not on grass.
  B(323.302,.028,-153.43,.998,.292,7.822,'#796957');
  for(let k=0;k<18;k++)shrub(323.51,-157.10+k*.431,.378,.322,.581+N(k,56)*.091,S('#43562a',.91+.17*N(k,2)),k);
  solid(323.319,-153.43,.98,7.83);
 }
 // Woody leaders at varied heights break the familiar 'lollipop' silhouette.
 // The terminal sprays are cut by the ginkgo material on GL and use the
 // existing tiny alpha tile on Canvas. Both keep the same collision hull.
 function ginkgoBranches(t,row){
  const {M,N,Q,T,S}=t;
  const fork=(a,b,r,c)=>{
   const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1];
   const W=hypot(dx,dz)||1,H=hypot(dx,dy,dz);
   const point=(p,k,i)=>{
    const a=i*TAU/3;
    const u=k*cos(a)/W,v=k*sin(a)/(H*W);
    return [p[0]+dz*u-dx*dy*v,p[1]+v*W*W,p[2]-dx*u-dz*dy*v];
   };
   for(let i=0;i<3;i++)Q(point(a,r,i),point(a,r,i+1),point(b,r*.46,i+1),point(b,r*.46,i),c,.805+.118*i);
  };
  const tip=(p,rad,angle,base,seed)=>{
   const [x,y,z]=p, tint=S(base,.855+.369*N(seed,7));
   if(t.softwareLeaves&&M(9,()=>t.softwareLeaves(x,y,z,rad,rad*.67,tint,seed,6)))return;
   const point=(u,v,w)=>[x+rad*(u*cos(angle)-v*sin(angle)),y+w*rad,z+rad*(v*cos(angle)+u*sin(angle))];
   const slow=(i)=>point(.54+.73*cos(i*TAU/6),sin(i*TAU/6)*.641,-.258+.313*cos(i*TAU/6)+.24*N(i,seed));
   M(28,()=>{for(let j=0;j<6;j++){
    T(point(.439,-.067,.21),slow(j),slow(j+1),tint,.89+.192*N(j,seed+56));
   }});
  };
  function layer(){
   M(10,()=>{
    let idx=0;
    for(const o of row){
     const {x,z,s,tint}=o,num=idx++;
     for(let j=0;j<8;j++){
      const a=j*2.399938+N(num*54,j)*1.213;
      const len=1.19+.43*N(j,num+8);
      const start=1.409+.754*N(num+86,j);
      const split=start+.721+.237*N(num,j);
      const bark=S('#655541',.88+.25*N(num,j+32));
      const at=(r,h,theta=a)=>[x+s*(.062+r*cos(theta)),h*s,z+s*(-.05+r*sin(theta))];
      const leader=at(.522,split);
      fork(at(0,start),leader,.048*s,bark);
      for(const d of [-1,1]){
       const yaw=a+d*(.17+.282*N(j,num+d)),r=.64*len+.151*N(num-d,j);
       const side=at(r,split+.309+.301*N(r,j),yaw);
       const outside=at(len,split+.45+.626*N(num+9*d,j),yaw+d*.146);
       fork(leader,side,.022*s,bark);
       fork(side,outside,.0115*s,bark);
       if(!window.BuptSeasons?.winter)tip(outside,.82+.482*N(r,num),yaw,tint,32*num+2*j+(d+1)*.5);
      }
     }
    }
   });
  }
  if(t.distanceBand)t.distanceBand({max:42},layer);else layer();
 }
 // An east-west autumn walk beside the students' dining hall. A human-scale
 // paving module, a darker drainage course and low planting relate the
 // sunlit crowns to the ground; lengths and planting details are inferred.
 function ginkgoWalk(t){
  const {B,F,T,M,N,S,pave,shrub,lamp}=t;
  const z=-238,start=166.14,end=259.83,L=end-start,mid=(end+start)*.5;
  const row=window.CAMPUSES?.haidian?.streetTrees||[];
  ginkgoBranches(t,row);
  pave(mid,z,L,6.93,'#b9b0a0',.032);
  if(t.distanceBand)t.distanceBand({max:31},()=>M(GRANITE,()=>{
   // The same running bond as the WebGL surface, scaled at human height.
   // Avoid a screen-space pattern which would slide as the walker moves.
   for(let j=0;j<11;j++){
    const dz=6.32/11,width=.97,edge=z-3.16+(j+.5)*dz;
    for(let k=0;k<98;k++){
     const x0=start+(k-(j%2)*.50)*width,a=max(start,x0),b=min(end,x0+width);
     if(b-a<.087)continue;
     F((a+b)*.5,.034,edge,b-a-.011,dz-.013,S('#bbb4a4',.917+.114*N(k+3,j)));
    }
   }
  }));
  for(const side of [-1,1]){
   const edge=z+side*3.311;
   M(27,()=>F(mid,.037,edge,L,.245,'#6a6558'));
   for(const q of [-1,1])F(mid,.039,edge+q*.086,L,.023,'#c0b8a4');
   for(let j=0;j<79;j++){
    const U=start+.58+1.184*j;
    if(abs(U-182)<2.76||abs(U-186)<1.1)continue;
    if(side===-1&&abs(U-206.68)<2.48)continue;
    const d=1.177-N(j,side)*.018;
    B(U,.017,z+3.495*side,d,.096,.18,S('#ac9f8a',.91+.149*N(j,side)));
    if(window.BuptSeasons?.winter)window.BuptSeasons.curb({quad:t.Q},U,z+3.495*side,false,side,1.184,.032);
   }
   const hedge=z+5.54*side;
   for(const [U,count] of [[169.32,7],[190.55,11],[214.663,15],[231.225,12],[247.11,13]]){
    for(let k=0;k<count;k++){
     const X=U+.561*k,Y=hedge+.364*N(k,U)*side;
     const h=.516+.357*N(k+46,U);
     const c=k%4===0?'#a14e37':N(k,U+12)>.63?'#6b7134':'#63723a';
     shrub(X,Y,.529,.014,h,c,k+U);
    }
    solid(U+count*.281-.34,hedge+.182*side,count*.561+.23,1.128);
   }
   // Lights do not intrude into the transverse north-south paths.
   for(const X of [194.65,220.47,246.64])lamp(X+.49*side,z+side*4.196,3.73);
  }
  // Two occasional slatted seats outside the walk. Let their legs touch
  // the ground rather than projecting the bench over the planted verge.
  for(const [x,s] of [[207.68,1],[233.42,-1]]){
   const Z=z+4.19*s;
   pave(x,Z,3.74,1.26,'#aa9e89',.028);
   solid(x,Z,2.537,.593);
   for(const d of [-1,1]){
    const X=x+d*.956;
    B(X,.032,Z,.113,.363,.515,'#454a46');
    B(X,.091,Z+s*.298,.083,.782,.09,'#51544d');
   }
   for(let k=0;k<5;k++)B(x,.39,Z+(k-2)*.118,2.555,.063,.102,S('#896446',.86+.259*N(k,s)));
   for(let k=0;k<3;k++)B(x,.539+k*.111,Z+s*.253,2.555,.093,.063,S('#a06e48',.849+.209*N(k,s)));
  }
  // Windrows of leaves collect at the tree wells and the side drains; the
  // central tire/foot track is swept. Each leaf is a notched, curled fan.
  const fallen=()=>{
   for(let i=0;i<row.length;i++){
    const o=row[i],side=Math.sign(o.z-z);
    const colours=['#c98d28','#ceb349','#e1b953','#aa723c','#d0a435','#c9b649'];
    const count=t.distanceBand?69:94;
    for(let k=0;k<count;k++){
     const X=o.x+7.24*(N(i*10.8+85,k+24)-.5)+.268;
     if(X<start||X>end)continue;
     const r=N(k,i+13),offPath=k>=53;
     // On the unswept side of the curb, let the amber thin into the grass.
     // A ground leaf must not hover above a seat pad, a tree or a crossing.
     const Y=z+side*(offPath?3.725+5.46*r*r:(k<10?.41+r*2.32:3.35-1.74*r*r*r));
     if(offPath&&(abs(X-182)<2.12||side<0&&abs(X-206.68)<2.22||
      abs(X-207.68)<1.99&&abs(Y+233.81)<.78||abs(X-233.42)<1.99&&abs(Y+242.19)<.78||
      hypot(X-o.x,Y-o.z)<.49))continue;
     const a=N(X,Y)*TAU,u=cos(a),v=sin(a),size=.064+.059*N(X+55,Y);
     const base=offPath?-.009+.013*N(k+4,i):.0458;
     const at=(A,V,h)=>[X+size*(A*u-V*v),base+h*size,Y+size*(A*v+V*u)];
     const tint=colours[(k+i*3)%colours.length],l=(offPath?.72:.81)+.22*N(Y,k);
     const P=at(0,0,.01),a1=at(.30,-.532,.025),a2=at(.658,-.337,.062);
     const b1=at(.31,.596,.058),b2=at(.701,.283,.109),cut=at(.475,.013,.111);
     T(P,a1,a2,tint,l);T(P,a2,cut,tint,l+.1);T(P,cut,b2,tint,l+.14);T(P,b2,b1,tint,l+.058);
     T(at(-.583,.038,.005),at(.112,.043,.011),at(.127,-.018,.014),'#836739');
    }
   }
  };
  if(!window.BuptSeasons?.winter){if(t.distanceBand)t.distanceBand({max:21},fallen);else fallen()}
 }
 // VI 1069: blue surface, white paint, green frames. Keep the existing
 // four-bay footprint. Court dimensions set scale for the visitor, not a
 // survey of the count/markings after each resurfacing.
 function courts(t){
  const {B,F,Q,M,pave,shrub,S,N}=t;
  const z=-191,paint='#eeeade',frame='#236954',pole='#245f53';
  function courtCanvas(x){
   const line=(a,b,w,d)=>F(x+a,.038,z+b,w,d,paint);
   const arc=(v,r,start,end,count)=>{
    const at=(j,side)=>{
     const a=start+j*(end-start)/count;
     return [x+cos(a)*(r+.045*side),.039,z+v+sin(a)*(r+.045*side)];
    };
    for(let j=0;j<count;j++)Q(at(j,1),at(j,-1),at(j+1,-1),at(j+1,1),paint);
   };
   F(x,.03,z,15,28,'#4088b2');
   line(0,0,15,.092);
   arc(0,1.8,0,TAU,24);
   for(const s of [-1,1]){
    line(7.5*s,0,.095,28);line(0,14*s,15,.095);
    F(x,.034,z+11.1*s,4.9,5.8,'#306e98');
    line(0,8.2*s,4.9,.088);
    for(const side of [-1,1]){
     line(2.45*side,11.1*s,.08,5.8);
     line(6.6*side,12.506*s,.082,2.99);
    }
    arc(8.2*s,1.8,-PI*s,0,12);
    arc(12.425*s,6.75,-(PI-.211)*s,-.211*s,24);
   }
  }
  function basket(x,s){
   const Z=d=>z+s*d;
   const post=(u,y,v,w,h,d,c)=>B(x+u,y,Z(v),w,h,d,c);
   const rib=(u,y,v,Y,V,w,h,c)=>{
    const p=(dx,dy)=>[x+u+dx*w,y+dy*h,Z(v)];
    const q=(dx,dy)=>[x+u+dx*w,Y+dy*h,Z(V)];
    Q(p(-1,1),p(1,1),q(1,1),q(-1,1),c,1.14);
    for(const i of [-1,1])Q(p(i,1),q(i,1),q(i,-1),p(i,-1),c,i===1?.81:.94);
    Q(p(-1,-1),p(1,-1),q(1,-1),q(-1,-1),c,.62);
   };
   post(0,.023,15.968,1.024,.153,1.691,'#3c5145');
   post(0,.17,15.968,.949,.436,1.495,pole);
   post(0,.594,15.425,.413,2.858,.332,frame);
   post(0,.202,15.196,.527,1.913,.286,'#1f584a');
   solid(x,Z(15.904),1.02,1.878);
   rib(0,3.327,15.619,3.327,12.79,.163,.115,frame);
   for(const i of [-1,1]){
    rib(i*.148,.608,16.54,2.54,15.452,.036,.087,frame);
    rib(i*.114,2.163,15.418,3.316,13.71,.041,.047,pole);
    rib(i*.111,3.402,13.774,3.949,12.855,.026,.032,pole);
    post(i*.873,2.933,12.8,.069,1.061,.107,frame);
    post(i*.843,2.95,12.724,.038,.973,.028,paint);
    post(i*.283,3.088,12.739,.036,.43,.042,paint);
   }
   // Open backboard with an enamel perimeter and transparent centre.
   for(const Y of [2.891,3.962]){
    post(0,Y,12.802,1.81,.078,.103,frame);
    post(0,Y+.021,12.724,1.696,.036,.028,paint);
   }
   for(const Y of [3.063,3.497])post(0,Y,12.739,.60,.039,.042,paint);
   post(0,3.001,12.682,.172,.067,.251,'#a04d31');
   function hoop(){
    const point=(a,r,h)=>[x+r*cos(a),h,Z(12.425+r*sin(a))];
    for(let j=0;j<16;j++){
     const a=j*TAU/16,b=(j+1)*TAU/16;
     Q(point(a,.24,3.067),point(b,.24,3.067),point(b,.24,3.031),point(a,.24,3.031),'#b94621');
     Q(point(a,.24,3.067),point(b,.24,3.067),point(b,.207,3.067),point(a,.207,3.067),'#d96737');
     for(const i of [-1,1]){
      const c=a+i*.44;
      Q(point(a,.225,3.035),point(a+.043,.225,3.035),point(c+.04,.148,2.662),point(c,.148,2.662),'#dedbd1');
     }
     Q(point(a,.147,2.652),point(b,.147,2.652),point(b,.147,2.668),point(a,.147,2.668),'#ede9dc');
    }
   }
   if(t.distanceBand)t.distanceBand({max:34},hoop);else hoop();
  }
  for(let i=0;i<4;i++){
   const x=182+21*i;
   if(t.distanceBand)t.distanceBand({max:89},()=>courtCanvas(x));
   else M(29,()=>F(x,.029,z,21,34,'#4387b7'));
   // Prevent the automatic blue-window classification on green paint.
   M(12,()=>{for(const s of [-1,1])basket(x,s)});
  }
  // Link the dining-hall approach and the existing crossing behind the posts
  // to the clear walk up the middle of the apron. Never cross a green pad.
  pave(182,-226.225,3.684,16.458,'#aba691');
  for(const s of [-1,1]){
   pave(213.5,z+s*18.37,83.86,2.689,'#aaa796');
   for(const x of [192.5,213.5,234.5])pave(x,z+s*21.32,2.65,3.354,'#b4aa9c');
   for(let k=0;k<4;k++)for(let j=0;j<12;j++){
    const x=178+21*k+.657*j;
    shrub(x,z+s*(21.72+.22*N(s,x)),.517,.014,.446+.331*N(x,s),S('#63743a',.91+.21*N(j,k+3)),x);
   }
  }
 }
 // Grass in the light catches the silhouette of the curb, especially at
 // foot level. These tufts are modelled only on planted edges, not roads,
 // playing surfaces, marked paving, furniture pads or under a building.
 // They have no collision; a software view keeps just a few nearby blades.
 function meadowEdges(t){
  const campus=window.CAMPUSES?.haidian;
  if(!campus||!campus.paths||!campus.buildings)return;
  const {M,T,Q,N}=t,cpu=!!t.distanceBand;
  const grass=window.BuptSeasons?.winter?['#8e8469','#998b69','#93856c','#a99e80','#b0a589','#a2945d']:
   ['#617237','#717d3e','#69783a','#85954c','#9a9a57','#a2945d'];
  const paths=campus.paths.filter(p=>p.type!=='grass'&&p.type!=='inlay');
  function planted(x,z){
   if(paths.some(p=>abs(p.x-x)<p.w*.5+.114&&abs(p.z-z)<p.d*.5+.114))return false;
   if(campus.buildings.some(p=>abs(p.x-x)<p.w*.5+.29&&abs(p.z-z)<p.d*.5+.29))return false;
   if(x>166&&x<260&&abs(z+238)<7.45){
    return abs(x-182)>2.39&&abs(z+238)>3.67&&
     !(abs(x-207.68)<2&&abs(z+233.81)<.76)&&!(abs(x-233.42)<2&&abs(z+242.19)<.76);
   }
   return !paving(x,z);
  }
  function tufts(x,z,scale){
   const a=N(x+1,z),b=N(z,x),q=N(x,z+5);
   if((cpu&&a>.57)||!planted(x,z))return;
   const fan=TAU*b,colour=q>.937?5:Math.floor(4.8*N(x+8,z));
   const count=cpu?3:6+Math.floor(3*a);
   const size=scale*(.086+.082*q),shift=fan*.13-.34;
   for(let i=0;i<count;i++){
    const curve=N(i+x,z*3),angle=i*2.398+fan+.48*curve;
    const dx=cos(angle),dz=sin(angle);
    const width=.006+.009*N(z-i,x),reach=size*(.21+.69*curve);
    const u=x+dx*reach*.73,v=z+dz*reach*.73;
    const y=size*(1.18-.42*curve+.21*N(i,z+31));
    const tint=grass[i%4?colour:Math.floor(4.72*N(i+1,z))];
    const tip=[u+dx*reach+shift*y,y-.014,v+dz*reach-.16*y];
    const l=[u-dz*width,-.017,v+dx*width],r=[u+dz*width,-.017,v-dx*width];
    if(cpu){T(l,r,tip,tint,.882+.33*curve);continue}
    const m=u+dx*reach*.229+shift*y*.25,n=v+dz*reach*.229-.059*y;
    const la=[m-dz*width*.61,y*.664-.016,n+dx*width*.61];
    const ra=[m+dz*width*.61,y*.664-.016,n-dx*width*.61];
    Q(l,r,ra,la,tint,.67+.278*curve);
    T(la,ra,tip,tint,1.08+.26*curve);
   }
  }
  function plant(){
   for(const side of [-1,1]){
    for(let j=0;j<210;j++){
     const x=166.5+(j+.73*N(j,side))*.44;
     tufts(x,-238+side*(3.68+.47*N(j+14,side)),1.14);
     if(j%2===0)tufts(x,-238+side*(6.28+.82*N(j+3,side)),.92);
    }
    for(let j=0;j<113;j++){
     const z=-232+j*.547+.22*N(j,side);
     tufts(162+side*(4.29+.85*N(j-7,side)),z,1.16);
    }
    for(let j=0;j<94;j++){
     const x=166.34+j*1.34+.7*N(7,j+side);
     tufts(x,-144+side*(4.83+1.68*N(j,side+3)),.88);
    }
    for(let j=0;j<125;j++){
     const z=-387+j*4.66+2.37*N(j,side+1);
     tufts(side*(7.33+1.46*N(j-1,side)),z,.92);
    }
   }
   // A few less frequently clipped pockets. Keep the main lawn quieter
   // than its perimeter; there is still a continuous lawn at distance.
   for(let j=0;j<156;j++){
    const x=169+87.7*N(56,j),z=-230.51+11.92*N(52,j);
    tufts(x,z,.84);
    if(j%2===0)tufts(x+.17,z+.144,.66);
   }
  }
  M(12,()=>{if(cpu)t.distanceBand({max:14},plant);else plant()});
 }
 // The logistics office identifies the first-floor west and south doors
 // separately (not the other canteens). The base hall already supplies the
 // western one. Here the southern exit looks onto the ginkgo walk. Placement
 // within that side, bay spacing, materials and the short spur are inferred.
 function diningSouth(t){
  const {B,F,pave,M,N,S}=t;
  const building=window.CAMPUSES?.haidian?.buildings?.find(b=>b.name==='学生食堂');
  if(!building)return;
  const x=building.x+building.w*.10,z=building.z+building.d*.5;
  const f=(u,y,n,w,h,d,c)=>B(x+u,y,z+n,w,h,d,c);
  const approach=206.68;
  // Meet the footway flush, through a gap between the existing tree wells.
  pave(approach,-246.734,4.08,10.65,'#b9b2a3',.036);
  pave(x,-249.275,8.47,4.88,'#b7af9e',.0375);
  for(const s of [-1,1]){
   M(GRANITE,()=>F(approach+1.992*s,.038,-244.19,.094,5.39,'#71695b'));
   for(let j=0;j<5;j++){
    f(4.177*s,.012,1.006+j*1.126,.13,.105,1.117,S('#ab9e8a',.9+.15*N(s,j)));
   }
  }
  M(GRANITE,()=>{
   for(const [base,offset,width,rise,depth,color] of [
    [.021,1.09,7.69,.084,2.285,'#a19788'],
    [.105,.922,7.44,.1,1.94,'#b3aa9c'],
    [.205,.74,7.28,.105,1.61,'#c1b9a9']]){
    f(0,base,offset,width,rise,depth,color);
    deck(x,z+offset,width,depth,base+rise);
   }
  });
  // The handles stay inside the original 43 cm wall footprint margin.
  // There is no new collision box, so the kerb and approach stay continuous.
  const frame=(u,y,n,w,h,d,c)=>f(u,y,n-.131,w,h,d,c);
  frame(0,.309,.219,7.12,3.15,.315,'#4a4e48');
  // Three pairs of glass leaves with paired pulls and a continuous transom.
  for(let i=-3;i<3;i++){
   const u=(i+.5)*1.078;
   M(GLASS,()=>frame(u,.413,.393,1.036,2.191,.051,S('#445355',.776+.28*N(i,29))));
   M(GLASS,()=>frame(u,2.704,.394,1.034,.497,.048,'#53656b'));
   frame(u,.338,.449,1.088,.103,.073,'#888881');
   frame(u,2.592,.448,1.088,.118,.077,'#909186');
   frame(u,1.464,.447,1.042,.044,.017,'#b09c71');
   const v=u+(i%2?1:-1)*.406;
   M(STEEL,()=>{
    frame(v,1.052,.516,.036,.468,.038,'#bbc4ba');
    for(const h of [1.071,1.488])frame(v,h,.476,.032,.027,.09,'#6a6c66');
   });
  }
  for(let i=-3;i<=3;i++)frame(i*1.078,.317,.44,i%2?.097:.056,2.948,.088,'#85877e');
  // This is a shallow, column-free overhang, leaving the walk unobstructed.
  for(const s of [-1,1]){
   frame(s*3.423,.31,.245,.34,3.09,.516,'#ab9e8b');
   frame(s*3.419,.33,.275,.37,.34,.534,'#746b60');
   f(s*3.427,2.954,.904,.259,.287,1.55,'#777469');
  }
  f(0,3.193,1.031,7.798,.164,2.093,'#6b655c');
  f(0,3.344,1.068,7.913,.245,2.188,'#c4b8a3');
  f(0,3.59,1.079,7.952,.051,2.219,'#847d71');
  for(let i=-3;i<=3;i++)f(i*.996,3.155,1.132,.869,.052,.173,'#cac6b2');
 }
 // The paired courts west of the main avenue. The admissions courtyard
 // photograph and the 2011 oblique view give two DIFFERENT silhouettes:
 // single, square lift towers on the west; round-headed glazed stairs and
 // scalloped balcony parapets in the foreground. Registration against the
 // 2026 plan and Laundry table is approximate, not an as-built survey.
 function residence(bld,t){
  const {x,z,w,d,h,home}=bld,{B,Q,T,M,N,S}=t;
  const rounded=home.arc,F=home.floors,bays=rounded?6:5,sill=3.46,dy=(h-sill-.32)/(F-1);
  const pale=rounded?'#d9d6c9':'#d0d0c5',stone='#b1aba1',seam='#98998e',green='#286768';
  const mid=rounded?2.93:3.36,span=(w*.5-mid-.54)/bays;
  const flank=d/2-1.19;
  M(22,()=>B(x,.06,z,w,h-.06,flank*2,pale));
  B(x,0,z,w+.064,.46,flank*2+.091,stone);
  B(x,h-.09,z,w+.26,.18,d-.18,'#ede8db');
  B(x,h+.078,z,w-.59,.025,d-.69,'#95988f');
  B(x,h+.092,z+.26,rounded?8.3:7.1,rounded?1.14:2.83,7.27,pale);
  B(x,h+(rounded?1.21:2.885),z+.26,rounded?8.55:7.45,.167,7.53,seam);
  for(const s of [-1,1]){
   const front=s===home.face,api=section(t,x,z+d*.5*s,s);
   const {p,b,panel,stair,leaf}=api;
   // At five bays per wing the older tall blocks have continuous balcony
   // slabs. The eastern pair instead cast a fan of curved shadows.
   for(const j of [-1,1]){
    b(j*(w*.5-.271),sill,-.63,.536,h-sill,1.218,pale,22);
    b(j*(w*.5-.276),0,-.94,.57,sill,.69,stone);
    if(!rounded)for(let k=0;k<bays;k++){
     const u=j*(mid+span*k+.12);
     b(u,sill,-.62,.242,h-sill,1.18,'#dcd9ce',22);
    }
    for(let row=0;row<F;row++){
     const y=row?sill+(row-1)*dy:.39,high=row?dy:sill-.39;
     for(let k=0;k<bays;k++){
      const u=j*(mid+span*(k+.5)),a=span*.5-.057;
      const v=N(k+row*11+j,x+z+s),lod=front||row<3;
      // Each bay is a recess: aluminium sashes behind the parapet, a
      // dim soffit under the balcony, and the occasional cloth on a rail.
      panel(u,y+.135,-1.173,2*a-.11,high-.161,S('#66594d',.75+.29*v),.96);
      panel(u,y+.269,-1.15,2*a-.444,high-.487,S('#524f48',.58+.45*v),.83,22);
      panel(u,y+.325,-1.114,.084,high-.478,'#cdc6b4',.77);
      if(!row){
       panel(u,y+2.14,-1.097,2*a-.426,.09,'#c8bfae');
       for(const k of [-1,1])panel(u+k*(a-.128),.4,-1.128,.19,sill-.42,'#bcb6a9');
       continue;
      }
      if(lod){
       panel(u,y+2.01,-1.095,2*a-.441,.067,'#b5afa4',.84);
       if(v>.67)panel(u+j*(a-.69),y+.69,-1.079,.744,1.492,v>.835?'#c7bba5':'#8a8e84',.88);
      }
      if(rounded){
       const point=(q,l)=>p(u+a*q,y+l,.058-1.074*q*q);
       const n=front&&row<7?5:3;
       for(let r=0;r<n;r++){
        const l=r*2/n-1,a=(r+1)*2/n-1;
        M(22,()=>Q(point(l,.02),point(a,.02),point(a,.93),point(l,.93),pale,.93-.079*(l+a)));
        Q(point(l,.93),point(a,.93),point(a,1.006),point(l,1.006),'#f1ebda',1.01-.049*(l+a));
        T(point(l,.018),point(a,.018),p(u,y+.018,-1.178),'#8a7c68',.85);
       }
      }else{
       panel(u,y,-.021,2*a,.83,'#b8b9b1',.96,22);
       panel(u,y+.827,-.017,2*a,.112,'#ece7d7');
       panel(u,y+.938,-.022,2*a,.099,'#838980');
       Q(p(u-a,y,-1.18),p(u+a,y,-1.18),p(u+a,y,-.02),p(u-a,y,-.02),'#817668',.85);
      }
      if(lod&&v>.26){
       const fabric=['#58759c','#b44037','#354e65','#ba6640','#f1ebd7','#c78277','#82606b','#e9c683'];
       const c=fabric[Math.floor(N(row+j*3,k+z)*7.999)];
       const m=u+.53*j,l=.476+.358*v;
       panel(m,y+2.078,-.46,1.78,.031,'#babcb3',.76);
       panel(m,y+.967,-.42,l,1.055,c,.92);
       panel(m-.21,y+1.296,-.419,.064,.54,c,.78);
       if(v>.69)panel(m-.78,y+1.032,-.44,.373,1.094,'#ced6d1',.89);
      }
     }
    }
   }
   const top=rounded?h-.17:h+2.95;
   for(const k of [-1,1]){
    b(k*(mid-.53),3.185,-.494,1.07,top-3.19,1.488,pale,22);
    b(k*(mid-1.012),3.185,.287,.096,top-3.14,.085,'#ece9dc');
   }
   const r=mid-1.073;
   panel(0,3.24,.138,2*r+.051,top-3.24,green,.95,GLASS);
   for(const j of [-1,0,1])panel(j*r*.5,3.25,.196,.07,top-3.245,'#afbbb3');
   for(let i=0;i<=F;i++)panel(0,sill+i*dy*.945,.212,r*2,.066,'#94a5a2');
   if(rounded){
    // A raised semicircular white surround belongs only to these stairs.
    const arc=(a,rad,v)=>p(rad*cos(PI*a/18),top+rad*sin(PI*a/18),v);
    for(let k=0;k<18;k++){
     const R=mid-.007;
     T(p(0,top,.136),arc(k,r+.02,.136),arc(k+1,r+.02,.136),green,.94);
     Q(arc(k,r,.249),arc(k,R,.249),arc(k+1,R,.249),arc(k+1,r,.249),pale,1);
     Q(arc(k,R,.251),arc(k,R,-3.421),arc(k+1,R,-3.421),arc(k+1,R,.251),'#a7aaa0',.87+.24*sin(k*PI/18));
     Q(arc(k,R,.269),arc(k,R+.067,.269),arc(k+1,R+.067,.269),arc(k+1,R,.269),'#eae7db');
    }
   }else{
    b(0,top,-.47,mid*2+.059,.197,1.531,'#edeadf');
    b(0,top-3.124,-1.631,mid*2,3.2,1.837,pale);
   }
   if(!front){
    panel(0,.19,-1.09,mid*2,3.08,'#8e8c81');
    panel(0,.81,-1.073,mid*2-.799,1.835,'#586265',.92,GLASS);
    for(const j of [-1,0,1])panel(j*1.198,.789,-1.049,.108,1.884,'#c8c9bc');
    continue;
   }
   const topY=.437;
   stair(0,topY,-.21,6.92,3,.352,2.14,'#92877b');
   panel(0,.35,.002,7.12,3.067,'#434843',.83);
   for(const j of [-1,1]){
    leaf(j*.926,topY,.083,1.837,2.373,true);
    panel(j*2.42,topY,.039,1.097,2.775,'#334b4b',.86,GLASS);
    b(j*3.136,topY,.089,.358,2.843,.397,'#b6ad9f',22);
    b(j*3.06,topY,1.677,.222,2.846,.226,'#928877',STEEL);
    panel(j*3.06,topY+.506,1.799,.041,1.873,'#d0c3ad');
   }
   panel(0,2.85,.094,3.696,.302,'#49605b',.86,GLASS);
   b(0,3.193,.788,8.479,.196,3.695,'#65635e');
   b(0,3.38,.788,8.558,.501,3.806,'#acaa9f',PANEL);
   b(0,3.855,.788,8.644,.104,3.857,'#dbd6c9');
   for(const j of [-3,-2,-1,0,1,2,3])panel(j*1.083,3.388,2.705,.016,.446,'#827d72');
  }
  // End walls read as calm planes with a small stairwell window per
  // landing. Keep them quieter than the courtyard side.
  for(const sign of [-1,1]){
   const {b,panel}=section(t,x-sign*w*.5,z,sign,true);
   b(0,.064,.021,flank*2+.037,h-.067,.094,pale,22);
   panel(-2.16,.476,.094,2.254,h-.594,'#bebdb4',.987,22);
   for(let i=0;i<F;i++){
    const y=.99+dy*i;
    panel(-2.161,y,.112,1.43,1.657,'#555c59');
    panel(-2.161,y+.086,.122,1.252,1.519,'#4a6368',.91,GLASS);
    panel(-2.161,y+.064,.148,.073,1.576,'#dcdac9');
   }
  }
 }
 // The meandering walk belongs to the shared garden, not the road graph.
 // A low charcoal display stands on sculpted brushed-metal and blue legs;
 // no content or people from the source photograph are carried across.
 function walkZ(x){return -251.32+3.963*sin((-x-16.725)*.0885)}
 function gardenCourt(t){
  const {B,Q,T,F,M,S,N,shrub,pave}=t;
  for(const x of [-43,-122]){
   for(const s of [-1,1]){
    const z=s===1?-276:-227;
    pave(x,z+s*3.41,10.14,6.861,'#b3aaa0',.026);
    pave(x,z+s*3.386,7.571,6.672,x===-43?'#af9a87':'#aba092',.029);
    for(const j of [-1,1]){
     pave(x+j*3.73,z+s*3.43,.079,6.883,'#86786b',.032);
     for(let k=0;k<5;k++){
      shrub(x+j*(5.88+k*.94),z+s*1.641,.74,.014,.434+.176*N(k,x),k%2?'#737c48':'#687950',k);
     }
    }
   }
   // Both door axes lead down into the court; a tiny change of paving
   // separates the main ribbon from these two short lateral walks.
   for(const s of [-1,1]){
    const a=s===1?-230.59:-269.44,b=walkZ(x)+s*.042;
    pave(x,(a+b)*.5,2.131,abs(b-a),'#b69879',.027);
    for(const j of [-1,1])pave(x+j*1.09,(a+b)*.5,.089,abs(b-a),'#cfbea8',.032);
   }
  }
  const left=-158.294,right=-7.081,D=178;
  for(let i=0;i<D;i++){
   const px=left+(right-left)*i/D,nx=left+(right-left)*(i+1)/D;
   const pos=(u,v,h)=>{
    const x=px+u*(nx-px);
    return [x,h,walkZ(x)+v];
   };
   const quad=(a,b,c,d,col,h)=>Q(pos(a,c,h),pos(b,c,h),pos(b,d,h),pos(a,d,h),col,1,[0,1,0]);
   M(38.4375,()=>quad(0,1,-1.524,1.524,S('#ba896e',.992+.017*N(i,43)),.037));
   for(let q=-1;q<=1;q+=2){
    if(abs(px+43)<1.303||abs(px+122)<1.303||abs(px+86)<2.103)continue;
    quad(0,1,q*1.473,q*1.614,'#d2c3a9',.041);
    quad(0,1,q*1.455,q*1.491,'#947962',.043);
   }
   // Mortar is geometry only in the opening bays so the far view never
   // develops high-contrast aliasing on the thin course joints.
   if(!t.distanceBand)continue;
   if(px> -52){
    for(let j=-6;j<6;j++){
     const z=j*.243;
     if(i%3===0)quad(.012,.985,z+.016,z+.228,S('#c09374',.894+.168*N(i,j)),.039);
     if(j%2===0)quad(0,1,z,z+.01,'#987560',.041);
     const k=j%2===0?.5:0;
     quad(k,k+.014,z,z+.243,'#926e58',.041);
    }
   }else if(i%2===0)quad(.001,.017,-1.436,1.436,'#a1816a',.039);
  }
  const x=-30.62,z=-256.84,{p,b}=section(t,x,z,-1,true);
  solid(x,z,1.597,4.087);
  b(0,0,0,4.163,.264,1.581,'#373d38',ROCK);
  b(0,.262,0,4.041,.061,1.514,'#797973',STEEL);
  b(0,1.692,0,3.435,1.902,.502,'#a29d8c',STEEL);
  b(0,3.567,0,3.513,.100,.588,'#c8c3b1',STEEL);
  for(const j of [-1,1]){
   b(0,1.807,.271*j,3.219,1.669,.091,'#384340',PANEL);
   b(0,1.912,.323*j,3.082,1.484,.043,'#222b2c');
   b(0,1.789,.289*j,3.264,.044,.107,'#d3c8a7');
  }
  const seg=(pts,w,h,col)=>{
   for(let i=1;i<pts.length;i++){
    const pt=(k,r,d)=>{
     const [u,y]=pts[k],a=pts[max(0,k-1)],c=pts[min(pts.length-1,k+1)];
     const dx=c[0]-a[0],dy=c[1]-a[1],q=w*r*.5/hypot(dx,dy);
     return p(u+q*dy,y-q*dx,d*h*.5);
    };
    for(const d of [-1,1]){
     Q(pt(i-1,-1,d),pt(i,-1,d),pt(i,1,d),pt(i-1,1,d),col,.965+.091*d);
     Q(pt(i-1,d,-1),pt(i,d,-1),pt(i,d,1),pt(i-1,d,1),col,.783+.22*d);
    }
   }
  };
  M(STEEL,()=>seg([[-1.66,2.301],[-1.578,1.953],[-1.284,1.654],[-.897,1.469],
   [-.561,1.189],[-.452,.917],[-.595,.65],[-1.02,.388]],.357,.653,'#bcb59f'));
  const curl=[];
  for(let i=0;i<=27;i++){
   const a=i/27*PI*1.62-.36;
   curl.push([.613+1.06*cos(a),1.039+.56*sin(a)+.144*cos(a)]);
  }
  seg([[-.329,.821],[.249,1.013],[1.483,1.227],...curl.slice(4)],.197,.452,'#197cc9');
  b(.51,.326,0,.698,.07,.494,'#10588f');
  // A few small conifers and white-painted trunks break up the distant
  // block. The positions and planting density are scenery, not a tree census.
  for(const [x,z,k,r] of [
   [-37.874,-243.09,.498,7],[-55.38,-245.03,.523,5],
   [-48.27,-258.88,.389,2],[-68.3,-259.037,.539,6],
   [-65.088,-241.4,.502,4],[-82.233,-261.479,.786,8]
  ])pine(t,x,z,k,r);
  for(const [x,z] of [[-134,-228.486],[-55.175,-228.49],[-33.637,-274.333]]){
   cycleCourt(t,x,z,z> -250?1:-1);
   solid(x,z,4.69,1.844);
  }
  // Separated, low benches sit by the west end of the footpath; they do
  // not put visitors on the S-curve or the transverse walks.
  for(const [x,z] of [[-58.1,-257.591],[-72.26,-248.74],[-100.03,-244.137],[-133.37,-260.86]]){
   B(x,.026,z,3.102,.339,.872,'#918c7e');
   B(x,.344,z,3.338,.113,1.011,'#c2b091',GRANITE);
   solid(x,z,3.316,.97);
  }
  // At human scale the photo also shows dry leaves caught by the low
  // stone edging. Keep them away from the road and fade early in Canvas.
  const leafLitter=()=>{
   for(let i=0;i<372;i++){
    const x=-8.26-132.36*N(i*71.26,8.83);
    const d=N(i*.435,6.44),q=N(2.761,i*.378);
    const z=walkZ(x)+(d-.5)*(i%4?6.49:15.269);
    if(abs(x+86)<2.113)continue;
    const h=abs(z-walkZ(x))<1.61?.046:.016;
    const r=.038+.063*N(i,x),dx=r*cos(q*TAU),dz=r*sin(q*TAU);
    const hue=['#bf8332','#b7954a','#9a6535','#d99e42','#8b7e36'][i%5];
    const a=[x-dx,h,z-dz],b=[x+.732*dx,h+.015,z+.732*dz];
    T(a,b,[x+.39*dz,h+.007,z-.39*dx],hue,.868);
    T(a,b,[x-.52*dz,h+.027,z+.52*dx],hue,1.05);
   }
  };
  if(t.distanceBand)t.distanceBand({max:25},leafLitter);else leafLitter();
  // Small islands of ornamental foliage seen from the brick footpath.
  for(const [x,z] of [[-22,-259.37],[-28.317,-240.5],[-55.75,-264.43],[-59.5,-240.42],[-71.949,-252.836],[-111.29,-237.724],[-130,-241.786],[-143,-260.43]]){
   for(let j=0;j<4;j++)shrub(x+j*.831,z+.292*sin(j),.45+.41*N(x,j),.021,.56+.369*N(z,j),j%2?'#626e39':'#758445',j);
   for(let i=0;i<38;i++){
    const a=i*2.41,rad=.356+.369*N(i,z),v=.49+.57*N(i,x),r=.082;
    const l=x-.782+.175*sin(a),m=z+.171*cos(a);
    T([l-r,.024,m],[l+r,.024,m],[l+rad*cos(a),v,m+rad*sin(a)],i%3?'#668540':'#809334');
   }
  }
 }
 function grounds(t){
  fixtures.length=0;
  treads.length=0;
  const api=toolkit(t);
  gateApron(api);westWalk(api);teachingGarden(api,false);teachingGarden(api,true);limewash(api);
  for(const o of window.CAMPUSES?.haidian?.trees||[]){
   if(!o.civicTree)continue;
   const {x,z}=o;
   solid(x,z,.267,.267);
   // A tree well at the paved edges; keep the projected grating level.
   if(!(x>176&&x<225&&z< -40&&z> -49||x>22&&x<47&&z< -189&&z> -193))continue;
   api.M(GRANITE,()=>api.B(x,.026,z,1.619,.048,1.615,'#a7a091'));
   api.F(x,.076,z,1.482,1.485,'#584834');
   for(const k of [-1,1]){
    api.B(x+k*.693,.079,z,.066,.025,1.435,'#696a62');
    api.B(x,.079,z+k*.693,1.313,.025,.066,'#696a62');
   }
   for(let j=-7;j<=7;j++){
    const a=Math.abs(j)>3?.033:.403;
    for(const k of [-1,1])api.F(x+.095*j,.103,z+k*(.676+a)*.5,.037,.686-a,'#6d7068');
   }
  }
  timeGarden(api);libraryCourt(api);towerCourt(api);avenue(api);eastStreet(api);ginkgoWalk(api);courts(api);
  diningSouth(api);schoolFronts(api);gardenCourt(api);meadowEdges(api);
 }
 function model(b,t){
  if(b.home){const api=toolkit(t);api.M(PANEL,()=>residence(b,api));return true}
  if(b.name==='教二楼'||b.hdWing==='教二楼'){teachingII(b,toolkit(t));return true}
  if(b.name==='学二十九公寓'){edgeWing(b,toolkit(t));return true}
  if(b.name==='校史馆'){museum(b,toolkit(t));return true}
  if(b.name==='学生活动中心'){const api=toolkit(t);api.M(PANEL,()=>centre(b,api));return true}
  if(b.name==='科学会堂'){const api=toolkit(t);api.M(PANEL,()=>auditorium(b,api));return true}
  if(b.name==='教三楼'||b.name==='教四楼'){
   (b.name==='教三楼'?teachingIII:teachingIV)(b,toolkit(t));
   return true;
  }
  return false;
 }
/* Directional sunlight for the outdoor walks, computed from the same geometry
 * the user can approach, never from a photo. The optional RGBA8+depth16
 * target is rendered on crossing a patch boundary or changing daylight.
 * There is no extension requirement, pixel read-back or per-frame rebuild.
 * The regular CPU shadows and the original GL path remain the fallback. */
 function lightModel(){
  const side=1536, target=0x0de1; // 13.5 MiB (colour + depth) at most
  let record;
  function release(gl,s){
   if(s.tex)gl.deleteTexture(s.tex);
   if(s.depth)gl.deleteRenderbuffer(s.depth);
   if(s.fb)gl.deleteFramebuffer(s.fb);
   s.ok=false;s.tex=s.depth=s.fb=null;
  }
  function available(gl){
   if(record&&record.gl===gl)return record.ok;
   if(!gl?.createFramebuffer||!gl.FRAMEBUFFER||!gl.TEXTURE_2D)return false;
   const s=record={gl,ok:false};
   try{
    s.fb=gl.createFramebuffer();s.tex=gl.createTexture();s.depth=gl.createRenderbuffer();
    if(!s.fb||!s.tex||!s.depth)return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER,s.fb);
    gl.bindTexture(target,s.tex);
    for(const e of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(target,e,0x2600);
    for(const e of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(target,e,gl.CLAMP_TO_EDGE);
    gl.texImage2D(target,0,gl.RGBA,side,side,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,target,s.tex,0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,s.depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,side,side);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,s.depth);
    s.ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
   }catch{/* Keep the original, geometry-only contact shadows. */}
   finally{
    gl.bindTexture(target,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(!s.ok)release(gl,s);
   }
   return s.ok;
  }
  function beforeView(gl,u,id,cam,w,h,dusk,count,drawShadow){
   const state=u('hdView');
   gl.uniform4f(state,0,0,0,0);
   const sh=id==='shahe'&&window.BuptShaheSurface?.mixSun?.(gl);
   if((id!=='haidian'&&!sh)||!available(gl))return false;
   const s=record,{x,y,z}=cam,span=y>105?834:y>23?288:132;
   const step=span/6;
   // 256 texels per step; the overlap is world-locked, avoiding shimmer.
   const X=y>105?(sh?-81:52):Math.round(x/step)*step,Z=y>105?(sh?-7:-58):Math.round(z/step)*step;
   const key=[id,X,Z,span,dusk,count].join(':');
   if(key!==s.key){
    try{
     gl.bindTexture(target,null);
     gl.bindFramebuffer(gl.FRAMEBUFFER,s.fb);
     gl.viewport(0,0,side,side);
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     // Shahe uses the south-east morning light in the built east façades.
     // In the evening the long shadows reach east across the two pools.
     if(gl.uniform1f)gl.uniform1f(u('shaheScene'),sh?1:0);
     const dx=sh?(dusk?1.36:-.63):(dusk?1.22:.66), dz=dusk?-.69:-.55;
     gl.uniform2f(u('hdSlope'),dx,dz);
     gl.uniform4f(state,X,Z,1/span,1);
     if(drawShadow)drawShadow(X,Z,span,dx,dz);
     else gl.drawArrays(gl.TRIANGLES,0,count);
     s.key=key;
    }catch{s.ok=false;return false}
    finally{
     gl.uniform4f(state,0,0,0,0);
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);
     gl.viewport(0,0,w,h);
     if(!s.ok)release(gl,s);
    }
   }
   gl.uniform4f(state,X,Z,1/span,.5);
   // Unit zero is sunlight. If needed, the lake mirror binds unit one.
   gl.bindTexture(target,s.tex);
   return true;
  }
  const declarations='uniform vec4 hdView; uniform vec2 hdSlope;';
  const vertex=`
   if(hdView.w>.75){
    vec2 hdp=point.xz+point.y*hdSlope-hdView.xy;
    gl_Position=vec4(2.*hdp*hdView.z,1.-point.y*.025,1.);
    return;
   }
  `;
  const caster=`
   if(hdView.w>.75){
    if(vPoint.y<.11)discard;
    // Each campus has its own material table. Shahe 20/23 are masonry
    // and glass; the leaf clusters are 9/17/18/19. Ignore airborne spray.
    if(shaheScene>.5&&abs(m-25.)<.45)discard;
    bool canopy=shaheScene>.5?(m>16.5&&m<19.5):(abs(m-20.)<.45||abs(m-23.)<.45||abs(m-28.)<.45);
    float leaf=(abs(m-9.)<.45||canopy)?1.:0.;
    if(leaf>.5 && n(p*4.84+vPoint.y*2.71)<.36)discard;
    // Preserve sub-decimetre detail even for a tall overhang or a high roof.
    float elevation=min(255.,vPoint.y*3.);
    gl_FragColor=vec4(floor(elevation)/255.,fract(elevation),leaf,1.);
    return;
   }
  `;
  const fragment=`
   uniform highp sampler2D hdHeight;
   // Each texel represents the highest sun-facing point on this light ray.
   // Compare before interpolation to avoid stair-stepping or floating penumbrae.
   vec2 hdOcclusion(vec2 texel,float bias){
    vec4 o=texture2D(hdHeight,texel/${side}.);
    float dy=(255.*o.r+o.g)/3.-vPoint.y;
    return smoothstep(bias*.58,bias,dy)*vec2(1.,o.b);
   }
   vec3 hdSunlight(vec3 color,vec2 p){
    vec2 coord=(p+vPoint.y*hdSlope-hdView.xy)*hdView.z;
    float edge=max(abs(coord.x),abs(coord.y));
    if(edge>.49)return color;
    vec2 f=(coord+.5)*${side}.-.5;
    vec2 base=floor(f)+.5, t=fract(f);
    float footprint=1./(hdView.z*${side}.);
    float bias=vPoint.y<.1?.095:max(.16,footprint*3.42);
    vec2 a=mix(hdOcclusion(base,bias),hdOcclusion(base+vec2(1.,0.),bias),t.x);
    vec2 b=mix(hdOcclusion(base+vec2(0.,1.),bias),hdOcclusion(base+1.,bias),t.x);
    vec2 shade=mix(a,b,t.y);
    float leaf=0.;
    if(shade.y>.0){
     // Broken light through the trees; the noise is fixed in world space.
     vec2 uv=p+vPoint.y*.57;
     leaf=shade.y*(.19+.43*smoothstep(.3,.77,n(uv*3.)*.6+n(uv*11.)*.4));
    }
    // Fade relative to the moving visitor, not the snapped map centre.
    // In the overview the eye sits far south, so use the campus bounds.
    vec2 rel=abs(p+vPoint.y*hdSlope-eye.xz)*hdView.z;
    float cover=hdView.z>.002?max(rel.x,rel.y):edge*.80;
    float alpha=(shade.x-leaf)*(1.-smoothstep(.235,.404,cover));
    float strength=vPoint.y<.1?.408:.308;
    if(shaheScene>.5){
     if(abs(m-7.)<.49)strength=.22;
     if(abs(m-32.)<.49)strength=.235;
     if(abs(m-21.)<.49||abs(m-23.)<.49)strength=.16;
     if(abs(m-25.)<.49||abs(m-28.)<.49)strength=.05;
    }else if(abs(m-19.)<.49 || abs(m-25.)<.49)strength=.148;
    return color*(1.-alpha*strength*vec3(1.087,1.,.82));
   }
  `;
  return {available,beforeView,declarations,vertex,caster,fragment};
 }
 const sun=lightModel();
 // Three scales, all planted in world space. The paving and the cropped
 // field are separate materials. Neutralise the original 23 m square tint
 // shifts in turf only; do not brighten shadows from the fallback pass.
 const lawnGL=`
 if(shaheScene<.5&&m>.5&&m<1.5&&vPoint.y<0.){
  float range=length(eye-vPoint);
  float detail=1.-smoothstep(3.9,15.8,range);
  float clusters=1.-smoothstep(9.5,33.,range);
  vec2 p0=p+vec2(broad,stain)*.18;
  float cover=.41*n(p0*.135)+.32*n(p0*.81)+.15*stain+.27+.12*broad;
  float spring=n(p0*2.74)-.5;
  float curl=n(p0*11.43)-.5;
  float slope=sin((p.x+.18*p.y)*2.868+(.2+broad*.76));
  float pale=smoothstep(.701,.954,cover+spring*.154+curl*.11);
  vec3 cool=vec3(.314,.411,.267),fresh=vec3(.482,.56,.306);
  c=mix(cool,fresh,smoothstep(.32,.86,cover));
  c=mix(c,vec3(.60,.536,.33),pale*.81);
  // The edge of a curb and the margin north of the courts dry differently.
  float curb=min(abs(abs(p.x)-7.),min(abs(abs(p.x-162.)-4.),abs(abs(p.y+144.)-4.5)));
  float border=p.x>166.&&p.x<259.?min(abs(abs(p.y+238.)-3.5),abs(abs(p.y+191.)-19.65)):3.;
  float wear=(1.-smoothstep(.04,.64,min(border,curb)+curl*.13))*clusters;
  float grain0=n(p0*vec2(18.,35.))-.5;
  c=mix(c,vec3(.537,.459,.292),wear*(.39+.26*spring));
  c*=1.+.052*slope+.168*spring+clusters*(.216*curl+.138*grain0);
  if(detail>.0){
   // Oblique cuts of slender blades, not an unfiltered white-noise fleck.
   vec2 t=mat2(.904,.427,-.427,.904)*p;
   vec2 warp=vec2(spring,curl)*.78+vec2(grain0,stain)*.52;
   vec2 seed=t*vec2(29.2,11.1)+warp;
   vec2 cell=floor(seed);
   float u=h(cell),v=h(cell+vec2(9.1,3.33));
   vec2 a=fract(seed)-.5-(vec2(u,v)-.5)*.52;
   float line=a.x+(.51-v)*a.y*2.23+.54*a.y*a.y;
   float blade=(1.-smoothstep(.009,.137,abs(line)+a.y*.106))*(1.-smoothstep(.1,.37,abs(a.y)));
   vec2 q=mat2(.74,-.672,.672,.74)*p*vec2(46.2,19.3)-warp.yx;
   vec2 cellB=floor(q);
   float r=h(cellB),s=h(cellB+vec2(2.77,28.));
   vec2 b=fract(q)-.5-(vec2(s,r)-.5)*.44;
   float stalk=(1.-smoothstep(.018,.18,abs(b.x+(.51-r)*b.y*2.91-.58*b.y*b.y)))*(1.-smoothstep(.05,.41,abs(b.y)));
   float L=.074*(u-.5)+.084*(r-.5)+.142*(blade-.084)*(.25+1.32*u)-.107*(stalk-.071)*(.33+1.11*r);
   c+=vec3(1.,1.03,.656)*L*detail;
   c+=vec3(.041,.039,.01)*detail*step(.907,u)*s;
  }
 }else`;
 // Canvas fallback: instead of filling hundreds of flat squares, trace one
 // ray per scanline and step along the horizontal ground plane. Retain the
 // *same texture coordinates* while orbiting and during driving. Mip weights
 // use depth; the move/stop distinction changes only the sample density.
 let meadowTile,regularBed,fastBed,noMeadow=false;
 function seedMeadow(){
  const hash=new Uint8Array(65536),tile=new Uint8Array(65536);
  let seed=1723147;
  for(let i=0;i<65536;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   hash[i]=seed>>>24;
  }
  function bands(i,j,s){
   const q=i>>s,v=j>>s,r=1<<s,m=(256>>s)-1;
   const x=(i&(r-1))/r,z=(j&(r-1))/r;
   const a=q+(v<<8),b=((q+1)&m)+(v<<8),c=q+(((v+1)&m)<<8),d=((q+1)&m)+(((v+1)&m)<<8);
   return (hash[a]+x*(hash[b]-hash[a]))*(1-z)+(hash[c]+x*(hash[d]-hash[c]))*z;
  }
  for(let i=0;i<256;i++)for(let j=0;j<256;j++){
   const k=i+(j<<8);
   tile[k]=.43*bands(i,j,4)+.31*bands(i,j,2)+.19*bands(i,j,1)+.07*hash[k];
  }
  meadowTile={hash,tile};
 }
 function seedBed(w,h){
  const canvas=document.createElement('canvas');
  if(!canvas||typeof canvas.getContext!=='function')return null;
  canvas.width=w;canvas.height=h;
  const brush=canvas.getContext('2d');
  if(!brush||typeof brush.createImageData!=='function'||typeof brush.putImageData!=='function')return null;
  const pixels=brush.createImageData(w,h);
  if(!pixels?.data||pixels.data.length!==w*h*4)return null;
  return {canvas,brush,pixels,w,h};
 }
 function canvasMeadow(g,c,width,height,dusk,moving){
  if(noMeadow||!g?.drawImage||typeof document==='undefined'||!document.createElement||!(c?.y>0))return false;
  const scale=min(1,(moving?352:1040)/max(width,height));
  const w=max(1,Math.round(width*scale)),h=max(1,Math.round(height*scale));
  let bed=moving?fastBed:regularBed;
  try{
   if(bed?.w!==w||bed.h!==h){
    bed=seedBed(w,h);
    if(!bed)return false;
    if(moving)fastBed=bed;else regularBed=bed;
   }
   if(!meadowTile)seedMeadow();
   const {hash,tile}=meadowTile,{brush,pixels,canvas}=bed;
   const data=pixels.data;
   data.fill(0);
   const arc=2*c.aspect/(c.F*w);
   const shadow=dusk?2:0;
   const wash=dusk?[205,166,135]:[177,199,214];
   for(let j=0;j<h;j++){
    const offY=(1-(2*j+1)/h)/c.F;
    const rayY=c.front[1]+c.up[1]*offY;
    if(rayY>=-.0001)continue;
    const dist=-(c.y+.016)/rayY;
    if(dist>900)continue;
    const dx=c.side[0]*arc*dist,dz=c.side[2]*arc*dist;
    let x=c.x+(c.front[0]+c.up[0]*offY)*dist-(w-1)*.5*dx;
    let z=c.z+(c.front[2]+c.up[2]*offY)*dist-(w-1)*.5*dz;
    const fine=min(1,max(0,(12.-dist)/8.)),middle=min(1,max(0,(39.-dist)/27.));
    const fade=Math.exp(-dist*.0014),fog=1-fade;
    const R=(dusk?114:102)*fade+wash[0]*fog;
    const G=(dusk?119:125)*fade+wash[1]*fog;
    const B=(dusk?60:72)*fade+wash[2]*fog;
    let item=j*w*4;
    // Integers are used only *after* projection. The large positive
    // offset makes the wrap obey floor semantics west of the origin, too.
    for(let i=0;i<w;i++,item+=4,x+=dx,z+=dz){
     const t=tile[((1048576+x*4.7+z*.92)&255)+(((1048576+z*4.7-x*.92)&255)<<8)]-127;
     const s=tile[((1048576+x*23.1)&255)+(((1048576+z*23.1)&255)<<8)]-127;
     const cut=tile[((1048576+x*130.-z*54.)&255)+(((1048576+z*168.+x*43.)&255)<<8)]-127;
     const blade=hash[((1048576+x*60.+z*21.)&255)+(((1048576+z*20.-x*7.)&255)<<8)]-127;
     const reed=hash[((1048576+x*37.-z*13.)&255)+(((1048576+z*32.+x*9.)&255)<<8)]-127;
     const k=(t*.162+s*.121+middle*cut*.145+fine*(blade*.118+reed*.067))*fade;
     const straw=t+s-86;
     const strawLight=straw>0?straw*.29:0;
     data[item]=R+k*1.026+strawLight;
     data[item+1]=G+k-strawLight*.31;
     data[item+2]=B+k*.68-strawLight*.19+shadow;
     data[item+3]=255;
    }
   }
   window.BuptSeasons?.meadow(pixels.data);
   brush.putImageData(pixels,0,0);
   g.drawImage(canvas,0,0,width,height);
   return true;
  }catch{
   // A constrained browser may deny the intermediate 2D buffer. The
   // engine still has every original ground face and can draw it normally.
   noMeadow=true;return false;
  }
 }
 // The software path does not have a sunlight depth texture. Project the
 // three major lobes of the actual generated crown along the same light
 // vector as the neighbouring buildings. Keep the root contact separate;
 // on the old stamp, only every second trunk had a shadow, and the middle
 // of the avenue was crossed by a row of identical grey diamonds.
 function canvasTreeShade(o,i,dusk,shade,N){
  const {x,z}=o,s=o.s||1;
  const tx=dusk?1.22:.66,tz=dusk?-.69:-.55;
  const lane=abs(z+238)<5.4&&x>166&&x<260;
  const D=hypot(tx,tz),dx=tx/D,dz=tz/D;
  const bearing=N(i+10,26)*TAU;
  function brush(X,Z,rx,rz,key,alpha,count=13,contact=false){
   const points=[];
   for(let j=0;j<count;j++){
    const a=j*TAU/count+bearing,v=.824+.289*N(i+key,j);
    const u=rx*v*cos(a),w=rz*v*sin(a);
    points.push(contact?[X+u,Z+w]:[X+dx*u-dz*w,Z+dz*u+dx*w]);
   }
   shade(points,alpha);
  }
  // Low contact and a thin tapered cast leading from the foot to the crown.
  brush(x+.06*s,z+.032*s,.66*s,.54*s,17,.12,9,true);
  const H=3.13*s;
  shade([[x-dz*.141*s,z+dx*.141*s],[x+dz*.141*s,z-dx*.141*s],
   [x+H*tx+dz*.067*s,z+H*tz-dx*.067*s],[x+H*tx-dz*.067*s,z+H*tz+dx*.067*s]],.109);
  const h=(4.04+.52*N(i,67))*s,r=(1.22+.27*N(4,i))*s;
  const X=x+.1*s*sin(bearing)+tx*h,Z=z+.17*s*cos(bearing)+tz*h;
  const stretch=dusk?1.34:1.11;
  if(!lane){
   // One rounded canopy stamp is enough for the more distant tree rows.
   brush(X-.30*tx*s,Z-.30*tz*s,r*stretch*1.18,r*1.13,46,.15,18);
   return true;
  }
  brush(X,Z,r*stretch,r,46,.134,29);
  for(let j=0;j<2;j++){
   const a=bearing+j*3.03+.37,off=(.49+.51*N(i+2,j))*s,ty=(3.22+.69*N(i,j+8))*s;
   const R=(.83+.43*N(i+1,j))*s;
   brush(x+off*sin(a)+tx*ty,z+off*cos(a)+tz*ty,R*stretch,R,j+65,.109,21);
  }
  // Keep finer leaf stippling local to the dense, low ginkgo avenue.
  for(let j=0;j<35;j++){
   const a=j*2.4+bearing,sep=(.36+N(j+1,i)*1.38)*r;
   const R=.087+.301*N(j+2,i+1);
   brush(X+sep*cos(a),Z+sep*sin(a),R*stretch,R,j+81,.066+.043*N(i+3,j),6);
  }
  return true;
 }
 window.BuptHaidianPrecinct={model,grounds,blocked,paving,floorHeight,surfaceGL,sun,lawnGL,canvasMeadow,canvasTreeShade,walkZ};
})();
