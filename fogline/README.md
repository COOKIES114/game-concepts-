# 雾线撤离 / FOGLINE 1.1.0

北岭转运站是一张单人 3D 撤离地图。你可以在基地整备，搜查仓库和配电室，争夺空投，选择撤离路线，把带出的物资换成装备与升级。

## 开始游戏

下载本目录的 **[index.html](index.html)** 后，用支持 WebGL 的 Edge 或 Chrome 打开。单个文件已经包含全部程序、场景、音效和两版实验室，可离线游玩。GitHub 的文件预览页只展示代码，需要先下载文件。仓库根目录的首页保持原样。

首次建议选「无损练习」。往前走到发光的前哨补给箱，按 F 搜索，再按 F 收取。点选一件贵重物品放入保险箱，关掉背包，按 M 查看去东线道口的路线。留在绿色撤离圈 7 秒，完成结算。开启中继台可以使用西侧的 4 秒应急口。

| 功能 | 默认操作 |
|---|---|
| 移动、冲刺 | WASD，双击并按住 W，或按 CapsLock 切换冲刺 |
| 转向 | 按住左键拖动或用方向键。按 L 开启或释放鼠标锁定，按 [ 和 ] 调灵敏度 |
| 发射、放大 | 左键单击或按住 J，右键或 K 放大。锁定后可按住左键连续发射 |
| 跳跃、翻越、蹲伏、趴下 | 空格，Shift 或 C，Z |
| 侧倾、探步、跟随视角 | Q / E，Alt + A / D，N |
| 搜索、操作、收取、中断 | F |
| 背包、急救、区域地图 | Tab，H，M |
| 主设备、备用设备、缴获设备 | 1，2，3。先在背包中将缴获设备装入 3 号位 |
| 装填、切换模式、震荡 | R，B，G |
| 暂停、释放指针 | P 或 Esc。打开背包或地图也会暂停并解锁，返回行动后可按 L 重新锁定 |

## 进度和风险

- 巡查、封锁、风暴有不同的时限、巡逻密度与报酬。7 个委托按顺序循环，达成条件并成功撤离后结算。
- 正式出击时扣除携带的装备和物资。失败、超时、放弃或刷新页面会损失未保护的物品。保险箱物品和已投保的主设备会返还。免费补给出击不动用仓库装备，仍可带回战利品。
- 无损练习自带整备，结束后不会增减物资、经验或委托进度。
- 存档位于浏览器本地。请回到基地再关页、刷新或更新文件。避免同时打开多个游戏窗口。更换路径、浏览器、设备或切换到网站前，请在基地设置中导出 JSON，再到新位置导入。
- 默认不捕获鼠标。若锁定时操作不顺，按 L 或 Esc 释放，可以用拖动或方向键环视。原版实验室保留独立的输入和模拟系统。

## 原项目与源文件

COOKIES114 的 [game-concepts-](https://github.com/COOKIES114/game-concepts-) 保留在仓库根目录。游戏里的「原版实验室」直接打开两个未修改的快照，包含动作、医疗和文档。

| 文件 | 对应上游版本 |
|---|---|
| [original/current.html](original/current.html) | [V0.20.6](https://github.com/COOKIES114/game-concepts-/commit/bdf6a5aee32b2f9f855a5c6c756f5a1b0752c559)，含双视角训练场 |
| [original/index.html](original/index.html) | [V0.19.3](https://github.com/COOKIES114/game-concepts-/commit/321c8396115b07025c39506cfc8605dee59e6485)，开始开发时的基线 |

行动使用 V0.19.3 的关节动画、9 个身体部位、12 件护甲和伤情模拟，借助 adapter.js 在独立文档上运行。两个原版快照作为完整页面嵌入，与行动存档分开。每次构建都会检查快照的 Git 对象哈希。

world.js 和 character.js 负责场景与角色，air.js 负责天气和空投，sound.js 合成音效。play.js 处理行动和巡逻机，model.js 管理物品、经济和存档。interface.js、style.css、main.js 负责界面、输入与主循环。渲染使用 Three.js 0.160.1，随附 [MIT 许可](vendor/LICENSE)。

## 构建和检查

在本目录运行以下命令。构建仅需 Python 3.9 以上版本，不需要联网。生成文件为本目录的 index.html。

```sh
python build.py
```

用 Node.js 20 或更高版本执行隔离测试。模拟测试在内存中运行，部分用例会移动角色位置、控制伤情或推进模拟时间。

```sh
node tests/logic.cjs regression
node tests/logic.cjs mouse
node tests/logic.cjs practice
node tests/logic.cjs character
node tests/logic.cjs air
node tests/logic.cjs contracts
```

以下浏览器测试另需 Playwright 和 Edge。它们使用临时无头浏览器环境，提前禁用指针锁定和全屏。final 检查两版实验室与界面，normal 用页面内事件按实际时间走完一次搜箱、撤离和重开。后者会受到机器帧率及随机巡逻的影响。

```sh
node tests/run.cjs final
node tests/run.cjs normal
```
