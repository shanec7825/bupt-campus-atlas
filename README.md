# 北邮漫游 · BUPT Campus Atlas

我想做的不是另一张校园平面图，而是那种可以把车停在湖边、认得出下一栋楼的地方。秋天的梧桐和冬日的光可以是想象，但校门、图书馆和路怎么接，尽量从实拍与校方资料里找答案。

这是独立网页作品，不是北邮官方地图或测绘。沙河校外的风野公园是原创虚构景观；校内仍有未量测、未核实的结构。没有登录、后端、账号或遥测。

## 在线试玩

[打开燕脊骑行版](https://shanec7825.github.io/bupt-campus-atlas/)

**V20 · 燕脊骑行**：按 B 上车，Shift 单独冲刺，F 随骑起跳，空格刹车。T 前往燕脊，G 在主环、飞坡、林桥之间换线，P 开始巡航。K 进入空翻台。触屏有对应按钮；建议横屏。

[完整骑行操作与验证说明](BICYCLE.md)

## 在本机打开

无需安装依赖。推荐在仓库根目录运行 `python -m http.server 8080 --directory dist`，再打开 `http://localhost:8080`。直接打开 `dist/index.html` 也能浏览，部分浏览器对本地音频和资源加载有限制。

- W / A / S / D 移动；B 骑车，C 开车，V 换镜头。
- 更多设置里可以换时节、切换光照和音乐。地图与地标可直接跳到附近。
- `node verify.cjs` 检查场景；其他 `verify*.cjs` 分别核对路线、可交互性及来源。

实拍照片的作者、原图、修改说明与 CC BY-SA 4.0 许可保留在下方，不能把照片当作项目团队原创素材。校方、创意参考与原始视频仅链接。

---

# 北邮漫游 · BUPT Campus Atlas

A buildless WebGL campus tour inspired by [Paris Atlas](https://developers.openai.com/showcase/paris-atlas). It uses original procedural meshes and hand-authored scene coordinates grounded in the public campus maps in each campus file. The exterior routes are illustrative, not a survey, indoor model, or navigation guide. No GPS tracking, remote assets, microphone access, or accounts needed to run the offline files.

Open `dist/index.html` in a modern WebGL browser. WASD or arrows to move; Q/E or drag to turn; Shift to walk faster. Mobile: arrows and drag. Travel via the landmark list or minimap, switch to an overview, and choose daylight or dusk.

Run `node verify.cjs` for bounds, unobstructed landmarks, connected walkable cells, and source checks. `dist/shahe.js` and `dist/haidian.js` contain the scene data and references.

## Photo-referenced scenes

The two detail modules override selected landmark models only; all original routes and landmark coordinates remain separate. They use university photos as modeling references, not as textures or as proof of exact dimensions. Each scene lists the corresponding images in “资料与边界”. Dusk and daylight use different baked shadow lengths; WebGL and software projection use the same modeled geometry, with simpler distant trees on software rendering.

Run `node verify-details.cjs` to verify finite geometry, photo-source presence, and independent detailed-model coverage.

## Street detail layer

Ground materials have world-space grids and surface variation in WebGL and the Canvas renderer. Curbs are raised meshes with openings at intersecting paths. Lamp and planted verge locations, paving colors, and window subdivisions are not survey measurements. Run `node verify-street.cjs` to exercise both geometry paths and the Canvas projection at both starting points.

## Photographic viewpoints

The six images in `dist/photo/` are separate CC BY-SA 4.0 works by Faranten or N509FZ, not textures used in the 3D geometry. The site shows each source, author, date, and license. WebP copies were resized and re-encoded with metadata removed; the copies retain the original license. The three video links go to the original publishers; no video is re-hosted or used as 3D scan data.

## Building verification

The building audit enumerates scene footprints and surface features by evidence class. A footprint can be one wing rather than an entire building, and an anonymous volume is never marked photo-verified. `dist/architecture.js` defines the independent, evidence-based meshes for key buildings. The Shahe map aligns the northern library, public classrooms, east academic belt and southern lake with the BUPT schematic; dimensions remain indicative.

## Color and material pass

The daylight and dusk renderers distinguish dry asphalt, paving, grass, reflective glass, brick, bark, and water. The color grade preserves relative values, separates sun and cool shade, and applies near-surface detail at distance-dependent strengths. These are procedural surfaces, not scanned materials; the photo gallery remains unchanged.

## Original-source comparison

The “原图对照” panel gives the original photographs, drawings, or timed film views for the primary structures, and jumps to a nearby model view. The track has a separate overhead view for checking orientation and color bands. Different capture dates and camera orientations are indicated where useful. No claim of surveyed dimensions or full photographic coverage is made.

## Shahe field survey pass

The educational and civic clusters, Engineering Laboratory elevation, and lake are distinct evidence layers. The athletics/gate/library meshes remain independent. Photos linked in the guide are references rather than reused wall textures. The Shahe guide includes north-up local views for checking building/shore relationships. Paths and collision bands are checked independently of renderer lighting. The approximate scenes do not imply measured dimensions or interior access; reference-only and map-only buildings are differentiated in the evidence index.

## Driving

Use 开车 or C to enter/leave a car anywhere with sufficient clearance. W/S accelerate/reverse; A/D or arrows steer; Space brakes; the minimap and landmark picker remain usable. Distances and roads are the simulated campus, not traffic or campus-access guidance. No NPC traffic.

### 校园互动
- 沙河与海淀各有程序化路人、草丛、猫和飞鸟；沙河水面另外有水鸟。它们不是实景视频、实时校情或真实个人。
- 靠近草丛会压弯叶片，离开后回弹。路人会停下看向玩家；步行就近按 F 或点提示打招呼。猫保持距离，站定后可以轻声唤猫。沙河选「湖边木栈道」可就近观水鸟。
- 人与动植物没有引入额外图片、音频或网络请求；兼容渲染限制远处小物件。开车时在行人前方减速，行人会在可行走区域内侧让。运行 `node verify-campus-life.cjs` 可验行为边界、反应及近景几何。

### 第三人称驾驶 · 金丝雀

直接打开 `dist/index.html`，在任一校区点「开车」或按 C。默认车后跟随，V 或仪表上的视角按钮切到车内，再按一次返回。W/S 加速与倒车，A/D 转向，空格刹车；按住 R 临时回看。拖动环视，滚轮或双指控制车距，双击画面回正。触屏也可以按住方向键行驶，点「回车道」或按 X 在附近道路重新停稳。下车、骑车、鸟瞰和地标跳转沿用校园地图。

`dist/chase-drive.js` 的车身、轮毂、灯组和车牌均由几何面构成。弹簧臂在建筑阻挡时缩短并抬高，速度改变视野和车身俯仰；车辆可以离开主路，驶过广场、步道和开阔草地；进入步道和草地时逐渐降速。实体楼体、树干、湖岸、部分街具和校园边界会限制通行。这是虚拟漫游，不代表现实交通许可。WebGL 与 Canvas 使用同一辆车；Canvas 只对车辆自身做像素深度测试，不与远处景物共享深度缓冲，复杂遮挡和帧率以 WebGL 为准。车窗与车漆为程序化环境高光，非场景光线追踪。

`node verify-free-drive.cjs` 实跑双校区六条自由驾驶线路、礼让、回车道与障碍测试；`node verify-road-shade.cjs` 检查路边阴影材质裁切；`node verify-drive.cjs` 复查道路回退规则；`node verify-chase.cjs` 检查两校区相机、输入事件、软件光栅像素及 GL 数据流。后者只是输入与 GL 调用模拟，不代替真机操作或 GPU 实测。

## 第三人称骑行、季节与风野公园

- 步行按 **B** 上车，按 **W** 踏车，**A/D** 转向，**S** 或空格减速，按 **P** 切换巡航。**V** 在跟骑、电影和骑手视角之间切换，**H** 隐藏或恢复界面。详见 [骑行说明](BICYCLE.md)。
- 两校区可切换原景、秋景和冬景。天气与自然动效为艺术重建，不代表实时气象。
- 沙河由校园南门穿行进入虚构的「风野公园」；校内地标与校界保留地图近似，园区不是现实地图。漫游可经芦镜湖木桥走环路，或下车沿小路上风铃坡回望校园。步行与车辆共享水体和围栏判断，车不能上风铃坡顶。
- 开放空间设计参考 [Sunwind · Aurelia](https://sunwind-cycling-h7k9.tokengremlin.chatgpt.site/) 与 [任天堂《旷野之息》官方资料](https://zelda.nintendo.com/features/)。网格、地形、道路和贴图均为自制，不包含任天堂游戏资产或可玩游戏地图。
- 运行 `node verify-wind-park.cjs` 核对校界、南门路段、木桥、步道、湖心碰撞和海淀隔离；`node verify-bike.cjs` 和 `node verify-seasons.cjs` 检查骑行和季节。

### 秋日手绘 · 美术校验

建筑位置和已确认的校区特征沿用实景资料，新的光照不替换建筑原本的识别色：沙河的蓝跑道、海淀的红跑道仍有区别。图书馆玻璃、柱面和内街铺装分别处理；环境调色不是一层覆盖所有画面的滤镜。骑手和步行人物均使用游戏内网格与动画。

花境参考 [北邮后勤部实拍](https://hq.bupt.edu.cn/info/1009/1498.htm)；海淀校训石花环参考 [北邮视觉识别资料](https://vi.bupt.edu.cn/info/1102/1062.htm)。花境的具体株距和位置为美术布置，并非测绘。风野公园、猫及鸟类均为虚构的互动场景，不表示校外地形或校园实时动物记录。

可运行 `node verify-ecology.cjs` 检查花境与现有游览路线净空、冬季植物贴图；`node verify-bike.cjs` 检查骑手骨架、贴合与镜头；`node verify-campus-life.cjs` 检查动态角色与路线边界。本地 GPU 性能需在目标设备上另测。

### V21 · 清爽主游界面

- 开始后，左上角显示校区和当前出行方式；点「步行／骑行／开车」切换模式，不再常驻三选一。
- 「地图」内切换校区、查看地标、鸟瞰或回起点；时节、音乐、原图等都在「更多」。仍可按 M、L 或 H 分别打开地图、地标或隐藏界面。
- 车速与随骑跳等即时操作留在右下；视角、回车道、漂移和空翻台入口收进「车辆选项」，快捷键不变。触屏保留左手方向与冲刺、右手跳跃与刹车。燕脊里只常驻计时、换线和光照。
