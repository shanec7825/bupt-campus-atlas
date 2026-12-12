/* West gate + north avenue crossing = (0,0); north is -Z.
   Manually laid out against BUPT's 2026 schematic. No tiles, imagery or remote calls. */
(() => {
'use strict';
const buildings=[], paths=[], trees=[], spots=[];
const add=(x,z,w,d,h,type,name,color,more)=>buildings.push({x,z,w,d,h,type,...(name?{name}:{}),...(color?{color}:{}),...more});
const path=(x,z,w,d,type='walk',color)=>paths.push({x,z,w,d,type,...(color?{color}:{})});
const ns=(x,a,b,w=5,t='walk')=>path(x,(a+b)/2,w,b-a,t);
const ew=(z,a,b,d=5,t='walk')=>path((a+b)/2,z,b-a,d,t);
const photo=n=>'https://vi.bupt.edu.cn/info/1102/'+n+'.htm';
const map='https://welcome.bupt.edu.cn/info/1003/1172.htm';
const morse='https://www.moe.gov.cn/jyb_xwfb/xw_zt/moe_357/2025/2025_zt06/dxbd/202505/t20250512_1190244.html';
const West={facade:'west'}, end={orientation:'east'};
const pale='#d4cfc4', straw='#c5ac90', flint='#bdc5c4', sienna='#bd775e', ivory='#dfdbcf';
// Outer streets, middle gate and short southern leg of the main avenue.
ns(-225,-424,303,13,'road'); ns(333,-424,303,12,'road');
ew(-421,-225,333,11,'road');ew(305,-225,333,12,'road');
ns(0,-423,271,14,'road');ew(271,0,76,7,'road');ns(76,271,310,7,'road');
ns(-160,-351,165,6); ns(162,-410,130,8,'road');ns(229,-51,130,4);
ew(-357,0,334,6);ew(-301,-160,162,7);ew(-238,0,309,7);
ew(-144,-160,338,9,'road');ew(-51,-160,229,7);
ew(43,-160,229,7);ew(129,-160,229,7);ew(166,-160,310,8);
ns(-86,-409,-144,4);ns(86,-409,-357,4);ns(262,-357,-144,4);
for(const z of [-378,-343,-269,-231]) ew(z,-160,0,3.5);
ns(75,-239,-144,5);ns(324,-227,158,4);ew(-107,5,75,5);
// The two teaching entrances face one another across the west-gate gardens.
// Carry the actual walk up to both stairs rather than stopping in grass.
ns(-83,-84,70,8,'plaza');ns(-19,-51,43,4);ns(87,-51,43,5);
ew(-25,0,88,5);ew(25,0,88,5);path(-52,0,322,14,'plaza','#bbbdb8');
 // Outside views dated 2025-03-05 (west) and 2022-03-24 (east):
 // asphalt spans the gate approach, with a zebra marking across the street.
 path(-221.2,0,9.8,14,'road');
 for(let i=-5;i<=5;i++)path(-226,i*1.52,8.4,.66,'inlay','#d7d6c9');
 path(327,-144,13.2,19.6,'road');
 for(let i=-8;i<=8;i++)path(325.53,-144+i*1.18,2.98,.47,'inlay','#cecdc0');
path(-202,0,18,32,'plaza');path(-83,0,22,22,'plaza');path(60,0,76,48,'plaza');
path(68,-190,40,43,'plaza');path(47,-165,49,16,'plaza');
ew(-158,0,77,6,'plaza');ns(57,-192,-155,7,'plaza');
path(-84,56,44,15,'plaza');path(-83,-65,33,19,'plaza');path(201,-43,56,15,'plaza');
path(15.8,-325,18.98,30,'plaza');path(219,-296,35,15,'plaza');
path(280.5,49,84,160,'track');path(280.5,49,61,95,'field');
for (let i=0;i<4;i++) {
  const cx=182+i*21;
  // The dedicated court painter handles the arcs and stanchions. Do not
  // stack the generic court outlines and old second set of inlays on top.
  path(cx,-191,21,34,'basketball','#296b94');
}
for(const z of [-216,-166]) ew(z,162,262,4);
ew(-299,162,262,4);ns(182,-302,-238,4);ns(209,-144,-51,4);
// Approximate link between two street trees to the documented south door.
ns(206.68,-252.1,-241.44,4.08);
// The cardinal gates are modeled along the boundary with the same orientation as the map.
add(-211,0,4.5,27,9.5,'gate','西门','#dec8a8',end);
add(321,-144,3.5,24,5,'gate','东门',ivory,end);
add(321,-357,2.5,18,4.3,'gate','东北门',ivory,end);
add(0,-418,24,3.8,5,'gate','北门',ivory);
add(0,161,20,2,3.9,'gate','中门',straw);
add(76,302,21,3,4.8,'gate','南门',straw);
// VI 1060 and the admissions photographs look back at the West Gate:
// each dash spans the path transversely, while a run of dots shares one
// course. Infer the order from the visible H–O–U, not an old textual gloss.
const code={H:'....',O:'---',U:'..-',D:'-..',E:'.',B:'-...',X:'-..-',J:'.---',I:'..',N:'-.',G:'--.',Y:'-.--',L:'.-..',Q:'--.-'};
let course=0;
for(const word of ['HOU','DE','BO','XUE','JING','YE','LE','QUN']){
 for(const char of word){
  for(const marks of code[char].match(/\.+|-/g)){
   const x=-104.25-course*.5;
   if(marks==='-')path(x,0,.5,5.5,'inlay','#454d4e');
   else for(const z of [[],[0],[-1,1],[-2,0,2],[-2.5,-1,1,2.5]][marks.length])
    path(x,z,.5,.5,'inlay','#454d4e');
   course+=2;
  }
  course+=2;
 }
 course+=2;
}
add(-83,0,4.4,4.9,3.3,'stone','校训石');
 // The 2025 school report documents a stamp sculpture inside the West Gate.
 // Position within this plaza is approximate, so keep the walking line open.
 add(-198,5.5,2.4,3.3,1.26,'stamp','大龙邮票石雕');
add(65,0,16,16,6.5,'fountain','音乐喷泉');
// The central campus: white double-rib tower and low shoulders, west-facing forecourt.
add(127,0,29,47,57,'modern','未来学习大楼','#d7e2e4',West);
for (const s of [-1,1]){
 add(123,28*s,36,9,15,'library',null,'#dbdede',West);
 add(109,19*s,7,9,14,'library',null,'#dbdede',West);
}
add(109,0,7,29,12.6,'library',null,'#d3e1e3',West);
add(201,-5,48,46,16,'hall','科学会堂','#d1cfcb');
add(201,88,46,53,25,'lab','创新楼',flint);
add(247,-96,27,65,14,'sports','体育馆',ivory);
add(285,-96,39,65,11,'sports','游泳馆','#b4cac8');
add(235,49,7,88,7,'sports','看台','#bfb6a4');
// H and U plan teaching blocks leave the courts open.
function wings(x,z,w,d,h,type,name,color,u=false){
 const cross=u?z+9:z;
 add(x,cross,w-38,21,h,type,name,color);
 for(const k of [-1,1])add(x+(w-19)*.5*k,z,19,d,h,type,null,color,{hdWing:name});
}
wings(-83,-94,125,57,15,'brick','教四楼','#c69b7c');
wings(83,87,121,58,16,'brick','教二楼','#b5876f');
wings(83,-83,122,48,16,'brick','教一楼','#c2977b',true);
add(84,-113,38,28,19,'hall','办公楼','#c79d80');
add(36,-126,30,16,12,'brick','财务楼',straw);
add(136,-126,26,16,9,'brick','物业中心',pale);
add(-83,88,119,37,31,'lab','教三楼','#bdcecf');
// 教三入口由专用建筑模型构建；不再用另一栋通用玻璃楼遮住它。
add(-187,-99,26,74,23,'lab','鸿通楼',flint);
add(-187,-28,26,29,8,'brick','基建修缮部',straw);
add(-187,23,26,17,8,'brick',null,straw);
add(-187,105,26,37,18,'modern','国际学院楼',ivory);
add(-83,147,119,17,13,'hall','校医院',pale);
add(-187,147,29,16,7,'brick','运输中心',sienna);
add(26,147,21,16,8,'brick','中门邮局','#ba9a79');
// Library, dining and student neighbourhood, north of the teaching blocks.
add(114,-190,53,53,19,'library','图书馆','#dbddd3',West);
add(117,-222,43,11,13,'hall','档案馆',pale);
add(120,-158,40,11,15,'lab','科学技术研究院',flint);
// The lower return seen along the east-gate sightline fixes the southern edge.
add(301.5,-195.4,16.48,56.21,43,'dorm','学二十九公寓','#dbc393');
add(204,-269,34,32,13,'hall','学生食堂','#bea080',West);
add(128,-267,39,34,14,'hall','学苑风味餐厅',straw);
add(77,-262,57,23,18,'lab','集成电路学院',flint);
add(77,-286,57,19,9,'brick','商业街','#b0745b');
add(44,-325,39,37,11.92,'brick','学生活动中心','#ac6447',West);
add(87,-326,15,38,13,'brick','综合服务楼',straw);
add(122,-310,54,9,7,'brick',null,straw);
add(144,-331,10,33,8,'brick',null,straw);
add(48,-381,47,27,21,'lab','经管楼',pale);
add(48,-408,46,8,5,'hall','快递站',flint);
add(194,-327,12,51,14,'hall','科技成果展厅',straw);
add(219,-336,38,29,32,'lab','科研楼',pale);
add(220,-308,34,9,5.807,'hall','校史馆','#96a8b2');
add(287,-267,32,37,14,'brick','东配楼',straw);
add(290,-332,29,20,11,'hall','活动中心',pale);
add(-189,-384,37,58,45,'lab','北邮科技大厦',flint);
add(-187,-321,20,48,24,'dorm','学十二公寓',straw);
add(-187,-226,20,105,23,'dorm','学十三公寓',pale);
add(-42,-325,56,27,12,'hall','综合食堂',straw,West);
// The III/V blocks have laundry fixtures through level 15. IV has a
// published count of 12; VIII mirrors IV by inference. Preserve object
// order so the evidence index still addresses the same buildings.
for(const [x,z,label,h,face=0,arc=false] of [
 [-122,-164,'一',20],[-43,-164,'二',20],
 [-122,-218,'三',15,-1],[-43,-218,'四',12,-1,true],
 [-122,-285,'五',15,1],[116,-402,'六',19],[-122,-325,'七',23],
 [-43,-285,'八',12,1,true],[-122,-360,'九',22],[-43,-380,'十',33],[-122,-399,'十一',23]
]){
 if(face)add(x,z,56,18,3.78+(h-1)*2.93,'dorm','学'+label+'公寓','#d7d5ca',{home:{floors:h,face,arc}});
 else add(x,z,x===116?48:56,label==='十'?36:18,h,'dorm','学'+label+'公寓',h>20?'#d7c0ac':'#c29e88');
}
add(103,-377,21,29,19,'dorm',null,'#c29e88');
// Southern teaching quadrangle. Surrounding residential areas are anonymous massing only.
add(-71,184,29,10,16,'brick','南区教学楼',sienna);
add(-31,184,29,10,16,'brick',null,sienna);
ns(-51,166,204,5);
path(-51,204,38,24,'plaza');
add(-51,227,69,10,16,'brick',null,sienna);
for(const x of [-79,-23]) add(x,205.5,13,33,16,'brick',null,sienna);
add(202,214,55,57,9,'hall','北邮幼儿园',straw);
add(289,265,45,52,24,'lab','明光楼',pale);
add(201,279,76,22,15,'brick','附属中学',straw);
path(102,187,116,15,'court');
for(const [x,z,w,d] of [[-185,239,29,100],[-125,210,38,44],[-125,250,38,16],[-101,288,100,12],[20,288,69,12],[90,147,78,12],[204,147,78,12],[286,147,48,12],[287,204,28,46],[92,220,111,14],[92,246,111,14],[124,280,43,20],[225,-401,100,15],[225,-372,100,13],[249,-330,13,35],[244,-270,15,34]]) add(x,z,w,d,17,'dorm',null,'#c9b8a4');
const stop=(name,en,x,z,yaw,description,source=map)=>spots.push({name,en,x,z,yaw,description,source});
stop('西门','West Gate',-228,0,90,'穿过浅色门廊，抬头看远处的白楼。再低头，脚下已经是一封电报。',photo(1055));
stop('摩斯码路','Morse Walk',-99.47,0,-90,'回望西门，脚下四个黑点和三道横条依次拼出 H、O。翼形路灯旁有一块蓝色的摩斯码说明牌。',photo(1060));
stop('校训石','Motto Stone',-93,0,90,'「厚德博学，敬业乐群」。教四在左，教三在右，来往的脚步从石头两边分开。',photo(1062));
stop('教三楼','Teaching Hall III',-82,48,185,'从北面向南看，弧形窗带沿楼梯间转弯，右手边是蓝窗、出挑的横梁和一列细密的方孔。入口位置参照北门记录，门厅细节为推演。',photo(1064));
stop('教四楼','Teaching Hall IV',-83,-53.74,0,'坡屋顶下，三列窄窗正对三扇门。沿树荫走近红褐色门厅，能看见门边的铜色小牌，几级灰阶旁停着车。',photo(1065));
stop('音乐喷泉','Fountain Court',43.7,1,89,'面向东方，喷泉把塔楼的竖线接了下来。向北走到教一，向南走是教二。',photo(1058));
stop('未来学习大楼','Future Learning Building',74.62,2.1,87,'白色竖框分开蓝色玻璃，楼下的裙房向广场两侧展开。沿这条轴线回望，尽头是西门。',photo(1057));
stop('科学会堂','Science Auditorium',186.218,-50.759,145.6,'沿教一楼南侧向东，树影下露出白框里的红色门厅。看那三片灰蓝色雨棚，后面有五组通高的玻璃窗。',photo(1066));
stop('体育场','Athletics Field',319.7,105.3,306,'从东南向西北看，橙红八道跑道、青绿外沿和带中央白棚的蓝白座看台。',photo(1070));
stop('图书馆','Library',64.5,-186,80,'走近七根不锈钢长柱。它们代表 OSI 的七层协议；金球背后，是老馆的白色窗格和水平雨棚。',photo(1061));
stop('时光广场','Time Square',34.09,-175.18,-6.42,'钟面的背后还有一层风景。透过银色百叶能看见斜撑；顺着菱形表盘往下看，是短短的蓝白围栏。沿石墙向东，是图书馆。',photo(1068));
stop('学生活动中心','Student Centre',2.28,-318.545,72.4,'从校内主路转向红砖墙。灰色坡顶下，金色楼名落在一根砖柱上，右边的白窗套一层层陷进墙面。',photo(1067));
stop('校史馆','University History Museum',220.72,-287.11,12,'在科研楼南边。顺着一排细密的灰色窗框走，玻璃正门偏在右侧。馆舍立面按学校线稿与开馆照片近似重建。','https://vi.bupt.edu.cn/info/1092/1035.htm');
stop('东门','East Gate',339.74,-144.16,-89,'从杏坛路向西，低矮的灰色校名墙在右，值班室在左。抬头能透过体育建筑外挑的金属斜撑，看见屋顶下的桁架。',photo(1056));
stop('北门','North Gate',0,-431,180,'从师大北路往南，公寓与食堂落在右手边，左手边是经管楼和学生活动中心。这里的门楼只是按校图定位的示意。');
stop('南区教学楼','South Quadrangle',-51,193.23,198,'中门以南，教学楼围出一座天井。和西门外的车流相比，这里像翻到了地图的背面。');
stop('南门','South Gate',72.46,316.5,14,'从学院南路进来，路先向左拐，再折向中门。门楼按地图示意，向北才是教学区。');
// The location and route come from a walk, not a measured survey.
stop('银杏小路','Ginkgo Walk',256.52,-237.77,-89,
 '从东边沿树荫往西，学生食堂在右，左手是球场。扇形叶子一路落到石缝和路沿上。银杏小道见于海淀旅游的探访记录；树木分布、铺装与食堂外墙为示意。',
 'https://www.visitbeijing.com.cn/article/47QmTfxXDNT');
stop('篮球场','Basketball Courts',192.5,-198,68,
 '穿过银杏小路向南，几排绿色球架立在蓝色地面上。场地在学生食堂南侧，球场分区和球架间距按比例估算。',
 photo(1069));
stop('学生食堂','Student Dining Hall',206.68,-237.42,2,
 '银杏道向北，食堂南门就在树间。后勤部的通知分别提到这栋楼的一层南门和西门。门面、墙色、台阶和接入小路暂按比例示意。',
 'https://hq.bupt.edu.cn/info/1010/1490.htm');
stop('路边读码','Morse Plaque',-99.61,6.113,244,
 '蓝牌顶上画着一段松林道，下面是「摩斯码」。校训石北侧的树上还有一对蓝白小牌。牌面小字与图纹是示意，未复刻二维码。',
 'https://zsb.bupt.edu.cn/info/1044/1695.htm');
stop('教二楼','Teaching Hall II',91.563,62.527,216,
 '从北面的树荫走近三组玻璃门，门上有红、黄、蓝绿三条窄带。宽阶和两端的灰色门墩取自 2011 年老照片；今天的外墙、两翼和广场细部需再核实。',
 'https://yz.kaoyan.com/bupt/zixun/10/363285/index_3.html');
stop('教一楼','Teaching Hall I',84.78,-43.113,-4,
 '教一楼在喷泉北侧。沿南门外的小路向前，左右两翼向北延伸。这里按校图示意，台阶、坡道和颜色仍待实拍核准。');
stop('图书馆南路口','Library Junction',3.59,-129.56,-10,
 '向西是宿舍，向东是校门。这一段通往图书馆的路上，浅色转角石沿着沥青收圆。道路按校图定位，校内斑马线、排水口和磨损是近似铺设。');
stop('公寓之间','Residence Garden',-17.217,-251.116,-90,
 '学四、学八之间，一条砖路绕过草坪上的蓝色字母。沿路向西，后面是学三和学五，高一些，也更方正。楼群对应关系是按校图和照片推定。','https://zsb.bupt.edu.cn/info/1044/1693.htm');
stop('学三与学五','Western Residences',-90.836,-250.439,-90,
 '这两栋楼的洗衣设施都列到十五层。看中间竖起的玻璃塔、两侧从上到下收齐的阳台。具体高度、窗数和屋面仍是近似。','https://hq.bupt.edu.cn/info/1006/1106.htm');
// Match the forward view in VI 1062 and an off-axis approach to VI 1058.
// Stops belong to the pedestrian itinerary; neither creates a new driveway.
stop('松径向东','Under the Pines',-177,0,90,'换到校门这一端，沿着树干之间的空隙，校训石和远处的白楼叠在一起。',photo(1062));
stop('喷泉侧畔','Beside the Fountain',55.2,-7.7,116,'喷头和排水槽都嵌在广场里。秋景里，水珠从脚边升起；雪景中，只留下三圈格栅。这里的季节变换不代表实际开喷时间。',photo(1058));
const pitches={'松径向东':.024,'喷泉侧畔':.084,'公寓之间':.147,'学三与学五':.176,'教一楼':.179,'教二楼':.19,'图书馆南路口':-.131,'路边读码':-.19,'学生食堂':.182,'篮球场':.028,'银杏小路':.118,'西门':.175,'摩斯码路':-.12,'校训石':.022,'教三楼':.478,'教四楼':.194,'图书馆':.157,'时光广场':.119,'音乐喷泉':.186,'未来学习大楼':.465,'学生活动中心':.174,'科学会堂':.173,'校史馆':.096,'南区教学楼':.22,'东门':.129,'北门':.086,'南门':.062};
for(const o of spots)if(o.name in pitches)o.pitch=pitches[o.name];
// Reproducible avenues and informal planting. Reject façades and walking surfaces.
let randSeed=1955;
const random=()=>((randSeed=(Math.imul(randSeed,1664525)+1013904223)>>>0)/4294967296);
const tree=(x,z,s=1)=>{
 // Keep the planted interiors and the library forecourt free for their
 // dedicated tree rows, seating, rose beds, sculpture and pergola.
 if(x>165&&x<260&&Math.abs(z+238)<9.23)return;
 if(x>284&&x<328&&Math.abs(z+144)<24)return;
 if(x<-10&&x>-220&&Math.abs(z)<11.32)return;
 if(x>0&&x<26&&z> -345&&z< -302)return;
 if(x>172&&x<227&&z> -53&&z< -26)return;
 if(x>196&&x<238&&z> -304&&z< -287)return;
 if(x>15&&x<88&&z< -153&&z> -211)return;
 if(Math.abs(x+83)<10.89&&Math.abs(z)<83)return;
 const hit=(a,d)=>a.some(o=>Math.abs(o.x-x)<o.w/2+d&&Math.abs(o.z-z)<o.d/2+d);
 if(hit(buildings,1.5)||hit(paths,.7)||trees.some(o=>(o.x-x)**2+(o.z-z)**2<14))return;
 trees.push({x,z,s});
};
for(const side of [-1,1]){
 for(let x=-200;x<-7;x+=7.3)tree(x,side*(14.1+random()),1.45+.52*random());
 for(let x=17.5;x<55;x+=6.3)trees.push({x,z:-173.42+side*(20.21+random()),s:1.67+.62*random()});
 for(let x=17.5;x<76;x+=7.24)trees.push({x,z:-214.44+random(),s:1.63+.56*random()});
 for(let z=15;z<63;z+=6.3)if(Math.abs(z-43)>5&&Math.abs(z-51)>4){
  for(let k of [-1,1])trees.push({x:-83+k*(12.47+random()),z:z*side,s:1.69+.57*random()});
 }
 for(let z=-408;z<275;z+=9.1)tree(side*(10+random()),z,1.25+.35*random());
 for(let z=-410;z<130;z+=10.3)tree(162+side*(7.5+random()),z,1.25+.49*random());
 for(let x=-154;x<317;x+=8.4)tree(x,-144+side*8.4,1.2+random()*.4);
 for(let x=-154;x<243;x+=9.8)tree(x,43+side*6.3,1.2+.35*random());
 for(let z=-404;z<299;z+=11.6)tree(side<0?-207:318,z,1.2+.56*random());
}
for(const [x1,z1,x2,z2,n] of [[-157,-44,-12,39,163],[19,-226,65,-202,52],[-154,-272,-11,-180,91],[169,-133,232,-60,62],[23,-49,98,40,52],[-150,239,-11,272,39],[-200,-403,318,295,348]])
 for(let j=0;j<n;j++)tree(x1+random()*(x2-x1),z1+random()*(z2-z1),.96+random()*.88);
// Frame the long view toward the east gate without trees inside the kiosk,
// sports wing, zebra or roadway, or on the western return of the sign.
for(const [x,z,s] of [[312.8,-154.38,1.91],[306.3,-152.05,1.82],[299.55,-152.69,1.99],
 [293.72,-151.45,1.76],[285.68,-152.92,1.81],
 [317.42,-163.82,1.74]])trees.push({x,z,s});
// The small walk from the east past the student dining hall is described
// by Haidian Tourism. BUPT's autumn album shows ginkgos alongside green
// conifers: do not give all trees the same orange wash. These colours and
// intervals interpret a season rather than assigning a species to each GPS pin.
const ginkgo=['#c49b33','#ce9a36','#c9b638','#ccb648','#b39633','#b9a83d'];
const streetTrees=[];
for(const side of [-1,1]){
 for(let i=0;i<14;i++){
  const x=171.9+i*6.418+side*.513+(random()-.5)*.356;
  const z=-238+side*(4.16+random()*.215),s=2.136+random()*.496;
  if(Math.abs(x-182)<2.85)continue;
  const tint=i%11===3?'#9d9e3b':ginkgo[(i+(side===1?2:0))%6];
  const o={x,z,s,tint};
  trees.push(o);streetTrees.push(o);
 }
}
for(let i=0;i<trees.length;i++){
 const o=trees[i];if(o.tint)continue;
 const lane=Math.abs(o.x-162)<11&&o.z< -150&&o.z> -329;
 const arbor=o.x>17&&o.x<76&&o.z< -151&&o.z> -218;
 const classroom=Math.abs(o.x+83)<15&&Math.abs(o.z)>18&&Math.abs(o.z)<62;
 const east=o.x>267&&o.x<314&&o.z> -158&&o.z< -148;
 const centre=o.x>6&&o.x<21&&o.z< -276&&o.z> -354;
 if((arbor||classroom||lane||centre||east)&&((i*7+3)%19)<(east||arbor?9:6))o.tint=ginkgo[i%6];
}
// VI 1065: a shaded walk with whitewashed trunks on the way to the
// recessed entrance. Position trees outside the lamps and parked bicycles.
for(const k of [-1,1]){
 for(const [z,x,s,c] of [
  [-59.74,6.018,2.19,'#638237'],[-66.18,5.86,2.086,'#507235'],[-73.13,6.531,1.844,'#78903e'],
  [-64.43,10.413,2.393,'#626f34'],[-70.52,11.863,2.104,'#557236'],[-74.929,15.027,2.255,'#676f3d'],
  [48.376,11.91,2.28,'#586947'],[56.81,11.813,2.42,'#6e812f'],[60.29,17.004,2.15,'#536745']
 ]){
  trees.push({x:-83+k*(x+.27*random()),z:z+(random()-.5)*1.12,s:s*(.966+.086*random()),tint:c,lectureTree:true});
 }
}
// Preserve the seeded grove while opening a continuous path to Hall II.
for(const o of trees)if(Math.abs(o.x-81.2)<.01&&Math.abs(o.z-49.3)<.01)o.x=76.11;
for(const [x,z,s] of [[76.72,56.412,2.05],[74.091,64.053,2.221],[94.77,64.047,2.122],[99.921,70.103,2.397],[72.331,-54.912,1.793],[94.07,-60.6,1.966],
  [72.84,71.977,2.961],[96.141,68.974,2.865]]){
 trees.push({x,z,s,tint:'#5d763a',lectureTree:true});
}
// North edge of the Science Auditorium, the brick activity centre and
// the clock square: mature canopies seen in VI 1066–68. Positions and
// autumn foliage colours are inferred; keep the door axes unobstructed.
for(const [x,z,s,tint] of [
 [180.86,-37.88,2.36,'#5f7837'],[183.87,-36.59,2.18,'#708644'],
 [220.76,-36.47,2.12,'#6c7f37'],[222.59,-37.54,2.46,'#567445'],
 [177.66,-46.78,2.61,'#465c2f'],[186.09,-46.28,2.46,'#506d3c'],
 [214.89,-46.94,2.36,'#506e34'],[222.94,-45.71,2.62,'#47683c'],
 [176.22,-20.15,2.52,'#52653c'],[226.13,-20.36,2.14,'#66803c'],
 [176.26,-9.89,1.98,'#557641'],[226.29,-9.97,2.12,'#456332'],
 [176.51,4.409,2.41,'#65793f'],[226.79,3.07,2.18,'#576d34'],
 [176.26,11.722,2.12,'#506a35'],[226.04,12.22,2.05,'#506444'],
 [177.94,25.38,2.49,'#7c852f'],[191.77,26.7,2.09,'#647e38'],
 [206.07,26.44,2.17,'#63783f'],[224.39,26.11,2.51,'#5e7a3e'],
 [24.09,-189.89,2.19,'#5e7135'],[29.55,-190.57,2.01,'#c7aa28'],
 [34.85,-190.54,1.83,'#d8bb32'],[39.19,-190.99,2.19,'#d0b738'],
 [44.76,-190.92,2.23,'#bd9b21'],[46.19,-180.37,2.39,'#58674b'],
 [21.47,-172.97,2.46,'#527044'],[21.67,-180.79,2.83,'#3f673e'],
 [19.73,-337.19,1.85,'#9b9e2c'],[15.31,-335.87,2.24,'#586d31'],
 [18.67,-312.92,1.91,'#81883a'],[15.53,-313.17,1.73,'#b89f1d']
])trees.push({x,z,s,tint,civicTree:true});
path(83,-57.204,19.71,12.65,'plaza','#b4afa0');
path(83,53.43,8.012,14.21,'plaza','#888783');
path(83,69.277,31.813,14.77,'plaza','#85847f');
 // The residential photo shows a court, not a forest. Retain the
 // earlier avenue seeds outside it; frame the lawns with smaller trees.
 for(let i=trees.length-1;i>=0;i--){
  const t=trees[i];
  if(t.x< -8&&t.x> -158&&t.z< -224&&t.z> -279)trees.splice(i,1);
 }
 for(const [x,z,s,tint] of [
  [-16,-239.88,1.31,'#909445'],[-16.4,-264.798,1.114,'#768649'],
  [-29.271,-236.94,1.477,'#ca932c'],[-27.144,-265.94,1.136,'#b8852f'],
  [-50.683,-239.982,1.577,'#547337'],[-55.216,-262.772,1.39,'#b17e2c'],
  [-60.924,-237.5,1.276,'#516b43'],[-64.986,-263.24,1.653,'#686e3f'],
  [-68.36,-246.11,1.619,'#487043'],[-72.07,-243.81,1.766,'#9c9434'],
  [-78.891,-258.951,1.436,'#607842'],[-79.164,-237.556,1.147,'#b7912d'],
  [-91.091,-244.017,1.451,'#717e44'],[-92.625,-263.99,1.557,'#b08a35'],
  [-106.051,-264.602,1.815,'#587444'],[-106.318,-237.671,1.452,'#aa9233'],
  [-113.741,-239.592,1.965,'#476d41'],[-114.15,-262.66,1.442,'#647844'],
  [-131.64,-239.236,1.491,'#8e9739'],[-129.453,-265.886,1.398,'#b78427'],
  [-141.81,-245.032,1.78,'#547a44'],[-142.064,-259.842,1.551,'#5d793a'],
  [-150.67,-237.071,1.348,'#617747'],[-152.979,-264.67,1.463,'#cb9339']
 ])trees.push({x,z,s,tint,residenceTree:true});
 for(const x of [-122,-43]){
  path(x,-272.533,10.15,6.988,'plaza','#b7aa9f');
  path(x,-230.218,10.15,6.48,'plaza','#b7aa9f');
 }
// Flush out the stock square kerb ends for the two rounded junctions.
// The 12 cm masks are under the top coat, never drivable network edges.
for(const [x,w] of [[0,7],[162,4]])for(const s of [-1,1])for(const f of [-1,1]){
 path(x+s*(w-.032),-144+f*6.327,.12,3.64);
 path(x+s*(w+1.824),-144+f*4.464,3.64,.12);
}
window.CAMPUSES ??= {};
window.CAMPUSES.haidian={
 name:'海淀校区',en:'Haidian',subtitle:'西土城路 10 号 · 从一封电报开始',
 description:'脚下的点和划，写着八个字。沿着西门的松影向前走，一直走到喷泉把天空分开。',
 bounds:[-243,-436,347,323],spawn:[-228,0,90],streetFocal:1.58,buildings,paths,trees,spots,streetTrees,
 sources:[
  {title:'招生办 · 西土城公寓间的草坪、弯道与圆阳台',url:'https://zsb.bupt.edu.cn/info/1044/1693.htm'},
  {title:'北邮后勤 · 生活区逐层列出的洗衣设施',url:'https://hq.bupt.edu.cn/info/1006/1106.htm'},
  {title:'2011 年生活区高处实拍 · 直角与圆拱两组楼',url:'https://yz.kaoyan.com/bupt/zixun/10/363285/index_9.html'},
  {title:'2017 年迎新指南 · 学四、学五等公寓的层数',url:'https://www.sohu.com/a/169303786_317270'},
  {title:'北邮迎新网 · 西土城路校区示意图（2026）',url:map},
  {title:'北邮后勤部 · 西土城教三楼一层北门',url:'https://hq.bupt.edu.cn/info/1010/1137.htm'},
  {title:'北邮视觉系统 · 篮球场',url:photo(1069)},
  {title:'北邮后勤部 · 学生食堂和篮球场相对位置',url:'https://hq.bupt.edu.cn/info/1010/1353.htm'},
  {title:'北邮后勤部 · 西土城学生餐厅一层南门',url:'https://hq.bupt.edu.cn/info/1010/1490.htm'},
  {title:'北邮后勤部 · 西土城学生食堂一层西门与综合食堂东门',url:'https://hq.bupt.edu.cn/info/1010/1557.htm'},
  {title:'北京旅游网 · 西土城学生食堂与向西的银杏小道',url:'https://www.visitbeijing.com.cn/article/47QmTfxXDNT'},
  {title:'北邮后勤部 · 两校区银杏落叶',url:'https://hq.bupt.edu.cn/info/1009/1647.htm'},
  {title:'北邮校友会 · 银杏与青松的校园秋色',url:'https://xyh.bupt.edu.cn/__local/1/EF/83/999791C5D252F1D48910720D343_44C22CFB_347900E.pdf#page=2'},
  {title:'北邮招生网 · 摩斯码说明牌和翼形灯',url:'https://zsb.bupt.edu.cn/info/1044/1695.htm'},
  {title:'北邮后勤部 · 校训石北侧的植物挂牌',url:'https://hq.bupt.edu.cn/info/1009/1679.htm'},
  {title:'教育部 · 西门校训的摩斯码铺装',url:morse},
  {title:'北京日报 · 2025 年校史馆开馆仪式实拍',url:'https://peking.bjd.com.cn/content/s68c7868de4b02424b0c037ac.html'},
  {title:'北邮视觉系统 · 校史馆线稿',url:'https://vi.bupt.edu.cn/info/1092/1035.htm'},
  {title:'北邮校友 · 文化景观：七根长柱、校训石和摩斯码',url:'https://xyh.bupt.edu.cn/__local/D/9A/2C/9B7B65BB12868D588D52C43183D_8EABFC97_1182555.pdf#page=2'},
  {title:'北京邮电大学 · 2025 年校园改造实拍（西门内邮票石雕）',url:'https://mp.weixin.qq.com/s?__biz=MjM5OTg4ODIxNA==&mid=2662540270&idx=1&sn=c2e39d49992e6ee073b8be806bfd2fe2'},
  {title:'北邮后勤部 · 西土城路校区各主路',url:'https://hq.bupt.edu.cn/info/1010/1453.htm'},
  {title:'时光广场 · 方钟侧面与步道 / 北邮新闻网',url:'https://news.bupt.edu.cn/info/1020/20019.htm'},
  {title:'时光广场 · 钟面与石刻 / 2011',url:'https://yz.kaoyan.com/bupt/zixun/10/363285/index_17.html'},
  {title:'教二楼北面入口 · 2011 年校园风光',url:'https://yz.kaoyan.com/bupt/zixun/10/363285/index_3.html'},
  ...[[1055,'西门'],[1060,'摩斯码路'],[1062,'西门广场'],[1058,'未来学习大楼与喷泉'],[1061,'图书馆'],[1064,'教三楼'],[1065,'教四楼'],[1067,'学生活动中心'],[1066,'科学会堂'],[1068,'时光广场']].map(([n,title])=>({title:'北邮视觉系统 · '+title,url:photo(n)}))
 ],
 mapNote:'海淀 · 西土城路校区。依据北邮迎新网 2026 年示意图重绘道路、教学区和生活区的相对位置，参考学校公开的建筑照片。摩斯码路用校训拼音重新排版，行距和铺装不是逐砖测绘。'
};
})();
