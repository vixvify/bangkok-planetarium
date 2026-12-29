"""Run on the reopened .blend in Blender background mode, from any working directory."""
import bpy,json,struct,math
from pathlib import Path
from mathutils import Vector
import numpy as np
from mathutils.bvhtree import BVHTree
root=Path(__file__).resolve().parents[1]
S=bpy.context.scene
C=bpy.data.collections
assert Path(bpy.data.filepath).resolve()==root/'output/bangkok_planetarium.blend'
assert S.unit_settings.system=='METRIC' and S.unit_settings.scale_length==1
assert set(C.keys())==set('EXTERIOR DOME_SHELL ENTRANCE THEATER PROJECTION_SCREEN SEATS AISLES ZEISS_PROJECTOR DIGITAL_PROJECTORS SIGNAGE LIGHTING CAMERAS GROUND'.split())
assert not any(o.hide_render or o.hide_viewport for o in S.objects)
assert not any(c.hide_render or c.hide_viewport for c in C)
assert not any(bpy.utils.blend_paths(absolute=True,packed=False))
assert sum(1 for im in bpy.data.images if im.packed_file)==15
balls=[o for o in C['ZEISS_PROJECTOR'].objects if o.name.startswith('Optical globe')]
units=[o for o in C['DIGITAL_PROJECTORS'].objects if o.name.startswith('Christie | main enclosure')]
assert len(balls)==len(units)==2
assert all(abs(o.location.y)<1e-5 for o in balls)
assert all(abs(o.location.x)<1e-5 for o in units)
assert abs(units[0].location.y+units[1].location.y)<1e-5
assert abs(abs(units[0].location.y)-1.716)<1e-5
assert abs((balls[0].location-balls[1].location).dot(units[0].location-units[1].location))<1e-5
assert abs(balls[0].location.z-balls[1].location.z)<1e-6
for prefix in ('Splayed fork','Equipment frame | splayed post'):
 supports=[o for o in C['DIGITAL_PROJECTORS'].objects if o.name.startswith(prefix)]
 assert len(supports)==4
 for o in supports:
  dz=o.matrix_world.to_3x3()@Vector((0,0,o.dimensions.z/2))
  assert abs((o.location-dz).x)>abs((o.location+dz).x)+.07
  if prefix.startswith('Equipment'):
   assert abs((o.location-dz).y)>abs((o.location+dz).y)+.15
   assert abs(abs((o.location+dz).x)-.419)<1e-5
   assert abs(abs((o.location+dz).y)-1.501)<1e-5
   assert abs((o.location+dz).z-2.392)<1e-5
assert len([o for o in C['ENTRANCE'].objects if o.name.startswith('Leaf') and o.get('exitIndex')])==10
scr=C['PROJECTION_SCREEN'].objects[0]
shell=C['DOME_SHELL'].objects['White structural hemisphere']
result={'blender':bpy.app.version_string,'objects':len(S.objects),'collections':{c.name:len(c.objects) for c in C},'screen_bounds':list(scr.dimensions),'crown':scr.location.z+scr.dimensions.z,'shell_diameter':shell.dimensions.x,'meshes':len(bpy.data.meshes),'materials':len(bpy.data.materials)}
for o,sign,r in [(scr,-1,10.3),(shell,1,11.2)]:
 assert all(abs(v.co.length-r)<.0001 for v in o.data.vertices)
 assert all(p.normal.dot(p.center)*sign>r*.99 for p in o.data.polygons)
 base=0 if o==scr else 5.89-scr.location.z
 radius=math.sqrt(r*r-base*base)
 assert abs(o.dimensions.x-2*radius)<.0001 and abs(o.dimensions.y-2*radius)<.0001
 assert abs(max(v.co.z for v in o.data.vertices)-r)<.0001 and abs(min(v.co.z for v in o.data.vertices)-base)<.0001 and abs(o.rotation_euler.x)+abs(o.rotation_euler.y)<.0001
assert abs(scr.dimensions.z-10.3)<.0001
assert scr.location==shell.location
dg=bpy.context.evaluated_depsgraph_get()
solid=shell.evaluated_get(dg)
result['shell_min_radius']=min(v.co.length for v in solid.data.vertices)
result['evaluated_shell_height']=solid.dimensions.z
assert result['shell_min_radius']>10.3
assert min(v.co.z for v in solid.data.vertices)+shell.location.z>5.70
assert abs(max(v.co.z for v in solid.data.vertices)-11.2)<.002
assert all(o.scale==Vector((1,1,1)) for o in S.objects)
invalid=[];tiny=[]
for m in bpy.data.meshes:
 if m.validate(verbose=False):invalid.append(m.name)
 if any(f.area<1e-10 for f in m.polygons):tiny.append(m.name)
result['invalid_meshes']=invalid;result['zero_area']=tiny
assert S.frame_end==1 and not S.timeline_markers
assert not scr.data.materials[0].node_tree.animation_data
result['projection']='blank'
chairs=list(C['SEATS'].objects)
assert len(set(o.data for o in chairs))==1
verts=[v.co.copy() for v in chairs[0].data.vertices]
faces=[tuple(p.vertices) for p in chairs[0].data.polygons]
trees={};collisions=[];checks=0
def chair_tree(o):
 if o not in trees:trees[o]=BVHTree.FromPolygons([o.matrix_world@p for p in verts],faces)
 return trees[o]
for i,a in enumerate(chairs):
 for b in chairs[:i]:
  if (a.location-b.location).length>1.15:continue
  checks+=1
  if chair_tree(a).overlap(chair_tree(b)):collisions.append([a.name,b.name])
result.update(chair_contacts=collisions,nearby_pairs=checks,row_counts=list(S['Chairs per sector']))
def bounds(col):
 pts=[o.matrix_world@v.co for o in C[col].objects if o.type=='MESH' for v in o.data.vertices]
 radii=[math.hypot(v.x,v.y) for v in pts]
 assert all((v-scr.location).length<10.3 for v in pts if v.z>=scr.location.z)
 return [min(radii),max(radii),min(v.z for v in pts),max(v.z for v in pts)]
for name in ('SEATS','ZEISS_PROJECTOR','DIGITAL_PROJECTORS'):result[name+'_r_z']=bounds(name)
assert result['SEATS_r_z'][0]>result['ZEISS_PROJECTOR_r_z'][1]
assert result['SEATS_r_z'][1]<10 and result['SEATS_r_z'][2]>.608
assert result['DIGITAL_PROJECTORS_r_z'][1]<2.5
raw=(root/'output/bangkok_planetarium.glb').read_bytes()
assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
n,typ=struct.unpack_from('<I4s',raw,12);assert typ==b'JSON'
g=json.loads(raw[20:20+n]);start=28+n
assert len(g['images'])==15 and all('bufferView' in im for im in g['images'])
assert raw[start-4:start]==b'BIN\0'
assert start+g['buffers'][0]['byteLength']<=len(raw) and 'uri' not in g['buffers'][0]
def data(i):
 a=g['accessors'][i];b=g['bufferViews'][a['bufferView']]
 dim={'SCALAR':1,'VEC3':3,'VEC2':2,'VEC4':4}[a['type']]
 dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
 return np.frombuffer(raw,dtype,count=dim*a['count'],offset=start+b.get('byteOffset',0)+a.get('byteOffset',0)).reshape((-1,dim))
tris=0;norms=0
for m in g['meshes']:
 for p in m['primitives']:
  xyz=data(p['attributes']['POSITION']);ii=data(p['indices'])
  assert np.isfinite(xyz).all() and ii.max()<len(xyz) and len(ii)%3==0
  assert 0<=p['material']<len(g['materials'])
  normal=data(p['attributes']['NORMAL'])
  assert np.isfinite(normal).all()
  norms+=int((np.abs(np.linalg.norm(normal,axis=1)-1)>.001).sum())
  tris+=len(ii)//3
assert len([x for x in g['nodes'] if x.get('name','').startswith('Bank ') and ' | row ' in x['name'] and 'mesh' in x])==len(chairs)
assert any(x.get('name')=='ท้องฟ้าจำลองกรุงเทพ' for x in g['nodes'])
result['GLB']={'meshes':len(g['meshes']),'materials':len(g['materials']),'nodes':len(g['nodes']),'triangles_unique':tris,'nonunit_normals':norms}
print(json.dumps(result,indent=2))
(root/'docs/validation.json').write_text(json.dumps(result,indent=2),encoding='utf8')
assert not collisions and not invalid and not tiny and not norms
print('VALIDATED')

# Round trip into an empty in-memory scene without changing the saved scene.
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'output/bangkok_planetarium.glb'))
O=bpy.data.objects
chairs=[o for o in O if ' | row ' in o.name]
assert len(chairs)==result['collections']['SEATS']
assert abs(O['Screen | inward 20.60 m'].dimensions.x-20.6)<.0001
assert len(bpy.data.materials)==result['GLB']['materials']
assert len(O['ท้องฟ้าจำลองกรุงเทพ'].data.polygons)>150
result['GLB']['reimported_chairs']=len(chairs)
result['GLB']['reimported_screen']=list(O['Screen | inward 20.60 m'].dimensions)
result['GLB']['reimported_chair_meshes']=len({o.data for o in chairs})
(root/'docs/validation.json').write_text(json.dumps(result,indent=2),encoding='utf8')
print('ROUND TRIP OK', result['GLB'])

