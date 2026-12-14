"""Neutral-fit test. Report overlaps with sample loci; keep interfaces independent."""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import *
ctx=bpy.context;sc=ctx.scene
graph=ctx.evaluated_depsgraph_get()
cache={}
def geometry(n):
    if n not in cache:
        ob=bpy.data.objects[n]
        eo=ob.evaluated_get(graph)
        me=eo.data
        loc=[eo.matrix_world@v.co for v in me.vertices]
        cache[n]=(BVHTree.FromPolygons(loc,[p.vertices[:]for p in me.polygons]),loc,me)
    return cache[n]
def contact(n,r):
    a,pts,me=geometry(n)
    b,qts,f=geometry(r)
    nodes=a.overlap(b)
    if not nodes:return []
    ps=[mm(pts[j]) for i in set(i for i,k in nodes) for j in me.polygons[i].vertices]
    x,y,z=zip(*ps)
    return [len(nodes),[int(min(x)),int(max(x))],[int(min(y)+1609),int(max(y)+1609)],[int(min(z)),int(max(z))]]
pairs={}
for s in ['L','R']:
    body=s+' · body'
    tests={body:['Base · knit',s+' · facing',s+' · sleeve','Belt · waist','Breeches · yoke','Roll neck'],
       s+' · sleeve':[s+' · turnback','Belt · waist',s+' · sleeve pocket · face'],
       s+' · turnback':[body,s+' · forearm',s+' · inner cuff'],
       s+' · collar':['Roll neck',s+' / Sideline',s+' / Whisker',s+' · body lining'],
       s+' · body lining':['Roll neck',s+' / Sideline',s+' / Whisker'],
       s+' · seat to knee':[s+' · wrist','Leg · gusset · face'],
       s+' · wrist':['Leg · gusset · face','Leg · flap · face'],
       'Left chest · face':['L · body','L · sleeve'],
       'Belt · waist':['Base · knit'],'Breeches · yoke':['Base · knit'],
       'Trousers · continuous':[s+' · tailored glove',s+' · wrist','Belt · waist'],
       s+' · tailored glove':['Leg · flap · face','Leg · gusset · face','Leg · padded mount · face'],
       'Diagonal · web':[body,s+' · collar','Roll neck',s+' · shoulder strap','Left chest · face','Base · knit'],
       s+' · shoulder strap':[body,s+' · collar',s+' · sleeve','Left chest · face'],
       'Rucksack · body':[body,s+' · turnback','Trousers · continuous']+[o.name for o in sc.objects if o.name.startswith('Cascade ·')],
       'L · seat to knee':['R · seat to knee']}
    for x,rs in tests.items():
        if x not in sc.objects:continue
        for z in rs:
            if z not in sc.objects:continue
            pairs[x+' / '+z]=contact(x,z)
for pair,stats in pairs.items():
    if stats:print(pair,stats)
log=Path.cwd()/(Path(bpy.data.filepath).stem+'-contact.json')
log.write_text(json.dumps(pairs,ensure_ascii=False,indent=1),encoding='utf8')
