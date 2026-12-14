"""Silver H, field uniform. Original editable sections in millimetres.

Run this file with Python 3.10+ for a topology count. Use Blender's
bake_light.py to publish the lit head. The same quad strips drive the
Blender project and both game modes.
x is screen right in the front view, y up, +z toward the portrait camera.
"""
from math import cos, sin, sqrt, exp, pi, tau, hypot, floor
import struct


def minus(a, b):
    return tuple(v - w for v, w in zip(a, b))


def shift(a, b, factor=1):
    return tuple(v + factor*w for v, w in zip(a, b))


def blend(a, b, t):
    return shift(a, minus(b, a), t)


def cross(a, b):
    x, y, z = a
    i, j, k = b
    return y*k-z*j, z*i-x*k, x*j-y*i


def unit(v):
    d = hypot(*v)
    return tuple(x/max(.000001, d) for x in v)


def clamp(t):
    return min(1, max(t, 0))


def step(a, b, x):
    t = clamp((x-a)/(b-a))
    return t*t*(3-2*t)


def bell(x, width):
    return exp(-(x/width)**2)


def curve(row, s):
    """Interpolating cubic with one-sided tangent at the ends."""
    s = clamp(s)*(len(row)-1)
    k = min(len(row)-2, floor(s))
    u = s-k
    a, b, c, d = row[max(0, k-1)], row[k], row[k+1], row[min(k+2, len(row)-1)]
    return tuple(q + u*(.5*(r-p) + u*(p-2.5*q+2*r-.5*t+u*(.5*(t-p)+1.5*(q-r))))
                 for p, q, r, t in zip(a, b, c, d))


class Head:
    def __init__(self):
        self.parts = []

    def strip(self, name, code, rows, tones, flip=False, wrap=True, close=False):
        stride = len(rows[0])
        faces, points, colors = [], [], []
        for j, row in enumerate(rows):
            assert len(row) == stride
            for i, p in enumerate(row):
                assert all(-327.66 < x < 327.66 for x in p)
                points.append(p)
                colors.append(tones[j][i] if isinstance(tones, list) else tones)
                if j and (wrap or i+1 < stride):
                    a, b = (j-1)*stride+i, (j-1)*stride+(i+1)%stride
                    faces.append((a, b, b+stride, a+stride))
        if close and wrap:
            faces.extend([tuple(reversed(range(stride))), tuple(range(len(points)-stride, len(points)))])
        if flip:
            faces = [face[::-1] for face in faces]
        self.parts.append((name, code, points, colors, faces))

    def pack(self):
        raw, idx = bytearray(), []
        for name, code, points, colors, faces in self.parts:
            normals = [(0., 0., 0.)]*len(points)
            first = len(raw)//14
            for face in faces:
                # Corner normals use both diagonals, so narrow surfaces and large
                # end faces cannot twist the silhouette along a triangle edge.
                if len(face) <= 4:
                    a, b, c, d = (points[k] for k in (face[0], face[1], face[2], face[-1]))
                    n = unit(cross(minus(c, a), minus(d, b)))
                    for k in face:
                        normals[k] = shift(normals[k], n)
                for i in range(2, len(face)):
                    idx.extend((first+face[0], first+face[i-1], first+face[i]))
            for p, n, color in zip(points, normals, colors):
                raw.extend(struct.pack('<hhhbbbBBBBB', *(round(v*100) for v in p),
                    *(round(k*127) for k in unit(n)), *(round(clamp(k/255)*255) for k in color), code, 255))
        count = len(raw)//14
        assert count <= 65535 and max(idx) < count
        return struct.pack('<II', count, len(idx)) + raw + struct.pack('<%dH' % len(idx), *idx)


# Jaw tip to crown: y, half breadth, face depth, occiput. Nose, eye sockets,
# philtrum and the lower lip are shaped independently of skull width.
PROFILE = [
    (-107.4, 2.3, 57, 52), (-106.2, 9, 64, 44), (-103, 16, 69, 32),
    (-98, 24.5, 71.7, 17), (-92, 34, 72, -2), (-87, 42.1, 72, -26),
    (-81, 49.6, 72.8, -42), (-77, 54.3, 74.8, -51), (-73, 58.5, 75.8, -59),
    (-70.8, 60.5, 76.0, -62), (-68, 63.1, 77.2, -66), (-64, 66.3, 78.6, -71),
    (-58, 70.6, 80.7, -77), (-54, 73.1, 82.5, -81), (-50, 75.3, 84, -84),
    (-47, 76.7, 85.2, -86), (-45, 77.6, 85.9, -87), (-43, 78.6, 86.5, -88),
    (-39, 80.2, 87.7, -90), (-34, 81.9, 88.6, -93), (-27, 83.5, 89.5, -96),
    (-20, 84.3, 89.6, -99), (-12, 84.8, 89.6, -101), (-4, 85.4, 90.7, -102),
    (5, 86.4, 92.3, -102), (16, 87.8, 93.5, -102), (29, 88.3, 94, -99),
    (48, 86, 91, -94), (67, 81, 84.2, -87), (85, 71, 74, -77),
    (100, 57, 57, -67), (112, 39, 38, -52), (120, 16, 9, -22), (121, 1, -4, -6)
]


def section(y):
    k = next((i for i, row in enumerate(PROFILE) if row[0] >= y), len(PROFILE)-1)
    a, b = PROFILE[max(0, k-1)], PROFILE[k]
    return blend(a, b, (y-a[0])/max(.01, b[0]-a[0]))[1:]


def surface(x, y):
    w, f, back = section(y)
    xx = abs(x)
    a = min(1, xx/w)
    # More open cheek planes and a short, gently tapering jaw in profile.
    front = .5*(back+f+(f-back)*sqrt(max(0, 1-.665*a*a-.335*a**5)))
    z = 1.1*bell(xx-43, 21)*bell(y+37, 13)
    z -= 3.55*bell(xx-38, 22)*bell(y+14, 13)
    z += 1.15*bell(xx-32, 27)*bell(y-3, 8)
    nose = 7.3*bell(y+43.8, 7.1)+5.35*bell(y+35, 16)
    z += nose*bell(x, 8.5+.075*abs(y+42))
    z += 2.2*bell(xx-6, 3.5)*bell(y+48, 2.7)
    z += 4.45*bell(x, 15)*bell(y+65, 7)
    z += 1.4*bell(x, 12)*bell(y+74, 3.1)
    z -= 1.*bell(x, 15)*bell(y+69.6, 1.65)
    z += 1.6*bell(x, 16)*bell(y+94, 6.5)
    return front+z*step(1, .72, a)


def face(mesh):
    rows = []
    for j in range(2*len(PROFILE)-1):
        y = 120.5 if j==2*len(PROFILE)-3 else curve(PROFILE, j/(2*len(PROFILE)-2))[0]
        w, f, back = section(y)
        # Concentrate loops around the mouth, bridge and lash lines.
        row = []
        for k in range(-44, 72):
            a = (k/44)*(pi/2) if k <= 44 else pi/2+(k-44)*pi/28
            x = w*sin(a)
            if k <= 44:
                z = surface(x,y)
            else:
                z = (f+back+(f-back)*cos(a))*.5
            row.append((x,y,z))
        rows.append(row)
    mesh.strip('Portrait | facial planes', 1, rows, (251,213,201), close=True)
    for side in (-1, 1):
        ears = []
        for off, scale in [(73,.7),(81,.98),(87,1),(90,.92),(91,.83),(88,.69),(85,.22),(84,.05)]:
            ears.append([(side*(off-2.3*cos(a)), -28+20*sin(a), -3+12*cos(a)-3*sin(a)) if scale==1 else
                         (side*(off-2.3*cos(a)*scale),-28+20*sin(a)*scale,-3+scale*(12*cos(a)-3*sin(a)))
                         for a in [tau*k/20 for k in range(20)]])
        mesh.strip('Portrait | helix', 7, ears, (240,166,160), side<0, close=True)
        eye(mesh, side)

def eye(mesh, side):
    """Curved eye aperture and lash strips. Red and green store a paired
    displacement to the lid seam. The same deltas drive Blender shape keys."""
    def rims(t):
        x = 16.8+41.95*t
        mid = -17.7+3.81*t+.98*t*t
        s = max(0., sin(pi*t))
        return x, mid+8.51*(s**.675)*(1+.22*(t-.5)), mid-6.27*(s**.69)

    def encode(y, z, yc, zc, ink):
        return (y-yc)*255/32, 128+(z-zc)*255/32, ink

    def grid(name, mat, steps, across, make, flip):
        rows, tint = [], []
        for i in range(steps+1):
            ps, cs = zip(*(make(i/steps, j/across) for j in range(across+1)))
            rows.append(ps)
            tint.append(cs)
        mesh.strip('Eyes | '+name, mat, rows, tint, flip, False)

    def white(t, u):
        t = .0005+.999*t
        x, top, low = rims(t)
        y = low + u*(top-low)
        z = surface(x,y)+.55+2.5*sin(t*pi)**.8*sin(pi*u)
        return (side*x,y,z), encode(y,z,low,surface(x,low)+.65,u*255)
    grid('cornea', 2, 36, 10, white, side>0)

    def liner(t, u):
        x, top, low = rims(min(t*1.16, 1.))
        t1 = min(1, t*1.16)
        wing = step(1, 1.16, t*1.16)
        if wing:
            x += 7.5*wing
            top += 4.9*wing**1.7
            low += 3.3*wing**1.7
        thick = (.35+2.76*step(0,.43,t1)+1.57*step(.41,.87,t1))*(1-.987*wing)
        y = top+(u-.21)*thick
        z = surface(x,y)+1.14+u*step(.06,.61,t)*1.44
        yc = low+(u-.44)*thick*.64
        zc = surface(x,yc)+1.06+u*.87
        return (side*x,y,z), encode(y,z,yc,zc,45+u*58)
    grid('upper lid',3,46,3,liner,side>0)

    def plume(a, h, length, sweep):
        def eyelash(t,u):
            x, high, low = rims(a)
            y = high+h*t**1.45+(u-.5)*(1-t*.98)*1.9
            x += length*t
            z = surface(x,y)+1.2+2.8*t+sin(pi*t)*3.4
            yc = low+sweep*t+(u-.5)*(1-t*.98)
            return (side*x,y,z), encode(y,z,yc,surface(x,yc)+1.25+4.1*t,44)
        return eyelash
    for a, h, length, sweep in [(.977,7.3,5.9,.9),(.91,6,5.5,-.7),(.818,4.4,3.6,-1.5),(.728,4.6,2.4,-2.6)]:
        grid('lashes',3,8,1,plume(a,h,length,sweep),side>0)

    def lower(t, u):
        t=.01+.989*t
        x, top, low = rims(t)
        thick=.26+.99*step(.42,.93,t)
        y=low+(u-.78)*thick
        return (side*x,y,surface(x,y)+.83), blend((196,106,105),(70,38,49),step(.38,.86,t))
    grid('waterline',4,37,1,lower,side>0)

    def brow(t,u):
        x=14.7+47.5*t
        y=3.92+7.26*sin(t*2.13)-3.5*t**4+(u-.5)*(.34+3.97*sin(t*pi)**.54)
        return (side*x,y,surface(x,y)+.6+.43*sin(pi*u)), blend((68,50,65),(112,86,106),t*.72+u*.17)
    grid('brow',5,25,2,brow,side>0)
    for k in range(3):
        def lash(t,u):
            x, _, y = rims(.715+k*.078)
            x += (1.14+k*.24)*t+u*(1.1-t)*.66
            y -= t*(1.09+.39*k)
            return (side*x,y,surface(x,y)+.78), (118,65,70)
        grid('lower lash',4,3,1,lash,side<0)


# Each lock has a centre trajectory, changing width and changing convexity.
# R is across the fibres, G is along them, B controls the local dye.
def lock(mesh, name, code, controls, normal=(0,0,1), dye=.84, fold=0., n=18, m=10):
    rows, tones = [], []
    last = None
    for j in range(n+1):
        t = j/n
        cs = curve(controls,t)
        p, width, height = cs[:3], max(.043,cs[3]), max(.04,cs[4])
        tangent = unit(minus(curve(controls,t+.001)[:3],curve(controls,t-.001)[:3]))
        outward = normal(t,p) if callable(normal) else normal
        side = unit(cross(tangent, outward))
        if last and sum(i*j for i,j in zip(side,last)) < 0:
            side = tuple(-v for v in side)
        last = side
        front = unit(cross(side, tangent))
        row, col = [], []
        for k in range(m):
            a = tau*k/m
            u = sin(a)
            ridge = cos(a)
            v = ridge*(.865+.135*ridge**2) + fold*u
            q = shift(shift(p,side,u*width), front, v*height)
            row.append(q)
            tone = (.83+.17*step(-.36,.74,ridge))*(.82+.18*step(0,.21,t))
            col.append(((u*.5+.5)*255, t*255, dye*255*tone))
        rows.append(row)
        tones.append(col)
    mesh.strip(name,code,rows,tones,False,True,True)


def crown(mesh):
    # A full hairline under the parted fringe. Layering continues around
    # the temples and nape so that the camera can orbit above the model.
    skull = [(-95,25,-56,26),(-83,54,-44,45),(-61,75,-35,66),
             (-32,88,-22,79),(-7,94,-8,103),(28,97,-5,110),
             (52,94,-7,105),(76,85,-10,96),(94,74,-10,84),
             (111,61,-9,67),(126,42,-8,49),(134,20,-9,25),(136.5,1,-7,2)]
    rows, shades = [], []
    for j in range(26):
        row, col = [], []
        for k in range(64):
            a = tau*k/64
            t = j/25
            frac = .462*step(-.03,.56,cos(a))
            y,w,z,d=curve(skull,frac+t*(1-frac))
            row.append((w*sin(a),y,z+d*cos(a)))
            col.append((255*(.5+.46*sin(a*10)),(1-t)*255,130+33*t))
        rows.append(row)
        shades.append(col)
    mesh.strip('Hair | underlayer',10,rows,shades,close=True)

    # Sweep the surface from both temples towards a tilted pole at the
    # ponytail. Each clump follows an arc on the same ellipsoid, including
    # the nape under the headset. The finer broken strands follow that flow.
    axis = .606
    az = sqrt(1-axis*axis)
    def shell(s, angle, phase, t, lift):
        a=angle+.066*sin(pi*t)*sin(phase+5*t)+.074*t
        b=1.86+.11*sin(angle*2)+.13*sin(angle)+.078*sin(phase)
        beta=b*(1-t)+.082*t
        xx,up=cos(a)*sin(beta),sin(a)*sin(beta)
        yy=axis*cos(beta)+az*up
        zz=-az*cos(beta)+axis*up
        dr=(1.4*sin(phase+5*t)+lift)*sin(pi*t)**.78
        r=step(-.81,-.024,yy)
        x=s*(99+dr)*xx*(.798+.202*r)
        y=7+(110+r*19+dr)*yy
        z=-8+(100+r*13+dr)*zz+10*(1-r)
        return blend((x,y,z),(-4+s*15*cos(a),87+13*sin(a),-117+5.1*sin(a)),step(.72,1.,t))
    def normal(t,p):
        return unit((p[0]*1.07,(p[1]-7)*.76,p[2]+8))
    for side in (-1,1):
        for i in range(15):
            phi=pi*((i+.49)/15-.5)
            phase=i*4.324+.45*side
            path,detail=[],[]
            for j in range(10):
                t=j/9
                p=shell(side,phi,phase,t,0.)
                width=(14.5+2.1*sin(phase))*(.11+.89*sin((1-t)*1.89))
                if j==0:
                    width*=.23
                    p=shift(p,normal(t,p),-10)
                path.append((*p,width,.42*width+.32))
                if 1<=j<=8:
                    q=shell(side,phi+.051+.043*sin(t*4.1+phase),phase,t,6.65)
                    detail.append((*q,.74 if j in (1,8) else 1.45,.68))
            dye=.536+.268*step(-1.26,.97,phi)+.044*sin(phase)
            lock(mesh,'Hair | swept crown',8 if i>6 else 10,path,normal,dye,side*.13,26,11)
            if i%2==0:
                lock(mesh,'Hair | combed strand',8 if i>6 else 10,detail,normal,dye+.085,side*.14,21,6)
        lock(mesh,'Hair | nape curl',10,[(side*63,-48,-42,2,1),(side*54,-69,-57,4.2,2.6),
            (side*41,-86,-73,4.3,1.5),(side*41,-102,-66,2.6,1.2),
            (side*47,-112,-52,.07,.05)],(side*.76,-.21,-.58),.66,.11,18,7)


def bangs(mesh):
    front=lambda t,p:unit((p[0]*.73, max(0,p[1]-24)*.78, p[2]+3))
    # The large locks leave two unequal openings above the eyes. Set the
    # trajectory of the tips individually, including the thin crossing hairs.
    bangs = [
        (.73, .28, [(18,131,3,6,4),(0,121,58,29,12),(-31,80,85,26,12),(-52,36,82,20,9),(-63,8,77,9,5),(-69,-10,76,.1,.1)]),
        (.85,-.35, [(25,127,14,4,2),(-1,115,62,23,9),(-28,74,97,21,11),(-44,40,98,19,7),(-66,5,89,10,5),(-85,-5,82,.1,.1)]),
        (.83,.22, [(22,132,21,5,3),(28,112,65,19,10),(23,76,97,21,9),(12,35,105,18,9),(-1,4,107,9,5),(-10,-17,109,.1,.1)]),
        (.94,.19, [(16,129,10,6,3),(-11,125,64,19,10),(-35,93,93,21,9),(-50,54,96,17,8),(-77,22,95,9,4),(-104,12,88,.1,.1)]),
        (.94,-.26, [(26,134,8,2,2),(15,125,63,18,9),(4,96,99,20,8),(-14,58,112,20,7),(-36,24,108,9,5),(-49,-3,104,.1,.1)]),
        (.99,.29, [(22,135,2,6,3),(25,117,68,16,6),(15,79,107,16,6),(1,34,115,10,4),(-22,2,113,.1,.1)]),
        (.77,-.33,[(32,130,-2,4,3),(56,106,50,26,12),(66,62,75,26,10),(75,23,68,17,8),(70,-20,53,6,3),(82,-46,51,.1,.1)]),
        (.865,.45,[(26,133,4,3,3),(36,117,60,17,10),(47,80,95,21,9),(55,38,93,15,7),(69,8,84,7,4),(86,-3,77,.1,.1)]),
        (.91,-.3, [(27,133,5,3,1),(37,115,67,13,8),(37,78,99,12,8),(28,40,106,10,5),(16,15,112,.1,.1)]),
        (.90,.18,[(27,133,1,2,1),(54,115,48,13,7),(69,88,65,19,8),(74,48,68,15,6),(91,14,53,6,3),(105,7,41,.1,.1)]),
        (.85,-.2,[(14,128,8,2,1),(-41,117,50,13,8),(-66,77,70,23,10),(-75,37,68,16,5),(-82,4,62,7,4),(-76,-18,61,.1,.1)])
    ]
    for dye, lean, path in bangs:
        lock(mesh,'Fringe | cut',14,path,front,dye,lean,23,12)
    for i,(dye, lean, path) in enumerate(bangs):
        for m in (1,-1):
            strand=[(x+m*(w*.73+3*sin(i*4+j)),y-3*m*sin(j+i*2),z+v*.77+.8,
                     (.19+(.5 if i%3==0 else .19)*sin(j*pi/(len(path)-1))) if w>1 else .05,.23)
                    for j,(x,y,z,w,v) in enumerate(path)]
            lock(mesh,'Fringe | wisp',14,strand,front,.85+.12*m,lean,18,5)
    for i in range(1):
        lock(mesh,'Hair | cowlick',9,[(20,130,16,1.3,1.),(9,149,28,2.8,1.9),
             (-25,163-i*4,33,2.8,1.8),(-67,152-i*5,20,1.8,1.3),(-108,127-i*9,9,.07,.05)],
             (0,0,1),.92-.09*i,.25,18,8)
    for s in (-1,1):
        def pt(*ps):
            return [(s*x,y,z,w,d) for x,y,z,w,d in ps]
        locks = [
            pt((53,98,54,3,1),(77,58,60,17,8),(83,27,48,17,8),(80,-26,49,17,6),(71,-66,55,11,5),(69,-100,63,6,3),(79,-130,66,.1,.1)),
            pt((69,64,41,3,1),(83,44,50,16,7),(84,-23,38,13,6),(78,-58,42,7,3),(60,-87,54,.1,.1)),
            pt((71,61,64,4,2),(80,30,67,11,5),(76,-8,67,8,5),(72,-36,70,5,3),(54,-57,77,.1,.1)),
            pt((78,8,46,2,1),(82,-47,40,7,5),(77,-97,43,7,3),(86,-143+s*9,62,4,2),(79,-177+s*12,78,.08,.09)),
            pt((64,-32,-41,3,2),(76,-54,-35,7,3),(71,-94,-44,5,3),(76,-116,-30,.1,.1)),
            pt((72,-5,51,1,1),(81,-39,55,1.9,.9),(71,-68,63,.94,.73),(54,-78+s*6,84,.08,.08))
        ]
        for j,path in enumerate(locks):
            lock(mesh,'Temple | side lock',11,path,(.37*s,0,.93),.73+(j%4)*.055,s*.34,19,9)
            fine=[(x+4*s,y+2*sin(i),z+w*.6,.62 if w>1 else .05,.29) for i,(x,y,z,w,_) in enumerate(path)]
            lock(mesh,'Temple | loose fibre',11,fine,(.38*s,0,.92),.91,0.,16,5)


def ponytail(mesh):
    # Circumferential strips peel away at different heights near the nape.
    for i in range(14):
        a=i*tau/14
        x,z=cos(a),sin(a)
        h=-230+22*cos(3*a)-25*sin(4*a)
        flow=[(-4+13*x,90,-116+13*z,6,5),(-6+24*x,117+15*z,-144+18*z,17,11),
              (-2+41*x,104+31*z,-176+27*z,17,11),(6+46*x,57,-196+34*z,18,11),
              (2+44*x+8*sin(a*3),-14+13*sin(3*a),-206+39*z+10*x,18,10),
              (-10+42*x+7*sin(a*3),-84,-217+36*z+8*x,17,10),(6+43*x+6*cos(a*2),h*.638,-231+39*z,13,7.5),
              (11+36*x+15*cos(a*3),h*.834,-225+42*z+12*sin(4*a),7.5,4),
              (41*x-3+23*sin(a*3),h,-192+37*z+31*sin(4*a),.1,.1)]
        def outer(t,p):
            return unit((x,.06+z*step(.39,0,t),z))
        lock(mesh,'Tail | ribbon',13,flow,outer,.67+.19*(.5+.5*sin(i*3.3))-.101*z,.29*cos(5*a),38,12)
        if i%2==0:
            route=[(px+4*x+5*sin(j+i),py+7*sin(i+j*.6),pz+10*z,2.15 if j!=8 else .08,1.3 if j!=8 else .08)
                   for j,(px,py,pz,w,d) in enumerate(flow)]
            lock(mesh,'Tail | wisp',12,route,outer,.939,.2,30,7)
    for s in (-1,1):
        for i in range(3):
            lock(mesh,'Tail | flyaway',12,[(-7,91,-120,1,1),(s*29,140,-143,5,3),
                (s*59,113,-177,6,3),(s*66,54,-181,5,2),(s*45,-47,-201,4,2),
                (s*68,-139+14*i,-212+i*11,3,1.4),(s*(42+i*18),-185+i*14,-168-i*19,.06,.08)],
                (.5*s,.2,.97),.79+.055*i,s*.45,25,7)


def trim(mesh):
    # Padded over-ear headset, overmoulded ends, hinge and a flexible boom.
    rubber, cushion, shell = (33,32,40),(55,49,55),(64,62,74)
    metal, lining, safety = (116,114,126),(43,43,50),(228,101,41)

    def pipe(name, code, color, controls, facing=(0,0,1), n=12, m=8):
        rings = []
        for i in range(n+1):
            t=i/n
            x,y,z,w,d=curve(controls,t)
            direction=unit(minus(curve(controls,t+.001)[:3],curve(controls,t-.001)[:3]))
            normal=(facing(t) if callable(facing) else facing)
            h=unit(cross(direction,normal))
            v=cross(h,direction)
            rings.append([shift(shift((x,y,z),h,w*sin(a)),v,d*cos(a)) for a in [tau*k/m for k in range(m)]])
        mesh.strip(name,code,rings,color,close=True)

    for i in range(3):
        mat = [22,23,22][i]
        center = (-4,84+i*5,-110-i*5)
        pipe('Tail | wrap', mat, [rubber,safety,shell][i],
             [(*shift(center,(0,.72,-.7),k),25+.83*i+d,25+i+d) for k,d in [(-4,0),(-3,1),(3,1),(4,0)]],
             (1,0,0),6,24)
    for i in range(2):
        p=(56+5*i,49-13*i,104-3*i)
        q=(87+5*i,72-12*i,69-5*i)
        for w,off,mat,color in [(3.7,0,18,rubber),(2.8,1.6,21,safety),(0.46,3.1,18,(255,177,94))]:
            seq=[]
            for t,s in [(0,.52),(.056,1),(.46,1),(.94,1),(1,.52)]:
                x,y,z=blend(p,q,t)
                seq.append((x+.62*off,y,z+.74*off+4.2*sin(pi*t),w*s,s*(1.6 if w>1 else .33)))
            pipe('Hair | enamel pin',mat,color,seq,(.6,0,.8),10)
    # Headband is removable independently from the cap and the clips.
    for r,z,w,d,mat,color in [(0,0,12,4,30,cushion),(5,0,11.2,2.3,30,rubber),
                             (5,10,1.04,1.58,31,metal),(5,-10,1,1.3,30,shell)]:
        band=[]
        for j in range(17):
            t=-1.466+2.932*j/16
            band.append(((111+r)*sin(t),4+(140+r)*cos(t),-9+z,w,d))
        pipe('Comms | band',mat,color,band,lambda t:(sin(-1.466+2.932*t),cos(-1.466+2.932*t),0),40)
    for s in (-1,1):
        def ear(code,c,x,y,z,w,h,depth,r,style=2,m=28):
            def p(a):
                return (abs(a)**(2/style))*(1 if a>=0 else -1)
            rows=[]
            edge=min(.95*r,w*.79,h*.79,depth*.49)
            for u,trim in [(0,edge),(.32*edge,.32*edge),(edge,0),(depth-edge,0),(depth-.27*edge,.29*edge),(depth,edge)]:
                rows.append([(s*(x+u), y+(h-trim)*p(sin(a)), z+(w-trim)*p(cos(a))-.115*h*p(sin(a))) for a in [k*tau/m for k in range(m)]])
            mesh.strip('Comms | earcup',code,rows,c,s>0,close=True)
        ear(32,rubber,82,-23,-6,35,48,21,9,2.66)
        ear(32,cushion,88,-23,-6,36,49,10,4,2.65)
        for x in [89,95,98]:
            ear(32,lining,x,-23,-6,36.3,49.3,1.25,.8,2.65)
        ear(33,metal,102,-22,-6,35,46,3,1.5,2.61)
        ear(32,lining,104,-22,-6,34,45,10,4,2.8)
        ear(32,rubber,112,-22,-6,29,38,8,3,3.33)
        ear(32,shell,114,-22,-6,26,36,11,5,3.8)
        ear(32,lining,124,-22,-6,23,32,3,1.3,3.1)
        ear(32,shell,126,-22,-6,21,30,3,1.25,4)
        ear(32,rubber,128,-16,-18,6.8,16.9,3.8,2.3,4,16)
        ear(33,safety,131,-13,-18,4.9,11,3,1.3,4,16)
        ear(32,(250,170,98),133.8,-14,-18,1.4,5.5,.5,.18,4,10)
        for j in range(4):
            ear(32,lining,128,-40+3*j,0,7.3,1.02,2,.7,4,12)
        for y in (-43,3):
            ear(33,metal,128.3,y,5,2.37,2.37,1.65,.66,2,12)
            ear(32,rubber,129.7,y,5,1.14,1.14,.6,.16,2,8)
        for a in (-1,1):
            pipe('Comms | cradle',33,shell,
                 [(s*109,33,-9,4,3),(s*113,22,a*15-8,4,3),
                  (s*115,6,a*29-8,3,2.8),(s*111,-21,a*35-5,3,3)],
                 (s,0,0),14)
        ear(32,rubber,100,32,-11,15,11,16,3,5,20)
        ear(33,shell,115,32,-11,14,10,4,1.85,5,20)
        ear(32,safety,118,32,-11,6,1.85,2,.8,4,12)
    pipe('Comms | boom',32,lining,[(113,-39,21,3.3,3.3),(107,-52,52,2.1,2.1),
        (86,-68,85,1.9,1.9),(46,-79,103,1.85,1.85)],(0,1,0),22,10)
    for x,z,w,m,color in [(48,106,4,33,metal),(43,109,4.5,32,rubber),(34,113,5.45,32,shell),
                          (28,115,5.4,32,lining),(23,116,5,32,rubber)]:
        pipe('Comms | capsule',m,color,[(x+t+4,-79.3+t*.04,z-4-.32*t,w*f,w*f)
                   for t,f in [(-4,.8),(-3,1),(3,1),(4,.86)]],(0,1,0),5,10)


def build():
    mesh=Head()
    face(mesh)
    crown(mesh)
    bangs(mesh)
    ponytail(mesh)
    trim(mesh)
    return mesh


if __name__ == '__main__':
    count,length=struct.unpack_from('<II',build().pack())
    print(f'Silver H | {count:,} vertices, {length//3:,} triangles.')
