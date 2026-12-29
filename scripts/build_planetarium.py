"""Bangkok Planetarium, before the 2026 refit. Run with Blender -b -P this_file -- [block|test|build|render] [camera ...]."""
from pathlib import Path
import bpy, bmesh, math, sys, json, random
from math import sin,cos,pi,tau,sqrt,atan2,radians,ceil
from mathutils import Vector as V, Matrix, Euler
root=Path(__file__).resolve().parents[1]
out=root/'output'
for d in (out/'renders',root/'work'): d.mkdir(exist_ok=True,parents=True)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
mode=args[0] if args else 'all'
block=mode=='block'
rng=random.Random(1964)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.unit_settings.system='METRIC'
S.unit_settings.scale_length=1
S.name='Ekkamai | Mark IV era'
S.render.engine='CYCLES'
S.cycles.max_bounces=4
S.cycles.diffuse_bounces=2
S.cycles.use_denoising=True
S.cycles.seed=1964
S.render.resolution_percentage=100
S.render.image_settings.file_format='PNG'
S.render.image_settings.color_mode='RGB'
S.render.image_settings.compression=18
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
C={}
for name in 'EXTERIOR DOME_SHELL ENTRANCE THEATER PROJECTION_SCREEN SEATS AISLES ZEISS_PROJECTOR DIGITAL_PROJECTORS SIGNAGE LIGHTING CAMERAS GROUND'.split():
 c=C[name]=bpy.data.collections.new(name)
 S.collection.children.link(c)
# Estimates in metres except for the supplier screen radius.
R=10.3
F=.6
Z=F+2.78
RO=11.2
H=6.92
W=16.5
L=-7.65
U=L+W
Y=-15.85
DECK=5.94
BACK=14.7
LEFT=-17.2
RIGHT=15.1
plan=[(LEFT,-11.8),(-9.6,-11.8),(-9.6,-13.7),(L,Y),(U,Y),(U+1.35,Y-1.18),(13.45,Y-1.18),(RIGHT,-13.35),(RIGHT,BACK),(LEFT,BACK)]
def rgb(h):
 return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def mat(n,h,r=.5,m=0,e=0,grain=0):
 a=bpy.data.materials.new(n)
 a.use_nodes=True
 a.diffuse_color=rgb(h)
 a.roughness=r
 a.metallic=m
 t=a.node_tree
 b=t.nodes.get('Principled BSDF')
 for k,v in [('Base Color',rgb(h)),('Roughness',r),('Metallic',m),('Emission Color',rgb(h)),('Emission Strength',e)]: b.inputs[k].default_value=v
 if grain:
  co=t.nodes.new('ShaderNodeTexCoord'); co.location=(-850,-200)
  noise=t.nodes.new('ShaderNodeTexNoise');noise.location=(-640,-200)
  noise.inputs['Scale'].default_value=grain
  bump=t.nodes.new('ShaderNodeBump');bump.location=(-330,-140)
  bump.inputs['Strength'].default_value=.21
  bump.inputs['Distance'].default_value=.012 if grain<10 else .0015
  for src,port,dst,p in [(co,'Object',noise,'Vector'),(noise,'Fac',bump,'Height'),(bump,'Normal',b,'Normal')]:t.links.new(src.outputs[port],dst.inputs[p])
 return a
white=mat('Ceramic white | enamel','e7e8e5',.39,.08)
panels=[white,mat('Cool porcelain','e0e4e5',.42,.08),mat('Pearl coating','eaebe8',.4,.08)]
roof=mat('Dome | chalk membrane','fffef8',.71,0,0,3)
conc=mat('Cast concrete','aeafaa',.76,0,0,9)
dark=mat('Reveals | charcoal','242932',.52)
glass=mat('Smoke | blue reflective glass','172837',.13,.48)
brass=mat('Anodised bronze | letters','c57625',.32,.58)
screen=mat('Perforated aluminium | projection surface','dfe3ee',.78,0,.54)
gray=mat('Studio matte','91999f',.86)
def obj(n,data,p=(0,0,0),c=None):
 o=bpy.data.objects.new(n,data)
 C[c or group].objects.link(o);o.location=p
 return o
def mesh(n,vs,fs,a,p=(0,0,0),b=0,smooth=False):
 d=bpy.data.meshes.new(n);d.from_pydata(vs,[],fs);d.update()
 if a:d.materials.append(a)
 if smooth:
  for poly in d.polygons:poly.use_smooth=True
 o=obj(n,d,p)
 if b:
  mod=o.modifiers.new('Eased edges','BEVEL')
  mod.width=b;mod.segments=3 if b>.024 else 2;mod.harden_normals=True
 return o
def prism(n,vs,delta,a,b=0):
 k=len(vs);v=[V(q) for q in vs]
 if sum((u.cross(w) for u,w in zip(v,v[1:]+v[:1])),V()).dot(V(delta))<0:v.reverse()
 return mesh(n,v+[q+V(delta) for q in v],[tuple(reversed(range(k))),tuple(range(k,k*2))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)],a,b=b)
def box(n,p,d,a,b=0,rot=None):
 x,y,z=[i/2 for i in d]
 o=mesh(n,[(i*x,j*y,k*z) for k in [-1,1] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],a,p,b)
 if rot:o.rotation_euler=rot
 return o
def polar(r,t,z):return V((r*cos(t),r*sin(t),z))
def lathe(n,profile,a,p=(0,0,0),N=96,closed=False,invert=False,span=(0,tau)):
 vs=[];fs=[];rings=[]
 full=abs(span[1]-span[0]-tau)<1e-5
 for r,z in profile:
  if r<1e-6:rings.append([len(vs)]*(N+1));vs.append((0,0,z))
  else:
   rings.append([len(vs)+i%(N+int(not full)) for i in range(N+1)])
   vs.extend(polar(r,span[0]+(span[1]-span[0])*i/N,z) for i in range(N+int(not full)))
 if closed:rings.append(rings[0])
 for A,B in zip(rings,rings[1:]):
  for i in range(N):
   f=tuple(dict.fromkeys([A[i],A[i+1],B[i+1],B[i]]))
   fs.append(f[::-1] if invert else f)
 o=mesh(n,vs,fs,a,p,smooth=True)
 if closed or len(profile)<=4:o.data.set_sharp_from_angle(angle=.55)
 return o
def cyl(n,p,r,h,a,N=48):
 return lathe(n,[(0,-h/2),(r,-h/2),(r,h/2),(0,h/2)],a,p,N)
def rod(n,p,q,r,a,N=12):
 u=V(q)-V(p)
 o=cyl(n,(V(p)+V(q))/2,r,u.length,a,N)
 o.rotation_euler=u.to_track_quat('Z','Y').to_euler()
 return o
def ring(n,r,z,w,h,a,span=(0,tau),N=160):
 return lathe(n,[(r-w/2,z-h/2),(r+w/2,z-h/2),(r+w/2,z+h/2),(r-w/2,z+h/2)],a,N=N,closed=True,span=span)
def sky():
 w=S.world=bpy.data.worlds.new('Soft daylight')
 w.use_nodes=True;t=w.node_tree
 bg=t.nodes.get('Background')
 bg.inputs[0].default_value=(.56,.745,1,1);bg.inputs[1].default_value=.82
 sun=bpy.data.lights.new('Midmorning','SUN');sun.energy=3.63;sun.angle=.13;sun.color=(1,.908,.78)
 o=obj('Sun',sun,(0,0,22),'LIGHTING');o.rotation_euler=(.96,-.58,-.19)
sky()
def masses():
 global group
 group='GROUND'
 box('Display base',(-1,-.9,-.155),(40,39,.29),gray,.12)
 group='EXTERIOR'
 prism('Perimeter foundation',[(x,y,0) for x,y in plan],(0,0,F-.08),conc,.012)
 # Roof cut-out with radial correspondence to the perimeter
 vs=[];fs=[]
 for (x,y),(x1,y1) in zip(plan,plan[1:]+plan[:1]):
  for j in range(20):
   u=x+(x1-x)*j/20;v=y+(y1-y)*j/20;t=atan2(v,u)
   vs.extend([(u,v,DECK),polar(10.6,t,DECK),polar(10.6,t,DECK-.24),(u,v,DECK-.24)])
 for i in range(0,len(vs),4):
  for j in range(4):
   k=(j+1)%4
   fs.append((i+j,(i+4+j)%len(vs),(i+4+k)%len(vs),i+k))
 mesh('Flat roof | circular opening',vs,fs,conc)
 group='DOME_SHELL'
 # The outer cladding terminates at the roof flashing. Only the screen
 # continues down to the indoor horizon, inside the closed cylindrical drum.
 seam=math.asin((DECK-.05-Z)/RO)
 profile=[seam+(pi/2-seam)*i/72 for i in range(73)]
 canopy=lathe('White structural hemisphere',[(RO*cos(a),RO*sin(a)) for a in profile],roof,(0,0,Z),192)
 skin=canopy.modifiers.new('Outer skin | estimate','SOLIDIFY');skin.thickness=.075;skin.offset=-1
 ring('Auditorium upper enclosure',10.54,(Z+DECK)/2,.16,DECK-Z+.015,dark,N=192)
 group='PROJECTION_SCREEN'
 lathe('Screen | inward 20.60 m',[(R*cos(i*pi/160),R*sin(i*pi/160)) for i in range(81)],screen,(0,0,Z),192,invert=True)
 group='THEATER'
 cyl('Level auditorium floor',(0,0,F-.04),10.5,.08,dark,160)
 if block:ring('Drum',10.4,(F+Z)/2,.2,Z-F,conc)
 group='ENTRANCE'
 box('Entry hood',(-13.4,-13.23,4.64),(7.6,2.86,2.10),white,.02)
 for i in range(4):box('Step',(-13.4,-13.48+i*.32,.075*(i+1)),(7.56,.32,.15*(i+1)),conc)
 if block:
  group='EXTERIOR'
  for j,(a,b) in enumerate(zip(plan,plan[1:]+plan[:1])):
   x,y=a;u,v=b
   box('Study',((x+u)/2,(y+v)/2,H/2),(math.dist(a,b),.18,H),glass if j==0 else white,0,(0,0,atan2(v-y,u-x)))
  box('Inscription zone',(L+W*.6,Y-.14,H*.85),(W*.6,.1,.88),brass)
masses()
views={
 'front':((1,-49,2.05),(-.7,-6,5.65),34),
 'front-left':((-29,-45,2.7),(-.5,-5,5.7),33),
 'front-right':((23,-47,2.5),(.3,-5,5.7),34.7),
 'aerial':((32,-43,38),(0,-1,3.0),30.6),
 'rear':((-29,44,9),(-1,2,5),35),
 'auditorium':((-3.68,-6.375,2.33),(0,0,2.87),18.8),
 'optics':((-3.24,-2.61,2.22),(-.21,0,3.47),30),
 'projector':((2.05,-5.65,2.58),(0,0,2.78),31),
 'digital':((1.65,-3.8,2.52),(.07,-1.809,1.69),33),
 'gallery':((-14.8,-8.93,2.26),(-10.41,-1.1,2.03),23),

 'cutaway':((16,-21,24),(0,0,1.38),34),
 'entrance':((-19,-23,2.2),(-12.6,-12.8,3.1),29),
 'portal':((0,-13.85,1.95),(0,-10.6,1.994),19.5),
 'section':((9,-52,23),(-.95,0,4.3),46),
 'facade':((2,-36,2.4),(.7,Y,3.95),37)}
def cameras():
 for k,(p,q,l) in views.items():
  cam=bpy.data.cameras.new(k);cam.lens=l;cam.clip_start=.04
  o=obj(k,cam,p,'CAMERAS');o.rotation_euler=(V(q)-V(p)).to_track_quat('-Z','Y').to_euler()
 S.camera=bpy.data.objects['front']
cameras()
def shoot(k,w,samples):
 S.camera=bpy.data.objects[k]
 S.render.resolution_x=w;S.render.resolution_y=round(w*.6)
 S.cycles.samples=samples
 S.render.filepath=str((root/'work' if mode in ['block','test'] else out/'renders')/(mode+'-'+k if mode in ['block','test'] else k))+'.png'
 bpy.ops.render.render(write_still=True)
if block:
 for k in ('front','front-right','front-left'):shoot(k,640,3)


steel=mat('Satin nickel','acb3b9',.25,.84)
alu=mat('Window mullions','69717a',.32,.68)
joint=mat('Open joint','54575a',.72)
pane2=mat('Low-E bronze','302a33',.16,.45)
blue=mat('Entry | indigo solar glass','112846',.19,.31)
rubber=mat('Neoprene','13161e',.58)
light=mat('Warm white','ffeac4',.23,0,3)
letterdata=json.loads((root/'scripts'/'lettering.json').read_text(encoding='utf-8-sig'))
def label(i,x,y,z,w,h,depth,a,angle=0):
 row=letterdata[i];n=row['text'];cur=bpy.data.curves.new(n,'CURVE')
 cur.dimensions='2D';cur.fill_mode='BOTH';cur.extrude=depth/2
 paths=[list(zip(q[::2],q[1::2])) for q in row['paths']]
 xx,yy=zip(*(p for line in paths for p in line))
 for line in paths:
  if line[0]==line[-1]:line.pop()
  if len(line)<3:continue
  sp=cur.splines.new('POLY');sp.points.add(len(line)-1);sp.use_cyclic_u=True
  for v,(u,t) in zip(sp.points,line):
   v.co=(w*((u-min(xx))/(max(xx)-min(xx))-.5),h*((t-min(yy))/(max(yy)-min(yy))-.5),0,1)
 cur.materials.append(a)
 o=obj(n,cur,(x,y,z));o.rotation_euler=(pi/2,0,angle)
 return o
def plane(a,b):
 x,y=a;u,v=b;t=atan2(v-y,u-x)
 def P(l,d,z):return V((x+l*cos(t)+sin(t)*d,y+l*sin(t)-cos(t)*d,z))
 def B(n,l,d,z,w,depth,h,m,bevel=0):
  return box(n,P(l,d,z),(w,depth,h),m,bevel,(0,0,t))
 def Q(n,points,d,depth,m,bevel=0):
  return prism(n,[P(l,d,z) for l,z in points],P(0,-depth,0)-P(0,0,0),m,bevel)
 return P,B,Q,math.dist(a,b)
def lineclip(points,k,slope,sign):
 outp=[]
 for a,b in zip(points,points[1:]+points[:1]):
  da=(a[0]-slope*a[1]-k)*sign;db=(b[0]-slope*b[1]-k)*sign
  if da>=0:outp.append(a)
  if da*db<0:outp.append(tuple(i+(j-i)*da/(da-db) for i,j in zip(a,b)))
 return outp
# Distances down from top and pairs of aperture ends at the top edge, in fractions
courses=[0,.087,.139,.197,.268,.342,.414,.556,.63,.704,.778,.846,.898,1]
slits={1:[(0,.135)],3:[(.082,.202)],5:[(.036,.144)],7:[(.263,.385),(.501,.681)],9:[(.137,.319),(.621,.928)],11:[(.263,.563),(.867,1.055)]}
def facade():
 global group
 group='EXTERIOR'
 P,B,Q,D=plane(plan[3],plan[4])
 B('Shadow backing',D/2,-.24,H/2,D,.15,H,joint)
 B('Kick',D/2,-.062,.065,D,.15,.13,conc)
 for j,(a,b) in enumerate(zip(courses,courses[1:])):
  z1=H*(1-a);z0=max(.13,H*(1-b));g=.012
  slope=.38*W/H
  windows=[(x*W-slope*z1,y*W-slope*z1) for x,y in slits.get(j,[])]
  ks=[-10]+[W*x-slope*H for x in (.293,.595,.897,1.199)]+[22]
  for pair in windows:
   for k in pair:
    nearest=min(ks,key=lambda c:abs(c-k))
    if abs(nearest-k)>.51:ks.append(k)
  ks.sort()
  for lo,hi in zip(ks,ks[1:]):
   gl=any(x-.18<(lo+hi)/2<y+.18 for x,y in windows)
   def patch(l,r,s,t,n,d,dep,m,bv):
    pts=lineclip(lineclip([(0,s),(W,s),(W,t),(0,t)],l,slope,1),r,slope,-1)
    if len(pts)>2 and max(p[0] for p in pts)-min(p[0] for p in pts)>.001:Q(n,pts,d,dep,m,bv)
   if not gl:
    patch(lo+g,hi-g,z0+g*.76,z1-g*.76,'Folded cassette %02d'%j,.035,.192,rng.choice(panels),.004)
   else:
    patch(lo,hi,z0,z1,'Bevel reveal',-.086,.077,rubber,.003)
    patch(lo+.084,hi-.084,z0+.05,z1-.05,'Tinted ribbon',-.077,.009,glass if j%3 else pane2,0)
    for p in range(1,ceil((hi-lo)/1.32)):
     x=lo+(hi-lo)*p/ceil((hi-lo)/1.32)+slope*(z0+z1)/2
     if 0<x<W:B('Glazing bar',x,-.066,(z0+z1)/2,.028,.029,z1-z0-.05,alu)
 group='SIGNAGE'
 label(0,L+W*.60,Y-.14,H*.858,W*.599,1.12,.128,brass)
 label(1,L+W*.694,Y-.13,H*.719,W*.411,.417,.116,brass)
 group='EXTERIOR'
 for j in [1,2,4,5,6,7,8,9]:
  P,B,Q,D=plane(plan[j],plan[(j+1)%len(plan)])
  top=H if j in (2,4,5,6) else 6.24
  B('Wall core %02d'%j,D/2,-.18,top/2,D,.19,top,joint)
  zs=[0]+[H*(1-v) for v in reversed(courses[1:]) if .02<H*(1-v)<top]+[top]
  if j==2:zs=[0,.59,3.21]+[z for z in zs if z>3.25]
  if j in (7,8,9):zs=[0,1.48,2.97,4.42,5.86,top]
  for iz,(z0,z1) in enumerate(zip(zs,zs[1:])):
   glassband=(j==2 and (iz in [len(zs)-7,len(zs)-5,len(zs)-3] or iz==1)) or (j==4 and iz==1)
   count=ceil(D/3.5) if j>6 else 1
   if j==4 and glassband:
    Q('End of low slot',[(0,z0),(.37,z0),(.68,z1),(0,z1)],-.025,.057,glass)
    Q('Corner infill',[(.37,z0),(D,z0),(D,z1),(.68,z1)],.034,.12,white)
    continue
   if j==2 and glassband and iz!=1:
    left=D*(.48 if iz==len(zs)-5 else .62)
    Q('Chamfer glazing',[(left-.34,z0),(D,z0),(D,z1),(left,z1)],-.025,.057,glass)
    Q('Chamfer cladding',[(0,z0+.009),(left-.34,z0+.009),(left,z1-.009),(0,z1-.009)],.034,.126,white,.004)
    continue
   if glassband:count=ceil(D/.7)
   for f in range(count):
    w=D/count
    if glassband:
     B('Return light',w*(f+.5),-.064,(z0+z1)/2,w-.035,.048,z1-z0-.04,blue if iz<6 else glass)
     B('Return frame',w*f,0,(z0+z1)/2,.047,.102,z1-z0,alu)
    else:
     for lo,hi in ([(-12,D*.46-3.5),(D*.46-3.5,14)] if j in (5,6,1) else [(-50,50)]):
      points=[(f*w+.003,z0+.008),((f+1)*w-.003,z0+.008),((f+1)*w-.003,z1-.008),(f*w+.003,z1-.008)]
      points=lineclip(lineclip(points,lo+.011,.84,1),hi-.011,.84,-1)
      if len(points)>2:Q('Return cladding',points,.034,.126,rng.choice(panels),.004)
  B('Corner cap',0,-.058,top/2,.07,.19,top,white,.006)
  B('Coping',D/2,-.069,top+.017,D+.015,.247,.042,white,.008)
  if j==5:
   B('Service reveal',D*.5,.053,1.73,2.51,.057,3.46,dark)
   for s in [-1,1]:
    B('Service leaf',D*.5+s*.617,.094,1.73,1.227,.078,3.41,white,.01)
    for z in (.45,1.64,2.99):B('Hinge',D*.5+s*1.217,.14,z,.039,.042,.158,steel)
   B('Latch',D*.5-.11,.175,1.22,.18,.08,.05,alu,.012)
 # Low faceted apron behind the parapet seen from the forecourt
 for a,b in [((-5,-11.26),(-1.25,-12.23)),((-1.25,-12.23),(4.95,-11.05))]:
  P,B,Q,D=plane(a,b)
  B('Roof upstand',D/2,0,6.35,D,.19,.82,white,.01)
  B('Flashed cap',D/2,0,6.807,D,.26,.111,white,.009)
  for i in range(1,4):B('Cap joint',i*D/4,.1,6.38,.019,.013,.837,alu)
 ring('Dome flashing',10.938,6.02,.176,.23,white)
 ring('Drip edge',11.05,5.98,.067,.074,alu)
 group='DOME_SHELL'
 for j in range(1,13):
  a=.24+.093*j
  ring('Membrane lap',RO*cos(a),Z+RO*sin(a),.013,.012,panels[1],N=192)
 group='ENTRANCE'
 box('Entry landing',(-13.4,-12.075,.30),(7.6,.57,.6),conc)
 box('Entry beam',(-13.4,-11.805,4.89),(7.61,.27,2.7),white,.012)
 box('Fascia crown',(-13.4,-13.18,5.815),(7.57,2.8,.25),panels[1],.015)
 box('Fascia lip',(-13.4,-13.14,6.106),(7.48,2.7,.332),white,.018)
 for z in (4.32,5.08,5.67):box('Horizontal reveal',(-13.4,-14.665,z),(7.59,.013,.021),joint)
 for x in (-16.8,-12.84):
  rod('Raking joint',(x,-14.663,3.6),(x+1.93,-14.663,5.69),.012,joint)
 for x in [-16.97,-9.86]:
  for i in range(4):box('Portal pier',(x,-14.06,.45+i*.9),(.44,.51,.896),white,.006)
 for j in range(8):
  x=-17.2+(j+.5)*.95
  box('Smoked entrance leaf',(x,-11.82,1.87),(.92,.059,2.53),blue,.009)
  box('Transom',(x,-11.82,3.36),(.92,.06,.4),glass)
  box('Stile',(x-.475,-11.88,2.08),(.048,.098,2.96),alu,.003)
  for z in (.65,3.156):box('Shoe rail',(x,-11.88,z),(.95,.09,.084),alu,.005)
  if j in [2,3,4,5]:
   u=x+(.37 if j%2==0 else -.37)
   rod('Pull',(u,-12.003,1.42),(u,-12.003,2.14),.022,steel)
   for z in (1.46,2.1):rod('Fixing',(u,-12,z),(u,-11.84,z),.019,steel)
 for j in range(4):box('Tread edge',(-13.4,-13.613+.32*j,.15*(j+1)),(7.54,.036,.007),alu)
 for x in [-16.46,-10.34]:
  for y,z in [(-13.54,.15),(-12.45,.6)]:rod('Newel',(x,y,z),(x,y,z+.88),.026,steel)
  for z in (.65,1.03):rod('Stair handrail',(x,-13.57,z),(x,-12.4,z+.48),.029,steel)
 for x in [-15.7,-13.4,-11.1]:
  box('Soffit lamp',(x,-13.15,3.58),(.94,.24,.029),light,.01)
if not block:facade()
if mode=='testface':
 mode='test'
 for k in args[1:]:shoot(k,900,5)
 mode='testface'

# Auditorium. Local +Y points toward the centre for a chair at the south aisle.
SECTORS=6
ROWS=[3.64+1.04*j for j in range(6)]
AISLE=.91
PITCH=.578
BASE=-pi/2
STEP=tau/SECTORS
GR=2.56
fabric=mat('Salmon | padded velour','ad6659',.62,0,0,145)
piping=mat('Seat | welt','995649',.61)
shell=mat('Recliner | moulded back','242331',.44)
floor=mat('Rubber aisle','787984',.39,0,0,25)
seatfloor=mat('Underseat | graphite','535461',.55,0,0,25)
curtain=mat('Pleated smoke velvet','595773',.87)
wall=mat('Acoustic charcoal','383744',.77)
red=mat('Floor strip | ruby','ff3927',.35,0,.095)
cove=mat('Horizon | tunable','dae4ff',.42,0,4)
colors=[mat('Fluting | '+n,h,.62,0,.14) for n,h in [('petrol','158ab3'),('lagoon','186387'),('marine','273861'),('wine','73213c'),('crimson','9a2739')]]
def bake_piece(o):
 if not len(o.modifiers):return
 dg=bpy.context.evaluated_depsgraph_get()
 d=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg)
 o.modifiers.clear();o.data=d
def combine(n,items):
 # One local mesh with material indices for an entire recliner or optical module
 vs=[];fs=[];idx=[];smooth=[];materials=[]
 bpy.context.view_layer.update()
 for o in items:
  bake_piece(o)
  m=o.data;offset=len(vs)
  vs.extend(o.matrix_world@p.co for p in m.vertices)
  for f in m.polygons:
   fs.append(tuple(offset+k for k in f.vertices));smooth.append(f.use_smooth)
   a=m.materials[f.material_index]
   if a not in materials:materials.append(a)
   idx.append(materials.index(a))
  bpy.data.objects.remove(o,do_unlink=True)
 o=mesh(n,vs,fs,None)
 for a in materials:o.data.materials.append(a)
 for p,i,s in zip(o.data.polygons,idx,smooth):p.material_index=i;p.use_smooth=s
 return o
def seat_mesh():
 parts=[]
 def pad(n,p,d,m,b,tilt=0):
  parts.append(box(n,p,d,m,b,(tilt,0,0)))
 for s in [-1,1]:
  x=s*.232
  pad('Anchor',(x,0,.012),(.066,.285,.024),dark,.006)
  pad('Standard',(x,-.025,.231),(.044,.104,.441),rubber,.009,.09)
  pad('Arm panel',(x,.025,.432),(.059,.39,.391),fabric,.027,-.035)
  pad('Welt',(x,.026,.631),(.078,.491,.055),piping,.025)
  pad('Elbow roll',(x,.028,.67),(.081,.494,.076),fabric,.034)
  parts.append(rod('Pivot',(x,-.14,.43),(x+s*.035,-.14,.43),.029,alu))
 pad('Pan',(0,.065,.357),(.433,.496,.073),shell,.031,.08)
 pad('Cushion',(0,.063,.443),(.429,.501,.136),fabric,.064,.08)
 pad('Back shell',(0,-.277,.763),(.46,.091,.844),shell,.042,.345)
 pad('Back',(0,-.227,.783),(.477,.131,.831),fabric,.061,.345)
 for i,(z,h) in enumerate([(.586,.212),(.794,.224),(1.045,.305)]):
  y=-.094-(z-.58)*.357
  pad('Bolster',(0,y,z),(.429,.132,h),fabric,.063,.345)
  for s in [-1,1]:pad('Edge roll',(s*.186,y+.015,z),(.085,.116,h*.97),fabric,.039,.345)
 pad('Head seam',(0,-.209,.916),(.367,.015,.009),piping,.004,.345)
 chair=combine('Recliner master',parts)
 for f in chair.data.polygons:f.use_smooth=True
 chair.data.set_sharp_from_angle(angle=.74)
 return chair
def seats():
 global group
 group='SEATS'
 master=seat_mesh();d=master.data;d.name='Linked recliner | salmon, shell and steel'
 bpy.data.objects.remove(master,do_unlink=True)
 counts=[]
 for i,r in enumerate(ROWS):
  margin=math.asin(AISLE/2/r)
  count=min(int((STEP-2*margin)*r/PITCH),int((STEP-2*margin)/(2*math.atan(.278/(r-.27)))))
  counts.append(count)
  for j in range(SECTORS):
   a=BASE+j*STEP
   for k in range(count):
    t=a+margin+(STEP-2*margin)*(k+.5)/count
    o=obj('Bank %s | row %d · %02d'%(chr(65+j),i+1,k+1),d,polar(r,t,F+.01))
    o.rotation_euler.z=t+pi/2
 S['Chairs per sector']=counts
 group='AISLES'
 cyl('Aisle finish',(0,0,F+.002),10.32,.004,floor,192)
 for j in range(SECTORS):
  a=BASE+j*STEP
  vs=[]
  for i in range(47):
   for r in (3.14,9.34):
    off=math.asin(AISLE*.51/r)
    vs.append(polar(r,a+off+(STEP-2*off)*i/46,F+.009))
  mesh('Bank inset',vs,[(i,i+1,i+3,i+2) for i in range(0,92,2)],seatfloor)
  for s in (-1,1):
   p=polar(6.07,a,F+.012)+polar(s*.392,a+pi/2,0)
   box('Inlaid guide',p,(6.36,.038,.014),dark,.004,(0,0,a))
   box('Red light line',p+V((0,0,.008)),(6.35,.019,.008),red,.003,(0,0,a))
 ring('Rail toe strip',GR,F+.018,.084,.025,alu)
def drapes(a,closed):
 for s in (-1,1):
  vs=[];fs=[]
  for j in range(19):
   z=j/18
   for k in range(41):
    v=k/40
    gap=0 if closed else .75*(1-z**6)*(.61+.39*sin(z*pi))
    u=s*(gap+(1.06-gap)*v)
    vs.append(polar(10.27-.048*cos(14*pi*v)-.13*(1-z)*z,a+u/10.3,F+.023+2.12*z))
    if j*k:
     i=len(vs)-1;face=(i-42,i-41,i,i-1);fs.append(face if s==-1 else face[::-1])
  mesh('Velvet at opening',vs,fs,curtain,smooth=True)
exitgreen=mat('Exit sign','166d51',.5,0,.69)
def theater():
 global group
 group='THEATER'
 ring('Horizon drum',10.42,Z-.31,.34,.62,wall)
 ring('Lower shadow line',10.22,Z-.468,.08,.044,rubber)
 ring('Continuous cove',10.22,Z-.073,.19,.144,dark)
 ring('NanoDimmer wash',10.17,Z+.012,.128,.054,cove)
 for j in range(SECTORS):
  a=BASE+j*STEP
  begin=a+.105;end=a+STEP-.105
  ring('Acoustic bay',10.49,F+1.09,.19,2.18,wall,(begin,end),40)
  ring('Flute cove',10.215,F+2.119,.123,.036,cove,(begin,end),35)
  ring('Skirt',10.29,F+.093,.19,.186,rubber,(begin,end),35)
  for s in [-1,1]:
   t=a+s*.108
   box('Jamb',polar(10.32,t,F+1.08),(.34,.136,2.16),wall,.012,(0,0,t))
  drapes(a,False)
  box('Exit box',polar(10.204,a,F+2.381),(.076,.55,.254),exitgreen,.012,(0,0,a))
  label(3,*polar(10.161,a,F+2.431),.316,.086,.008,light,a-pi/2)
  label(13,*polar(10.161,a,F+2.323),.351,.078,.008,light,a-pi/2)
  # Continuous triangular pleats with a wave rail
  for h in range(10):
   m=[0,1,2,3,4,4,3,2,1,0][h]
   vs=[]
   for k in range(25):
    t=begin+(end-begin)*(h+k/24)/10
    for z in (.173,2.112):vs.append(polar(10.29+.037*(k%2),t,F+z))
   mesh('Pleated acoustic liner',vs,[(i,i+1,i+3,i+2) for i in range(0,48,2)],colors[m])
  vs=[]
  for k in range(81):
   t=begin+(end-begin)*k/80;z=F+1.4+.12*sin(k*pi/20)
   vs.extend([polar(10.263,t,z+q) for q in (-.016,.016)])
  mesh('Sinusoidal trim',vs,[(i,i+1,i+3,i+2) for i in range(0,160,2)],alu)
 for j in range(4):
  a=pi/2+pi/4+j*pi/2
  box('Compass board',polar(10.179,a,Z-.304),(.07,.516,.268),dark,.009,(0,0,a))
  label(4+j%2,*polar(10.137,a,Z-.304),.39,.181,.012,cove,a-pi/2)
 for a in (1.976,1.166):
  box('Information display',polar(10.1,a,F+1.885),(.114,1.28,.4),dark,.03,(0,0,a))
  box('Display glass',polar(10.035,a,F+1.885),(.019,1.21,.334),glass,.008,(0,0,a))
def portal():
 global group
 group='THEATER'
 verm=mat('Vermilion | portal','dc321d',.36)
 navy=mat('Midnight inlay','142456',.3)
 opal=mat('Opal header','f9f4dd',.41,0,.35)
 y=-10.68
 def arch(w,h,r,d,a):
  pts=[(-w/2,F),(w/2,F)]
  for sign in (1,-1):
   for k in range(17):
    t=pi*(k/32+(1-sign)/4)
    pts.append((sign*(w/2-r)+r*cos(t),F+h-r+r*sin(t)))
  prism('Radius surround',[(x,y-d,z) for x,z in pts],(0,.035,0),a,.005)
 for i,(w,h,r,a) in enumerate([(3.03,2.79,.52,opal),(2.75,2.32,.268,rubber),(2.55,2.22,.18,opal),(2.404,2.11,.098,dark)]):arch(w,h,r,.03*i,a)
 for s in (-1,1):
  box('Leaf',(s*.549,y-.118,F+1.008),(1.09,.068,2.016),opal,.007)
  box('Red laminate',(s*.559,y-.157,F+1.012),(.925,.018,1.82),verm)
  prism('Blue inset',[(x*s,y-.169,F+z) for x,z in [(.098,.317),(.268,.317),(.401,.56),(.401,1.44),(.268,1.691),(.098,1.691)]],(0,.007,0),navy)
  for seq in [[(.268,.317),(.39,.1)],[(.268,1.691),(.396,1.919)],[(.098,.317),(1.02,.317)],[(.098,1.691),(1.02,1.691)],[(.787,.1),(.675,.317),(.544,.55),(.544,.98),(.68,1.22),(.68,1.69),(.807,1.91)],[(.68,1.22),(1.02,1.22)]]:
   for (x,z),(u,v) in zip(seq,seq[1:]):rod('Inlay',(s*x,y-.168,F+z),(s*u,y-.168,F+v),.005,rubber,8)
  rod('Door handle',(s*.044,y-.231,F+.826),(s*.044,y-.231,F+1.505),.021,steel)
  for z in (.86,1.47):rod('Bracket',(s*.044,y-.23,F+z),(s*.044,y-.15,F+z),.016,steel)
 label(0,0,y-.025,F+2.61,1.55,.165,.021,rubber)
 label(1,0,y-.025,F+2.421,1.31,.089,.02,rubber)
 label(2,0,y-.092,F+2.167,.417,.074,.009,rubber)
 box('Threshold',(0,-10.5,F-.032),(3.05,.78,.064),dark)
 box('Door apron',(0,-11.74,F-.037),(3.65,1.74,.074),wall)
if not block and mode!='testface':
 seats();theater()
 for c in ('THEATER','PROJECTION_SCREEN','AISLES'):
  for o in C[c].objects:o['auditorium']=True
 portal()
gun=mat('Zeiss | blued steel','252934',.32,.68)
cast=mat('Cast iron | stipple','343945',.49,.37,0,74)
trim=mat('Machined edges','68717e',.26,.79)
lens=mat('Coated optics','253f59',.087,.48)
black=mat('Blackened brass','10131c',.3,.48)
badge=mat('Warning enamel','f79937',.31,.37)
AXIS=F+2.96
HEEL_OFFSET=.678+.095
ARM=1.427
BALL=.468
TILT=0.0
YAW=0.0
def ball(n,p,r,a,N=32):
 return lathe(n,[(r*cos(i*pi/24),r*sin(i*pi/24)) for i in range(-12,13)],a,p,N)
# Batched lathe and link parts keep the mechanism editable by subassembly.
class Fittings:
 def __init__(self):
  self.v=[];self.f=[];self.m=[];self.s=[]
 def turn(self,p,d,profile,a,n=20):
  d=V(d).normalized();u=d.orthogonal().normalized();v=d.cross(u)
  circles=[u*cos(i*tau/n)+v*sin(i*tau/n) for i in range(n)]
  prev=None
  for z,r in profile:
   start=len(self.v);q=V(p)+d*z
   if r==0:
    self.v.append(q);cur=[start]*n
   else:
    self.v.extend(q+x*r for x in circles);cur=list(range(start,start+n))
   if prev is not None:
    for j in range(n):
     face=tuple(dict.fromkeys((prev[j-1],prev[j],cur[j],cur[j-1])))
     if len(face)>2:self.f.append(face);self.m.append(a);self.s.append(abs(z-last)>.00001 and n>7)
   prev=cur;last=z
 def tube(self,p,q,r,m,n=8):
  d=q-p
  if d.length<1e-6:return
  self.turn(p,d,[(0,0),(0,r),(d.length,r),(d.length,0)],m,n)
 def run(self,points,r,m,n=7):
  for p,q in zip(points,points[1:]):self.tube(p,q,r,m,n)
 def orb(self,p,r,m):
  self.turn(p,(0,0,1),[(r*sin(pi*i/16),r*cos(pi*i/16) if abs(i)<8 else 0) for i in range(-8,9)],m,32)
 def flush(self,name):
  o=mesh(name,self.v,self.f,None);ms=list(dict.fromkeys(self.m))
  for a in ms:o.data.materials.append(a)
  for f,m,s in zip(o.data.polygons,self.m,self.s):f.material_index=ms.index(m);f.use_smooth=s
  o.data.set_sharp_from_angle(angle=.74)
  return o
patina=mat('Zeiss | graphite lacquer','363636',.35,.43,0,46)
edge=mat('Oxidised nickel','888583',.3,.77)
bronze=mat('Patinated hardware','736148',.36,.69)
def accessories(P,A,s):
 origin=P(0,0);Zaxis=V((0,0,1));X=A(s,0)-origin;Y=P(0,s)-origin;up=A(0,0,1)-origin
 f=Fittings()
 def radial(t):return Y*cos(t)+up*sin(t)
 def drum(t,r,x):return A(s*x,0)+radial(t)*r
 center=A(s*ARM,0)
 for a,num,off in [(.64,5,.34),(1.245,8,-.1),(1.886,8,.26)]:
  for i in range(num):
   t=tau*i/num+off
   d=X*cos(a)+radial(t)*sin(a)
   u=radial(t+pi/2);v=d.cross(u)
   twist=.66-t
   u=u*cos(twist)+v*sin(twist);v=d.cross(u)
   p=center+d*BALL
   # Shallow domed circular shutters with a recessed stepped pupil and offset latch
   f.turn(p,d,[(-.028,0),(-.028,.139),(-.004,.139),(.007,.127),(.016,.109),(.017,.059),(.012,.056),(.012,0)],gun,32)
   f.turn(p,d,[(.016,.092),(.023,.081),(.027,.067),(.027,.049),(.019,.041),(.016,.092)],patina,28)
   f.turn(p,d,[(.021,0),(.021,.046),(.028,.04),(.028,0)],black)
   f.turn(p,d,[(.028,0),(.028,.029),(.033,.019),(.034,0)],lens)
   q=p+d*.036-v*.043
   f.tube(q-u*.078,q+u*.104,.011,trim,10)
   for sign in [-1,1]:
    r=q+u*(.085*sign)
    f.tube(r-d*.043,r+d*.006,.012,trim,8)
    f.tube(r+d*.006,r+d*.01,.007,steel,6)
   if i%3==0:f.run([p-v*.11,p-v*.124+d*.03,p-v*.064+d*.039,q],.004,black)
 f.flush('Zeiss | star field shutters '+str(s))
 f=Fittings()
 p=center+X*(BALL+.135)
 f.tube(center+X*(BALL-.015),p,.039,gun,16)
 f.orb(p,.124,patina)
 for i in range(11):
  t=i*2.39996;a=math.acos(1-(i+.6)*.16)
  d=X*cos(a)+radial(t)*sin(a)
  f.turn(p,d,[(.109,0),(.109,.039),(.125,.039),(.139,.031),(.139,.018),(.125,0)],trim,14)
  f.tube(p+d*.131,p+d*.137,.016,black,12)
 f.run([p-up*.1,p-up*.236-X*.045,p-up*.17-X*.082,center+X*.411-up*.131],.005,gun)
 f.flush('Zeiss | polar star ball '+str(s))
 f=Fittings()
 # Open cage and narrow flange. Alternating braces spiral in opposite directions.
 f.turn(origin,X,[(.253,0),(.26,.312),(.374,.354),(.427,.31),(.461,.236),(.461,0)],cast,56)
 f.turn(origin,X,[(.415,0),(.415,.075),(.997,.075),(.997,0)],black,32)
 for x,r in [(.427,.333),(.492,.258),(.718,.253),(.946,.263),(.987,.49),(1.025,.426)]:
  f.turn(origin,X,[(x-.014,0 if x>.9 or x<.45 else r-.018),(x-.014,r),(x+.01,r),(x+.01,0 if x>.9 or x<.45 else r-.018)],trim if x<.98 else gun,64)
 f.turn(origin,X,[(.997,.49),(1.01,.49),(1.026,.469),(1.026,.446)],edge,64)
 for i in range(12):
  t=tau*i/12
  f.tube(drum(t,.243,.45),drum(t,.243,.987),.011,trim)
  for k in [-1,1]:
   f.tube(drum(t,.241,.491),drum(t+k*.49,.24,.723),.007,edge)
   f.tube(drum(t,.242,.723),drum(t+k*.49,.243,.954),.007,trim)
  f.tube(drum(t,.434,.951),drum(t,.434,1.045),.015,steel,6)
  if i%2==0:
   f.turn(drum(t,.375,.902),X,[(-.037,0),(-.037,.036),(-.024,.053),(.01,.053),(.015,.028),(.08,.032),(.08,0)],cast,14)
   f.tube(drum(t,.375,.85),drum(t,.375,.87),.023,black,12)
   f.run([drum(t+.06,.252,.741),drum(t,.322,.755),drum(t,.38,.834),drum(t,.38,.89)],.005,gun)
  for da in (0,.25):
   f.tube(drum(t+da,.468,.982),drum(t+da,.468,1.014),.007,bronze,6)
 for j in [-1,1]:
  f.run([drum(j*2+x*.009,.276+.032*sin(x*pi/25),.436+x*.01) for x in range(56)],.006,black)
 f.flush('Zeiss | polar cage with drive housings '+str(s))
 f=Fittings()
 # Equatorial gear, worm drives, auxiliary optics, exposed leads
 axis=(X*.95+up*.31*s).normalized()
 v=axis.cross(Y)
 def eq(t,r,h):return origin+Y*(r*cos(t))+v*(r*sin(t))+axis*h
 f.turn(origin,axis,[(.135,.368),(.142,.501),(.179,.501),(.184,.365)],gun,80)
 for k in range(78):
  t=tau*k/78
  f.tube(eq(t,.495,.153),eq(t,.524,.153),.012,edge,6)
  if k%3==0:f.tube(eq(t,.458,.125),eq(t,.458,.205),.011,steel,6)
 for i,t in enumerate([1.02,1.77,4.31,5.12]):
  c=eq(t,.478,.179)
  f.turn(c,axis,[(-.166,0),(-.166,.056),(-.151,.082),(-.059,.09),(.019,.081),(.088,.064),(.088,0)],gun,24)
  for h in [-.115,.032,.079]:f.tube(c+axis*h,c+axis*(h+.014),.083 if h<0 else .07,edge,20)
  f.tube(c+axis*.091,c+axis*.12,.044,black,16)
  if i in [0,2]:
   q=eq(t+.15,.655,.162)
   f.tube(c,q,.023,edge,12);f.orb(q,.088,cast)
   for k in range(5):
    d=(axis*cos(tau*k/5)+Y*sin(tau*k/5)).normalized()
    f.tube(q+d*.078,q+d*.101,.024,trim,12)
   f.run([eq(t+.23*k/15,.48+.14*sin(pi*k/15),.18+.137*sin(pi*k/15)) for k in range(16)],.005,black)
 for i in range(8):
  d=polar(1,tau*i/8,0)
  q=P(.075*d.x,s*.834,.075*d.y)
  f.tube(q,q+Y*.038,.009,steel,6)
 for y,r,w,m in [(.848,.068,.018,edge),(.866,.052,.019,black),(.885,.034,.026,cast),(.911,.013,.009,bronze)]:
  f.tube(P(0,s*y),P(0,s*(y+w)),r,m,24)
 # Trunnion shaft ends, saucer-shaped counterweights, adjustment screws and paired cable runs
 p=P(0,s*.805,.143)
 f.turn(p,Zaxis,[(0,0),(0,.047),(.078,.058),(.14,.156),(.164,.214),(.172,.214),(.175,0)],cast,48)
 f.tube(p+Zaxis*.172,p+Zaxis*.249,.113,gun,44)
 f.tube(p+Zaxis*.249,p+Zaxis*.389,.086,cast,44)
 for j in range(32):
  d=polar(.113,j*tau/32,0)
  f.tube(p+d+Zaxis*.172,p+d+Zaxis*.247,.006,trim)
 # Tilted saddle, outboard roller, sloping restraint and two parallel motor packs
 c=P(-s*.181,s*.461,.379)
 f.tube(c-X*.088,c+X*.075,.074,cast,28)
 f.tube(c-X*.098,c+X*.086,.032,black,22)
 f.run([P(s*.245,s*.398,-.24),P(-s*.105,s*.467,.304),c],.022,trim,12)
 for tilt in [-1,1]:
  q=P(.082*tilt,s*.24,-.446)
  for y,h,r,m in [(-.181,.147,.085,cast),(-.034,.058,.092,trim),(.024,.112,.067,black),(.136,.051,.055,edge)]:
   f.tube(q+Y*y,q+Y*(y+h),r,m,26)
  f.tube(q+Y*.14,P(tilt*.095,s*.39,-.23),.024,trim)
  f.run([q+Y*(.093+.227*i/18)-Zaxis*.052*sin(i*pi/18)+X*.087*sin(i*pi/18) for i in range(19)],.005,black)
 for k in range(22):
  t=pi*(1.12+.76*k/21)
  q=P(.447*cos(t),s*.289,.457*sin(t))
  f.tube(q,q+Y*.028,.012,edge,6)
  if k:f.tube(prev,q,.012,trim)
  prev=q
 # Flanged two-piece gearbox with sloped cover
 for h,r,depth,m in [(.226,.452,.052,gun),(.278,.428,.032,cast),(.31,.409,.022,black)]:
  f.tube(origin+Y*h,origin+Y*(h+depth),r,m,52)

 for k in range(6):
  d=polar(1,k*tau/6,0)
  f.tube(p+d*.034-Zaxis*.081,p+d*.108+Zaxis*.121,.006,edge)
  f.tube(p+d*.061+Zaxis*.18,p+d*.061+Zaxis*.205,.007,steel,6)
 for k in [-1,1]:
  f.run([P(k*(.03+.05*sin(t*pi)),s*(.36+.4*t),-.22*sin(pi*t)+.23*t) for t in [i/18 for i in range(19)]],.008,black)
  start=P(k*.786,s*HEEL_OFFSET,F+1.144-AXIS)
  f.tube(start+Y*.054,P(0,s*.732),.011,gun)
  for d in [.24,.75]:
   mid=start.lerp(P(0,s*.678),d)
   f.tube(mid-Y*.057,mid+Y*.058,.039,gun,8)
 f.flush('Zeiss | auxiliary drives, yoke and wiring '+str(s))

def digital_unit(s, yaw):
 # Associated Christie pair. Local Z follows the inclined optical axis.
 tilt=.414
 p=polar(s*1.716,yaw+pi/2,F+.826)
 M=Euler((-s*tilt,0,yaw)).to_matrix()
 X=M@V((1,0,0));Y=M@V((0,s,0));Z=M@V((0,0,1))
 def at(x,y,z):return p+X*x+Y*y+Z*z
 def base(x,y,z):return p+X*x+polar(s*y,yaw+pi/2,z)
 def body(n,x,y,z,w,d,h,m,b=.003):return box(n,at(x,y,z),(w,d,h),m,b,M.to_euler())
 def stand(n,x,y,z,w,d,h,m,b=.004):return box(n,base(x,y,z),(w,d,h),m,b,(0,0,yaw))
 def support(n,lo,hi,y,w,d,m):
  # Mounts are symmetric about the optical housing, with the foot outboard.
  x,z=lo;u,v=hi
  return box(n,base((x+u)/2,y,(z+v)/2),(w,d,math.hypot(u-x,v-z)),m,.003,(0,atan2(u-x,v-z),yaw))
 f=Fittings()
 body('Christie | main enclosure',0,0,0,.737,.568,.819,black,.021)
 body('Ribbed top plate',0,0,.415,.737,.568,.032,gun,.008)
 body('Rear access panel',0,.291,.028,.636,.022,.675,gun,.011)
 for z in (-.332,-.068,.211):
  body('Access panel seam',0,.305,z,.597,.008,.008,black,.002)
 for u in (-1,1):
  # Cantilever side plates with open handles, pivot bolts, slot and bearing washers.
  x=.377*u
  body('Cheek plate',x,0,.022,.024,.524,.748,gun,.009)
  for y in (-.236,.236):
   body('Edge extrusion',x*1.047,y,.023,.021,.031,.776,cast)
   for z in (-.326,.02,.358):
    f.tube(at(x,y,z),at(x*1.094,y,z),.009,steel,6)
  body('Grip rail',.396*u,.348,.243,.039,.034,.358,black,.008)
  for z in [.072,.415]:body('Grip bridge',.396*u,.283,z,.04,.151,.031,cast)
  foot=.523*u
  stand('Foot rail',foot,0,-.47,.121,.763,.075,gun)
  support('Splayed fork',(foot,-.446),(.439*u,-.045),0,.075,.23,black)
  for h in [-.021,.021]:
   support('Fork web',(foot+h,-.446),(.439*u+h,-.045),0,.009,.261,cast)
  for k in (-1,1):
   f.tube(base(foot,.091*k,-.418),base(foot+.04*u,.091*k,-.418),.012,trim,10)
  for start,end,r,m in [(.366,.465,.156,black),(.405,.474,.117,cast),(.473,.489,.082,gun),(.488,.496,.044,trim),(.496,.509,.023,black)]:
   f.tube(base(u*start,0,0),base(u*end,0,0),r,m,32)
  for k in range(8):
   t=k*pi/4
   f.tube(base(.466*u,.099*cos(t),.099*sin(t)),base(.485*u,.099*cos(t),.099*sin(t)),.008,steel,6)
  for y in (-.321,.321):
   f.tube(base(foot,y,-.46),base(foot,y,-.418),.016,steel,6)
  # The top corners move towards the housing centreline and inboard
  # towards the central lift. Anchor the rail to the same two end points.
  low=base(.607*u,-.06,-.461)
  high=base(.419*u,-.215,.966)
  v=high-low
  post=box('Equipment frame | splayed post',(low+high)/2,(.033,.034,v.length),gun,.003)
  local=Matrix.Rotation(-yaw,3,'Z')@v
  post.rotation_euler=(atan2(-local.y,math.hypot(local.x,local.z)),atan2(local.x,local.z),yaw)
  stand('Frame foot',u*.599,-.06,-.479,.118,.156,.056,cast)
  for j in range(12):
   f.tube(at(x*1.048,-.178+j*.032,-.317),at(x*1.048,-.178+j*.032,-.184),.009,black)
  for k in range(14):
   f.tube(at(.236*u,-.212+k*.032,.435),at(.342*u,-.212+k*.032,.435),.006,black)
  for k in range(8):
   for side in [-1,1]:
    f.tube(at(.038*u+u*k*.036,side*.217,.435),at(.038*u+u*k*.036,side*.264,.435),.006,black)
  for z in [-.28,.26]:
   f.tube(at(u*.315,.288,z),at(u*.315,.314,z),.008,edge,6)
 stand('Equipment frame | upper rail',0,-.215,.966,.872,.034,.037,gun)
 stand('Frame-mounted head',-.312,-.215,1.012,.123,.088,.069,cast)
 f.tube(base(-.312,-.215,1.021),base(-.312,-.215,1.109),.032,gun,18)
 # External cooling grilles and local control keypad
 body('Status panel',-.09,.313,.082,.312,.018,.213,black)
 body('LCD',-.152,.325,.089,.128,.007,.116,glass)
 for i in range(3):
  for j in range(5):
   f.tube(at(-.043+.032*i,.318,.018+j*.032),at(-.043+.032*i,.337,.018+j*.032),.007,edge if j!=4 else white,10)
 for j in range(10):
  body('Rear louvre',.016,.31,-.266+.017*j,.55,.014,.006,black,.001)
 body('Amber warning plate',-.202,.317,.312,.124,.013,.059,badge)
 for i in range(3):body('Mark',-.18,.325,.299+.012*i,.065,.003,.003,black,0)
 # Rotating locking collar, two draw tubes, flared shade and domed optical surface
 for z,r,h,m in [(.43,.202,.018,black),(.448,.163,.019,trim),(.467,.15,.03,gun),(.497,.099,.054,black),(.551,.093,.274,cast),(.825,.101,.045,gun),(.87,.076,.128,black),(.998,.128,.02,trim)]:
  f.tube(p+Z*z,p+Z*(z+h),r,m,44)
 for i in range(32):
  t=tau*i/32
  f.tube(at(.15*cos(t),.15*sin(t),.466),at(.15*cos(t),.15*sin(t),.491),.004,alu,6)
 f.turn(p,Z,[(.963,.076),(1.011,.148),(1.033,.148),(1.033,.115),(1.009,.097)],black,52)
 f.turn(p,Z,[(1.016,0),(1.016,.112),(1.035,.106),(1.052,.084),(1.07,.04),(1.073,0)],lens,56)
 for z in (.729,.782):body('Lens register',0,.094,z,.052,.005,.016,white,.001)
 for j in range(3):
  f.run([base(-.382-.036*j,.15+.165*sin(t*pi),-.445+.534*t+.063*sin(t*2*pi)) for t in [k/18 for k in range(19)]],.008,black)
 f.flush('Christie | optical train and fittings '+str(s))

def zeiss():
 global group
 group='ZEISS_PROJECTOR'
 for z,r,h,m in [(.124,2.28,.24,wall),(.266,2.312,.054,gun),(.306,2.25,.038,cast),(.463,1.22,.29,dark),(.78,1.185,.56,cast),(1.085,1.21,.055,trim),(1.127,1.155,.03,gun)]:
  cyl('Rotating lift',(0,0,F+z),r,h,m,112)
 for j in range(28):
  t=tau*j/28
  p=polar(GR,t,F+.03)
  cyl('Foot',p,.055,.048,steel,20)
  rod('Stanchion',p,p+V((0,0,.886)),.021,steel)
 lathe('Polished circular rail',[(GR+.027*cos(tau*i/14),F+.921+.027*sin(tau*i/14)) for i in range(14)],steel,N=192,closed=True)
 def P(x,y,z=0):return V((x*cos(YAW)-y*sin(YAW),x*sin(YAW)+y*cos(YAW),AXIS+z))
 def A(x,y,z=0):return P(x*cos(TILT)+z*sin(TILT),y,z*cos(TILT)-x*sin(TILT))
 def shaft(x,u,r,m):return rod('Shaft',A(x,0),A(u,0),r,m,48)
 ball('Central gear housing',P(0,0),.401,cast,48)
 rod('Trunnion',P(0,-.857),P(0,.857),.144,gun,48)
 for s in (-1,1):
  # Slotted half shrouds around the instrument turntable
  ring('Lift rim guard',1.247,F+.975,.031,.719,wall,(YAW+(s-1)*pi/2-.82,YAW+(s-1)*pi/2+.82),42)
  for i in range(6):
   a=i*tau/12+(pi if s<0 else 0)
   cyl('Turret fastener',polar(.996,a,F+1.15),.029,.026,trim,6)
  # double A-frame stands
  for side in [-1,1]:
   bottom=P(side*.786,s*HEEL_OFFSET,F+1.144-AXIS);top=P(0,s*.678)
   v=top-bottom
   o=box('Taper stand',(top+bottom)/2,(.053,.092,v.length),cast,.009)
   along=v.x*cos(YAW)+v.y*sin(YAW)
   o.rotation_euler=(atan2(s*(HEEL_OFFSET-.678),math.hypot(along,v.z)),atan2(along,v.z),YAW)
   rod('Stand heel',bottom-P(0,.085,0)+P(0,0),bottom+P(0,.085)-P(0,0),.125,gun,32)
  for y,r,h,m in [(.36,.391,.12,gun),(.441,.331,.045,trim),(.58,.17,.27,cast),(.713,.168,.13,gun),(.8,.097,.049,trim)]:
   rod('Bearing',P(0,s*(y-h/2)),P(0,s*(y+h/2)),r,m,48)
  for i in range(18):
   t=i*tau/18
   rod('Bolt',P(.291*cos(t),s*.461,.291*sin(t)),P(.291*cos(t),s*.485,.291*sin(t)),.013,steel,6)
  center=A(s*ARM,0)
  ball('Optical globe',center,BALL,patina,80)
  accessories(P,A,s)
  group='DIGITAL_PROJECTORS'
  digital_unit(s,YAW)
  group='ZEISS_PROJECTOR'
if not block and mode!='testface':
 zeiss()
 for c in ('SEATS','ZEISS_PROJECTOR','DIGITAL_PROJECTORS'):
  for o in C[c].objects:o['auditorium']=True
def gallery():
 global group
 group='ENTRANCE'
 tile=mat('Gallery terrazzo','c0b9a9',.23,.1)
 ink=mat('Gallery midnight','111729',.42,.04,.12)
 cool=mat('Gallery porcelain','b8cbde',.32,.08,.22)
 blue=mat('Gallery cobalt','1356ae',.29,.15,.4)
 cyan=mat('Gallery ice','64cbff',.28,.04,2.6)
 gold=mat('Gallery amber','ffae24',.33,.06,.95)
 brown=mat('Gallery walnut','543532',.61,0,.2)
 redpaint=mat('Gallery red','d6482a',.35)
 # Polished tiles stop under the auditorium floor. Keep the suspended ceiling
 # out of the optical path with a circular inner edge.
 prism('Gallery tiles',[(x,y,F-.018) for x,y in plan],(0,0,.014),tile)
 for (x,y),(u,v) in zip(plan,plan[1:]+plan[:1]):
  vs=[]
  for k in range(25):
   xx=x+(u-x)*k/24;yy=y+(v-y)*k/24
   vs.extend([(xx,yy,4.08),polar(10.57,atan2(yy,xx),4.08)])
  mesh('Suspended charcoal ceiling',vs,[(i,i+1,i+3,i+2) for i in range(0,48,2)],ink)
 # Double leaves, contrasting inlays and pull handles shared with the IN portal.
 leaves=[o for o in C['THEATER'].objects if o.name.split('.')[0] in ('Leaf','Red laminate','Blue inset','Inlay','Door handle','Bracket')]
 for j in range(6):
  a=BASE+j*STEP
  ring('Gallery drum',10.613,F+1.39,.046,2.78,ink,(a+.102,a+STEP-.102),38)
  ring('Gallery lintel',10.613,F+2.395,.046,.77,ink,(a-.105,a+.105),12)
  if j:
   for original in leaves:
    duplicate=original.copy();C[group].objects.link(duplicate)
    duplicate.matrix_world=Matrix.Rotation(j*STEP,4,'Z')@original.matrix_world
    duplicate['exitIndex']=j
    duplicate['exitSign']=1 if original.location.x>0 else -1
    if original.location.x==0:
     duplicate['exitSign']=1 if sum(v.co.x for v in original.data.vertices)>0 else -1
   for side in [-1,1]:
    box('Exit post',polar(10.66,a,F+1.055)+polar(side*1.144,a+pi/2,0),(.25,.145,2.11),cool,.011,(0,0,a))
   box('Exit header',polar(10.71,a,F+2.105),(.234,2.4,.185),cool,.012,(0,0,a))
   label(6,*polar(10.831,a,F+2.106),.72,.102,.01,ink,a+pi/2)
   box('Exit sill',polar(10.57,a,F-.014),(.76,2.23,.028),dark,0,(0,0,a))
  # Each wall bay has its own local frame with +d towards the visitor.
  t=a+STEP/2
  face=t+pi/2
  def P(x,d,z):return polar(10.69+d,t,F+z)+polar(x,face,0)
  def B(n,x,d,z,w,dep,h,m,b=0):
   return box(n,P(x,d,z),(w,dep,h),m,b,(0,0,face))
  def line(n,p,q,r,m,N=12):return rod(n,P(*p),P(*q),r,m,N)
  def globe(n,x,d,z,r,m):
   return lathe(n,[(r*cos(pi*k/16),r*sin(pi*k/16)) for k in range(-8,9)],m,P(x,d,z),32)
  def graphic(theme,x,z,w,h,d=.135):
   B('Panel frame',x,d-.045,z,w+.085,.075,h+.085,alu,.016)
   o=mesh('Illustration | '+theme,[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],ink,P(x,d,z))
   o.rotation_euler.z=face;o['illustration']=theme
  def disc(n,x,d,z,r,w,material,N=56):
   o=lathe(n,[(r-w,-.016),(r,-.016),(r,.016),(r-w,.016)],material,P(x,d,z),N,closed=True)
   o.rotation_euler=(pi/2,0,face)
   return o
  B('Exhibition wall',0,0,1.57,7.45,.15,3.14,ink if j<3 else cool)
  B('Shadow plinth',0,.12,.083,7.44,.27,.166,dark)
  B('Low guide light',0,.256,.147,7.29,.012,.022,cyan if j>=3 else light)
  B('Overhead rail',0,.09,3.08,7.48,.26,.126,dark)
  B('Exhibit caption',0,.1,2.772,4.2,.074,.435,ink)
  label(7+j,*P(0,.145,2.766),[2.23,1.55,2.86,1.44,2.72,2.11][j],.224,.007,gold,face)
  for side in (-1,1):
   B('Cladding edge',side*3.55,.12,1.58,.23,.28,3.12,blue if j>2 else dark)
   B('Backlit joint',side*3.44,.27,1.57,.023,.02,2.92,cyan if j>2 else light)
  for x in (-2.47,0,2.47):
   line('Pendant stem',(x,1.41,3.45),(x,1.41,2.996),.013,steel)
   cyl('Pendant shade',P(x,1.41,2.974),.253,.084,wall,32)
   cyl('Opal diffuser',P(x,1.41,2.921),.18,.027,light,32)
  for side in (-1,1):
   graphic([('mirror','optics'),('saturn','jupiter'),('andromeda','universe'),('showers','impact'),('history','stars'),('station','earth')][j][int(side>0)],side*2.376,1.45,1.795,2.07)
  if j==0:
   graphic('nebula',0,1.41,2.66,2.145)
   cyl('Telescope dais',P(0,.98,.126),.78,.252,ink,48)
   for k in range(3):
    line('Wood tripod',(.62*cos(k*tau/3),.98+.62*sin(k*tau/3),.26),(0,.98,1.291),.04,brown)
   globe('Pivot',0,.98,1.327,.128,alu)
   def tube(x):return (x,.98,1.49-.624*x)
   for l,r,w,m in [(-.79,.58,.084,cool),(-.87,-.716,.104,ink),(.55,.689,.088,dark),(.689,.83,.045,steel),(-.2,-.14,.093,alu),(.14,.21,.093,alu)]:
    line('Refractor barrel',tube(l),tube(r),w,m,32)
  if j==1:
   graphic('orbit',0,1.417,2.66,2.18)
   for k,(r,m) in enumerate([(.081,alu),(.117,gold),(.123,blue),(.093,redpaint),(.235,brown),(.189,gold),(.127,cyan),(.11,blue)]):
    x=(k-3.5)*.326;z=1.6-.46*sin(k*.88)
    globe('Planet',x,.408,z,r,m)
    line('Planet support',(x,.135,z),(x,.407,z),.009,steel)
    if k==5:ring('Saturn rings',.24,F+z,.077,.013,cool,N=40).location.xy=P(x,.408,0).xy
  if j==2:
   graphic('galaxy',0,1.42,2.49,2.35)
   disc('Galaxy bezel',0,.16,1.435,1.146,.032,steel)
  if j==3:
   B('Meteorite case',0,.28,.32,2.63,.65,.64,cool,.02)
   B('Meteorite case light',0,.32,2.375,2.62,.58,.08,light)
   B('Meteorite backing',0,.084,1.49,2.61,.056,1.75,ink)
   for k in range(3):
    x=(k-1)*.795;h=[.29,.58,.18][k]
    cyl('Sample pedestal',P(x,.391,.64+h/2),.239,h,cool,40)
    o=globe('Meteorite fragment',x,.392,.64+h+.164,.178,brown if k==1 else alu)
    for v in o.data.vertices:
     v.co*=rng.uniform(.84,1.18);v.co.x*=1.14;v.co.z*=.84
    B('Specimen label',x,.611,.506,.47,.019,.105,ink)
  if j==4:
   B('Seat map wall',0,.094,1.427,2.72,.085,2.264,ink)
   for r,w,m,N in [(1.174,.158,cyan,8),(.935,.093,gold,64),(.774,.064,dark,64),(.217,.039,gold,48)]:disc('Seating plan',0,.187,1.414,r,w,m,N)
   for k in range(6):
    for row in range(5):
     r=.29+row*.107;start=k*STEP+.067
     o=lathe('Seat map row',[(r,0),(r+.057,0)],gold,P(0,.223,1.414),12,span=(start,start+STEP-.134))
     o.rotation_euler=(pi/2,0,face)
  if j==5:
   B('Suit display',0,.115,1.43,2.55,.091,2.34,ink)
   cyl('Suit platform',P(0,.64,.09),.593,.18,dark,52)
   B('Life support pack',0,.392,1.284,.695,.323,.89,cool,.07)
   B('Suit torso',0,.661,1.306,.657,.521,.717,white,.123)
   for side in (-1,1):
    x=side*.169
    B('Boot',x,.721,.288,.274,.421,.213,blue,.049)
    line('Suit leg',(x,.647,.381),(x,.647,1.108),.14,cool,24)
    for k in range(7):cyl('Leg rib',P(x,.647,.462+k*.082),.15,.039,white,24)
    globe('Shoulder',side*.348,.66,1.51,.166,white)
    line('Sleeve',(side*.363,.665,1.51),(side*.456,.824,1.055),.126,cool,24)
    for k in range(5):globe('Arm joint',side*(.368+.02*k),.674+.03*k,1.453-.077*k,.135,white)
    globe('Glove',side*.466,.838,1.004,.119,alu)
    for k in range(3):line('Suit valve',(x,.894,1.161+.115*k),(x,.969,1.161+.115*k),.039,redpaint if k==0 else blue)
   cyl('Helmet collar',P(0,.65,1.658),.28,.086,steel,40)
   globe('Helmet',0,.661,1.894,.295,white)
   globe('Visor',0,.751,1.897,.249,glass)
   disc('Visor trim',0,.885,1.897,.225,.023,steel)
  # Outer rail and ceiling fixtures beyond the continuous walking lane.
  for side in (-1,1):
   line('Service duct',(side*4.54,.72,3.191),(side*4.54,-.48,3.191),.113,dark)
 # Opposite wall, with inset blue lightboxes, splayed lecterns and
 # observation windows. No exhibits extend into the circulation loop.
 def wallrow(origin,angle,n,topics):
  across=polar(1,angle,0);normal=polar(1,angle-pi/2,0)
  def at(u,d,z):return V((*origin,F+z))+across*u+normal*d
  def board(name,u,d,z,w,depth,h,m,b=.0):
   return box(name,at(u,d,z),(w,depth,h),m,b,(0,0,angle))
  length=n*2.14
  board('Display spine',0,0,1.67,length,.125,3.34,ink)
  board('Toe plate',0,.093,.106,length,.156,.21,alu)
  board('Gallery strip',0,.18,.211,length,.017,.019,cyan)
  board('Lighting track',0,.376,3.238,length,.055,.06,dark)
  for i in range(n):
   x=(i-(n-1)/2)*2.14
   title=topics[i%len(topics)]
   if title=='port':
    board('Pearl surround',x,.117,1.701,2.126,.102,2.965,cool)
    for k in range(6):
     board('Panel seam',x,.17,.445+.491*k,2.115,.005,.009,alu)
    for r,w,m in [(.964,.092,ink),(.874,.122,cyan),(.754,.118,blue),(.642,.076,steel)]:
     ob=lathe('Illuminated octagon',[(r-w,-.056),(r,-.056),(r,.056),(r-w,.056)],m,at(x,.222+(.964-r)*.13,1.65),8,closed=True)
     ob.rotation_euler=(Matrix.Rotation(angle,3,'Z')@Matrix.Rotation(pi/2,3,'X')@Matrix.Rotation(pi/8,3,'Z')).to_euler()
    rod('Port glass',at(x,.17,1.65),at(x,.202,1.65),.59,glass,48)
    continue
   board('Lightbox bezel',x,.1,1.625,2.09,.143,2.413,wall,.014)
   w,h=1.966,2.294
   art=mesh('Opposite | '+title,[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],ink,at(x,.179,1.624))
   art.rotation_euler.z=angle;art['illustration']=title
   board('Crown',x,.164,2.924,2.088,.205,.226,dark)
   board('Frame wash',x,.26,2.814,1.871,.046,.029,light)
   board('Reading sill',x,.183,.39,2.096,.232,.251,dark)
   rod('Spot head',at(x,.376,3.205),at(x,.325,3.07),.067,alu,16)
   cyl('Gallery spot',at(x,.325,3.068),.06,.022,light,16)
  for sign in (-1,1):board('End stile',sign*length*.5,.057,1.66,.097,.225,3.318,blue)
 wallrow((-16.733,1.4),pi/2,11,['port','history','stars','andromeda','port','galaxy','port','jupiter','saturn','orbit','port'])
 wallrow((14.603,.37),-pi/2,12,['port','showers','universe','stars','port','earth','station','port','nebula','andromeda','galaxy','port'])
 wallrow((-.81,14.217),0,13,['port','station','earth','port','mirror','optics','nebula','port','history','stars','port','impact','showers'])
 wallrow((.4,-15.296),pi,7,['saturn','jupiter','port','history','port','universe','andromeda'])
 for j in range(6):
  angle=BASE+j*STEP
  for d in [-1,1]:
   p=polar(10.66,angle,F+1.19)+polar(d*1.239,angle+pi/2,0)
   box('Exit jamb trim',p,(.16,.055,2.37),alu,.005,(0,0,angle))
  p=polar(10.854,angle,F+.383)+polar(1.69 if j==0 else 1.491,angle+pi/2,0)
  cyl('Fire extinguisher',p,.109,.574,redpaint,22)
  cyl('Canister label',p+V((0,0,.02)),.11,.202,cool,22)
  cyl('Valve',p+V((0,0,.331)),.04,.092,steel,16)
  box('Lever',p+V((0,0,.381)),(.064,.164,.029),dark,.005,(0,0,angle))
 # Use the same original illustrations in Blender, GLB and the desktop viewer.
 artmats={}
 for o in list(C['ENTRANCE'].objects):
  key=o.get('illustration')
  if not key:continue
  if key not in artmats:
   material=mat('Lightbox | '+key,'ffffff',.6,0,.72)
   tree=material.node_tree;bs=tree.nodes['Principled BSDF']
   node=tree.nodes.new('ShaderNodeTexImage')
   image=bpy.data.images.load(str(root/'scripts'/'illustrations'/(key+'.jpg')))
   image.pack();node.image=image
   for prop in ('Base Color','Emission Color'):tree.links.new(node.outputs['Color'],bs.inputs[prop])
   artmats[key]=material
  o.data.materials[0]=artmats[key]
  uv=o.data.uv_layers.new()
  for i,co in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=co
 # Golden hoop over the entrance hall.
 ring('Lobby ceiling ring',1.17,3.889,.237,.132,gold,N=80).location.xy=V((-13.42,-9.73))
if not block and mode!='testface':
 bpy.context.view_layer.update()
 gallery()


def house_lighting():
 S.frame_start=1;S.frame_end=1
 def lamp(n,p,q,power,size,col):
  d=bpy.data.lights.new(n,'AREA');d.shape='DISK';d.size=size;d.color=col
  d.energy=power[0]
  o=obj(n,d,p,'LIGHTING');o.rotation_euler=(V(q)-V(p)).to_track_quat('-Z','Y').to_euler()
  return d
 for j in range(6):
  t=BASE+(j+.5)*STEP
  lamp('Gallery fill',polar(12.9,t,3.39),polar(10.68,t,1.78),[88]*3,2.4,(.75,.84,1))
 lamp('House bounce',(0,0,9),(0,0,0),[810,4,15],8,(.92,.947,1))
 lamp('Platform softbox',(-3,-4,5.65),(0,0,2),[251,0,1],3.6,(1,.89,.84))
 lamp('Machine rim',(3,3,5),(0,0,2.4),[367,6,9],3,(.74,.845,1))
 lamp('Portal practical',(0,-12.43,3.94),(0,-10.7,1.9),[55,1,1],1.85,(1,.94,.83))
 lamp('Entry bounce',(-13.43,-13.28,3.44),(-13.43,-12.6,.1),[68]*3,1.9,(1,.92,.84))
 data=None
 for j in range(18):
  t=BASE+(j+.5)*tau/18
  if data is None:data=lamp('Horizon bounce',polar(9.65,t,Z+.12),polar(10,t,Z+1.88),[59,.3,1.4],2.28,(.65,.78,1))
  else:
   o=obj('Horizon bounce',data,polar(9.65,t,Z+.12),'LIGHTING')
   o.rotation_euler=(polar(10,t,Z+1.88)-o.location).to_track_quat('-Z','Y').to_euler()
  if j%3!=2:
   lamp('Valance',polar(9.91,t,F+2.07),polar(10.24,t,F+1.32),[13,1.1,1.8],1.2,(.58,.87,1) if j%3==0 else (1,.45,.32))
 S.frame_set(1)
def preview(k):
 S.frame_set(1)
 for name in ('EXTERIOR','ENTRANCE','DOME_SHELL','PROJECTION_SCREEN','GROUND','SIGNAGE'):
  C[name].hide_render=(k=='cutaway')
 if k=='cutaway':bpy.data.objects['Sun'].hide_render=True
 shoot(k,760 if mode=='test' else 1400,4 if mode=='test' else (12 if k in ('optics','digital','projector','auditorium','portal') else 8))
 bpy.data.objects['Sun'].hide_render=False
if mode not in ['block','testface']:
 house_lighting()
 if mode=='test':
  for k in args[1:]:preview(k)



def section():
 # Render-only section through the mounting axis. Do not save the clipped meshes.
 for c in C.values():c.hide_render=False
 S.frame_set(1);bpy.context.view_layer.update()
 dg=bpy.context.evaluated_depsgraph_get()
 for name in ['EXTERIOR','ENTRANCE','SIGNAGE','DOME_SHELL','PROJECTION_SCREEN','THEATER','SEATS','AISLES']:
  cut=-.004 if name in ['EXTERIOR','ENTRANCE','SIGNAGE','DOME_SHELL','PROJECTION_SCREEN'] else -3.13
  for o in list(C[name].objects):
   if o.name.startswith(('Level auditorium','Aisle finish','Perimeter foundation')):continue
   ys=[(o.matrix_world@V(q)).y for q in o.bound_box]
   if min(ys)>cut:continue
   if max(ys)<cut or name=='SEATS' or o.type!='MESH':o.hide_render=True;continue
   data=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg)
   o.modifiers.clear();o.data=data
   bm=bmesh.new();bm.from_mesh(data)
   inv=o.matrix_world.inverted()
   bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=.00001,plane_co=inv@V((0,cut,0)),plane_no=inv.to_3x3()@V((0,1,0)),clear_inner=True)
   bm.to_mesh(data);bm.free()
 bpy.data.objects['Sun'].hide_render=True
 shoot('section',1400,9)
def save_model():
 for c in C.values():c.hide_render=False
 S.camera=bpy.data.objects['front']
 S.frame_set(1);S.render.resolution_x=1400;S.render.resolution_y=840;S.cycles.samples=24
 S.render.filepath='//renders/preview.png'
 S['Period']='Before March 2026 closure | 2020-21 theatre'
 S['Controls']='Blank dome. Select auditorium, optics or digital to inspect the equipment.'
 S['Scale']='20.60 m screen, horizontal. Other dimensions approximate.'
 for a in bpy.context.screen.areas:
  if a.type=='VIEW_3D':
   sp=a.spaces.active;sp.overlay.show_overlays=False
   sp.region_3d.view_perspective='CAMERA'
   sp.shading.color_type='MATERIAL'
   sp.shading.show_cavity=True
 bpy.ops.outliner.orphans_purge(do_recursive=True)
 bpy.context.view_layer.update()
 bpy.ops.wm.save_as_mainfile(filepath=str(out/'bangkok_planetarium.blend'),compress=True)
def export_glb():
 for c in C.values():c.hide_render=False
 S.frame_set(1)
 # Publish blank dome.
 t=screen.node_tree
 t.links.new(t.nodes['Principled BSDF'].outputs[0],t.nodes['Material Output'].inputs[0])
 bpy.ops.export_scene.gltf(filepath=str(out/'bangkok_planetarium.glb'),export_format='GLB',export_apply=True,export_animations=False,export_cameras=True,export_lights=False,export_extras=True)
if mode in ['all','build','render']:
 if mode!='render':save_model()
 if mode!='build':
  selected=args[1:] or list(views)
  for k in selected:
   if k!='section':preview(k)
 if mode!='render':export_glb()
 if mode!='build' and 'section' in selected:section()






