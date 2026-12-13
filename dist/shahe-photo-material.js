/* Owner photos, 2026-12-12: geometry and colour references only.
 * No original photos, EXIF, names, vehicles or people are published.
 * Coordinates are an interpretation of the existing atlas, not surveyed. */
(()=>{
const c=window.CAMPUSES.shahe;
const {x:wx,z:wz}=c.westPlan;
const dorm=c.buildings.find(b=>b.name==='雁南园');
for(let i=c.trees.length-1;i>=0;i--){
 const t=c.trees[i];
 if(Math.abs(t.x-dorm.x)<22.9&&t.z>dorm.z+8.5&&t.z<dorm.z+26.2)c.trees.splice(i,1);
}
const raised=[[3.62,7.32,135.15,156.85],[-7.32,-3.62,135.15,156.85]];
const names=['雁南园 · 宿舍外廊','湖边木栈道','公教楼 · 砖墙与铺地'];
const spot=(name,en,x,z,yaw,pitch,description)=>c.spots.push({name,en,x,z,yaw,pitch,description});
spot(names[0],'Dormitory arcade',dorm.x-.25,dorm.z+24.1,2.13,.221,'实拍可辨雁南园 3 号楼蓝牌、成对的灰砖窗间墙、窄百叶、首层玻璃门和坡道。此处按雁南园区位示意，实际朝向、总层数和楼背面没有测绘。');
spot(names[1],'Lakeside boardwalk',4.32,146.55,72.3,-.217,'近看横向铺板、板间暗缝、防滑细槽与斜杆栏杆。照片确证材料与构造；栏杆始末点仍是近似。');
spot(names[2],'Teaching brick and paving',-116.0,97.1,86.45,-.046,'近看灰色砂浆错缝、红砖色差及灰石板铺地。台阶和转角沿用已核对的建筑轮廓。');
spot('湖畔 · 回望公教楼','Teaching block from shore',-91.47,119,24,.188,'从北岸栈道往西，转身看公教楼、长廊和沿湖步行路。参考实拍中可见的相对关系，岸段及机位为推定。');
// VI 1076 looks across Hongyan Road towards the east return of the hall.
c.spots.push({name:'鸿雁路 · 十字路口',en:'Hongyan crossing',x:8,z:9,yaw:-43,pitch:.137,lens:2.7,source:'https://vi.bupt.edu.cn/info/1102/1076.htm',description:'穿过斑马线，银杏树下是红白色的校园字牌。灯具、标志和外墙参考校方照片，路幅与尺寸为近似。'});
c.spots.push({name:'医务室',en:'Campus clinic',x:-45.63,z:-124.86,yaw:23.66,pitch:.197,lens:1.319,source:'https://where-to-study.cn/campus-map/assets/shahe-medical-2018-BBGNo0mm.jpg',description:'在综合办公楼背后。红砖、白窗、蓝色雨棚和门前短坡依照旧照建模，现状及背面待复核。'});
c.spots.push({name:'公教楼 · 入口台阶',en:'Teaching block steps',x:-70.3,z:124.6,yaw:18,pitch:.224,lens:1.63,source:'https://vi.bupt.edu.cn/info/1102/1077.htm',description:'从蓝色路灯旁穿过绿篱的开口。站在石阶下端，能看见中间的砖墙把台阶分往两侧。步行可上到门廊，级数和两侧落差为近似。'});
c.spots.push({name:'数媒楼 · 悬挑门厅',en:'Media school · entrance',x:160.5,z:-5.6,yaw:45,pitch:0.291,lens:1.418,source:'https://where-to-study.cn/campus-map/assets/shahe-media-school-2022-BdfZNZPf.jpg',description:'浅色石材围成门框，四层七列红砖窗格悬在玻璃门厅上。楼体按校图斜置，草坪边线与背立面近似。'});
c.sources.push({title:'校园漫游档案 · 数字媒体与设计艺术学院楼（2022 年外观）',url:'https://where-to-study.cn/campus-map/assets/shahe-media-school-2022-BdfZNZPf.jpg'});
c.spots.push({name:'网安楼 · 玻璃转角',en:'Network security · corner',x:296,z:-151,yaw:-131,pitch:0.269,lens:1.926,source:'https://where-to-study.cn/campus-map/assets/shahe-network-security-2022-DqkPtWmu.jpg',description:'高处的三层玻璃嵌在深灰砖框里，下方一圈连续横窗转过楼角。主立面依旧照，侧翼、护栏深度和小路尺度近似。'});
c.sources.push({title:'校园漫游档案 · 网络空间安全学院楼（2022 年外观）',url:'https://where-to-study.cn/campus-map/assets/shahe-network-security-2022-DqkPtWmu.jpg'});
c.spots.push({name:'智动楼 · 东端敞廊',en:'Automation · east loggia',x:231,z:10.77,yaw:14,pitch:0.253,lens:1.39,source:'https://where-to-study.cn/campus-map/assets/shahe-postal-intelligent-2022-CjDMOp9_.jpg',description:'路边的灰砖窗墙在东端收出一段敞廊。2022 年图像按邮政工程组团归档，这里沿用校图上的学院名，侧翼体块按图推定。'});
c.sources.push({title:'校园漫游档案 · 智能工程与自动化学院楼（2022 年外观）',url:'https://where-to-study.cn/campus-map/assets/shahe-postal-intelligent-2022-CjDMOp9_.jpg'});
Object.assign(c.spots.find(s=>s.name==='理学楼'),{name:'理学楼',en:'Science Building',x:225.6,z:153.3,yaw:175,portraitYaw:158.5,pitch:0.223,lens:1.208,source:'https://where-to-study.cn/campus-map/assets/shahe-science-school-2022-lxGwFoSZ.jpg',description:'越过小路，白色雨棚接住通往门厅的步道。左侧能看见灰墙内折返的白色楼梯，右侧浅楼和背面形状为近似。'});
c.sources.push({title:'校园漫游档案 · 理学楼（2022 年外观）',url:'https://where-to-study.cn/campus-map/assets/shahe-science-school-2022-lxGwFoSZ.jpg'});
// 2021 courtyard photographs. Names follow the newer campus plan.
Object.assign(c.spots.find(q=>q.name==='智慧教学楼'),{x:163.475,z:76,yaw:43,pitch:.216,lens:1.343,portraitYaw:32,source:'https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-3-Ml2WLPpI.jpg',description:'隔着深灰连廊看 S1 的侧面。楼梯开口压在几条长砖带下，下面的通道通向院心。组团依竣工照拟合，北侧入口为推定。'});
c.spots.push({name:'马克思主义学院楼',en:'School of Marxism · west wall',x:173.2,z:90.123,yaw:36,pitch:.194,lens:2.069,portraitYaw:45.941,source:'https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-5-pGzVyQ37.jpg',description:'灰砖墙上的金字照照片保留繁体。墙的左侧有三级矮阶，穿过连廊就是 S1–S3 的内院；徽章纹样只作示意。'});
c.spots.push({name:'人文学院楼',en:'Humanities · projecting bays',x:216.5,z:69.97,yaw:74,pitch:.263,lens:1.313,source:'https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-2-DmHUeIJA.jpg',description:'沿内院看向东端，两个突出窗组错开一层。门廊向前伸出，脚下浅色拼铺与草地相嵌。校图用于楼名，实景照用于院落造型。'});
c.spots.push({name:'S1–S3 · 拼色内院',en:'S1–S3 · courtyard',x:231.9,z:62.16,yaw:-88,pitch:.216,lens:1.38,source:'https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-1-W3d5ZIYi.jpg',description:'灰砖教学楼之间是一片开敞内院。浅石、暗灰与红褐色铺装在草坪间折过去，远端的廊口连回校园路。'});
c.sources.push({title:'北京邮电大学 · 2021 年校区建设报道（新浪转载）',url:'https://news.sina.com.cn/c/2021-05-25/doc-ikmxzfmm4621265.shtml'});
for(const [label,url] of [['西侧连廊','https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-3-Ml2WLPpI.jpg'],['院名墙与入口','https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-5-pGzVyQ37.jpg'],['院内凸窗','https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-2-DmHUeIJA.jpg'],['庭院铺地','https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-1-W3d5ZIYi.jpg']]){
  c.sources.push({title:'校园漫游档案 · 教室楼 S1、实验楼 S2S3（2021 年） · '+label,url});
}
// Thin the legacy row within the planted court; use individual trees
// along the brick wall and retain the central walk to the north doors.
for(let i=c.trees.length-1;i>=0;i--){
 const {x,z}=c.trees[i];
 if(x>177&&x<260&&z>157&&z<210||x>163.5&&x<250&&z>41&&z<101)c.trees.splice(i,1);
}
for(const t of c.trees){
 if(t.z< -10&&t.z> -17&&t.x< -35&&t.x> -38)t.x=-34.97;
 if(t.z< -10&&t.z> -17&&t.x< -43&&t.x> -46)t.x=-45.41;
 if(t.z< -19&&t.z> -44&&Math.abs(t.x+10)<2.23)t.tint='#b58428';
}
for(const [x,z,s,tint] of [
 [-16.14,-14.62,.96,'#b88a24'],[-12.11,-14.89,1.18,'#ad8424'],[-9.89,-16.11,1.12,'#d39025'],
 [-10.85,-27.80,1.04,'#bb7e18'],[-10.74,-34.52,1.24,'#b77b17'],
 [-26.16,-15.97,.96,'#a6923a'],[-31.58,-15.82,1.16,'#b18b27']
])c.trees.push({x,z,s,tint});
for(const [name,args] of [
 ['公共教学楼',{x:-41.33,z:114.97,yaw:-34,pitch:.202,lens:1.52}],
 [names[0],{lens:2.14}],
 [names[1],{lens:1.516}],
 [names[2],{lens:2.21}],
 ['湖畔 · 回望公教楼',{lens:1.63}]
]){
 const s=c.spots.find(x=>x.name===name);
 if(s)Object.assign(s,args);
}
const westEvidence='https://www.sohu.com/a/870071214_121123521';
const westNames='https://xxgk.bupt.edu.cn/__local/5/8A/F3/B95730D47B00E816CC7BBDDC01F_85C77C55_3191D.pdf#page=3';
const westUse='https://hq.bupt.edu.cn/info/1010/1613.htm';
const westBound='https://ggzyfw.beijing.gov.cn/jyxxgcjszbjh/20240819/4637310.html';
c.sources.push({title:'沙河研究生宿舍 · 规划总平和设计透视图（昌平公示转载）',url:westEvidence});
c.sources.push({title:'北邮教育收费公示 · 雁西园 1–4 号原名对应关系（第 3 页）',url:westNames});
c.sources.push({title:'后勤部 · 雁西园 1–4 号楼洗衣房试运营',url:westUse});
c.sources.push({title:'北京市 · 研究生宿舍二期地块四至',url:westBound});
c.spots.push({name:'雁西园',en:'Yanxi Garden',x:wx(-441.079),z:wz(155.211),yaw:123,pitch:.251,lens:1.354,source:westEvidence,description:'过甲子钟沿国脉西路向南，右手便是雁西园。学校已确认 1–4 号楼对应原研究生宿舍 B1–B4，围绕一片长草坪。建筑外观依规划图重建，不是竣工照。'});
c.spots.push({name:'雁西园 · 院心草坪',en:'Yanxi · lawn court',x:wx(-428.713),z:wz(197.536),yaw:87,pitch:.224,lens:1.232,source:westUse,description:'沿着草坪边沿望向东端。两侧各有两座转角宿舍，成排浅色窗格在门厅下断开。草地依总平，坐凳和门廊尺寸为示意。'});
c.spots.push({name:'雁西园 · 斜向转角',en:'Yanxi · angled wing',x:wx(-461.63),z:wz(223.95),yaw:45,pitch:.332,lens:1.196,source:westEvidence,description:'西侧两栋短翼沿地块边缘转折，其中一幢明显倾斜。按规划展示西侧 5、6 号楼组团，尚无足够证据确认各自楼号、交付状态或外墙颜色。'});
const outsideWest='https://zsb.bupt.edu.cn/__local/D/86/FD/4E653D6374DC6409ACC6CDB3E24_7D030540_15B820.jpg';
const insideWest='https://zsb.bupt.edu.cn/__local/F/E0/39/D843FDBBEA69A377C7FBB621117_3E213F3E_A4F4B.png';
c.sources.push({title:'本科招生网 · 西门红砖校名墙与花带',url:outsideWest});
c.sources.push({title:'本科招生网 · 西门中央码柱及车道栏杆',url:insideWest});
// Tree on the right edge of the inbound photograph. The planting
// position is an estimate behind the coping, outside the footpath.
for(const [x,z,s,tint] of [
 [-438.54,22.04,1.81,'#426938'],[-441.773,20.679,1.439,'#365f33'],[-438.328,20.518,1.056,'#3e6034'],[-435.67,21.32,1.746,'#477549'],[-438.63,26.47,1.47,'#53753b'],
 [-431.82,24.246,1.23,'#315c3f'],[-434.63,25.486,1.31,'#43744b']
])c.trees.push({x,z,s,tint});
c.spots.push({name:'西门 · 校名墙',en:'West Gate · name wall',x:-449.46,z:19.278,yaw:43.31,pitch:.256,lens:1.847,source:outsideWest,description:'面向校园，金色校名落在右手的红砖墙上。白色镂空门架从砖墙后探出，绿篱下铺着黄、红、紫三色花带。'});
c.spots.push({name:'西门 · 出校侧',en:'West Gate · outgoing lanes',x:-416.32,z:-.11,yaw:270,pitch:.065,lens:1.709,source:insideWest,description:'鸿雁路在这里分成两股车道。中间的四格方柱比两侧门架低，行人走栏杆外的开口。图案为示意，不能扫码。'});
const entryGuide='https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1';
c.spots.push({name:'基建修缮部',en:'Campus maintenance',x:-446.26,z:-11.762,yaw:23.74,pitch:.197,lens:1.358,source:entryGuide,description:'西门北侧的白色小楼。对照校方入口照片，可以看到屋顶六个红字、两层窄窗和窗下的空调外机。背面与门的位置为近似。'});
for(let j=c.trees.length-1;j>=0;j--){
 const {x,z}=c.trees[j];
 if(x< -254.5&&x> -475&&z>30&&z<229)c.trees.splice(j,1);
}

// Preserve both long views. Gaps are tied to courtyard entrances; trees
// stay OUTSIDE road, footpath, turn-in splays and the arcade camera.
// Colours and planting are a seasonal interpretation, not an inventory.
const residenceTrees=[];
for(const [x,start,end,step,clear] of [
  [-244.57,22,219,9.27,[30,56,60.4,91,158.7,223]],
  [-259.1,18,219,9.6,[130.45,144,157.2,190.45,225.15]],
  [-152.8,23,219,8.96,[30,56,60.4,175.7,187.9,223]]
]){
 for(let z=start,i=0;z<end;z+=step,i++){
  const depth=z+.44*Math.sin(i*7.1+x);
  if(clear.some(t=>Math.abs(depth-t)<4.1)||c.trees.some(q=>Math.hypot(x-q.x,depth-q.z)<4.55))continue;
  const t={x:x+.195*Math.sin(.62*i),z:depth,s:(x===-152.8?1.14:1.51)+.203*Math.sin(i*5.1+x)};
  if(i%6===1||i%6===2)t.tint=x< -250?'#b58835':'#ad782f';
  c.trees.push(t);
  residenceTrees.push(t);
 }
}
// Yanxi Garden: the municipal site plan and the published design view,
// NOT photos of the current elevations. Local axes are deliberately
// shared by the roof, wall segments and the walkable corner mask.
function yanxiSolid(b,x,z){
 const ring=b.yanxi?.ring;
 if(!ring)return;
 if(Math.abs(b.x-x)>b.w/2+.49||Math.abs(b.z-z)>b.d/2+.49)return false;
 let within=false;
 for(let i=0;i<ring.length;i++){
   const [u,v]=ring[i],[U,V]=ring[(i+1)%ring.length];
   const a=U-u,g=V-v,t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*g)/(a*a+g*g)));
   if((u+a*t-x)**2+(v+g*t-z)**2<.451**2)return true;
   if((v>z)!==(V>z)&&x<u+(z-v)*a/g)within=!within;
 }
 return within;
}
function westWing(b,api){
 const {quad:Q,mat:M,noise:N,shade:S}=api;
 const {ring,side}=b.yanxi;
 // Original elevation module has ten bands. Keep doors and stairs aligned
 // to those bands while using the municipal plan's 35.25 m design height.
 const h=19.64,sy=b.h/h,roof=b.h+.014;
 const B=(x,y,z,w,dY,d,col)=>api.box(x,y*sy,z,w,dY*sy,d,col);
 const corner=ring.findIndex(([x,z],i)=>{
   const [a,c]=ring[(i+5)%6],[e,f]=ring[(i+1)%6];
   return (x-a)*(f-z)-(z-c)*(e-x)<0;
 });
 // Split at the inner elbow rather than filling its open notch.
 for(const off of [0,3]){
   const top=j=>{const [x,z]=ring[(corner+off+j)%6];return [x,roof,z]};
   M(22,()=>Q(top(0),top(1),top(2),top(3),'#c9c6ba',1.1,[0,1,0]));
 }
 const length=ring.map(([x,z],i)=>Math.hypot(x-ring[(i+1)%6][0],z-ring[(i+1)%6][1]));
 const long=length.indexOf(Math.max(...length));
 const inner=length.indexOf(Math.max(...length.filter((l,i)=>i!==long)));
 const wash=['#cfbea3','#c3b095','#bcad95','#c4b49b'];
 const glazed=['#4e6068','#5b7481','#445b66','#6d7876','#566669'];
 const edge='#e2dbc9',cap='#dccfb7',shadow='#433f3e';
 for(let i=0;i<6;i++){
   const [x,z]=ring[i],[X,Z]=ring[(i+1)%6];
   const l=length[i],u=(X-x)/l,v=(Z-z)/l,n=[v,0,-u],lit=.954+.071*v-.057*u;
   const at=(s,y,d=0)=>[x+u*s+v*d,y*sy,z+v*s-u*d];
   const plane=(s,y,w,t,d,c,m=16)=>M(m,()=>Q(at(s,y,d),at(s+w,y,d),at(s+w,y+t,d),at(s,y+t,d),c,lit,n));
   const lip=(s,y,w,d,D,c)=>M(22,()=>Q(at(s,y,d),at(s+w,y,d),at(s+w,y,D),at(s,y,D),c,1.093,[0,1,0]));
   const reveal=(s,y,t,d,D,c,k)=>M(16,()=>Q(at(s,y,d),at(s,y+t,d),at(s,y+t,D),at(s,y,D),c,.81,[k*u,0,k*v]));
   // Six folded wings. Each exterior corner has a pale return panel
   // and a slim, dark stair slot on the short side of the core.
   const accent=i===long||i===inner;
   const terminal=side==='outer-turn'?i===3:side==='outer-north'||side==='court-nw'?i===4:side==='court-ne'?i===2:side==='court-sw'?i===0:i===2;
   const mullion=terminal||l<5.9;
   const colour=wash[Math.floor(3.997*N(x,z))];
   plane(0,.011,l,h-.011,.002,colour,22);
   plane(0,.013,l,.283,.022,'#7c7369',32);
   plane(0,h-.364,l,.387,.094,edge,22);
   plane(0,h-.399,l,.045,.096,shadow);
   lip(-.014,h+.03,l+.028,-.111,.113,cap);
   if(mullion){
     const p=l*(i%2?.387:.614);
     plane(.03,.291,l-.06,h-.685,.047,'#cdbaa5',22);
     plane(p-.464,.521,.946,h-1.935,.071,'#4b4845');
     for(let k=0;k<10;k++){
      const y=.628+1.758*k;
      plane(p-.392,y,.804,1.609,.094,S('#65818b',.74+.33*N(k,z)),21);
      plane(p-.407,y+.81,.846,.064,.123,shadow);
     }
     plane(p-.517,.45,.12,h-1.947,.145,'#98816e',22);
     plane(p+.475,.45,.12,h-1.947,.145,edge,22);
     continue;
   }
   const rest=Math.min(.813,l*.087),count=Math.max(2,Math.round((l-rest*2)/3.118));
   const span=(l-rest*2)/count;
   const opening=i===inner?Math.max(0,Math.floor((count-2)/2)):-1;
   plane(rest-.17,.217,l-rest*2+.34,h-.646,.032,'#514d48');
   // A warm concrete grid sits in front of the recesses. Taller glass at
   // grade and narrower, shaded top lights make the lower band different.
   for(let j=0;j<10;j++){
     const y=j?2.249+(j-1)*1.876:.171,t=j?1.876:2.078;
     plane(rest-.069,y,l-rest*2+.138,t-.048,.042,colour,22);
     for(let k=0;k<count;k++){
       const s=rest+k*span;
       if(opening!==-1&&j===0&&k>=opening&&k<opening+2)continue;
       const r=N(k+x+34.1,j+z),dark=S(glazed[Math.min(4,Math.floor(r*5))],.85+.13*N(j,k));
       const width=span*.742,off=s+span*.129;
       const base=y+(j?.32:.25),high=t-(j?.605:.57);
       plane(off-.039,base-.045,width+.079,high+.102,.063,'#38363a');
       plane(off+.043,base+.043,width-.082,high-.19,.084,dark,21);
       plane(off+width*.608,base,.053,high,.103,'#3d3938');
       // Opaque return panels, alternating shade and slightly inset glass.
       const sill=(k+i+j)%3===1?'#b1a190':'#c8bdac';
       if(j>0&&r>.27)plane(off+.049,base+.067,width*.551,.242,.122,sill,22);
       if(accent&&r>.48)plane(off+.056,base+high*.619,width*.556,high*.257,.107,S('#acb4a8',.74+.22*r),21);
       if(accent&&k%2===0)reveal(off-.05,base,high,.081,.243,'#67605c',1);
     }
     plane(rest-.137,y-.018,l-rest*2+.274,.181,.177,j?cap:'#756d62',22);
     plane(rest-.137,y+.163,l-rest*2+.274,.037,.182,'#7b6c5c');
     if(accent)lip(rest-.139,y+.205,l-rest*2+.278,.051,.191,'#ccbfaa');
   }
   for(let j=0;j<=count;j++){
     const s=rest+j*span;
     if(j===opening+1&&opening!==-1)plane(s-.092,2.36,.197,h-2.785,.206,cap,22);
     else plane(s-.092,.206,.197,h-.646,.206,j%3?cap:edge,22);
     reveal(s+.098,.226,h-.661,.062,.21,'#968776',1);
   }
   for(const d of [0,l-rest+.072])plane(d,.288,rest-.072,h-.669,.222,edge,22);
   if(opening!==-1){
     const s=rest+opening*span,w=span*2;
     plane(s,.068,w,2.224,.151,'#483e36',32);
     for(let k=0;k<4;k++){
       plane(s+k*w/4+.063,.126,w/4-.126,1.965,.201,S('#496477',.80+.21*N(z,k)),21);
       plane(s+k*w/4+.081,1.636,w/4-.157,.042,.255,'#414442');
     }
     for(const s0 of [s+w*.495,s+w*.528])plane(s0,.61,.024,.62,.26,'#bfbab1');
     // Model the unmeasured canopy overhead, with a clear pedestrian bay.
     lip(s-.419,2.544,w+.838,.12,1.587,'#ded3c2');
     plane(s-.417,2.313,w+.834,.228,1.585,'#cfbea6',22);
     reveal(s-.411,2.309,.239,.13,1.584,'#796c59',-1);
     reveal(s+w+.411,2.309,.239,.13,1.584,'#796c59',1);
     M(16,()=>Q(at(s-.408,2.312,.128),at(s+w+.408,2.312,.128),at(s+w+.408,2.312,1.579),at(s-.408,2.312,1.579),'#605c4f',.86,[0,-1,0]));
     lip(s-.63,.059,w+1.26,.041,2.435,'#b3a797');
   }
   if(i===long){
     // Roof image has thin blue-grey parallel bands inside the pale
     // perimeter. Keep the strips geometric, without guessing their use.
     const a=side==='outer-turn'?2.41:1.09,L=l-2*a;
     for(let k=0;k<4;k++){
       const y=h+.082+.051*k,d=-1.234-1.328*k;
       M(21,()=>Q(at(a,y,d),at(a+L,y,d),at(a+L,y+.143,d-1.083),at(a,y+.143,d-1.083),'#61788b',1.049,[0,.988,0]));
       for(let t=0;t<L;t+=1.317)lip(a+t,y+.148,.033,d,d-1.084,'#95a1a9');
     }
     if(Math.abs(u)>.98){
       const p=at((i===0?.753:.247)*l,h,-3.77);
       const xmid=Math.min(b.x+b.w/2-2.333,Math.max(b.x-b.w/2+2.333,p[0]));
       M(22,()=>B(xmid,h+.063,p[2],4.53,.89,6.98,'#d4cebe'));
     }
   }
 }
 return true;
}

function westGarden(api){
 const {mat:M,noise:N,shade:S}=api;
 const warp=([x,y,z])=>[wx(x),y,wz(z)];
 const Q=(p,q,r,s,...args)=>api.quad(warp(p),warp(q),warp(r),warp(s),...args);
 const B=(x,y,z,w,h,d,col)=>api.box(wx(x),y,wz(z),w*1.9,h,wz(z+d/2)-wz(z-d/2),col);
 const bank=window.BuptShaheBanks;
 const tree=(x,z,...args)=>bank?.tree(api,wx(x),wz(z),...args);
 const shrub=(x,z,...args)=>bank?.shrub(api,wx(x),wz(z),...args);
 const slab=(x,X,z,Z,y,c,m=3)=>M(m,()=>Q([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],c,1,[0,1,0]));
 const rail=(x,X,z,Z,y,h,c,m=16)=>M(m,()=>B((x+X)/2,y,(z+Z)/2,X-x,h,Z-z,c));
 // Grass and paving are two interlocking layers. The ring walk remains
 // level through the four breaks, without posts in the crossing paths.
 for(const [x,X,z,Z] of [
   [-424.44,-388.91,184.29,189.51],[-424.44,-388.91,204.49,210.09],
   [-424.52,-421.54,189.48,204.53],[-392.36,-389.06,189.48,204.53],
   [-432.49,-427.14,190.02,203.64],[-387.26,-381.23,188.56,204.86],
   [-438.39,-425.63,195.12,198.96],[-389.47,-379.92,195.17,198.93],
   [-440.94,-433.69,190.57,204.13],[-449.4,-439.98,180.47,184.33]
 ])slab(x,X,z,Z,.042,'#c1b9ac');
 // The clipped ends on the central green follow the municipal diagram.
 for(const sign of [-1,1]){
   const t=sign<0?189.48:204.46;
   slab(-420.37,-393.37,t-.051,t+.038,.053,'#d4cdbe',16);
   for(const x of [-421.54,-392.37]){
     const side=x< -405?1:-1;
     slab(x-.05,x+.042,190.54,203.37,.049,'#c9c0b0',16);
     const z=sign<0?189.51:204.45;
     M(3,()=>Q([x,.055,z],[x+1.24*side,.055,z],[x+.46*side,.055,z-sign*.54],[x,.055,z-1.21*sign],'#c6bdad',1,[0,1,0]));
   }
   // Segmented planting lips and pale stone seats stay on the edge.
   for(const x of [-418.3,-411.66,-403.3,-396.77]){
     const z=t-sign*.41;
     for(const u of [x-1.22,x+.938])rail(u,u+.236,z-.251,z+.251,.06,.334,'#847967',22);
     rail(x-1.398,x+1.398,z-.291,z+.291,.369,.124,'#bca682',22);
     for(let k=0;k<4;k++)rail(x-1.316,x+1.347,z-.223+.121*k,z-.13+.121*k,.481,.034,'#8f6546',16);
   }
 }
 for(const [x,z] of [[-431,191.03],[-431,202.25],[-399.92,188.61],[-386.61,202.32],[-386.72,191.923],[-410.52,205.55],[-445.78,180.31],[-453.44,186.66],[-446.87,193.68]]){
   rail(x-.045,x+.045,z-.045,z+.045,.078,2.91,'#525c5c');
   rail(x-.122,x+.608,z-.117,z+.117,2.871,.116,'#616661');
   rail(x+.134,x+.551,z-.084,z+.084,2.84,.04,'#eee6c8');
 }
 // Avoid guessed projecting names or building numbers. The low trees
 // give the small inner lawn a different scale to the big northern field.
 for(const [x,z,size] of [
    [-435.86,173.25,.82],[-434.92,186.8,1.21],[-434.91,203.87,.85],
    [-426.16,193.2,1.05],[-427.53,201.54,.86],[-388.56,192.34,.91],[-389.03,201.88,1.018],
    [-421.08,188.14,.789],[-413.21,188.27,.851],[-405.57,188.4,.79],[-395.16,188.07,.76],
    [-419.83,205.95,.955],[-400.64,206.03,.81],[-444.3,186.49,1.03],[-449.48,189.67,1.17],
    [-455.23,178.082,.95],[-461.71,199.85,1.13],[-442.33,209.381,1.19],[-454.91,206.98,1.108],
    [-468.57,190.125,1.255],[-467.83,181.347,1.161],[-468.63,170.665,1.232],[-467.81,178.879,1.062],
    [-431.32,167.36,.982],[-415.21,169.46,1.24],[-419.73,168.65,.979],[-394.75,169.54,.861],
    [-404.62,169.28,1.071],[-383.47,168.942,1.092],[-393.8,203.151,.752],[-421.37,203.61,.708],
    [-412.61,220.947,.953],[-389.69,220.27,.822],[-446.49,214.898,1.282],[-428.43,221.03,.864],[-464.11,203.703,1.187],[-438.08,218.618,1.028]
 ]){
    tree(x,z,size,'young');
 }
 // The adjacent lawn and 5 × 3 outdoor courts come from the public
 // planning drawing. No assumption that the courts have opened.
 // The stripes tile a single plane. Overlaid sheets flicker at survey scale.
 for(let i=0;i<7;i++){
   const z=30.13+i*16.026;
   slab(-429.51,-381.39,z,z+8.013,.052,'#789457',33);
   slab(-429.51,-381.39,z+8.013,z+16.026,.052,'#688441',33);
 }
 slab(-467.95,-435.84,53.03,142.62,.032,'#ac6f59',5);
 const white='#d9d6b9',wire='#626c59';
 const bar=(x,z,w,d,y=.089,c=white)=>slab(x-w*.5,x+w*.5,z-d*.5,z+d*.5,y,c,c===white?16:5);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const x=-464.81+i*6.44,z=68.39+j*29.452;
   bar(x,z,4.865,22.33,.064,S('#657b50',.909+.169*N(x,z)));
   for(const sign of [-1,1]){
     for(const r of [1.86,2.372])bar(x+r*sign,z,.049,22.13);
     bar(x,z+sign*11.051,4.78,.056);
     bar(x,z+sign*5.31,3.726,.056);
     rail(x+2.581*sign-.034,x+2.581*sign+.034,z-.028,z+.028,.047,.736,wire);
   }
   bar(x,z,.041,10.629);
   rail(x-2.618,x+2.618,z-.024,z+.024,.718,.057,white);
   for(let k=0;k<4;k++)rail(x-2.567,x+2.567,z-.013,z+.013,.105+.152*k,.019,wire);
 }
 for(const sign of [-1,1]){
    const x=-451.915+sign*16.075;
    for(let k=0;k<24;k++){
      const z=53.11+3.891*k;
      rail(x-.043,x+.043,z-.041,z+.041,.025,2.391,wire);
    }
    for(const h of [.265,1.284,2.389])rail(x-.033,x+.033,53.114,142.573,h,.045,wire);
 }
 // A band of trees and a softer hedge separate the angled parcel
 // and the courts from the open ground shown on the planning image.
 for(let i=0;i<14;i++){
   const x=-470+6.55*i,r=N(i,103);
   const z=26.16+r*1.73;
   tree(x,z,.987+.37*r,i%3?'young':'pine');
   shrub(x+1.88,z+.98,1.93+r,.78+.44*r);
 }
 for(let i=0;i<20;i++){
   const x=-474.85+i*3.91,r=N(i,18.13),z=Math.min(228.75,193+(x+474.85)*1.04)+r*2;
   tree(x,z,1.12+.366*r,i%4?'young':'pine');
   if(i%2===0)shrub(x+1.81,z+1.83,1.39+r,.59+.28*r);
 }
 for(const [x,z] of [[-444.43,193.26],[-447.026,190.02],[-448.93,188.09],[-451.15,186.24],[-456.18,180.04],[-442.13,189.665],[-441.991,192.02],[-445.27,186.27],[-406.51,190.76],[-406.46,203.2]]){
    shrub(x,z,1.376+.49*N(x,z),.404+.18*N(z,x));
 }
 for(let j=0;j<21;j++)for(const x of [-472.72,-431.399]){
    const z=32.71+j*6.89+.918*N(x,j);
    if(![46.2,146.39,162].some(k=>Math.abs(z-k)<3.97))tree(x+.49*N(j,x),z,.881+.358*N(x,j),'young');
 }
}

// The long street views need real returns rather than flat signs. Use
// the photographed gray piers, warm louvers and paired glazing as a
// family resemblance. Only the hand-built arcade below has a number.
function yannanWing(b,a){
 const {x,z,w,d,h}=b,{box:B,quad:Q,mat:M,noise:N,shade:S}=a;
 const office=b.yannan==='信息楼',wash=office?'#ab927e':'#a79885',eave='#dfd9c9';
 M(27,()=>B(x,0,z,w,h,d,wash));
 M(22,()=>{
  B(x,h-.21,z,w+.36,.26,d+.36,eave);
  B(x,h+.052,z,w-.46,.061,d-.46,'#847c74');
  B(x-.14*w,h+.11,z+.122*d,Math.min(4.6,w*.46),1.41,Math.min(5,d*.35),'#b3a799');
 });
 const levels=Math.round(h/3.55),base=3.66,pitch=(h-.73-base)/(levels-1);
 for(const [nx,nz] of [[-1,0],[1,0],[0,-1],[0,1]]){
   const width=nx?d:w,fx=x+nx*w/2,fz=z+nz*d/2;
   const at=(u,y,t)=>[fx+nz*u+nx*t,y,fz-nx*u+nz*t];
   const rect=(u,y,W,H,T,col,m=16)=>M(m,()=>Q(at(u,y,T),at(u+W,y,T),at(u+W,y+H,T),at(u,y+H,T),col,.91+.07*nz-.048*nx,[nx,0,nz]));
   const cuboid=(u,y,W,H,dep,col)=>M(22,()=>B(...at(u,y,dep*.5+.015),nx?dep:W,H,nx?W:dep,col));
   const side=width<18.25&&!office;
   const stepCount=side?1:Math.max(2,Math.round((width-1.32)/4.03)),stride=(width-1.32)/stepCount;
   const enter=nz===1&&(!side||office),door=Math.floor(stepCount*.48);
   rect(-width/2,.02,width,.46,.021,'#6d625a',32);
   rect(-width/2,base-.3,width,.31,.03,'#c2b59f',22);
   rect(-width/2,h-.41,width,.142,.065,'#655e56');
   // No need to populate a sealed party wall. Other short returns
   // carry a single stairwell slit, full-width runs have paired panes.
   for(let j=0;j<stepCount;j++){
     const center=-width/2+.66+(j+.5)*stride;
     const [px,,pz]=at(center,0,.265);
     if(c.buildings.some(q=>q!==b&&q.yannan&&Math.abs(q.x-px)<q.w/2&&Math.abs(q.z-pz)<q.d/2))continue;
     const ww=side?1.67:stride*.665,u=center-ww*.5;
     if(side){
       rect(u-.54,.56,ww+1.08,h-1.02,.041,'#8b7e72',27);
       for(const dir of [-1,1]){
         cuboid(center+dir*1.491,.46,.24,h-.79,.205,'#d0c6b5');
         const rib=center+dir*width*.33;
         // Tall, shuttered air wells flank the stair. Watch how their
         // near and far reveals separate when riding past a corner.
         rect(rib-.395,.67,.79,h-1.12,.051,'#54483f',27);
         for(let j=0;j<5;j++)cuboid(rib-.286+j*.144,.68,.077,h-1.19,.143,'#996d50');
         for(let j=0;j<levels-1;j++)cuboid(rib,base+j*pitch,.975,.113,.183,'#c2b5a4');
       }
     }
     else {
      const rib=center+stride*.424;
      cuboid(rib,base+.08,.205,h-base-.61,.142,'#c4b7a4');
      if(j%3===1){
        rect(rib-.52,base,.31,h-base-.49,.034,'#705342',27);
        for(let r=0;r<3;r++)rect(rib-.5+r*.106,base,.038,h-base-.49,.093,'#b58c66');
      }
     }
     for(let k=0;k<levels;k++){
       const seed=N(px+k*101,pz-j*3.47);
       if(!k&&enter&&j===door){
         const span=office?3.82:3.09;
         rect(center-span/2,.055,span,3.02,.078,'#3f494c');
         for(let t=-1;t<=1;t+=2){
          rect(center+t*span*.244-span*.215,.172,span*.43,2.24,.098,'#5d7174',21);
          rect(center+t*.172,.838,.036,.68,.146,'#c7c9bd');
         }
         cuboid(center,2.729,span+1.21,.201,1.36,'#ddd4c0');
         cuboid(center,.014,span+1.69,.078,1.71,'#a3988a');
         continue;
       }
       const y=k?base+(k-1)*pitch+.622:.678,hh=k?pitch*.567:1.912;
       rect(u-.079,y-.069,ww+.158,hh+.127,.058,'#3e4241');
       rect(u,y,ww,hh,.073,S(k?'#7e9eab':'#4b656e',.723+seed*.406),21);
       const cut=j%2===0?.36:.64;
       rect(u+(j%2?0:ww*cut),y+.03,ww*.64,hh*.71,.093,S(seed>.66?'#a39c8d':'#50616b',.76+seed*.34),seed>.66?23:21);
       rect(u+ww*cut-.029,y,.058,hh,.106,'#383a39');
       rect(u,y+hh*.715,ww,.061,.111,'#414544');
       if(k){
         const p=u-.127,q=u+ww+.127;
         rect(p,y-.118,q-p,.072,.201,'#d3cbbd',22);
         M(22,()=>Q(at(p,y-.046,.061),at(q,y-.046,.061),at(q,y-.046,.201),at(p,y-.046,.201),'#b9b2a8',1.071,[0,1,0]));
         if(seed>.766){
           rect(p+.11,y-.471,ww*.66,.302,.072,'#77685b',27);
           for(let j=0;j<3;j++)rect(p+.16,y-.422+.086*j,ww*.61,.033,.107,'#b6a78f');
         }
       }
     }
   }
 }
 return true;
}
function dormModel(b,a){
 if(b.yanxi)return westWing(b,a);
 if(b.yannan&&b!==dorm)return yannanWing(b,a);
 if(b.type!=='dorm'||b!==dorm)return false;
 const {box:B,quad:Q,shade:S,noise:N,mat:M=(_,fn)=>fn()}=a,{x,z,w,d,h}=b, front=z+d/2;
 const base='#b8ac99',rim='#353535',grey='#988d82';
 const pt=(u,y,r)=>[x+u,y,front+r];
 const screen=(m,u,y,r,ww,hh,col)=>M(m,()=>Q(pt(u,y,r),pt(u+ww,y,r),pt(u+ww,y+hh,r),pt(u,y+hh,r),col,1,[0,0,1]));
 const block=(m,l,r,y,g,dep,d1,col)=>M(m,()=>B(x+(l+r)/2,y,front+(dep+d1)/2,r-l,g,d1-dep,col));
 // Five upper levels are an atlas estimate. The visible paired windows,
 // broad first-floor door and the three deep ground-floor bays are distinct.
 block(27,-w/2,w/2,.0,3.67,-d,-1.04,'#6b625a');
 block(27,-w/2,6.88,3.67,h-3.67,-d,-.31,'#a79a86');
 block(27,6.88,w/2,3.67,h-6.86,-d,-.31,'#aea18d');
 const floorPitch=3.171;
 function windowUnit(u,y,ww,hh,i,flip,shade){
  const cut=(flip?.62:.345)*ww;
  screen(16,u-.056,y-.065,.014,ww+.09,hh+.10,rim);
  screen(21,u,y,.032,ww,hh,S('#7ba4bf',shade));
  // Alternating dark and sky-filled panes; the sash sits proud of the glass.
  const side=flip?u+cut+.035:u,span=(flip?ww-cut-.035:cut);
  screen(21,side,y+.019,.044,span,.761*hh,S('#617881',N(i,y)*.47+.74));
  if(N(i+.12,y)>.61){
   screen(23,side+.015,y+.03,.045,span*.61,.715*hh,S('#707b7c',.74+.36*N(i,6)));
   for(let j=0;j<3;j++)screen(23,side+.028+j*span*.19,y+.05,.046,.021,.69*hh,'#838680');
  }
  screen(16,u+cut-.035,y-.025,.083,.061,hh+.038,'#36393a');
  screen(16,u-.012,y+.774*hh,.09,ww+.023,.063,'#3b3a38');
  screen(16,u+cut+.028,y,.089,.017,hh,'#6a6760');
  screen(16,side+.014,y+.01,.06,span-.026,.021,'#9b9c98');
  if(ww>1.8&&N(i,y+.4)>.24){
   const x0=u+.43*ww;
   screen(21,x0,y+.688,.051,.97,.023,'#afc0c6');
   for(let k=0;k<4;k++){
    const h=.31+.23*N(k,i);
    screen(21,x0+.012+k*.198,y+.641-h,.052,.145,h,S(k%2?'#6186a1':'#afc2ca',.83+.19*N(i,k)));
   }
  }
  if(N(i,y+.54)>.83)screen(28,u+ww*(flip?.29:.59),y+.43,.059,.172,.033,'#a0a499');
  block(16,u-.069,u+ww+.053,y-.078,.042,.017,.16,'#787773');
 }
 function vent(u,y,width,hh,deep){
  const off=deep?-.207:.006;
  screen(16,u-.031,y,.001,width+.062,hh,'#43372f');
  if(deep){
   screen(16,u-.16,y,-.095,width+.28,hh,'#5e514a');
   block(22,u-.16,u-.108,y,hh,-.105,.055,'#817564');
   block(22,u+width+.105,u+width+.144,y,hh,-.105,.055,'#948579');
  }
  screen(29,u+.024,y+.03,deep?.014:off+.011,width-.042,hh-(deep?.17:.057),deep?'#6d493c':'#855745');
 }
 for(let r=0;r<5;r++){
  const floor=3.695+floorPitch*r,y=floor+.563,ht=floorPitch-.55;
  const right=r===4?6.88:w/2;
  block(27,-w/2,right,floor,.564,-.34,.21,S(base,.969+.024*N(r,51)));
  block(27,-w/2,right,y,ht,-.333,-.02,base);
  for(let v=0;v<4;v++){
   const left=-20.01+v*12.87,idx=r*9+v;
   if(v!==2&&left+5.64<right){
    // Recessed grey brick panel holds two mirrored casements.
    screen(31,left,y,.0,5.645,ht,S(grey,.96+.04*N(idx,4)));
    block(26,left,left+.811,y,ht,-.036,.16,'#978b80');
    block(26,left+2.365,left+2.978,y,ht,-.036,.16,'#988e82');
    block(26,left+4.58,left+5.645,y,ht,-.036,.16,'#958a80');
    windowUnit(left+.882,y+.93,1.411,1.585,idx,false,.87+.28*N(r,v));
    windowUnit(left+3.076,y+.93,1.424,1.585,idx+1,true,.78+.36*N(v,7-r));
   }
   if(left+9.1<right){
    const u=left+6.395;
    block(22,left+5.645,u,y,ht,-.014,.207,base);
    screen(31,u,y,.0,2.119,ht,'#968b81');
    windowUnit(u+.067,y+.921,1.949,1.591,idx+2,false,.78+.26*N(r,v+.43));
    vent(u+2.357,y,.49,ht,true);
    block(22,u+2.974,u+3.401,y,ht,-.014,.207,base);
    vent(u+3.398,y,.457,ht,false);
    block(22,u+3.891,u+4.41,y,ht,-.014,.205,base);
    // Slightly different upper railing, visible in the cropped top line.
    if(r===3&&v===1)for(let t=0;t<6;t++)screen(16,left+.09,y+.09+.125*t,.203,5.45,.018,'#393c3f');
   }
   if(left+12.3<right){
    const u=left+10.79;
    screen(31,u,y,.004,1.54,ht,'#958c83');
    windowUnit(u+.058,y+.92,1.439,1.59,idx+3,true,.72+.38*N(r+2,v));
    block(27,u+1.553,u+2.093,y,ht,-.027,.196,base);
   }
  }
  block(27,-23,-20.01,y,ht,-.088,.12,base);
  if(r<4){
   block(27,5.18,7.69,y,ht,-.007,.204,base);
   vent(7.74,y,.47,ht,false);
   screen(31,8.78,y,.0,1.55,ht,grey);
   windowUnit(8.83,y+.93,1.466,1.587,r*31+97,true,.95);
   vent(11.07,y,.48,ht,false);
  }
 }
 // The downpipe breaks the upper horizontal bands, with separate brackets.
 block(16,6.978,7.176,.26,h-3.39,.197,.324,'#6f7069');
 screen(16,7.014,.31,.329,.097,h-3.47,'#aea99f');
 for(let i=0;i<7;i++)block(16,6.943,7.194,.92+i*2.82,.055,.229,.359,'#555452');
 block(27,-w/2,6.88,19.55,h-19.55,-.34,.169,base);
 block(27,6.88,w/2,16.39,h-19.58,-.34,.169,base);
 block(16,-w/2,6.88,h-.088,.096,-d,.21,'#726b5d');
 block(16,6.88,w/2,h-3.278,.096,-d,.21,'#726b5d');
 // Low sheltered entrance. Offset frames, brass strips and right-hand ramp.
 block(16,-11.5,8.33,3.53,.225,-1.10,.25,'#443e37');
 block(31,-10.64,-1.04,3.047,.515,-1.13,.14,'#70665c');
 block(22,-8.77,-6.31,.05,3.02,-1.08,-.81,'#776553');
 block(22,-12.55,-10.34,.08,3.14,-1.12,-.34,'#887a67');
 block(16,-6.33,-1.12,.61,2.46,-1.087,-.788,'#262827');
 for(let i=0;i<7;i++){
  const u=-6.314+i*.736;
  screen(23,u+.048,.681,-.766,.655,2.268,S('#28373d',.72+.38*N(i,97)));
  if(i>1&&i<6){
   screen(16,u+.052,1.772,-.721,.649,.041,'#97744c');
   screen(16,u+.052,1.683,-.721,.649,.041,'#364e5f');
   screen(16,u+(i%2?.091:.644),1.42,-.702,.035,.41,'#736b58');
  }
 }
 for(let i=0;i<5;i++){
  const last=1.29-.323*i;
  block(22,-7.26,-2.23,.062+i*.119,.119,-1.05,last,S('#888580',.83+.18*N(i,163)));
  block(22,-7.26,-2.23,.16+i*.119,.022,last-.02,last+.02,'#b8b4ac');
 }
 const lp=(u,v,b=0)=>pt(u,.67-.594*v+b,-.40+1.86*v);
 M(16,()=>{
  Q(lp(-2.24,0),lp(-1.16,0),lp(-1.16,1),lp(-2.24,1),'#5f5b59');
  for(let j=0;j<12;j++){let u=j/12;Q(lp(-2.24,u,.005),lp(-1.16,u,.005),lp(-1.16,u+.008,.005),lp(-2.24,u+.008,.005),'#46413f')}
  for(let j=0;j<8;j++){
   const t=j/7;block(16,-7.26,-7.212,.177,.604+.54*(1-t),-.28+t*1.54,-.234+t*1.54,'#343536');
  }
  Q(pt(-7.25,1.37,-.34),pt(-7.25,.789,1.31),pt(-7.25,.854,1.31),pt(-7.25,1.43,-.34),'#252728');
 });
 // Deep window reveals in the three ground-level bays on the right.
 block(22,-1.27,7.62,3.57,.668,-1.13,.71,'#b2a692');
 block(22,-1.27,7.62,4.23,.032,.23,.74,'#d7cbb5');
 block(16,-1.26,7.62,3.43,.14,-1.12,.62,'#4d463f');
 block(26,-1.26,1.08,.716,2.85,-1.07,.602,'#998c7d');
 block(22,-1.26,1.08,.0,.717,-1.03,.61,'#b3a78f');
 for(let j=0;j<3;j++){
  const u=1.08+2.089*j;
  block(22,u,u+2.094,.0,.717,-1.08,.60,'#a79a86');
  block(26,u+1.32,u+2.097,.71,2.87,-1.07,.602,'#918679');
  block(16,u,u+1.32,.665,2.917,-1.06,.292,'#2e3132');
  for(let col=0;col<2;col++)for(let row=0;row<2;row++)
    screen(23,u+.039+col*.66,.753+row*1.073,.309,.565,1.019,S(j===1?'#435159':'#43637c',.79+.47*N(col+j,row)));
 }
 // Low granite sill, air-conditioner grille and downpipe at the entrance.
 block(16,5.57,6.416,.13,.61,.627,.942,'#b8b7aa');
 screen(16,5.616,.17,.944,.502,.521,'#505251');
 for(let i=0;i<14;i++){
  screen(16,5.623+i*.036,.17,.951,.009,.525,'#b3aea2');
  screen(16,5.618,.179+i*.036,.952,.503,.009,'#9b998e');
 }
 for(const u of [-.802,-.678]){
  block(16,u,u+.052,.087,.726,.627,.687,'#aeaaa1');
  block(16,u-.016,u+.064,.517,.061,.621,.712,'#6b6c61');
 }
 screen(16,-1.03,.969,.61,.158,.22,'#7a4838');
 for(let i=0;i<6;i++)screen(16,1.08,2.93+.078*i,.311,5.47,.019,'#20252b');
 block(16,7.76,7.835,.065,2.785,1.087,1.151,'#c2c5ba');
 block(16,7.747,7.841,.06,.69,1.077,1.162,'#244570');
 block(16,7.73,8.42,2.34,.072,1.077,1.158,'#d7d8ca');
 block(16,8.15,8.46,2.361,.153,1.067,1.284,'#c5c5bb');
 screen(16,8.25,2.38,1.29,.081,.092,'#273039');
 // Other ground sections, including an open dark porch on the right.
 for(let [l,r] of [[-23,-10.59],[10.48,23]]){
  block(22,l,r,0,3.56,-1.06,-.17,'#998e7d');
  const n=Math.floor((r-l)/2.76);
  for(let i=0;i<n;i++){
   const u=l+(i+.47)*(r-l)/n;
   block(16,u-.82,u+.82,.65,2.37,-.22,.05,'#343838');
   screen(23,u-.739,.73,.08,1.485,2.20,'#445961');
   for(let r=0;r<11;r++)screen(16,u-.766+.148*r,.62,.123,.021,2.42,'#6f6453');
  }
 }
 block(16,7.354,10.48,.51,2.91,-1.16,-.92,'#2d2e2f');
 block(16,7.33,10.52,3.0,.55,-1.056,.25,'#756d5f');
 for(let j=0;j<5;j++)block(22,7.35,10.75,.071+.108*j,.108,-1.01,1.165-.30*j,'#77736b');
 for(let i=0;i<3;i++){
  const u=7.92+i*.50;
  block(16,u,u+.45,.99,.07,-.75,-.38,'#383735');
  block(16,u,u+.45,.98,.431,-.81,-.74,'#404040');
  for(let h of [0,.418])block(16,u+h,u+h+.041,.594,.389,-.576,-.53,'#242826');
 }
 // Rear and side windows are interpretive, based on the same module width.
 for(let row=0;row<6;row++)for(let i=0;i<15;i++){
  const xx=x-w/2+1.86+i*(w-3.72)/14,y=.85+row*(h-2.62)/6;
  if(xx>x+6.88&&row===5)continue;
  M(21,()=>B(xx,y,z-d/2-.021,1.62,1.54,.087,S('#4a5f65',.78+.34*N(xx,row))));
 }
 for(const side of [-1,1])for(let row=0;row<(side>0?5:6);row++)for(let i=0;i<3;i++)
  M(21,()=>B(x+side*(w/2+.022),.85+row*(h-2.6)/6,z+(i-1)*3.78,.065,1.41,2.08,'#526970'));
 dormPlate(a,pt);
 return true;
}

// A painted location plate, drawn by geometric strokes only; no raster,
// camera metadata, student identifiers or facade photographs are used.
function dormPlate(a,pt){
 const {quad:Q,mat:M=(_,fn)=>fn()}=a;
 M(16,()=>{
  const u0=-8.55,y0=7.18;
  const rect=(u,y,w,h,color,r)=>Q(pt(u0+u,y0+y,r),pt(u0+u+w,y0+y,r),pt(u0+u+w,y0+y+h,r),pt(u0+u,y0+y+h,r),color);
  rect(-.012,-.018,1.054,.589,'#767364',.232);
  rect(0,0,1.03,.55,'#e3e1d8',.253);
  rect(.024,.021,.607,.503,'#245d9c',.264);
  // Three white characters and a red, round-cornered Arabic numeral.
  const white='#f0efe9';
  function stroke(u,v,U,V,w,color){
   const f=w/2/Math.max(.0001,Math.hypot(U-u,V-v)),x=(V-v)*f,y=-(U-u)*f;
   const p=(r,h)=>pt(u0+r,y0+h,.279);
   Q(p(u+x,v+y),p(U+x,V+y),p(U-x,V-y),p(u-x,v-y),color);
  }
  const chars=[
   [[1,1,11,1],[1,1,1,8],[1,8,0,11],[5,2,2,6],[4,4,4,11],[7,2,5,6],[6,4,6,11],[9,2,9,4],[6,4,11,4],[9,4,9,11],[6,6,11,6],[6,8,11,8],[6,10,11,10]],
   [[0,2,11,2],[6,0,5,4],[1,11,1,4],[1,4,10,4],[10,4,10,11],[10,11,8,11],[4,5,5,7],[8,5,7,7],[3,7,9,7],[6,7,6,11],[3,9,9,9]],
   [[1,1,10,1],[1,1,1,11],[10,1,10,11],[1,11,10,11],[3,3,8,3],[2,5,9,5],[5,5,3,9],[7,5,7,9],[7,9,9,9]]
  ];
  chars.forEach((glyph,i)=>{for(const [x,y,X,Y] of glyph)stroke(.063+.183*i+x*.014,.442-y*.016,.063+.183*i+X*.014,.442-Y*.016,.017,white)});
  const arcs=[[.713,.404],[.75,.438],[.84,.446],[.88,.419],[.893,.358],[.854,.291],[.775,.284],[.868,.276],[.913,.217],[.907,.152],[.857,.1],[.767,.1],[.718,.141]];
  for(let i=1;i<arcs.length;i++)stroke(...arcs[i-1],...arcs[i],.04,'#cf424b');
  const face={Y:[5,5,2,2,2],A:[2,5,7,5,5],N:[5,7,7,7,5],U:[5,5,5,5,7]};
  Array.from('YANNAN YUAN').forEach((ch,i)=>face[ch]?.forEach((mask,j)=>{
   for(let k=0;k<3;k++)if(mask&(4>>k))rect(.062+.048*i+k*.011,.158-j*.014,.011,.014,white,.283);
  }));
 });
}
function ground(a){
 westGarden(a);
 const {box:B,flat:F,quad:Q,tri:T,shade:S,noise:N,mat:M}=a;
 // Break the skyline without building an opaque wall of foliage.
 // Embedded path lights and curb joints pick out the breaks at night.
 for(const [i,t] of residenceTrees.entries()){
   const {x,z}=t;
   if(i%3!==1)for(const dz of [-1.33,-.59,.61,1.45]){
     window.BuptShaheBanks?.shrub(a,x,z+dz,.802+.26*N(i,dz),.45+.29*N(dz,i));
   }
   if(i%3===0){
     const dir=x< -250?1:-1,px=x+dir*.386,pz=z+1.96;
     M(16,()=>{
       B(px,.014,pz,.125,.724,.128,'#4a4d48');
       B(px,.712,pz,.173,.056,.176,'#555853');
       B(px,.874,pz,.189,.061,.189,'#484c49');
     });
     M(23,()=>B(px,.753,pz,.153,.129,.155,'#efdcaf'));
   }
 }
 // In the two nearby pictures, planks meet the railing; don't apply the
 // deck detail to the whole lake or to the narrow curved asphalt paths.
 for(const [a,b,l,r] of raised){
  F((a+b)/2,.059,(l+r)/2,b-a,r-l,'#41362e');
  for(let i=0;i<Math.floor((r-l)/.144);i++){
   const z=l+(i+.5)*.144;
   const split=a+.41+(b-a-.82)*N(Math.floor(i/3),11);
   M(11,()=>{
    for(const [x,X] of [[a,split],[split,b]]){
     F((x+X)/2,.072,z,X-x-.006,.137,S('#b0876a',.926+.143*N(i,x)+.023*Math.sin(i*.48)));
    }
   });
  }
 }
 // Service walk paving, diagonal cuts and checkerless granite to the wall.
 const start=[-122.33,94.98],end=[-100.81,99.18],dx=.63,dz=.599;
 F(-111.56,.055,97.08,21.55,4.23,'#534f49');
 M(12,()=>{
  for(let j=0;j<7;j++)for(let i=0;i<34;i++){
   const x=start[0]+(i+.5)*dx,z=start[1]+(j+.5)*dz;
   const tint=.9+.135*N(i+9,j)+.047*Math.cos(i*1.88);
   F(x,.079,z,dx-.008,dz-.007,S('#90908a',tint));
  }
  for(let j=0;j<9;j++)for(let i=0;i<42;i++){
   const x=-88.42+(i+.5)*.94,z=95+(j+.5)*.788;
   F(x,.078,z,.933,.781,S('#a5a094',.932+.096*N(i,j)));
  }
  for(let j=0;j<8;j++)for(let i=0;i<16;i++){
   const x=-77.6+(i+.5)*.76,z=101.94+(j+.5)*.76;
   F(x,.073,z,.754,.751,S('#a19d95',.939+.096*N(j,i)));
  }
 });
 M(30,()=>{
  F(-111.5,.065,99.98,22,1.82,'#a29a8b');
  F(-116.81,.061,102.73,10.61,3.83,'#a19a8b');
  F(-68.3,.051,107.41,124.2,1.54,'#a59985');
  F(-67.11,.056,112.58,129.24,.94,'#aaa08e');
  F(-69.38,.069,106.79,8.27,2.66,'#aaa28f');
  F(-90.14,.067,105.152,2.785,2.392,'#a69f94');
 });
 // Asphalt is a continuous route, not several overlapping plaza shaders.
 M(24,()=>F(-67.69,.058,110.244,128.99,4.322,'#655f56'));
 M(16,()=>{
  for(let j=0;j<2;j++)for(let i=0;i<73;i++){
   const x=-117.57+i*1.35,z=j?112.45:108.05;
   // Drop and flare the kerb at the opening, without a painted
   // crossing: the two features are distinct on the south elevation.
   const toe=u=>.078+.049*Math.max(0,Math.min(1,(Math.abs(u+62.22)-1.785)/1.853));
   const l=x-.666,r=x+.666,t=z-.086,b=z+.086,c=S('#9c9484',.92+.10*N(i,j));
   if(Math.abs(x+62.22)<4.35){
    Q([l,toe(l),t],[l,toe(l),b],[r,toe(r),b],[r,toe(r),t],c);
    for(const h of [b,t])Q([l,.044,h],[l,toe(l),h],[r,toe(r),h],[r,.044,h],c,.81);
   }else B(x,.043,z,1.332,.084,.171,c);
  }
  for(const [x,z] of [[-62.61,112.22],[-79.77,108.31],[-49.74,108.31],[-95.72,112.21],[-114.25,100.11]]){
   F(x,.073,z,.73,.41,'#2b2925');
   for(let i=0;i<13;i++)F(x-.34+i*.057,.079,z,.028,.392,'#756f61');
   F(x,.081,z,.73,.033,'#716b61');
  }
  for(const z of [99.16,99.24])B(-112.18,.069,z,5.26,.027,.022,'#57595b');
 });
 // Tapered, right-angled path lights and their recessed LED inserts.
 for(const [x,z] of [[-101.47,106.37]]){
  M(22,()=>B(x,.064,z,.153,4.8,.155,'#bdb09a'));
  M(16,()=>{
   B(x,4.86,z,.10,.73,.102,'#3c3d41');
   for(let j=0;j<3;j++){
    const xx=x+(j-1)*.058;
    Q([xx,5.521,z],[xx,5.608,z],[xx,6.041,z+.88],[xx,5.948,z+.88],'#3c3836');
   }
   Q([x-.09,5.533,z],[x+.09,5.533,z],[x+.09,5.955,z+.895],[x-.09,5.955,z+.895],'#706d63');
   B(x,5.91,z+.84,.227,.104,.337,'#393f44');
   B(x,5.88,z+.84,.166,.038,.25,'#cdc2aa');
  });
 }
 const landscaped=window.BuptShaheBanks;
 if(landscaped){
  for(let i=0;i<37;i++){
   const x=-115+i*1.82,z=104.87+.26*N(i,12);
   if(Math.abs(x+90.3)<2||x>-82)continue;
   landscaped.shrub(a,x,z,1.31,.62+.49*N(i,6));
  }
  for(let i=0;i<10;i++)landscaped.shrub(a,-106.7+i*.86,100.22,.77,1.68+N(i,9)*1.04);
  landscaped.tree(a,-98.76,99.43,.80,'young');
  for(let j=0;j<3;j++)B(-98.91,.087,95.73+j*.99,1.15,.391,.88,'#5e5f5c');
  for(const [x,z,s] of [[-116.7,105.49,.84],[-99.6,105.71,.93],[-85.01,103.74,.71]]){
   landscaped.tree(a,x,z,s,'young');
   B(x,.05,z,.136,.31,.135,'#52605b');
  }
 }
 // Sparse verge vegetation rather than covering paved ground with grass.
 const onPath=(x,z)=>c.paths.some(p=>!p.lakeMapOnly&&['road','walk','plaza'].includes(p.type)&&Math.abs(x-p.x)<p.w*.5+.19&&Math.abs(z-p.z)<p.d*.5+.19);
 const nearLakeWalk=(x,z)=>window.BuptLakeStructure.onDeck?.(x,z,.41)||window.BuptLakeStructure.walks.some(w=>w.slice(1).some(([xx,zz],i)=>{
    const [u,v]=w[i],dx=xx-u,dz=zz-v,t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-u-dx*t,z-v-dz*t)<1.32;
 }));

 // Grasses and flowering perennials interpreted from the grounds office:
 // hq.bupt.edu.cn/info/1009/{1498,1147}.htm. The species, month and
 // position of each clump are illustrative, never exact inventories.
 const banks=window.BuptLakeStructure;
 const sedge=['#607132','#647933','#848f48','#99a858','#acb560','#798841','#74793d','#a7a85c'];
 const short=['#8a9841','#829343','#718035','#949850','#9ba450','#8e9848'];
 function tuft(x,z,i,scale,marsh){
  const count=marsh?8:5,y=-.016,lean=N(i,79)*6.283;
  const palette=marsh?sedge:short;
  for(let j=0;j<count;j++){
   const wave=N(i,j+97),a=j*2.40+.7*wave,dx=Math.cos(a),dz=Math.sin(a);
   const d=(.011+.090*N(i,j+88))*scale,u=x+dx*d,v=z+dz*d;
   const h=(.065+.18*wave)*scale,r=(.008+.009*N(i,j+87))*scale;
   const stem=[u-dz*r,y,v+dx*r],root=[u+dz*r,y,v-dx*r];
   const tx=.48*dx+.16*Math.cos(lean),tz=.48*dz+.16*Math.sin(lean);
   const top=[u+h*tx,y+h,v+h*tz],col=palette[(j+i)%palette.length];
   if(marsh&&j<2&&wave>.37){
    const U=u+h*tx*.23,V=v+h*tz*.23;
    const a=[U-dz*r*.56,y+h*.74,V+dx*r*.56],b=[U+dz*r*.56,y+h*.74,V-dx*r*.56];
    Q(stem,root,b,a,col,.85);
    T(a,b,[top[0],y+h*.92,top[2]],col,1.12);
   }else T(stem,root,top,col,.76+.26*N(j,105+i));
  }
  if(marsh&&scale>.81&&N(i,12)>.56){
   // Amber seed heads: thinner, taller and less frequent than leaves.
   for(let j=0;j<3;j++){
    const tx=x+(j-1)*.041,g=.29*scale*(.77+.47*N(i,j+160)),ty=y+g;
    const ux=tx+.071*N(j+41,i),uz=z+.05*N(j+29,i);
    T([tx-.006,y,z],[tx+.006,y,z+.006],[ux,ty+.051,uz],'#91924f');
    const stem=[ux,ty-.016,uz],kink=[ux+.017,ty+.074,uz+.008];
    const left=[ux-.003,ty+.017,uz-.004],right=[ux+.018,ty+.019,uz+.004];
    T(stem,left,right,j?'#b5a065':'#9f8952');
    T(left,right,kink,j?'#c5b479':'#ac965e');
   }
  }
 }
 M(34,()=>{
  for(const s of [-1,1])for(let edge=0;edge<2;edge++){
   for(let j=0;j<202;j++){
    const i=700+401*s+256*edge+j,u=8.50+(j+N(i,84)*.75)*.286;
    const pulse=N(4*s+edge,Math.floor(u*.35));
    if(pulse<.31&&N(i,1)<.81)continue;
    const x=s*u,z=banks.span(s,u)[edge]+(edge?1:-1)*(.37+.58*N(82,i));
    if(onPath(x,z)||nearLakeWalk(x,z)||banks.inPool(x,z,.16))continue;
    const small=u<34&&edge;
    tuft(x,z,i,(small?.42:.70)+N(i,45)*.47+pulse*.35,true);
   }
  }
  // Keep the north lawn closely cut, except at the kerbs. The diagonal
  // view from a car should see a living verge, not a green strip on asphalt.
  for(let j=0;j<278;j++){
   const i=j+2101,g=N(i,72),x=j<111?-141.17+.36*g:-141.03+(j-111)*.41;
   const z=j<111?117+j*.332:154.29-.53*g;
   if(N(i,9)<.18||onPath(x,z))continue;
   tuft(x,z,i,.41+.32*N(99,i),false);
  }
 });
 const tufts=['#657240','#777d47','#808050','#566240','#9a905e','#788149'];
 for(let i=0;i<830;i++){
   const side=i%2?1:-1,x=side*(9+N(i,3)*55),z=110+N(i,8)*55;
   if(window.BuptLakeStructure.inPool(x,z,.60)||onPath(x,z)||nearLakeWalk(x,z)||c.buildings.some(b=>Math.abs(x-b.x)<b.w/2+.22&&Math.abs(z-b.z)<b.d/2+.22))continue;
   const patch=N(Math.floor(x/2.2),Math.floor(z/2.2));if(patch<.37)continue;
   const rng=N(i,87);
   if(rng<.22){
     const u=.12+N(i,9)*.23;
     T([x-u,.013,z],[x+u,.013,z-u*.25],[x+u*.19,.014,z+u],'#867751');
   }
   for(let k=0;k<5;k++){
     const angle=N(i,k+21)*6.283,dx=Math.cos(angle),dz=Math.sin(angle),u=x+(N(i,k+24)-.5)*.35,v=z+(N(k,i)-.5)*.39;
     const h=.052+N(i,k+27)*(.078+patch*.125),g=.010+N(i,k+44)*.014;
     T([u-dx*g,.015,v-dz*g],[u+dx*g,.014,v+dz*g],[u-dz*h*.45,h,v+dx*h*.45],tufts[(i+k)%tufts.length]);
   }
 }
 // The south-facing sample has a stone stoop, brick apron, tarmac lane,
 // apartment lamp and anonymous parked cycles. No vehicle is traced.
 const Z=dorm.z+dorm.d/2,X=dorm.x;
 M(30,()=>{
  F(X,.055,Z+2.31,50.8,4.625,'#ad9e89');
  F(X+.52,.057,Z+10.69,50,3.72,'#9d9181');
  F(X-4.67,.066,Z+2.56,5.90,4.12,'#b2a489');
 });
 M(24,()=>F(X,.05,Z+6.71,51.16,4.42,'#646360'));
 M(16,()=>{
  for(let i=-22;i<=22;i++)for(const z of [4.57,8.96])B(X+i*1.12,.052,Z+z,1.104,.059,.15,S('#aaa596',.87+.14*N(i,z)));
  for(let i=0;i<7;i++)F(X+4.01+i*1.17,.071,Z+8.58,.05,1.18,'#a29989');
  B(X-10.05,.062,Z+3.1,.096,3.764,.10,'#30363a');
  B(X-10.05,.062,Z+3.1,.149,.732,.148,'#30353a');
  B(X-10.223,3.65,Z+3.1,.424,.052,.074,'#353940');
  B(X-10.4,3.36,Z+3.1,.052,.31,.052,'#353940');
  const bulb=[X-10.4,3.314,Z+3.1];
  a.crown(...bulb,.205,.119,'#485155',10);
  a.crown(bulb[0],3.228,bulb[2],.188,.119,'#c3b9a3',10);
 });
 const plants=window.BuptShaheBanks;
 if(plants){
  for(const [u,z,s] of [[-10.68,2.99,.84],[-.77,2.02,.793],[6.38,2.19,.82],[15.1,1.85,.81],[-15.1,2.21,.85]])plants.tree(a,X+u,Z+z,s,'young');
  B(X-11.12,.04,Z+2.17,7.66,.34,.27,'#9d9280');
  for(let j=0;j<12;j++)plants.shrub(a,X-14.53+j*.62,Z+1.63,.77,.94+.36*N(j,32));
  for(let j=0;j<5;j++)plants.shrub(a,X+.89+j*.69,Z+1.18,.42,.24+.14*N(32,j));
 }
 // Cylinder strips and tangent rings model wheels and handlebars while
 // preserving the negative space between spokes. Small stationary group.
 M(16,()=>{
  const cols=['#235346','#5f3e37','#55524b','#b8b19f','#655648','#4d6969'];
  for(let k=0;k<6;k++){
   const x=X+3.26+k*1.04,z=Z+9.6+N(k,3)*.65,ang=-.16+N(k,9)*.68;
   const c=Math.cos(ang),s=Math.sin(ang),col=cols[k];
   const p=(u,y,w=0)=>[x+u*c-w*s,y,z+u*s+w*c];
   const line=(u,v,U,V,d,col,depth=.009)=>{
    const f=.5*d/Math.max(.0001,Math.hypot(U-u,V-v)),a=(V-v)*f,b=-(U-u)*f;
    Q(p(u+a,v+b),p(U+a,V+b),p(U-a,V-b),p(u-a,v-b),col);
    Q(p(u,v,-depth),p(U,V,-depth),p(U,V,depth),p(u,v,depth),col,.85);
   };
   const wheel=(u,r)=>{
    const q=(i,rad,h=0)=>p(u+rad*Math.cos(i*Math.PI/10),.091+r+rad*Math.sin(i*Math.PI/10),h);
    for(let j=0;j<20;j++){
     const tire=k%3?.036:.052;
     Q(q(j,r),q(j+1,r),q(j+1,r-tire),q(j,r-tire),'#262725');
     Q(q(j,r,-tire),q(j+1,r,-tire),q(j+1,r,tire),q(j,r,tire),'#343536');
     if(j%2===0)T(q(0,.0),q(j,r-.027),q(j+.061,r-.027),'#8c8980');
    }
   };
   const r=k%3?.32:.272,hub=.091+r;
   wheel(-.55,r);wheel(.55,r);
   line(-.55,hub,-.15,.882,.056,col);
   line(-.55,hub,0,.338,.043,col);
   line(0,.338,-.18,.945,.047,col);
   line(0,.338,.462,.853,.063,col);
   line(.46,.802,-.134,.777,.046,col);
   line(.552,hub,.356,1.092,.048,col);
   line(.355,1.088,.225,1.149,.044,'#26292a');
   line(-.31,.959,-.05,.942,.078,'#2e2b28',.095);
   Q(p(.21,1.151,-.296),p(.26,1.126,-.296),p(.26,1.126,.296),p(.21,1.151,.296),'#232422');
   if(k%3===0){
    line(-.43,.84,.06,.843,.086,'#302f30',.114);
    line(-.36,.733,-.109,.533,.179,col,.084);
    Q(p(.391,.821,.084),p(.72,.795,.084),p(.769,1.006,.084),p(.407,1.03,.084),'#41443f');
   }
  }
 });
}
window.BuptShahePhoto={dormModel,ground,names,yanxiSolid};
})();
