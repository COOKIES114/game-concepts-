# 两个游戏入口的声音

工作台和雾线撤离使用同一套声音。首页点 **Test sound** 从左、中、右依次播放三个柔和的音。训练页右上角可以静音和改变音量。出击音量沿用雾线撤离设置中的「声音」，两边各自保留原来的控制。第一次交互后才启用音频。

## 哪些声音跟画面走

- 训练页的 `updatePlants` 在脚掌由抬起转为支撑时发出左右脚事件。雾线撤离的 `performer.js` 只传递接触，试听服装不会自己发出脚步声。匍匐按位移播放衣料摩擦，起跳、落地和滑行分开处理。`play.js` 中的巡逻机听觉距离计数仍独立运行。
- 地形使用建图时的道路、地板、空运坪和仓库边界。北岭和极光观测站分别有土路、雪面。潮汐港以硬质码头为主。入室后，室外风浪减弱，室内动作带短反射。场景内的声音按观察方向分配左右声道，巡逻机与玩家之间有遮挡时收掉一些高频。这样处理不影响视野和游戏判定。
- 回声档案沿用六个音的原始音高和时序。打开背包与衣物移动、搜索与收取各用独立声音。人物改姿势不会触发整段拉链声。动作强音有单独的瞬态和尾音。
- 页面隐藏、模式切换时清掉已排队的动作和环境声，短反射消失后暂停音频。浏览器缺少 Web Audio 时，使用 HTMLAudio 播放离线短音，不提供持续环境和空间处理。两份存档和两份原版快照均不依赖新音频。

## 修改与构建

在 `fogline` 目录操作。内嵌采样保存在训练页的 `// field audio / begin` 和 `// field audio / stage` 之间。两份 HTML 运行时均不用请求音频文件。不要直接修改生成的雾线撤离 HTML。

- `audio/stage.js` 管理解码、分层、声道、室内反射、限幅和试听。
- `audio/training.js` 连接工作台。`sound.js` 连接雾线撤离。
- 只改混音或工作台音频代码，用 Python 3.9 或更新版本运行以下命令。原采样不会改变。

```sh
python audio/publish.py
python build.py
```

要调整采样，用 NumPy 和 FFmpeg 将下表文件放入一个目录，保留 [sources.sha256](sources.sha256) 中的文件名，压缩包不用解开。脚本会核对输入哈希，生成可复用的 32 kHz 单声道选段。也可以把第一条命令的素材目录改为保存的 `source-clips.npz`，此时不需要原始下载和 FFmpeg。将中间件放在仓库外。

```sh
python audio/bake.py ../../sound-input ../../bank.js --save ../../source-clips.npz
python audio/publish.py --bank ../../bank.js
python build.py
node tests/run.cjs audio
node tests/run.cjs bridge
```

`audio` 检查实际混音信号、静音、并发、备用播放、动作、地面、室内与声道。动作检查在无损练习中驱动实际移动逻辑。另用 `bridge` 从可见按钮进入，检查声音控制、模式返回、状态恢复与原版入口。详细的操作回归见[项目说明](../README.md)。

## 录音来源与处理

按各作者列出的 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 选用以下素材。录音经过剪辑、均衡、速度调整或叠加。原作者没有参与或背书本项目。合成的风噪、机械运转、提示音与冲击层可在 [bake.py](bake.py) 中编辑。

| 作者与来源 | 使用的文件与用途 |
| --- | --- |
| Kenney · [RPG Audio](https://kenney.nl/assets/rpg-audio) 与 [Impact Sounds](https://kenney.nl/assets/impact-sounds) | `rpg-audio.zip`、`impact-sounds.zip` 中部分布料、皮革、五金、鞋底和碰撞声 |
| GboxMikeFozzy · [Footsteps](https://opengameart.org/content/footsteps-0) | `01-footstep.ogg` 至 `04-footstep.ogg`，实录硬地脚步 |
| Augmentality / Brandon Morris · [Random Sounds Samples](https://opengameart.org/content/random-sounds-samples) | `full steps stereo.ogg`、`moving leaves stereo.ogg`，选取 CC0 授权，脚步、叶片和滑动 |
| IgnasD · [Walking on snow sound](https://opengameart.org/content/walking-on-snow-sound) | `SnowWalk.zip`，雪面摩擦 |
| AntumDeluge · [Zipper](https://opengameart.org/content/zipper) | `zipper-1.wav`，背包开合 |
| Thimras · [Park ambiences](https://opengameart.org/content/park-ambiences) | `park_ambience_wind.wav` 第 42 至 59 秒，分离风声与鸟声 |
| RandomMind · [Sea and river wave sounds](https://opengameart.org/content/sea-and-river-wave-sounds) | `VistulaShort.mp3` 第 118 至 132 秒，水边浪声 |
| Rango Mango · [Solo Seagull Sound Effects](https://opengameart.org/content/solo-seagull-sound-effects) | `Seagull Ambient 2.wav` 和 `Seagull Ambient 3.wav`，港口海鸥 |
| rubberduck · [25 CC0 bang / firework SFX](https://opengameart.org/content/25-cc0-bang-firework-sfx) | `25-CC0-bang-sfx.zip` 中四段室外烟花爆响的反射与质感 |
