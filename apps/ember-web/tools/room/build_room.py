"""Builds the Ember & Oak dining room in Blender (Cycles).

    blender -b --python tools/room/build_room.py -- <asset_dir> <out.blend>

Everything is modelled here except four CC0 models from Poly Haven (ceiling fan,
potted plant, sideboard, branches). Axes: X right, Y "up" on the
screen in the view from the roof, Z height. Units are metres.

Lights live in three collections so each can be baked on its own and mixed live
in the browser:  L_base (hearth, sconces, candles), L_spots (one pinspot per
table), L_window (dusk through the windows).
"""
import bpy, bmesh, sys, math, random, os, json
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:]
ASSETS, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
random.seed(7)

# ---------------------------------------------------------------- layout --
ROOM = dict(x0=-7.6, x1=7.6, y0=-4.8, y1=5.6, h=5.2)
R_TABLE, H_TABLE = 0.60, 0.75
TABLES = [(-3.75, 2.85), (0.0, 2.95), (3.75, 2.85), (5.8, -0.1),
          (3.75, -3.0), (0.0, -3.1), (-3.75, -3.0), (-5.8, -0.1)]
JITTER = [3, -2, 4, -3, 2, -4, -3, 3]           # degrees: hand-placed, not CAD
SEAT_DIST = 0.90

# --------------------------------------------------------------- helpers --
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"


def coll(name):
    c = bpy.data.collections.new(name)
    sc.collection.children.link(c)
    return c


C = {n: coll(n) for n in ("floor", "walls", "props", "sets", "fan", "L_base", "L_spots", "L_window", "cams")}


def obj(name, bm, mat, where, smooth=35):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    if mat:
        me.materials.append(mat)
    C[where].objects.link(o)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(smooth))
    return o


def box(name, size, loc, mat, where="props", bevel=0.0, rot=0.0, seg=2):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=0.6, affect="EDGES")
    o = obj(name, bm, mat, where)
    o.location = loc
    o.rotation_euler.z = rot
    return o


def lathe(name, prof, mat, where, seg=64, cap=True):
    """Revolve a list of (radius, z) around Z."""
    bm = bmesh.new()
    rings = []
    for r, z in prof:
        if r < 1e-5:
            rings.append([bm.verts.new((0, 0, z))])
        else:
            rings.append([bm.verts.new((r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            l = (k + 1) % seg
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                bm.faces.new((a[0], b[k], b[l]))
            elif len(b) == 1:
                bm.faces.new((a[k], a[l], b[0]))
            else:
                bm.faces.new((a[k], a[l], b[l], b[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj(name, bm, mat, where)


# ------------------------------------------------------------- materials --
def N(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items():
        setattr(n, k, v)
    return n


def principled(name, color=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, **inputs):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    for k, v in inputs.items():
        b.inputs[k.replace("_", " ")].default_value = v
    return m


def img(slug, kind, srgb):
    d = os.path.join(ASSETS, "tex", slug)
    f = next(x for x in os.listdir(d) if x.startswith(kind + "."))
    im = bpy.data.images.load(os.path.join(d, f), check_existing=True)
    im.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
    return im


def textured(name, slug, scale, tint=(1, 1, 1), sat=1.0, val=1.0, rough=(0.0, 1.0), bump=0.6, rot=0.0, box_blend=0.2, coat=0.0, vector=None):
    """Tri-planar textured material in object space (no UVs needed: we bake)."""
    m = principled(name)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = N(nt, "ShaderNodeTexCoord")
    mp = N(nt, "ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale,) * 3
    mp.inputs["Rotation"].default_value = (0, 0, rot)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    src = mp.outputs["Vector"] if vector is None else vector(nt, tc, mp)
    def t(kind, srgb):
        n = N(nt, "ShaderNodeTexImage", image=img(slug, kind, srgb), projection="BOX", projection_blend=box_blend)
        nt.links.new(src, n.inputs["Vector"])
        return n
    dif = t("Diffuse", True)
    hsv = N(nt, "ShaderNodeHueSaturation")
    hsv.inputs["Saturation"].default_value = sat
    hsv.inputs["Value"].default_value = val
    mix = N(nt, "ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY")
    mix.inputs["Factor"].default_value = 1.0
    mix.inputs["B"].default_value = (*tint, 1)
    nt.links.new(dif.outputs["Color"], hsv.inputs["Color"])
    nt.links.new(hsv.outputs["Color"], mix.inputs["A"])
    nt.links.new(mix.outputs["Result"], b.inputs["Base Color"])
    r = t("Rough", False)
    mr = N(nt, "ShaderNodeMapRange")
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = rough
    nt.links.new(r.outputs["Color"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], b.inputs["Roughness"])
    if bump:
        bp = N(nt, "ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        bp.inputs["Distance"].default_value = 0.004
        nt.links.new(dif.outputs["Color"], bp.inputs["Height"])
        nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    if coat:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.16
    m["mix"] = mix.name
    return m


def sunburst(nt, tc, mp):
    """Veneer in 16 wedges, grain running out from the centre of the table."""
    sep = N(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    def M(op, a, b=None):
        n = N(nt, "ShaderNodeMath", operation=op)
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                nt.links.new(v, n.inputs[i])
        return n.outputs[0]
    ang = M("ARCTAN2", sep.outputs[1], sep.outputs[0])
    idx = M("FLOOR", M("DIVIDE", M("ADD", ang, math.pi), 2 * math.pi / 16))
    mid = M("SUBTRACT", M("MULTIPLY", M("ADD", idx, 0.5), 2 * math.pi / 16), math.pi)
    ca, sa = M("COSINE", mid), M("SINE", mid)
    u = M("ADD", M("MULTIPLY", sep.outputs[0], ca), M("MULTIPLY", sep.outputs[1], sa))
    v = M("SUBTRACT", M("MULTIPLY", sep.outputs[1], ca), M("MULTIPLY", sep.outputs[0], sa))
    v = M("ABSOLUTE", v)  # book-matched halves
    comb = N(nt, "ShaderNodeCombineXYZ")
    # oak_veneer grain runs along V in the texture
    nt.links.new(M("ADD", M("MULTIPLY", v, 1.15), M("MULTIPLY", idx, 0.37)), comb.inputs[0])
    nt.links.new(M("ADD", M("MULTIPLY", u, 0.8), M("MULTIPLY", idx, 0.61)), comb.inputs[1])
    nt["idx"] = 1
    m_idx = idx
    # remember the wedge index so the caller can vary tone per wedge
    r = N(nt, "ShaderNodeTexWhiteNoise", noise_dimensions="1D")
    r.name = "wedge"
    nt.links.new(m_idx, r.inputs["W"])
    return comb.outputs[0]


MAT = {}
MAT["floor"] = textured("floor", "herringbone_parquet", 0.42, tint=(0.40, 0.235, 0.145), sat=0.85, rough=(0.38, 0.78), bump=0.35)
MAT["brick"] = textured("brick", "brick_wall_10", 0.55, tint=(1.0, 0.82, 0.68), val=1.15, rough=(0.5, 1.0), bump=1.0)
MAT["oak"] = textured("oak", "oak_veneer_01", 0.9, tint=(0.70, 0.47, 0.28), rough=(0.25, 0.6), bump=0.15)
MAT["walnut"] = textured("walnut", "black_walnut_veneer_01", 0.8, tint=(0.36, 0.235, 0.16), rough=(0.25, 0.6), bump=0.15)
MAT["leather"] = textured("leather", "brown_leather", 1.6, tint=(1.55, 0.62, 0.40), sat=1.1, val=1.35, rough=(0.22, 0.6), bump=0.45, box_blend=0.4)
MAT["top"] = textured("top", "oak_veneer_01", 1.0, tint=(0.76, 0.53, 0.335), rough=(0.26, 0.5), bump=0.1, vector=sunburst, coat=0.18)
# tone change per wedge
nt = MAT["top"].node_tree
hs = next(n for n in nt.nodes if n.type == "HUE_SAT")
mr = N(nt, "ShaderNodeMapRange")
mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 0.72, 1.12
nt.links.new(nt.nodes["wedge"].outputs["Value"], mr.inputs["Value"])
nt.links.new(mr.outputs["Result"], hs.inputs["Value"])

MAT["iron"] = principled("iron", (0.018, 0.017, 0.016), 0.42, 0.7)
MAT["brass"] = principled("brass", (0.72, 0.46, 0.18), 0.24, 1.0)
MAT["steel"] = principled("steel", (0.42, 0.25, 0.095), 0.38, 0.55)      # brushed brass
MAT["stoneware"] = principled("stoneware", (0.055, 0.052, 0.05), 0.32, Coat_Weight=0.5)
MAT["rim"] = principled("rim", (0.30, 0.17, 0.09), 0.4)
MAT["linen"] = principled("linen", (0.46, 0.40, 0.32), 0.95, Sheen_Weight=0.3)
MAT["wax"] = principled("wax", (0.92, 0.82, 0.62), 0.5, Subsurface_Weight=0.4)
MAT["glass"] = principled("glass", (1, 1, 1), 0.0, Transmission_Weight=1.0, IOR=1.45)
MAT["smoked"] = principled("smoked", (0.75, 0.40, 0.18), 0.03, Transmission_Weight=1.0, IOR=1.45)
MAT["plaster"] = principled("plaster", (0.115, 0.082, 0.06), 0.92)
MAT["stone"] = principled("stone", (0.050, 0.043, 0.038), 0.7)
MAT["dark"] = principled("dark", (0.01, 0.008, 0.007), 0.9)
MAT["rug"] = principled("rug", (0.050, 0.040, 0.028), 1.0)


def emissive(name, color, strength):
    m = principled(name, (0, 0, 0), 1.0)
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value = (*color, 1)
    b.inputs["Emission Strength"].default_value = strength
    return m


# ------------------------------------------------------------------ shell --
x0, x1, y0, y1, H = (ROOM[k] for k in ("x0", "x1", "y0", "y1", "h"))
bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1)
bmesh.ops.scale(bm, vec=((x1 - x0) / 2, (y1 - y0) / 2, 1), verts=bm.verts)
bmesh.ops.translate(bm, vec=((x0 + x1) / 2, (y0 + y1) / 2, 0), verts=bm.verts)
floor = obj("floor", bm, MAT["floor"], "floor", smooth=0)

T = 0.4
HW, HH = 1.35, 1.25          # hearth opening half-width / height
WX, WS, WZ0, WZ1 = 1.0, 0.62, 0.55, 3.9   # window half gap / half-width / sill / head
WINS = [-2.45, 2.35]
b = lambda n, s, l, m="brick": box(n, s, l, MAT[m], "walls")
# top wall, with the hearth opening cut out of it
b("w_top_l", (HW * -1 - x0, T, H), ((x0 - HW) / 2, y1 + T / 2, H / 2))
b("w_top_r", (x1 - HW, T, H), ((x1 + HW) / 2, y1 + T / 2, H / 2))
b("w_top_m", (2 * HW, T, H - HH), (0, y1 + T / 2, (H + HH) / 2))
b("hearth_back", (2 * HW + 0.4, 0.2, HH + 0.4), (0, y1 + 1.15, HH / 2), "dark")
for s in (-1, 1):
    b(f"hearth_side{s}", (0.2, 1.0, HH + 0.4), (s * (HW + 0.1), y1 + 0.7, HH / 2), "dark")
b("hearth_lid", (2 * HW + 0.4, 1.2, 0.15), (0, y1 + 0.8, HH + 0.1), "dark")
b("w_bot", (x1 - x0, T, H), (0, y0 - T / 2, H / 2))
b("w_right", (T, y1 - y0, H), (x1 + T / 2, (y0 + y1) / 2, H / 2))
# left wall with two windows
ys = [y0, WINS[0] - WS, WINS[0] + WS, WINS[1] - WS, WINS[1] + WS, y1]
for i in (0, 2, 4):
    b(f"w_left{i}", (T, ys[i + 1] - ys[i], H), (x0 - T / 2, (ys[i] + ys[i + 1]) / 2, H / 2))
for i, wy in enumerate(WINS):
    b(f"w_sill{i}", (T, 2 * WS, WZ0), (x0 - T / 2, wy, WZ0 / 2))
    b(f"w_head{i}", (T, 2 * WS, H - WZ1), (x0 - T / 2, wy, (H + WZ1) / 2))
    box(f"sill{i}", (0.34, 2 * WS + 0.16, 0.06), (x0 + 0.05, wy, WZ0 + 0.03), MAT["oak"], bevel=0.012)
    for dy in (-WS, 0, WS):
        box(f"mull{i}{dy}", (0.05, 0.045, WZ1 - WZ0), (x0 - 0.12, wy + dy, (WZ0 + WZ1) / 2), MAT["iron"])
    for k in range(6):
        box(f"bar{i}{k}", (0.04, 2 * WS, 0.035), (x0 - 0.12, wy, WZ0 + (WZ1 - WZ0) * k / 5), MAT["iron"])
# the evening outside; its glow is only switched on in the window layer
box("dusk_sky", (0.05, 8.5, 5.0), (x0 - 0.9, 0, 2.4), emissive("dusk", (0.16, 0.27, 0.55), 0.0), "walls")
# skirting and a brass picture rail pull the walls together from above
for n, s, l in (("t1", (HW * -1 - x0 - .15, .05, .16), ((x0 - HW - .15) / 2, y1 - .025, .08)), ("t2", (x1 - HW - .15, .05, .16), ((x1 + HW + .15) / 2, y1 - .025, .08)),
                ("b", (x1 - x0, .05, .16), (0, y0 + .025, .08)), ("r", (.05, y1 - y0, .16), (x1 - .025, (y0 + y1) / 2, .08)), ("l", (.05, y1 - y0, .16), (x0 + .025, (y0 + y1) / 2, .08))):
    box("skirt_" + n, s, l, MAT["walnut"], bevel=0.008)

# ----------------------------------------------------------------- hearth --
box("hearthstone", (2 * HW + 0.7, 1.35, 0.14), (0, y1 + 0.1, 0.07), MAT["stone"], bevel=0.02)
box("mantel", (2 * HW + 1.0, 0.34, 0.2), (0, y1 - 0.10, HH + 0.28), MAT["oak"], bevel=0.02)
for s in (-1, 1):
    box(f"jamb{s}", (0.22, 0.2, HH + 0.2), (s * (HW + 0.05), y1 - 0.06, (HH + 0.2) / 2), MAT["stone"], bevel=0.015)
coal = principled("coal", (0.012, 0.009, 0.008), 0.95)
nt = coal.node_tree
bs = nt.nodes["Principled BSDF"]
tc, nz, cr = N(nt, "ShaderNodeTexCoord"), N(nt, "ShaderNodeTexNoise"), N(nt, "ShaderNodeValToRGB")
nz.inputs["Scale"].default_value = 7
nz.inputs["Detail"].default_value = 6
cr.color_ramp.elements[0].position, cr.color_ramp.elements[1].position = 0.47, 0.70
cr.color_ramp.elements[0].color, cr.color_ramp.elements[1].color = (0, 0, 0, 1), (1, 0.30, 0.045, 1)
geo = N(nt, "ShaderNodeNewGeometry")
nt.links.new(geo.outputs["Position"], nz.inputs["Vector"])
nt.links.new(nz.outputs["Fac"], cr.inputs["Fac"])
nt.links.new(cr.outputs["Color"], bs.inputs["Emission Color"])
bs.inputs["Emission Strength"].default_value = 26
for k in range(170):                       # bed of coals
    r = random.uniform(0.04, 0.10)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)
    for v in bm.verts:
        v.co *= random.uniform(0.78, 1.12)
    o = obj(f"coal{k}", bm, coal, "props")
    a, q = random.uniform(0, 6.28), math.sqrt(random.random())
    o.location = (math.cos(a) * q * 0.95, y1 + 0.22 + math.sin(a) * q * 0.38, 0.17 + (1 - q) * 0.12)
bark = principled("bark", (0.05, 0.03, 0.02), 0.95)
nt = bark.node_tree
bs = nt.nodes["Principled BSDF"]
nz, cr, geo = N(nt, "ShaderNodeTexNoise"), N(nt, "ShaderNodeValToRGB"), N(nt, "ShaderNodeNewGeometry")
nz.inputs["Scale"].default_value = 5
cr.color_ramp.elements[0].position, cr.color_ramp.elements[1].position = 0.55, 0.75
cr.color_ramp.elements[0].color, cr.color_ramp.elements[1].color = (0, 0, 0, 1), (1, 0.22, 0.03, 1)
nt.links.new(geo.outputs["Position"], nz.inputs["Vector"])
nt.links.new(nz.outputs["Fac"], cr.inputs["Fac"])
nt.links.new(cr.outputs["Color"], bs.inputs["Emission Color"])
bs.inputs["Emission Strength"].default_value = 14
for k, (lx, ly, lz, rz, ry) in enumerate(((-.25, .18, .36, .35, .08), (.3, .3, .36, -.3, -.06), (0, .1, .5, .05, .1), (.05, .38, .48, 1.0, 0))):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=0.085, radius2=0.075, depth=1.15)
    for v in bm.verts:
        v.co += Vector((random.uniform(-1, 1), random.uniform(-1, 1), 0)) * 0.012
    o = obj(f"log{k}", bm, bark, "props")
    o.rotation_euler = (0, math.pi / 2 + ry, rz)
    o.location = (lx, y1 + ly, lz)
# split oak stacked either side of the hearth
endg = textured("endgrain", "oak_veneer_01", 2.0, tint=(0.62, 0.42, 0.25), rough=(0.6, 0.95), bump=0.5)
for s in (-1, 1):
    for row in range(7):
        for c in range(5):
            if random.random() < 0.06:
                continue
            bm = bmesh.new()
            bmesh.ops.create_cone(bm, cap_ends=True, segments=random.choice((3, 4, 5, 9)), radius1=0.095, radius2=0.095, depth=random.uniform(0.42, 0.5))
            o = obj(f"wood{s}{row}{c}", bm, endg, "props", smooth=0)
            o.rotation_euler = (math.pi / 2, random.uniform(0, 6), random.uniform(-.06, .06))
            o.rotation_mode = "XYZ"
            o.location = (s * (HW + 0.62 + c * 0.175), y1 - 0.30, 0.10 + row * 0.16)
    box(f"rack{s}", (0.98, 0.5, 0.03), (s * (HW + 0.97), y1 - 0.30, 0.015), MAT["iron"])

# --------------------------------------------------------------- imports --
def load(slug):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(ASSETS, "models", slug, slug + ".gltf"))
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        o.select_set(False)
    return new


def bake_xform(objs):
    """Flatten imported hierarchies into world-space meshes."""
    out = []
    bpy.context.view_layer.update()
    for o in objs:
        if o.type == "MESH":
            mw = o.matrix_world.copy()
            o.parent = None
            o.data = o.data.copy()
            o.data.transform(mw)
            o.matrix_world = Matrix()
            out.append(o)
    for o in objs:
        if o.type != "MESH":
            bpy.data.objects.remove(o)
    return out


def move(o, where):
    for c in list(o.users_collection):
        c.objects.unlink(o)
    C[where].objects.link(o)


def place(src, loc, rot=0, scale=1, where="props"):
    o = src.copy()
    o.data = src.data
    C[where].objects.link(o)
    o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, "Z") @ Matrix.Scale(scale, 4)
    return o


# wine wall, right-hand side: shelves with bottles lying label-out
bodies = []
for k, (g_, f_) in enumerate((((0.010, 0.020, 0.010), (0.30, 0.035, 0.03)), ((0.012, 0.016, 0.008), (0.52, 0.34, 0.12)), ((0.05, 0.028, 0.008), (0.66, 0.58, 0.44)), ((0.012, 0.012, 0.012), (0.03, 0.028, 0.026)))):
    o = lathe(f"bottle_src{k}", [(0, 0), (0.036, 0), (0.0375, 0.01), (0.0375, 0.185), (0.030, 0.215), (0.0155, 0.24), (0.0150, 0.262)], principled(f"wineglass{k}", g_, 0.08, Coat_Weight=0.6), "props", 14)
    cap = lathe(f"cap{k}", [(0.0162, 0.258), (0.0162, 0.306), (0, 0.307)], principled(f"foil{k}", tuple(min(1, c * 1.5) for c in f_), 0.45, 0.1), "props", 14)
    for q in (o, cap):
        q.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.join()
    o.select_set(False)
    o.location = (0, 0, -50)
    o.hide_render = True
    bodies.append(o)
SH_Y = (-2.6, 2.6)
for k in range(8):
    z = 0.12 + k * 0.42
    box(f"shelf{k}", (0.36, SH_Y[1] - SH_Y[0], 0.035), (x1 - 0.18, 0, z), MAT["walnut"], bevel=0.005)
for y in (-2.6, -1.3, 0, 1.3, 2.6):
    box(f"upright{y}", (0.36, 0.05, 3.1), (x1 - 0.18, y, 1.55), MAT["walnut"], bevel=0.005)
for k in range(7):
    z = 0.14 + k * 0.42
    y = -2.5
    while y < 2.52:
        if min(abs(y - u) for u in (-1.3, 0, 1.3)) > 0.08 and random.random() > 0.10:
            s = random.choice(bodies)
            o = place(s, (0, 0, 0))
            o.hide_render = False
            o.matrix_world = Matrix.Translation((x1 - 0.17, y, z)) @ Matrix.Rotation(random.uniform(0, 6.28), 4, "Z")
            o.name = "bottle"
        y += 0.098
# sideboard on the near wall
side = bake_xform(load("modern_wooden_cabinet"))
for o in side:
    move(o, "props")
    o.data.transform(Matrix.Translation((3.4, y0 + 0.30, 0)) @ Matrix.Rotation(math.pi, 4, "Z"))
for k, (sx, r) in enumerate(((2.75, 0.075), (2.95, 0.06), (3.9, 0.09))):
    lathe(f"stack{k}", [(0, 0), (r * 0.6, 0), (r, 0.012), (r, 0.07 + 0.02 * k), (0, 0.075 + 0.02 * k)], MAT["stoneware"], "props", 32).location = (sx, y0 + 0.34, 0.62)
# front door and mat
box("door", (1.7, 0.08, 2.5), (-3.3, y0 + 0.03, 1.25), MAT["walnut"], bevel=0.01)
box("door_split", (0.02, 0.1, 2.5), (-3.3, y0 + 0.035, 1.25), MAT["dark"])
for s in (-1, 1):
    box(f"pull{s}", (0.03, 0.06, 0.7), (-3.3 + s * 0.1, y0 + 0.12, 1.1), MAT["brass"], bevel=0.008)
box("mat", (1.5, 0.62, 0.015), (-3.3, y0 + 0.45, 0.0075), principled("coir", (0.045, 0.028, 0.017), 1.0), bevel=0.004)

# plants in the corners
plants = bake_xform(load("potted_plant_02"))
for o in plants:
    move(o, "props")
    if "dirt" in o.name:                # 34k vertices of soil: a tenth is plenty
        md = o.modifiers.new("d", "DECIMATE")
        md.ratio = 0.03
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier="d")
    o.hide_render = True
    o.location.z = -50
    for (px, py, r, s) in ((x0 + 0.72, y0 + 0.72, 0.4, 1.75), (x1 - 0.72, y0 + 0.72, 2.2, 1.9), (x0 + 0.70, y1 - 0.72, 4.0, 2.0), (x1 - 0.75, y1 - 0.75, 5.1, 1.7)):
        p = place(o, (px, py, 0), r, s)
        p.hide_render = False
        p.name = "plant"

# middle of the room: a round rug and the waiters' station, under the fan
lathe("rug", [(1.32, 0.0), (1.32, 0.010), (1.31, 0.014), (0.7, 0.014), (0, 0.014)], MAT["rug"], "props", 96).location = (0, 0, 0)
for r in (1.22, 1.14):
    lathe("rugline", [(r, 0.0145), (r + 0.022, 0.0165), (r + 0.045, 0.0145)], principled(f"rugline{r}", (0.42, 0.24, 0.10), 1.0), "props", 96).location = (0, 0, 0)
lathe("station", [(0, 0), (0.42, 0), (0.42, 0.05), (0.36, 0.07), (0.36, 0.86), (0, 0.86)], MAT["walnut"], "props", 64).location = (0, 0, 0)
st = lathe("station_top", [(0, 0.86), (0.50, 0.86), (0.505, 0.865), (0.505, 0.89), (0.50, 0.895), (0, 0.895)], MAT["top"], "props", 96)
st.location = (0, 0, 0)
lathe("station_band", [(0.5065, 0.866), (0.508, 0.872), (0.508, 0.884), (0.5065, 0.89)], MAT["brass"], "props", 96).location = (0, 0, 0)
vase = lathe("vase", [(0, 0), (0.07, 0), (0.12, 0.05), (0.13, 0.12), (0.09, 0.2), (0.045, 0.26), (0.05, 0.3), (0.04, 0.295), (0.035, 0.26), (0, 0.2)], MAT["stoneware"], "props", 48)
vase.location = (-0.05, 0.1, 0.895)
br = bake_xform(load("dry_branches_medium_01"))
if br:
    big = max(br, key=lambda o: len(o.data.vertices))
    for o in br:
        move(o, "props")
        o.hide_render = True
    vs = [v.co.copy() for v in big.data.vertices]
    c = sum(vs, Vector()) / len(vs)
    ext = max((v - c).length for v in vs)
    for k in range(3):
        o = place(big, (0, 0, 0))
        o.hide_render = False
        o.name = "branch"
        o.matrix_world = Matrix.Translation((-0.05, 0.1, 1.35)) @ Matrix.Rotation(k * 2.1, 4, "Z") @ Matrix.Rotation(1.1, 4, "Y") @ Matrix.Scale(0.42 / ext, 4) @ Matrix.Translation(-c)
for k, (dx, dy) in enumerate(((0.26, 0.05), (0.30, -0.07), (0.2, -0.17))):
    o = place(bodies[k % len(bodies)], (dx, dy, 0.895))
    o.hide_render = False
    o.name = "bottle"

# sconces
SCONCES = [(-5.0, y1 - 0.10, 0), (5.2, y1 - 0.10, 0), (0.6, y0 + 0.10, 0), (6.1, y0 + 0.10, 0), (x0 + 0.10, 0.0, 0), (x1 - 0.1, 3.9, 0), (x1 - 0.1, -3.7, 0), (-6.2, y0 + 0.1, 0)]
glow = emissive("sconce_glow", (1.0, 0.56, 0.22), 14)
for k, (sx, sy, _) in enumerate(SCONCES):
    lathe(f"sconce{k}", [(0.055, 2.05), (0.07, 2.05), (0.07, 2.32), (0.055, 2.32)], MAT["brass"], "props", 32).location = (sx, sy, 0)
    lathe(f"sconce_bulb{k}", [(0, 2.12), (0.045, 2.12), (0.045, 2.25), (0, 2.25)], glow, "props", 24).location = (sx, sy, 0)

# -------------------------------------------------------------- table set --
SET = []  # (object, group) in set-local space
def add(o, group):
    SET.append((o, group))
    return o

lt = lathe("t_top", [(0, H_TABLE - 0.034), (R_TABLE - 0.03, H_TABLE - 0.034), (R_TABLE - 0.004, H_TABLE - 0.022), (R_TABLE, H_TABLE - 0.014), (R_TABLE - 0.002, H_TABLE - 0.005), (R_TABLE - 0.009, H_TABLE), (0.30, H_TABLE), (0, H_TABLE)], MAT["top"], "sets", 128)
add(lt, "top")
add(lathe("t_inlay", [(0.538, H_TABLE + 0.0001), (0.538, H_TABLE + 0.0006), (0.543, H_TABLE + 0.0006), (0.543, H_TABLE + 0.0001)], MAT["brass"], "sets", 128), "top")
add(lathe("t_leg", [(0, 0.0), (0.27, 0.0), (0.27, 0.012), (0.24, 0.022), (0.06, 0.05), (0.042, 0.09), (0.04, 0.62), (0.07, 0.69), (0.20, 0.716), (0, 0.716)], MAT["iron"], "sets", 48), "top")

# one place setting, built facing the seat at angle 0, then turned to four seats
def flat(name, pts, th, mat, z):
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, th), verts=[v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.bevel(bm, geom=[e for e in bm.edges], offset=th * 0.35, segments=2, affect="EDGES")
    o = obj(name, bm, mat, "sets")
    o.location.z = z
    return o

def knife():
    return [(-.009, 0), (-.0095, .05), (-.007, .095), (-.0085, .1), (-.010, .14), (-.009, .185), (-.004, .21), (.004, .214), (.007, .19), (.0075, .1), (.0065, .095), (.0085, .05), (.008, 0)]

def fork():
    p = [(-.007, 0), (-.0085, .05), (-.0045, .11), (-.0115, .135), (-.0125, .15), (-.0125, .20)]
    for k in range(3):
        a = -.0125 + .0045 + k * .0068
        p += [(a - .0, .20), (a, .155), (a + .0028, .155), (a + .0028, .20)]
    return p + [(.0125, .20), (.0125, .15), (.0115, .135), (.0045, .11), (.0085, .05), (.007, 0)]

Z = H_TABLE
for s in range(4):
    a = math.radians(45 + 90 * s)
    rot = Matrix.Rotation(a, 4, "Z")          # local +X points from centre to the seat
    pr = 0.415
    def put(o, x, y, z=0, r=0):
        o.matrix_world = rot @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(r, 4, "Z")
        return add(o, "top")
    put(lathe(f"plate{s}", [(0, Z + 0.001), (0.07, Z + 0.001), (0.10, Z + 0.006), (0.128, Z + 0.017), (0.130, Z + 0.0195), (0.127, Z + 0.021), (0.095, Z + 0.0105), (0.075, Z + 0.0075), (0, Z + 0.0075)], MAT["stoneware"], "sets", 72), pr, 0)
    put(lathe(f"rim{s}", [(0.1262, Z + 0.0207), (0.1285, Z + 0.0216), (0.1306, Z + 0.0200)], MAT["rim"], "sets", 72), pr, 0)
    # linen napkin, folded in thirds and laid a little askew
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=18, y_segments=8, size=1)
    for v in bm.verts:
        x, y = v.co.x, v.co.y
        v.co = Vector((x * 0.082, y * 0.036, 0.011 + 0.0035 * (1 - abs(y) ** 4) + 0.0010 * math.sin(x * 5 + y * 2) + random.uniform(-1, 1) * 0.0003))
    ext = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
    bmesh.ops.translate(bm, vec=(0, 0, 0.006), verts=[v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    nap = obj(f"napkin{s}", bm, MAT["linen"], "sets")
    put(nap, pr, 0, Z, math.radians(-14 + 5 * s))
    bpy.context.view_layer.update()
    # diner sits at +X looking to -X: right hand is +Y
    put(flat(f"knife{s}", knife(), 0.0022, MAT["steel"], 0), pr + 0.10, 0.152, Z + 0.0002, math.pi / 2)
    put(flat(f"fork{s}", fork(), 0.0022, MAT["steel"], 0), pr + 0.10, -0.152, Z + 0.0002, math.pi / 2)
    put(lathe(f"wine{s}", [(0, Z + 0.001), (0.031, Z + 0.001), (0.033, Z + 0.003), (0.006, Z + 0.008), (0.0036, Z + 0.02), (0.0036, Z + 0.075), (0.012, Z + 0.086), (0.032, Z + 0.105), (0.040, Z + 0.135), (0.036, Z + 0.175), (0.031, Z + 0.20),
                           (0.0298, Z + 0.20), (0.0345, Z + 0.175), (0.0385, Z + 0.135), (0.031, Z + 0.107), (0.0, Z + 0.09)], MAT["glass"], "sets", 40), pr - 0.13, 0.085)
    SET[-1] = (SET[-1][0], "glass")

CAN = (0.0, 0.30)
c = add(lathe("candle_cup", [(0, Z + 0.001), (0.036, Z + 0.001), (0.038, Z + 0.004), (0.040, Z + 0.07), (0.038, Z + 0.07), (0.0355, Z + 0.008), (0, Z + 0.007)], MAT["brass"], "sets", 40), "top")
c.location = (*CAN, 0)
c = add(lathe("candle", [(0, Z + 0.008), (0.034, Z + 0.008), (0.034, Z + 0.043), (0.030, Z + 0.046), (0.012, Z + 0.041), (0, Z + 0.040)], MAT["wax"], "sets", 32), "top")
c.location = (*CAN, 0)
v = add(lathe("bud", [(0, Z + 0.001), (0.02, Z + 0.001), (0.030, Z + 0.018), (0.028, Z + 0.04), (0.011, Z + 0.075), (0.012, Z + 0.09), (0.009, Z + 0.088), (0.008, Z + 0.07), (0, Z + 0.05)], MAT["stoneware"], "sets", 32), "top")
v.location = (0, -0.30, 0)
leaf = principled("leaf", (0.09, 0.13, 0.045), 0.6)
for k in range(9):                         # a sprig of olive
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=6, y_segments=2, size=1)
    L = random.uniform(0.022, 0.034)
    for q in bm.verts:
        t = (q.co.x + 1) / 2
        q.co = Vector((t * L, q.co.y * 0.0065 * math.sin(math.pi * min(1, t * 0.95 + 0.05)) ** 0.8, 0.006 * math.sin(t * 2.4) + 0.0012 * abs(q.co.y)))
    o = add(obj(f"leaf{k}", bm, leaf, "sets"), "top")
    an = k * 2.399
    o.matrix_world = Matrix.Translation((0.006 * math.cos(an), -0.30 + 0.006 * math.sin(an), Z + 0.09 + 0.006 * k)) @ Matrix.Rotation(an, 4, "Z") @ Matrix.Rotation(-0.5 + 0.03 * k, 4, "Y")

# the chair: a channel-tufted barrel back around a round-cornered seat
def chair_parts():
    parts = []
    def sup(a, rx, ry, n=2.7):
        c, s = math.cos(a), math.sin(a)
        k = (abs(c / rx) ** n + abs(s / ry) ** n) ** (-1 / n)
        return k * c, k * s
    # seat: front is -X (towards the table), back is +X
    bm = bmesh.new()
    seg, prof = 72, [(0.0, 0.482), (0.35, 0.481), (0.6, 0.478), (0.8, 0.471), (0.92, 0.460), (0.975, 0.446), (1.0, 0.426), (0.995, 0.400), (0.96, 0.382), (0.7, 0.378), (0, 0.378)]
    rings = []
    for q, z in prof:
        rings.append([bm.verts.new((0, 0, z))] if q == 0 else [bm.verts.new((*(Vector(sup(2 * math.pi * k / seg, 0.245, 0.250)) * q), z)) for k in range(seg)])
    for a, b2 in zip(rings, rings[1:]):
        for k in range(seg):
            l = (k + 1) % seg
            if len(a) == 1: bm.faces.new((a[0], b2[k], b2[l]))
            elif len(b2) == 1: bm.faces.new((a[k], a[l], b2[0]))
            else: bm.faces.new((a[k], a[l], b2[l], b2[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    parts.append(obj("ch_seat", bm, MAT["leather"], "sets", 60))
    # piping
    bm = bmesh.new()
    rs = []
    for k in range(seg):
        a = 2 * math.pi * k / seg
        p = Vector((*(Vector(sup(a, 0.245, 0.25)) * 0.972), 0.4475))
        out = Vector((p.x, p.y, 0)).normalized()
        rs.append([bm.verts.new(p + (out * math.cos(t) + Vector((0, 0, 1)) * math.sin(t)) * 0.0048) for t in [2 * math.pi * j / 8 for j in range(8)]])
    for i in range(seg):
        for j in range(8):
            bm.faces.new((rs[i][j], rs[(i + 1) % seg][j], rs[(i + 1) % seg][(j + 1) % 8], rs[i][(j + 1) % 8]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    parts.append(obj("ch_pipe", bm, MAT["leather"], "sets", 80))
    # barrel back
    bm = bmesh.new()
    A, n, m, CH = math.radians(112), 150, 26, 11
    cols = []
    for i in range(n + 1):
        t = i / n * 2 - 1
        a = t * A
        top = 0.755 - 0.115 * abs(t) ** 2.2
        bot = 0.36
        endt = min(1, (1 - abs(t)) / 0.045)
        thick = 0.026 * math.sqrt(max(0.02, 1 - (1 - endt) ** 2))
        ch = abs(math.sin((t + 1) / 2 * CH * math.pi)) ** 0.55
        ring = []
        for j in range(m):
            q = 2 * math.pi * j / m
            cx, cz = math.cos(q), math.sin(q)
            ex, ez = math.copysign(abs(cx) ** 0.55, cx), math.copysign(abs(cz) ** 0.35, cz)
            z = (top + bot) / 2 + ez * (top - bot) / 2
            lean = 0.045 * max(0, (z - 0.42) / 0.33) * (0.55 + 0.45 * math.cos(a))
            inner = thick * (0.72 + 0.62 * ch) if ex < 0 else thick
            r = ex * inner + lean
            bx, by = sup(a, 0.288, 0.292, 2.5)
            d = Vector((bx, by, 0))
            u = d.normalized()
            ring.append(bm.verts.new((bx + u.x * r, by + u.y * r, z)))
        cols.append(ring)
    for p, q in zip(cols, cols[1:]):
        for j in range(m):
            bm.faces.new((p[j], q[j], q[(j + 1) % m], p[(j + 1) % m]))
    bm.faces.new(cols[0]); bm.faces.new(cols[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    parts.append(obj("ch_back", bm, MAT["leather"], "sets", 80))
    for sx in (-1, 1):
        for sy in (-1, 1):
            bm = bmesh.new()
            bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.011, radius2=0.019, depth=0.40)
            for v in bm.verts:
                k = (0.2 - v.co.z) / 0.4
                v.co.x += sx * 0.045 * k; v.co.y += sy * 0.04 * k
            o = obj("ch_leg", bm, MAT["oak"], "sets")
            o.location = (sx * 0.17, sy * 0.175, 0.2)
            parts.append(o)
    return parts


def join(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.name = name
    return o


chair = join(chair_parts(), "chair")
top = join([o for o, g in SET if g == "top"], "tableset")
glass = join([o for o, g in SET if g == "glass"], "glasses")
CJ = [2.5, -4, 1.5, 5]
for i, ((tx, ty), j) in enumerate(zip(TABLES, JITTER)):
    base = Matrix.Translation((tx, ty, 0)) @ Matrix.Rotation(math.radians(j), 4, "Z")
    for src, nm in ((top, "tableset"), (glass, "glasses")):
        o = src if i == 0 else src.copy()
        if i: C["sets"].objects.link(o)
        o.matrix_world = base
        o.name = f"{nm}_{i}"
    for s in range(4):
        o = chair if (i == 0 and s == 0) else chair.copy()
        if not (i == 0 and s == 0): C["sets"].objects.link(o)
        a = math.radians(45 + 90 * s)
        o.matrix_world = base @ Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((SEAT_DIST, 0, 0)) @ Matrix.Rotation(math.radians(CJ[s]), 4, "Z")
        o.name = f"chair_{i}_{s}"

# ------------------------------------------------------------------- fan --
fan = bake_xform(load("ceiling_fan"))
for o in fan:
    move(o, "fan")
    o.hide_render = True

# ---------------------------------------------------------------- lights --
def light(name, kind, loc, energy, color, where, **kw):
    d = bpy.data.lights.new(name, kind)
    d.energy, d.color = energy, color
    for k, v in kw.items():
        setattr(d, k, v)
    o = bpy.data.objects.new(name, d)
    o.location = loc
    C[where].objects.link(o)
    return o

WARM, AMBER = (1.0, 0.76, 0.50), (1.0, 0.50, 0.18)
for i, (tx, ty) in enumerate(TABLES):
    off = Vector((-0.55, 0.75, 0))      # same angle everywhere: the sets share one bake
    l = light(f"spot{i}", "SPOT", Vector((tx, ty, 5.0)) + off, 620, WARM, "L_spots", spot_size=math.radians(43), spot_blend=0.85, shadow_soft_size=0.07)
    l.rotation_euler = (Vector((tx, ty, 0.7)) - l.location).to_track_quat("-Z", "Y").to_euler()
    a = math.radians(JITTER[i])
    cx, cy = -CAN[1] * math.sin(a), CAN[1] * math.cos(a)
    light(f"candle{i}", "POINT", (tx + cx, ty + cy, Z + 0.105), 3.2, (1.0, 0.52, 0.18), "L_base", shadow_soft_size=0.012)
light("fire", "AREA", (0, y1 - 0.02, 0.62), 330, AMBER, "L_base", shape="RECTANGLE", size=2.3, size_y=0.9).rotation_euler = (math.radians(90 + 12), 0, math.pi)
for k, (sx, sy, _) in enumerate(SCONCES):
    for z, up in ((2.36, True), (2.0, False)):
        l = light(f"sc{k}{up}", "SPOT", (sx, sy, z), 95, AMBER if False else (1.0, 0.60, 0.28), "L_base", spot_size=math.radians(110), spot_blend=0.9, shadow_soft_size=0.05)
        l.rotation_euler = (math.pi if up else 0, 0, 0)
light("shelf_led", "AREA", (x1 - 0.55, 0, 3.3), 130, WARM, "L_base", shape="RECTANGLE", size=0.12, size_y=5.0).rotation_euler = (0, math.radians(22), 0)
for k in range(7):                      # a warm strip along the back of every wine shelf
    light(f"led{k}", "AREA", (x1 - 0.035, 0, 0.14 + k * 0.42 + 0.34), 15, (1.0, 0.66, 0.36), "L_base", shape="RECTANGLE", size=0.03, size_y=5.0).rotation_euler = (0, math.radians(50), 0)
for i, wy in enumerate(WINS):
    l = light(f"win{i}", "AREA", (x0 - 4.2, wy + 0.9, 5.4), 5200, (0.42, 0.60, 1.0), "L_window", shape="RECTANGLE", size=0.5, size_y=0.5)
    l.rotation_euler = (Vector((x0 + 1.6, wy - 0.3, 0.0)) - l.location).to_track_quat("-Z", "Y").to_euler()

bpy.data.objects["dusk_sky"].visible_shadow = False
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.42, 0.34, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.035

# --------------------------------------------------------------- cameras --
def cam(name, loc, target, lens):
    d = bpy.data.cameras.new(name)
    d.lens = lens
    o = bpy.data.objects.new(name, d)
    o.location = loc
    C["cams"].objects.link(o)
    v = Vector(target) - Vector(loc)
    o.rotation_euler = v.to_track_quat("-Z", "Y").to_euler() if abs(v.normalized().z) < 0.9999 else (0, 0, 0)
    return o

cam("overview", (0, 0.42, 14.5), (0, 0.42, 0), 27.5)
tx, ty = TABLES[2]
cam("close", (tx - 0.1, ty - 2.0, 3.1), (tx, ty, 0.62), 38)
cam("abovetable", (tx, ty, 3.6), (tx, ty, 0), 40)
sc.camera = bpy.data.objects["overview"]

p = bpy.context.preferences.addons["cycles"].preferences
p.compute_device_type = "OPTIX"
p.get_devices()
for d in p.devices:
    d.use = d.type == "OPTIX"
sc.cycles.device = "GPU"
sc.cycles.max_bounces = 8
sc.cycles.sample_clamp_indirect = 8
sc.cycles.use_denoising = True
sc.cycles.denoiser = "OPENIMAGEDENOISE"
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print("TRIS chair", sum(len(p.vertices) - 2 for p in chair.data.polygons), "top", sum(len(p.vertices) - 2 for p in top.data.polygons), "glass", sum(len(p.vertices) - 2 for p in glass.data.polygons))
print("fan dims", [tuple(round(v, 2) for v in o.dimensions) for o in fan])
