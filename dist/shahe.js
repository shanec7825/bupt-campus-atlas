/* Shahe | x east, z south. Origin: Hongyan Rd at the south-gate axis.
 * Based on the two BUPT campus plans listed below. Distances, heights and
 * plantings are illustrative; this is a walkable model, not a survey. */
(() => {
  'use strict';
  window.CAMPUSES ??= {};
  const sources = [
    {title:'北邮数学科学学院 · 2026 沙河校区示意图（第 1 页）',url:'https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1'},
    {title:'北京邮电大学 · Map of Shahe Campus（第 44 页）',url:'https://sh.bupt.edu.cn/__local/F/E1/E8/25DA21E5B6F6D49E68BC2082369_7710F621_2F5110.pdf#page=44'},
    {title:'北邮本科招生网 · 沙河校区图书馆外观',url:'https://zsb.bupt.edu.cn/info/1044/1694.htm'},
    {title:'北邮后勤部 · 图书馆、甲子钟、景观湖与北邮星塔',url:'https://hq.bupt.edu.cn/info/1009/1147.htm'},
    {title:'北京邮电大学 · 南门、景观湖与学院楼设计（新浪转载）',url:'https://news.sina.com.cn/c/2021-05-25/doc-ikmxzfmm4621265.shtml'},
    {title:'新浪教育 · 甲子钟的来历与位置',url:'https://edu.sina.com.cn/l/2015-10-17/doc-ifxivsch3662156.shtml'},
    {title:'北邮视觉形象识别系统 · 北邮星塔实景',url:'https://vi.bupt.edu.cn/info/1102/1084.htm'},
    {title:'北邮党委办公室、校长办公室 · 两校区地图',url:'https://xwb.bupt.edu.cn/fwzn/xydt1.htm'},
    {title:'昌平火炬传递实录 · 沙河南门已建弧墙（第 48 站；不提供实测尺寸）',url:'https://www.quanminjianshen.com/news/detail/2746'},
    {title:'北邮后勤部 · 两校区树木挂牌（2026 年 12 月）',url:'https://hq.bupt.edu.cn/info/1009/1679.htm'},
    {title:'沙河南门建成实拍 · N509FZ（2023 年 12 月）',url:'https://commons.wikimedia.org/wiki/File:BUPT_Shahe_Campus_(20231202143149).jpg'},
    {title:'北邮学生处 · 沙河田径场日光实拍（2026）',url:'https://xsc.bupt.edu.cn/info/1021/1814.htm'},
    {title:'图书馆设计团队 · C 形体量与内街轴测',url:'https://tuijb.lsnu.edu.cn/info/1069/1476.htm'},
    {title:'北邮视觉形象识别系统 · 工程实验楼建成实拍',url:'https://vi.bupt.edu.cn/info/1102/1075.htm'},
    {title:'北邮视觉形象识别系统 · 学生活动中心建成实拍',url:'https://vi.bupt.edu.cn/info/1102/1082.htm'},
    {title:'北邮视觉形象识别系统 · 公共教学楼建成实拍',url:'https://vi.bupt.edu.cn/info/1102/1077.htm'},
    {title:'北邮视觉形象识别系统 · 教学实验综合楼线稿',url:'https://vi.bupt.edu.cn/info/1092/1043.htm'},
    {title:'北邮后勤部 · 公教楼南侧挂牌树木',url:'https://hq.bupt.edu.cn/info/1009/1679.htm'},
  ];
  const bounds = [-481,-253,319,239];
  const buildings=[], paths=[], spots=[], trees=[];
  const add=(x,z,w,d,h,type,name,color,orientation)=>{
    const b={x,z,w,d,h,type};
    if(name) b.name=name;
    if(color) b.color=color;
    if(orientation) b.orientation=orientation;
    buildings.push(b);
  };
  const ground=(x,z,w,d,type='plaza')=>paths.push({x,z,w,d,type});
  const across=(a,b,z,d=4,type='walk')=>ground((a+b)/2,z,b-a,d,type);
  const along=(a,b,x,w=4,type='walk')=>ground(x,(a+b)/2,w,b-a,type);
  const inlay=(x,z,w,d,color)=>paths.push({x,z,w,d,type:'inlay',color});
  const spot=(name,en,x,z,tx,tz,description,src=0)=>{
    const yaw=Math.round(Math.atan2(tx-x,z-tz)*180/Math.PI);
    spots.push({name,en,x,z,yaw,description,source:sources[src].url});
  };

  // The library's glass drum, the brick student centre and the auditorium
  // flank the central crossing. Leave its four approaches open to walkers.
  add(81,-77,111,106,24,'library','沙河校区图书馆','#ab7962');
  // The eastern connector is part of the library, not a separate box blocking the inner street.
  add(-40,-46,50,46,19,'hall','学生活动中心','#a36d55');
  add(-40,-102,50,44,23,'modern','综合办公楼','#ad8265');
  add(-111,-102,50,44,21,'brick','风味餐厅','#a36d54');
  add(-111,-46,50,46,17,'brick','教工餐厅','#b97f64');
  add(-41,-139.5,26.2,11.9,8.27,'modern','医务室','#9a5149');
  add(-14,-154,9,9,36,'tower','北邮星塔','#e3dfd8');
  // Campus map places Public Teaching on the west of the axis, combined
  // with its auditorium. Separate model blocks to the far west were false duplicates.
  add(-78,59,112,77,19,'modern','公共教学楼','#a47c67');
  // Actual single complex: north/centre/south wings extending west from an eastern spine.
  for(const [x,z,w,d,h,name,part] of [[67,31,88,27,20,'教学实验综合楼 · N',1],[74,60,51,15,12,'教学实验综合楼 · 中翼',2],[68,91,88,25,20,'教学实验综合楼 · S',3],[115,60,25,88,20,null,4]]){
    add(x,z,w,d,h,'lab',name,'#ae7660');
    Object.assign(buildings.at(-1),{auditPart:'labs',part});
  }
  ground(55,50,54,14);
  ground(55,73,54,12);
  across(0,150,93,6);
  along(0,192,23,6);
  across(0,150,17,5);
  across(0,150,174,5);
  ground(78,19,90,9);
  ground(69,-18,95,12);
  ground(11,-63,14,96);
  ground(-75,-73,120,11);
  ground(-75,-73,18,101);
  across(-133,-15,-17);
  across(-135,-15,-128,5);
  along(-127,-14,-75,4);
  along(-69,0,-73,4);
  ground(-68,18,67,12);
  ground(-68,109,85,17);
  ground(-23,93,9,149);
  across(-132,0,110,5);
  along(106,166,-61,4);
  across(-98,-62,157,5);
  // Route the side path around the clinical wing, not through its doors.
  along(-203,-153,-53,5);
  across(-63,-50.5,-153,5);
  along(-153,-128,-63,4);
  ground(-37.16,-131.57,16.6,4.81);
  ground(-14,-154,23.44,18.73,'grass');
  across(-122,-50,-183,5);

  // 2026 campus plan: water is south of the public/experimental teaching blocks.
  // A clear centre span represents the school-map bridge, not a measured atlas.
  for (const side of [-1,1])for(let i=-8;i<=8;i++){
    const t=i/8.5, dz=44/17, width=58*Math.sqrt(1-t*t);
    ground(side*(9+width/2),140+i*dz,width,dz+.12,'water');
  }
  ground(0,140,15,52,'plaza');
  along(105,189,0,9,'walk');
  across(-85,-19,112,3);
  across(20,83,165,3);
  across(-127,163,-120,5);
  along(-120,-17,168,4);

  // East departmental courts: in the 2025.08 campus map used by the 2026
  // admission guide, the media block is rotated and *west* of Automation.
  // The northern Computer Science construction area is not extrapolated.
  const school=(id,x,z,w,d,h,name,angle=0)=>{
   add(x,z,w,d,h,'lab',name,id==='media'?'#a56053':id==='science-annex'?'#bdbeb9':'#747b7e');
   const q=buildings.at(-1);q.academy=id;
   if(angle)q.turn=angle*Math.PI/180;
  };
  school('network',228,-114,112,19,22.41,'网络空间安全学院楼');
  school('net-west',181.8,-92.85,19.6,23.4,21.5,null);
  school('net-tip',197.46,-87.359,19.8,12.65,21.5,null,15);
  school('net-east',274.3,-92.84,19.4,23.4,22.41,null);
  school('media',190.65,-40.3,38.4,40.1,22.08,'数字媒体与设计艺术学院楼',12);
  school('auto',253,-25.64,59.7,16.9,22.25,'智能工程与自动化学院楼');
  school('auto-east',274.02,-49.89,17.67,31.67,21.95,null);
  school('auto-tip',246.7,-61.39,46.8,15.4,21.81,null,12);
  school('auto-mid',251.13,-42.86,35.93,12.78,20.69,null,12);
  ground(228,-132.6,135,12);
  across(157,293,-14.48,4.85);
  across(155,295,-75.41,5.35);
  along(-133,-14.4,164,4.79);
  along(-130,-14.4,287.7,4.24);
  along(-75.5,-13.5,216.8,4.43);
  ground(229,-90.4,67,19.8,'grass');
  // Avoid paving over the planted opening north of the science court.
  add(222.5,34,83,24,25,'modern','智慧教学楼','#84878b');
  add(257,62,16,32,25,'lab','人文学院楼','#84878b');
  add(219,88,64,20,21.4,'modern','马克思主义学院楼','#707379');
  add(226,141,76,20,21.4,'brick','工程实验楼','#b37a58');
  school('science',218,207,63,15,21.35,'理学楼');
  school('science-annex',186.5,195.4,16,27,6.09,null);
  school('science-east',249,194.75,17,39.5,21.35,null);
  across(157,292,164.6,6.4);
  along(165,201,219,5.53);
  ground(222.18,193.67,37.64,11.4);
  add(258,114.5,14,73,25,'lab',null,'#a2998d');
  buildings.at(-1).auditPart='eng-wing';
  across(150,297,100,5);
  along(100,130,226,4);
  along(151,164,220.22,8.08);
  // A long west arcade leads to the rose/grey paving of the S1 court.
  along(16,104,169.16,10.45);
  across(157,201,56.4,4.13);
  across(157,245,64.96,5.88);
  across(174,190,100.7,4.19);
  across(173,269,16.35,4.01);
  // Official engineering-building exterior shows curving courtyard paths, not another invented court.

  // Repeated short blocks define the residential gardens by the track.
  for(const [z,n] of [[-195,1],[-119,3],[-46,5]]) {
    add(-196,z-15,75,16,22,'dorm',n===1?'雁北园':null,'#b68567');
    add(-228,z+9,15,30,22,'dorm',null,'#ab7259');
    add(-183,z+15,54,16,21,'dorm',null,'#be8b6a');
    across(-214,-148,z,3);
    across(-249,-132,z+36,4);
  }
  along(-216,0,-146,5);
  along(-222,0,-242,4);
  add(-99,188,64,51,15.17,'hall','学生餐厅','#878d94');
  // 2025.08 university schematic (reproduced in the 2026 visitor guide).
  // Guomai West is the seam, NOT the middle of either housing parcel.
  // East: information office, then the comb of Yannan's east gallery,
  // a broad elbow and a return court. West: recreation and the six
  // planned Yanxi wings. These are sectional shapes, NOT building IDs.
  const housingSource=0; // official campus plan
  function southWing(zone,west,east,north,south,h=22,label){
    add((west+east)/2,(north+south)/2,east-west,south-north,h,'dorm',label,'#a59887');
    buildings.at(-1).yannan=zone;
  }
  southWing('信息楼',-234,-218,34,51,13.6,'信息楼');
  southWing('北翼',-214,-168,34,45.8);
  southWing('北翼',-168,-155,34,51.2);
  southWing('中庭',-212,-168,71,82);
  southWing('中庭',-168,-155,64,101.5);
  southWing('外廊',-214,-168,101.5,118.5,22,'雁南园');
  southWing('外廊',-168,-155,101.5,138);
  southWing('南翼',-234,-220,122.5,138,18.7);
  southWing('南翼',-234,-155,138,151);
  southWing('南翼',-168,-155,151,164.8);
  southWing('回廊',-228,-215,167,205);
  southWing('回廊',-215,-197.5,183,193);
  southWing('回廊',-228,-155,205,217.8);
  southWing('回廊',-168,-155,195.5,205);
  // Paved spokes join the public teaching block and the canteen. Keep
  // the east-facing opening between the first two wings rideable.
  ground(-196,19.6,73,15.4,'grass');
  across(-250,-145,30,3.8);
  across(-250,-145,60.4,3.5);
  across(-250,-217.5,91,3.8);
  across(-218.5,-170,93,3.4);
  across(-218.5,-191,125.21,3.2);
  across(-250,-187,158.7,4);
  across(-189,-145,175.7,3.85);
  across(-194,-145,187.9,3.87);
  across(-250,-145,223,4.2);
  along(8,224,-241.5,3.25);
  along(8,224,-150.3,3);
  along(60.4,125.3,-217.4,2.75);
  along(158.7,201.4,-189.1,3);
  along(30,61,-215.84,2.84);
  // The far-west group had previously been squeezed into the strip
  // beyond a fictitious second road. Re-register the plan, paths,
  // physical collision polygons and landscape as one piece. The
  // recreation ground north of the dorms absorbs the change of scale.
  const westPlan={
    x:x=>-260.5+(x+381.73)*1.9,
    z:z=>z>=162?144+(z-162)*1.33:26+(z-26)*118/136
  };
  const {x:wx,z:wz}=westPlan;
  // The Oct 2024 municipal plan (A1# doctoral building etc.) and the
  // university's B1–B4 name crosswalk put the new group in the extreme
  // southwest. There are six folded buildings, NOT six square blocks on
  // the playing field. Keep the printed map's four wings around one court
  // and two shorter, unequal western wings. No numeric sign inferred.
  function yanxi(side,ring,title){
    ring=ring.map(([x,z])=>[wx(x),wz(z)]);
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),u=Math.max(...zs);
    add((l+r)/2,(t+u)/2,r-l,u-t,35.25,'dorm',title,'#a8977c');
    buildings.at(-1).yanxi={side,ring};
  }
  yanxi('outer-north',[[-465.32,166.93],[-442.38,166.93],[-442.38,174.57],[-457.88,174.57],[-457.88,180.27],[-465.32,180.27]]);
  yanxi('outer-turn',[[-464.87,191.29],[-459.02,185.44],[-447.47,196.99],[-442.21,196.99],[-442.21,204.98],[-451.18,204.98]]);
  yanxi('court-nw',[[-433.32,175.21],[-409.11,175.21],[-409.11,182.87],[-426.03,182.87],[-426.03,189.77],[-433.32,189.77]]);
  yanxi('court-ne',[[-404.46,175.21],[-381.73,175.21],[-381.73,188.31],[-388.39,188.31],[-388.39,182.87],[-404.46,182.87]],'雁西园');
  yanxi('court-sw',[[-433.32,203.91],[-426.03,203.91],[-426.03,211.38],[-409.21,211.38],[-409.21,219.19],[-433.32,219.19]]);
  yanxi('court-se',[[-404.53,211.38],[-388.44,211.38],[-388.44,205.32],[-381.73,205.32],[-381.73,219.19],[-404.53,219.19]]);
  const firstWest=paths.length;
  across(-467,-374,162,4.8);
  along(162,224,-437.12,4.34);
  along(162,224,-379.47,2.91);
  across(-438,-379.38,171.92,3.12);
  across(-438,-379.38,223.02,3.35);
  along(172,188,-406.81,3.17);along(206,223,-406.81,3.17);
  for(const z of [185.67,208.41])across(-426,-388,z,3.22);
  for(const x of [-423.11,-390.78])along(185.2,209.15,x,2.94);
  across(-438,-424,196.92,4.52);
  across(-390,-375,196.92,4.52);
  across(-459,-437,183.21,2.81);
  along(173,202,-440.01,2.69);
  ground(-406.95,196.98,29.16,15.06,'grass');
  // The red-line plan separates the rectangular lawn from an array
  // of hard courts to its west. Their present status is not attested.
  ground(-405.29,86.12,47.12,111.41,'grass');
  ground(-451.94,97.82,31.92,89.13,'court');
  paths.at(-1).customCourt=true;
  for(const p of paths.slice(firstWest)){
    const low=wz(p.z-p.d/2),high=wz(p.z+p.d/2);
    p.x=wx(p.x);p.z=(low+high)/2;p.w*=1.9;p.d=high-low;
  }
  across(-434,wx(-466),144,3.8);
  across(wx(-379.47),-250,wz(171.92),3.12);
  across(wx(-376),-250,wz(196.92),4.52);
  across(wx(-379.47),-250,wz(223.02),3.35);
  // The path leaves the pedestrian bay on the campus side of the wall;
  // do not pave straight through either the masonry or the planted strip.
  along(15,30.91,-427.37,2.813);
  across(-434.89,-426.39,29.49,2.867);
  along(29.43,162,-434,3.11);
  across(-434,-250,wz(146.39),3.22);
  across(-434,wx(-434),wz(48.36),3.37);
  along(10,144,wx(-379.63),2.82);

  // West gate, Jiazi Clock and the north-west athletics grounds.
  add(-432,0,15,22,7.67,'gate','西门','#9d6044','west');
  add(-270,-17,5,5,8,'bell','甲子钟','#e7dfcf');
  add(-432.55,-28.77,29.78,10.15,6.605,'hall','基建修缮部','#dadcd8');
  ground(-332,-122,96,171,'track');
  ground(-332,-122,68,105,'field');
  across(-457,-279,-16,6);across(-264,-251,-16,5); across(-457,-250,-211,5);
  along(-213,-12,-381,5); along(-213,-12,-264,6);
  ground(-436.995,-1.792,35.43,43.07);

  // Hongyan Road is the long, unobstructed axis from the west gate.
  across(-480,300,0,12,'road');
  // South dining is between transverse walks; keep straight roads outside its footprint.
  across(-143,150,167,6,'walk');
  across(-146,-11,215,6,'walk');
  along(-230,224,-250,8,'road');
  along(-220,224,-145,7,'road');
  along(-120,193,153,8,'road');
  along(-131,193,298,7,'road');
  along(-120,236,0,11);
  for(const z of [-9,9])across(-416,291,z,3);
  ground(0,0,34,29);
  ground(0,204,56,22);
  ground(0,227,14.7,23,'road');
  add(0,218,55,5,6,'gate','南门','#a86444','south');

  // Entries, courts and bridges in the civic quarter are modeled separately.
  for(const x of [-397,-356,-145,-115,66,142,164]){
    for(let i=-3;i<=3;i++)inlay(x+i*.79,0,.40,11,'#d0cbb5');
  }
  for(const x of [34,48,88,102])inlay(x,-17.8,.55,11,'#807565');
  for(const z of [-21,-15])inlay(68,z,67,.3,'#807565');

  // The initial shot crosses the main avenue at an angle, framing the
  // round glass upper storey and the trees along Hongyan Road.
  spot('沙河图书馆','Library',115,-2,77,-52,'南侧礼仪入口有正南大台阶，向东是扇形庭院；东西内街和空中连廊把两翼分开又接起来。',2);
  spots.at(-1).pitch=.22;
  spot('图书馆内街东口','Library Inner Street',132,-83,81,-83,'东西内街贯通一层，东侧空中连廊跨过通道。这里的入口和连廊尺度来自图纸换算。',12);
  spot('西门','West Gate',-462,0,-432,0,'从南丰路望进去，鸿雁路向东铺开。过了门，左前方是运动区，右边越过二期草场才到雁西园。');
  spot('甲子钟','Jiazi Clock',-293,0,-270,-17,'国脉西路与鸿雁路交会，转向南边便是雁南园和雁西园。白色折面从同一个转折点向上展开。钟面刻度和台座题字参照校方照片，时针为静态示意。',5);
  Object.assign(spots.at(-1),{x:-274.35,z:-6.19,yaw:23.55,pitch:.174,lens:2.23,source:'https://vi.bupt.edu.cn/info/1102/1074.htm'});
  spot('甲子钟 · 宿舍路','To the residences',-250,3,-250,96,'从甲子钟向南骑，左边是信息楼和雁南园，右边先经过运动区，再到雁西园。向东穿过雁南园可抵公教楼。',housingSource);
  Object.assign(spots.at(-1),{pitch:.084,lens:1.27});
  spot('两园之间','Across Guomai West',-250,136,-250,208,'沿国脉西路继续往南，右手的雁西园和左手的雁南园隔路相望。向左沿路可去学生餐厅。',housingSource);
  Object.assign(spots.at(-1),{pitch:.124,lens:1.25});
  spot('田径场','Athletics Track',-355,-42,-321,-121,'西田径场是深蓝跑道、浅蓝内外沿，球场分布在东侧和南端。',11);
  spot('雁北园','Yanbei Garden',-242,-156,-195,-192,'沿跑道往东，短楼围出一重重院子。下课回来的路，从这排树下拐进去。',1);
  spot('二维码广场','QR Square',-75,-72,-40,-58,'四栋楼围出十字庭院：东北综合办公、东南活动中心、西北风味餐厅、西南教工餐厅。');
  spot('学生餐厅','South Dining Hall',-86.62,141.02,-106,174.22,'从湖区一侧望去，灰砖短墙留出方洞，后面是两层窄窗和玻璃露台，最上层藏在出挑的银灰檐下。',0);
  Object.assign(spots.at(-1),{yaw:-146.79,pitch:.188,lens:2.81,source:'https://www.sohu.com/a/713718139_121124021'});
  spot('学生活动中心','Student Activity Centre',-3,-11,-37,-38,'从西南角仰看楼名墙上方的深灰挑檐，横窗一短一长。朝东绕到正面，银白体量上的九条竖窗下沿错落。',14);
  Object.assign(spots.at(-1),{x:-69.31,z:-12.47,yaw:36.1,pitch:.414,lens:1.79});
  spot('北邮星塔','BUPT Star Tower',2,-138,-14,-154,'沿收拢的弧形白肋向上看，横索之间嵌着三角形小帆，蓝色塔冠外还有一层扭转的银翼。弧度和支点位置为近似。',6);
  Object.assign(spots.at(-1),{x:22.73,z:-130.5,yaw:-57.38,pitch:.306,lens:2.34,source:'https://vi.bupt.edu.cn/info/1102/1084.htm'});
  spot('景观湖','Garden Lakes',0,146,-32,136,'湖位于教学区以南、南门以北。南北轴从中间跨过，岸线按校图近似重建。',4);
  spot('教学实验综合楼','Teaching Labs',15,61,79,60,'三翼从东侧连廊向西伸出，报告厅夹在两个敞开的庭院之间。',1);
  spot('公共教学楼','Public Teaching Building',-50,118,-55,80,'从东南侧看入口的通高柱廊、退进去的横向走廊和宽台阶。',15);
  spots.at(-1).pitch=.14;
  spot('智慧教学楼','Smart Teaching Building',169,62,211,46,'智慧教学楼在实综以东。院落和灰色楼体按校图与设计图搭建，建成细部待核。',1);
  spots.at(-1).pitch=.19;
  spot('工程实验楼','Engineering Laboratory Building',214,105,226,132,'浅灰实体墙、内凹露天楼梯和相间的横带。北侧是校园内院，实拍未覆盖的背面简化。',13);
  spots.at(-1).pitch=.13;
  spot('理学楼','Science Building',219,171,219,206,'理学楼组团在东南部。开口朝北，细部门窗待核。',1);
  spot('南门','South Gate',0,236,0,177,'站在南门外向北看。左右浅石门翼分开，蓝色燕翼路灯沿道路排向校园。',4);
  spot('南门校名墙','South Gate Inscription Court',-9,237,-29,218,'从斜向看铜色校徽墙、石砖广场与登高挑檐。不把中轴道路当成整片广场。',10);

  // Reproducible avenues. Reject a planting if it blocks the focal ray
  // from any vantage point or encroaches on a path, court or building.
  let seed=19552015;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function plant(x,z,s=1){
    if(x<bounds[0]+3||z<bounds[1]+3||x>bounds[2]-3||z>bounds[3]-3)return;
    const enters=(o,r)=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r;
    if(x> -246&&x< -138&&Math.abs(z-56)<2.8)return;
    if(buildings.some(o=>enters(o,2.2))||paths.some(o=>enters(o,1.2)))return;
    if(trees.some(o=>Math.hypot(x-o.x,z-o.z)<4.5))return;
    if(spots.some(o=>{
      const a=o.yaw*Math.PI/180,dx=x-o.x,dz=z-o.z;
      const p=dx*Math.sin(a)-dz*Math.cos(a),q=dx*Math.cos(a)+dz*Math.sin(a);
      return Math.hypot(dx,dz)<6||(p>0&&p<65&&Math.abs(q)<3+Math.min(p,17)*.26);
    }))return;
    trees.push({x:+x.toFixed(1),z:+z.toFixed(1),s:+s.toFixed(2)});
  }
  const row=(a,b,v,vertical=false,step=8)=>{
    for(let t=a;t<=b;t+=step){
      const p=t+rand()*.8,q=v+rand()*.66;
      plant(vertical?q:p,vertical?p:q,1.02+rand()*.45);
    }
  };
  for(const z of [-13,13])row(-423,290,z,false,7);
  for(const x of [-11,11])row(-114,186,x,true,7);
  for(const x of [-256,-124,146,160,290])row(-109,181,x,true);
  for(const z of [184,201])row(-244,293,z,false,9);
  row(-458,-254,-220);row(-251,-115,-229);
  row(-111,272,-226);row(-230,160,-463,true);
  row(-425,-265,158);row(-211,-25,-258,true);
  for(let i=0;i<570;i++){
    const x=bounds[0]+rand()*(bounds[2]-bounds[0]);
    const z=bounds[1]+rand()*(bounds[3]-bounds[1]);
    plant(x,z,.82+rand()*.85);
  }
  // Low courtyard canopies make each passage legible; keep the direct
  // route between clock and dining free for steering and long sightlines.
  for(const [z,lo,hi] of [[49.5,-208,-179],[66.5,-207,-173],[86,-205,-173],[98,-210,-174],[132,-212,-171],[153.6,-231,-174],[169.3,-209,-163],[199,-210,-176]]){
    for(let x=lo;x<hi;x+=7.6)plant(x,z,.83+.21*rand());
  }
  for(let z=34;z<219;z+=9.5)plant(-236.83,z,.98+.18*rand());
  // The reviewed south gate plaza is unobstructed: omit random vegetation on paving.
  for(let i=trees.length-1;i>=0;i--)if(trees[i].z>=214&&Math.abs(trees[i].x)<46)trees.splice(i,1);
  // Replace random overplanting across the canteen sightline with the
  // smaller saplings and bushes in the welcome-guide photograph.
  for(let i=trees.length-1;i>=0;i--){
   const {x,z}=trees[i];
   if(x>-132&&x< -74&&z>137&&z<170)trees.splice(i,1);
  }
  sources.push({title:'北邮人文学院 · 沙河校区生活指引（食堂楼介绍第 3 项：南区食堂实拍）',url:'https://www.sohu.com/a/713718139_121124021'});
  // Framing against the canopy in VI 1084: keep added trees outside
  // the three anchor sightlines and away from the street edge.
  for(const [x,z,s] of [[-25,-174,1.36],[-37,-167,1.59],[-44.4,-172.4,1.31],[-47.42,-160.08,1.39],[-38.07,-154.28,1.28],[-31.16,-150.27,1.59],[-28.68,-146.38,1.37],[-60.52,-142.9,1.53],[-24.94,-133.16,1.18],[-23.97,-142.23,1.32],[3.46,-168.33,1.58],[2.24,-176.62,1.18],[1.71,-182.42,1.08],[11.38,-180.78,1.52],[12.42,-188.6,1.7],[17.21,-173.48,1.55],[17.61,-186.52,1.15],[21.70,-181.71,1.18],[26.4,-189.1,1.39]])trees.push({x,z,s});
  const first=spots[0];
  window.CAMPUSES.shahe={
    name:'沙河校区',en:'Shahe',subtitle:'鸿雁路以北，玻璃留住最后一束光。',
    description:'从图书馆的外弧阶梯出发，穿过鸿雁路，教学楼和南侧的景观湖依次展开。',
    bounds,westPlan,spawn:[first.x,first.z,first.yaw],buildings,paths,trees,spots,sources,
    mapNote:'用校方 2026 示意图与大会手册校园图交叉核对主要轴线。教学楼、湖岸与生活组团按图和照片分开核对；未确认的外围建筑保留简模。'
  };
})();
