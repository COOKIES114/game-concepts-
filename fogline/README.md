# 雾线撤离 / FOGLINE 3.4.0

[从训练基地进入](https://cookies114.github.io/game-concepts-/)　·　[直接进入雾线撤离](https://cookies114.github.io/game-concepts-/#fogline)

雾线撤离是一款单人 3D 搜索撤离游戏。从北岭转运站、潮汐港或极光观测站出发，搜集物资、争夺空投、完成委托，再把成果带回共同仓库。三区各有三档难度和五个出口，其中两个常开，另三个需要中继、联运登记或回声匣。

## 开始游戏

训练页顶部的橙色「进入雾线撤离」会打开行动基地。左上角的「返回训练基地」可以随时切回。出击中按 P 或 Esc，选「回训练基地 · 暂存本局」。回到训练页点「继续雾线撤离」，再点「继续行动」。暂存只在同一个标签页里有效，等待期间不会扣除行动时间。

网站需要支持 WebGL 的浏览器。要离线切换两个模式，请使用下方命令构建双模式单文件。单独下载本目录的 [index.html](index.html) 也能离线运行撤离模式和两版历史实验室，返回当前训练基地还需要上一级的首页。

### 角色与视角

Silver H 换上了灰白短外套、深色工装裤和系带靴。角色近景能看到琥珀色眼睛、会眨动的眼睑、银紫发束和耳机。默认不穿外裙，仍可在训练基地勾选 Skirt。服装随动作弯折，背包、头盔和护具按当前穿戴状态显示。医疗人偶保留白色外壳。

在「角色整备」选择「轻装预览」可暂时收起装备，查看衣装和动作。选择「武器鉴赏」能分别查看岚隼、回声、流萤和短波。拖动可以从各个方向看模型，双击切换全貌和细节。预览未拥有的款式不会解锁物资，也不会改变出击配置。

点「角色整备」或「仓库」可以查看这次出击的 3D 角色。横向拖动或用左右键旋转，双击切换远近，右上角的放大按钮打开大窗口。支持全身、近景、背面和五种动作。隐藏头盔只影响预览，穿脱装备请用「独立护甲」。出击视角会保存在本机，旧存档默认第一人称，局内按 N 或点「视」临时切换。

在训练基地选择头型、角色风格、耳机或裙装，再进入或继续撤离模式，新的外观会跟过来。穿戴状况取决于各自的物资，两个模式独立保存状态。训练基地本身的按键保持原样。

首次建议选「无损练习」。走近黄灯补给箱，按 F 搜索，开盖后再按 F 收取。绿灯表示还有物资，灯灭表示已搜空。点选一件贵重物品放入保险箱，关掉背包，按 M 查看去东侧常开出口的路线。留在绿色撤离圈 7 秒，完成结算。开启中继台可以使用西侧的 4 秒应急口。

| 功能 | 默认操作 |
|---|---|
| 移动、冲刺 | WASD，双击并按住 W，或按 CapsLock 切换冲刺 |
| 转向 | 按住左键拖动或用方向键。按 L 开启或释放鼠标锁定，按 [ 和 ] 调灵敏度 |
| 发射、放大 | 左键单击或按住 J，右键或 K 放大。锁定后可按住左键连续发射 |
| 跳跃、翻越、蹲伏、趴下 | 空格，Shift 或 C，Z |
| 侧倾、探步、跟随视角 | Q / E，Alt + A / D，N |
| 自由观察、单手指向 | 按住中键观察，中键和右键一起按住时让手臂跟随视角 |
| 左右手切换 | Alt + H，装填中会等到动作完成。H 或 4 仍用于急救 |
| 搜索、操作、收取、中断 | F |
| 背包、急救、区域地图 | Tab，H，M |
| 使用随身工具 | Y 或手机「技」 |
| 主设备、备用设备、缴获设备 | 1，2，3。先在背包中将缴获设备装入 3 号位 |
| 装填、切换模式、震荡 | R，B，G |
| 暂停、释放指针 | P 或 Esc。打开背包或地图也会暂停并解锁，返回行动后可按 L 重新锁定 |

手机上拖动画面转向，左下摇杆移动，靠近补给箱点「搜」，右上角「图」「包」打开地图和背包，「Ⅱ」暂停。横屏视野更宽。

## 联运与整备

| 区域 | 可搜物资箱 | A 站 → B 站 | 接驳 |
|---|---:|---|---|
| 北岭转运站 | 35 | 南线货单 → 编组回执 | 南站月台的南线列车 |
| 潮汐港 | 39 | 潮位记录 → 港务回执 | 北岸栈桥的北岸渡轮 |
| 极光观测站 | 42 | 观测日志 → 雪线回执 | 南坡月台的冰原列车 |

- 在行动地图上追踪联运委托，靠近 A 站和 B 站依次按 F 登记。第二站登记后 24 秒到站，停靠 60 秒。停靠期间在绿圈内连续等候 4 秒即可搭乘。
- 两站都登记过，正式局成功撤离时加 1,200 CR。搭乘接驳可得合计 2,100 CR。离站前未完成倒计时可改走其他出口，失败和练习不发奖励。
- 大屏右上角有局部路线图，可从设置开关。地图上的虚线会绕开障碍，结算时可回看实际走过的路线和里程。
- 整备页可以保存两套携行、主设备、护甲和保险方案。套用方案只调整出击计划，不会花钱或增加库存。箱内的「优先收取高价值物资」按单件估值收取。保险箱有空位时可一键保护最贵藏品。

## 回声档案与空运

1. 在行动基地点「追踪回声」或按 M 标记回声舱。每个区域有 3 份档案，带回一份才会轮换至下一份。可以同时推进联运和常规委托。
2. 走到回声舱旁按 F 启动解码，在 14 米内停留共 12 秒。超出范围只会暂停进度。解码完成后再按 F 打开，优先取回回声匣。留出 1 格和 0.7 kg 负重，匣子不能装进保险箱。
3. 带到任意可用出口并成功撤离就会交付。也可以在空运坪按 F 呼叫接驳机。它会在 14 秒后抵达，停留 38 秒，需在绿圈内连续停留 3 秒完成登机。每局只能呼叫一次，错过后可走其他出口。
4. 每份新档案奖励 1,200 CR，再次回收同一份奖励 450 CR。搭乘接驳机另得 900 CR。练习、死亡、超时和放弃都不会解锁档案。回基地点「档案库」可以阅读已收录的记录并播放各自的旋律。

## 随身工具

在出击前任选一种，局内按 Y 或点「技」。每收录一份新档案，对应工具的冷却时间缩短 2 秒，每种最多缩短 6 秒。

| 工具 | 对应档案 | 使用效果 | 初始冷却 |
|---|---|---|---:|
| 脉冲扫描 | 北岭 | 标出 36 米内的高价物资与巡逻机，持续 8 秒 | 32 秒 |
| 折光护盾 | 港区 | 8 秒内抵消最多 3 次巡逻机的命中 | 45 秒 |
| 虚像信标 | 极地 | 生成 9 秒虚像，吸引 26 米内的普通巡逻机 | 38 秒 |

巡逻队中有会通知同伴的通讯机、协助其他单位恢复的维修机和带有防护的护盾机。巡守长不会被虚像引开。

## 进度和风险

- 巡查、封锁、风暴有不同的时限、巡逻密度与报酬。7 个委托按顺序循环，达成条件并成功撤离后结算。
- 正式出击时扣除携带的装备和物资。失败、超时、放弃或刷新页面会损失未保护的物品。保险箱物品和已投保的主设备会返还。免费补给出击不动用仓库装备，仍可带回战利品。
- 无损练习自带整备，结束后不会增减物资、经验或委托进度。
- 兼容 1.1 和 2.0 的基地存档。存档位于浏览器本地。请回到基地再关页、刷新或更新文件。避免同时打开多个游戏窗口。更换路径、浏览器、设备或切换到网站前，请在基地设置中导出 JSON，再到新位置导入。
- 默认不捕获鼠标。若锁定时操作不顺，按 L 或 Esc 释放，可以用拖动或方向键环视。原版实验室保留独立的输入和模拟系统。

## 原项目与源文件

COOKIES114 的 [game-concepts-](https://github.com/COOKIES114/game-concepts-) 保留在仓库根目录。游戏里的「原版实验室」直接打开两个未修改的快照，包含动作、医疗和文档。

| 文件 | 对应上游版本 |
|---|---|
| [original/current.html](original/current.html) | [V0.20.6](https://github.com/COOKIES114/game-concepts-/commit/bdf6a5aee32b2f9f855a5c6c756f5a1b0752c559)，含双视角训练场 |
| [original/index.html](original/index.html) | [V0.19.3](https://github.com/COOKIES114/game-concepts-/commit/321c8396115b07025c39506cfc8605dee59e6485)，开始开发时的基线 |

构建时从仓库根目录的 [训练页](../index.html) 读取 V0.32.8 的人物模型、服装、表情、步态、转身、姿势、换手与攀爬代码。ridge_source.py 按声明检查边界，源代码结构变化时需要重新核对。performer.js 将碰撞后的实际位移和角色状态传给这些函数。character.js 用 Three.js 绘制结果，portrait.js 与 portrait.css 在整备页复用同一个角色和画布。页面运行时无需联网下载模型。

9 个身体部位、12 件护甲和伤情模拟仍通过 adapter.js 在 V0.19.3 的隔离文档上运行。两个原版快照作为完整页面嵌入，与行动存档分开。每次构建都会检查快照的 Git 对象哈希。

world.js、districts.js、aurora.js、freight.js 和 character.js 负责场景、物资箱与角色。expedition.js 负责回声档案与空运，instruments.js 管理随身工具和巡逻机分工。transit.js 驱动联运站点及接驳，air.js 负责天气和空投，sound.js 合成音效。play.js 处理行动和巡逻机，model.js 管理物品、经济和存档。interface.js、field.js、atlas.js、style.css、field.css 和 summit.css 绘制界面。main.js 驱动输入和主循环。bridge.js 与上一级训练页交换显示、暂停、返回通知及角色外观选项。渲染使用 Three.js 0.160.1，随附 [MIT 许可](vendor/LICENSE)。

## 修改角色素材

头部截面、头发曲线、眼睑和耳机见 [silver.py](art/silver.py)。外套、袖子、工装裤、靴子与背带的裁片在父目录的 index.html 中，搜索 `relayCoat`、`relayWalk` 和 `relayStraps`。两种模式共用这份源码。请在修改后重新构建撤离页。

以下是可选的美术工作流，在本目录执行。使用 Blender 5.2、Node.js、Playwright 和 Edge。输出路径可改成自己的临时目录。关闭浏览器捕获并使用独立上下文。只要常规构建就可以玩游戏。

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P art/bake_light.py
python build.py
node art/snapshot.cjs ../../silver-pose.json
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P art/bake_fabric.py -- ../../silver-pose.json
python build.py
node art/snapshot.cjs ../../silver-pose.json
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P art/author.py -- ../../silver-pose.json ../../SilverH
```

第一次采样提供裁片坐标，第二次采样包含烘焙后的颜色。前两个烘焙脚本会更新父目录 index.html 内的对应数据。最后一步生成轻装站姿的 .blend 和 .glb，自带骨架、贴图和表情键。模型文件供编辑与检查，材质使用便于交换的近似值。网页继续使用实时布料和发丝着色、眼睑与眼神动画及原动作求解器。请勿将临时 JSON 提交到仓库。

## 构建和检查

在本目录运行以下命令。构建仅需 Python 3.9 以上版本，不需要联网。生成文件为本目录的 index.html。

```sh
python build.py
# 另生成一份双模式离线版，输出文件放在仓库外
python build.py --bundle ../../Survival-Lab-Fogline.html
```

用 Node.js 20 或更高版本执行隔离测试。模拟测试在内存中运行，部分用例会移动角色位置、控制伤情或推进模拟时间。

```sh
node tests/logic.cjs regression
node tests/logic.cjs mouse
node tests/logic.cjs practice
node tests/logic.cjs character
node tests/logic.cjs atelier
node tests/logic.cjs performer
node tests/logic.cjs transitions
node tests/logic.cjs air
node tests/logic.cjs contracts
node tests/logic.cjs terrain
node tests/logic.cjs transit
node tests/logic.cjs expedition
node tests/logic.cjs instruments
node tests/logic.cjs freight
```

以下浏览器测试另需 Playwright 和 Edge。它们使用临时无头浏览器环境，提前禁用指针锁定和全屏并静音。portrait 检查四款外观鉴赏、轻装预览、旋转放大、姿势、换手、出击视角存档和穿戴隔离。bridge 用实际页面按钮和键盘事件检查训练页、正式局、历史实验室、返回与重开。final 检查两版实验室与界面，normal 用页面内事件按实际时间走完一次搜箱、撤离和重开。后者会受到机器帧率及随机巡逻的影响。

```sh
node tests/run.cjs relay
node tests/run.cjs bridge
node tests/run.cjs portrait
node tests/run.cjs final
node tests/run.cjs normal
```
