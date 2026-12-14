"""Make an editable, posed Silver H studio asset from a game snapshot.

Run in Blender 5.2 after snapshot.cjs. Arguments after -- are snapshot.json
and the output file stem. No external art, remote service or asset library.
"""
from pathlib import Path
from collections import defaultdict
import base64, struct, sys, math, json, re, tempfile
import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from silver import build, clamp, bell, step

snapshot, stem = map(Path, sys.argv[sys.argv.index('--')+1:])
data=json.loads(snapshot.read_text('utf-8'))
stem=stem.resolve()
pose=data['pose']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='Relay · Silver H'
sc.unit_settings.system='METRIC'
sc.render.fps=30
sc.view_settings.view_transform='Standard'
sc['game_version']=data['source']
sc['asset']='Original Silver H | light uniform, inspection rig'
sc['palette']='WebGL textile and hair response is approximated in portable materials.'
sc['rest']='One unit is one metre. The game uses its procedural pose solver.'
root=sc.collection


def group(label):
    c=bpy.data.collections.new(label)
    root.children.link(c)
    return c


body=group('Uniform')
head=group('Portrait')
guides=group('Pose')
studio=group('Lighting')
# The game is y up, with +z towards the camera. Blender is z up.
def world(q):
    return Vector((q[0],-q[2],q[1]))


zero,xaxis,yaxis,zaxis=[world(p) for p in data['anchor']]
axes=[(a-zero)*.01 for a in (xaxis,yaxis,zaxis)]


def local(v,origin=zero):
    return origin+axes[0]*v[0]+axes[1]*v[1]+axes[2]*v[2]


# Joints come from the fitted game pose. Only helper joints for the shoulder
# girdle, eyes and tapered tail are inferred from the sculpt.
arm=bpy.data.armatures.new('Silver H')
rig=bpy.data.objects.new('Relay.Rig',arm)
guides.objects.link(rig)
rig.show_in_front=True
arm.display_type='STICK'
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')


def joint(name,a,b,parent=None):
    e=arm.edit_bones.new(name)
    e.head,e.tail=a,b
    if parent:
        e.parent=arm.edit_bones[parent]
        e.use_connect=(e.parent.tail-e.head).length<.00001
    return e


pelvis,chest,neck,skull=[world(pose[k]) for k in ('hip','chest','neck','head')]
waist=pelvis.lerp(chest,.46)
joint('Root',Vector((0,0,.005)),Vector((0,0,.12))).use_deform=False
joint('Hips',pelvis,waist,'Root')
joint('Spine',waist,chest,'Hips')
joint('Chest',chest,neck,'Spine')
joint('Neck',neck,skull,'Chest')
joint('Head',skull,local((0,127,-9)),'Neck')
for a,l in zip(pose['arms'],pose['legs']):
    s=a['sg']
    side='.L' if s==1 else '.R'
    sh,el,hand,tip=[world(a[k]) for k in ('sh','el','hand','tip')]
    hip,knee,ankle=[world(l[k]) for k in ('h','knee','ankle')]
    joint('Clavicle'+side,chest.lerp(neck,.55),sh,'Chest')
    joint('Arm'+side,sh,el,'Clavicle'+side)
    joint('Forearm'+side,el,hand,'Arm'+side)
    joint('Hand'+side,hand,tip,'Forearm'+side)
    joint('Thigh'+side,hip,knee,'Hips')
    joint('Shin'+side,knee,ankle,'Thigh'+side)
    joint('Foot'+side,ankle,ankle+Vector((.01*s,-.153,-.036)),'Shin'+side)
    joint('Eye'+side,local((s*36,-14,58)),local((s*36,-14,83)),'Head')
tail=[(-4,87,-115),(3,93,-185),(-3,-15,-203),(-6,-113,-217),(8,-215,-213)]
for j,(a,b) in enumerate(zip(tail,tail[1:])):
    joint('Tail.%02d'%(j+1),local(a),local(b),'Head' if not j else 'Tail.%02d'%j)
bpy.ops.object.mode_set(mode='OBJECT')
rig.select_set(False)


def portrait_map(slot):
    with tempfile.TemporaryDirectory(prefix='silver-paint-') as tmp:
        path=Path(tmp)/(slot+'.png')
        path.write_bytes(base64.b64decode(data[slot],validate=True))
        pic=bpy.data.images.load(str(path),check_existing=False)
        raw=path.read_bytes()
        pic.filepath_raw='//'+path.name
        pic.pack(data=raw,data_len=len(raw))
        for item in pic.packed_files:item.filepath=pic.filepath
        assert pic.packed_files and pic.packed_files[0].packed_file.data==raw
    pic.name='Silver '+slot
    return pic


def material(label,texture=None,rough=.63,metal=0.):
    m=bpy.data.materials.new(label)
    if not m.use_nodes:m.use_nodes=True
    m.use_backface_culling=False
    nodes,links=m.node_tree.nodes,m.node_tree.links
    bsdf=nodes.get('Principled BSDF')
    bsdf.location=(0,40)
    bsdf.inputs['Metallic'].default_value=metal
    bsdf.inputs['Roughness'].default_value=rough
    bsdf.inputs['Specular IOR Level'].default_value=.205
    if texture:
        img=nodes.new('ShaderNodeTexImage')
        img.location=(-435,78)
        img.image=portrait_map(texture)
        img.extension='EXTEND'
        value=img.outputs['Color']
    else:
        attr=nodes.new('ShaderNodeVertexColor')
        attr.layer_name='Dye'
        attr.location=(-335,65)
        value=attr.outputs['Color']
    links.new(value,bsdf.inputs['Base Color'])
    return m


cloth=material('Canvas · baked folds',rough=.81)
leather=material('Boot and glove leather',rough=.49)
metal=material('Brushed trim',rough=.38,metal=.37)
skin=material('Warm skin',rough=.78)
ceramic=material('Overmould',rough=.52)
faceMat=material('Portrait · cheeks and lips','skin',rough=.92)
irisMat=material('Eyes · amber','eyes',rough=.33)
brow=material('Waterline and brows',rough=.82)
hair=material('Ash violet hair',rough=.53)


def split(a,b,t):
    t=clamp(t)
    if t<.001:return {a:1.}
    if t>.999:return {b:1.}
    return {a:1-t,b:t}


def weights(group,id,xyz,s):
    x,y,z=xyz
    side='.L' if s>0 else '.R'
    k=0 if s>0 else 1
    knee=pose['legs'][k]['knee'][1]
    elbow=pose['arms'][k]['el'][1]
    hand=pose['arms'][k]['hand'][1]
    if group.startswith('pants'):
        if y<knee+.076:
            return split('Shin'+side,'Thigh'+side,step(knee-.07,knee+.076,y))
        w=step(.847,1.018,y)
        seam=step(.055,.004,abs(x))*step(.85,.943,y)
        return split('Thigh'+side,'Hips',max(w,seam))
    if group.startswith('gaiter'):
        if y>.28:return split('Shin'+side,'Thigh'+side,step(knee-.07,knee+.076,y))
        return split('Foot'+side,'Shin'+side,step(.065,.195,y))
    if group.startswith('shoe'):
        return split('Foot'+side,'Shin'+side,step(.065,.195,y))
    if group.startswith('sleeve'):
        if y>1.35:
            return split('Arm'+side,'Clavicle'+side,.81*step(.152,.051,abs(x)))
        return split('Forearm'+side,'Arm'+side,step(elbow-.051,elbow+.058,y))
    if group.startswith('lower'):
        if y>1.023:
            return split('Forearm'+side,'Arm'+side,step(elbow-.051,elbow+.058,y))
        return split('Hand'+side,'Forearm'+side,step(hand-.017,hand+.037,y))
    if id.startswith('glove'):
        return {'Hand'+side:1.}
    if id.startswith(('neck','collar')):
        return split('Neck','Head',step(1.492,1.569,y))
    if group=='waist':return {'Hips':1.}
    if y<1.175:return split('Hips','Spine',step(1.103,1.175,y))
    return split('Spine','Chest',step(1.192,1.317,y))


class Geometry:
    def __init__(self):
        self.points,self.cells,self.faces,self.dye,self.mapping=[],[],[],[],[]
        self.norms,self.weights=[],[]
    def point(self,p,col,bones,uv=(.5,.5)):
        self.points.append(p)
        self.weights.append(bones)
        self.dye.append(tuple(clamp(c/255) for c in col)+(1.,))
        self.mapping.append(uv)
        return len(self.points)-1
    def face(self,ids,mat,smooth=True):
        ix=list(dict.fromkeys(ids))
        if len(ix)<3:return
        self.cells.append(ix)
        self.faces.append(mat)
        self.norms.append(smooth)
    def finish(self,name,parent):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(self.points,[],self.cells)
        mesh.update(calc_edges=True)
        obj=bpy.data.objects.new(name,mesh)
        parent.objects.link(obj)
        slots=list(dict.fromkeys(self.faces))
        for m in slots:mesh.materials.append(m)
        for p,m,smooth in zip(mesh.polygons,self.faces,self.norms):
            p.material_index=slots.index(m)
            p.use_smooth=smooth
        colors=mesh.color_attributes.new(name='Dye',type='BYTE_COLOR',domain='POINT')
        for c,d in zip(colors.data,self.dye):c.color_srgb=d
        if faceMat in slots:
            layer=mesh.uv_layers.new(name='FaceXY')
            for loop in mesh.loops:layer.data[loop.index].uv=self.mapping[loop.vertex_index]
        buckets=defaultdict(list)
        for i,ws in enumerate(self.weights):
            for key,x in ws.items():buckets[(key,round(x,6))].append(i)
        for (key,x),ix in buckets.items():
            assert key in arm.bones and x>0,(key,x)
            (obj.vertex_groups.get(key) or obj.vertex_groups.new(name=key)).add(ix,x,'REPLACE')
        obj.parent=rig
        obj.modifiers.new('Silver H','ARMATURE').object=rig
        return obj


def garments():
    grouped=defaultdict(list)
    for panel in data['body']:
        cut=panel.get('key','')
        if cut.startswith('harness/'):key='Sling'
        elif cut.startswith('coat'):key='Jacket'
        elif cut.startswith('waist'):key='Belt'
        elif cut:key=cut.replace('-1','.R').replace('1','.L').replace('false','').title()
        elif panel['id'].startswith('glove'):key='Gloves'
        else:key='Neck'
        grouped[key].append(panel)
    for name,items in grouped.items():
        geo=Geometry()
        ids={}
        for f in items:
            group=f.get('key','')
            if group:
                record=data['cuts'][group]
                vs=[record['points'][i] for i in record['cells'][f['ix']]]
            else:
                vs=f['v']
            mat={2:metal,3:metal,8:skin,13:leather}.get(f['finish'],cloth)
            if name=='Neck':mat=skin
            if name=='Gloves':mat=leather
            ix=[]
            for k,v in enumerate(vs):
                c=f['dye'][k] if f.get('dye') else f['c']
                key=tuple(round(x,7) for x in v)+tuple(round(x) for x in c)+(f['id'],)
                if key not in ids:
                    s=1 if v[0]>0 else -1
                    if '1' in group:s=-1 if '-1' in group else 1
                    ids[key]=geo.point(world(v),c,weights(group,f['id'],v,s))
                ix.append(ids[key])
            geo.face(ix,mat,f['finish'] not in (2,3))
        geo.finish(name,body)


garments()

# Keep the original source quads editable. The web payload provides the
# rounded positions, bake, painted palette and exact eyelid displacements.
page=Path(__file__).resolve().parents[2]/'index.html'
blob=base64.b64decode(re.search(rb"const silverPacked='([^']+)';",page.read_bytes())[1],validate=True)
model=build()
count,nindices=struct.unpack_from('<II',blob)
assert count==data['head']==sum(len(p[2]) for p in model.parts),'stale portrait'
parts=defaultdict(Geometry)
samples=[]
idx=0
for name,code,positions,colors,cells in model.parts:
    if code<=7:label='Face'
    elif code in (12,13,22,23):label='Ponytail'
    elif code>=30:label='Headset'
    elif code in (18,21):label='Pins'
    else:label=name.split(' | ')[0]
    target=parts[label]
    first=len(target.points)
    for position in positions:
        raw=struct.unpack_from('<hhhbbbBBBBB',blob,8+idx*14)
        idx+=1
        x,y,z=(q*.01 for q in raw[:3])
        R,G,B,mat,ao=raw[6:]
        assert mat==code and max(abs(a-b) for a,b in zip(position,(x,y,z)))<.0051
        location=local((x,y,z))
        bones={'Head':1.}
        tint=(R,G,B)
        uv=(.5+x/256,.5+y/256)
        material_slot=ceramic
        if code==1:
            material_slot=faceMat
            if z<19:uv=(.71,.71)
            shadow=1-ao/255
            tint=(255-20*shadow,255-64*shadow,255-47*shadow)
        elif code==2:
            material_slot=irisMat
            gaze=.8*bell(abs(x)-36,14)*bell(y+14,7.5)
            bones=split('Head','Eye.L' if x>0 else 'Eye.R',gaze)
            tint=(255,255,255)
        elif code==3:
            tint=(52,24,36)
            material_slot=brow
        elif code in (4,5):material_slot=brow
        elif code==7:material_slot=skin
        elif 8<=code<=14:
            material_slot=hair
            streak=4.1*math.sin(R*.39+G*.04)+3.6*math.sin(R*.18-.056*G)
            shade=29+.488*B+.177*ao+23*step(-125,91,y)+streak-19*step(.26,.49,abs(R/255-.5))
            tint=(shade,shade-7,shade+25)
            if label=='Ponytail':
                if z>-144:bones=split('Head','Tail.01',step(-110,-145,z))
                elif y>=60:bones={'Tail.01':1.}
                elif y>=-32:bones=split('Tail.01','Tail.02',step(60,-32,y))
                elif y>=-117:bones=split('Tail.02','Tail.03',step(-32,-117,y))
                else:bones=split('Tail.03','Tail.04',step(-117,-189,y))
        elif code in (21,23,31,33):material_slot=metal
        if label=='Face':samples.append((x,y,z,code,R,G))
        target.point(location,tint,bones,uv)
    for cell in cells:
        target.face([first+i for i in cell],material_slot)
assert idx==count
objects={k:v.finish(k,head) for k,v in parts.items()}
portrait=objects['Face']
base=portrait.shape_key_add(name='Basis',from_mix=False)
# Shape keys are authoring controls, not an automatic dialogue system. The
# two eyelid deltas come directly from the runtime's packed shader attributes.
vowels={'A':(.027,3.9,4.8),'I':(.29,.73,.96),'U':(-.51,1.94,1.98),
        'E':(.19,1.88,2.24),'O':(-.395,4.29,4.88)}
expressions=['Blink','Blink.L','Blink.R','Smile','Surprise','Angry','Sad',*vowels]
for expr in expressions:
    shape=portrait.shape_key_add(name=expr,from_mix=False)
    shape.value=0.
    for j,(x,y,z,code,R,G) in enumerate(samples):
        if z<14:continue
        ax=abs(x)
        dx=dy=dz=0.
        if expr.startswith('Blink'):
            if code not in (2,3) or expr.endswith('.L') and x<0 or expr.endswith('.R') and x>0:continue
            dy,dz=-R*32/255,-(G-128)*32/255
            if code==2:dz-=1.25
        elif expr in vowels:
            if code!=1 or y>-39:continue
            across,opening,jaw=vowels[expr]
            zone=bell(x,21)*bell(y+69,14)
            upper=math.tanh((y+69.6)*.83)
            dx=across*x*zone
            dy=upper*opening*zone-jaw*step(-64,-102,y)
            dz=zone*(-5.2*across-1.8*(1-upper*upper))
        elif expr=='Smile':
            dy=3.3*bell(ax-17.,10)*bell(y+69,10)+1.2*bell(ax-43,17)*bell(y+32,10)
            dx=x*.084*bell(y+69,8)*bell(x,24)
            if code==5:dy-=.85
        elif expr=='Surprise':
            if code==5:dy=5.8*bell(ax-31,24)
            if code in (2,3):dy=2.85*step(-19,-7,y)
            if code==1:
                zone=bell(x,19)*bell(y+69,12)
                dx=-x*.32*zone
                dy=3.35*math.tanh((y+69.6)*.86)*zone-2.1*step(-63,-101,y)
                dz=1.42*zone
        elif expr in ('Angry','Sad'):
            sign=1 if expr=='Angry' else -1
            if code==5:dy=sign*(7.8*step(18,56,ax)-4.9)
            if code in (2,3):dy=sign*(2.81*step(22,55,ax)-2.03)*step(-20,-7,y)
            if code==1:dy=-2.41*bell(ax-16,7)*bell(y+69,8)
        if dx or dy or dz:
            shape.data[j].co=base.data[j].co+local((dx,dy,dz),Vector())


portrait.active_shape_key_index=0
bpy.context.view_layer.update()
assert not any(k.value for k in portrait.data.shape_keys.key_blocks[1:])


def aim(obj,point):
    obj.rotation_euler=(Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()


def lamp(label,location,power,width,color):
    source=bpy.data.lights.new(label,'AREA')
    source.energy=power
    source.shape='DISK'
    source.size=width
    source.color=color
    light=bpy.data.objects.new(label,source)
    studio.objects.link(light)
    light.location=location
    aim(light,(0,0,1.36))


lamp('Warm key',(-1.86,-2.48,3.6),127,2.45,(1,.892,.842))
lamp('Cool fill',(1.7,-1.82,2.1),65,2.85,(.809,.885,1))
lamp('Hair rim',(.63,.94,2.55),44,1.95,(.86,.873,1))
sc.world=bpy.data.worlds.new('Soft grey')
if not sc.world.use_nodes:sc.world.use_nodes=True
bg=sc.world.node_tree.nodes['Background']
bg.inputs['Color'].default_value=(.155,.195,.263,1)
bg.inputs['Strength'].default_value=.52
sc.render.engine='CYCLES'
sc.cycles.samples=10
sc.cycles.use_denoising=True
sc.render.resolution_x,sc.render.resolution_y=850,1050
sc.render.resolution_percentage=100
for title,distance,origin,angle,scale in [('Portrait',2.3,(0,0,1.517),.45,.63),('Full height',3.6,(0,0,.882),.37,1.994)]:
    cam=bpy.data.cameras.new(title)
    cam.type='ORTHO'
    cam.ortho_scale=scale
    lens=bpy.data.objects.new(title,cam)
    studio.objects.link(lens)
    lens.location=Vector(origin)+Vector((distance*math.sin(angle),-distance*math.cos(angle),.14))
    aim(lens,origin)
    if title=='Portrait':sc.camera=lens
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.region_3d.view_perspective='CAMERA'
        space.overlay.show_overlays=False
        space.shading.color_type='VERTEX'
        space.shading.light='STUDIO'
        space.shading.studio_light='paint.sl'
        space.shading.show_cavity=True
for obj in bpy.context.scene.objects:obj.select_set(obj==portrait)
bpy.context.view_layer.objects.active=portrait
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type='NONE'
sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(stem)+'.blend',compress=True,relative_remap=False,copy=True)
# No inspection cameras or lights are needed by a GLB viewer.
for ob in sc.objects:ob.select_set(ob.type in ('MESH','ARMATURE'))
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(stem)+'.glb',export_format='GLB',
    check_existing=False,use_selection=True,export_animations=False,export_skins=True,
    export_vertex_color='ACTIVE',export_morph=True,export_morph_normal=False,export_yup=True)
print('Silver H',len(arm.bones),'bones;',len(expressions),'shapes;',len(sc.objects),'scene objects')
