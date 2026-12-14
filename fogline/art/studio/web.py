"""Bake the two live modes from the same reopened file (no browser round trip).
Writes a tiny manifest and binary chunks to STUDIO_CACHE. See publish.py."""
from pathlib import Path
import os,sys,json,struct,hashlib
sys.path.insert(0,str(Path(__file__).resolve().parent))
sys.dont_write_bytecode=True
from tailor import *
from collections import Counter
ctx=bpy.context;sc=ctx.scene
cache=Path(os.environ.get('STUDIO_CACHE',Path.cwd()/'cache'))
cache.mkdir(exist_ok=True,parents=True)
sc.frame_set(1)
rig=sc.objects['Relay.Rig']
assert abs(sc['ground']-EYE*.001)<1e-6
rig.data.pose_position='REST'
def part(code):
    return sorted([o for o in sc.objects if o.type=='MESH' and code(o['class'])],key=lambda o:(o['class'],o.name))
def signed(v):
    return (v[0],v[2],-v[1])
def gamma(a):
    return np.where(a<=.0031308,a*12.92,np.maximum(a,0)**(1./2.4)*1.055-.055)
def byte(a):
    return np.rint(np.clip(a*255,0,255)).astype(np.uint8)
def pigment(obj,geo):
    a=geo.color_attributes.get('Pigment')
    if not a:return np.tile(np.array(obj.active_material.diffuse_color[:3]),(len(geo.vertices),1))
    c=np.empty(len(a.data)*4,dtype='f')
    a.data.foreach_get('color',c)
    return c.reshape((-1,4))[:,:3]
def xyz(geo):
    vs=np.empty(len(geo.vertices)*3,dtype='f')
    geo.vertices.foreach_get('co',vs)
    return vs.reshape((-1,3))[:,[0,2,1]]*np.array([1000,1000,-1000])
def tile(name,w,h,channels):
    im=bpy.data.images[name]
    x,y=im.size
    c=np.empty(x*y*4,dtype='f');im.pixels.foreach_get(c)
    c=c.reshape((y,x,4))[:,:,:channels]
    if w==x and h==y:return byte(c)
    # A box with an integer ratio. Always sample the packed authoring paint.
    if x%w==0 and y%h==0:
        return byte(c.reshape(h,y//h,w,x//w,channels).mean(axis=(1,3)))
    return byte(c[np.floor((.5+np.arange(h))*y/h).astype(int)][:,np.floor((.5+np.arange(w))*x/w).astype(int)])
def tiles():
    # Atlas = 1024x1024. Keep full-resolution lip and eye paint, with zero-alpha gutters.
    paint=tile('Petal · complexion details',1024,1024,4)
    iris=tile('Amber · radial fibres',256,256,4)
    hair=tile('Silk · along strand',640,256,1)
    out=bytearray()
    for im in [paint,iris]:
        rows=im.reshape(-1,4)
        filled=(rows[:,3]>1).astype(int)
        edges=np.diff(np.r_[0,filled,0])
        runs=list(zip(*[np.where(edges==v)[0] for v in (1,-1)]))
        out+=struct.pack('<I',len(runs))
        for a,b in runs:
            out+=struct.pack('<IH',a,b-a)+rows[a:b].tobytes()
    out+=hair.tobytes()
    assert not np.any(paint[752:,:,3]>1)
    (cache/'paint.bin').write_bytes(out)
    print('atlas',len(out))
def bake(points,faces,normals,materials):
    # Open head without the removable headset or luminous eye layers.
    selected=np.isin(materials[faces[:,0]],[1,7,8,9,10,11,12,13,14,18,21,22,23])
    tree=BVHTree.FromPolygons(points.tolist(),faces[selected].tolist(),all_triangles=True)
    rays=[]
    for i in range(54):
        y=1-(i+.5)/27;r=sqrt(1-y*y);a=i*2.39996323
        rays.append(Vector((cos(a)*r,y,sin(a)*r)))
    exposure=np.ones(len(points))
    for i in np.flatnonzero(np.isin(materials,[1,7,8,9,10,11,12,13,14,18,21,22,23])):
        v=points[i];m=materials[i];n=Vector(normals[i]).normalized()
        if m==1 and (v[1]>65 or v[2]<-5):
            exposure[i]=.68;continue
        p=Vector(v)+n*.24
        reach=45. if m==1 else 36.
        dark=0;total=1e-6
        for d in rays:
            w=n.dot(d)
            if w<.001:continue
            w*=.93+.31*d.y
            hit=tree.ray_cast(p,d,reach)[3]
            if hit is not None:dark+=w*(1.-hit/reach)**1.57
            total+=w
        exposure[i]=1-dark/total
    return byte(exposure)
def soften(me,p):
    v=np.array([l.vertex_index for l in me.loops])
    starts=np.array([f.loop_start for f in me.polygons])
    size=np.diff(np.r_[starts,len(v)])
    idx=np.arange(len(v))+1
    idx[np.r_[starts[1:],len(v)]-1]=starts
    to=v[idx]
    both=np.r_[v,to]
    def average(keys,values):
        result=np.zeros_like(p)
        np.add.at(result,keys,values)
        return result/np.maximum(1,np.bincount(keys,minlength=len(p)))[:,None]
    count=np.bincount(v,minlength=len(p))[:,None]
    face=np.add.reduceat(p[v],starts,axis=0)/size[:,None]
    mid=average(v,np.repeat(face,size,axis=0))
    neighbor=average(both,p[np.r_[to,v]])
    q=(mid+neighbor+(count-2)*p)/np.maximum(1,count)
    boundary=(np.bincount([l.edge_index for l in me.loops])[np.array([l.edge_index for l in me.loops])]==1)
    if np.any(boundary):
        a,b=v[boundary],to[boundary]
        ends=np.r_[a,b]
        neighbors=average(ends,p[np.r_[b,a]])
        q[ends]=.75*p[ends]+.25*neighbors[ends]
    return q
def head():
    objects=part(lambda c:c<40)
    for o in objects:
        for m in o.modifiers:
            if m.type=='SUBSURF':
                m.levels=1
                m.show_viewport=o['class'] in (1,2)
    data=[];tris=[];n=0
    for blink in [0,1]:
        for o in objects:
            keys=o.data.shape_keys
            if keys and 'Blink' in keys.key_blocks:keys.key_blocks['Blink'].value=blink
        ctx.view_layer.update()
        graph=ctx.evaluated_depsgraph_get()
        for j,o in enumerate(objects):
            code=o['class']
            ev=o.evaluated_get(graph).data
            full=code in (1,2)
            me=ev if full else o.data
            num=len(me.vertices)
            assert len(ev.vertices)==num
            p=xyz(ev)
            # Evaluate the original cage corners with the Catmull-Clark masks.
            # Do not assume that the evaluator numbers disconnected islands in order.
            if not full and any(m.type=='SUBSURF' for m in o.modifiers):
                p=soften(me,p)
            if blink:
                data[j][-1][:]=p-data[j][0]
                continue
            ns=np.empty(3*len(ev.vertices),dtype='f');ev.vertices.foreach_get('normal',ns)
            normals=ns.reshape((-1,3))[:num,[0,2,1]]*np.array([1,1,-1])
            tint=byte(gamma(pigment(o,ev)[:num]))
            uv=np.zeros((num,2),dtype='f')
            if o.active_material.node_tree.nodes.get('Flow') and me.uv_layers.active:
                for loop in me.loops:uv[loop.vertex_index]=me.uv_layers.active.data[loop.index].uv
            ff=np.empty(3*len(me.loop_triangles),dtype='i')
            me.loop_triangles.foreach_get('vertices',ff)
            tris.append(ff.reshape((-1,3))+n)
            n+=num
            data.append([p,normals,tint,np.full(num,code,np.uint8),uv,np.zeros_like(p)])
    for o in objects:
        keys=o.data.shape_keys
        if keys and 'Blink' in keys.key_blocks:keys.key_blocks['Blink'].value=0
    p,ns,tint,k,uv,blink=[np.concatenate(x) for x in zip(*data)]
    print('head',n,'facets',sum(map(len,tris)),'range',p.min(0),p.max(0),'blink',blink.min(0),blink.max(0))
    assert n<=65535 and np.max(np.abs(p))<327.665
    tri=np.concatenate(tris).astype('<u2')
    assert tri.max()<n and np.isfinite(p).all() and np.isfinite(ns).all()
    extra=np.zeros((n,4),np.uint8)
    skin=k<=3;lids=(k==2)|(k==3)
    delta=np.rint(blink[skin]*np.array([18.,8.,12.])+128)
    assert delta.min()>=0 and delta.max()<256
    extra[skin,:3]=delta.astype(np.uint8)
    # Keep component 9 of the historical vertex layout as a fine lid channel.
    # Its former pigment is carried alongside so lash and sclera tints survive.
    extra[lids,3]=tint[lids,0]
    ly=np.rint(blink[lids,1]*15+226)
    print('lid rows',ly.min(),ly.max(),len(np.unique(ly)))
    if ly.min()<0 or ly.max()>255:raise ValueError('Lid range')
    tint[lids,0]=ly.astype(np.uint8)
    extra[~skin,:2]=byte(uv[~skin])
    extra[~skin,2]=np.any(uv[~skin]!=0,axis=1)*255
    verts=np.empty((n,14),np.uint8)
    verts[:,:6]=np.ascontiguousarray(np.rint(p*100).astype('<i2')).view('u1').reshape(-1,6)
    verts[:,6:9]=np.rint(ns*127).astype('i1').view('u1')
    verts[:,9:12]=tint
    verts[:,12]=k
    verts[:,13]=bake(p,tri,ns,k)
    print('shade range',len(np.unique(verts[(k==1)|(k==8),13])))
    blob=struct.pack('<II',n,tri.size)+verts.tobytes()+tri.tobytes()+extra.tobytes()
    (cache/'head.bin').write_bytes(blob)
    print('portrait',len(blob),hashlib.sha256(blob).hexdigest())
if __name__=='__main__':
    actions=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['tiles','head']
    if 'tiles' in actions:tiles()
    if 'head' in actions:head()
