# FOGLINE · 仁勋号 / Renxun

[打开网站](https://cookies114.github.io/game-concepts-/fogline/renxun/) · [English launcher](https://cookies114.github.io/game-concepts-/fogline/renxun/?lang=en) · [独立 HTML](https://cookies114.github.io/game-concepts-/fogline/renxun/Fogline-Renxun.html) · [返回项目目录](../../README.md)

仁勋号是《雾线撤离》的航母整备界面原型。可直接进入[舰上主界面](https://cookies114.github.io/game-concepts-/fogline/renxun/#bridge)、[区域地图](https://cookies114.github.io/game-concepts-/fogline/renxun/#map)、[行动配装](https://cookies114.github.io/game-concepts-/fogline/renxun/#loadout)或[独立训练](https://cookies114.github.io/game-concepts-/fogline/renxun/#training)。首页选定的难度会带入原型，模拟操作不会更改正式游戏存档。

[![在仁勋号上选择风险难度时的出击界面](assets/risk.jpg)](https://cookies114.github.io/game-concepts-/fogline/renxun/#bridge)

## Run locally

Download [Fogline-Renxun.html](Fogline-Renxun.html) using **Download raw file** on GitHub or use **Download** on the [website](https://cookies114.github.io/game-concepts-/fogline/renxun/?lang=en). Open that one file in a desktop browser. It contains the 68-screen prototype, artwork, fonts, UI source, and handoff notes. Use F8 outside a raid to show or hide the developer toolbar.

To run the launcher and its shortcuts locally, serve this folder on localhost and open the address printed by the server.

```sh
cd fogline/renxun
python -m http.server 8000 --bind 127.0.0.1
```

The website uses a same-origin iframe to display the downloadable prototype. No build step or external asset service is required. The launcher has English and Chinese labels. The prototype uses Chinese.

| File | Purpose |
| --- | --- |
| [index.html](index.html), [site.css](site.css), [site.js](site.js) | Responsive landing page, keyboard guide, difficulty selection, and links to individual views |
| [Fogline-Renxun.html](Fogline-Renxun.html) | Standalone export used both in the viewer and for offline downloads |
| [assets](assets/) | Website graphics, preview screenshots, and fonts. The font licenses are [Barlow](assets/Barlow-OFL.txt) and [Noto](assets/Noto-OFL.txt). |

## 开发交接

当前界面以 Fogline-Renxun.html 的可交互画面为准。基线版本为 3cfeb60cd218150e351a53778ecbcf440dd64ffb。此文件描述网页预览与原生命名之间的对应关系。网页没有修改引擎代码。

### 查看与定位

- 双击 HTML 可直接离线运行。F8 切换净屏。画面外的 FOGLINE 工具栏、选择画面、页脚提示和源码查看器仅供预览，游戏内不显示。
- HTML 前部包含带 data-module 标识的 CSS 和 JavaScript，文末的 OFFLINE ASSETS 区域包含图片、字体与许可。阅读代码时可忽略该区域。所有交互使用模拟状态，战局、存档、库存、面容、网络与训练继续使用游戏自身的数据和逻辑。
- 画布为 1366 × 768，等比例居中缩放。背景和中性色为 #040404、#383838、#7B7B7B、#989898、#FFFFFF，主要强调色为 #FF7A1A。使用浮动文字、图标和细分隔线。标题使用 Noto Sans SC 重字重，数字优先 Monaco，缺失时用 Oxygen Mono。

### 主界面 Depot

- src/carrier.js 的 navHTML、depot、missionArea、missionSummary、launchControls 与 src/carrier.css 定义主要画面。原生定位可从 FogDeparture、FogShell、FogDepot 开始。
- 顶栏左侧为游戏图标和仁勋号。图标打开个人档案 Profile（F3）。右侧为实时余额下拉，菜单只有储物柜 Warehouse 和市场 Market，其后为图鉴 Index（F2）和设置 Settings（P）的纯图标。回舱入口隐藏。
- 中央角色打开配装 Loadout，配装内进入 Presets。左下角为行动指南 Instructions（F1）。本次目标悬停展开，移出收起，点击固定，Esc 收起。委托 Contracts 内可切换行动任务 LinePlan。空手出击与出击准备共用悬停区域，已装备时同步显示装备状态。
- 常规、警戒、风险对应 rank 0、1、2。点击档位或按左右方向键切换。背景、准星、地图缩略图、强调色、警示纹与右下出击区联动。警戒为琥珀色 #FFB52E，风险为红色 #FF503A。预览人数和概率仅展示状态差异。
- 设置含行动员、面容、局域网组队 Party 与操作提示，快捷键为 V、C、I、H。角色图是静态占位立绘。

### 区域地图 Itinerary 与行动地图 District

点击主界面的区域名称或按 O 打开原分区图。地图选择可折叠，折叠后名称仍可点击。独立的起点、撤离点选项已移除。撤离点及路线说明固定在地图左下角，与地图缩放和平移分离。区域总览保留 14 个区域和 28 个撤离点。战局中按 M 查看行动地图。

| 快捷键 | 显示名 | 原地图资源 | 区域索引 |
| --- | --- | --- | --- |
| 1 | 街区-北岭转运站 | T_RidgePlan | 0 |
| 2 | 内港-沉泵湾 | T_BasinPlan | 7 |
| 3 | 秘密实验室-虎口 | T_TigerPlan | 1 |
| 4 | 南岸-校区 | T_CampusPlan | 6 |
| 5 | 总部-主楼 | T_HallPlan | 1 |
| 6 | 地下层-实验室 | T_LabPlan | 1 |
| 7 | 航母-独立训练 | trainingDeck 内联 SVG | 8 |

第 2、4、5、6 项前缀及对应区域是本稿的暂定配置。src/pages.js 的 sites 和 siteName 集中管理命名。原六张图按原顺序保留索引 0 到 5。src/game.js 中 chooseChart 只更改预览，confirmChart 确认后才切换作战地图。第七项直接进入 Range，保留先前作战地图与难度。训练甲板可进入背包、救护、靶场与实验室。F6 返回仁勋号。

分区与总览可参考 FogStartPage、FogStartMap、FogHandMap、FogStreetMap。地图缩放以滚轮、加减键或图标操作，Home 复位。局内与局外保持独立。

### 配装与库存

配装、储物柜和背包共享 52 × 52 的方格步距。多格物品使用整格跨度。绘制与点击命中使用相同网格原点，线宽按屏幕像素对齐。对应 src/game.css、src/game.js、src/studio.js 与原生 FogGridView、FogGearInput、FogStockroom。
