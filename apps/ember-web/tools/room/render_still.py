"""blender -b room.blend --python render_still.py -- <camera> <out.png> <width> <samples> [exposure] [layers]"""
import bpy, sys
a = sys.argv[sys.argv.index("--") + 1:]
sc = bpy.context.scene
p = bpy.context.preferences.addons["cycles"].preferences
p.compute_device_type = "OPTIX"; p.get_devices()
for d in p.devices: d.use = d.type == "OPTIX"
sc.camera = bpy.data.objects[a[0]]
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = int(a[2]), int(int(a[2]) * 9 / 16), 100
sc.cycles.samples = int(a[3])
sc.view_settings.exposure = float(a[4]) if len(a) > 4 else 0
if len(a) > 5:
    for n in ("L_base", "L_spots", "L_window"): bpy.data.collections[n].hide_render = n[2:] not in a[5]
sc.render.filepath = a[1]
bpy.ops.render.render(write_still=True)
