"""The ceiling fan seen from the roof, crisp, on transparency. encode_room.py adds
the lens blur and the turning blur.  blender -b room.blend --python render_fan.py -- <out.png>"""
import bpy, sys, math
from mathutils import Vector
sc = bpy.context.scene
for c in bpy.data.collections: c.hide_render = c.name != "fan"
fan = list(bpy.data.collections["fan"].objects)
for o in fan: o.hide_render = False
def mat(name, col, rough, metal):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    return m
wide = max(fan, key=lambda o: o.dimensions.x)
for o in fan:
    o.data.materials.clear()
    o.data.materials.append(mat("blade", (0.17, 0.075, 0.034), 0.5, 0) if o is wide else mat("hub", (0.20, 0.115, 0.05), 0.55, 1))
    for q in o.data.polygons: q.material_index = 0
pts = [o.matrix_world @ v.co for o in fan for v in o.data.vertices]
lo, hi = [min(p[i] for p in pts) for i in range(3)], [max(p[i] for p in pts) for i in range(3)]
cx, cy = (lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2
R = max((Vector((p.x - cx, p.y - cy))).length for p in pts)
print("FAN R", R, lo, hi, [m.name for o in fan for m in o.data.materials])
cam = bpy.data.objects.new("fc", bpy.data.cameras.new("fc")); sc.collection.objects.link(cam)
cam.location = (cx, cy, hi[2] + 6); cam.data.type = "ORTHO"; cam.data.ortho_scale = R * 2 / 0.86
sc.camera = cam
def area(loc, e, col, size):
    d = bpy.data.lights.new("a", "AREA"); d.energy, d.color, d.size = e, col, size
    o = bpy.data.objects.new("a", d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((cx, cy, lo[2])) - o.location).to_track_quat("-Z", "Y").to_euler()
# even light from above: the page adds the direction (hearth side warm, window side
# cool), because in this picture the light would turn round with the blades
area((cx, cy, hi[2] + 3.2), 210, (1.0, 0.86, 0.72), 3.0)
area((cx, cy, lo[2] - 2.5), 60, (1.0, 0.56, 0.24), 3.0)
# the cap and down-rod that hide the motor's open top
for r, h, z in ((0.085, 0.05, 0.0), (0.022, 0.5, 0.25)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=(cx, cy, hi[2] + z), vertices=64)
    bpy.context.object.data.materials.append(fan[0].data.materials[0] if fan[0] is not wide else fan[1].data.materials[0])
    bpy.context.object.data.shade_smooth()
sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.05
sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = 1024; sc.render.resolution_percentage = 100
sc.cycles.samples = 64
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"
sc.render.image_settings.color_mode = "RGBA"
sc.render.filepath = sys.argv[sys.argv.index("--") + 1]
bpy.ops.render.render(write_still=True)
