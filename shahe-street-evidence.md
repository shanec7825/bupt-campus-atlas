# 沙河路面与路边建筑：取证边界

只把三维几何与程序材质交给网站。参考图片不随站点分发。站内所标的尺度、门距与机位均不是测绘结果。

### 鸿雁路与学生活动中心

* [校方十字路口](https://vi.bupt.edu.cn/info/1102/1076.htm)可见斑马线、弧形街角、校园字牌、蓝色双翼路灯、路边停车标记和树阵。道路沿线牌子的间距、柱高和路面漆磨损均为表现性近似。没有为看不清的指路牌编造目的地；照片里的一段中间隔栏未建，以免挡住路线和驾车出生点。
* [2025 校图](https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1)用于校对路名与组团关系。未据照片推导车道法定宽度。
* [校方实拍](https://vi.bupt.edu.cn/info/1102/1082.htm)、[正面线稿](https://vi.bupt.edu.cn/info/1092/1040.htm)和上述路口远景交叉对照。按线稿比例重建正面红砖题字墙、深灰金属挑檐、银白色主厅的九道错落竖窗、东侧铜色带上交错的横向窗缝。后墙、门扇和平台尺度、楼梯步数为近似，室内未建。
* 复核：运行 `node verify-shahe-junction.cjs`。两轴各 121 个测试点检查步行与汽车通行；另检验门廊、四组斑马线和九道窗的窗台规律。

### 仍需补证

S1 智慧教学楼与人文、马克思主义学院目前以组团资料为主；各宿舍翼、医务室、生活服务区、办公楼和北区两处餐厅的背侧、出入口及附属坡道未逐一核实。新发现的独立楼栋照片应先和现行校图核名再使用，不能将同类建筑直接复制成整片校区。

### 北邮星塔、甲子钟和国脉西路

* [北邮星塔](https://vi.bupt.edu.cn/info/1102/1084.htm)所见是收腰弧肋、细横索和白色三角小帆，而不是先前模型中的方形格构塔与盘旋楼梯。中央立柱、红褐支脚和蓝紫色塔冠外的曲面银翼分开建模。背面、绝对高度、节点角度、索距与花池的精确位置均未测得；[周年庆的临时布置](https://hq.bupt.edu.cn/info/1009/1147.htm)不当作常设校景。
* [甲子钟实拍](https://vi.bupt.edu.cn/info/1102/1074.htm)显示左侧共用折点的白色扇面、斜切基座、正面题字、方形表盘与球场绿色菱形围网。表针冻结不报时；背面为封闭近似。
* [揭幕报道](https://edu.people.com.cn/n/2015/1018/c1006-27710510.html)沿用 2015 年的“国脉路”称呼；2025.08 校图把这条路标成国脉西路，以区别图书馆旁的国脉路。牌面俯仰、路缘与斑马线的数量位置参考同校路口语汇，不用于导航。此处另测 154 个车行/步行落点、星塔三个着地支脚与开放区域、两个地标的整座取景范围。

### 医务室

* [校方位置说明](https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=2)和[医务室项目环境报告](https://xyy.bupt.edu.cn/__local/A/C4/9C/265285DCB57CEA4041AEDEE15D2_D615D61B_229B44.pdf?e=.pdf#page=6)支持综合办公楼北侧、两层的定位。[外观旧照](https://where-to-study.cn/campus-map/assets/shahe-medical-2018-BBGNo0mm.jpg)来自第三方校园地图图集，文件名带 2018，并非当下测绘。以此重建退台、红色墙体、蓝色屋檐、白窗格、门前台阶、侧坡和两盆灌木；楼背、坡道宽度和设备位置为近似。照片东侧白色板房未证实仍在，暂不复原。
* 原本沿南北向绘制的步道穿过建筑。现绕行至西面，原有横向南侧步道保持畅通。改线为使步行连贯的示意，不替代校图。

### 公教楼正阶与可走高程

* [校方实景 · VI 1077](https://vi.bupt.edu.cn/info/1102/1077.htm)和[校方建筑线稿 · VI 1045](https://vi.bupt.edu.cn/info/1092/1045.htm)一致表明：下端是一道连续的宽石阶，砖肋止于阶中，西侧再抬升通向柱廊；东侧有实心矮墙和一段可见的金属扶手，楼前能见到两片植被、绿篱缺口、蓝白挑灯与三脚支撑的幼树。没有把路缘缺口画成无依据的斑马线。
* 分段高度、踏步数、转角收边、扶手连续范围、灯距与树木准确位置是推演，不是实测尺寸。台阶下方留出横向平路，未宣称这里存在可达高层的无障碍坡道。医务室的侧向坡道则有实拍依据。
* 两条登阶路线用同一参数生成视觉踏面与平滑连续的步行地高。双向上下、短坡、骑行退回通行面、并行车道均有自动化回归；驾驶不进入楼梯。未改变海淀的门柱或道路判定。

## East courts / 第五轮：不是四个等距方块

[北邮 2026 手册第 1 页校园图（图内署期 2025.08）](https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1) 把网安组团画在北侧，数媒楼在西南角斜置，智动学院居东，理学组团另在鸿雁路以南、工程实验楼以南。楼翼间距、斜向角度、路缘、铺装和高度均为推定；图中网安与智动东侧有窄条相接，仅示意为抬高的通道，不据此确认实际通行方式。未将北侧标注在建的区域假定为已竣工。

- [数字媒体与设计艺术学院楼 · 2022 校园漫游归档](https://where-to-study.cn/campus-map/assets/shahe-media-school-2022-BdfZNZPf.jpg)　浅色石材围成门框，四层七列红砖窗格悬在玻璃门厅上。楼体按校图斜置，草坪边线与背立面近似。
- [网络空间安全学院楼 · 2022 校园漫游归档](https://where-to-study.cn/campus-map/assets/shahe-network-security-2022-DqkPtWmu.jpg)　高处的三层玻璃嵌在深灰砖框里，下方一圈连续横窗转过楼角。主立面依旧照，侧翼、护栏深度和小路尺度近似。
- [智能工程与自动化学院楼 · 2022 校园漫游归档](https://where-to-study.cn/campus-map/assets/shahe-postal-intelligent-2022-CjDMOp9_.jpg)　路边的灰砖窗墙在东端收出一段敞廊。2022 年图像按邮政工程组团归档，这里沿用校图上的学院名，侧翼体块按图推定。
- [理学楼 · 2022 校园漫游归档](https://where-to-study.cn/campus-map/assets/shahe-science-school-2022-lxGwFoSZ.jpg)　越过小路，白色雨棚接住通往门厅的步道。左侧能看见灰墙内折返的白色楼梯，右侧浅楼和背面形状为近似。

归档图用于人工核对可见立面，没有用原照片作贴图。它们是历史照片的二次索引，不是逐楼现场复测。窗口数仅指入镜立面；不保证与今天的用途、学院名牌或背立面相同。图书馆至东侧教学组团的机动车道、鸿雁路和外缘路保持原线位。

## S1 / S2S3 eastern teaching block

[The 2021 university report reproduced by Sina](https://news.sina.com.cn/c/2021-05-25/doc-ikmxzfmm4621265.shtml) identifies a sequence of five views as the S1 teaching and S2S3 laboratory cluster. Match to the newer [printed Shahe campus guide](https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1) and the [design team, §4.4](https://tuijb.lsnu.edu.cn/info/1069/1476.htm). Do not use an older construction photo as a source for current room occupancy. The following individual views are accessible from a third-party campus archive; no original photo or owner source file is embedded.

* [Inside the court, view 1](https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-1-W3d5ZIYi.jpg) and [view 2](https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-2-DmHUeIJA.jpg): change the former invented playing field to an irregular banded plaza, interrupted by lawn and sparse small fixtures. Two projecting window clusters, different floor heights, thin sill bands and a slab return above a set-back door are visible. The Humanities name and east edge are registered from the map, not read off that wall.
* [The gallery, view 3](https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-3-Ml2WLPpI.jpg): western end stair openings, deep parapets, staggered flights, linked low gallery, two light court walls. Street ends and the return to the neighbouring laboratory court are constrained approximations; the far side lacks a measured elevation.
* [School of Marxism, view 5](https://where-to-study.cn/campus-map/assets/shahe-s1-s2-s3-2021-5-pGzVyQ37.jpg): dark grey brickwork with narrow upright course under cap, gold traditional 馬克思主義學院 and SCHOOL OF MARXISM STUDIES, BUPT, red round insignia, stepped windows above, side walk with longitudinal paving, low lights and three visible shallow treads. Lettering is hand-built; the emblem is schematic. Corner reveals, planted edges, building boundaries, seat count and exact dimensions are not surveyed.
* Ground: east–west walking profile shares the stair constants with geometry. Its short graded back transition and the usable flat adjacent opening preserve accessible, smooth play. They are **not** verified wheelchair routes, ramp slopes or entrances for real-world travel. Road centre and adjacent footpath remain free, with cycling restricted to the flat option. See `verify-shahe-gallery.cjs`.

### 甲子钟往南 · 两园之间

* [北邮沙河校区示意图（第 1 页，图署 2025.08）](https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1)中，沿国脉西路从甲子钟南行，左侧是信息楼和雁南园，雁南园再往东才是公共教学楼。右侧先是二期运动用地，往南才到雁西园。校园图把雁西园标作在建研究生宿舍；下面的后勤资料用于核实名称与使用情况。地图的 S1–S6 是分区线索，不拿分区编号充当实楼门牌。
* 旧模型在西侧误放了两列雁南宿舍，还在运动区中间加了一条路。现以国脉西路为界，雁南园按分区重建为北端信息楼、东侧折翼、中庭以及南端回廊。雁西园按规划图重排六幢折角楼，连同运动区、院心草坪和通路统一配准。照片中可辨的雁南园 3 号楼外廊仍作材料参照，不据此认定它与某一图上分区完全重合。楼间开口、道宽、树种、地灯和窗格均是美术推定。
* 在「甲子钟 · 宿舍路」按 B 进入骑行，沿正南方向到「两园之间」。选景视角沿路轴，按 W 不会径直撞楼。测试脚本 verify-shahe-dorm-axis.cjs 检查布局、墙体、五处机位、公共教学楼一侧和两个院落的路线，并用实际自行车逻辑跑南北双向直线。仅作游戏导览，非真实路线或在建场地通行指引。

### Yanxi Garden · 雁西园, Shahe phase II

The [university fee disclosure, p. 3](https://xxgk.bupt.edu.cn/__local/5/8A/F3/B95730D47B00E816CC7BBDDC01F_85C77C55_3191D.pdf#page=3) explicitly maps 雁西园 1–4 号楼 to the former B1–B4 graduate dorms; the [university laundry announcement](https://hq.bupt.edu.cn/info/1010/1613.htm) confirms this is an operating group rather than four proposed volumes. The [student housing guide](https://guide.byrdocs.org/%E6%B2%99%E6%B2%B3%E6%A0%A1%E5%8C%BA/%E4%BD%8F%E5%AE%BF%E6%9D%A1%E4%BB%B6/) places 雁西园 west of 雁南园 5 号楼 and mentions six numbers. It is not completion evidence for 5 and 6, nor a per-building numbering plan.

The [municipal project notice](https://ggzyfw.beijing.gov.cn/jyxxgcjszbjh/20240819/4637310.html) bounds this site between Nanfeng Road on the west, Beishahe East Third Road on the east and Gaojiaoyuan South Third Street on the south, with planned playing areas to the north. [The older printed campus plan](https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1) shows the southwest construction site. [The reproduced planning disclosure](https://www.sohu.com/a/870071214_121123521) provides a layout, a technical schedule (ten storeys, 35.25 m design height) and **an architectural illustration**, not a site photograph. Geometry follows its four folded blocks clustered around a long lawn plus two separate western wings, including the diagonal one. Paving, windows, roof strips, material hues and approximate court layout are visual estimates. Individual numbers, final façade finishes and occupancy of 5/6 are unconfirmed.

Approximate model alignment: proposed sports grounds north of z = 144, six footprints inside x = −420…−260, z = 150…221, Guomai West at x = −250. The older west-side connector through the proposed field was removed. These are local scene units, not a survey or geodetic coordinates. The model does not change campus bounds or the park outside.

### West gate · 南丰路 / 鸿雁路

[University admissions, west gate](https://zsb.bupt.edu.cn/info/1044/1700.htm): the [approach photo](https://zsb.bupt.edu.cn/__local/D/86/FD/4E653D6374DC6409ACC6CDB3E24_7D030540_15B820.jpg) places the raised gold lettering on a red running-bond wall with a soldier course, round emblem and banded flower bed to the right of the arriving visitor. The [reverse photo](https://zsb.bupt.edu.cn/__local/F/E0/39/D843FDBBEA69A377C7FBB621117_3E213F3E_A4F4B.png) shows a shorter centre marker and steel railings separating the open traffic lanes from the outer bays. Keep the lanes open. Panel motifs are deliberately nonfunctional, the crest is symbolic and colours and dimensions are estimates.

West threshold x = −432; road tracks z = ±4.5 and foot passages z = ±13.75. South threshold z = 218; road axis x = 0, side openings x = ±11.1. No extra gate inferred from a visible path.

### 西门另一侧：基建修缮部

[校方交通指引第 1 页与附图](https://math.bupt.edu.cn/__local/3/6A/06/78F7C3DCE18049FC73B15221F63_030DC0C3_774B1.pdf#page=1)明确标记了西门；其照片与[招生办西门图](https://zsb.bupt.edu.cn/info/1044/1700.htm)可互相校核。西门北侧是二层浅色小楼，南立面有成排分扇窗、窗下外机、红色校名屋顶字；以交通图中“基建修缮部”标识代替此前的泛称。楼体长宽、背面、具体窗数和空调排布由可见部分推演，不能据此确认现在的办公用途；未把地图上更北面的快递站拼入此楼。中央基座朝外的一面有浅色窗框和两根黄柱，校名墙英文和楼顶字以分层笔画示意，不使用相片贴片、真实二维码或扫描功能。保留两条车行带、两侧步行口和墙后的回转步道。

### 西门近景复核 · 门架与校名墙

[招生网入校方向原片](https://zsb.bupt.edu.cn/__local/D/86/FD/4E653D6374DC6409ACC6CDB3E24_7D030540_15B820.jpg)和[出校方向原片](https://zsb.bupt.edu.cn/__local/F/E0/39/D843FDBBEA69A377C7FBB621117_3E213F3E_A4F4B.png)共同约束了方向：正对出校车道是两侧白色门架的窄端，长边沿车道延伸，行人能从门架下方横向穿行。红砖金字校名墙在入校右侧单独成景，校徽和英文在同一墙面。按这个关系修正门架轴向、门房、码柱、校名墙、绿篱和花带。灰色铺地与侧面排水分缝参考出校照。墙体和门架的尺寸、分格、路缘位置与树冠均为照片比对后估算，不是测绘成果。镂空板为程序生成的非扫码纹，字为按笔画示意的浅浮雕；地面湿度、边角颗粒与色泽不代表同一拍摄时刻。缺少立交和站外尺度依据，本轮不复原远端桥。
