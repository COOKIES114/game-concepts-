# 撤离地图

[打开交互地图](https://cookies114.github.io/game-concepts-/map/) · [全域](https://cookies114.github.io/game-concepts-/map/#all) · [郊外过渡区](https://cookies114.github.io/game-concepts-/map/#edge) · [无人区](https://cookies114.github.io/game-concepts-/map/#wild)

游戏地图设计草案。沿用手绘分区和五色图例，地形与线路只作玩法示意。前 22 处撤离位置来自原始标注，E23 至 E28 是外围和无人区的新增建议。所有撤离名称、地标和通行路径均可继续调整。

## 浏览方式

选择地名或侧栏条目打开局部地图。滚轮、双指或加减按钮缩放，拖动平移。按 `/` 搜索，按 `R` 回到所选位置，按 `Esc` 返回。区域及撤离点可单独分享链接。

方形为点状撤离口，圆形标注指向连续撤离带。虚线边框代表外围建议点。黄色虚线为所选区域的建议动线，可单独隐藏。紫色转运通道和撤离位置分开显示。

## Caltrain

[全线](https://cookies114.github.io/game-concepts-/map/#caltrain) · [Palo Alto](https://cookies114.github.io/game-concepts-/map/#caltrain/palo-alto) · [San Jose Diridon](https://cookies114.github.io/game-concepts-/map/#caltrain/san-jose-diridon)

金色实线代表 Caltrain。顶部可直达全线，侧栏可按英文站名搜索。点击站点可查看现实站址并分享。线路可在图层中单独显示或隐藏。

轨迹和站址以 [Caltrain GTFS 存档](https://github.com/parshap/nextcaltrain/tree/a01c57b82352a799df51ea153ee56bafa47ad53b/data) 中的 p_787751 和车站数据为基础。移除 Atherton，更新 Hillsdale 与 South San Francisco 的位置。31 站的顺序、票区与特殊停靠说明按 [Caltrain 官方目录](https://www.caltrain.com/stations-zones) 核对。[数据使用说明](https://www.caltrain.com/developer-resources)。

caltrain-data.js 保存 WGS 84 经纬度和站点在线路上的插值位置。caltrain.js 将轨迹投影至游戏坐标并按半岛岸线局部调整。现实站址链接使用原始经纬度。此图不代表实时班次或精确轨道测绘。

## 地貌和水系

在郊外过渡区或无人区选择旱季、雨季或原图。点击地貌速览可以定位到沿海雾林、河口湿地、丘陵、农田等不同环境。季节预览只改变地表配色和说明。水面和河道均不开放建造。等级半径从核爆中心向外递增，1 级为 296 个地图单位，114 级为 10,240。

游戏借鉴了[沿海雾林](https://www.nps.gov/redw/learn/nature/about-the-trees.htm)、[季节性草坡](https://www.nps.gov/samo/learn/nature/valley-grassland.htm)和[加州中央谷地河网与农田](https://www.usgs.gov/centers/california-water-science-center/central-valley-regional-overview)的分布。地貌分区、支流和季节差异为游戏设计示意。

## 撤离目录

| 编号 | 名称 | 区域 | 类型 |
| --- | --- | --- | --- |
| [E01](https://cookies114.github.io/game-concepts-/map/#E01) | 北站后门 | 街区 | 撤离点 |
| [E02](https://cookies114.github.io/game-concepts-/map/#E02) | 钟楼巷口 | 街区 | 撤离点 |
| [E03](https://cookies114.github.io/game-concepts-/map/#E03) | 旧渡口 | 街区 | 撤离点 |
| [E04](https://cookies114.github.io/game-concepts-/map/#E04) | 南街车库 | 街区 | 撤离点 |
| [E05](https://cookies114.github.io/game-concepts-/map/#E05) | 西门岗亭 | 校区 | 撤离点 |
| [E06](https://cookies114.github.io/game-concepts-/map/#E06) | 北看台 | 校区 | 撤离点 |
| [E07](https://cookies114.github.io/game-concepts-/map/#E07) | 东侧水闸 | 校区 | 撤离点 |
| [E08](https://cookies114.github.io/game-concepts-/map/#E08) | 图书馆后梯 | 校区 | 撤离点 |
| [E09](https://cookies114.github.io/game-concepts-/map/#E09) | 试车道西口 | 测试区 | 撤离点 |
| [E10](https://cookies114.github.io/game-concepts-/map/#E10) | 山脚缆站 | 黄金山脉 | 撤离点 |
| [E11](https://cookies114.github.io/game-concepts-/map/#E11) | 白塔滩头 | UN控制区域 · 西岸 | 撤离点 |
| [E12](https://cookies114.github.io/game-concepts-/map/#E12) | 南井升降台 | 地下城 | 撤离点 |
| [E13](https://cookies114.github.io/game-concepts-/map/#E13) | 西桥墩 | 断桥 | 撤离点 |
| [E14](https://cookies114.github.io/game-concepts-/map/#E14) | 断桥东哨 | 断桥 | 撤离点 |
| [E15](https://cookies114.github.io/game-concepts-/map/#E15) | 西街海堤 | 街区 | 撤离带 |
| [E16](https://cookies114.github.io/game-concepts-/map/#E16) | 松崖海岸 | 森林 | 撤离带 |
| [E17](https://cookies114.github.io/game-concepts-/map/#E17) | 北岬栈桥 | 测试区 | 撤离带 |
| [E18](https://cookies114.github.io/game-concepts-/map/#E18) | 东堤引道 | 测试区 | 撤离带 |
| [E19](https://cookies114.github.io/game-concepts-/map/#E19) | 回声岸线 | 黄金山脉 | 撤离带 |
| [E20](https://cookies114.github.io/game-concepts-/map/#E20) | 南堤泊位 | UN控制区域 · 内港 | 撤离带 |
| [E21](https://cookies114.github.io/game-concepts-/map/#E21) | 盐池海角 | 黄金山脉 | 撤离带 |
| [E22](https://cookies114.github.io/game-concepts-/map/#E22) | 林口栈道 | UN控制区域 · 西岸 | 撤离带 |
| [E23](https://cookies114.github.io/game-concepts-/map/#E23) | 北堤泵站 | 郊外过渡区 | 外围建议 |
| [E24](https://cookies114.github.io/game-concepts-/map/#E24) | 东岭隘口 | 郊外过渡区 | 外围建议 |
| [E25](https://cookies114.github.io/game-concepts-/map/#E25) | 北渠闸门 | 无人区 · 无缝地图 | 外围建议 |
| [E26](https://cookies114.github.io/game-concepts-/map/#E26) | 东原货站 | 无人区 · 无缝地图 | 外围建议 |
| [E27](https://cookies114.github.io/game-concepts-/map/#E27) | 水库南坝 | 无人区 · 无缝地图 | 外围建议 |
| [E28](https://cookies114.github.io/game-concepts-/map/#E28) | 山前公路 | 无人区 · 无缝地图 | 外围建议 |

## 维护

打开 `index.html` 即可运行，不需要构建。所有背景和缩略图都从本目录加载。底图由玩家提供的卫星截图与扩绘地形组成，原始卫星图标注 © 2026 Google。

- `data.js` 保存地名、局部视野、动线、相邻区域、撤离编号和说明。坐标沿用 1497 × 1052 原图的像素系，向右为正 X，向下为正 Y。
- `geometry.js` 保存边界、岸线和转运通道的 SVG 路径。撤离带的编号索引对应 `GEO.shore`。
- `atlas.js` 负责投影、图层、避让、搜索、拖动与分享链接。`atlas.css` 控制桌面和触屏布局。
- `world.webp`、`city.webp` 使用同一坐标系。`places.webp` 按区域列表顺序纵向排列缩略图。


- `terrain.js` 统一定义河道宽度、中心线、地貌分类、季节色表和速览位置。河道绘制、等级线裁切和选址检测都使用相同的路径。
- `biomes.js` 提供远近两档地貌分类数据。`land.js` 储存陆地掩模和西部海岸外缘。
- `shelter.js` 管理等级和建造选址。`notes.js` 管理当前浏览器中的批注及 JSON 导入和导出。
