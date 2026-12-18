import os
import subprocess

BPY_SCRIPT = r'''
import math
import random
import bpy
import bmesh
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)


def make_pbr_mat(name, color, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    return mat


def make_vertex_color_mat(name, roughness=0.65, metallic=0.05, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Col"
    nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    if emission_strength > 0 and "Emission Color" in bsdf.inputs:
        nt.links.new(vc.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def shade_smooth(obj):
    if obj.type == "MESH":
        for p in obj.data.polygons:
            p.use_smooth = True


def join_objects(objs, final_name):
    bpy.context.scene.cursor.location = (0, 0, 0)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    res = bpy.context.active_object
    res.name = final_name
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR", center="MEDIAN")
    return res


def noise3(v):
    return (
        math.sin(v.x * 3.7 + v.y * 2.3) * math.cos(v.z * 3.1 - v.x * 1.9)
        + 0.5 * math.sin(v.x * 7.3 - v.z * 6.1 + v.y * 5.2)
        + 0.25 * math.cos(v.y * 13.1 + v.z * 11.7 - v.x * 9.3)
    )


def build_sun():
    """Realistic fiery Sun with vertex-colored plasma granulation + glowing corona halo."""
    parts = []
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=0.92, location=(0, 0, 0))
    sun = bpy.context.active_object
    mesh = sun.data
    col = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")

    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            co = mesh.vertices[vi].co
            n = noise3(co * 2.2)
            t = max(0.0, min(1.0, 0.5 + 0.38 * n))
            # Deep solar orange-red to incandescent yellow-white plasma
            r = 1.0
            g = 0.28 + 0.65 * t
            b = 0.02 + 0.30 * (t ** 2)
            col.data[li].color = (r, g, b, 1.0)

    sun.data.materials.append(make_vertex_color_mat("SunPlasma", roughness=0.4, emission_strength=2.2))
    shade_smooth(sun)
    parts.append(sun)

    # Outer translucent golden corona shell
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=24, radius=1.06, location=(0, 0, 0))
    corona = bpy.context.active_object
    corona.data.materials.append(make_pbr_mat("SunCorona", (1.0, 0.65, 0.12), emission=(1.0, 0.55, 0.08), emission_strength=1.5, alpha=0.22))
    shade_smooth(corona)
    parts.append(corona)

    return join_objects(parts, "gunes")


def build_earth():
    """Realistic Earth with procedural continents, oceans, polar caps, clouds, and blue atmosphere."""
    parts = []
    bpy.ops.mesh.primitive_uv_sphere_add(segments=56, ring_count=36, radius=0.46, location=(0, 0, 0))
    earth = bpy.context.active_object
    mesh = earth.data
    col = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")

    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            co = mesh.vertices[vi].co
            lat = abs(co.z) / 0.46
            n = noise3(co * 4.5)
            if lat > 0.84 + 0.06 * n:
                rgb = (0.93, 0.96, 1.0)  # Polar ice
            elif n > 0.14:
                if n > 0.65:
                    rgb = (0.62, 0.50, 0.34)  # Mountains/deserts
                else:
                    rgb = (0.16, 0.52, 0.24)  # Lush continents
            else:
                depth = max(0.0, min(1.0, 0.5 - n * 0.4))
                rgb = (0.04, 0.22 + 0.18 * depth, 0.58 + 0.22 * depth)  # Deep to shallow ocean
            col.data[li].color = (*rgb, 1.0)

    earth.data.materials.append(make_vertex_color_mat("EarthSurface", roughness=0.42, metallic=0.08))
    shade_smooth(earth)
    parts.append(earth)

    # Subtle wispy cloud shell
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=24, radius=0.485, location=(0, 0, 0))
    clouds = bpy.context.active_object
    clouds.data.materials.append(make_pbr_mat("EarthClouds", (0.95, 0.98, 1.0), roughness=0.8, alpha=0.18))
    shade_smooth(clouds)
    parts.append(clouds)

    # Thin blue atmospheric Fresnel-like halo
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=24, radius=0.515, location=(0, 0, 0))
    atmo = bpy.context.active_object
    atmo.data.materials.append(make_pbr_mat("EarthAtmo", (0.25, 0.62, 1.0), emission=(0.20, 0.55, 1.0), emission_strength=0.9, alpha=0.16))
    shade_smooth(atmo)
    parts.append(atmo)

    return join_objects(parts, "dunya")


def build_moon():
    """Realistic 3D cratered Moon using real geometric crater indentations + lunar regolith shading."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=0.22, location=(0, 0, 0))
    moon = bpy.context.active_object
    mesh = moon.data

    # Generate 18 deterministic craters on the lunar sphere
    rng = random.Random(1969)
    craters = []
    for _ in range(18):
        d = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1))).normalized()
        rad = rng.uniform(0.035, 0.085)
        depth = rad * 0.28
        craters.append((d, rad, depth))

    for v in mesh.vertices:
        nrm = v.co.normalized()
        disp = 0.0
        for cd, rad, depth in craters:
            ang = nrm.angle(cd)
            dist = ang * 0.22
            if dist < rad:
                # Bowl depression
                x = dist / rad
                disp -= depth * (1.0 - x * x)
            elif dist < rad * 1.35:
                # Raised crater rim
                x = (dist - rad) / (rad * 0.35)
                disp += depth * 0.28 * math.sin((1.0 - x) * math.pi)
        v.co = nrm * (0.22 + disp + 0.004 * noise3(nrm * 6.0))

    col = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            co = mesh.vertices[vi].co
            r_len = co.length
            # Darker inside maria / craters, lighter on crater rims
            shade = max(0.32, min(0.84, 0.58 + (r_len - 0.22) * 14.0 + 0.08 * noise3(co * 18.0)))
            col.data[li].color = (shade, shade * 0.99, shade * 0.96, 1.0)

    moon.data.materials.append(make_vertex_color_mat("LunarRegolith", roughness=0.92, metallic=0.02))
    shade_smooth(moon)
    moon.name = "ay"
    return moon


def build_orbits():
    """Sleek translucent orbital paths for Earth (around Sun) and Moon (around Earth)."""
    parts = []
    mat_orbit_e = make_pbr_mat("EarthOrbit", (0.35, 0.75, 1.0), emission=(0.25, 0.65, 1.0), emission_strength=1.2, alpha=0.55)
    mat_orbit_m = make_pbr_mat("MoonOrbit", (0.95, 0.82, 0.45), emission=(0.95, 0.78, 0.35), emission_strength=1.1, alpha=0.6)

    # Earth orbit ring in Blender XY plane (becomes XZ horizontal plane in Three.js)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.95, minor_radius=0.016, major_segments=96, minor_segments=10, location=(0, 0, 0))
    oe = bpy.context.active_object
    oe.data.materials.append(mat_orbit_e)
    shade_smooth(oe)
    parts.append(oe)

    # Moon orbit ring centered around Earth's assembled X=+1.95
    bpy.ops.mesh.primitive_torus_add(major_radius=0.82, minor_radius=0.013, major_segments=64, minor_segments=10, location=(1.95, 0, 0))
    om = bpy.context.active_object
    om.data.materials.append(mat_orbit_m)
    shade_smooth(om)
    parts.append(om)

    return join_objects(parts, "yorunge")


build_sun()
build_earth()
build_moon()
build_orbits()

out_glb = "/content/gunes_sistemi.glb"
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

    bpy_path = "/content/build_gunes_bpy.py"
    with open(bpy_path, "w", encoding="utf-8") as f:
        f.write(BPY_SCRIPT)

    print("[2/2] Running Blender to generate /content/gunes_sistemi.glb...", flush=True)
    run(["blender", "--background", "--python", bpy_path])

    glb = "/content/gunes_sistemi.glb"
    if not os.path.exists(glb):
        raise FileNotFoundError(f"{glb} was not created!")
    print(f"SUCCESS: {glb} ({os.path.getsize(glb):,} bytes)", flush=True)


if __name__ == "__main__":
    main()
