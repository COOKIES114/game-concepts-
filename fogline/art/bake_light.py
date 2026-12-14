"""Bake local occlusion into the packed portrait in the main page.
blender -b --factory-startup -P fogline/art/bake_light.py
An optional output path writes only the packed string for authoring.
"""
import base64, hashlib, sys, struct
from pathlib import Path
from math import cos, sin, sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sys.dont_write_bytecode = True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from silver import build


def bake():
    model = build()
    pts, faces = [], []
    for _, mat, vertices, _, cells in model.parts:
        # Eyeliner already has painted occlusion. Avoid baking optional gear.
        if mat in (2,3,4,5) or mat >= 30:
            continue
        start = len(pts)
        pts.extend(vertices)
        faces.extend(tuple(start+i for i in f) for f in cells)
    tree=BVHTree.FromPolygons(pts,faces)
    blob = bytearray(model.pack())
    # Fibonacci directions. Short falloff keeps the black of a covered root
    # local, with a second wide term from the softbox overhead.
    rays = []
    for k in range(62):
        y = 1-(k+.5)/31
        r, a = sqrt(1-y*y), k*2.39996323
        rays.append(Vector((cos(a)*r,y,sin(a)*r)))
    count = struct.unpack_from('<I',blob)[0]
    for i in range(count):
        k = 8+i*14
        mat = blob[k+12]
        if mat not in (1,8,9,10,11,12,13,14,22,23):
            blob[k+13]=255
            continue
        point = Vector(struct.unpack_from('<3h',blob,k))*.01
        n = Vector(struct.unpack_from('<3b',blob,k+6)).normalized()
        if mat==1 and (point.y>58 or point.z<0):
            blob[k+13]=150
            continue
        p=point+n*.37
        dark, weight=0.,.0001
        reach=38 if mat==1 else 34
        for ray in rays:
            q=n.dot(ray)
            if q<.03:
                continue
            w=q*(1+max(0.,ray.y*.81+ray.z*.25)*1.25)
            weight+=w
            hit=tree.ray_cast(p,ray,reach)[3]
            if hit is not None:
                dark+=w*(1-hit/reach)**.64
        blob[k+13]=round(255*(1-dark/weight))
    return base64.b64encode(blob)


if __name__=='__main__':
    out=bake()
    if '--' in sys.argv:
        source=Path(__file__).with_name("silver.py").read_text('utf8')
        target=Path(sys.argv[sys.argv.index('--')+1])
        target.write_bytes(hashlib.sha256(source.encode()).hexdigest().encode()+out)
        print('Baked',target,len(out))
    else:
        import re
        page=Path(__file__).resolve().parents[2]/'index.html'
        data=page.read_bytes()
        if b"// studio:data / begin" in data:
            raise RuntimeError("3.4 artifact. Use art/studio/publish.py to update Silver H 3.5.")
        pattern=rb"const silverPacked='[A-Za-z0-9+/=]+';"
        assert len(re.findall(pattern,data))==1
        page.write_bytes(re.sub(pattern,b"const silverPacked='"+out+b"';",data))
