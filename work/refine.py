from pathlib import Path
p=Path('scripts/build_planetarium.py')
s=p.read_text(encoding='utf-8-sig')
s=s[:s.index("  yaw=YAW+.48")]+"  digital_unit(s,YAW+.48)\n"+s[s.index("  group='ZEISS_PROJECTOR'",s.index('  yaw=YAW+.48')):]
s=s.replace('def zeiss():',Path('work/machinery.py').read_text(encoding='utf8')+'\ndef zeiss():')
s=s.replace('TILT=radians(8)','TILT=radians(5)').replace('BALL=.464','BALL=.468')
s=s.replace('  # Shallow','  # Shallow').replace('u=radial(t+pi/2);v=d.cross(u)','u=radial(t+pi/2);v=d.cross(u)\n   twist=.66-t\n   u=u*cos(twist)+v*sin(twist);v=d.cross(u)')
s=s.replace('.138),(-.004,.138)', '.139),(-.004,.139)').replace('(.032,.081),(.039,.067),(.039,.049)','(.023,.081),(.027,.067),(.027,.049)').replace('q=p+d*.045-v*.046','q=p+d*.036-v*.043').replace('q-u*.094,q+u*.094,.009,edge','q-u*.078,q+u*.104,.011,trim')
s=s.replace("f.tube(p+Zaxis*.172,p+Zaxis*.214,.069,gun,24)", """f.tube(p+Zaxis*.172,p+Zaxis*.249,.113,gun,44)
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
""")
s=s.replace("s*.706", "s*.706").replace('s*.725,.15','s*.805,.143')
s=s.replace('F+1.067,.029,.413','F+.975,.031,.719').replace("pi/2-.66,YAW+(s-1)*pi/2+.66","pi/2-.82,YAW+(s-1)*pi/2+.82")
s=s[:s.index('def animated(')]+"""def house_lighting():
 S.frame_start=1;S.frame_end=1
"""+s[s.index(' def lamp('):]
s=s.replace("animated(d,'energy',power)","d.energy=power[0]").replace('light_states()','house_lighting()').replace("S.frame_set({'stars':2,'galaxy':3}.get(k,1))","S.frame_set(1)").replace("'stars','galaxy','projector'","'optics','digital','projector'").replace("House 1  /  Stars 2  /  Nebula 3. Choose the auditorium or stars camera and render.","Blank dome. Select auditorium, optics or digital to inspect the equipment.").replace(" # Publish static house look. The Mix Shader is a Cycles-only dome effect."," # Publish blank dome.")
s=s.replace(" 'stars':((0,-8.35,1.91),(0,0,5.48),13),"," 'digital':((1.65,-4.05,2.52),(.07,-1.809,1.78),40),").replace(" 'galaxy':((0,-8.35,1.91),(0,0,5.48),13),","")
s=s.replace("'ff3927',.35,0,.4","'ff3927',.35,0,.095")
p.write_text(s,encoding='utf8')
p=Path('scripts/validate.py');s=p.read_text(encoding='utf-8-sig')
s=s[:s.index("result['light_checks']")]+"""assert S.frame_end==1 and not S.timeline_markers
assert not scr.data.materials[0].node_tree.animation_data
result['projection']='blank'
"""+s[s.index("chairs=list"):]
p.write_text(s,encoding='utf8')

