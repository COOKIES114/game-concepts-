"""Two artist-facing paint layers created in native UV coordinates.
Both are packed with the original. No pixels are extracted from concept art."""
from studio import *

def build(name,rgba):
    img=bpy.data.images.new(name,width=rgba.shape[1],height=rgba.shape[0],alpha=True,float_buffer=False)
    img.colorspace_settings.name='sRGB'
    img.pixels.foreach_set(np.clip(rgba,0,1).astype('f').ravel())
    img.update()
    img.pack()
    return img

def petal():
    n=1024
    y,x=np.mgrid[0:n,0:n]
    y=(y+.5)*.25-128;x=(x+.5)*.25-128
    u=abs(x)
    paint=np.zeros((n,n,4),np.float32)
    def dab(c,a):
        a=np.clip(a,0,1)
        old=paint[:,:,3]*(1-a)
        for i in range(3):paint[:,:,i]=(paint[:,:,i]*old+int(c[2*i:2*i+2],16)/255*a)/np.maximum(1e-7,a+old)
        paint[:,:,3]=a+old
    def on(cx,cy,rx,ry,tilt=0,sym=True):
        w=(u if sym else x)-cx
        return np.exp(-(w/rx)**2-((y-cy-w*tilt)/ry)**2)
    def arc(cx,cy,rx,ry,g,tilt=.0):
        a=(u-cx)/rx
        return np.exp(-a**6-((y-cy-(g*a+tilt)*a)/ry)**2)
    # Lower lid tint, malar warmth, shadow of the orbital rim.
    dab('bf435d',.132*on(42,-15,16,11,.11)+.11*on(41,-7,13,4,.2))
    dab('b9535c',.37*on(42,7,14,6,.15)+.23*on(23,6,8,5,.3))
    dab('f89180',.27*on(43,-23,15,7,.11)+.065*on(37,-29,19,11))
    for i in range(5):
        dab('cd5957',.105*on(33+i*2.27,-19+.42*i,.63,1.83,1.8))
    dab('fff3e9',.29*on(39.6,-12,3.1,.7,.115))
    # Nose tip, nostril roll and the warmth just below the septum.
    dab('ec897b',.18*on(.2,-36.5,10,6.3))
    dab('aa4943',.129*on(1.7,-41,3.8,1.53,.18)+.115*on(7,-39,2.2,1.5,-.1))
    dab('853c35',.37*arc(5.7,-39.91,2.2,.433,-.65,.43))
    dab('fffbef',.95*on(-2.6,-34.4,2.15,1.21,-.22,False))
    # The line follows the mouth cage. The light fleck lives on the lower lip.
    dab('d75c5f',.11*on(0,-61.5,14,4.62))
    dab('842237',.31*arc(9,-60.5,7.5,.6,-.34,-.2))
    dab('652634',.43*on(14.76,-59.9,1.33,1.05))
    dab('ffede3',.9*on(-2.8,-63.82,2.17,.563,.06,False)+.77*on(1.2,-63.63,.83,.48,.12,False))
    dab('b65651',.23*on(1,-69.6,6,1.22))
    return build('Petal · complexion details',paint)
def weave():
    n=384
    y,x=np.mgrid[0:n,0:n]
    a=math.tau*x/12;b=math.tau*y/12
    noise=np.random.default_rng(241).normal(0,.052,(n,n))
    cross=.74+.2*np.sin(a)*np.cos(b*.5)+.18*np.cos(a*.5)*np.sin(b)+.08*np.sin(2*a-b)+noise
    fine=.76+.09*np.cos(b*1.5-a)+.095*np.sin(1.5*a+1.5*b)+.045*np.cos(3.5*a-2*b)+.84*noise
    twill=.72+.215*np.cos(a*1.5-b*.5)+.122*np.sin(a*.5+2*b)+noise
    return build('Shuttle · grain RGB',np.dstack([cross,fine,twill,np.ones_like(twill)]))
