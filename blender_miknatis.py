import os
import subprocess
import sys

BPY_SCRIPT = r'''
import math
import bpy
import bmesh

# Clear default scene
bpy.ops.wm.read_factory_settings(use_empty=True)


def make_pbr_mat(name, color, metallic=0.2, roughness=0.35, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    elif emission is not None and "Emission" in bsdf.inputs:
        bsdf.inputs["Emission"].default_value = (*emission, 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    return mat


def add_bevel(obj, width=0.035, segments=4):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def shade_smooth(obj):
    if obj.type != "MESH":
        return
    for poly in obj.data.polygons:
        poly.use_smooth = True


def create_embossed_letter(letter, y_offset, rot_z, mat):
    bpy.ops.object.text_add(location=(0, y_offset, 0))
    txt = bpy.context.active_object
    txt.data.body = letter
    txt.data.align_x = "CENTER"
    txt.data.align_y = "CENTER"
    txt.data.size = 0.38
    txt.data.extrude = 0.018
    txt.data.bevel_depth = 0.006
    txt.data.bevel_resolution = 2
    txt.rotation_euler = (math.pi / 2, 0, rot_z)
    bpy.context.view_layer.objects.active = txt
    bpy.ops.object.convert(target="MESH")
    txt = bpy.context.active_object
    txt.data.materials.append(mat)
    shade_smooth(txt)
    return txt


def join_objects(objs, final_name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    res = bpy.context.active_object
    res.name = final_name
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR", center="MEDIAN")
    return res


def build_pole(name, letter, body_mat, steel_mat, white_mat, tip_x_sign):
    bpy.context.scene.cursor.location = (0, 0, 0)
    parts = []

    # Main painted metallic bar (Blender X=1.06, Y=0.42 depth, Z=0.56 height)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-tip_x_sign * 0.04, 0, 0))
    bar = bpy.context.active_object
    bar.scale = (1.06, 0.42, 0.56)
    bpy.ops.object.transform_apply(scale=True)
    add_bevel(bar, width=0.04, segments=4)
    bar.data.materials.append(body_mat)
    shade_smooth(bar)
    parts.append(bar)

    # Brushed steel pole tip cap
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(tip_x_sign * 0.535, 0, 0))
    tip = bpy.context.active_object
    tip.scale = (0.09, 0.41, 0.55)
    bpy.ops.object.transform_apply(scale=True)
    add_bevel(tip, width=0.02, segments=3)
    tip.data.materials.append(steel_mat)
    shade_smooth(tip)
    parts.append(tip)

    # Front (-Y) and Back (+Y) 3D embossed letters
    parts.append(create_embossed_letter(letter, -0.212, 0.0, white_mat))
    parts.append(create_embossed_letter(letter, 0.212, math.pi, white_mat))

    return join_objects(parts, name)


def build_field(name, field_mat):
    bpy.context.scene.cursor.location = (0, 0, 0)
    parts = []
    for rx, major_r, minor_r in [(0.0, 1.38, 0.022), (math.pi / 3, 1.46, 0.018), (-math.pi / 3, 1.46, 0.018)]:
        bpy.ops.mesh.primitive_torus_add(
            major_radius=major_r,
            minor_radius=minor_r,
            major_segments=64,
            minor_segments=12,
            location=(0, 0, 0),
        )
        t = bpy.context.active_object
        t.scale = (1.06, 0.62, 0.62)
        t.rotation_euler = (rx, 0, 0)
        bpy.ops.object.transform_apply(rotation=True, scale=True)
        t.data.materials.append(field_mat)
        shade_smooth(t)
        parts.append(t)
    return join_objects(parts, name)


def build_nail(name, iron_mat):
    bpy.context.scene.cursor.location = (0, 0, 0)
    parts = []

    # Main cylindrical shaft along X
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.048, depth=0.78, location=(0.02, 0, 0), rotation=(0, math.pi / 2, 0))
    shaft = bpy.context.active_object
    shaft.data.materials.append(iron_mat)
    shade_smooth(shaft)
    parts.append(shaft)

    # Flat beveled nail head (+X end)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.135, depth=0.055, location=(0.43, 0, 0), rotation=(0, math.pi / 2, 0))
    head = bpy.context.active_object
    add_bevel(head, width=0.012, segments=3)
    head.data.materials.append(iron_mat)
    shade_smooth(head)
    parts.append(head)

    # Grip ribs near head (realistic forged nail detail)
    for rx in [0.33, 0.28, 0.23]:
        bpy.ops.mesh.primitive_torus_add(major_radius=0.052, minor_radius=0.008, major_segments=24, minor_segments=8, location=(rx, 0, 0), rotation=(0, math.pi / 2, 0))
        rib = bpy.context.active_object
        rib.data.materials.append(iron_mat)
        shade_smooth(rib)
        parts.append(rib)

    # Sharp tapered point (-X end)
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.048, radius2=0.003, depth=0.22, location=(-0.48, 0, 0), rotation=(0, -math.pi / 2, 0))
    tip = bpy.context.active_object
    tip.data.materials.append(iron_mat)
    shade_smooth(tip)
    parts.append(tip)

    return join_objects(parts, name)


# Studio PBR Materials
mat_red = make_pbr_mat("MagnetRed", (0.78, 0.08, 0.07), metallic=0.35, roughness=0.28)
mat_blue = make_pbr_mat("MagnetBlue", (0.06, 0.24, 0.78), metallic=0.35, roughness=0.28)
mat_steel = make_pbr_mat("BrushedSteel", (0.76, 0.79, 0.83), metallic=0.92, roughness=0.24)
mat_iron = make_pbr_mat("ForgedIron", (0.62, 0.65, 0.70), metallic=0.90, roughness=0.30)
mat_white = make_pbr_mat("EnamelWhite", (0.96, 0.97, 0.99), metallic=0.05, roughness=0.22)
mat_field = make_pbr_mat("MagneticField", (0.15, 0.72, 0.98), metallic=0.0, roughness=0.15, emission=(0.15, 0.78, 1.0), emission_strength=1.4, alpha=0.45)

# Build the 4 named parts matching dersler.js -> sira: ["kuzey", "guney", "alan", "civi"]
build_pole("kuzey", "N", mat_red, mat_steel, mat_white, tip_x_sign=-1)
build_pole("guney", "S", mat_blue, mat_steel, mat_white, tip_x_sign=1)
build_field("alan", mat_field)
build_nail("civi", mat_iron)

out_glb = "/content/miknatis.glb"
bpy.ops.export_scene.gltf(
    filepath=out_glb,
    export_format="GLB",
    export_yup=True,
    export_apply=True,
    export_materials="EXPORT",
)
print("EXPORTED_GLB:", out_glb)
'''


def run(cmd):
    print(f"[cmd] {' '.join(cmd)}", flush=True)
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    print(res.stdout[-2500:], flush=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed ({res.returncode}): {' '.join(cmd)}")


def main():
    if subprocess.run(["which", "blender"], stdout=subprocess.PIPE).returncode != 0:
        print("[1/2] Installing Blender headless on Colab...", flush=True)
        run(["apt-get", "-qq", "update"])
        run(["apt-get", "-qq", "install", "-y", "blender"])

    bpy_path = "/content/build_miknatis_bpy.py"
    with open(bpy_path, "w", encoding="utf-8") as f:
        f.write(BPY_SCRIPT)

    print("[2/2] Running Blender to generate /content/miknatis.glb...", flush=True)
    run(["blender", "--background", "--python", bpy_path])

    glb = "/content/miknatis.glb"
    if not os.path.exists(glb):
        raise FileNotFoundError(f"{glb} was not created!")
    print(f"SUCCESS: {glb} ({os.path.getsize(glb):,} bytes)", flush=True)


if __name__ == "__main__":
    main()
