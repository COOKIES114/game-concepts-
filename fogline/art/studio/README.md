# Silver H · 制作、导出与验证

Silver H 是训练基地和雾线撤离共用的原创成年角色。改动开始前读[项目约定](../../../agent.md)。只运行游戏、修改玩法或重打包时，使用[雾线构建命令](../../README.md)，无需安装建模工具。这里的脚本用于**重新制作角色**。请在干净的工作树和新的输出目录内操作，保留手改过的原件。

## 在哪里改

| 看到的部位 | 源文件和约束 |
| --- | --- |
| 面部正侧轮廓、眼睑、口周 | `studio.py` 与 `portrait.py` 建控制网，`ink.py` 等负责眼部和表面细节。造型坐标以毫米表示，眼线为头部基准，Blender 实体使用米。先在正、斜、侧面看无发灰模。 |
| 刘海、鬓发、发尾、耳机、发夹 | `locks.py`、`fittings.py`。转头比较眼睛遮挡、发圈位置、耳罩和头带。网页的发尾依据可见背包作角度避让，属于几何近似。 |
| 身形、夹克、卷袖、裤子、手套和靴 | `form.py`、`tailor.py`、`canvas.py`、`sleeves.py`、`slacks.py`、`hand.py`、`boots.py`。衣装在地面坐标里设计，保持胯部、裤腿和膝盖的共边次序。 |
| 外袋、织带、背包、衣褶 | `pockets.py`、`fieldkit.py`、`pleats.py`。背带、腰带和衣襟允许接触和搭接，关节与背包需另看运动状态。 |
| 离线明暗、材质、绑定 | `finish.py`、`pigments.py`、`lighting.py`、`rig.py`。原件保留控制网、材质、骨架与表情。第 1 和 41 帧为中性，第 12 帧抬手，第 26 帧跨步。 |
| 网页材质与变形 | `web.py`、`wardrobe.py` 从同一原件采样。着色和装配在 `portrait.js`、`dress.js`、`vertex.glsl`、`fragment.glsl`、`canvas.js`。撤离模式的衣料上传见 [character.js](../../character.js)。 |

## 从原件重建

本轮在 Windows、Blender 5.2.2、Blender 自带 NumPy 和外部 Python 3.13 下复现。另取 [OpenVibeModel 指定版本](https://github.com/Somiona/OpenVibeModel/tree/34bc2ab3be7e7f84da106910039bc4902e3e409c/skills) 的 `skills` 目录。建模实际导入 `ovm-native-mesh/scripts/cage.py`，动态检查使用 `ovm-rig-deform/scripts/pose_audit.py`。第三方脚本遵循各自上游许可，未打包进网页。

以下 PowerShell 从仓库根目录执行。先将 `STUDIO_SKILLS` 指向上面的目录，并让 `blender` 和 `python` 在 PATH 中可用。

```powershell
$ErrorActionPreference = 'Stop'
$env:STUDIO_OUT = Join-Path ([IO.Path]::GetTempPath()) ('SilverH-' + [guid]::NewGuid())
$env:STUDIO_CACHE = Join-Path $env:STUDIO_OUT 'cache'
$src = Join-Path $PWD 'fogline/art/studio'
if (-not (Test-Path -LiteralPath "$env:STUDIO_SKILLS/ovm-native-mesh/scripts/cage.py")) {
    throw '请先指定 STUDIO_SKILLS'
}
function Invoke-SilverStudio([string]$inputName, [string]$task, [string[]]$options) {
    $cli = @('-b','--factory-startup','--disable-autoexec','-noaudio','-t','6','--python-exit-code','7')
    if ($inputName) { $cli += "$env:STUDIO_OUT/$inputName.blend" }
    $cli += @('-P', "$src/$task.py")
    if ($options) {
        $cli += '--'
        $cli += $options
    }
    & blender @cli
    if ($LASTEXITCODE -ne 0) { throw "Blender failed in $task" }
}
Invoke-SilverStudio '' make @('Tailored','hair','gear','form','clothed')
Invoke-SilverStudio Tailored finish @('APPLY','Fitted')
Invoke-SilverStudio Fitted rig @('SilverH')
Invoke-SilverStudio SilverH audit @("$env:STUDIO_OUT/pose.json")
Invoke-SilverStudio SilverH web @('tiles','head')
Invoke-SilverStudio SilverH wardrobe
Invoke-SilverStudio SilverH glb
python -B "$src/publish.py"
if ($LASTEXITCODE -ne 0) { throw '角色未写入训练页' }
python -B fogline/build.py
if ($LASTEXITCODE -ne 0) { throw '撤离页未生成' }
```

`SilverH.blend` 是编辑原件。要保留手工塑形，先在独立输出目录内保存同名编辑版，再从对应的导出步骤开始。GLB 用于交换和检查普通 PBR 显示，不包含完整的 Cycles 节点效果。网页直接读取 `head.bin`、`paint.bin`、`cloth.bin`、`cuts.json` 的内嵌结果，不需要联网取模型。只改实时着色且保有这四份同版缓存时，运行最后两个 Python 命令即可。不要直接编辑生成的撤离页或把旧版烘焙数据写回新版。

## 复核

- 用 [Anime Character Modeling 的 blender_qa.py](https://github.com/Nerolithos/anime-character-modeling-skill/blob/b8d188acff263fd18b11291812c5d571c13b4a07/scripts/blender_qa.py) 分别重开 BLEND 和 GLB。脚本参数为 `-- <模型路径> fogline/art/study.json <分开的报告目录> --no-render`。这一步检查重开、表情与姿态，不生成验收图。原网格检查用 OpenVibeModel 的 `ovm-review/scripts/check_mesh.py`，区分眼眶、衣边等设计开口与意外裂缝。
- 看中性光、反向光、侧面、头盔、背包、连续下蹲和趴下。离线渲染与网页分别看。网页沿用游戏本身的关节、眨眼和视线，试衣动作与完整的表情库只供原件检验。
- 在 `fogline` 目录运行 `node tests/run.cjs studio` 检查接缝、发尾避让与衣料索引前后的属性，再运行 `relay`、`atelier`、`performer`、`portrait`、`bridge`、`final` 和 `normal`。按[上级说明](../../README.md)检查双模式、存档和出击。测试无报错后仍需按正常玩家距离看视觉效果。

参考了 [Astra 角色工作流](https://github.com/icesixgod/awesome-astra-blender-characters) 的多视图核对思路和 [Cycles Hybrid NPR](https://github.com/Andy294753951/blender-cycles-anime-hybrid-npr) 的分区材质思路。参考图只用于观察比例和设计，游戏里的角色由三维网格和实时材质构成。
