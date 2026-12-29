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
  stand('Foot rail',.436*u,0,-.47,.094,.763,.075,gun)
  stand('Fork upright',.436*u,0,-.266,.075,.23,.432,black)
  for h in [-.021,.021]:
   stand('Fork web',.436*u+h,0,-.265,.009,.261,.442,cast)
  for start,end,r,m in [(.366,.465,.156,black),(.405,.474,.117,cast),(.473,.489,.082,gun),(.488,.496,.044,trim),(.496,.509,.023,black)]:
   f.tube(base(u*start,0,0),base(u*end,0,0),r,m,32)
  for k in range(8):
   t=k*pi/4
   f.tube(base(.466*u,.099*cos(t),.099*sin(t)),base(.485*u,.099*cos(t),.099*sin(t)),.008,steel,6)
  for y in (-.321,.321):
   f.tube(base(u*.436,y,-.46),base(u*.436,y,-.418),.016,steel,6)
  # high open rectangular frames seen above and behind each inclined case
  stand('Equipment frame | upright',u*.532,-.06,.229,.033,.034,1.471,gun)
  stand('Frame foot',u*.532,-.06,-.479,.098,.156,.04,cast)
  for j in range(12):
   f.tube(at(x*1.048,-.178+j*.032,-.317),at(x*1.048,-.178+j*.032,-.184),.009,black)
  for k in range(14):
   f.tube(at(.236*u,-.212+k*.032,.435),at(.342*u,-.212+k*.032,.435),.006,black)
  for k in range(8):
   for side in [-1,1]:
    f.tube(at(.038*u+u*k*.036,side*.217,.435),at(.038*u+u*k*.036,side*.264,.435),.006,black)
  for z in [-.28,.26]:
   f.tube(at(u*.315,.288,z),at(u*.315,.314,z),.008,edge,6)
 stand('Equipment frame | upper rail',0,-.06,.964,1.094,.034,.037,gun)
 stand('Frame-mounted head',-.312,-.06,1.012,.123,.088,.069,cast)
 f.tube(base(-.312,-.06,1.021),base(-.312,-.06,1.109),.032,gun,18)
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
