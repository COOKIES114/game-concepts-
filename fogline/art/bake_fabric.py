"""Blender. Estimate ambient visibility for rigid and bending fabric pieces.
Use 'snapshot.cjs pose.json' on a fresh build before baking. A second path
after '-- pose.json' writes just the authoring data instead of changing HTML.
"""
import json, base64, sys, re
from pathlib import Path
from math import sqrt, cos, sin
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def bake(cuts):
    # Separate moving forearms from torso and legs: no baked glove-shaped
    # shadow should be left on a pocket when the hand rises.
    groups=[['coat','waist','harness/0,0,-1,false']]
    for s in ['1','-1']:
        groups += [['sleeve'+s,'lower'+s],['pants'+s+'false','gaiter'+s,'shoe'+s]]
    rays=[]
    for i in range(72):
        y=1-(i+.5)/36
        a=i*2.39996323
        r=sqrt(1-y*y)
        rays.append(Vector((r*cos(a),y,r*sin(a))))
    result={}
    for group in groups:
        points,faces,indices=[],[],{}
        for name in group:
            cut=cuts[name]
            k=len(points)
            points.extend(Vector(v) for v in cut['points'])
            indices[name]=(k,len(points))
            for f in cut['cells']:
                for i in range(2,len(f)):
                    faces.append((k+f[0],k+f[i-1],k+f[i]))
        mesh=BVHTree.FromPolygons(points,faces,all_triangles=True)
        normals=[Vector() for p in points]
        for a,b,c in faces:
            n=(points[b]-points[a]).cross(points[c]-points[a])
            for j in (a,b,c):
                normals[j]+=n
        shade=bytearray()
        for pos,n in zip(points,normals):
            if n.length_squared<1.e-20:
                shade.append(255)
                continue
            n.normalize()
            # The driver renders two-sided cloth. Keep the exposed side
            # regardless of strip winding or which sleeve is mirrored.
            w=[.001,.001]
            blocked=[0.,0.]
            start=(pos-n*.00055,pos+n*.00055)
            for ray in rays:
                a=n.dot(ray)
                if abs(a)<.04:
                    continue
                sign=int(a>0)
                wt=abs(a)*(1.14+.58*ray.y)
                w[sign]+=wt
                hit=mesh.ray_cast(start[sign],ray,.047)[3]
                if hit is not None:
                    blocked[sign]+=wt*(1-hit/.047)**1.21
            q=min(blocked[0]/w[0],blocked[1]/w[1])
            shade.append(round(255*(1-min(1,q**.88))))
        for name,(a,b) in indices.items():
            result[name]=[b-a,len(cuts[name]['cells']),base64.b64encode(shade[a:b]).decode('ascii')]
    return json.dumps(result,separators=(',',':'))


if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]
    data=json.loads(Path(args[0]).read_text('utf8'))
    table=bake(data['cuts'])
    if len(args)>1:
        Path(args[1]).write_text(table,'ascii')
    else:
        page=Path(__file__).resolve().parents[2]/'index.html'
        old=page.read_bytes()
        if b"// studio:data / begin" in old:
            raise RuntimeError("3.4 artifact. Use art/studio/publish.py to update Silver H 3.5.")
        token=rb'const relayShade=\{[^\r\n]*?\};'
        assert len(re.findall(token,old))==1
        page.write_bytes(re.sub(token,b'const relayShade='+table.encode('ascii')+b';',old))
    print(data['source'],len(data['cuts']),'patterns,',len(table),'packed bytes')
