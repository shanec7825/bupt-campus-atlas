/* Appearance-specific evidence belongs here, never inferred from a building's name.
   The map supplies approximate positions, not measured windows, floor counts, or materials. */
(() => {
 const vi=(n)=>'https://vi.bupt.edu.cn/info/1102/'+n+'.htm';
 const viDraw=(n)=>'https://vi.bupt.edu.cn/info/1092/'+n+'.htm';
 const arch='https://tuijb.lsnu.edu.cn/info/1069/1476.htm';
 const shSouth='https://commons.wikimedia.org/wiki/File:BUPT_Shahe_Campus_(20231202143149).jpg';
 const fresh='https://mp.weixin.qq.com/s?__biz=MjM5OTg4ODIxNA==&mid=2662540270&idx=1&sn=c2e39d49992e6ee073b8be806bfd2fe2';
 const seen=(why,url,stage='matched')=>({why,url,stage});
 const extern={
  shahe:{
   '沙河校区图书馆':seen('按图纸重建 C 形体量、东南扇形庭院、正南弧阶、贯通内街与东侧连廊。背立面和细部尺寸未测。',arch),
   '公共教学楼':seen('不是两座分散的方盒：主楼有弧角、深凹入口、外台阶和横梁；位于鸿雁路南、南北轴西。',vi(1077)),
   '学生活动中心':seen('红砖楼名墙上方是两段横窗；银色中厅有九扇竖窗，东端是深灰的悬挑箱体。',vi(1082)),
   '教学实验综合楼 · N':seen('整体按向西伸舌的三翼和东连廊重建，西端逐层退台。细窗模块与尺寸估计。',arch,'plan'),
   '教学实验综合楼 · S':seen('南翼为同一综合楼的一部分；与中翼之间为敞开庭院。',arch,'plan'),
   '教学实验综合楼 · 中翼':seen('由东侧连廊连通南北翼；报告厅为中翼西端的一个体量。',arch,'plan'),
   '风味餐厅':seen('按一组四栋的总平和中轴步行空间重排，外部体块按同组资料。',arch,'plan'),
   '教工餐厅':seen('位于组团西南，由外廊和连桥联系，不与南区学生餐厅混同。',arch,'plan'),
   '综合办公楼':seen('位于四栋组团东北侧，与十字庭院之间由可识别的外部连桥相连。',arch,'plan'),
   '学生餐厅':seen('对照迎新指南南区食堂建成照重构灰砖退台、窄窗、玻璃栏板和敞廊。外侧楼梯按方案图近似，尺寸与背面未经测量。','https://www.sohu.com/a/713718139_121124021'),
   '工程实验楼':seen('外景照中的灰色实体翼、凹入折返楼梯、横向走廊与落地入口已重建；背立面简化。',vi(1075)),
   '数字媒体与设计艺术学院楼':seen('浅色石材围成门框，四层七列红砖窗格悬在玻璃门厅上。楼体按校图斜置，草坪边线与背立面近似。','https://where-to-study.cn/campus-map/assets/shahe-media-school-2022-BdfZNZPf.jpg'),
   '网络空间安全学院楼':seen('高处的三层玻璃嵌在深灰砖框里，下方一圈连续横窗转过楼角。主立面依旧照，侧翼、护栏深度和小路尺度近似。','https://where-to-study.cn/campus-map/assets/shahe-network-security-2022-DqkPtWmu.jpg'),
   '智能工程与自动化学院楼':seen('路边的灰砖窗墙在东端收出一段敞廊。2022 年图像按邮政工程组团归档，这里沿用校图上的学院名，侧翼体块按图推定。','https://where-to-study.cn/campus-map/assets/shahe-postal-intelligent-2022-CjDMOp9_.jpg'),
   '理学楼':seen('越过小路，白色雨棚接住通往门厅的步道。左侧能看见灰墙内折返的白色楼梯，右侧浅楼和背面形状为近似。','https://where-to-study.cn/campus-map/assets/shahe-science-school-2022-lxGwFoSZ.jpg'),
   '智慧教学楼':seen('西侧敞梯与院内窗列对照 2021 年竣工组图，入口朝向与相邻体量参校图、设计总平。北侧窗门和位置尺度是推定。','https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-3-Ml2WLPpI.jpg'),
   '人文学院楼':seen('院落东侧凸窗与外挑小门廊按组团实景，校图用于楼名和相邻关系。背面与各楼分界没有逐段测绘。','https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-2-DmHUeIJA.jpg'),
   '马克思主义学院楼':seen('依院名墙近照复原金字、灰砖、挑台折窗与三级浅踏步。徽章内纹、廊后接坡和纵深为示意。','https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-5-pGzVyQ37.jpg'),
   '雁西园':seen('西南角规划六栋，B1–B4 与雁西园 1–4 号的对应有校方文件；单体立面参考公示效果图，具体号位未核。','https://www.sohu.com/a/870071214_121123521','plan'),
   '雁南园':seen('国脉西路东侧、公教楼以西。蓝牌和外廊有实拍；各翼尺寸与立面朝向未逐楼核定。','https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1','map'),
   '信息楼':seen('校图在雁南园西北角标出信息楼，非智慧教学楼。楼高和立面为近似。','https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1','map'),
   '基建修缮部':seen('校图里在西门和快递点之间。白色两层立面、窗外空调机和顶上红字依入口实拍；背面和入口为推演。','https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1'),
   '西门':seen('金字校名墙、花带、两侧镂空式门架、中间两行两列方柱。码纹为近似，不可扫码。','https://zsb.bupt.edu.cn/info/1044/1700.htm'),
   '南门':seen('两翼分开、浅色石材、竖排校名、蓝色燕翼路灯。',shSouth),
   '医务室':seen('位于综合办公楼北侧。红砖双层、白窗与蓝色雨棚依据历史照片；现状和背面待核对。','https://where-to-study.cn/campus-map/assets/shahe-medical-2018-BBGNo0mm.jpg','reference'),
   '甲子钟':seen('折扇形白色立面、四面指针钟、斜切刻字台座，背景有绿色围网。形体背部及网距近似。',vi(1074)),
   '北邮星塔':seen('弧形白肋、横索、三角小帆和蓝色塔冠外的旋翼；背侧和杆件尺度近似。',vi(1084)),
   '景观湖':seen('根据校图重画不对称的东西岸线；校方影片只支持局部木桩、栏杆及两处喷泉，不沿全湖复制。','https://news.sina.com.cn/c/2021-05-25/doc-ikmxzfmm4621265.shtml','plan'),
   '田径场':seen('校方实拍确认蓝色跑道和绿条草场，校图核定球场分布；标线与尺寸为近似。','https://xsc.bupt.edu.cn/info/1021/1814.htm'),
   '校园路口':seen('蓝色燕翼灯、路口斑马线和红色标识有校方影像；未定位到每根路灯。',vi(1076),'reference'),
  },
  haidian:{
   '图书馆':seen('白色格栅、西立面四排窗、两侧实墙和入口平雨棚。门前七根长柱与金球见校友会资料；雕塑曲线、位置及背面根据可见面推断。',viDraw(1036)),
   '教一楼':seen('校图显示中门在面向喷泉的南侧。入口平台、坡道、门窗分格和墙色是示意。','https://welcome.bupt.edu.cn/info/1003/1172.htm','map'),
   '教二楼':seen('按 2011 年实拍重做灰蓝墙面、两端厚门墩、三组带彩条的玻璃门、浅绿玻璃坡顶和宽石阶；现状及背面待核。','https://yz.kaoyan.com/bupt/zixun/10/363285/index_3.html'),
   '教三楼':seen('校方侧拍可见浅色弧面、连续横窗、顶层金属网架、侧面蓝窗与方孔。北门有后勤记录，弧面所处开间、门厅和背面属推演。',vi(1064)),
   '教四楼':seen('南面入口按校方实拍做成红褐色石材门厅、三列浅色竖窗、坡屋顶和灰色台阶。两侧停放车辆、檐深和背面做近似处理。',vi(1065)),
   '科学会堂':seen('北侧白框、红色凹入门廊、五组玻璃窗和三片灰蓝雨棚按实照拟合。侧面、后门、平台层数为近似。',vi(1066)),
   '学生活动中心':seen('西入口按校图定位。红砖柱、深灰坡屋顶、右侧白窗套与金色竖字见实照；两翼、背面、屋脊深度估计。',vi(1067)),
   '体育馆':seen('校方线稿有顶部大格三角桁架和白色 V 形柱。按线稿重建屋顶与支撑，外墙细目待核。',viDraw(1037),'plan'),
   '校史馆':seen('线稿示偏置玻璃门、长短不等的两翼和密排立框；据开馆仪式照片补入灰蓝色外墙和玻璃雨棚，后墙待核。',viDraw(1035),'plan'),
   '西门':seen('石柱门廊、深浅分层的檐、路外车道与斑马线。','https://commons.wikimedia.org/wiki/File:West_gate_of_BUPT_(20250305153111).jpg'),
   '东门':seen('杏坛路侧为红字灰墙、独立岗亭；体育建筑有挑檐、斜撑和窄带窗。路口沿用 2022 年照片。','https://commons.wikimedia.org/wiki/File:BUPT_East_Gate_(20220324134533).jpg'),
   '学生食堂':seen('西土城学生食堂与综合食堂是两栋楼。后勤部通知可核一层南门和西门；具体门位、颜色与开间为示意，外墙仍缺近照。','https://hq.bupt.edu.cn/info/1010/1490.htm','map'),
   '学苑风味餐厅':seen('在学生食堂西侧，不与学生食堂合并；按校图定位，颜色和细部待核。','https://guide.byrdocs.org/海淀校区/餐饮美食/','map'),
   '综合食堂':seen('西土城另一处餐厅楼。楼层用途有后勤记录，外墙近况和颜色未核。','https://hq.bupt.edu.cn/info/1010/1329.htm','map'),
   '学三公寓':seen('后勤资料列到十五层，校图标北侧入口。较高的直角玻璃塔为两组楼照片与校图比对推定，并非实测。','https://hq.bupt.edu.cn/info/1006/1106.htm','plan'),
   '学四公寓':seen('旧迎新资料记载十二层、开放阳台。弧面阳台和竖向玻璃拱窗参考校方生活区照片，具体楼号和尺寸未逐一确认。','https://zsb.bupt.edu.cn/info/1044/1693.htm','plan'),
   '学五公寓':seen('按校图南入口、后勤资料十五层和生活区合照的直边阳台建模；背面与开间为推测。','https://hq.bupt.edu.cn/info/1006/1106.htm','plan'),
   '学八公寓':seen('按校图南入口和校方对景照片绘制。后勤资料列到十层，十二层按对楼推定；立面和层数待核。','https://zsb.bupt.edu.cn/info/1044/1693.htm','map'),
   '学二十九公寓':seen('按校园平面及东门相对位置对照杏坛路所见楼体：浅赭色上部、灰墙、红腰线和凸窗。楼层数、进深与背面用示意比例。','https://commons.wikimedia.org/wiki/File:BUPT_East_Gate_(20220324134533).jpg','plan'),
   '校训石':seen('倾斜石身、深浅裂面与竖排红字，石沿外的环形花带按西门广场实拍近似。',vi(1062)),
   '音乐喷泉':seen('接地面布置的喷头、环形排水和湿铺装，不是抬高的水池。',vi(1058)),
   '未来学习大楼':seen('中间蓝灰玻璃、白竖框、两翼向外展开的裙房。',vi(1057)),
   '大龙邮票石雕':seen('2025 年校方活动照片确认该斜面石雕；具体摆位与图文是近似。',fresh),
   '摩斯码路':seen('灰白石面、横条、成排的黑点和翼形灯按校方照片还原。按校训拼音 HOU DE BO XUE JING YE LE QUN 编排，照片朝向取回望西门，间距、行位和蓝牌小字为估算或示意。',vi(1060)),
   '体育场':seen('校方原图为橙红八道、青绿外沿，西侧蓝白座席看台及中央白棚；具体尺寸与线位为近似。',vi(1070)),
   '时光广场':seen('菱形表盘、百叶钟塔、浅色砌石墙、斜面碑座和银杏见实照。钟面静态示意，数量、间距、朝向和铺地为近似，不拟写碑文。',vi(1068))
  }
 };
 window.BuptEvidence=extern;
 window.BuptEvidenceRows=(id,campus)=>{
  const ref=extern[id]||{},used=new Set();
  const rows=campus.buildings.map((b,i)=>{
   const idHint=(id==='shahe'?'SH':'HD')+'-'+String(i+1).padStart(3,'0'), name=b.name||'未命名模型块 '+idHint;
   if(!b.name&&id==='shahe'&&b.yannan){
    return {name:'雁南园 · '+b.yannan+(b.w<b.d?'侧翼':''),idHint,b,stage:'map',url:ref['雁南园'].url,
       why:'按沙河校图区位和折角轮廓定位。窗格和百叶借鉴外廊近照；楼高、开口和朝向非实测，不按编号认楼。'};
   }
   if(!b.name&&id==='shahe'&&b.yanxi){
    const side=b.yanxi.side, info=ref['雁西园'];
    const names={'outer-north':'西侧北翼','outer-turn':'西侧斜翼','court-nw':'庭院西北翼','court-sw':'庭院西南翼','court-se':'庭院东南翼'};
    return {name:'雁西园 · '+names[side],idHint,b,stage:'plan',url:info.url,
       why:side.startsWith('outer')?'总平中西侧两栋，一折一斜。与 5、6 号的逐楼对应及竣工状态未核；不能当作入住指引。':info.why};
   }
   if(!b.name&&id==='shahe'&&b.academy){
    const wing={'net-east':'网安楼 · 东翼','net-west':'网安楼 · 西翼','net-tip':'网安楼 · 西南折翼','auto-east':'智能工程与自动化学院楼 · 东翼','auto-tip':'智能工程与自动化学院楼 · 北翼','auto-mid':'智能工程与自动化学院楼 · 中翼','science-east':'理学楼 · 东侧室外楼梯','science-annex':'理学楼 · 西侧低楼'};
    if(wing[b.academy]){
     const stair=b.academy==='science-east';
     return {name:wing[b.academy],idHint,b,stage:stair?'matched':'plan',
      why:stair?'从 2022 年照片可见白色折返楼梯嵌在深灰墙内；折板、平台深度近似。':'按校图中的相连体量归位；不是另立的学院。侧面窗格、层高与连廊形式为推定。',
      url:stair?ref['理学楼'].url:campus.sources[0].url};
    }
   }
   const info=b.name?ref[b.name]:null;
   if(info)used.add(name);
   return {name,idHint,b,stage:info?.stage||(b.name?'approx':'unknown'),why:info?.why||(b.name?'已列为模型上的具名体量；未找到可对上现模型的独立立面证据。':'体量占位、未核对独立楼名。不是一栋已测绘建筑。'),url:info?.url||null};
  });
  Object.entries(ref).forEach(([name,o])=>{if(!used.has(name)&&['摩斯码路','景观湖','校园路口','时光广场','田径场','体育场'].includes(name))rows.push({name,...o,idHint:'地表',b:null});});
  return rows;
 };
 window.BuptEvidenceLabels={matched:'实拍参照重建',plan:'图纸参照重建',reference:'有影像，模型待改',map:'校图定位，立面待核',approx:'具名示意，待核',unknown:'无名占位，待核'};
})();
