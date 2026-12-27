"""Run with Blender on the saved scene. Create one lower-detail chair for distant rows."""
import bpy, json
from pathlib import Path

source = next(iter(bpy.data.collections['SEATS'].objects))
chair = source.copy()
bpy.context.scene.collection.objects.link(chair)
decimate = chair.modifiers.new("Distance", "DECIMATE")
decimate.ratio = .23
decimate.use_collapse_triangulate = True
chair = chair.evaluated_get(bpy.context.evaluated_depsgraph_get())
mesh = chair.data
mesh.calc_loop_triangles()
pieces = {material.name:dict(position=[],normal=[],index=[]) for material in mesh.materials}
indices = {}
def xyz(p):
    return tuple(round(c,5) for c in (p.x,p.z,-p.y))
for tri in mesh.loop_triangles:
    part = pieces[mesh.materials[tri.material_index].name]
    for loop in tri.loops:
        vertex = mesh.vertices[mesh.loops[loop].vertex_index]
        p,n = xyz(vertex.co),xyz(mesh.corner_normals[loop].vector)
        key = (tri.material_index,p,n)
        if key not in indices:
            indices[key] = len(part['position'])//3
            part['position'].extend(p)
            part['normal'].extend(n)
        part['index'].append(indices[key])
assert all(p['index'] for p in pieces.values())
print('Distant chair triangles',len(mesh.loop_triangles),pieces.keys())
out = Path(__file__).resolve().parents[1]/'web/dist/seat-lod.js'
out.write_text('window.distantSeat='+json.dumps(pieces,separators=(',',':'))+';\n', encoding='utf8')
