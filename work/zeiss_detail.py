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
patina=mat('Zeiss | graphite lacquer','3d3b3a',.35,.43,0,46)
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
   p=center+d*BALL
   # Shallow domed circular shutters with a recessed stepped pupil and offset latch
   f.turn(p,d,[(-.028,0),(-.028,.138),(-.004,.138),(.007,.127),(.016,.109),(.017,.059),(.012,.056),(.012,0)],gun,32)
   f.turn(p,d,[(.016,.092),(.032,.081),(.039,.067),(.039,.049),(.019,.041),(.016,.092)],patina,28)
   f.turn(p,d,[(.021,0),(.021,.046),(.028,.04),(.028,0)],black)
   f.turn(p,d,[(.028,0),(.028,.029),(.033,.019),(.034,0)],lens)
   q=p+d*.045-v*.046
   f.tube(q-u*.094,q+u*.094,.009,edge,10)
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
 # Trunnion shaft ends, saucer-shaped counterweights, adjustment screws and paired cable runs
 p=P(0,s*.725,.15)
 f.turn(p,Zaxis,[(0,0),(0,.047),(.078,.058),(.14,.156),(.164,.214),(.172,.214),(.175,0)],cast,48)
 f.tube(p+Zaxis*.172,p+Zaxis*.214,.069,gun,24)
 for k in range(6):
  d=polar(1,k*tau/6,0)
  f.tube(p+d*.034-Zaxis*.081,p+d*.108+Zaxis*.121,.006,edge)
  f.tube(p+d*.061+Zaxis*.18,p+d*.061+Zaxis*.205,.007,steel,6)
 for k in [-1,1]:
  f.run([P(k*(.03+.05*sin(t*pi)),s*(.36+.4*t),-.22*sin(pi*t)+.23*t) for t in [i/18 for i in range(19)]],.008,black)
  start=P(k*.786,s*.678,F+1.144-AXIS)
  f.tube(start+Y*.054,P(0,s*.732),.011,gun)
  for d in [.24,.75]:
   mid=start.lerp(P(0,s*.678),d)
   f.tube(mid-Y*.057,mid+Y*.058,.039,gun,8)
 f.flush('Zeiss | auxiliary drives, yoke and wiring '+str(s))
