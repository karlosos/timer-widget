"""Models the Timer Widget icon and renders it with a transparent background.

blender --background --factory-startup --python icon/render_icon.py -- [SIZE] [SAMPLES]
Writes icon.png and icon.blend beside this file.
"""
import math
import pathlib
import sys

import bpy

HERE = pathlib.Path(__file__).resolve().parent
FONT = HERE.parent / "app/public/fonts/DSEG7-Classic/DSEG7Classic-Bold.ttf"
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
SIZE = int(args[0]) if args else 1024
SAMPLES = int(args[1]) if len(args) > 1 else 192

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene


def srgb(hex_):
    c = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c] + [1]


def material(name, color, rough, coat=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.08
    b.inputs["Emission Color"].default_value = srgb(color)
    b.inputs["Emission Strength"].default_value = emit
    return m


def squircle(w, h, n, steps=160):
    """A superellipse: rounder than a rounded rectangle, with no visible join."""
    for i in range(steps):
        t = 2 * math.pi * i / steps
        c, s = math.cos(t), math.sin(t)
        yield (w / 2 * math.copysign(abs(c) ** (2 / n), c), h / 2 * math.copysign(abs(s) ** (2 / n), s))


def rounded(w, h, r, steps=24):
    for cx, cy, a in ((w / 2 - r, h / 2 - r, 0), (r - w / 2, h / 2 - r, 90), (r - w / 2, r - h / 2, 180), (w / 2 - r, r - h / 2, 270)):
        for i in range(steps + 1):
            t = math.radians(a + 90 * i / steps)
            yield (cx + r * math.cos(t), cy + r * math.sin(t))


def slab(name, outline, z0, z1, bevel, mat, at=(0, 0)):
    """A solid from z0 to z1 with rounded edges."""
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "2D"
    c.fill_mode = "BOTH"
    pts = []
    for p in outline:
        if not pts or math.dist(p, pts[-1]) > 1e-4:
            pts.append(p)
    if math.dist(pts[0], pts[-1]) < 1e-4:
        pts.pop()
    s = c.splines.new("POLY")
    s.points.add(len(pts) - 1)
    for p, (x, y) in zip(s.points, pts):
        p.co = (x, y, 0, 1)
    s.use_cyclic_u = True
    c.extrude = (z1 - z0) / 2 - bevel
    c.bevel_depth = bevel
    c.bevel_resolution = 10
    c.offset = -bevel
    o = bpy.data.objects.new(name, c)
    scene.collection.objects.link(o)
    o.location = (*at, (z0 + z1) / 2)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.convert(target="MESH")
    o = bpy.context.object
    if mat:
        o.data.materials.append(mat)
    for f in o.data.polygons:
        f.use_smooth = True
    o.select_set(False)
    return o


def cut(body, cutter):
    m = body.modifiers.new("cut", "BOOLEAN")
    m.operation = "DIFFERENCE"
    m.solver = "EXACT"
    m.object = cutter
    with bpy.context.temp_override(object=body, active_object=body):
        bpy.ops.object.modifier_apply(modifier="cut")
    bpy.data.objects.remove(cutter)


def crisp(o):
    """Shades curves smoothly while faces stay flat: big faces decide the normals at their rims."""
    o.data.set_sharp_from_angle(angle=math.radians(35))
    mod = o.modifiers.new("normals", "WEIGHTED_NORMAL")
    mod.keep_sharp = True
    mod.weight = 100


shell = material("Shell", "#e6e3dc", 0.45, 0.2)
lcd = material("LCD", "#8fb56c", 0.3, 0.7, 0.12)
ink = material("Segments", "#16200f", 0.5)
ghost = material("Unlit segments", "#83a862", 0.5, 0, 0.1)
orange = material("Start", "#ff5a14", 0.28, 0.8)
gray = material("Key", "#5d605e", 0.35, 0.4)

body = slab("Body", squircle(2.0, 2.0, 4.6), 0, 0.42, 0.13, shell)
DISPLAY = (0, 0.37)
cut(body, slab("Display cutter", rounded(1.5, 0.8, 0.26), 0.2, 0.6, 0.012, None, DISPLAY))
slab("Display", rounded(1.53, 0.83, 0.27), 0.18, 0.27, 0.01, lcd, DISPLAY)
for name, w, x, mat in (("Key", 0.56, -0.47, gray), ("Start", 0.86, 0.325, orange)):
    at = (x, -0.475)
    cut(body, slab(name + " cutter", rounded(w + 0.05, 0.61, 0.305), 0.3, 0.6, 0.01, None, at))
    slab(name, rounded(w, 0.56, 0.28), 0.25, 0.56, 0.085, mat, at)


for o in scene.objects:
    crisp(o)


def digits(text, mat, z):
    c = bpy.data.curves.new("Digits " + text, "FONT")
    c.body = text
    c.font = bpy.data.fonts.load(str(FONT), check_existing=True)
    c.size = 0.52
    c.align_x = "CENTER"
    c.extrude = 0.004
    c.materials.append(mat)
    o = bpy.data.objects.new(c.name, c)
    scene.collection.objects.link(o)
    # The digits are one em tall and stand on their baseline.
    o.location = (DISPLAY[0], DISPLAY[1] - c.size / 2, z)


digits("88", ghost, 0.2715)
digits("25", ink, 0.274)

# Light: a big soft key from the top left, a cool fill and a rim behind.
for name, at, power, size, color in (
    ("Key light", (-2.6, 3.2, 4.2), 210, 2.6, (1.0, 0.96, 0.9)),
    ("Fill light", (3.6, -1.4, 3.4), 55, 4.0, (0.82, 0.9, 1.0)),
    ("Top strip", (0.4, 3.6, 1.6), 60, 1.6, (1, 1, 1)),
):
    light = bpy.data.lights.new(name, "AREA")
    light.energy, light.size, light.color = power, size, color
    o = bpy.data.objects.new(name, light)
    scene.collection.objects.link(o)
    o.location = at
    o.rotation_euler = (-o.location).to_track_quat("-Z", "Y").to_euler()

world = bpy.data.worlds.new("World")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.8, 0.86, 0.95, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.45
scene.world = world

cam = bpy.data.cameras.new("Camera")
cam.lens = 110
camera = bpy.data.objects.new("Camera", cam)
scene.collection.objects.link(camera)
camera.location = (0, -1.15, 7.2)
target = bpy.data.objects.new("Target", None)
target.location = (0, 0, 0.2)
scene.collection.objects.link(target)
bpy.context.view_layer.update()
camera.rotation_euler = (target.location - camera.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = camera

scene.render.engine = "CYCLES"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = SIZE
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
scene.render.filepath = str(HERE / "icon.png")
bpy.ops.wm.save_as_mainfile(filepath=str(HERE / "icon.blend"), compress=True)
bpy.ops.render.render(write_still=True)
