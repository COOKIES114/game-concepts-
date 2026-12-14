"""Compile the live training page's character code into the offline raid.

Keep root/index.html independently playable. Only geometry and animation routines
are imported. No training controls, timers, storage, sound or scene are started.
The boundaries are named declarations, never offsets into a particular release.
"""
import re


def segment(source, start, stop):
    if source.count(start) != 1:
        raise ValueError(f"Expected one workbench anchor {start!r}")
    begin = source.index(start)
    return source[begin:source.index(stop, begin + len(start))].rstrip()


def performer(page, adapter):
    source = segment(page, "'use strict';const $=", "</script>")
    version = re.search(r"<title>Player Framework (V[\d.]+)", page)[1]

    def block(a, b):
        return segment(source, "\n"+a, "\n"+b).lstrip()

    def line(a):
        return segment(source, "\n"+a, "\n").strip()

    # Field equipment is drawn from the game's own models. Take the shared
    # wrist transforms and capture the pose instead of drawing the lab prop.
    body = block("function bodyMesh(", "function groundShade(")
    model = segment(body, "  const p=[],i=activeIndex(),scopeType=", "\n}")
    if "styleSuit" in model or "magShape" not in model:
        raise ValueError("Changed equipment geometry boundary")
    body = body.replace(model, "  m.mount=frame;")
    # The two fields below are literal blocks of the original Silver H shaders.
    shader = block("function silverGPU(", "function drawSilver(")
    vertex = segment(shader, "vec3 p=pos*.00001;", "vec3 world=origin+basis*p;")
    fragment = segment(shader, "vec3 n=normalize(axis);", "gl_FragColor=vec4(rgb,1.);")
    pieces = [
        line("const colors=[["),
        block("function face(", "function weighted("),
        line("function inGym("),
        block("const tau=2*Math.PI,", "const steps=Array.from("),
        block("function traversalDistance(", "function traversalAllowed("),
        block("function climbCarry(", "function climbWallMesh("),
        block("const playerToRig=", "function stepLabel("),
        block("function wallFold(", "function guardEye("),
        block("function proneSide(", "function sideStatus("),
        block("function advanceStep(", "function swapHand("),
        block("function advanceHands(", "function artProp("),
        block("function carryRig(", "function silverGPU("),
        line("const headCache="), line("const animeHeads="),
        block("function sculptHead(", "function bodyMesh("), body,
        block("const held=new Set(),", "function kPlay("),
        line("function loading("), line("function switching("), line("function pistol("),
        block("function equipStroke(", "$('heldEquipment').onchange"),
        block("function gymForward(", "function gymSolid("),
        block("function runCarry(", "function gymMove("),
        block("function canPoint(", "function setOneHand("),
        line("function gymLocal("),
        block("const stencilGlyphs=", "function stationBlock("),
        block("function previewDirection(", "function dropPreviewPart("),
        block("function sceneInterval(", "function sceneContact("),
        block("function newLoadout(", "const roundCodes="),
        line("function throwMode("),
        block("function palmFollow(", "function swipeRead("),
        line("function wallWidth("), line("function wallDepth("),
        block("function throwPose(", "// A fixed simulation clock"),
        block("function orbBody(", "function orbScene("),
        block("const wearTypes=", "const wearLabels="),
        line("function activeIndex("),
        block("function styleWear(", "function appendFirstBody("),
        block("function fitToScene(", "// "),

    ]
    selected = "\n".join(pieces)
    # Replace only render call sites. The local pattern builders still run
    # the same wardrobe code, including every surface of the selected kit.
    for call, cached in (
        ("rigOutfit(m,f,dummy);", "fitLoad(m,f);"),
        ("tailoredSuit(m,rig,cloth,pants,trim);", "fitSuit(m,rig,cloth,pants,trim);"),
        ("commsMesh(mesh,home,cap);", "fitComms(mesh,home,cap);"),
        ("helmetGeo(m,coverFrame,A.helmet.tier,'helmet-visible');\n   if(!dummy)shellTrim(m,coverFrame);",
         "fitCap(m,coverFrame,A.helmet.tier);"),
        ("gloveMesh(m,joint);", "fitGlove(m,joint);"),
        ("const target=pt(anchor);",
         "if(a.template){Object.assign(a.template,{anchor,rubber});m.push(...b);return}\n const target=pt(anchor);"),
    ):
        if selected.count(call) != 1:
            raise ValueError(f"Check the new wardrobe call: {call}")
        selected = selected.replace(call, cached)
    for s in ("addEventListener(", ".onclick=", "requestAnimationFrame(", "localStorage.", "setInterval("):
        if s in selected:
            raise ValueError(f"Unexpected side effect in workbench import: {s}")
    stance = segment(source, "const lower=ok&&", "advanceGesture(dt);")
    shadows = segment(source, 'shadow(rig.hip,', '\n}')
    gesture = segment(source, "const t=K.oneHand?1:0;", "\n}")
    values = {"/*RIDGE_CONTACT*/": shadows, "/*RIDGE_STANCE*/": stance, "/*RIDGE_GESTURE*/": gesture,"/*RIDGE_RIG*/": selected, "/*RIDGE_HEAD*/": vertex,
              "/*RIDGE_FACE*/": fragment, "RIDGE_VERSION": version}
    for marker, value in values.items():
        if adapter.count(marker) != 1:
            raise ValueError(marker)
        adapter = adapter.replace(marker, value)
    return adapter
