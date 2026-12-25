"""Bakes the lit room into textures and exports light meshes for the browser.

    blender -b room.blend --python tools/room/bake_room.py -- <out_dir> <samples> <scale> [groups]

Every .npy holds finished, path-traced colour (linear light) for ONE light layer.
encode_room.py packs them into WebP. The page turns each layer back into linear
light, scales it, and adds them up, exactly as real lights would add.
"""
import bpy, sys, os, json, time
import numpy as np
from mathutils import Matrix

a = sys.argv[sys.argv.index("--") + 1:]
OUT, SPP, SCALE = os.path.abspath(a[0]), int(a[1]), float(a[2])
GROUPS = a[3].split(",") if len(a) > 3 else ["floor", "room", "leaves", "tableset", "chair", "fan", "mesh"]
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene
p = bpy.context.preferences.addons["cycles"].preferences
p.compute_device_type = "OPTIX"; p.get_devices()
for d in p.devices: d.use = d.type == "OPTIX"
sc.cycles.device = "GPU"
sc.cycles.use_denoising = False
sc.cycles.use_adaptive_sampling = False
sc.camera = bpy.data.objects["overview"]
REF = 5                                     # the table whose set everyone shares

EMIT = {m.name: m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value
        for m in bpy.data.materials if m.node_tree and "Principled BSDF" in m.node_tree.nodes}

def layer(n):
    for k in ("base", "spots", "window"):
        bpy.data.collections["L_" + k].hide_render = k != n
    sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.035 if n == "base" else 0
    for m, e in EMIT.items():
        s = bpy.data.materials[m].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
        s.default_value = (1.0 if n == "window" else 0) if m == "dusk" else (e if n == "base" else 0)

def only(objs):
    for o in bpy.context.view_layer.objects: o.select_set(False)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]

def merge(objs, name):
    for o in objs:
        o.data = o.data.copy() if o.data.users > 1 else o.data
    only(objs)
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.name = name
    return o

def atlas(o, angle=1.15, margin=0.002):
    me = o.data
    if "bake" not in me.uv_layers:
        first = me.uv_layers.active
        lay = me.uv_layers.new(name="bake")
        me.uv_layers.active = lay
        if first is not None:
            me.uv_layers[first.name if first else 0].active_render = True
        only([o])
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=angle, island_margin=margin, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
        bpy.ops.object.mode_set(mode="OBJECT")
    me.uv_layers.active = me.uv_layers["bake"]

def target(o, w, h):
    im = bpy.data.images.new("bake", w, h, alpha=False, float_buffer=True)
    im.colorspace_settings.name = "Linear Rec.709"
    for m in {s.material for s in o.material_slots if s.material}:
        nt = m.node_tree
        n = nt.nodes.get("_bake") or nt.nodes.new("ShaderNodeTexImage")
        n.name = "_bake"; n.image = im
        for q in nt.nodes: q.select = False
        n.select = True
        nt.nodes.active = n
    return im

def denoise(px, w, h):
    """Intel Open Image Denoise, through the compositor."""
    src = bpy.data.images.new("dn_in", w, h, alpha=False, float_buffer=True)
    src.colorspace_settings.name = "Linear Rec.709"
    buf = np.ones((h, w, 4), np.float32)
    buf[:, :, :3] = np.maximum(px, 0)
    src.pixels.foreach_set(buf.ravel())
    src.update()
    tmp = os.path.join(OUT, "_dn_in.exr")
    src.filepath_raw = tmp; src.file_format = "OPEN_EXR"; src.save()
    bpy.data.images.remove(src)
    dn = bpy.data.scenes.new("dn")
    dn.render.resolution_x, dn.render.resolution_y, dn.render.resolution_percentage = w, h, 100
    cam = bpy.data.objects.new("dncam", bpy.data.cameras.new("dncam")); dn.collection.objects.link(cam); dn.camera = cam
    dn.render.engine = "BLENDER_WORKBENCH"
    dn.view_settings.view_transform = "Raw"
    ng = bpy.data.node_groups.new("dn", "CompositorNodeTree")
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    im = ng.nodes.new("CompositorNodeImage"); im.image = bpy.data.images.load(tmp); im.image.colorspace_settings.name = "Linear Rec.709"
    d = ng.nodes.new("CompositorNodeDenoise"); out = ng.nodes.new("NodeGroupOutput")
    ng.links.new(im.outputs[0], d.inputs[0]); ng.links.new(d.outputs[0], out.inputs[0])
    dn.compositing_node_group = ng
    dn.render.image_settings.file_format = "OPEN_EXR"; dn.render.image_settings.color_depth = "32"
    dn.render.filepath = os.path.join(OUT, "_dn_out.exr")
    bpy.ops.render.render(write_still=True, scene=dn.name)
    r = bpy.data.images.load(dn.render.filepath); r.colorspace_settings.name = "Linear Rec.709"
    q = np.empty(w * h * 4, np.float32); r.pixels.foreach_get(q)
    for i in (r, im.image): bpy.data.images.remove(i)
    bpy.data.scenes.remove(dn); bpy.data.node_groups.remove(ng)
    q = q.reshape(h, w, 4)[:, :, :3]
    # Blender writes this file display-encoded; undo the sRGB curve (it holds above 1 too)
    return np.where(q <= 0.04045, q / 12.92, ((np.maximum(q, 0) + 0.055) / 1.055) ** 2.4)

STATS = {}
def bake(o, tag, w, h, layers=("base", "spots"), spp=None):
    for ly in layers:
        t = time.time()
        layer(ly)
        sc.cycles.samples = int(SPP * (spp or 1))
        im = target(o, w, h)
        only([o])
        bk = sc.render.bake
        bk.view_from = "ACTIVE_CAMERA"
        bk.margin = 6; bk.margin_type = "EXTEND"; bk.use_clear = True
        bk.use_pass_direct = bk.use_pass_indirect = bk.use_pass_diffuse = bk.use_pass_glossy = bk.use_pass_transmission = bk.use_pass_emit = True
        bpy.ops.object.bake(type="COMBINED")
        px = np.empty(w * h * 4, np.float32)
        im.pixels.foreach_get(px)
        raw = px.reshape(h, w, 4)[:, :, :3]
        px = denoise(raw, w, h)
        drift = float(px.mean() / max(1e-9, raw.mean()))
        if not 0.88 < drift < 1.12:
            print(f"NOTE {tag}_{ly}: denoising changed the mean brightness by {drift:.2f}, the median lit texel by {float(np.median(px[raw > 0.002]) / np.median(raw[raw > 0.002])):.3f}", flush=True)
        STATS[f"{tag}_{ly}"] = dict(mean=[round(float(v), 4) for v in px.mean((0, 1))], p99=round(float(np.percentile(px, 99.5)), 3))
        np.save(os.path.join(OUT, f"{tag}_{ly}.npy"), px.astype(np.float16))
        bpy.data.images.remove(im)
        print(f"BAKED {tag}_{ly} {w}x{h} in {time.time() - t:.0f}s {STATS[f'{tag}_{ly}']}", flush=True)

S = lambda v: max(64, int(v * SCALE))
vis = lambda c: [o for o in bpy.data.collections[c].objects if o.type == "MESH" and not o.hide_render]

floor = bpy.data.objects["floor"]
uv = floor.data.uv_layers.new(name="bake")
xs = [v.co.x for v in floor.data.vertices]; ys = [v.co.y for v in floor.data.vertices]
for l in floor.data.loops:
    c = floor.data.vertices[l.vertex_index].co
    uv.data[l.index].uv = ((c.x - min(xs)) / (max(xs) - min(xs)), (c.y - min(ys)) / (max(ys) - min(ys)))
floor.data.uv_layers.active = uv

leaves = merge([o for o in vis("props") if any(s.material and "leaves" in s.material.name for s in o.material_slots)], "leaves")
room = merge([o for o in vis("walls") + vis("props") if o is not leaves and o.name != "dusk_sky"], "room")
print("ROOM tris", sum(len(q.vertices) - 2 for q in room.data.polygons), "leaves", sum(len(q.vertices) - 2 for q in leaves.data.polygons), flush=True)
atlas(room)
atlas(leaves, margin=0.004)
top = bpy.data.objects[f"tableset_{REF}"]
top.data = top.data.copy()
atlas(top, margin=0.0025)
chairs = [bpy.data.objects[f"chair_{REF}_{k}"] for k in range(4)]
ch = chairs[0].data.copy()
chairs[0].data = ch
atlas(chairs[0], margin=0.004)
for c in chairs[1:]: c.data = ch

if "floor" in GROUPS:
    bake(floor, "floor", S(4096), S(2803))
    bake(floor, "floor", S(2048), S(1402), ("window",))
if "room" in GROUPS:
    bake(room, "room", S(4096), S(4096), ("base",))
    bake(room, "room", S(2048), S(2048), ("window",))
if "leaves" in GROUPS:
    bake(leaves, "leaves", S(1024), S(1024), ("base", "window"))
if "tableset" in GROUPS:
    bake(top, "tableset", S(2048), S(2048), spp=2)
if "chair" in GROUPS:
    for k, c in enumerate(chairs):
        bake(c, f"chair{k}", S(1024), S(1024), spp=2)

if "mesh" in GROUPS:
    glass = bpy.data.objects[f"glasses_{REF}"]
    glass.data = glass.data.copy()
    for o, n in ((room, "room"), (leaves, "leaves"), (top, "tableset"), (chairs[0], "chair"), (glass, "glasses")):
        if n in ("tableset", "chair", "glasses"): o.matrix_world = Matrix()
        me = o.data
        for l in [l.name for l in me.uv_layers]:
            if l != "bake": me.uv_layers.remove(me.uv_layers[l])
        me.materials.clear()
        o.name = n
        only([o])
        bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, n + ".glb"), use_selection=True, export_format="GLB", export_materials="NONE",
                                  export_normals=n in ("tableset", "chair", "glasses"), export_tangents=False, export_yup=True, export_apply=True)
json.dump(STATS, open(os.path.join(OUT, "stats.json"), "w"), indent=1)
print("DONE", flush=True)
