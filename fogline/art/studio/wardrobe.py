"""Resample the marked costume seams on the live control mesh.
The seam along the saddle and both knees is sampled on BOTH sides at the
same indices from the shared parent. No live boolean cuts or body readback."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
sys.dont_write_bytecode=True
from web import *
def sample_range(n,step_,wrap=False):
    if wrap and n//step_<3:step_=1 if n<6 else 2
    ids=list(range(0,n,step_))
    if not wrap and ids[-1]!=n-1:ids.append(n-1)
    return ids
def cloth_occlusion(points,faces):
    tree=BVHTree.FromPolygons(points.tolist(),faces)
    rays=[]
    for i in range(19):
        y=1-(i+.5)*2/19;r=sqrt(1-y*y);a=i*2.39996323
        rays.append(Vector((cos(a)*r,y,sin(a)*r)))
    shadows=[]
    for v in points:
        p=Vector(v)
        upper=lower=0.
        for d in rays:
            start=p+d*.67
            hit=tree.ray_cast(start,d,37)[3]
            if hit is not None:
                dark=(1-hit/37)**2
                if d.y>.0:upper+=dark
                else:lower+=dark
        shadows.append(max(.672,1.-.048*max(0.,upper+.58*lower-3.6)))
    return np.asarray(shadows)
def costume():
    spans=[];xyzs=[];tints=[];top=[];weights=[];count=0
    c=Counter();sizes=Counter()
    for o in part(lambda cls:cls==40):
        if o['detail']:continue
        me=o.data
        p=xyz(me)
        if any(m.type=='SUBSURF' for m in o.modifiers):p=soften(me,p)
        p[:,1]+=EYE
        rgb=gamma(pigment(o,me))
        fore=np.zeros(len(p))
        if o['mount'] in ('upper','elbow','lower','hand','thigh','shin','slacks'):
            secondary=[g.index for g in o.vertex_groups if g.name.startswith(('Forearm.','Shin.','Hand.','Foot.'))]
            for v in me.vertices:
                fore[v.index]=sum(g.weight for g in v.groups if g.group in secondary)
        def add(piece,ids,r,n,channel,polys=None):
            nonlocal count
            mount=piece['mount']
            side=int(piece['side']) if mount in ('upper','elbow','lower','hand','thigh','shin','shoe') else 0
            label=piece['label']
            pts=p[ids];num=len(ids)
            assert num>0
            assert num<=38*32 or polys is not None,(o.name,num)
            if not polys and channel=='caps':
                indices=[]
                for start in (0,n*(r-1)):
                    indices.extend([(start,start+i,start+i+1)for i in range(1,n-1)])
            else:indices=polys or []
            spans.append([mount,side,label,int(o['finish']),r,n,channel,indices])
            xyzs.append(pts);tints.append(rgb[ids]);weights.append(fore[ids])
            if mount not in ('hand','pack','harness','sling'):
                for poly in (polys or net(n,r,channel!='open')):
                    top.append([a+count for a in poly])
            count+=num
            c[mount]+=len(indices) if polys else (r-1)*(n-int(channel=='open'))+len(indices)
            sizes[mount]+=num
        if not o.get('rowCount') and not o.get('regions'):
            assert o['label']=='glove-knit'
            add(o,np.arange(len(p)),1,len(p),'indexed',[list(f.vertices) for f in me.polygons])
            continue
        for region in json.loads(o['regions']) if o.get('regions') else [o]:
            rs,cs=region['sample']
            w=region['width'];base=0
            ids=np.array(region['ids'] if 'ids' in region else range(len(p)))
            for rows in region.get('chains',[region['rowCount']]):
                assert rows>1
                if region['label']=='hose-seat':cs=2
                if region['label'] in ('hose-thigh','hose-calf','sleeve-mantle'):rs,cs=1,2
                if region['label']=='mantle-stand':rs=1
                if region.get('chains') and w==5:cs=2
                if region.get('caps'):cs=max(cs,3)
                rr=sample_range(rows,rs)
                cc=sample_range(w,cs,region['wrap'])
                selected=[base+i*w+j for i in rr for j in cc]
                add(region,ids[selected],len(rr),len(cc),'caps' if region.get('caps') else 'loop' if region['wrap'] else 'open')
                base+=rows*w
            assert base==len(ids),(o.name,base,len(ids))
    points=np.concatenate(xyzs)
    print('Cloth vertices',count,'faces',sum(c.values()),c)
    print('Brushes',sorted({s[2] for s in spans if s[2].startswith(('mantle','glove','boot','stand','sleeve','fore'))}))
    k=cloth_occlusion(points,top)
    colors=byte(np.concatenate(tints)*k[:,None])
    buf=np.empty((count,10),np.uint8)
    buf[:,:6]=np.rint(points*10).astype('<i2').view('u1').reshape(-1,6)
    buf[:,6:9]=colors
    buf[:,9]=byte(np.concatenate(weights))
    (cache/'cloth.bin').write_bytes(buf.tobytes())
    (cache/'cuts.json').write_text(json.dumps(spans,separators=(',',':')),encoding='utf8')
if __name__=='__main__':costume()
