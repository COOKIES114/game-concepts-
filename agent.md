# Agent handoff — Player Framework / Survival Lab

<!-- SILVER-H-PLAN-BEGIN -->
## 必读 · Silver H 原创角色美术重制

本节仅适用于 Survival Lab 和《雾线撤离》共用的 Silver H。每次开始、继续、换手或上下文压缩后，先读完本节与当前检查点，再查看目标图、实际版本和未提交变更。玩家后续明确纠正优先。各阶段保留最有用的依据，记录实际通过的项目、退回原因和仍待确认的观感。不能用安装技能、面数、表情数量、自动化通过或示意图代替游戏画面。

**目标和边界**　参照《少女前线 2：追放》的比例、气质、面部表现与战术服装质感，沿用原设定图的原创成年行动员 Silver H。银紫分层高马尾、琥珀眼、双橙发夹、耳麦、橙边砂灰短夹克、深色工装裤是识别特征。先做脸，再扩展全身。保留朋友最新版工作台操作、动作时序、游戏逻辑、存档、独立医疗人偶、旧造型和可选裙装。两模式共用美术源，原站单文件入口及双向切换保留。开始和发布前复核 main 与并发提交，保留独立雾线分支，不覆盖他人的修改。

**必须按顺序推进以下七阶段。** 前一阶段的主要造型问题没有解决就回到对应源件，不用后续细节掩盖。对照使用相近投影、尺度、姿态、光位和曝光，实际有偏差就说明。保留原图与可编辑源。涉及不可见结构的补绘标为推断。

1. **参考与配准。** 以原设定近景和三视图为依据，按 Astra Blender Characters 工作流补齐正、左右前斜、左右侧、左右后斜、背、顶九张独立参考。核对朝向、发夹侧、眼位、颅顶、颏点、发圈与耳机，记录视角冲突、坐标、尺度和取舍。收集或补齐脸部、头发、服装细部。保留 3.4 同角度基线。
2. **先单独重建头脸。** 从 Blender 可编辑控制网格制作，采用 OpenVibeModel 的分区布线与回看方法，结合 Anime Character Modeling 的眼睑口周与表情检查。先隐藏头发和附件，在正、斜、侧灰模里核对眼窝、上睑、鼻唇、下颌与颅面深度，再看眼神、虹膜层次和中性表情。若仍不像，先修控制点和拓扑。不能只调颜色、堆细分或贴一张脸。脸部成立后才进发型与衣装。
3. **发型与头部配饰。** 分开主发束、次级发片和零散细发，从发根、发旋、侧鬓到发圈和发尾做自然聚散。消除等宽条纹、成排重复及硬折，检查侧脸遮眼、发夹、耳机与头盔贴合。按发流设计高光，检查转面和动态发尾。
4. **人体与衣装。** 校正人体比例、肩颈、胯腿和手。以独立裁片构造外套、卷袖、内层、口袋、背带、长裤、手套、靴和背包。褶皱随重力、弯折和受力点组织。检查绑带压布、关节变形和层间穿插。区分织物、皮革、橡胶和金属。
5. **离线渲染验收。** 在 Blender 中应用 Cycles Hybrid NPR 的分区法线、色阶、发流反射和光照统一思路。至少对照中性及变化光位下的近脸、斜侧和全身，保留源材质与最有价值的真实渲染。脸发与服装未成立先返修，避免过曝、磨皮和滤镜掩盖缺陷。
6. **实时资产和动作。** 由同一 Blender 原件生成游戏数据，保留可编辑细节、贴图、层级、骨架、权重和表情源。可使用适合网页的精简网格、烘焙与实时材质。确认修改可从源重新进入两个模式。绑定并复核眨眼、视线、头发、装备、站立、行走、跑、蹲、趴等关键动作。检查文件重开、网格和动态体检，区分编辑版和游戏实际使用范围。
7. **三方对照与回归。** 原设定、离线渲染、两个网页的实际运行画面按同角度复看，覆盖正常玩家距离、近景、背面和连续动作。记录偏差并回到源件修正。验证工作台输入未变、人偶、衣装、装备、切换、存档、出击与撤离及性能。发布按已有授权，核对远端与线上版本和实际入口。分开报告原图、补绘、离线渲染、网页截图、自动化测试和真人未验内容。

**验收原则**　最先看角色是否还原出设定图的气质、轮廓和材质层次。保留原图辨识度，正常光位下经得起转面和动作，近看不靠特定取景遮缺陷。造型与功能分别评估。区分制作判断与玩家认可，不能替玩家宣布达到商业作品水平。
<!-- SILVER-H-PLAN-END -->

V0.32.9 · 2026-12-14 (Pacific). Continue the original project from the current source. Read the implementation before editing.

## 1. Repository and non-negotiable boundaries

- Repository: https://github.com/COOKIES114/game-concepts-
- Original website: https://cookies114.github.io/game-concepts-/
- Work on `main` only. The training prototype remains a single standalone `index.html` file with embedded CSS and JavaScript. The V0.32.10 Git blob is `84c8d0b78c14c0a8f15db7a6220fce34da13e055`.
- **Preserve `feature/fogline-extraction` indefinitely.** It is the friend's separate project and the user wants to consult it as a reference. Do not merge, reset, delete, rename, overwrite or redeploy that branch without explicit instructions. Its observed head was `c17fc6a9be9a9568e5acfbead457c55ce4af1984`; its implementation lives in `fogline/` (HTML, JS modules, CSS, vendor, tests, original source). Read it if useful; selectively adapt ideas to main only. A separate Fogline website/repository was discussed but not created.
- GitHub Pages should publish main / root for the original URL. Pages previously returned 404 and a successful deployment was later observed on the Fogline branch; main's source was intact. Do not claim Pages settings have changed or deployment succeeded without checking. The previous GitHub connector could not configure Pages or create a repo.
- User prefers implementation and testing over advice alone. Keep the existing site and all medical functionality; no gratuitous rewrites, deletions or silent changes of bindings. Report exact version, changed behavior, tests and limitations. Never claim live visual verification if only running mocked JavaScript.
- All medical, injury, armor and weapon mechanics here are fictional gameplay parameters; this project is a visual game prototype, not a real medical, ballistic or weapons training system.

## V0.32.10 · Field audio and Fogline 3.6.0

Built from `df337801c84acda1ecda638acd19da76a4a67523`. The user found the previous effects distracting. This pass is confined to sound, its event bindings, release labels and checks. Keep the friend’s controls, motion timings, inventories, patient, workbench artwork, existing versions in `fogline/original` and independent branch intact. Training V0.32.9 is available at blob `12120fa2c470cb7f870b32c5e02f713a3e6c4ee3`.

- Read [audio sources, licenses and rebuild steps](fogline/audio/README.md). Training holds the embedded bank. Edit `fogline/audio/stage.js` and `training.js`, then from `fogline` run `python audio/publish.py` followed by `python build.py`. The builder checks that the embedded code matches and inlines the shared module in Fogline. No remote audio fetches.
- Preserve actual left/right stance contacts and the separate simulation distance counter for NPC hearing. A previous check limited to slow walking lost footsteps at the normal field speed. Jump audio is emitted once by the action clip. Preserve the three-note sound check, independent volume controls, silent previews and parked-mode shutdown.
- Run `node tests/run.cjs audio` and `node tests/run.cjs bridge` in addition to movement and normal-raid regression. They check signal, fallback playback, gaits, surface changes, stereo direction including free look, idle processing, switching and persistence. For the standalone edition set `GAME_PATH` to the bundled page and run the bridge test. Subjective balance on the player's own hardware still needs player judgment.

## V0.32.9 · Silver H studio and Fogline 3.5.0

Built from `a0233e2c2952c018c3b705fcfbfad4f99b19a122`. Read the seven stages above. Use [the editable character sources and rebuild instructions](fogline/art/studio/README.md) for appearance. The root page is still the training source of truth. Keep the `studio:` markers intact. Rebuild [the embedded game](fogline/README.md) after updating the root or any included source. A Blender installation is only needed when rebaking the character.

- Rebuilt the face, layered hair and ensemble in Blender and exported the same authored surfaces to both modes. The live renderer retains game joints, actions and inventory. The exchange model and the Blender gesture study do not drive gameplay. Shirt cuffs, bent knees, the nape, moving hair against a pack and helmet clearance need visual checks from opposite directions. Pack avoidance is an approximation.
- Character drawing now shares vertices within each continuous cloth panel. Ordinary non-grid parts keep their own triangle corners. Training skips redundant floor work on faces that are already above the floor. The medical dummy stays independent. No control, action timing, progress format or balance changes.
- Browser checks include `node tests/run.cjs studio` from `fogline` for seams, pack transitions and equivalence of indexed and ordinary vertex streams. Also run `relay`, `atelier`, `performer`, `portrait`, `bridge`, `final` and `normal`. Recheck the training page, both transitions, previous looks and medical controls after any edit. A completed test suite does not establish player approval.

## V0.32.8 · Silver H field uniform and Fogline 3.4.0

Built on `7946a7d67add85d59bf127cac0b5887128b7612b`. The player asked for an original tactical anime treatment for the existing character. Keep the friend's controls and the independent medical dummy. The initial look now uses trousers. Skirt remains an optional overlay in the same toolbar. The historical player and original head are still selectable.

- The new portrait, pupils, eyelids, headset, swept hair, collar, arms, webbing, shoes and cloth use the existing joint frames. Both regular and comparison cameras use the new jacket on Silver H. The patient retains the white shell. Neither gear eligibility, control mappings nor save format changed.
- `fogline/art` holds the editable head and local snapshot, bake and Blender authoring tools. `index.html` remains self-contained. `fogline/build.py` imports that page's pose, patterns and shaders. Only the optional art workflow needs Blender. The light-uniform GLB/Blend files are exports for inspection, with extra shape keys and a simple skinning rig. Never load or require them at runtime. Procedural simulation, room lighting and the two game shaders own the rendered result.
- For a wardrobe edit run the new `relay` browser test as well as `atelier`, `performer`, `portrait` and `bridge`. The legacy Fogline adapter has no leg-guard inventory entry. `relay` injects that training-only state in an isolated fixture. Keep the two archival HTML hashes in build.py unchanged.

## V0.32.7 · Studio and field art, Fogline 3.3.0

Based on `81fc783c18b60c63272768ab504352bea22e0481`. This revision keeps the V0.32.5 player health page, separate dummy and inspection controls as well as the V0.32.6 first-person motion and clearance logic.

- The player asked for grounded equipment visuals and a more polished character. `fieldSculpture` is the original exterior art shared by both pages. `pressRelief` estimates occlusion on first construction and stores vertex shades. `fieldFinish` evaluates grain in local coordinates. The root WebGL 1 shader must also compile without derivatives. The field, close camera and inspection screen share the cached Fogline geometry. Inventory values remain in the existing HUD.
- The portrait has a new face contour, layered eyes and fringe, linked headset, swept ponytail, neck, visor and collar. The coat, sleeve lining, hip ties, boot uppers and pack follow existing joints and pleat motion. Near-plane masking in the training first-person view happens after the normal pass so the shader still receives complete cloth rows and rings.
- Keep the landing page standalone and rebuild `fogline/index.html` with `python fogline/build.py` when the shared art changes. See `fogline/README.md` for test commands. `tests/atelier.cjs` checks swatches, arm placement, mesh coverage and garment motion. `tests/bridge.cjs` exercises five pitches including the equipment rack, then the normal two-way switch. Use a fresh browser context for verification.


## V0.32.6 · First-person motion

- Two hand-keyed first-person reload takes follow the supplied video references. Select the take at reload start using player adrenaline. Keep that take through a quick upgrade. The pressure take has a visual hesitation and correction. The observer retains the world pose. Both views use the existing action clock and one inventory transaction.
- Keep the close camera offsets local to appendFirstArms. Training adds a smoothed clearance offset for backing up, turning and stowing. This is a pose adjustment with no collision guarantee in extreme poses.

## V0.32.5 · Player wound awareness

- Training exposes simulated player hits and near misses. The player and dummy retain independent injuries, timers and treatment. Incoming hits apply damage immediately. The player health readout conceals exact HP and region status for 30 seconds after the latest incoming attack or until one uninterrupted second of inspection. Open Player health in the Backpack or use Backquote. Near misses trigger adrenaline without causing injury. Ordinary landing damage keeps its existing behavior.
- For the future Unreal framework, include functional weapon slots in the character backpack. Connect slot assignment to the carried inventory and support equip, stow and swap through the slots. Use an original monochrome body schematic with distinct body-region shapes and readable unknown, injured and healthy states using labels or patterns. Keep actual injury state separate from the player-facing awareness display.

## V0.32.4 · Alpine collection and Fogline 3.2.0

Based on `b1440f34da9f8fb6c2314d361b7829a67d5c830d`. The player requested an original, high-detail anime look for the actor and held props, with the training inputs left intact.

- Keep the root page as the editable standalone source for the shared character. `plumeMesh` extends the embedded head with sculpted locks and accessories. The eye layers, hair and face share the head lighting path. `alpineCoat`, `alpineSleeve` and `alpineTails` follow the existing torso sections, joints and posture. The separate patient still uses the medical shell. `artProp` dresses the training models on the existing transforms. No training key bindings or action timings changed.
- Smooth fabric and curved edges use the same grid and ring order on both renderers. Keep contiguous faces, grid extents and normal buffer capacities in sync. `frostLight` distinguishes fabric, lacquer, metal and stone. `fogline/ridge_source.py` extracts the shared art at build time. Rebuild with `python fogline/build.py` after editing the root or any extraction source. Commit the generated `fogline/index.html` too.
- `fogline/atelier.js` creates four fictional models. The first-person, field and inspection views share the same geometry. `portrait.js` keeps the inspection selection and light outfit local to the preview. You can view every design regardless of ownership. The equipment plan still determines what enters a raid. Leave the preview via the body presets or close it before switching modes. The compact view changes only the presentation of the held mesh and HUD.
- See `fogline/README.md` for the build, controls and tests. `tests/atelier.cjs` covers geometry, material attributes, hand placement and garment clearance. `tests/portrait.cjs` checks the model viewer, dressing, preview isolation, switching views and responsive layout. Headless tests do not measure physical mouse feel or real-device mobile performance.


## V0.32.3 · Shared player model and Fogline 3.1.0

Based on `9134cc174a613583c86e15dc690bac21e6abf98c`. The player requested the current training avatar and movement in extraction, better 3D character art in both modes, and **no changes to training controls**. Keep the separate reference branch untouched.

- Root `index.html` owns the source mesh, pose solvers and Silver H shaders. Changes to the training side are visual (jacket, boots, gloves, pack, helmet, hair, version text) and a cosmetic snapshot sent to the direct game frame on entering or resuming. The snapshot has only `headStyle`, `animeHeads`, `commsOn` and `skirtOn`. Keep the dummy, training input handlers, inventory, simulation and both save domains separate.
- Run `python build.py` in `fogline/` before publishing any changes to those routines. Include the rebuilt `fogline/index.html` with the root page. `ridge_source.py` selects the workbench geometry, shader and animation declarations by name. A failed boundary check means the new source needs review. `performer.js` adapts them to the raid clock, walls, action state and actual displacement. The historical lab snapshots stay byte-for-byte intact. The old lab adapter still handles raid vitals and armor.
- Open `/#fogline` relative to the project directory or use the orange switch. The warehouse has a rotatable 3D fitting room and five motions. It uses the deployed actor and WebGL canvas. Hiding the helmet there affects only the preview. The new view preference defaults to first person for existing saves. N or the mobile 视 button toggles the current view. Alt+H switches hands in the raid, keeping H and 4 for aid. See `fogline/README.md` for controls, bundling and test commands.
- Local checks used isolated browser contexts with pointer lock and fullscreen disabled. They covered both directions of the mode switch, training pages, cosmetic transfer, the five poses and eight viewport sizes. A follow-camera run collected loot, extracted east, and read the saved result and preference after reload. These tests do not measure physical input feel or performance on a phone. Additions to `tests/performer.cjs`, `tests/transitions.cjs` and `tests/portrait.cjs` cover the imported rig, action transitions and equipment UI.


## V0.32.2 · Ridge 06 and Fogline 3.0.0

The baseline for this pass is `4946df813613cf8ed708cc3cd098f1fea223fbdd`. The user requested improvements on both sides. Keep the owner's training controls, actor separation, simulation rules, inventory, timing and audio. The extraction game under `main:fogline/` can evolve independently. Leave the reference branch alone.

- The root page now includes the Ridge 06 skyline, cableway, revised training materials, live plan of the obstacle course, region shortcuts for the medical dummy, Armory filters, inventory capacity and profile comparisons. See Field guide for the quick tour. These displays read the existing state. The map uses the same transforms as the obstacles.
- Unlike the historical release below, this version edits the original inline rendering code. It skips repeated DOM writes, draws only the selected camera in expanded mode and feeds the studio directly. Keep normal dual view, both medical views and the fallback renderer functional. Keep the mode switch and the `<!--fogline:offline-->` marker.
- Fogline adds Aurora Observatory, animated supply cases, three selectable tools, patrol support roles, nine recoverable archives and a timed air pickup. All three districts share progress. `library`, `trackEcho` and `instrument` are optional in older profiles. Practice must never persist an award. An archive takes one normal slot and is delivered only on a successful exit. The in-tab pause has the same lifetime as in 2.0.
- Build the release from the individual Fogline sources. [Build and test commands](fogline/README.md) include the expedition, instruments and freight suites. They use isolated state, assisted positions and accelerated time. Browser checks cover dual views, navigation, Medical, the workshop, old labs, switching, pause and save recovery. Headless tests disable pointer lock and fullscreen, mute output and use simulated touch. Physical input feel, speaker balance and native phone performance require device checks.

## V0.32.1 UI and Fogline 2.0.0 (historical)

The training baseline is `27617efb7af344b163b33e32afe63b8ec6133d48` (V0.32.0). Its original inline game script is byte-for-byte intact at the start of the root script. Keep its input bindings, independent actors, motion, inventory, sounds and physics. The new display helpers draw lane thumbnails, meters and a live crop of the existing observer in the animation workspace. The responsive layout covers the training views, mannequin, medical readouts, backpack, workbench, field guide and status controls.

The user subsequently asked for a prominent entry to the extraction game, a way back and an upgraded mode on the main website. The separately maintained `main:fogline/` edition starts from the preserved c17fc6a9 source. The reference branch remains untouched. The root page opens `./fogline/index.html` on demand, or on entry via `#fogline`. Keep the `<!--fogline:offline-->` marker for the optional standalone bundle.

- The host parks its animation loop at a frame boundary and resets frame timestamps on return. The embedded game stops its own animation and audio while hidden. The frames exchange visibility and return messages, never simulated inputs or saves. P or Esc opens the action pause menu. Return preserves an active raid only in the current tab until refresh or close.
- Fogline is single-player PvE. North Ridge and Tidebreak share one local inventory and contract sequence. Each has an optional two-stop dispatch with a train or ferry, multiple exits and a route report. Keep the original save key and accept profiles without district, preset, radar or trip data. The historical V0.20.6 and V0.19.3 labs inside the mode are preserved snapshots.
- Edit the sources in `fogline/`, then run `python fogline/build.py` from the repository root and commit the regenerated `fogline/index.html` too. For a standalone two-mode file use `python fogline/build.py --bundle ../Survival-Lab-Fogline.html`. The public root training file is still self-contained for training.
- See [Fogline tests](fogline/README.md) for instructions. The bridge test checks both directions, pause, the older lab, settlement and a reload in an isolated browser. Local UI checks covered the original controls, medical self-tests, camera views, inventory, equipment, documentation and narrow screens. The route and contract suites use assisted simulation. Pointer lock and fullscreen are disabled in the headless browser tests. Physical pointer feel, device audio and native mobile performance still need player judgment.

## V0.32.0 implementation notes

Based on 383842f8. This update keeps the Silver H facial sculpt, legacy pair and classic mannequins. Silver H has a slightly larger head, lighter hair, synchronized gaze motion and four lid positions. Headset and Skirt are independent cosmetic toggles for anime characters and are on by default. The headset changes suspension under a helmet. The skirt covers the shorts or leg armor. It has no inventory or protection effects.

- The fitted pelvis follows spine pitch and the leg axis through prone transitions. Longer standing legs preserve planted feet. The black jacket, shaped shoulders, neckline, visible knee sections and high boots use a common character lighting palette. The dummy retains a pale jacket. The yard has softer shadow bands and atmospheric color.
- Fitted arms attach the wrist to the glove after shoulder fitting. The close camera moves proximal portions of the sleeves down as the player goes prone. Some distant reaches extend the forearm, and extreme poses or large accessories can still overlap.
- The pleated overskirt uses a per-actor Verlet mesh with constrained substeps. The waistband is pinned. Moving thigh envelopes and a local floor bound support the panels. This is a lightweight clothing simulation without full environment or cloth self-collision. Keep fabricClock updates once per visual tick and reuse the state across camera passes.
- Chromium checks covered the portrait angles, blinking, headgear, first-person and external views, mirrored pose geometry, transitions, and the Medical and Canvas paths. Simulated standing, crouching, quick prone and recovery at 30, 60 and 120 Hz. Checked the fitted glove anchors across 432 samples. This measures wrist alignment, without guaranteeing collision-free animation.

## V0.31.1 implementation notes

Silver H has fuller cheeks and a shorter lower face on both actors. The local chin lifts by up to 10 mm and the cheek width increases by up to 9%. The eyes and nose tip stay in place. The side locks follow the cheeks. The silhouette change happens after UV capture in silverGPU and silverCanvas. Match both formulas in future edits. The packed mesh and contact surfaces are unchanged.

Chromium checks covered the three portrait angles, helmet fit, both rendering paths, the other character choices and Medical.

## V0.31.0 implementation notes

Based on b779ef94. Silver H is now the default player and dummy head. The Original pair option retains the previous styles. Turning off Anime style still selects the classic mannequins.

- The head, lashes, ponytail and accessories come from the approved Silver H bust. The single HTML file embeds a reduced mesh of 15,004 vertices and 27,915 triangles. Keep the original game body, rig and invisible contact surfaces. The head marker carries four frame points for world transforms. Exclude it from normal polygon batches and the first-person player's visible geometry.
- WebGL draws the indexed mesh in the shadow and color passes. The Canvas fallback and Medical use a small depth buffer and draw the ponytail separately. The two render paths share skin artwork and the same geometry. Keep cap and pack adjustments in sync between silverGPU and silverCanvas.
- Local Chromium checks covered three portrait angles, first, front and rear views, helmet and pack, original and classic options and Medical, with WebGL and forced Canvas. Extreme gear and pose combinations can still clip, especially with Canvas painter ordering. Check the live site separately after pushing.

## V0.30.0 implementation notes

This release builds on 79db46dd. Both anime figures use the same posture fitting after animation. Classic mode is unchanged.

- In a neutral stance the visual hips rise by 47 mm and knees by 23 mm. The feet retain their original positions. The jacket, waist and gear follow the modified torso. The upper body lifts and the shoulders draw back about 25 mm. The extra upright posture fades with forward lean. Keep physical contacts, gameplay camera and movement speed independent of these changes.
- The original heads have new profile sections, nose bridge, tip, lip contour and chin. The new upper lash silhouette and layered irises use a shared opening for each eye. Side locks and pins sit farther back. No external game assets are included.
- Compare faces now reveals a selector for straight, three-quarter and side views. It rotates the portrait geometry only. Return to Front view by clicking Compare faces again.
- Local Chromium checks covered the three angles in both renderers, front and side body views, mirrored poses, gear, Medical resets and revival. Straight walking checks at 30, 60 and 120 FPS retained the previous tempo and foot contacts. Extreme pose and equipment combinations are not exhaustively covered.

## V0.29.0 implementation notes (historical)

This release builds on 83de0067. The current walk and character proportions supersede the historical notes below.

- Set walkTempo to 1.08 for ordinary standing walks. Keep the distance cycle, planted feet, preview and mirrored motions aligned. New foot placements track closer to the center on straight walks. Less lift, bounce, lateral sway and arm swing give the walk a lighter feel. Walking audio follows foot contact. Other gaits keep their cadence.
- Both actors start in their base clothes with every armor switch off. Independent armor in Medical controls the dummy. Reviving and the Movement panel's Reset dummy keep selected gear. Reset in Medical restores the default patient. A complete reset clears both loadouts.
- Both anime models use new jaw and cheek sections, lips, upper and lower lids, brows and layered irises clipped to the lid curves. The neck is 10% shorter and the fitted head and its pick proxies move together. Compare faces has an adjusted collar. Shoulder socket spacing went from 278 to 240 mm, waist width from 195 to 171 mm in local model space. Narrower legs, guards and boots accompany a fuller jacket chest and adjusted equipment clearance. Keep pose copying independent of inventory and avoid mutating the source rig.
- Local Chromium tests checked both renderers, portraits, Medical armor selection, reset and revival, stances, mirrored motion and gear. Flat-ground forward walking at 30, 60 and 120 FPS held 2.1 m/s with 8% higher cadence, no measured stance slip and matching footfall events. Sharp turns, crowded obstacles and all equipment combinations have not been exhaustively tested.

## V0.28.0 implementation notes (historical)

This release builds on 7a2ea125. It refines the proportions of both anime characters. Classic mode retains the original figures.

- The standing models measure about 7.28 head lengths from crown to ground, excluding the stray hair lock. The crown, jaw, nose, lids and fringe have been reshaped. In local mesh coordinates the face width is 158 mm, shoulder span including sleeves 397 mm, waist 195 mm and hips 323 mm. These are artistic proportions for the game.
- fitCharacter moves hip sockets inward with a smaller correction at the knees and no change at the ankles. Keep sleeve caps, arm trim, jacket, guard panels, pouches, collar, boots and fittedHeadFrame synchronized. Medical selection keeps the original head proxies.
- Compare faces uses the in-game heads on neutral shoulders, player left and dummy right. It only hides helmets in that view. Click again for Front view. C still cycles the three gameplay cameras. Clearing Anime style exits comparison.
- Local Chromium checks include standing measurements, portrait and full views, mobile width, both renderers, equipment changes, mirrored stances, dummy fall and revive. Equipment overlap can still occur during extreme movements.

## V0.27.0 implementation notes (historical)

This release builds on 5c77f696. The character fitting below supersedes the earlier description of shared proportions.

- Anime style applies to both the player and the Medical dummy. Both have original faces with tapered jaws, layered eyelids, faceted irises and enamel pins. The silver ponytail and blue eyes identify the player. The auburn bob and jade eyes identify the dummy. No downloaded meshes or textures were added.
- fitCharacter adapts the posed skeleton for bodyMesh without mutating the rig shared with Mirror pose. The shoulders sit closer together and lower. The shorter arm segments retain contact with held items or the ground. The fitted suit has a new back, waist and articulated hip section with separate seams, smaller sleeves and resized gear. Empty harness clips now disappear. Disabling Anime style restores the classic bodies.
- Preserve the existing camera, action targets, contact region identifiers, Medical head proxies and independent leg guard settings. Test with C or Front view, Mirror pose, Medical and the backpack. Local Chromium checks cover both render paths, stance transitions, pose copying, first person, gear, fall and revive. Extreme poses and stacked equipment may still produce clipping.

## V0.26.0 implementation notes (historical)

This release builds on 5c42f51b. The appearance and equipment changes below supersede the older notes.

- Anime style is enabled by default. The player has a silver ponytail and the training dummy has an auburn bob. Clear Anime style for the original mannequin heads and full trousers. Both styles share the existing rig, suit, boots and pose controls. Keep head geometry out of the local first-person camera and retain the original head contact proxies in Medical.
- With Anime style enabled each character wears field shorts and has visible legs when leg guards are absent or depleted. Equipped guards add trousers, pads and protective panels. Foot guards are separate. Check the current actor when rendering.
- The player starts without leg guards. Use F at the Armory to collect a pair. Tab opens the backpack. Worn equipment lets you select Empty or the collected pair under Leg guards. The Medical panel controls the dummy's guards independently.
- Checked JavaScript syntax, local Chromium WebGL and Canvas fallback, first-person head exclusion, guard pickup and removal, dummy armor and depletion, style switching, reset, movement and stance changes. Inspected front, rear and first-person views with and without gear. Extreme combinations of gear and poses may still overlap.

## V0.25.0 implementation notes (historical)

This version builds on 94f250b5. Current behavior supersedes previous inventory, control and animation descriptions below.

- Spawn and full Reset give the runner zero credits, empty hands, four empty pocket cells, no magazines, no armor and no gear. Only the dummy receives the medical simulation budget and default protection. Changing camera, travelling and resetting the position preserve collected items.
- At Armory use F or the nearby button. Each shelf item can be collected once. Pick a rig, pack, case, individual plates, helmet, magazines, loose stacks, throwables, sights or treatments. Choose a weapon to close the shelf and draw it. It comes empty. If auto reload is checked, it can consume a picked magazine in a rig or pocket. Caches can also be collected from an empty start. Keep the optional Cheats dialog separate.
- Slots 1–3 store selectors, magazines and sight choices. The game Glock cycles Semi and Safe. The M4A1 interval changed from 108 to 86.4 ms, with frame remainder carried while held. Switching uses a timed holster, draw and cosmetic ready motion. The throwable draw takes 0.51 s. Keep the shared prop, grip and camera frames aligned.
- wallFold tests the extended prop pose against nearby oriented obstacle bounds on every frame. Query before applying compression. Align the step during weight transfer so turning before Alt+A/D cannot rotate the lunge toward the old heading.
- The yard uses restrained colors, muted sky and workshop shelving. Original game props and depth-tested optics use shared mesh coordinates. There are 32 embedded original PCM samples. Test sound unlocks the audio context and plays three notes. HTML media is the fallback.
- Chromium verification covered WebGL and forced Canvas, reset, finite pickups, five cache collections, four traversal presets, auto and quick reload, selector keys, held inputs, timed throw and return, centered sight projection, left and right corner steps at three orientations, dummy revival, nonzero audio output, mute and fallback playback. No guarantee of perfect mesh separation at every extreme angle.

## V0.24.0 implementation notes (historical)

These notes supersede older version descriptions below. This update builds on V0.23.4 (6754aaf3) and retains its independent point gesture, side-button selection and landing recovery.

- Movement shows the selected view large with the alternate camera alongside. J expands it. The right-eye camera, animated look-down carry, body projection, equipment surface constraints and station boundaries share the yard. Check both views when changing a pose. Optical markers are actual depth-tested geometry with per-slot selection. The old Medical overlay is Medical-only.
- In V0.24.0 the range started with an AK. Use Armory then F or the contextual button to pick up the stylized M4A1 or Glock 19X. Slots 1–3 retain separate magazines and optics. The internal equipment flag ak means any armed slot. Do not use that string to infer the model.
- Ammo lab edits the three fictional profiles. Medical shares the selected profile. The three magazine capacities are 30, 24 and 12 game units. Each family has a unique ammo stack code. The standalone Cheats dialog is the only source of extra stock outside ordinary pickups. Backpack contents are finite and reset with the session.
- Jump onto the five raised parkour platforms along the north edge. Tap Space near each edge while moving east. F collects one gear bundle per platform. The original four lane shortcuts remain separate. A complete route unlocks three total backpack sizes, three total chest rig sizes and alternate front and rear plates. The bag refuses to shrink over occupied cells.
- Movement HUD uses runnerActor. Landing loss starts above 1 m and is capped at 9. Nearby fictional pulses may also cost player HP and wear the facing plate. The dummy remains its own patient. Its five-second revival pauses while viewing Medical or inventory, when the workshop is open, and in a hidden tab. The checkbox allows manual revival. Audio uses a user-activated Web Audio mix with no external samples.
- Verification used Chromium with WebGL and forced Canvas fallback. Checked keyboard and button interactions, all four original obstacles, all five jumps and collection, quick and automatic magazine exchanges, incompatible rounds, sight projection, dummy revival and pause, station profiles, cheats, player armor and all seven Medical checks. Inspected desktop and narrow screenshots. Sound activation and mute were tested programmatically. Extreme pose transitions and all device combinations remain visual and listening checks.

## 2. Project goal and development roadmap

Build a reusable Unreal player framework first, before committing to the final extraction game or maps. Blueprint-first, use C++ custom nodes when necessary. The browser lab is a rapidly editable proof of concept, not Unreal itself.

Desired Unreal architecture: BP_PlayerCharacter / shared player and AI base, modular movement, vitals, equipment, inventory, animation, interaction and replication components; BP_Weapon_AK_Test as the single starter visual weapon. PlayerState holds session/player data; Controller owns possession/input; Character is replaceable. Authoritative backend/dedicated server, two-client testing from the outset. Git LFS for binary assets. Test AI and terrain/obstacle gym before level production.

Multiplayer is a future idea only. The current single-file lab runs an isolated session.

Roadmap (design, not implemented Unreal milestones):
- V0.0 project setup, source control, test gym, replication.
- V0.1 full-body camera, collision, controller and character.
- V0.2 walk/run/sprint/crouch/prone/jump/slide, terrain.
- V0.3 lean, slow lean, lateral step/lunge, dodge, freelook, vault/climb.
- V0.4 inventory, equipment, weight.
- V0.5 fictional weapon handling, attachments, equipment animation.
- V0.6A health/trauma/blood/mental/metabolism.
- V0.6B healing, limb loss, assistance/carry.
- V0.6C armor.
- V0.6D interactions, AI, UI, settings, VOIP, debugging.
- V0.7 replication, latency, collision, profiling and documentation.

Proposed Unreal movement defaults: 180 cm height, 34 cm radius, 80 kg mass, crouch half-height 55 cm, custom prone collision; walk 150, run 300, sprint 550, crouch 130, prone 60 cm/s; acceleration 600, braking 800, friction 8, jump 350, air control .15, step 35 cm, slope 40 degrees, backward factor .65, strafe .85. These are design values, not the browser implementation's current tuning.

## 3. Current browser layout and architecture

Three tabs:
1. Training (Movement, default): shared real-coordinate gym; simultaneous first-person and rear/front live views, independent Medical dummy with optional pose mirroring; keyboard/mouse capture, equipment selection and animation clip buttons, obstacle controls and status, health doll.
2. Medical: existing interactive survival/health simulator with its mannequin, forest view, armor, impacts, supplies, developer tests.
3. Field guide (Documentation): expandable sections and reference tables. Keep the player animation visible in its workspace instead of hiding it inside documentation.

`switchPage` re-parents `sharedFps` and `sharedModel` into movement/medical mounts. Movement controls `runnerActor`. The range dummy and Medical tab use `patientActor`. Each actor owns its health, armor, equipment, motion, time, treatment and events. `enterActor` changes the active tab context and `withPatient` temporarily binds synchronous Medical calls, restoring the previous context in `finally`. Keep course position, camera and keyboard input on the player. Preserve DOM IDs referenced by code. The script initializes state, reset(), switches to movement, and runs requestAnimationFrame(frame). The training page has no build step, installed game engine, networked multiplayer or server in the current prototype.

Key code:
- `S`: simulation and health state; `A`: armor state; `K`: control/animation/equipment state; `G`: world position and gym state; `motion`, `phase`, `travel`: animation.
- `frame`, `kFrame`, `advanceVisual`, `updateMotion`, `render`, `kUI`, `reset`.
- `characterRig`, `normalRig`, `climbRig`, `blendRig`, `solveChain`, `footTrack`, `contactCycle`, `bodyMesh`: procedural skeleton and joint constraints. Rig +X is anatomical left; player +X is right; `playerToRig(x)=-x`. Do not accidentally mirror controls.
- `gymLocal` converts local rig points to world coordinates; `gymCamera`, `gymViewPoint`, `gymWorldMesh`, `gymTriangles`, `gymGL`, `gymDrawView`, `gymRender`: shared geometry and perspective. WebGL depth buffer with 2D fallback. First and third views must render the same state, not run separate simulations.
- `gymSolid`, `gymRecoverOverlap`, `gymMove`, `gymSupport`, `gymGravity`, `startJump`, `advanceJump`, `wallEdge`, `closestWallEdge`, `holdSpace`, `gymNearWall`, `gymBeginTraversal`, `gymTraversalPosition`, `gymEndTraversal`, `gymCancelTraversal`.
- `previewGrip`, `previewPropPose`, `changePose`, `armProjector`, `wallFold` and `looseMesh` drive the same prop and timed actions across both views. `advanceEquipment` changes state once per animation frame.
- `gymSpawnTrail` resolves contact even when trails are hidden. `mirrorSpace` and `mirrorContact` map the camera ray into the same target mesh displayed by `mannequinFrame`. `applyDummyContact` passes hits to `impact` inside the Medical context. Only the patient can receive an impact. `labRound` reads the Medical controls and supplies both visual previews.
- `kEnable`, `kDown`, `kUp`, `kPlay`, `kPreview`, `setHeldEquipment`: input and action states.
- `gymMouseCapture` / `gymReleaseMouse`: native browser pointer lock, not system-wide mouse control.

## 4. Current control contract

| Control | Behavior |
|---|---|
| WASD | Directional movement relative to camera heading |
| Mouse | Look around. Click a camera or Capture mouse to capture the pointer. Standing and crouched turns alternate planted feet. Prone turns use the knees and forearms |
| Esc | Release capture and open settings |
| Caps Lock | Toggle sprint |
| Double tap W and hold | Sprint while held; release W ends temporary sprint |
| Shift | Toggle crouch. Slide when sprinting. A side step in progress keeps its reach, planted feet and aim while changing height |
| Z | Toggle prone, quick drop from an active sprint (~.28 s vs ~1.04 s). Continues crawling with directional input and clears sprint. |
| Space tap | Jump 0.60 m above the current surface. Release to launch if no traversal has begun. Jump shots have additional spread, including ADS, until grounded |
| Hold Space | Approach any clear face of an obstacle. Vault a low barrier or climb onto a higher wall. A lane shortcut enables W + Space without pointer capture |
| Sprint + W + hold Space near obstacle | Faster sprint-assisted traversal |
| Q/E | Lean left/right (player perspective) |
| Alt+Q/E | Slow lean including prone |
| Alt+A/D | Standing or crouched lunge, prone side peek. The movement root stays fixed |
| Prone+Q/E+Space | Dodge left/right |
| MMB | Freelook on the ground. During an equipped slide it fires in the current mode. While climbing with the preview equipped, hold MMB to aim independently without zoom |
| MMB + RMB | Independent point pose, with LMB as the separate trigger |
| Alt+MMB | Independent point preview |
| C / J | Cycle the camera / expand or shrink the selected view |
| 1–4 | AK, M4A1, Glock 19X and empty hands |
| RMB | Hold aim, release to lower. In Movement an empty-handed draw requires a collected slot. Sprinting forces a braking interval and a slower raise. A held direction must be pressed again to move while aimed |
| LMB | Fire in the lab. Only the Medical mannequin takes damage |
| R / double R | Exchange for a compatible spare in rig or pockets. Double R drops the outgoing magazine. Optional automatic exchange uses the same inventory |
| B | Cycle Single, Burst, Auto and Safe on rifles, or Semi and Safe on the Glock. The on-screen buttons use the same state |
| MB4 / MB5 | Select a training throwable, hold LMB and release to throw |
| H | Change hands while standing, crouched, prone, stepping, aiming or climbing. Changes requested during a reload wait for the animation to end |
| Tab | Open or close the session backpack in Movement or Medical. Escape cancels a drag, dismisses menus, or closes the pack |
| F | Interact with stations, collect a bundle or recover a dropped magazine |
| T / V / X | Inspect / melee / quick melee, provisional bindings |

Keep Caps Lock and double W for sprint. Browsers reserve Ctrl+W for closing a tab. C keeps both views visible. Standing and crouched lunges use the original planted-foot sequence. The prone peek uses a separate elbow and shoulder shift. Both actions return through neutral on direction changes and are unavailable on a ledge, during traversal or while falling.

## 5. Movement, camera and animation requirements

- Full-body shared rig, empty hands by default; separate unarmed/AK preview banks. Keep relaxed arms when unarmed; armed carry, aim, walk/crouch/prone variants. Equipment is a visual placeholder.
- First-person and third-person exist simultaneously and follow the same world position, stance, motion and health state. Preserve the light camera/crosshair tilt effect, but keep the visual reticle centered and independent of the legacy overlay. The user reported missing scope multiple times; V0.20.7 added an independent HTML/CSS sight ring (`gymReticle`, `gymHipMark`, `gymScopeMark`) with explicit stacking. Verify on a real browser, not just opacity in mocks.
- V0.23.0 uses solid 3D geometry in the Movement prop for both cameras. No sight picture, sprite or magnifier is layered on the screen. The empty gymScopeMark element is a transition hook. Verify the projected model vertices and the rendered view. The Medical observation overlay stays separate.
- Pointer Lock: click game viewport or capture button, Escape releases. Keyboard/mouse state clears on release/blur. Do not trap the user. Picking a lane arms only the keyboard. Mouse movement is ignored until the player clicks a camera or Capture mouse. That first left click should not fire.
- Walking must not glide. V0.20.7 measures actual `G.walkDist`, `walkDX`, `walkDZ`, `walkSpeed`, `gaitLength`; phase advances according to actual distance, stops when blocked, directional contact track uses real displacement. V0.21.0 stores feet in G.contacts, updates planted positions once per tick in updatePlants and tracks support hands in G.palms while crawling. Reset contacts on teleports or pose changes. Keep gait, heel-to-toe contact, step cadence, sprint lean, limping weight shift, crawling arm pulls and sitting transitions.
- V0.22.1 computes locomotion with `action(false)` in Movement. Timed actions, reloads and aiming cannot replace the underlying gait. The first swing starts at the existing foot position. `advancePivot` stores two world headings, moves the turn-side foot first and follows with the other. `leavePivot` hands contacts to the walking gait. `advanceProneTurn` and `proneBrace` provide separate low turns. The view follows input immediately. The free-look and middle/right gestures keep the body heading.
- V0.22.4 integrates horizontal world velocity before checking each collision axis. Keep ground contacts tied to actual distance. W release includes brief coasting. Step, lane change, focus loss and traversal clear stale velocity. A slide carries speed through a low, asymmetric pose. Sprint aim first stops the runner, lowers the carried prop and eases into the sight. Camera yaw and pitch have no inertia.
- `stepIntent` keeps Shift from starting a slide during a lunge. `K.stepWidth` locks the committed reach until the leading foot returns. Keep the same preview when changing height or reloading.
- Q/E anatomical direction was corrected; retain mapping. Slow lean and lateral lunge are distinct.
- V0.20.8 lunge baseline: Alt+A loads left leg, right leg straightens/extends, opposite foot stays fixed; Alt+D mirrors. Stage weight transfer, lift lead foot, reach, plant, lower hips, hold; reverse smoothly on release, return through neutral before changing sides. Actual body root remains stationary. Standing: 0.65 m extra lead-foot reach, 0.19 m extra hip drop; crouching: 0.77 m reach, 0.10 m drop. Timings entry 1.05 s, return .95 s. Lead knee roughly 104–105 degrees standing and 69 crouched, opposite knee 162/151 degrees. Eight simulated standing/crouching, left/right, armed/unarmed cases had zero measured opposite ankle drift. The lunge should deepen the side knee bend with the other leg extending without moving its foot.
- First person projects the common upper arms, shoulder caps, forearms, hands and prop into a near field, separate from the scene camera. `guardEye` and `wallFold` protect the view on close approaches. Check both views when changing these transforms. Extreme pitch, diagonal approaches and transitions can still expose cosmetic intersections.
- The dummy stands independently by default. Mirror pose copies animation only. Preserve dummy armor, injuries, limb visibility and wall occlusion when mirroring. Surface marks share identifiers between the range and Medical. Hidden trails suppress only the visual effect. The health map belongs to the dummy. The Movement HUD and input remain on the player even if the dummy falls.

## 6. Shared gym and traversal

Current gym: Ridge 06, a 20 m x 20 m alpine training yard. Peripheral buildings and the distant forest are scenery outside the playable course. Player spawns (X=0, Y=0, Z=-5.2), yaw forward +Z. The four obstacles below coexist at startup. The standard wall stays at the origin. Lane shortcuts move the player to a clear approach. Generate and Remove operate on the selected lane. Restore four obstacles resets the course. Obstacles stay at fixed world positions. Camera and geometry use shared coordinates. Gym movement uses normalized directions and browser tuning walk 2.1 m/s, sprint 4.2, crouch 1.25, prone .65 before health modifiers. Current base collision radius .42 m, prone .63; movement substeps <= .035 m. Gym boundary 9.5 m; collision includes pillars. These are prototype values. Lane selection focuses the viewport for immediate keyboard input. Hold W + Space on the approach. Release W as the climb starts to stay on top.

The WebGL path caches static geometry, a panoramic mountain backdrop and a course batch per context. The course key must include all transforms and obstacle types. Both cameras use the same rig and geometry. Canvas 2D is the compatibility renderer. Mesh accessories have no additional hit regions. The dummy has a pale segmented shell with orange joint bands, the player wears a green pack and layered clothing.

| Obstacle | Height | Width | Depth | Behavior | Normal duration |
|---|---:|---:|---:|---|---:|
| Low barrier | .48 m | 1.48 m | .45 m | Vault through to far side | 1.25 s |
| Standard wall | .95 m | 1.85 m | .72 m | Climb onto top | 2.30 s |
| Tall wall | 1.45 m | 2.00 m | .90 m | Climb onto top | 2.90 s |
| Wide platform | 1.15 m | 2.35 m | 1.65 m | Climb onto top | 2.30 s |

Traversal must require proximity, facing the wall, valid stance and at least one usable arm for a climb. A low vault still requires both arms. Equipped climbs use a single support arm. Sprint-assisted climb time factor .72 (standard ~1.66 s), vault .88 s. Climbing is not automatic crossing: stand on top after completion with correct Y; idle or move on surface; W (or any direction) beyond an edge triggers gravity and fall to ground. Gravity 9.81 m/s² in prototype. Low vault differs and lands beyond obstacle. Generate/remove disabled while elevated or climbing; reset position is available even during traversal. Prevent traversal pose from being interrupted by incompatible timed clips.

V0.22.1 tests the closest reachable face each frame after holding Space for 0.24 s. Maximum approach gap is 1.12 m, measured from the player center to the actual wall surface. The facing check, obstacle-local coordinates, clear vault exit and span are shared by the prompt and traversal. The hands support the climb before the leading knee comes over the lip. The final stance uses the actual top height. Short jumps move `G.y` along a gravity arc and can start or finish on a ledge.

V0.20.4 fixed collision trapping via nearest valid overlap recovery (including stance radius change and falling off edges). Check overlap after gravity and before movement, without moving walls. V0.20.7 blends climb entry and exit rig, interpolates starting position and yaw, and avoids initial teleport. This is not a physics engine: full mesh penetration, root/feet alignment and climb pose continuity still require visual verification. Need natural takeoff/hand reach/pull/foot placement/stand/drop. Don't remove wall-top behavior to simplify.

## 7. Fictional equipment and version history

All three props require collection. V0.24.0 adds two more stylized models and independently selectable sights. The Medical patient stays separate.

The browser build includes simplified polygon props, separate animation banks, hip and open-sight overlays, mode buttons, ammo and progress readouts, timed reloads, optional auto reload and a short-lived effect using the Medical round profile. Quick reload stages a visual drop, then commits it as a recoverable item when the exchange finishes. Switching slots or pages cannot credit a cancelled reload. Auto reload transfers a matching spare after its animation and requires a fresh press to resume. Impacts can incapacitate only the mannequin. Reset dummy in Movement keeps its armor configuration and leaves player position, action and controls intact. Medical reset restores a default patient. The Movement reset restarts the full exercise. All values are fictional game parameters.

MMB + RMB in One-hand hip mode is a separate hip pose. `K.oneHand` is the input intent, `K.oneBlend` animates the pose, and `K.lx` / `K.ly` turn the head. The initial visual kick is 2.85 times the two-hand value and settles more slowly. Free look, Alt+MMB, RMB alone, the four mode buttons and the animation previews remain available. The one-hand preview button can demonstrate the pose without capturing a pointer.

V0.22.2 adds a damped response to the first-person view during ADS. It never rewrites the input angles. The hand preference belongs to the runner. `handedRig` blends the solved arm targets over 0.34 seconds, and transfers the support hand first when climbing. A crouched head is about 1.18 m high when at rest.

V0.22.3 uses a unique ID and visible serial for each game magazine. `K.ammo` reads the mounted magazine on each equipment slot. `finishExchange` atomically trades the reserved spare for the old magazine or creates a persistent ground item. The transient `G.loose` visuals can expire independently of `G.dropped`. A valid spare in the rig or pockets is required, even for automatic exchange. Use Tab to stow the current magazine, choose an individual spare, or move training rounds between a stack and a magazine. Filling and emptying run over time and can stop partway. Range purchases debit the movement session balance.

The airborne indicator uses the same projection as the camera. Both game orbs use shared inventory, arm animation and scene contacts.

## 8. Medical and survival system (do not regress)

Tab opens the shared inventory. Gear and Health are two views of the same pack. Medical opens on Health. Nine selectable regions track the same patient vitals, loss and issues as the lab. Drop a compatible stack on a region or select the region and use the item. Rejected drops preserve inventory. No external images or services are required.

The user clarified in V0.22.1 that every injury and treatment belongs to the Medical mannequin. This supersedes V0.22.0's shared health model. The original Medical rules below still apply to that mannequin.

V0.22.2 uses a fixed-step articulated mannequin fall. `recordImpact` carries the simulated impact direction and strength (base damage + half penetration) together with residual motion. `advanceFall` solves joint constraints and contact with the floor and obstacles. Revive dummy preserves current armor durability, credits and session inventory. The earlier Reset dummy action remains available.

The Tab dialog holds four containers and the original four equipment shortcuts. All supplies must now be acquired in the scene. Drag between containers, rotate with R, Ctrl+click to transfer, Ctrl+drag or Split to separate a stack, and drop matching medical stacks together to combine up to four. A right-click menu and touch buttons are also available. Medical resupply debits the dummy only after finding room. Packed treatment reserves a stack by ID, spends one item on completion and releases it on cancellation or death. Medical direct purchases retain their original price. Full Reset or a page reload restores starting supplies. Closing the dialog can re-enable the keyboard but never requests pointer lock.

Global HP represents blood/systemic health (0–100), independent limb integrity and trauma. Regions: head 25, thorax 85, abdomen 70, arms 60 each, thighs 40 each, calves 25 each. Global/head/thorax zero fatal. Critical lock below 25%; extra damage to blacked extremity may permanently remove it; thigh loss removes calf. Excess damage distributes across surviving regions. Missing limbs persist during raid and may force crawling/assistance. Health/trauma/pain/swelling determine movement/handling. Health doll colors by HP; mannequin materials stay unchanged. Blood loss also reduces limb integrity, awareness, oxygen and shock. Black abdomen adds 20 HP/min systemic drain plus hunger/thirst; empty food/water add drain.

Wounds: unique independent records, active/closed, age, protection/swelling. Light 24 HP/min; heavy initially 150, increases 5 HP/min per elapsed second up to 270. Stacks; one treatment closes one wound. Heavy 20% swelling roll after 20 min if unprotected; swelling blocks local regeneration and impairs function. Splash protects/clears swelling, antibiotics clear it. Wound particles/markers on exact mesh surfaces; debug age/force swelling. Closed history retained.

Two fracture levels: fractured and broken. Splint 350 CR / 5 seconds per use, treats one level (broken needs two), region-targeted, does not restore HP or close wounds.

Healing: passive limb 1.5 HP/min, global 1.875 HP/min while seated/resting; no active bleed. Battle Enhancer 3 limb and 3.75 global HP/min, 300s, 500 CR, 3s use, nonstacking. Swelling and critical lock block ordinary local regeneration. Food .18/water .24 per restored point. Bloodpack 2500 CR, seated, no active bleed, 30s at 2 HP/s up to 60, then 90s assisted recovery; assisted limb 72 HP/min, global 30 under existing conditions, unlock at 25%; assisted takes precedence. Only food/water/painkiller/cigarette concurrent; movement or unsafe state interrupts. Supplies deduct CR on start, capability/region/wound restrictions, confusion/dizziness affect timing, cancellation no refund.

Armor: helmet, 3 independent front and 3 independent rear chest plates, front/rear abdomen, side/shoulder/foot guards; fictional tiers, max/current durability, on/off, weight. T1 white through T4 black; thickness follows max durability; zero durability removes worn protection, geometry and weight. Existing abstract impact-test UI, rotatable cartridge, surface marker and effects. Preserve test behavior rather than treating it as real-world ballistic guidance.

Mental/metabolic effects: fear, dizziness, confusion, clarity, composure, fatigue, awareness, shock, oxygen, food/water, pain suppression, temporary bonuses. Effect icons/hover text, ADS transition, sway/blur/red vignette, blackout/death. Helmet rare ricochet event and subsequent overdrive/blackout are fictional mechanics. Existing medical scope stays independent of movement scope. Team assistance, carry, extract, event/wound/treatment histories. Economy 5000 CR, infinite PTS, extraction +500 CR, IS consumed = 100−global HP. Simulation 1x/5x/20x/60x, pause, reset, +5s. Developer tools light/heavy bleed, fractures, blackout, age wound/force swelling, rare/positive/negative effects, global HP and region max.

Seven baseline regression checks:
1. Closed wound has no bleed rate.
2. Two fresh heavy bleeds total 300 HP/min.
3. Separate front/rear equipment.
4. Bloodpack requires seated state.
5. Only authorized concurrent item.
6. Unique wound identifiers.
7. Armor bounds.

## 9. Recent version history and verified state

- V0.18.14 gait and posture work; V0.18.15 splint.
- V0.19.1 three workspace tabs; V0.19.2 unarmed/AK clip banks and directional poses; V0.19.3 step peeks and wall animations; V0.19.4 staged planted-foot peek; V0.19.5 generate/remove wall and traversal gate; V0.19.6 corrected left/right lean.
- V0.20.0 actual shared-coordinate gym and camera switch.
- V0.20.1 simultaneous first/third cameras, pointer lock, WebGL depth buffering, wall/pillar collision and default climbable wall.
- V0.20.2 four obstacle types, wall-top standing, walk-off gravity, sprint traversal.
- V0.20.3 raised AK pose and cosmetic shot trails.
- V0.20.4 overlap recovery; 12 directional descent tests passed.
- V0.20.5 Caps Lock and double-W sprint, Ctrl unbound.
- V0.20.6 restored SVG sight overlay; user still could not see scope.
- V0.20.7 separate centered CSS scope/crosshair; keep tilt; actual-distance gait, climb blends, partial visual AK clipping workaround.
- V0.20.8 deeper mirrored lateral lunge, eight planted-foot tests passed.
- V0.21.0 unified scope controls, quick prone, distance-driven foot and hand contacts, front observer and mirror mannequin. The mirror begins 3.5 m ahead, faces the player at placement, copies the posed mesh and equipment at a fixed location, and has no separate AI, physics or health. Place ahead checks for a clear path. Front view hides the wall and mirror to keep the player visible. The rear camera shows the scene.
- V0.22.0 restores prone Alt+A/D, adds the joint middle/right gesture, visible shoulders, timed magazine changes, mode controls and shared Medical impacts. The scope uses the camera center. Hip spread responds to movement, posture, handling and recent recoil. Four fixed test lanes share collision, contact and rendering geometry. Single-surface wall caps and a gradual edge departure replace overlapping faces and abrupt sideways recovery.
- V0.22.1 separates the Medical patient, preserves gait through reloads and Shift through side steps, animates turns in place, increases jump height and fixes keyboard focus and approach detection for all four lanes.
- V0.22.2 adds H hand changes, single-support climbing and MMB pointing, a 0.60 m jump, lower crouch, visible scoped view response, articulated falls, revival and the Tab medical inventory.
- V0.22.3 adds persistent session magazines, loose training rounds, recoverable drops, jump fire with visible dispersion and two inventory-backed throwable types with high and low animations.
- V0.22.4 adds momentum, sprint braking, slide firing, configurable quick throws, timed bouncing orbs, a reduced flash option, a centered open sight and a nine-region Health page.
- V0.23.0 adds the Ridge 06 yard, articulated player equipment and dummy styling, solid 3D visual markers, and a prepare-only MMB then RMB shortcut. N remains the independent quick throw.
- V0.23.1 separates preparation from release. Right holds the ready animation, the throwing arm follows the view and left release launches the selected item. The last movement controls the power.
- V0.23.2 changes manual release to RMB and adds MMB + RMB + G to use the left hand for this item. This supersedes the V0.23.1 left-button release. Quick throw and touch inputs are independent.

V0.21.0 baseline verification. Local Chromium verification used WebGL and forced Canvas 2D fallback. Tested right-click capture and release, camera cycling, narrow-screen reticle center, both sprint methods, eight planted-foot cases, mannequin visibility and placement, wall climb and seven built-in regression checks. Desktop WebGL screenshots were inspected. Check GitHub Pages separately before claiming the public site is current.

V0.22.0 local verification used isolated headless Edge, WebGL and forced Canvas 2D. Checked 12 lunge/peek combinations, 12 stance and mouse chord orders, 16 obstacle approaches, 12 descents, mode and reload states, interruption, occlusion, shared health and armor, restart, all seven Medical checks, both sprint bindings and camera switching. Nine viewport widths from 360 to 1440 px kept the sight centered. Inspected rendered views and exercised the running animation loop as well as deterministic frame steps. Tests used synthetic input with pointer lock disabled. Physical mouse feel and real capture remain separate manual checks. Verify Pages against the published blob after pushing.

V0.22.1 verification used an isolated browser with synthetic events and pointer capture disabled. Compared 54 gait/reload runs to their no-reload counterparts and exercised 40 Shift/lunge combinations. Covered 36 standing or crouched turns, 18 prone turns, repeated rapid turns, 18 starts, both mouse-button orders, dummy injury, collapse, treatment, selective reset and all seven Medical checks. Entered each lane from its button and used W + Space. Sampled 48 face and edge positions, 96 angled approaches on rotated obstacles, 36 jumps on top and 36 jumps off. The jump apex was approximately 0.45 m at 30, 60 and 120 simulated frames/s. Sampled hands, knee clearance and foot height at 100 points per front/side traversal. These are joint samples, not an exhaustive mesh collision check. Real pointer capture and physical mouse feel still need player feedback.

V0.22.2 local tests used isolated headless Edge with pointer lock disabled. Covered hand changes across eight poses, three climbing lanes, quick reversals and both reload animations. Compared 24 fall cases, all eleven packed treatments and their effects, cancellation/death, stack operations, rotation, placement, full containers and spending. Rechecked movement, input, Medical, 96 approach combinations and nine responsive widths. Controlled input does not verify physical mouse feel.

V0.22.3 was exercised in isolated Edge. Checks included conservation across transfers and partial fills, cancellation, drops after visual cleanup and tab changes, incompatible and empty spares, 24 jump cases across modes and aiming, and 24 throw combinations across both hands, types, arcs and three simulation rates. Cover, effect expiry, dummy revival and the earlier Medical, movement and fallback regressions were checked with pointer lock disabled.

V0.22.4 local verification used isolated headless Edge. Simulated 30, 60 and 120 Hz play checked stopping distance, sprint cancellation, sliding in four modes, 24 timed throw combinations, swipe speed and direction, both chord orders, cover, flash expiry and close dummy collapse. Browser checks included dragging treatments onto the map, all nine selectors and regressions for traversal, planted feet, reloads, stepping and magazine counts. The tests disabled OS pointer capture and fullscreen. Physical mouse side-button routing remains device-dependent.

V0.23.0 was verified locally in isolated Edge. The two cameras were checked for shared geometry and the projected center during standing, crouching, prone, leaning, jumping and hand changes. Movement tests used both press orders, stationary and moving release, cancel, keyboard quick throw and focus loss. Gameplay regression covered traversal, movement, revivals, inventory, timed pulses, Health, and nine responsive widths. Physical pointer lock and hardware button interception were not exercised.

V0.23.1 checks used isolated Edge for both release orders, early and unprepared clicks, side buttons, touch cancel, G cancel, short or delayed presses, the separate N action, closing speed, arm follow-through, fixed release heading, and delayed game effects. Real mouse capture was disabled.

V0.23.2 checks in isolated Edge covered both hand preferences, handoff before and after ready, 30/60/120 Hz input, both items, empty hands, equipped preview, early release, left click isolation, cancellation, stock counts, camera direction and closing speed. First person and front view showed the same item in the left glove. Desktop pointer lock was disabled.

## 10. How to continue safely

1. Inspect main's current index.html and latest branch head. The Fogline reference branch stays unchanged. Maintain the public edition in the main branch only.
2. Identify the exact affected state/functions; prefer small, bounded changes. Preserve medical and docs separation, both views, wall persistence, browser-safe bindings and visual reference features.
3. Update version labels and in-site documentation when behavior changes; keep this handoff up to date. Don't add fake completed features.
4. Parse the script with a JS syntax check, run regression checks and targeted deterministic tests. For visuals, use real browser screenshots/video or manual input tests when accessible; if unavailable, explicitly disclose that.
5. Commit only to main, with specific message. Check deployment status separately; if Pages publishes the wrong branch, explain how to select main / root. Never move or delete the Fogline reference branch.
6. Report changes, tests, remaining issues and link. Avoid claims that a simulated test is proof of visual quality.

Remaining visual checks include abrupt input changes on uneven frame rates, extreme camera angles, transitions on ledges and cosmetic clipping. Full Unreal implementation and detailed visual equipment and attachment systems remain planned.
