/* Shahe civic quarter. 2025 school map names take precedence over the 2015
 * programme. The A/B/D footprints and elevated links follow the architects'
 * published site diagram (tuijb.lsnu.edu.cn/info/1069/1476.htm, §4.3).
 * C follows vi.bupt.edu.cn/info/1102/1082.htm and the admissions photograph.
 * Positions in the atlas, rear elevations and pane spacings are approximations.
 */
(()=>{
'use strict';
const red='#9c533d',red2='#844738',slate='#394349',alloy='#adb2b1',grit='#c8bfae',blue='#3c5660',dark='#233237';
function local(b,a){
 const {x,z}=b;
 const B=(l,r,t,k,y,h,c)=>a.box(x+(l+r)/2,y,z+(t+k)/2,r-l,h,k-t,c);
 const floor=(l,r,t,k,y,c)=>a.flat(x+(l+r)/2,y,z+(t+k)/2,r-l,k-t,c);
 // The horizontal wall coordinate increases east or south. Direction signs
 // are physical normals, not draw order, so inset panels work on both paths.
 function face(side,v,u,w,h,H,c){
   const east=side==='e'||side==='w',s=side==='w'||side==='n'?-1:1;
   const p=(i,y)=>east?[x+v,y,z+i]:[x+i,y,z+v];
   a.quad(p(u,h),p(u+w,h),p(u+w,h+H),p(u,h+H),c,east?(s>0?.98:.78):(s>0?1.02:.88),east?[s,0,0]:[0,0,s]);
 }
 function pane(side,v,u,w,h,H,n=3){
   const s=side==='w'||side==='n'?-1:1;
   face(side,v+.03*s,u,w,h,H,dark);
   for(let i=0;i<n;i++)face(side,v+.062*s,u+i*w/n+.075,w/n-.15,h+.12,H-.24,a.shade(blue,.93+.29*a.noise(i+h+u,v)));
   if(H>2.4)face(side,v+.078*s,u,w,h+H*.64,.083,slate);
 }
 function stair(start,end,front,back,yTop,n){
   const dw=(end-start)/n, dh=yTop/n, dz=back-front;
   for(let i=0;i<n;i++){
    let l=start+dw*i,r=l+dw,y=dh*i;
    B(Math.min(l,r),Math.max(l,r),Math.min(front,back),Math.max(front,back),Math.max(0,y-.22),i===0?dh:dh+Math.min(y,.22),i%2?'#b3afa5':'#c0bdb1');
   }
   for(const v of [front,back]){
     const p=(xx,yy)=>[x+xx,yy,z+v];
     for(const [lo,hi,col] of [[-.55,.19,'#8d8c85'],[.17,.34,'#bfbfb6'],[.86,.93,slate],[1.08,1.18,slate]]){
       a.quad(p(start,lo),p(end,yTop+lo),p(end,yTop+hi),p(start,hi),col);
     }
     for(let j=0;j<=n;j+=3)a.box(x+start+dw*j,dh*j+.17,z+v,.068,1,.068,slate);
   }
 }
 return {B,floor,face,pane,stair};
}
function centre(b,a){
 // VI 1040, school south elevation. Horizontal landmarks 58…803 and
 // vertical limits 84…346 in a 745 × 262 unit drawing. The east & west
 // returns use the VI 1076 / 1082 photos; only the proportions are known.
 const {B,floor,face,pane,stair}=local(b,a),M=a.mat||((m,f)=>f()),N=a.noise,S=a.shade;
 const ink='#121c28',rim='#2f3744',west='#965f53',east='#a76c5b',silver='#bec1c8';
 const block=(m,...args)=>M(m,()=>B(...args)),skin=(m,...args)=>M(m,()=>face(...args));
 const glass=(...args)=>M(23,()=>pane(...args));
 const joints=(side,v,lo,hi,y,Y,n,j,g)=>{
  const s=side==='w'||side==='n'?-1:1;
  for(let k=1;k<n;k++)skin(22,side,v+s*.015,lo+(hi-lo)*k/n,.027,y,Y-y,g);
  for(let k=1;k<j;k++)skin(22,side,v+s*.018,lo,hi-lo,y+(Y-y)*k/j,.027,g);
 };
 // The links reach two terraces framing the rear return.
 block(20,-22.88,20.32,-16.85,12.80,0,9.74,'#754d41');
 block(20,-22.88,2.,-21.4,-16.85,0,9.74,'#754d41');
 block(20,15.75,20.32,-21.4,-16.85,0,9.74,'#754d41');
 block(20,2.,15.75,-21.4,-16.85,4.46,5.28,'#754d41');
 block(20,-24.09,-14.59,12.80,19.54,0,9.46,west);
 block(20,-24.09,-22.88,-8.53,12.80,0,9.46,'#80544b');
 block(22,-23.72,-14.07,-8.54,18.07,9.46,1.29,'#7b554d');
 for(const h of [1.02,5.03]){
  for(let i=0;i<7;i++){
   glass('w',-24.09,-6.99+i*3.87,.75,h,2.19,1);
   if(i<5)glass('e',20.32,-12.4+i*5.89,2.08,h+.07,1.24,2);
  }
  if(h>4)for(const u of [-19.46,-17.69])glass('s',19.54,u,.85,4.6,2.72,1);
  glass('n',-21.4,-20.7,h>4?35.89:21.37,h,2.44,h>4?23:13);
 }
 for(let i=0;i<5;i++)glass('s',18.07,-22.96+i*1.80,.87,9.49,.86,1);
 const draw=window.ShaheDetail?.strokes;
 if(draw)for(const [off,col] of [[.054,'#51352f'],[.109,'#ebe3d0']])
  M(22,()=>draw('学生活动中心',(u,y)=>[b.x-20.05+u,8.25+y+off,b.z+19.54+off],7.64,1.16,col,a.quad));
 // Eastern, copper-coloured projecting band and the nine staggered slit
 // windows. Offsets follow the line art, rather than a repeating grid.
 block(22,4.79,21.73,12.8,18.97,0,2.66,'#725349');
 block(22,4.19,22.29,12.8,20.17,2.65,6.95,east);
 floor(4.19,22.29,12.8,20.17,2.648,'#533a30');
 joints('s',20.17,4.19,22.29,2.65,9.60,15,5,'#965f50');
 joints('e',22.29,12.80,20.17,2.65,9.60,6,5,'#935e4d');
 for(const [L,R,Y] of [[522,579,270],[592,619,253],[608,626,264],[641,688,270],[665,687,253],[693,708,270],[725,741,264],[745,776,253],[745,776,270]]){
  const u=(L-58)*.06459-24.79,w=(R-L)*.06459,y=(340-Y)*.0736;
  skin(22,'s',20.212,u-.04,w+.079,y-.053,.58,'#bd836a');
  skin(23,'s',20.281,u,w,y,.435,ink);
  if(w>1.65)skin(22,'s',20.294,u+w*.51,.046,y,.435,'#7e655c');
 }
 // Recessed entrance: the raised gallery and four first-floor panes run
 // under the main hall. Side terrace, central pier, six glazed leaves.
 floor(-14.61,4.79,12.80,22.72,.126,'#8d8780');
 block(22,-14.56,-5.02,12.8,19.32,0,4.23,'#a08c78');
 block(20,-14.58,-5.47,12.80,17.86,4.23,3.04,'#684d43');
 for(let j=0;j<4;j++)glass('s',17.86,-12.44+j*1.66,.87,4.54,2.32,1);
 glass('s',15.05,-5.05,8.23,.24,5.82,6);
 block(22,-5.23,4.24,13.,17.95,5.97,1.26,'#766b61');
 block(22,-1.86,-1.20,16.57,17.52,.13,7.07,'#a49884');
 for(const u of [-4.51,2.81])block(22,u,u+.24,14.97,16.91,.16,5.98,'#635d53');
 for(const y of [4.44,4.79,5.18])block(22,-14.52,-5.09,19.18,19.26,y,.059,slate);
 for(let i=0;i<=9;i++)block(22,-14.43+i*1.03,-14.36+i*1.03,19.17,19.26,4.23,1.01,slate);
 block(22,-5.04,4.63,16.,22.73,.033,.18,'#afa79e');
 for(let i=0;i<3;i++){
  const v=23.69-i*.334;
  block(22,-5.04,4.63,22.73,v,.016,(i+1)*.063,'#a6a39e');
  skin(22,'s',v+.01,-5.04,9.67,.042+.063*i,.029,'#cfccc5');
 }
 // Only the back courtyard stairs are inferred; the street-front volume
 // must not be broken by the formerly modelled standalone staircase.
 stair(15.56,2.08,-20.85,-16.86,4.44,26);
 block(22,-23.21,2.12,-22.,-17.,4.12,.34,'#aca797');
 // Very narrow shadow joints under the two projecting metallic blocks.
 block(22,-23.9,21.6,-21.2,16.42,9.81,6.78,'#62676b');
 block(22,-24.79,-14.07,-8.55,21.06,10.76,7.02,'#525b65');
 block(22,11.24,23.32,-12.9,19.79,9.53,7.13,'#343948');
 floor(-24.8,-14.07,-8.55,21.08,10.757,'#aea390');
 floor(11.24,23.34,-12.89,19.81,9.525,'#554e45');
 for(const [side,v,lo,hi,n,col] of [['w',-24.79,-8.55,21.06,17,'#6a7077'],['s',21.06,-24.79,-14.07,9,'#727a82'],['s',19.79,11.24,23.32,9,'#5e616b'],['e',23.32,-12.89,19.79,20,'#3d4252']]){
  const west=side==='w'||side==='s'&&lo<0,y=west?10.76:9.53,H=west?7.02:7.13;
  const step=(hi-lo)/n;
  for(let i=0;i<n;i++)skin(22,side,v+(side==='w'?-.021:.021),lo+i*step+.014,step-.021,y,H,S(west?'#59626f':side==='s'?'#4e5868':'#282d3b',.95+.1*N(i,v)));
  for(let i=1;i<4;i++)skin(22,side,v+(side==='w'?-.028:.028),lo,hi-lo,y+H*i/4,.024,col);
  skin(22,side,v+(side==='w'?-.035:.035),lo,hi-lo,y,.113,ink);
 }
 for(const [s,v,l,r,y,h] of [
  ['s',21.06,-24.16,-21.81,12.45,.62],['s',21.06,-21.07,-15.27,12.45,.62],
  ['w',-24.79,-6.73,.21,12.45,.62],['w',-24.79,2.06,4.09,12.45,.62],['w',-24.79,9.59,18.04,12.45,.62],
  ['e',23.32,-11.21,-5.21,10.68,.45],['e',23.32,4.73,11.66,10.68,.45],['e',23.32,14.45,17.02,10.68,.45],
  ['s',19.79,22.29,22.94,10.93,1.67]]){
  const d=s==='w'?-1:1;
  skin(22,s,v+d*.052,l-.044,r-l+.088,y-.049,h+.098,'#757d83');
  skin(23,s,v+d*.092,l,r-l,y,h,ink);
  skin(22,s,v+d*.111,l,r-l,y,.092,rim);
 }
 // Nine slots share ONE head. The sills stair down and then level off.
 // Middle projecting volume is ~46% of the south facade, not the whole.
 block(22,-12.35,9.96,-2.42,22.42,7.18,12.11,silver);
 floor(-12.35,9.96,-2.42,22.43,7.177,'#736d61');
 joints('s',22.42,-12.35,9.96,7.18,19.29,18,8,'#afb4bc');
 joints('e',9.96,-2.42,22.42,9.65,19.29,21,8,'#afb4bc');
 joints('w',-12.35,-2.42,22.42,7.18,19.29,21,8,'#afb4bc');
 for(let i=0;i<9;i++){
  const u=-8.5+1.785*i,low=13.45-.957*Math.min(i,4),H=16.6-low;
  skin(22,'s',22.474,u-.075,.919,low-.047,H+.104,'#e3e3db');
  skin(23,'s',22.498,u,.709,low,H,'#3a4554');
  block(22,u-.093,u+.054,22.42,22.72,low-.082,H+.17,'#a9afb6');
  block(22,u+.625,u+.769,22.42,22.677,low-.082,H+.17,'#c4c9cc');
  block(22,u-.083,u+.765,22.42,22.74,low-.10,.092,'#d6d8cf');
 }
 // Reddish wall above the pedestrian link on the north-west side, seen in
 // the BUPT admissions photo. The oblique back edges remain approximate.
 block(22,-24.07,2.87,-21.91,-8.59,5.32,13.46,'#b6755f');
 joints('n',-21.91,-24.07,2.87,5.32,18.78,13,8,'#a26856');
 joints('w',-24.07,-21.91,-8.59,5.32,18.78,7,8,'#a26856');
 for(const v of [-10.5,14.16]){
  block(22,11.45,23.20,v,v+1.36,18.26,.71,'#939198');
  for(const u of [12.1,22.25])block(22,u,u+.56,v+.31,v+1.12,16.66,1.6,'#373e48');
 }
 for(const v of [-7.26,-.03,6.17]){
  block(22,12.10,20.07,v,v+2.83,16.66,.77,'#898986');
  block(22,12.49,18.90,v+.13,v+2.58,17.43,.094,'#b7b5b1');
 }
}
function diningD(b,a){
 const {B,floor,pane,stair}=local(b,a);
 // The original SW dining wing. The name plate in older photographs says
 // 学生餐厅; this is not evidence of the newer cafeteria across Hongyan Road.
 B(-21.7,19,-22.8,18.1,0,16.65,'#aaa8a0');
 B(-24.7,9,-22.8,-14,0,14.9,red2);
 B(19,24.8,-16,2,0,16.8,red);
 B(-21.8,18,18.1,20.8,0,4,red2);
 for(const y of [4.2,12.55]){
   B(-23.2,15,11,22.55,y,4.18,red);
   for(const yy of [y,y+3.69])B(-23.3,15.1,10.9,22.62,yy,.5,grit);
   floor(-23.2,15,11,22.55,y-.01,'#746a5d');
   for(const [u,w] of [[-21,1.7],[-15,3.6],[-3,1.5],[3,3.4],[10,1.8]])pane('s',22.55,u,w,y+.53,3.11,Math.ceil(w/1.4));
   pane('w',-23.2,12.1,8,y+.66,2.92,5);
 }
 pane('s',18.1,-21.6,36.3,8.44,3.86,23);
 pane('w',-21.7,11.6,6.3,8.44,3.8);
 B(-22.6,16.8,18.1,21.7,8.2,.28,'#9e9b8e');
 for(const y of [8.73,9.03,9.38])B(-22.6,16.8,21.58,21.67,y,.064,slate);
 for(let i=0;i<23;i++)B(-22+i*1.7,-21.93+i*1.7,21.58,21.68,8.44,.96,slate);
 for(let j=0;j<4;j++){
   pane('n',-22.8,-23,30.8,1+j*3.66,2.1,17);
   pane('e',19,3.2,12.4,1+j*4,2.1,7);
   for(const z of [-10,-2,6])pane('w',-21.7,z,3.8,2+j*3.9,.71,3);
 }
 stair(4,17,22.8,20.95,4.56,25);
 B(16.99,19,18.1,22.82,4.12,.44,grit);
}
function other(b,a,office){
 const {B,pane}=local(b,a);
 const h=office?21.8:21.2,skin=office?'#aa8d75':'#a06148';
 B(-24,24,-21.6,18.2,0,h,skin);
 B(office?1:12,office?22:24,18.2,21.8,0,h-1.4,skin);
 B(-24.1,24.1,-21.7,18.24,h-.42,.55,'#c7bbae');
 B(-20,19,-17,14,h+.14,.16,'#8f8b80');
 if(!office)B(-6,2,-22,-20,0,h+.09,red2);
 for(let j=0;j<5;j++){
   const y=.94+j*4.04;
   if(office){
     for(const s of ['e','w'])for(let k=0;k<8;k++)pane(s,s==='e'?24:-24,-20+4.7*k,k===4?3.85:2.7,y,2.27,2);
     for(let k=0;k<10;k++)pane('n',-21.6,-22.5+4.54*k,2.67,y,2.32,2);
     pane('s',18.2,-22.8,21.5,y,2.37,11);
     if(j<4)pane('s',21.8,2.4,17.8,y,2.4,10);
   }else{
     pane('s',18.2,-22.5,33,y,2.61,19);pane('e',24,-18,33,y,2.46,17);
     pane('w',-24,-17,29,y,2.3,15);
     pane('n',-21.6,-22,14,y,1.35,8);pane('n',-21.6,4,18,y,1.35,9);
   }
 }
}
// South Dining Hall. The completed exterior in the Humanities welcome guide
// (2023, 食堂楼介绍 §3) supersedes the 2021 concept. Units and the hidden
// service elevations are estimates, not measured drawings. No photo textures.
function southernDining(b,a){
 const M=a.mat||((m,f)=>f()),N=a.noise,S=a.shade;
 const x=b.x-7,z=b.z-13.78,p=(u,y,v)=>[x+u,y,z+v];
 const wall='#4f5763',shade='#374054',side='#92959d',light='#bcc3c9',sil='#333d4a';
 const B=(m,l,r,t,k,y,H,c)=>M(m,()=>a.box(x+(l+r)/2,y,z+(t+k)/2,r-l,H,k-t,c));
 const F=(m,l,r,t,k,y,c)=>M(m,()=>a.flat(x+(l+r)/2,y,z+(t+k)/2,r-l,k-t,c));
 // Public faces in the recess, east return, and west stair. All glazing is
 // divided into independent panels so the top-hung lights have real depth.
 function panel(side,v,u,w,y,h,c,m=32,lum=1){
  const ax=side==='e'||side==='w',s=side==='w'||side==='n'?-1:1;
  const q=(i,h)=>ax?p(v,h,i):p(i,h,v);
  M(m,()=>a.quad(q(u,y),q(u+w,y),q(u+w,y+h),q(u,y+h),c,lum,ax?[s,0,0]:[0,0,s]));
 }
 function glass(dir,v,L,R,l,h,n,style='narrow'){
  const sign=dir==='e'||dir==='s'?1:-1,step=(R-L)/n;
  const post=(d,u,w,y,H,c,m)=>panel(dir,v+d*sign,u,w,y,H,c,m);
  const tall=style==='atrium',high=style==='high',dark=style==='dark';
  post(.027,L,R-L,l,h-l,'#16212e',22);
  const y0=l+.073,y1=h-.073;
  for(let i=0;i<n;i++){
   const u=L+i*step+.053,w=step-.096,y=high?y1-.97:Math.min(y1-.72,y0+2.43);
   const tint=S(tall?'#1a4873':high?'#204d7b':dark?'#0e1a2c':'#152942',.81+.30*N(u,h));
   post(.058,u,w,y0,y1-y0,tint,high||tall?21:23);
   if(tall){
    // Staggered transoms appear as two taller and one shorter pane.
    for(let k=1;k<5;k++){
     const jy=l+(h-l)*(k+(i%2?-.23:.11))/5;
     post(.087,u,w,jy,.083,'#14202e',22);
    }
   }else if(y1-y0>1.6){
    post(.089,u,w,y,.071,'#101a28',22);
    if(high||N(u,l)>.59){
     post(.095,u+.02,w-.04,y+.069,y1-y-.081,'#1d3244',23);
     const pt=(uu,H,d)=>dir==='e'||dir==='w'?p(v+sign*d,H,uu):p(uu,H,v+sign*d);
     const drop=high?(i%3===1?.122:.52):.188;
     M(23,()=>a.quad(pt(u,y+.1,drop),pt(u+w,y+.1,drop),pt(u+w,y1,.101),pt(u,y1,.101),high?(i%3===1?'#435963':'#0e192b'):'#192839'));
     M(22,()=>a.quad(pt(u,y+.095,drop),pt(u+w,y+.095,drop),pt(u+w,y+.137,drop),pt(u,y+.137,drop),'#697783'));
    }
    if(high){
     if(i%3!==0)post(.101,u+.12,Math.max(.15,w-.3),y-.6,.032,'#d0d6d8',28);
     post(.112,u,w,l+.71,.058,'#101621',22);
     post(.102,u+.045,w*.51,l+1.42,.029,'#bdced5',28);
    }
    if(!high&&!dark&&dir==='n'&&h>8.1&&h<9.53&&i===0){
     post(.126,u+.073,w-.186,y-.207,.039,'#9caab6',28);
     post(.126,u+.153,w-.25,y-.67,.042,'#bcc5cc',28);
    }
   }
  }
  post(.114,L,.049,l,h-l,'#0e1724',22);
  post(.112,R-.047,.047,l,h-l,'#283645',22);
  post(.128,L-.04,R-L+.08,l-.041,.072,'#79818a',22);
 }
 function balustrade(dir,v,l,r,y,n){
  const D=dir==='w'||dir==='n'?-1:1,d=(r-l)/n,bar=(u,w,H,k,c,m)=>panel(dir,v,u,w,H,k,c,m);
  bar(l,r-l,y,.064,sil,22);
  for(let j=0;j<n;j++){
   bar(l+d*j+.018,d-.036,y+.096,.78,S('#5c7c95',.78+.23*N(j,l)),21);
   panel(dir,v+D*.02,l+d*j,.033,y+.042,.912,'#a4bdcb',22);
  }
  bar(l,r-l,y+.902,.05,'#c6d8dc',22);
 }
 function parapet(l,r,t,k,H){
  B(22,l,r,t,k,H-.64,.61,'#8c96a2');
  B(22,l-.08,r+.08,t-.08,k+.08,H-.03,.048,'#3e4958');
  B(22,l-.12,r+.12,t-.12,k+.12,H+.018,.194,light);
  if(t<21.)F(22,l,r,t,k,H-.645,'#444d5c');
 }
 // Three superposed footprints. The lagoon-facing elevation is deeply
 // stepped rather than a continuous box with horizontal strip windows.
 B(32,-21.05,6.56,3.51,25.63,.38,9.22,wall);
 B(32,-21.05,-13.45,.46,3.51,.38,13.86,shade);
 B(32,-21.05,-.97,3.51,25.63,9.60,4.64,shade);
 B(32,-21.05,6.56,25.63,38.81,.38,13.85,'#93969a');
 B(32,-24.38,-21.04,21.6,38.81,.38,13.82,side);
 B(32,6.56,14.1,22.12,38.81,.38,13.62,'#595c62');
 B(32,14.1,38.44,29.2,38.81,.38,7.94,'#5f6673');
 B(32,25.23,38.44,20.24,29.2,.38,7.94,'#414b56');
 B(32,8.03,11.25,22.10,25.6,13.94,.97,'#616469');
 parapet(-21.25,.14,-.28,25.87,14.96);
 parapet(-13.42,6.75,3.34,25.8,9.95);
 parapet(-24.36,6.56,25.59,38.85,14.83);
 // Keep the glass stair return separate from the service-wing roof.
 parapet(6.54,14.11,22.08,38.83,14.24);
 parapet(14.11,38.49,29.16,38.83,8.56);
 parapet(25.23,38.46,20.24,29.13,8.56);
 // Two full-height north bays under a thin, square-ended fascia.
 for(const [l,r] of [[-13.08,-7.53],[-6.90,-1.03]])glass('n',3.51,l,r,9.94,14.26,6,'high');
 glass('e',-.97,3.72,11.07,10.05,14.22,7,'high');
 glass('e',-.97,11.61,19.14,10.05,14.22,7,'high');
 glass('e',-.97,19.76,24.28,10.05,14.22,5,'high');
 for(const l of [-13.45,-7.54,-1.09])B(32,l,l+.53,3.15,3.55,9.54,4.82,'#5d636e');
 for(const q of [3.41,11.11,19.19,24.34])B(32,-.98,-.71,q,q+.40,9.71,4.61,'#75777e');
 for(let i=0;i<9;i++){
  const l=-12.81+2.13*i+(i%3===2?.24:0);
  glass('n',3.51,l,l+.92,5.25,9.13,1);
  if(l< -11.4)glass('n',3.51,l,l+.91,.56,4.07,1,'dark');
 }
 for(let j=0;j<4;j++)for(const t of [4.29,5.69,7.0]){
  const u=t+j*4.52;
  for(const floor of [.57,5.13])glass('e',6.56,u,u+.81,floor,floor+3.9,1);
 }
 panel('e',6.585,3.54,18.55,4.64,.39,'#8c8c92',32);
 glass('n',3.51,-.17,5.59,.49,4.54,7,'dark');
 glass('n',.46,-19.94,-16.35,5.14,14.23,4,'atrium');
 for(let i=0;i<3;i++){
  const y=.76+4.65*i;
  glass('n',.46,-15.28,-14.44,y,y+3.52,1,'dark');
  glass('e',-13.45,1.24,2.48,y,y+3.52,1,'dark');
 }
 for(const y of [4.65,9.29])panel('n',.386,-21,7.58,y,.29,'#505a68',32);
 // West end: projecting glass-railed landing and two ventilation recesses.
 B(22,-22.73,-16.22,-2.35,.63,5.86,.71,'#43556c');
 F(22,-22.62,-16.23,-2.34,.59,5.84,'#192335');
 B(32,-22.72,-21.04,-.41,.51,2.56,3.32,'#112337');
 panel('n',.41,-21.2,4.78,2.47,3.40,'#101828',23);
 balustrade('n',-2.37,-22.60,-16.20,6.57,5);
 balustrade('e',-16.20,-2.37,.49,6.57,2);

 B(32,-24.41,-16.31,-2.38,.47,.37,2.33,'#666a70');
 for(const [l,r,y,h] of [[-21.05,-18.68,.74,1.2],[-18.22,-16.52,.66,.73]]){
   panel('n',-2.41,l,r-l,y,h,'#1f2b39',29);
   panel('n',-2.46,l-.045,r-l+.09,y+h,.055,'#151f2d',22);
 }
 // Upper terrace: deep brick return wall; the rectangular aperture is
 // a cut through the east-facing end, not a dark pane on the north face.
 B(32,5.41,6.56,-10.60,-6.42,.39,4.96,'#949194');
 B(32,5.41,6.56,-4.22,3.52,.39,4.96,'#969394');
 B(32,5.41,6.56,-6.42,-4.22,4.37,.98,'#8e8d91');
 B(22,5.34,6.64,-10.65,3.54,5.35,.16,'#b9b6b5');
 panel('n',-10.626,5.41,1.14,.47,4.82,'#60687a');
 panel('n',-4.244,5.44,1.10,.48,3.89,'#414953');
 // The translucent guards and metal frame return under that screen.
 B(22,-.73,5.41,-10.61,3.54,3.93,.47,'#607187');
 F(22,-.73,5.41,-10.61,3.54,3.91,'#283347');
 B(32,-.74,-.33,-10.61,2.70,.42,3.54,'#30394a');
 panel('e',-.315,-10.62,3.76,.47,3.46,'#202838');
 balustrade('n',-10.625,-.73,5.40,4.41,7);
 balustrade('e',5.40,-6.42,3.51,4.40,7);
 balustrade('e',6.76,3.46,19.24,10.16,11);
 balustrade('n',3.27,-1.22,6.78,10.16,6);
 // Vestibule under the terrace, including the high-level slot lights.
 glass('n',-6.87,-.33,5.40,.48,3.91,7,'dark');
 // Narrow apertures along the wall at the back of the porch.
 for(const u of [-10.24,-7.75,-5.08,-2.41])
  glass('n',3.48,u,u+.83,.53,4.37,1,'dark');
 for(let i=0;i<5;i++){
   const x0=1.98+i*.61;
   panel('n',-7.12,x0,.42,3.58,.034,'#bcc8d5',28);
   panel('n',-7.10,x0+.05,.35,3.31,.028,'#c9d4df',28);
 }
 // Glazed stair return behind the two-storey bays; stagger the transoms
 // rather than extending one blue ribbon through every storey.
 for(const [l,r] of [[6.73,9.71],[10.22,13.55]])glass('n',22.12,l,r,.52,13.08,4,'atrium');
 for(const l of [6.54,9.76,13.54])B(32,l,l+.45,21.77,22.15,.37,13.22,'#6f7781');
 for(let i=0;i<3;i++){
  const y=1.06+4.46*i;
  for(let k=0;k<3;k++)glass('e',14.1,23.55+1.51*k,24.41+1.51*k,y,y+3.07,1);
  if(i<2){
   for(let k=0;k<6;k++)glass('n',20.24,26.12+k*2.03,27.16+k*2.03,y+.24,y+2.39,1);
   for(let k=0;k<4;k++)glass('n',29.2,15.21+k*2.43,16.24+k*2.43,y+.21,y+2.44,1);
  }
  for(let k=0;k<4;k++){
   if(i<2)glass('e',38.44,20.73+4.4*k,24.41+4.4*k,y+.13,y+2.37,3);
   glass('s',38.81,-22.62+k*6.88,-17.18+k*6.88,y,y+3.13,4);
  }
  for(let k=0;k<(i<2?6:1);k++)glass('s',38.81,8.12+k*4.9,11.68+k*4.9,y+.31,y+2.16,3);
 }
 // West-side approach. Outside stairs and the larger bays are interpreted
 // from the construction article; the unseen stair runs are not surveyed.
 for(let j=0;j<5;j++){
  const v=1.86+4.21*j;glass('w',-21.05,v,v+3.08,5.70,13.93,4,'high');
 }
 glass('w',-21.05,6.34,16.80,.53,4.02,10,'dark');
 glass('w',-21.05,6.31,16.79,4.43,6.61,10);
 B(22,-23.12,-21.04,6.25,16.85,4.07,.35,'#939ba2');
 balustrade('w',-23.13,6.19,16.91,4.42,9);
 B(32,-24.08,-23.01,5.72,6.32,.43,8.74,'#94969b');
 B(32,-24.08,-21.03,16.84,21.67,.42,8.77,'#909195');
 B(32,-24.08,-21.03,5.72,16.84,7.39,1.8,'#9ca0a5');
 F(22,-24.08,-21.03,5.72,16.84,7.378,'#393f48');
 // Public, external west staircase between the two glass balconies.
 for(let i=0;i<19;i++){
   const zz=-.34+i*.328,yy=6.56-i*.157;
   B(22,-22.65,-21.05,zz,zz+.33,yy-.175,.18,'#878d96');
   if(i%3===0)B(22,-22.71,-22.66,zz,zz+.052,yy,.92,sil);
 }
 M(22,()=>a.quad(p(-22.7,7.48,-.34),p(-22.7,4.50,5.89),p(-22.7,4.562,5.89),p(-22.7,7.54,-.34),sil));
 B(32,-22.92,-22.62,-2.36,5.79,.42,3.34,'#545962');
 B(32,-22.92,-22.62,-2.36,.57,3.76,2.79,'#575e67');
 panel('w',-22.94,-2.14,2.42,5.12,.58,'#262e3a',29);
 for(const z0 of [7.32,10.97,14.53]){
  panel('w',-21.28,z0,.044,1.3,.96,light,22);
  panel('w',-21.28,z0+.16,.044,1.3,.96,light,22);
 }
 balustrade('w',-24.10,5.73,21.62,9.2,11);
 for(let j=0;j<4;j++)for(const k of [5.16,9.91]){
  glass('w',-24.38,28.67+j*2.42,29.79+j*2.42,k,k+3.94,1);
 }
 for(let i=0;i<25;i++){
  const h=.48+i*.173,zz=30.34-i*.341;
  B(22,-24.78,-22.0,zz-.31,zz+.028,.13,h-.10,i%3?'#a0a2a5':'#9d9fa1');
 }
 for(const [lo,hi,c] of [[.14,1.04,'#a9abb0'],[1.04,1.12,'#c6c7cb'],[1.82,1.88,sil]]){
  M(32,()=>a.quad(p(-24.81,lo,30.39),p(-24.81,lo+4.284,21.77),p(-24.81,hi+4.284,21.77),p(-24.81,hi,30.39),c));
 }
 for(let j=0;j<=8;j++)B(22,-24.84,-24.78,30.28-j*1.06,30.35-j*1.06,.96+j*.53,.9,sil);
 // North apron: straight cut edging and two three-step approaches, lawns,
 // dwarf hedge, saplings and a bent dark lamp. Heights from photo ratios.
 B(22,-24.34,14.04,-10.87,24.62,.035,.39,'#a8a8aa');
 F(12,-24.49,14.25,-10.87,24.69,.466,'#c7c6c7');
 F(12,14.12,38.57,12.88,38.93,.468,'#a9aaac');
 // The east walk meets this approach. Fit its existing edge exactly;
 // do not leave a floating strip of paving cutting into the foreground.
 F(24,-35.46,39,-19.72,-13.61,.063,'#8f8e8b');
 F(33,-35,28,-13.61,-10.89,.05,'#809253');
 // The west landing aligns with the lawn path, surfaced separately.
 F(12,-35.46,-24.58,-9.96,37.51,.087,'#a4a5a3');
 for(const [l,r] of [[-28.4,-10.53],[-5.28,9.34],[13.31,17.67]])
  F(33,l,r,-12.21,-10.97,.069,'#545f37');
 // The open lawn continues under the apron. A raised rectangle here
 // covered the west traffic lane and the crossing with a strip of grass.
 F(1,14.27,37,-4.16,12.75,.049,'#81954c');
 for(const v of [-19.83,-13.58])B(22,-35.46,39,v,v+.228,.061,.041,'#b5b6b3');
 for(const [u,w] of [[-7.75,2.34],[9.58,3.38]]){
  F(12,u,u+w,-13.60,-10.79,.071,'#c4c2c0');
  for(let j=0;j<3;j++){
    const v=-12.15+j*.435;
    B(22,u,u+w,v,v+.437,.068,.132*(j+1),'#babbbb');
    B(22,u,u+w,v-.021,v+.067,.164+.132*j,.035,'#d5d5d7');
  }
 }
 for(const [u,v] of [[-24.29,-8.14],[-5.27,5.39],[12.94,16.37]]){
  B(32,u,v,-10.93,-10.46,.06,.915,'#6c7278');
  B(22,u-.06,v+.06,-10.97,-10.38,.975,.078,'#abb4be');
 }
 const plant=window.BuptShaheBanks;
 if(plant){
  for(const [l,r] of [[-28,-10.12],[-5.18,9.31],[13.42,17.12]]){
   for(let u=l;u<r;u+=.74)plant.shrub(a,x+u,z-11.53+.18*N(u,x),.56+.19*N(u,z),.46+.16*N(u,z+3));
  }
  for(const u of [-24.33,-20.93,-18.91,-12.69,-4.10,-.91,2.63,8.04,14.63,15.71]){
   const zz=-11.78+N(9,u)*.51;
   plant.tree(a,x+u,z+zz,(u<-18?.48:.26)+.09*N(u,z),'young');
   if(u< -18){
    for(const dx of [-.78,.78])M(10,()=>a.quad(p(u+dx,0,zz),p(u+dx+.046,0,zz),p(u+.046,1.59,zz),p(u,1.59,zz),'#675945'));
   }
  }
 }
 for(const u of [-14.25,5.82]){
  const v=-13.37,black='#303641';
  B(22,u-.044,u+.044,v-.047,v+.047,.062,3.63,black);
  B(22,u-.095,u+.095,v-.083,v+.083,.056,.61,black);
  for(let j=0;j<8;j++){
   const pt=(i,off)=>p(u-.29+.29*Math.cos(i*Math.PI/8),3.39+.31*Math.sin(i*Math.PI/8)+off,v);
   M(22,()=>a.quad(pt(j,0),pt(j+1,0),pt(j+1,.041),pt(j,.041),black));
  }
  B(22,u-.86,u-.30,v-.173,v+.174,3.29,.071,black);
  B(28,u-.69,u-.44,v-.135,v+.134,3.218,.073,'#d5cbbc');
 }
}
// Hongyan Rd junction. The VI 1076 southeast view anchors this detail
// rather than applying the same large crossing to every road in Shahe.
// Units are scaled to the atlas lanes. No median rail is placed through the
// vehicle spawn line; the road network and its two directions stay intact.
function hongyan(a){
 const {box:B,flat:F,quad:Q,tri:T,shade:S,noise:N,mat:M=(_,fn)=>fn()}=a;
 const asphalt='#646364',paint='#d6d1c3',tile='#ad9d94',pale='#c6bcb1',metal='#b0b7b9',blue='#204a88';
 const line=(p,q,w,c)=>{
  const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],L=Math.hypot(dx,dy,dz);
  if(L<.0001)return;
  const unit=(u,v,r)=>[p[0]+u*dx+r*v[0],p[1]+u*dy+r*v[1],p[2]+u*dz+r*v[2]];
  const d=Math.hypot(dx,dz),e=d>.001?[dz/d,0,-dx/d]:[1,0,0],h=d>.001?[dx*dy/d/L,-d/L,dz*dy/d/L]:[0,0,1];
  for(const v of [e,h])Q(unit(0,v,-w),unit(1,v,-w),unit(1,v,w),unit(0,v,w),c,v===e?.93:1.03);
 };
 // The old central plaza and crossed strips covered the intersection.
 // Pave continuously, with a cambered margin, worn lane-edge paint and
 // four tangent fillets. The hardscape never covers the library forecourt.
 const RX=5.54,RZ=6.02,R=3.33,CX=RX+R,CZ=RZ+R;
 M(2,()=>{
  F(0,.026,0,96,2*RZ,asphalt);
  F(0,.027,0,2*RX,29.05,asphalt);
 });
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const p=(x,z,y)=>[x*sx,y,z*sz],edge=(r,t,y)=>p(CX-r*Math.cos(t),CZ-r*Math.sin(t),y);
  const n=10;
  M(3,()=>{
   F((17+CX)*sx*.5,.036,(RZ+14.51)*sz*.5,17-CX,14.51-RZ,tile);
   F((RX+CX)*sx*.5,.036,(CZ+14.51)*sz*.5,CX-RX,14.51-CZ,tile);
  });
  for(let i=0;i<n;i++){
   const t=i*Math.PI/(2*n),u=(i+1)*Math.PI/(2*n);
   M(2,()=>T(p(RX,RZ,.03),edge(R,t,.03),edge(R,u,.03),asphalt));
   M(3,()=>T(p(CX,CZ,.036),edge(R,t,.036),edge(R,u,.036),tile));
   const h=(j)=>.047+.058*Math.abs(j-n*.50)/(n*.50),y=h(i),Y=h(i+1);
   M(22,()=>{
    Q(edge(R,t,.025),edge(R,u,.025),edge(R,u,Y),edge(R,t,y),'#726965');
    Q(edge(R,t,y),edge(R,u,Y),edge(R-.22,u,Y),edge(R-.22,t,y),S(pale,.9+N(i,sx+sz)*.16));
    Q(edge(R-.22,t,.036),edge(R-.22,u,.036),edge(R-.22,u,Y),edge(R-.22,t,y),'#91867c');
   });
  }
  for(let i=0;i<6;i++){
   const u=(i+.5)/6;
   B(sx*(CX+(17-CX)*u),.034,sz*(RZ+.098),(17-CX)/6-.021,.073,.2,S(pale,.82+N(i,sx)*.17));
   B(sx*(RX+.099),.034,sz*(CZ+(14.5-CZ)*u),.206,.073,(14.5-CZ)/6-.018,S(pale,.84+N(i,sz)*.18));
  }
 }
 for(const s of [-1,1]){
  // Faded, thin, square-ended bars rather than luminous white bands.
  for(let i=0;i<13;i++){
   const z=(i-6)*.878;
   F(7.31*s,.039,z,2.92,.409,S(paint,.905+N(i,s)*.102));
   F(z*.911,.039,7.76*s,.389,2.92,S(paint,.9+N(s,i)*.109));
  }
  for(const v of [-1,1]){
   F(s*28.45,.034,v*5.69,38.66,.093,'#b5afa1');
   F(s*25.36,.035,v*5.88,32.22,.144,'#686562');
   for(let j=0;j<4;j++){
    const x=13.79+9.5*j;
    F(x*s,.036,3.21*v,3.32,.101,'#aba99f');
   }
  }
  F(9.57*s,.039,2.86*s,.143,5.15,paint);
  F(-3.16*s,.039,10.12*s,4.44,.115,paint);
  const arrow=(x,z,dx,dz,l)=>{
   const p=(u,v)=>[x+l*(u*dx+v*dz),.039,z+l*(u*dz-v*dx)];
   Q(p(0,-.10),p(2.43,-.10),p(2.43,.10),p(0,.10),paint);
   Q(p(2.04,-.33),p(3.5,0),p(2.04,.33),p(2.26,0),paint);
  };
  arrow(17.72*s,-1.58*s,-s,0,1.13);
  arrow(17.72*s,-4.30*s,-s,0,1.13);
  arrow(13.89*s,1.66*s,s,0,.99);
  arrow(13.89*s,4.35*s,s,0,.99);
  // A low segmented speed table on the street entrance, not a tall
  // striped barrier across the car's trajectory.
  for(let i=0;i<28;i++){
   const z=(i-13.5)*.378;
   F(10.97*s,.037,z,.344,.376,'#4c4944');
   if(i%2)F(10.97*s,.040,z,.266,.288,'#b09156');
  }
  for(const x of [17.65,34.15]){
   const z=5.61*s;
   F(x*s,.038,z,.72,.43,'#4b4d4b');
   for(let q=0;q<9;q++)F((x+q*.071-.27)*s,.04,z,.034,.34,'#272b2c');
  }
 }
 // Oblique corner geometry is drawn directly in world space; no image,
 // alpha sprite or billboard is laid over the crossing.
 const plane=(x,z,dx,dz)=>{
  const r=Math.hypot(dx,dz),u=dx/r,v=dz/r;
  const pt=(i,h,d=0)=>[x+u*i-v*d,h,z+v*i+u*d];
  const rect=(l,b,r,t,c,d=0)=>Q(pt(l,b,d),pt(r,b,d),pt(r,t,d),pt(l,t,d),c);
  const stroke=(u,y,U,Y,w,c,d=0)=>{
   const dx=U-u,dy=Y-y,k=w/Math.hypot(dx,dy)*.5,a=k*dx,b=k*dy;
   Q(pt(u-b,y+a,d),pt(U-b,Y+a,d),pt(U+b,Y-a,d),pt(u+b,y-a,d),c);
  };
  const poly=(points,c,d=0)=>{
   const center=pt(points.reduce((n,x)=>n+x[0],0)/points.length,points.reduce((n,x)=>n+x[1],0)/points.length,d);
   for(let i=0;i<points.length;i++)T(center,pt(...points[i],d),pt(...points[(i+1)%points.length],d),c);
  };
  return {pt,rect,stroke,poly};
 };
 // Lamps with a short blue swallow-tail counterweight, one extended arm
 // and two pearl-white emitters on the paired versions. The banners in
 // the official picture are not legible enough to transcribe.
 const lamp=(x,z,dx,dz,twin,flags=true)=>{
  const c='#194174',q=plane(x,z,dx,dz),cross=plane(x,z,-dz,dx);
  M(22,()=>{
   B(x,.04,z,.33,.15,.33,'#817971');
   B(x,.19,z,.147,1.19,.147,c);
   B(x,1.38,z,.115,5.78,.115,metal);
   B(x,7.16,z,.087,.31,.087,c);
   q.poly([[-.66,6.7],[.16,7.21],[.81,7.35],[.18,6.61],[-.19,6.57]],c);
   for(const s of twin?[-1,1]:[1]){
    line(q.pt(.02,7.06),q.pt(1.97*s,7.69),.045,c);
    line(q.pt(1.89*s,7.65),q.pt(2.46*s,7.73),.093,'#365d86');
    M(22,()=>line(q.pt(1.91*s,7.586),q.pt(2.34*s,7.63),.051,'#dee0cf'));
   }
   if(flags)for(const s of [-1,1]){
    for(const y of [2.43,3.72])line(cross.pt(s*.046,y),cross.pt(s*.59,y),.022,'#a9a7a0');
    cross.rect(s*.096,2.45,s*.542,3.69,'#9d302d');
    for(const d of [.012,-.012]){
     cross.rect(s*.115,2.54,s*.139,3.62,'#cb8464',d);
     cross.rect(s*.475,2.54,s*.488,3.62,'#d78a6d',d);
    }
   }
  });
 };
 lamp(-17.95,-6.74,0,1,false);
 lamp(15.27,6.74,0,-1,false);
 lamp(-6.37,-11.31,1,0,true);
 lamp(6.37,11.86,-1,0,true);
 lamp(15.89,-6.65,0,1,true);
 lamp(-16.57,6.69,0,-1,false);
 lamp(-46.22,-6.64,0,1,false,false);
 // South teaching elevation VI 1077: no poles or trees in the middle of
 // the approach. Two shallow planted verges frame the stair opening.
 lamp(-71.63,107.33,0,1,false,false);
 lamp(-33.11,106.99,0,1,false,false);
 const nursery=window.BuptShaheBanks;
 if(nursery){
  for(const [x,z,w,d] of [[-76.91,103.39,10.08,6.59],[-45.32,103.41,23.44,6.12]]){
   M(1,()=>F(x,.088,z,w,d,'#829550'));
   M(16,()=>{
    B(x,.066,z+d*.5,w,.058,.136,'#b4ab94');
    for(const s of [-1,1])B(x+s*w*.5,.066,z,.127,.058,d,'#b4ab94');
   });
  }
  for(const [x,z,s] of [[-78.91,103.36,1.046],[-73.91,104.13,1.186],
      [-52.21,103.33,1.126],[-47.71,102.78,.978],[-43.41,103.48,1.18],
      [-39.22,102.61,1.086],[-35.33,103.24,.96]]){
   nursery.tree(a,x,z,s,'young');
   M(22,()=>{
    const t0=N(x,z)*Math.PI*2;
    for(let i=0;i<3;i++){
     const t=t0+i*Math.PI*2/3,g=u=>[x+Math.cos(t)*.773*(1-u)+.14*s*Math.cos(t0)*u,.096+1.546*s*u,z+Math.sin(t)*.773*(1-u)+.14*s*Math.sin(t0)*u];
     line(g(0),g(1.04),.028,'#8d6c42');
     line(g(.015),g(.231),.035,'#415546');
     line(g(.929),g(.99),.037,'#374638');
    }
   });
  }
  for(let i=0;i<18;i++){
   const x=-56.21+i*1.23,z=105.78;
   B(x,.086,z,1.22,.58,.848,'#4b622b');
   nursery.shrub(a,x,z+.08*N(i,z),.88,.86+.13*N(i,x));
  }
  for(let i=0;i<12;i++)nursery.shrub(a,-81.14+i*.774,105.72-.13*N(i,74),.79,.444+.26*N(i,7));
 }
 // A four-sided kerb around the corner orchard, cut back to the sight
 // triangle shown in VI 1076. The footpath reaches the recessed entry.
 M(4,()=>{
  F(-40.38,.041,-16.3,7.44,12.61,'#ab9e91');
  F(-41.71,.042,-18.96,54.65,3.37,'#ab9e91');
  F(-15.83,.041,-28.96,3.03,23.44,'#a69783');
 });
 for(const x of [-44.2,-36.56])for(let i=0;i<5;i++)B(x,.048,-11.23-i*2.35,.19,.062,2.326,pale);
 for(const x of [-60.42,-49.81,-33.35,-23.36]){
  const w=x===-23.36?8.35:9.2;
  M(1,()=>F(x,.051,-13.83,w,6.66,'#6d7941'));
  if(window.BuptShaheBanks)for(let j=0;j<3;j++)window.BuptShaheBanks.shrub(a,x-w*.33+j*w*.33,-16.3,.83+.53*N(x,j),.68+N(j,x)*.37);
 }
 const garden=[[-17.68,-17.28],[-8.95,-17.28],[-8.95,-13.71],[-13.67,-9.38],[-17.68,-9.38]];
 for(let i=0;i<garden.length;i++){
  const [x,z]=garden[i],[u,v]=garden[(i+1)%garden.length];
  M(1,()=>T([-13.43,.082,-13.36],[x,.082,z],[u,.082,v],'#617136'));
  line([x,.08,z],[u,.08,v],.064,pale);
 }
 for(const t of window.CAMPUSES.shahe.trees){
  if(t.z>-9.31||t.z< -38||t.x> -7.3||t.x< -63.4)continue;
  if(t.x> -15.43||t.z> -17.25){
   M(22,()=>{
    const r=t.s*(t.tint?.115:.151);
    const p=(i,h)=>[t.x+r*Math.cos(i*Math.PI*.25),h,t.z+r*Math.sin(i*Math.PI*.25)];
    for(let k=0;k<8;k++)Q(p(k,.063),p(k+1,.063),p(k+1,1.14),p(k,1.14),'#bab9ad',.95+.145*Math.sin(k*.785));
   });
   // Narrow leaders break up the rounded lower canopy. A few separated
   // sprays above a thin trunk show the uneven crowns of the ginkgo row.
   if(t.tint){
    const {x,z,s,tint}=t,top=(6.31+N(x,z)*1.93)*s;
    M(10,()=>line([x,2.27*s,z],[x+.16,top,z-.05],.041,'#514a39'));
    for(let k=0;k<10;k++){
     const a0=2.4*k+x,r=(.26+1.14*(1-k/10))*(.75+.28*N(x,k))*s;
     const X=x+.13+r*Math.cos(a0),Z=z+r*Math.sin(a0),Y=(4.64*s+(top-4.64*s)*(k+.45)/10);
     M(10,()=>line([x+.10,Y-.93,Z-(Z-z)*.95],[X,Y,Z],.023,'#6c5535'));
     const w=(.32+.48*N(z,k))*(1.31-.63*k/10)*s,h=w*(.65+.69*N(k+19,z)),col=S(tint,.90+.33*N(x,k+2));
     if(!window.BuptSeasons?.winter)M(9,()=>{
      if(a.softwareLeaves?.(X,Y,Z,w,h,col,k+x,21))return;
      if(window.BuptSeasons?.current==='autumn')return window.BuptSeasons.spray(a,X,Y,Z,w,h,a0,col);
      const p=(i,y,rr)=>[X+w*rr*Math.cos(i*1.0472+a0),Y+h*y,Z+w*rr*Math.sin(i*1.0472+a0)];
      for(let j=0;j<6;j++){
       const l=p(j,-.11,.91+.16*N(j,x)),r=p(j+1,-.11,.91+.16*N(j+1,x));
       T(l,r,p(0,-.85,0),col,.71+.17*N(k,j));
       T(l,r,p(0,1,.31),col,.88+.31*N(j,k));
       T(p(j,.26,.55),p(j+.33,.04,1.37),p(j,.81,.74),col,1.10);
      }
     });
    }
   }
   if(t.tint)F(t.x,.087,t.z,.86,.86,'#51452c');
  }
 }
 // Only verified sign text is transcribed here. Other event posters are
 // omitted, and the crossing-side sign is left as a pictogram.
 if(window.BuptShaheBanks){
  for(let i=0;i<6;i++)window.BuptShaheBanks.shrub(a,-15.77+i*1.255,-10.83-i*.804,.68+.25*N(28,i),.48+.24*N(i,42));
  for(const [x,z,w,h] of [[-65.41,-22.54,1.98,1.59],[-62.76,-22.02,1.74,1.68],[-60.04,-22.18,1.93,1.26],[-57.04,-21.82,1.37,1.07],[-53.21,-21.86,2.06,1.6],[-48.4,-22.44,1.96,1.31]])window.BuptShaheBanks.shrub(a,x,z,w,h);
 }
 const plate=plane(-6.12,-9.562,1,0),label=window.ShaheDetail?.strokes;
 M(22,()=>{
  B(-6.12,.042,-9.562,.077,2.25,.077,metal);
  plate.rect(-.742,1.932,.742,2.346,'#c5cacf',.052);
  plate.rect(-.717,1.96,.717,2.318,'#173771',.061);
  if(label)label('鸿雁路',(u,y)=>plate.pt(u,y+2.142,.078),1.15,.273,'#ede9d8',Q);
  const park=plane(-7.17,-14.4,1,0);
  B(-7.17,.045,-14.4,.072,2.30,.072,metal);
  park.rect(-.368,1.88,.368,2.76,'#d7d5c6',.057);
  park.rect(-.344,1.903,.344,2.737,'#214e86',.069);
  park.rect(-.18,2,-.079,2.638,'#f9f8e0',.085);
  park.rect(-.11,2.534,.11,2.638,'#f9f8e0',.085);
  park.rect(-.11,2.298,.11,2.382,'#f9f8e0',.085);
  park.rect(.09,2.34,.193,2.59,'#f9f8e0',.085);
  const cross=plane(-17.95,-6.74,1,-.16),milk='#eeecd9',dark='#192538';
  cross.rect(-.376,1.69,.376,2.425,blue,.109);
  cross.poly([[-.321,1.779],[.321,1.779],[0,2.34]],milk,.121);
  cross.rect(-.021,2.125,.067,2.205,dark,.132);
  for(const [x,y,X,Y] of [[.01,2.132,-.035,1.974],[-.02,2.054,-.153,1.999],[.01,2.095,.115,2.038],[-.022,1.984,.119,1.871],[-.027,1.993,-.133,1.855]]){
   cross.stroke(x,y,X,Y,.038,dark,.132);
  }
  const limit=plane(12.89,6.95,-1,0),ring=Array.from({length:20},(_,i)=>[Math.sin(.314159*i),Math.cos(.314159*i)]);
  B(12.89,.044,6.95,.068,2.52,.068,'#939b9b');
  for(const [s,c,d] of [[.348,'#8e9189',-.07],[.348,'#ad2726',.038],[.29,milk,.057]])
   limit.poly(ring.map(([x,y])=>[x*s,y*s+2.488]),c,d);
  for(const path of [[[-.185,.072],[-.102,.156],[-.102,-.151]],[[.167,.141],[.025,.141],[.012,.01],[.144,.01],[.179,-.077],[.137,-.145],[.018,-.145]]]){
   for(let i=1;i<path.length;i++)limit.stroke(path[i-1][0],2.488+path[i-1][1],path[i][0],2.488+path[i][1],.048,dark,.078);
  }
 });
 // Guomai Rd meets Hongyan Rd beside the clock. The name pair is
 // confirmed by the official unveiling; the signstand itself is indicative.
 const street=(x,z,ux,uz,name)=>{
  const face=plane(x,z,ux,uz);
  M(22,()=>{
   face.rect(-.748,1.928,.748,2.35,'#c5cacf',.054);
   face.rect(-.716,1.956,.717,2.318,'#173771',.068);
   if(label)label(name,(u,y)=>face.pt(u,y+2.142,.083),1.15,.273,'#ece9de',Q);
  });
 };
 B(-255.52,.032,-7.47,.091,2.31,.091,metal);
 street(-255.52,-7.47,0,-1,'国脉路');
 street(-256.263,-7.412,1,0,'鸿雁路');
 B(-255.88,1.887,-7.438,.78,.04,.066,metal);
 // East and west approaches carry a crossing; the thinner Guomai Road
 // also gets a pair. Keep the middle of both lanes free for vehicles.
 for(const s of [-1,1]){
   const px=-250+6.37*s;
   for(let j=-5;j<=5;j++)F(px,.039,j*1.02,2.78,.377,S(paint,.92+.081*N(j,s)));
   for(let j=-4;j<=4;j++)F(-250+j*.813,.039,s*8.08,.355,2.83,S(paint,.93+.08*N(s,j)));
   F(-250+s*8.17,.041,s*2.88,.108,5.25,paint);
   F(-250-s*2.1,.041,9.86*s,3.46,.119,paint);
   for(let i=0;i<11;i++){
    const x=px+s*(3.85+i*1.29);
    B(x,.019,s*6.153,1.274,.094,.245,S(pale,.84+N(i,s)*.121));
    if(i===1||i===8){
      F(x,.041,s*5.761,.816,.305,'#474945');
      for(let j=0;j<11;j++)F(x+j*.068-.34,.042,s*5.761,.036,.257,'#2c2e2f');
    }
   }
 }
 // The short grass strip behind the plaque separates walkers from the
 // racquet court. Trunks have a white lower wrap below the new growth.
 for(const [x,z] of [[-277.65,-17.59],[-266.40,-17.38],[-268.7,-29.7]]){
   B(x,.018,z,.171,1.56,.17,'#c5c4b1');
   B(x,1.58,z,.136,1.23,.136,'#776759');
   line([x,2.64,z],[x,6.65,z],.036,'#716453');
   for(const s of [-1,1])line([x,1.88,z],[x+s*.69,3.4,z+.198*s],.064,'#716650');
 }
 if(a.crown)M(9,()=>{
   for(const [x,z] of [[-277.65,-17.59],[-266.40,-17.38],[-268.7,-29.7]]){
    for(let j=0;j<16;j++){
     const theta=3.883*j,rad=(.716+.422*N(j,x))*(1-.041*j),w=.72-.016*j;
     const X=x+Math.cos(theta)*rad,Z=z+Math.sin(theta)*rad,Y=3.28+j*.238+N(j,z)*.74;
     const col=S(j%2?'#3f653c':'#647e36',.82+N(x,j)*.277);
     line([x,Y-.97,z],[X,Y,Z],.019,'#766752');
     if(!a.softwareLeaves?.(X,Y,Z,w*.82,w*1.17,col,x+j*71,36)){
      // Slender leaders with detached leaf sprays, not stacked cones.
      const p=(u,y,d)=>[X+Math.cos(u)*d*w,Y+y*w,Z+Math.sin(u)*d*w];
      for(let q=0;q<12;q++){
       const t=q*2.401+theta,f=.058+q/12;
       const side=.52+.26*N(j+q,x),y=f*1.74-.96,r=Math.sin(f*2.72);
       const A=p(t,y-.23,.09),B=p(t+side,y+.12,.59*r),C=p(t-.25,y+.41,r),D=p(t-side,y+.16,.48*r);
       T(A,B,C,col,.87+.42*N(j+10,q));
       T(A,C,D,col,.73+.53*N(j,q+5));
       T(C,p(t-1.23,y+.28,.64*r),p(t-.61,y+.08,1.23*r),col,1.31);
      }
     }
    }
   }
 });
 if(window.BuptShaheBanks)for(const [x,z,w,h] of [[-277.01,-18.11,1.01,.69],[-275.64,-18.29,.94,.82],[-273.83,-18.19,.57,.56],[-267.01,-18.38,.81,.72],[-265.88,-18.43,.98,.92]])
   window.BuptShaheBanks.shrub(a,x,z,w,h);
 // I ♥ BUPT: planar alloy strokes with a recessed rear and a solid red
 // plinth. Proportions, red heart and colour per the official photograph.
 const prop=plane(-11.25,-11.48,1,-.941);
 M(22,()=>{
  const w=2.872;
  prop.rect(-w,.102,w,.705,'#952e32',.265);
  prop.rect(-w,.102,w,.705,'#70272d',-.228);
  Q(prop.pt(-w,.705,-.228),prop.pt(w,.705,-.228),prop.pt(w,.705,.265),prop.pt(-w,.705,.265),'#ba4540');
  for(const s of [-w,w])Q(prop.pt(s,.102,-.228),prop.pt(s,.705,-.228),prop.pt(s,.705,.265),prop.pt(s,.102,.265),'#672129');
  for(let j=-3;j<=3;j++){
   const v=prop.pt(j*.796,.107,.011);
   B(v[0],v[1],v[2],.54,.533,.54,'#7e222b');
  }
  for(const [d,c] of [[-.065,'#9ca09d'],[.053,'#f1f0e4']]){
   const face=(x,y,X,Y,w=.11)=>prop.stroke(x,y+.706,X,Y+.706,w,c,d);
   const serif=(x,z,w)=>face(x-w*.5,z,x+w*.5,z,.064);
   const post=(x,top=1,foot=0)=>{
    face(x,foot,x,top,.15);
    serif(x,top,.384);if(foot<=.02)serif(x,0,.396);
   };
   post(-2.48);
   const heart=[[-.516,.715],[-.463,.898],[-.331,.968],[-.173,.954],[0,.821],[.173,.954],[.333,.969],[.461,.901],[.514,.722],[.455,.529],[0,.038],[-.453,.512]];
   prop.poly(heart.map(([x,y])=>[x-1.641,y+.706]),d>0?'#c32b37':'#842732',d);
   const bowl=(x,b,h,w)=>{
    face(x,b,x+.267,b,.077);face(x,b+h,x+.267,b+h,.077);
    let u=x+.267,v=b;
    for(let j=1;j<=8;j++){
     const a=Math.PI*j/8,X=x+.267+w*Math.sin(a),Y=b+.5*h*(1-Math.cos(a));
     face(u,v,X,Y,.08+.078*Math.sin(a));u=X;v=Y;
    }
   };
   post(-.917);
   bowl(-.917,.526,.474,.303);bowl(-.917,0,.526,.348);
   post(.035,1,.297);serif(.718,1,.30);face(.718,.297,.718,1,.077);
   for(let j=0;j<8;j++){
    const arc=i=>[.373-.341*Math.cos(i*Math.PI/8),.299-.268*Math.sin(i*Math.PI/8)];
    face(...arc(j),...arc(j+1),.132-.008*j);
   }
   post(1.103);bowl(1.103,.453,.547,.308);
   post(2.311);
   face(1.901,1.00,2.729,1.00,.083);
   face(1.919,1,1.868,.799,.066);face(2.705,1,2.749,.79,.066);
  }
 });
}
// The 2018 exterior is a shallow, set-back second storey behind the
// entrance. See shahe-street-evidence.md. North side and depth inferred.
// Local x eastward and v south: the taller service volume remains west
// of the nearest line of trees, with an open passage to the star tower.
function clinic(b,a){
 const {B,floor,face}=local(b,a),{quad:Q,tri:T,shade:S,noise:N,mat:M=(_,fn)=>fn()}=a;
 const p=(u,y,v)=>[b.x+u,y,b.z+v],shell=(...args)=>M(20,()=>B(...args));
 const box=(...args)=>M(22,()=>B(...args)),skin=(...args)=>M(22,()=>face('s',...args));
 const white='#d6dad7',valley='#324352',cerulean='#3c7ab7',ink='#333b42';
 // Red brick and a darker ventilated base. The soffit is continuous
 // except at the set-back end of the blue metal return.
 shell(-12.73,12.79,-5.91,5.54,.14,3.91,'#9a5149');
 box(-12.77,12.82,-5.94,5.57,.041,.282,'#665859');
 shell(-11.24,7.56,-5.91,.95,4.05,3.77,'#91504b');
 shell(7.56,12.79,-5.91,-.29,4.05,3.77,'#985349');
 box(-11.3,12.89,-5.96,-.31,7.82,.11,ink);
 box(-11.42,7.57,-.37,1.02,7.82,.11,ink);
 function roof(l,r,v,w,y,h,c){
  const C=(u,z,dy=0)=>p(u,y+(z-v)/(w-v)*h+dy,z);
  M(22,()=>{
   Q(C(l,v),C(r,v),C(r,w),C(l,w),c);
   for(const x of [l,r])Q(C(x,v),C(x,w),p(x,y+h-.079,w),p(x,y+h-.079,v),S(c,.76));
   for(let j=1,n=Math.ceil((r-l)/.367);j<n;j++){
    const u=l+j*(r-l)/n;
    Q(C(u,v,.006),C(u+.051,v,.006),C(u+.051,w,.006),C(u,w,.006),S(c,.72+N(j,w)*.63));
   }
   B(l,r,w-.03,w+.055,y+h-.108,.128,S(c,1.36));
  });
 }
 roof(-13.02,8.2,.92,5.99,5.17,-.99,valley);
 roof(8.2,12.98,-.35,5.99,5.39,-1.21,'#356eaa');
 roof(5.04,12.98,-5.98,-.12,8.27,-.26,cerulean);
 roof(5.05,7.64,-.13,1.1,8.01,-.08,cerulean);
 roof(-11.47,-9.21,-5.98,1.10,8.27,-.34,cerulean);
 box(-9.21,5.04,-5.95,1.06,7.92,.054,'#594c47');
 box(-13,12.98,5.52,5.94,3.92,.23,'#9c5445');
 skin(5.96,-12.96,25.91,3.89,.073,'#713f3a');
 skin(5.588,-12.73,25.5,3.64,.245,'#83443f');
 for(const u of [-12.38,12.54])box(u-.042,u+.042,5.56,5.692,.149,3.817,'#c0bdbc');
 // Only the main facade is visible in the archived view. The three
 // darker, bare returns are capped and drained as approximations rather
 // than carrying a fictional second set of public-facing doors.
 for(const u of [-12.46,12.52]){
  box(u-.038,u+.038,-6.062,-5.932,.09,3.96,'#b9b8ba');
  for(const y of [.28,1.42,3.94])box(u-.074,u+.074,-6.061,-5.877,y,.047,'#545660');
 }
 for(const u of [-10.961,12.413]){
  box(u-.04,u+.04,-6.01,-5.919,4.06,4.01,'#b9b8ba');
  for(const y of [4.1,5.34,7.66])box(u-.059,u+.059,-6.04,-5.88,y,.037,'#545660');
 }
 box(-12.79,12.84,-5.99,-5.8,4.01,.113,'#675c56');
 box(-12.84,-11.24,-5.81,.94,4.05,.09,'#65696a');
 box(12.72,12.84,-5.95,-.24,7.9,.079,'#336199');
 box(-12.82,-12.71,-5.96,.96,4.041,.14,'#655b58');
 for(const x of [-12.861,12.844]){
  const nx=x<0?-1:1;
  box(x-.051,x+.051,3.94,4.037,.134,3.819,'#c2bdb1');
  for(const y of [.56,2.244,3.879])box(x-.081,x+.084,3.924,4.06,y,.042,ink);
  for(const v of [-3.76,-2.73,1.114]){
    const side=nx<0?'w':'e';
    M(16,()=>{
     face(side,x,v,.827,.66,.466,'#604b42');
     for(let j=0;j<6;j++)face(side,x+nx*.04,v+.045,.737,.69+.068*j,.028,'#96877c');
    });
  }
 }
 // The white transoms and verticals are visible from the path.
 function windowBay(v,l,r,y,h,n){
   const w=r-l;
   skin(v+.026,l-.058,w+.116,y-.077,h+.154,'#673c39');
   skin(v+.045,l,w,y,h,white);
   for(let i=0;i<n;i++){
    const left=l+.080+(w-.088)*i/n,width=(w-.088)/n-.078;
    M(23,()=>face('s',v+.069,left,width,y+.085,h-.165,S('#4c697d',.89+N(i,v+l)*.18)));
    skin(v+.085,left,width,y+h*.726,.056,white);
   }
   box(l-.075,r+.075,v+.06,v+.161,y-.067,.075,'#c6c0b4');
 }
 for(const [l,r,n] of [[-11.99,-8.219,4],[-6.91,-3.809,3],[3.63,5.11,2],[5.42,6.89,2],[8.26,11.9,4]])windowBay(5.54,l,r,1.012,2.07,n);
 for(const l of [-8.49,-5.06,-2.31,1.23,4.05])windowBay(.95,l,l+1.66,5.32,1.45,2);
 function cooler(x,v,y){
  box(x-.488,x+.485,v+.01,v+.47,y,.648,'#b8bec0');
  skin(v+.49,x-.45,.90,y+.059,.526,'#d6d4d2');
  const fan=(i,r,dz=0)=>p(x-.109+Math.cos(i*.5236)*r,y+.32+Math.sin(i*.5236)*r,v+.514+dz);
  M(22,()=>{
   for(let i=0;i<12;i++)T(fan(i,.231),fan(i+1,.231),fan(i,0),'#75808a');
   for(let j=0;j<4;j++)face('s',v+.524,x-.323,.437,y+.198+j*.081,.021,'#aab1b5');
  });
 }
 for(const x of [-9.87,-5.69,-.258,3.42,6.53])cooler(x,.95,5.26);
 for(const x of [-12.57,-6.55,10.63,11.91])cooler(x,5.54,.141);
 // Stair, two panels with horizontal rails, and a short drop to the east.
 skin(5.581,-2.91,5.44,.38,2.79,ink);
 box(-3.07,2.71,6.983,7.011,3.149,.175,'#3972a8');
 for(let j=0;j<6;j++){
  const u=-2.743+j*.858;
  M(23,()=>face('s',5.626,u,.785,.539,2.416,j===2||j===3?'#334758':'#496171'));
  skin(5.646,u,.785,2.514,.07,alloy);skin(5.646,u,.785,.971,.065,alloy);
 }
 for(const x of [-.313,-.122])box(x,x+.043,5.698,5.763,1.279,.69,'#e1cf9a');
 box(-2.95,2.58,5.54,6.84,3.115,.128,'#52617b');
 roof(-3.08,2.72,5.42,6.988,3.474,-.174,'#376daa');
 for(const x of [-2.941,2.436]){
  box(x-.05,x+.05,5.61,6.82,3.08,.095,alloy);
  box(x-.044,x+.044,5.738,5.809,3.017,.701,alloy);
 }
 for(const y of [4.491,5.439])box(-2.81,2.709,5.879,5.96,y,.065,ink);
 for(const x of [-2.477,-1.45,1.05,2.18])box(x-.043,x+.043,5.899,5.971,4.065,1.32,ink);
 for(const [o,c] of [[0,'#1c3b3e'],[.041,'#64b6b5']])
  M(22,()=>window.ShaheDetail?.strokes('医务室',(u,y)=>p(u-.14,4.994+y+o,5.989+o),5.12,1.27,c,Q));
 M(3,()=>floor(-4.31,12.29,5.58,9.011,.046,'#bdbeba'));
 for(const u of [-4.32,12.30])for(let i=0;i<3;i++){
   const v=5.56+1.144*i;
   box(u-.057,u+.054,v,v+1.131,.04,.069,'#b4afa9');
 }
 for(const x of [-3.1,-.46,2.18,4.82,7.46,10.10])M(16,()=>floor(x,x+.015,7.752,8.971,.052,'#9a9389'));
 box(-2.788,2.324,5.602,6.761,.051,.416,'#bba9a2');
 for(let j=0;j<3;j++){
  const h=.35-j*.092,v=6.76+j*.31;
  box(-2.54,2.299,v,v+.311,.049,h-.049,'#97625a');
  box(-2.548,2.31,v+.291,v+.326,h-.018,.032,'#bca297');
 }
 for(const z of [5.846,7.051]){
  const R=(u,y)=>p(u,.467+y-(u-2.32)*.0527,z);
  M(22,()=>{
    Q(R(2.32,0),R(9.95,0),p(9.95,.05,z),p(2.32,.05,z),'#a18e83');
    if(z>6)Q(R(2.32,0),R(9.95,0),p(9.95,.065,5.846),p(2.32,.467,5.846),'#c4b6a8');
    for(let i=0;i<=5;i++){const u=2.32+i*1.526;B(u-.023,u+.023,z-.024,z+.024,R(u,0)[1],.85,alloy);}
    for(const y of [.391,.831])Q(R(2.32,y),R(9.95,y),R(9.95,y+.043),R(2.32,y+.043),'#a1a8a4');
  });
 }
 for(const x of [-2.906,2.502]){
   const t=(i,y,r)=>p(x+Math.cos(i*Math.PI/6)*r,y,7.985+Math.sin(i*Math.PI/6)*r);
   M(22,()=>{for(let j=0;j<12;j++)Q(t(j,.05,.282),t(j+1,.05,.282),t(j+1,.535,.392),t(j,.535,.392),S('#c8b292',.87+N(j,x)*.24));});
   const Bk=window.BuptShaheBanks;
   if(Bk)Bk.shrub({...a,softwareLeaves:(u,y,v,...args)=>a.softwareLeaves?.(u,y+.504,v,...args),
                    tri:(...args)=>T(...args.map((v,i)=>i<3?[v[0],v[1]+.504,v[2]]:v))},b.x+x,b.z+7.985,.60,.829);
 }
}
function civic(b,a){
 switch(b.name){
   case '医务室':clinic(b,a);break;
   case '学生餐厅':southernDining(b,a);break;
   case '学生活动中心':centre(b,a);break;
   case '教工餐厅':diningD(b,a);break;
   case '综合办公楼':other(b,a,true);break;
   case '风味餐厅':other(b,a,false);break;
   default:return false;
 }
 return true;
}
civic.grounds=(_,a)=>{
 hongyan(a);
 function bridge(x,z,w,d){
   const L=Math.max(w,d),short=Math.min(w,d),alongX=w>d;
   const el=(u,v,y,l,s,h,c)=>a.box(x+(alongX?u:v),y,z+(alongX?v:u),alongX?l:s,h,alongX?s:l,c);
   el(0,0,4.11,L,short,.47,'#93887c');
   a.flat(x,4.10,z,w,d,'#70675c');
   for(const k of [-1,1]){
     const v=k*(short/2-.13);
     el(0,v,4.55,L,.24,.36,'#b5ada0');
     for(const y of [5.05,5.4,5.64])el(0,v,y,L,.08,.065,'#444b4b');
     for(let i=0;i<Math.ceil(L/1.52);i++)el(i*1.52-L*.5,v,4.87,.074,.074,.82,'#434f50');
   }
 }
 bridge(-75.5,-94,24,5.1);bridge(-75.5,-45.2,33,4.7);
 bridge(-102,-74.5,5.1,19);bridge(-36,-74.5,5.2,19);

};
// The recessed court can be entered on foot. Keep the tall screen,
// kitchen, and exposed stair closed, not the whole former orange box.
civic.blocks=(b,x,z)=>{
 if(b.name==='北邮星塔'){
   const u=x-b.x,v=z-b.z;
   if(u*u+v*v<21.16)return true; // central planted circle
   // Only the inclined feet come down to eye level. The other ribs are
   // high overhead. Keep the openings between the feet walkable.
   for(let i=0;i<3;i++){
    const a=(i/3+1/12)*Math.PI*2;
    const dx=.539*Math.cos(a)+.8423*Math.sin(a),dz=.539*Math.sin(a)-.8423*Math.cos(a);
    const along=u*dx+v*dz,cross=u*dz-v*dx;
    if((along-12.289)**2+cross*cross<2.52||along>10.65&&along<=12.29&&Math.abs(cross)<.54)return true;
   }
   return false;
 }
 if(b.name==='甲子钟')return Math.abs(x-b.x)<1.95&&Math.abs(z-b.z)<1.56;
 if(b.name==='学生活动中心'){
   // Only block the ground level: the silver volume projects over a
   // genuinely recessed foyer. The threshold and both sides of the
   // centre support are walkable; the masonry, glazing and pier aren't.
   const u=x-b.x,v=z-b.z,inBox=(l,r,t,k)=>u>l-.36&&u<r+.36&&v>t-.36&&v<k+.36;
   return inBox(-22.88,20.32,-21.4,12.8)||inBox(-24.09,-14.59,-8.53,19.54)||
          inBox(-14.56,-5.02,12.8,19.32)||inBox(4.79,21.73,12.8,18.97)||
          inBox(-5.05,4.79,12.8,15.05)||inBox(-4.51,-4.27,14.97,16.91)||
          inBox(2.81,3.05,14.97,16.91)||inBox(-1.86,-1.20,16.57,17.52);
 }
 if(b.name!=='学生餐厅')return;
 const u=x-(b.x-7),v=z-(b.z-13.78),inBox=(l,r,t,k)=>u>l-.34&&u<r+.34&&v>t-.34&&v<k+.34;
 return inBox(-21.05,6.56,3.5,38.81)||inBox(-24.79,-21.05,5.69,38.81)||
        inBox(-21.05,-13.45,.46,3.52)||inBox(-22.95,-21.05,-.49,5.81)||inBox(-24.41,-16.31,-2.38,.46)||
        inBox(6.55,14.1,22.06,38.81)||inBox(14.08,38.44,29.2,38.81)||
        inBox(25.23,38.44,20.22,29.22)||inBox(5.4,6.56,-10.62,-6.42)||
        inBox(5.4,6.56,-4.22,3.5)||inBox(-.74,-.33,-10.61,2.74)||inBox(-.77,5.4,-6.99,-6.84);
};
// Clinic entrance. The treatment of the ramp and three short rises
// follows the geometry above, not a prescribed or surveyed gradient.
civic.floorHeight=(x,z)=>{
 const u=x+41,v=z+139.5;
 if(u< -2.247||u>10.6||v<5.997||v>7.882)return 0;
 if(u>2.32)return v>=6.105&&v<6.84?Math.max(.013,.467-(u-2.32)*.0527):0;
 return .467*Math.max(0,Math.min(1,(7.885-v)/1.124));
};
window.BuptShaheCivicDetail=civic;
})();
