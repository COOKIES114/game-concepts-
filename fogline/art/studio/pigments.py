"""Base pigments, eye fibres and microfeatures; no external portrait texture."""
from studio import *
from portrait import *
def dye_mesh(o,rgba,name='Pigment'):
    me=o.data
    a=me.color_attributes.new(name=name,type='FLOAT_COLOR',domain='POINT')
    values=np.array(rgba,dtype=np.float32)
    if values.shape==(len(me.vertices),3):values=np.c_[values,np.ones(len(values),dtype=np.float32)]
    assert values.shape==(len(me.vertices),4)
    a.data.foreach_set('color',values.ravel())
    me.color_attributes.active_color=a
    m=me.materials[0]
    tree=m.node_tree
    src=tree.nodes.get('Swatch')
    if src is None:
        src=tree.nodes.new('ShaderNodeVertexColor')
        src.layer_name=name;src.name='Swatch';src.location=(-395,120)
        shader=tree.nodes.get('Principled BSDF')
        for n in ('Base Color','Emission Color'):tree.links.new(src.outputs['Color'],shader.inputs[n])

def face_paint(o):
    skin=color('ffdbce')
    def swatch(p,i):
        x,h,d=p
        a=abs(x)
        if d<24:return blend(skin,color('dc958e'),.15*step(5,-80,h)+.09)
        blush=.28*bell(h+22,14)*bell(a-39,19)
        blush+=.115*bell(h+36,10)*bell(a,10)
        cheek=blend(skin,color('f57978'),blush)
        nose=.125*bell(h+42,3.7)*bell(a,7)
        cheek=blend(cheek,color('ad5150'),nose)
        eye=.73*bell(h-3.6,6.8)*bell(a-35,22)+.38*bell(h+6.5,6.2)*bell(a-42,13)
        cheek=blend(cheek,color('aa4551'),eye)
        pink=.118*bell(h+60,9)*bell(a,21)
        cheek=blend(cheek,color('df807b'),pink)
        rim=o.data.attributes['vermilion'].data[i].value
        if rim:
            tint=blend(color('cb6c6b'),color('ff9691'),step(-58,-64,h))
            if d<92.6:tint=color('4f1c27')
            cheek=blend(cheek,tint,min(1.,rim*1.07))
        if d<69:cheek=blend(cheek,color('d18c7b'),step(69,32,d)*.1)
        return cheek
    dye_mesh(o,[swatch(mm(v.co),i) for i,v in enumerate(o.data.vertices)])

def iris_tile():
    # Painted analytically in linear-light Blender texture space. The sclera
    # follows the aperture, while this pigment can travel with the gaze.
    n=512
    y,x=np.mgrid[0:n,0:n]
    x=((x+.5)/n-.5)*19
    y=((y+.5)/n-.5)*19
    r=np.hypot(x*.99,y*.91)/8.34
    ang=np.arctan2(y,x)
    def st(a,b,d):
        q=np.clip((d-a)/(b-a),0,1);return q*q*(3-2*q)
    def ring(u,s):return np.exp(-((r-u)/s)**2)
    def dot(u,v,w,h):return np.exp(-((x-u)/w)**2-((y-v)/h)**2)
    def pigment(c):return np.array(color(c))
    def layer(a,b,t):
        if isinstance(b,str):b=pigment(b)
        return a+(b-a)*np.clip(t,0,1)[...,None]
    fibre=ang+.007*np.sin(16*ang+3*r)+.018*np.cos(3*ang-7*r)
    band=(.32*np.cos(fibre*73+15*r)+.36*np.sin(fibre*35+1.4*r)+.19*np.cos(fibre*132+8*r)+.16*np.cos(51*fibre-2*r))
    spokes=(.6+.68*band)*st(.33,.49,r)*st(.97,.80,r)
    eye=layer(pigment('3d1b29'),'c47836',st(.4,-5,y))
    eye=layer(eye,'f5a444',ring(.74,.27)*st(-1,-6.8,y)*.87)
    eye=layer(eye,'ffc75a',np.maximum(0,spokes)*(.056+.75*st(.1,-7,y)))
    eye=layer(eye,'743c27',(.32-.34*band)*st(.34,.42,r)*st(.88,.62,r))
    eye=layer(eye,'422231',st(.8,.99,r)*.9)
    pupil=np.hypot(x*1.01,(y-.32)*.93)
    eye=layer(eye,'250f1d',st(3.49,2.92,pupil))
    eye=layer(eye,'251325',st(.55,.8,r)*st(.2,3.,y)*.63)
    eye=layer(eye,'eed8f5',.21*dot(-3,1.6,3,.54)+.15*dot(2.4,1.65,2.2,.47)+.065*dot(0,2.2,6.1,1.67))
    eye=layer(eye,'fff8ed',st(.08,.61,dot(-2.95,1.68,1.06,.94))+st(.08,.65,dot(1.58,2.12,.49,.51))+.59*dot(-4.7,-.1,.52,.22))
    eye=layer(eye,'fff195',.63*dot(.66,-5.3,1.1,.42)+.53*dot(2.3,-4.4,.3,.25)+.4*dot(-2.2,-5,.38,.24))
    rgba=np.dstack([eye,st(1.015,.977,r)]).astype(np.float32)
    img=bpy.data.images.new('Amber · radial fibres',width=n,height=n,alpha=True,float_buffer=False)
    img.colorspace_settings.name='sRGB'
    pix=rgba.copy()
    pix[:,:,:3]=np.where(eye<.0031308,eye*12.92,1.055*np.maximum(eye,0)**(1/2.4)-.055)
    img.pixels.foreach_set(pix.ravel())
    img.update();img.pack()
    return img

def paint_eyes():
    iris=iris_tile()
    for s in ('L','R'):
        ob=bpy.data.objects['Sclera.'+s]
        sw=[]
        for v in ob.data.vertices:
            x,h,d=mm(v.co)
            k=.249+.54*step(-4,5,h)+.46*step(7,19,abs(abs(x)-34))+.105*step(-3,-8,h)
            sw.append(blend(color('fff7f2'),color('814453'),min(.95,k)))
        dye_mesh(ob,sw)
    tree=ob.data.materials[0].node_tree
    p=tree.nodes.get('Principled BSDF')
    p.inputs['Specular IOR Level'].default_value=.022
    p.inputs['Emission Strength'].default_value=.37
    src=tree.nodes.get('Swatch')
    tex=tree.nodes.new('ShaderNodeTexImage');tex.image=iris;tex.extension='EXTEND'
    tex.location=(-690,490)
    mixnode=tree.nodes.new('ShaderNodeMixRGB');mixnode.location=(-210,113)
    src.location=(-634,-12)
    for k,data in enumerate((tex.outputs['Alpha'],src.outputs['Color'],tex.outputs['Color'])):tree.links.new(data,mixnode.inputs[k])
    for n in ('Base Color','Emission Color'):tree.links.new(mixnode.outputs[0],p.inputs[n])

def lines(face):
    tree=surface(face)
    def project_pt(s,x,h,z=.175):
        return s*x,h,project(tree,s*x,h)+z
    def ribbon(name,rows,mt,code=4,level=1):
        return grid(name,rows,mt,details,code,level)
    ink=mat('Lash · aubergine','301322',.71,0,.25)
    soft=mat('Lid · tea','8a4745',.69,0,.36)
    water=mat('Lid · inside','de8777',.68,0,.37)
    wine=mat('Coffee · taper','53272b',.79,0,.21)
    brow_mat=mat('Brow · warm violet','68475b',.8,0,.29)
    for s,l in [(1,'L'),(-1,'R')]:
        def pair(name,ps,qs,mt,code=3):
            ob=grid(name+'.'+l,ps,mt,details,code,1,flip=s<0)
            values={i:p for i,p in enumerate(u for r in qs for u in r)}
            key(ob,'Blink.'+l,values);key(ob,'Blink',values)
            ob['side']=s
            return ob
        def tr(t,up,shut=0,distance=0):
            x,h,d=lid(min(1,t),up,shut)
            if t>1:
                x+=(t-1)*31;h+=(t-1)*(18 if not shut else 11)
            if up:
                w=(.48+3.01*max(0,sin(pi*min(1,t)*.77))**.82+1.02*bell(t-.85,.148))*(.14+.86*step(0,.23,t))*(1-.979*step(.925,1.22,t))
                w*=1-.36*shut
                h+=w*(distance-.18)
            else:
                w=.47*(.6+.4*sin(t*pi))+.5*step(.64,.96,t)
                h-=w*distance
            dep=orb(x,h)+1.67+.25*step(.38,.96,t)
            if t>1:dep=max(dep,project(tree,s*x,h)+.71)
            return (s*x,h,dep)
        for up in [True,False]:
            def produce(shut):
                return [[tr(k/(36 if up else 40),up,shut,v) for k in range(45 if up else 41)] for v in (0,.21,.83,1)]
            obj=pair('Upper' if up else 'Lower',produce(0),produce(1),ink if up else soft)
            if up:
                vals=[]
                for v in obj.data.vertices:
                    x,h,d=mm(v.co)
                    vals.append(blend(color('361424'),color('6c342e'),step(35,12,abs(x))))
                dye_mesh(obj,vals)
        # Separate natural eyelash tufts. A real swept arc catches a profile light.
        def fringe(shut):
            paths=[]
            for up,seq in ((True,[.29,.405,.526,.6,.69,.756,.80,.865,.904,.94,.982,1.014]),(False,[.424,.53,.59,.645,.696,.76,.815,.862,.908])):
                for j,t in enumerate(seq):
                    x,h,d=tr(t,up,shut,.48)
                    length=(1.68+4.98*t if up else 1.55+1.26*t)*(.94+.16*sin(2*j))
                    width=(.379 if up else .219)*(1+.17*cos(4*j))
                    side=(1.4*t-.31)*length
                    tip=((1.06-.71*t) if up else -.94)*length
                    pts=[(x,h,d,width*.86),(x+s*side*.22,h+tip*.18,d+1.48,width),(x+s*side*.54,h+tip*.7,d+2.11,width*.53),(x+s*side,h+tip*(.63 if shut and up else 1),d+2.67,.018)]
                    paths.append(pts)
            return paths
        tufts=tubes('Fans.'+l,fringe(0),wine,details,3,5,1)
        # Re-evaluate the closed cross sections to follow the exact contact line.
        sg=tubes('Sample',fringe(1),wine,details,3,5,1)
        ds={v.index:mm(v.co) for v in sg.data.vertices}
        bpy.data.objects.remove(sg,do_unlink=True)
        key(tufts,'Blink.'+l,ds);key(tufts,'Blink',ds)
        tufts['side']=s
        def crease(shut):
            rows=[[],[]]
            for i in range(32):
                t=.055+i/31*.875
                x,h,d=lid(t,True,shut*.47)
                h+=3.8+1.14*sin(pi*t)
                for j in (0,1):
                    hh=h+.54*j*(.08+.92*sin(pi*i/31))
                    depth=project(tree,s*x,h+(.87 if shut else 0))+.22 if not shut else max(orb(x,hh)+1.18,face_depth(x,hh)+.21)
                    rows[j].append((s*x,hh,depth))
            return rows
        pair('Arc',crease(0),crease(1),mat('Arc · mauve','b86d6c',.65,0,.31))
        def brow(k,y):
            t=k/32
            x,h,w=bez([(13.75,13.08,.18),(21,15.82,4.57),(42,24.28,3.77),(49,20.,2.31),(56,16.12,.14)],t)
            hh=h+w*y
            return project_pt(s,x,hh,.24)
        ob=ribbon('Arch.'+l,[[brow(k,j) for k in range(33)] for j in (-.48,0,.48)],brow_mat)
        dye_mesh(ob,[blend(color('79535c'),color('c89287'),step(33,12,abs(mm(v.co).x))*.82) for v in ob.data.vertices])
        brow=[]
        for i in range(14):
            t=.015+.061*i
            x,h,z=bez([(14,11.9,.33),(21,15.4,4.7),(42,25.9,3.6),(49,18.3,2.31),(56,15.9,.14)],t)
            path=[]
            for u in [0,.47,1]:
                xx=x+u*(1.64+3.2*t);hh=h-z*.39+u*(2.35-3*t)
                path.append((*project_pt(s,xx,hh,.29),(.05,.095,.013)[len(path)]))
            brow.append(path)
        tubes('Brow strokes.'+l,brow,mat('Stroke · brown','714755',.78,0,.25),details,4,4)
        nostril=[]
        for i in range(11):
            a=i/10
            x,h,w=bez([(3.16,-42.03,.014),(3.93,-40.69,.39),(6.29,-40.26,.36),(7.39,-41.2,.025)],a)
            nostril.append((*project_pt(s,x,h,.161),w))
        tubes('Ala.'+l,[nostril],mat('Ala · sienna','b16558',.7,0,.2),details,5,6,1)
    # The mouth cavity sits behind the true lip opening, including in vowel shapes.
    grid('Palate',[[(-17+8.5*i,-72+j*5.4,80-.007*(-17+8.5*i)**2) for i in range(5)] for j in range(5)],mat('Mouth · recess','351123',.9,0,.14),details,6,1)

def ear_pair():
    # A posteriorly tilted rim returning to the concha, partly covered by cushions.
    def local(x,y,d,s):
        return (s*(x+.106*y-.33*d),y-13,d-10-y*.175)
    for s,l in [(1,'L'),(-1,'R')]:
        profile=[(68,.42,0),(72,.77,0),(75,.94,0),(79,1.,0),(82,.975,.16),(83,.9,.72),(82,.8,.94),(78,.72,.61),(78,.6,.33),(79.4,.5,.28),(77,.4,.75),(74,.3,1.),(73,.12,.85),(72,.052,.82)]
        path=[];tones=[]
        for x,scale,tint in profile:
            row=[]
            for k in range(28):
                a=k*tau/28;ty=sin(a);tz=cos(a)
                w=1+.22*ty+.11*cos(2*a-.4)
                y=24*ty*scale+3.5*(1-scale)
                d=13.15*tz*scale*w+4*(1-scale)+max(0,-ty)*3*scale
                row.append(local(x,y,d,s))
                tones.append(blend(color('ffdbce'),color('c5776c'),.41*tint))
            path.append(row)
        ob=grid('Helix.'+l,path,mat('Helix · rose','ffdccc',.61,0,.33),portrait,7,1,True,s<0)
        dye_mesh(ob,tones)
        curves=[]
        for ps in [[(78,12,-5,.2),(81,6,-3,1.3),(82,3,-5,1.7),(81,-8,-7,1.55),(81,-12,-3,1.72),(80,-9,1,.18)],[(79,2,1,.28),(82,6,-3,.98),(81,11,-3,1.43),(80,16,1,.3)],[(77,-8,11,.33),(82,-5,6,2.07),(81,1,8,2.2),(78,3,9,.21)]]:
            curves.append([(*local(x,y,d,s),w) for x,y,d,w in ps])
        tubes('Concha.'+l,curves,mat('Fold · warm','f9cbbd',.66,0,.33),portrait,7,7,1)
