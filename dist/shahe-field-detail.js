/* Engineering Laboratory Building: school VI exterior photograph 1075.
   North courtyard elevation interpreted from map + photo. Back and interiors remain simplified. */
(()=>{
'use strict';
const stone='#96938f', plaster='#a7a39c', inset='#545d62', dark='#25383f', rail='#b3b7b8';
const mix=(a,b,t)=>a+(b-a)*t;
function mesh(b,api){
 if(b.name!=='工程实验楼')return false;
 const {box,tri,quad,shade,noise}=api;
 const X=b.x, Z=b.z-b.d/2, sx=b.w/76, d=b.d, h=b.h;
 const a=(x,y,z)=>[X+x*sx,y,Z+z], B=(x,y,z,w,t,l,c)=>box(X+x*sx,y,Z+z,w*sx,t,l,c);
 function panel(x,y,z,w,t,c,l=1){quad(a(x-w/2,y,z),a(x+w/2,y,z),a(x+w/2,y+t,z),a(x-w/2,y+t,z),c,l,[0,0,-1]);}
 function seam(x0,x1,y0,y1,z){
   for(let row=0;row<Math.floor((y1-y0)/.38);row++){let y=y0+row*.38;
     panel((x0+x1)*.5,y,z,x1-x0,.012,'#85807b',.89+.17*noise(x0,row));
     for(let x=x0+(row%2?.31:.66);x<x1-.18;x+=1.06)panel(x,y,z,.013,.35,'#8e8983',.95+.15*noise(x,row));
   }
 }
 function ribbon(x0,x1,y,z,t){
  panel((x0+x1)*.5,y,z,x1-x0,t,dark);const n=Math.round((x1-x0)/1.38);
  for(let j=0;j<n;j++){const x=mix(x0,x1,(j+.5)/n),w=(x1-x0)/n;
    panel(x,y+.06,z-.013,w-.063,t-.13,shade('#4d6167',.80+.32*noise(j,y)));
    panel(x-w/2,y,z-.025,.065,t,rail,.77);
  }
  panel((x0+x1)*.5,y+t-.032,z-.029,x1-x0,.046,rail);
 }
 // Two solid vertical cheek walls, with the stair/balcony void rendered behind their front plane.
 B(-29,0,d/2,18,h,d,stone);B(30,0,d/2,16,h,d,stone);B(1,0,d*.69,52,h,d*.62,inset);
 B(1,h-.5,d*.50,59,.59,d,plaster);B(-19,0,4.8,4,h,7.8,'#696968');
 for(let i=0;i<4;i++){
   const y=2.6+i*3.7;
   ribbon(-31.9,-28.3,y,-.012,2.15);
   ribbon(25.2,26.6,y,-.012,1.96);
   ribbon(-16,21,y,6.96,2.22);
 }
 seam(-37.9,-32.12,.21,h-.32,-.022);seam(-27.95,-20.15,.21,h-.32,-.022);
 seam(27,37.9,.21,h-.32,-.022);seam(22.1,24.75,.21,h-.32,-.022);
 // The right block has deep open horizontal slots with projecting slabs, not flush painted stripes.
 for(const y of [0,3.8,7.45,11.2,15.0]){
  B(11.7,y,2.9,22.6,.48,6.05,plaster);
  B(11.7,y+.38,-.17,22.6,y===0?.46:1.34,.22,stone);
  if(y>0)B(11.7,y+1.69,-.19,22.8,.08,.24,'#898780');
 }
 // Angled exposed runs are set back in the west opening. No interior access implied.
 function flight(x0,x1,y0,y1,z){
   const steps=13;
   for(let i=0;i<steps;i++){const x=mix(x0,x1,(i+.5)/steps),y=mix(y0,y1,(i+1)/steps);
    B(x,y-.23,z,Math.abs(x1-x0)/steps+.06,.24,2.65,'#b8b8b1');
    if(i%3===0)B(x,y,z-1.31,.058,.88,.060,rail);
   }
   const q=(x,y)=>a(x,y,z-1.29);
   quad(q(x0,y0-.08),q(x1,y1-.08),q(x1,y1-.54),q(x0,y0-.54),plaster);
   quad(q(x0,y0+.83),q(x1,y1+.83),q(x1,y1+.90),q(x0,y0+.90),rail);
 }
 for(let k=0;k<3;k++){const y=2.75+k*3.86;flight(-18,-4,y+.18,y+1.85,1.95);flight(-4,-18,y+1.85,y+3.53,4.84);B(-4,y+1.63,3.36,3.8,.27,5.33,plaster);}
 // Set-back dark entrance glazing and warm square-paved threshold.
 ribbon(0.5,20.2,.22,.93,2.51);
 B(10.3,2.7,.5,21.8,.99,1.86,plaster);
 for(let i=0;i<3;i++)B(10.4,.045+i*.125,-3.12+i*.39,19.2,.15,1.14,'#bdb3a3');
 B(10.4,.045,-6.0,25,.052,5.5,'#b4816b');
 return true;
}
function path(api,pts,width,c){
 let prev;
 for(let i=0;i<pts.length;i++){
  const [x,z]=pts[i], before=pts[Math.max(0,i-1)], after=pts[Math.min(pts.length-1,i+1)];
  const dx=after[0]-before[0],dz=after[1]-before[1],len=Math.hypot(dx,dz)||1;
  const p=[[x+dz/len*width/2,.052,z-dx/len*width/2],[x-dz/len*width/2,.052,z+dx/len*width/2]];
  if(prev)api.quad(prev[0],prev[1],p[1],p[0],c,1,[0,1,0]);prev=p;
 }
}
mesh.landscape=(campus,api)=>{
 // Photo shows curving pale pedestrian ribbons around a planted island, not a sports court.
 path(api,[[171,122],[183,109],[197,105],[213,111],[225,120],[242,119],[257,107],[274,107],[287,118]],2.75,'#b1aba1');
 path(api,[[192,104],[207,98],[221,96],[239,101],[250,112]],1.9,'#b9b1a1');
 const x=247,z=110;
 for(let i=0;i<=20;i++){const r=i*Math.PI/10, s=(i+1)*Math.PI/10, p=(a,k)=>[x+7.0*k*Math.cos(a),.055,z+4.1*k*Math.sin(a)];if(i<20)api.quad(p(r,.72),p(s,.72),p(s,1),p(r,1),'#bbb3a3',1,[0,1,0]);}
};
window.BuptShaheFieldDetail=mesh;
})();
