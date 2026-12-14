# Agent handoff — Player Framework / Survival Lab

Snapshot: V0.20.8, 2026-12-13. This is a handoff for a coding model continuing the original project, not a proposal to start over. Read the current source before changing anything.

## 1. Repository and non-negotiable boundaries

- Repository: https://github.com/COOKIES114/game-concepts-
- Original website: https://cookies114.github.io/game-concepts-/
- Work on `main` only. Current application is `index.html`, a standalone HTML/CSS/JavaScript prototype. At this snapshot the V0.20.8 code commit is `5eaac0b09604c01de2c84f7ceb8d7735a5ec3d79`; index.html blob is `dc31d4b939bc23768138e007c86ffdb6c4980c8f`.
- **Preserve `feature/fogline-extraction` indefinitely.** It is the friend's separate project and the user wants to consult it as a reference. Do not merge, reset, delete, rename, overwrite or redeploy that branch without explicit instructions. Its observed head was `c17fc6a9be9a9568e5acfbead457c55ce4af1984`; its implementation lives in `fogline/` (HTML, JS modules, CSS, vendor, tests, original source). Read it if useful; selectively adapt ideas to main only. A separate Fogline website/repository was discussed but not created.
- GitHub Pages should publish main / root for the original URL. Pages previously returned 404 and a successful deployment was later observed on the Fogline branch; main's source was intact. Do not claim Pages settings have changed or deployment succeeded without checking. The previous GitHub connector could not configure Pages or create a repo.
- User prefers implementation and testing over advice alone. Keep the existing site and all medical functionality; no gratuitous rewrites, deletions or silent changes of bindings. Report exact version, changed behavior, tests and limitations. Never claim live visual verification if only running mocked JavaScript.
- All medical, injury, armor and weapon mechanics here are fictional gameplay parameters; this project is a visual game prototype, not a real medical, ballistic or weapons training system.

## 2. Project goal and development roadmap

Build a reusable Unreal player framework first, before committing to the final extraction game or maps. Blueprint-first, use C++ custom nodes when necessary. The browser lab is a rapidly editable proof of concept, not Unreal itself.

Desired Unreal architecture: BP_PlayerCharacter / shared player and AI base, modular movement, vitals, equipment, inventory, animation, interaction and replication components; BP_Weapon_AK_Test as the single starter visual weapon. PlayerState holds session/player data; Controller owns possession/input; Character is replaceable. Authoritative backend/dedicated server, two-client testing from the outset. Git LFS for binary assets. Test AI and terrain/obstacle gym before level production.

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
1. Movement (default): shared real-coordinate gym; simultaneous first-person and third-person live views; keyboard/mouse capture, equipment selection and animation clip buttons, obstacle controls and status, health doll.
2. Medical: existing interactive survival/health simulator with its mannequin, forest view, armor, impacts, supplies, developer tests.
3. Documentation: expandable sections and reference tables. Keep the player animation visible in its workspace instead of hiding it inside documentation.

`switchPage` re-parents `sharedFps` and `sharedModel` into movement/medical mounts. Medical and movement share simulation/rig state. Preserve DOM IDs referenced by code. The script initializes state, reset(), switches to movement, and runs requestAnimationFrame(frame). There is no build step, installed game engine, networked multiplayer or server in the current prototype.

Key code:
- `S`: simulation and health state; `A`: armor state; `K`: control/animation/equipment state; `G`: world position and gym state; `motion`, `phase`, `travel`: animation.
- `frame`, `kFrame`, `advanceVisual`, `updateMotion`, `render`, `kUI`, `reset`.
- `characterRig`, `normalRig`, `climbRig`, `blendRig`, `solveChain`, `footTrack`, `contactCycle`, `bodyMesh`: procedural skeleton and joint constraints. Rig +X is anatomical left; player +X is right; `playerToRig(x)=-x`. Do not accidentally mirror controls.
- `gymLocal` converts local rig points to world coordinates; `gymCamera`, `gymViewPoint`, `gymWorldMesh`, `gymTriangles`, `gymGL`, `gymDrawView`, `gymRender`: shared geometry and perspective. WebGL depth buffer with 2D fallback. First and third views must render the same state, not run separate simulations.
- `gymSolid`, `gymRecoverOverlap`, `gymMove`, `gymSupport`, `gymGravity`, `gymNearWall`, `gymBeginTraversal`, `gymTraversalPosition`, `gymEndTraversal`, `gymCancelTraversal`.
- `previewGrip`, `previewPropPose`, `gymSpawnTrail`, `gymTrailMesh`: cosmetic AK pose/effect.
- `kEnable`, `kDown`, `kUp`, `kPlay`, `kPreview`, `setHeldEquipment`: input and action states.
- `gymMouseCapture` / `gymReleaseMouse`: native browser pointer lock, not system-wide mouse control.

## 4. Current control contract

| Control | Behavior |
|---|---|
| WASD | Directional movement relative to camera heading |
| Mouse | Look around; click game window or Capture mouse to capture pointer |
| Esc | Release capture and open settings |
| Caps Lock | Toggle sprint |
| Double tap W and hold | Sprint while held; release W ends temporary sprint |
| Shift | Toggle crouch; slide while sprinting |
| Z | Toggle prone |
| Space tap | Jump animation |
| Hold Space near obstacle | Vault low barrier or climb higher obstacle |
| Sprint + W + hold Space near obstacle | Faster sprint-assisted traversal |
| Q/E | Lean left/right (player perspective) |
| Alt+Q/E | Slow lean including prone |
| Alt+A/D | Lateral lunge left/right, no translation of world root |
| Prone+Q/E+Space | Dodge left/right |
| MMB | Freelook |
| Alt+MMB | Cosmetic independent one-handed pointing |
| C | Select camera focus; both live views remain visible |
| 1–4 | Equipment slot previews; fourth slot is empty hands |
| RMB | Hold aim; release to lower |
| LMB | Cosmetic fire |
| R / double R | Reload / quick reload preview |
| B | Single/burst/auto/safe cosmetic modes |
| G | Grenade preview |
| Tab | Backpack preview |
| F | Interact preview |
| T / V / X | Inspect / melee / quick melee, provisional bindings |

Original Ctrl sprint was deliberately replaced because browsers reserve Ctrl+W and close the tab. Never restore Ctrl sprint in browser without solving this at a platform level; a web page cannot reliably intercept it. Original prone+Alt+A/D step-peek was requested in early plans, but current V0.20.8 intentionally disables the new lunge while prone, falling, traversing or standing on a wall; prone-specific step/peek needs a separate animation if pursued. Don't misrepresent this as implemented. Documentation text may still be stale. C no longer hides either view.

## 5. Movement, camera and animation requirements

- Full-body shared rig, empty hands by default; separate unarmed/AK preview banks. Keep relaxed arms when unarmed; armed carry, aim, walk/crouch/prone variants. Equipment is a visual placeholder.
- First-person and third-person exist simultaneously and follow the same world position, stance, motion and health state. Preserve the light camera/crosshair tilt effect, but keep the visual reticle centered and independent of the legacy overlay. The user reported missing scope multiple times; V0.20.7 added an independent HTML/CSS sight ring (`gymReticle`, `gymHipMark`, `gymScopeMark`) with explicit stacking. Verify on a real browser, not just opacity in mocks.
- Pointer Lock: click game viewport or capture button, Escape releases. Keyboard/mouse state clears on release/blur. Do not trap the user.
- Walking must not glide. V0.20.7 measures actual `G.walkDist`, `walkDX`, `walkDZ`, `walkSpeed`, `gaitLength`; phase advances according to actual distance, stops when blocked, directional contact track uses real displacement. Still lacks persistent world-space planted-foot IK during general walking; solve as a future visual animation task. Keep gait, heel-to-toe contact, step cadence, sprint lean, limping weight shift, crawling arm pulls and sitting transitions.
- Q/E anatomical direction was corrected; retain mapping. Slow lean and lateral lunge are distinct.
- V0.20.8 latest lunge: Alt+A loads left leg, right leg straightens/extends, opposite foot stays fixed; Alt+D mirrors. Stage weight transfer, lift lead foot, reach, plant, lower hips, hold; reverse smoothly on release, return through neutral before changing sides. Actual body root remains stationary. Standing: 0.65 m extra lead-foot reach, 0.19 m extra hip drop; crouching: 0.77 m reach, 0.10 m drop. Timings entry 1.05 s, return .95 s. Lead knee roughly 104–105 degrees standing and 69 crouched, opposite knee 162/151 degrees. Eight simulated standing/crouching, left/right, armed/unarmed cases had zero measured opposite ankle drift. User's latest requirement: deepen the side knee bend with the other leg extending without moving its foot.
- Scope and AK visual clipping complaints remain high priority. Current close-wall workaround hides AK on direct approach; replace with a natural cosmetic transition when doing visual polish. Existing simplified prop may intersect hands/torso or appear disconnected. Do not promise physical correctness; verify pictures/motion in a browser. Current shot trails are temporary cosmetic streaks only, visible in both cameras, not projectiles or damage/ballistics.

## 6. Shared gym and traversal

Current gym: 20 m x 20 m, tiled floor, boundary rails and four corner pillars. Player spawns (X=0, Y=0, Z=-3), yaw forward +Z. A standard wall is already present at world (0,0). Generate wall places selected obstacle 2.5 m ahead; wall stays at fixed world coordinates; remove and face wall buttons. It must not follow the player. Camera and geometry use shared coordinates. Gym movement uses normalized directions and browser tuning walk 2.1 m/s, sprint 4.2, crouch 1.25, prone .65 before health modifiers. Current base collision radius .42 m, prone .63; movement substeps <= .035 m. Gym boundary 9.5 m; collision includes pillars. These are prototype values.

| Obstacle | Height | Width | Depth | Behavior | Normal duration |
|---|---:|---:|---:|---|---:|
| Low barrier | .48 m | 1.48 m | .45 m | Vault through to far side | 1.25 s |
| Standard wall | .95 m | 1.85 m | .72 m | Climb onto top | 2.30 s |
| Tall wall | 1.45 m | 2.00 m | .90 m | Climb onto top | 2.90 s |
| Wide platform | 1.15 m | 2.35 m | 1.65 m | Climb onto top | 2.30 s |

Traversal must require proximity, facing the wall, valid stance and both arms. Sprint-assisted climb time factor .72 (standard ~1.66 s), vault .88 s. Climbing is not automatic crossing: stand on top after completion with correct Y; idle or move on surface; W (or any direction) beyond an edge triggers gravity and fall to ground. Gravity 9.81 m/s² in prototype. Low vault differs and lands beyond obstacle. Generate/remove disabled while elevated or climbing; reset position is available even during traversal. Prevent traversal pose from being interrupted by incompatible timed clips.

V0.20.4 fixed collision trapping via nearest valid overlap recovery (including stance radius change and falling off edges). Check overlap after gravity and before movement, without moving walls. V0.20.7 blends climb entry and exit rig, interpolates starting position and yaw, and avoids initial teleport. This is not a physics engine: full mesh penetration, root/feet alignment and climb pose continuity still require visual verification. Need natural takeoff/hand reach/pull/foot placement/stand/drop. Don't remove wall-top behavior to simplify.

## 7. Fictional AK visual/equipment feature scope

User wants a single AK as the starter for all their planned weapon animations, not multiple distinct weapon assets yet. Preserve original input contract above. Planned visual/gameplay abstraction includes equip/unequip, ready/aim transitions, reload and quick reload, inspect, mode selection, one-handed pointing and freelook, melee/quick melee, grenade animation (pin/throw), tactical-device and attachment UI/animation, inventory and interaction previews. Earlier planning also mentioned empty reload, ammo/chamber check animations, durability/malfunction presentation, audio and locomotion overlays as future placeholders; not verified as complete. The full attachment system and weapon animation bank remain unfinished. T/V/X provisional, don't invent user-approved bindings.

Current implementation has AK/empty hands simplified polygon props, separate animation banks, aim overlay, cosmetic ammo counters and modes, timed reload, cosmetic shot streaks (~.42 s), equip/inspect/other timed previews. No functional real-world weapon model or ballistic simulation. Keep work within fictional visual animation and interface scope. Do not describe this as a complete weapon system.

## 8. Medical and survival system (do not regress)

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

Current source and commit were verified on main; actual deployment and visual quality of V0.20.8 were not verified. Mocked JS tests do not prove WebGL, browser pointer lock, CSS stacking, full collision or animation quality. Built-in Documentation tab still includes older statements such as preview-only traversal and prone lunge; reconcile with actual code, do not undo later implementation to match stale prose. Latest user request before this handoff was the lateral lunge; it is implemented and committed, pending user visual review.

## 10. How to continue safely

1. Inspect main's current index.html and latest branch head. Read Fogline only when needed for reference; leave it unchanged.
2. Identify the exact affected state/functions; prefer small, bounded changes. Preserve medical and docs separation, both views, wall persistence, browser-safe bindings and visual reference features.
3. Update version labels and in-site documentation when behavior changes; keep this handoff up to date. Don't add fake completed features.
4. Parse the script with a JS syntax check, run regression checks and targeted deterministic tests. For visuals, use real browser screenshots/video or manual input tests when accessible; if unavailable, explicitly disclose that.
5. Commit only to main, with specific message. Check deployment status separately; if Pages publishes the wrong branch, explain how to select main / root. Don't move or delete Fogline.
6. Report changes, tests, remaining issues and link. Avoid claims that a simulated test is proof of visual quality.

Recommended next visual verification: scope visibility and centered tilt in both narrow and wide viewport; mouse capture/escape; AK prop clipping in idle/aim/crouch/prone/near wall; general gait foot contact; climb entry and exit for each obstacle; lateral lunge with both sides standing/crouched armed/unarmed and release/reversal. Check planted ankle coordinates, actual root position, finite IK joints and collision recovery. Preserve medical checks.

Unresolved: user's earlier sentence “make a existing” was cut off and never clarified; don't guess what was meant. Full original Unreal implementation and detailed visual equipment/attachment system are planned, not delivered. This document summarizes verified source plus recovered prior design requirements; it is not a replacement for source code.
