import math
import os
from pathlib import Path

import bpy
from mathutils import Vector

output = Path(__file__).resolve().parents[1] / "design" / "margo-icon"
output.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = int(os.getenv("ICON_SAMPLES", "80"))
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 8
scene.cycles.diffuse_bounces = 4
scene.cycles.glossy_bounces = 4
scene.cycles.transmission_bounces = 6
scene.render.resolution_x = scene.render.resolution_y = int(os.getenv("ICON_SIZE", "1024"))
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
scene.view_settings.exposure = 0.0
bpy.context.preferences.filepaths.save_version = 0

# Camera framing defined upfront so orb shader aligns cleanly to exact camera basis
CAM_LOC = Vector((0.0, -10.8, 10.7))
CAM_TARGET = Vector((0.0, 0.04, 1.02))
CAM_FWD = (CAM_TARGET - CAM_LOC).normalized()
CAM_RIGHT = CAM_FWD.cross(Vector((0.0, 0.0, 1.0))).normalized()
CAM_UP = CAM_RIGHT.cross(CAM_FWD).normalized()
ORB_CENTER = Vector((0.0, -0.02, 2.34))
ORB_RADIUS = 1.44

scene.world = bpy.data.worlds.new("Studio")
world_bg = scene.world.node_tree.nodes["Background"]
# Clean neutral studio ambient paired with overhead Sun -> uniform #dddddf floor + dark tight shadow
world_bg.inputs[0].default_value = (0.27, 0.27, 0.28, 1.0)
world_bg.inputs[1].default_value = 1.0


def new_material(name):
    mat = bpy.data.materials.new(name)
    return mat, mat.node_tree, mat.node_tree.nodes["Principled BSDF"]


def make_navy_leather():
    mat, tree, bsdf = new_material("Navy Leather")
    nodes = tree.nodes
    links = tree.links

    tex_coord = nodes.new("ShaderNodeTexCoord")
    tex_coord.location = (-1320, 0)

    distort = nodes.new("ShaderNodeTexNoise")
    distort.location = (-1080, -140)
    distort.inputs["Scale"].default_value = 16.0
    distort.inputs["Detail"].default_value = 2.0
    links.new(tex_coord.outputs["Object"], distort.inputs["Vector"])

    mix_vec = nodes.new("ShaderNodeMix")
    mix_vec.data_type = "VECTOR"
    mix_vec.location = (-880, -40)
    mix_vec.inputs["Factor"].default_value = 0.022
    links.new(tex_coord.outputs["Object"], mix_vec.inputs["A"])
    links.new(distort.outputs["Color"], mix_vec.inputs["B"])

    # Tactile full-grain pebbled calfskin leather via Smooth F1 Voronoi
    voronoi = nodes.new("ShaderNodeTexVoronoi")
    voronoi.location = (-680, -40)
    voronoi.feature = "SMOOTH_F1"
    voronoi.inputs["Scale"].default_value = 46.0
    voronoi.inputs["Smoothness"].default_value = 0.045
    voronoi.inputs["Randomness"].default_value = 0.88
    links.new(mix_vec.outputs["Result"], voronoi.inputs["Vector"])

    pebble_ramp = nodes.new("ShaderNodeValToRGB")
    pebble_ramp.location = (-460, -40)
    pebble_ramp.color_ramp.interpolation = "EASE"
    pebble_ramp.color_ramp.elements[0].position = 0.08
    pebble_ramp.color_ramp.elements[0].color = (1.0, 1.0, 1.0, 1.0)
    pebble_ramp.color_ramp.elements[1].position = 0.56
    pebble_ramp.color_ramp.elements[1].color = (0.0, 0.0, 0.0, 1.0)
    links.new(voronoi.outputs["Distance"], pebble_ramp.inputs["Fac"])

    micro = nodes.new("ShaderNodeTexNoise")
    micro.location = (-680, -320)
    micro.inputs["Scale"].default_value = 185.0
    micro.inputs["Detail"].default_value = 6.0
    micro.inputs["Roughness"].default_value = 0.65
    links.new(tex_coord.outputs["Object"], micro.inputs["Vector"])

    micro_scale = nodes.new("ShaderNodeMath")
    micro_scale.operation = "MULTIPLY"
    micro_scale.location = (-460, -320)
    micro_scale.inputs[1].default_value = 0.12
    links.new(micro.outputs["Fac"], micro_scale.inputs[0])

    grain_mix = nodes.new("ShaderNodeMath")
    grain_mix.operation = "MULTIPLY_ADD"
    grain_mix.location = (-240, -140)
    grain_mix.inputs[1].default_value = 0.88
    links.new(pebble_ramp.outputs["Color"], grain_mix.inputs[0])
    links.new(micro_scale.outputs["Value"], grain_mix.inputs[2])

    bump = nodes.new("ShaderNodeBump")
    bump.location = (-40, -200)
    bump.inputs["Strength"].default_value = 1.0
    bump.inputs["Distance"].default_value = 0.044
    links.new(grain_mix.outputs["Value"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    # Glossy pebble crests + matte valleys for unmistakable pebbled leather sparkle on rims
    rough_map = nodes.new("ShaderNodeMapRange")
    rough_map.location = (-240, 20)
    rough_map.inputs["From Min"].default_value = 0.0
    rough_map.inputs["From Max"].default_value = 1.0
    rough_map.inputs["To Min"].default_value = 0.62
    rough_map.inputs["To Max"].default_value = 0.19
    links.new(pebble_ramp.outputs["Color"], rough_map.inputs["Value"])
    links.new(rough_map.outputs["Result"], bsdf.inputs["Roughness"])

    # Rich unmistakable deep navy (#19253b -> #3d5170 on lit rims, #0a1321 in debossed groove & under pages)
    ao = nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.location = (-680, 260)
    ao.inputs["Distance"].default_value = 0.34

    ao_ramp = nodes.new("ShaderNodeValToRGB")
    ao_ramp.location = (-420, 260)
    ao_ramp.color_ramp.interpolation = "EASE"
    ao_ramp.color_ramp.elements[0].position = 0.15
    ao_ramp.color_ramp.elements[0].color = (0.005, 0.015, 0.044, 1.0)
    ao_ramp.color_ramp.elements[1].position = 0.86
    ao_ramp.color_ramp.elements[1].color = (0.042, 0.092, 0.222, 1.0)
    links.new(ao.outputs["AO"], ao_ramp.inputs["Fac"])

    pebble_color = nodes.new("ShaderNodeMix")
    pebble_color.data_type = "RGBA"
    pebble_color.location = (-160, 240)
    pebble_color.inputs["B"].default_value = (0.10, 0.18, 0.37, 1.0)
    pebble_fac = nodes.new("ShaderNodeMath")
    pebble_fac.operation = "MULTIPLY"
    pebble_fac.location = (-260, 120)
    pebble_fac.inputs[1].default_value = 0.42
    links.new(pebble_ramp.outputs["Color"], pebble_fac.inputs[0])
    links.new(pebble_fac.outputs["Value"], pebble_color.inputs["Factor"])
    links.new(ao_ramp.outputs["Color"], pebble_color.inputs["A"])
    links.new(pebble_color.outputs["Result"], bsdf.inputs["Base Color"])

    bsdf.inputs["Specular IOR Level"].default_value = 0.78
    if "Specular Tint" in bsdf.inputs:
        bsdf.inputs["Specular Tint"].default_value = (0.64, 0.82, 1.0, 1.0)
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.30
        bsdf.inputs["Coat Roughness"].default_value = 0.22
    return mat


def make_paper_material(name, is_top_spread=False, is_lower_stack=False):
    mat, tree, bsdf = new_material(name)
    nodes = tree.nodes
    links = tree.links

    ao = nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.location = (-900, 320)
    ao.inputs["Distance"].default_value = 0.56 if not is_lower_stack else 0.30

    # Warm sunlit creamy ivory (#f7f2e8) -> rich warm parchment/caramel tan (#99805e / #a7947f) in gaps
    ao_ramp = nodes.new("ShaderNodeValToRGB")
    ao_ramp.location = (-640, 320)
    ao_ramp.color_ramp.interpolation = "EASE"
    if is_lower_stack:
        e0 = ao_ramp.color_ramp.elements[0]
        e0.position = 0.14
        e0.color = (0.34, 0.23, 0.125, 1.0)
        e_mid = ao_ramp.color_ramp.elements.new(0.54)
        e_mid.color = (0.70, 0.56, 0.39, 1.0)
        e1 = ao_ramp.color_ramp.elements[2]
        e1.position = 0.94
        e1.color = (0.97, 0.90, 0.78, 1.0)
    else:
        e0 = ao_ramp.color_ramp.elements[0]
        e0.position = 0.12
        e0.color = (0.36, 0.24, 0.125, 1.0)
        e_mid = ao_ramp.color_ramp.elements.new(0.55)
        e_mid.color = (0.76, 0.62, 0.43, 1.0)
        e1 = ao_ramp.color_ramp.elements[2]
        e1.position = 0.90
        e1.color = (0.99, 0.95, 0.86, 1.0)
    links.new(ao.outputs["AO"], ao_ramp.inputs["Fac"])

    base_out = ao_ramp.outputs["Color"]

    if is_top_spread:
        geom = nodes.new("ShaderNodeNewGeometry")
        geom.location = (-1380, -140)

        sep_pos = nodes.new("ShaderNodeSeparateXYZ")
        sep_pos.location = (-1160, -80)
        links.new(geom.outputs["Position"], sep_pos.inputs["Vector"])

        # Elliptical vivid cyan pool centered in the spine valley under the orb,
        # feathering cleanly across inner ~48% of open pages while leaving outer half warm cream
        sx = nodes.new("ShaderNodeMath")
        sx.operation = "MULTIPLY"
        sx.location = (-940, -20)
        sx.inputs[1].default_value = 0.37
        links.new(sep_pos.outputs["X"], sx.inputs[0])

        dy = nodes.new("ShaderNodeMath")
        dy.operation = "SUBTRACT"
        dy.location = (-940, -140)
        dy.inputs[1].default_value = -0.18
        links.new(sep_pos.outputs["Y"], dy.inputs[0])

        sy = nodes.new("ShaderNodeMath")
        sy.operation = "MULTIPLY"
        sy.location = (-760, -140)
        sy.inputs[1].default_value = 0.46
        links.new(dy.outputs["Value"], sy.inputs[0])

        comb = nodes.new("ShaderNodeCombineXYZ")
        comb.location = (-580, -80)
        links.new(sx.outputs["Value"], comb.inputs["X"])
        links.new(sy.outputs["Value"], comb.inputs["Y"])

        dist = nodes.new("ShaderNodeVectorMath")
        dist.operation = "LENGTH"
        dist.location = (-400, -80)
        links.new(comb.outputs["Vector"], dist.inputs[0])

        # Upward-facing normal gate so cyan glow never bleeds onto undersides or front edge thickness
        sep_n = nodes.new("ShaderNodeSeparateXYZ")
        sep_n.location = (-1160, -320)
        links.new(geom.outputs["Normal"], sep_n.inputs["Vector"])

        up_mask = nodes.new("ShaderNodeMapRange")
        up_mask.location = (-880, -320)
        up_mask.clamp = True
        up_mask.inputs["From Min"].default_value = 0.25
        up_mask.inputs["From Max"].default_value = 0.65
        up_mask.inputs["To Min"].default_value = 0.0
        up_mask.inputs["To Max"].default_value = 1.0
        links.new(sep_n.outputs["Z"], up_mask.inputs["Value"])

        # Deep saturated cyan replacement (R -> 0!) so overhead white sun cannot wash out the cyan glow
        glow_falloff = nodes.new("ShaderNodeValToRGB")
        glow_falloff.location = (-220, -60)
        glow_falloff.color_ramp.interpolation = "EASE"
        glow_falloff.color_ramp.elements[0].position = 0.10
        glow_falloff.color_ramp.elements[0].color = (1.0, 1.0, 1.0, 1.0)
        g_mid = glow_falloff.color_ramp.elements.new(0.50)
        g_mid.color = (0.58, 0.58, 0.58, 1.0)
        glow_falloff.color_ramp.elements[2].position = 0.98
        glow_falloff.color_ramp.elements[2].color = (0.0, 0.0, 0.0, 1.0)
        links.new(dist.outputs["Value"], glow_falloff.inputs["Fac"])

        gated_glow = nodes.new("ShaderNodeMath")
        gated_glow.operation = "MULTIPLY"
        gated_glow.location = (20, -140)
        links.new(glow_falloff.outputs["Color"], gated_glow.inputs[0])
        links.new(up_mask.outputs["Result"], gated_glow.inputs[1])

        cyan_mix = nodes.new("ShaderNodeMix")
        cyan_mix.data_type = "RGBA"
        cyan_mix.location = (-200, 260)
        # Pure saturated cyan (R=0) so lit paper renders vivid #09dffa -> #3bf5fd -> #d2eef2 -> ivory
        cyan_mix.inputs["B"].default_value = (0.0, 0.78, 1.0, 1.0)
        links.new(gated_glow.outputs["Value"], cyan_mix.inputs["Factor"])
        links.new(base_out, cyan_mix.inputs["A"])
        base_out = cyan_mix.outputs["Result"]

        # Controlled electric cyan self-glow strictly in the deepest spine valley beneath the orb
        core_falloff = nodes.new("ShaderNodeValToRGB")
        core_falloff.location = (-220, -340)
        core_falloff.color_ramp.interpolation = "EASE"
        core_falloff.color_ramp.elements[0].position = 0.06
        core_falloff.color_ramp.elements[0].color = (0.0, 0.84, 1.0, 1.0)
        c_mid = core_falloff.color_ramp.elements.new(0.42)
        c_mid.color = (0.0, 0.38, 0.54, 1.0)
        core_falloff.color_ramp.elements[2].position = 0.82
        core_falloff.color_ramp.elements[2].color = (0.0, 0.0, 0.0, 1.0)
        links.new(dist.outputs["Value"], core_falloff.inputs["Fac"])

        emit_scale = nodes.new("ShaderNodeMath")
        emit_scale.operation = "MULTIPLY"
        emit_scale.location = (60, -340)
        emit_scale.inputs[1].default_value = 0.74
        links.new(up_mask.outputs["Result"], emit_scale.inputs[0])

        links.new(core_falloff.outputs["Color"], bsdf.inputs["Emission Color"])
        links.new(emit_scale.outputs["Value"], bsdf.inputs["Emission Strength"])

    links.new(base_out, bsdf.inputs["Base Color"])

    tex_coord = nodes.new("ShaderNodeTexCoord")
    tex_coord.location = (-900, -560)
    paper_noise = nodes.new("ShaderNodeTexNoise")
    paper_noise.location = (-680, -560)
    paper_noise.inputs["Scale"].default_value = 190.0
    paper_noise.inputs["Detail"].default_value = 5.0
    links.new(tex_coord.outputs["Object"], paper_noise.inputs["Vector"])

    bump = nodes.new("ShaderNodeBump")
    bump.location = (-440, -560)
    bump.inputs["Strength"].default_value = 0.045
    bump.inputs["Distance"].default_value = 0.008
    links.new(paper_noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    bsdf.inputs["Roughness"].default_value = 0.84
    bsdf.inputs["Specular IOR Level"].default_value = 0.16
    return mat


def make_orb_material():
    """Crisp, jewel-like cyan-to-azure glass sphere in camera-space (u, v, r)
    with saturated royal-azure belly, tight icy Fresnel rim, localized bottom
    contact glow, and sharp glossy upper-left & upper-right studio reflections."""
    mat = bpy.data.materials.new("Optical Cyan Orb")
    tree = mat.node_tree
    nodes = tree.nodes
    links = tree.links
    nodes.clear()

    def add_node(kind, label, x, y):
        n = nodes.new("ShaderNode" + kind)
        n.label = label
        n.location = (x, y)
        return n

    def add_ramp(label, source, stops_data, x, y):
        r = add_node("ValToRGB", label, x, y)
        links.new(source, r.inputs[0])
        elems = r.color_ramp.elements
        elems.remove(elems[1])
        for idx, (pos, col) in enumerate(stops_data):
            el = elems.new(pos) if idx else elems[0]
            el.position = pos
            el.color = (*col, 1.0)
        r.color_ramp.interpolation = "EASE"
        return r.outputs["Color"]

    def math_op(op, a, b=None, x=0, y=0, label=""):
        m = add_node("Math", label or op, x, y)
        m.operation = op
        if isinstance(a, (int, float)):
            m.inputs[0].default_value = a
        else:
            links.new(a, m.inputs[0])
        if b is not None:
            if isinstance(b, (int, float)):
                m.inputs[1].default_value = b
            else:
                links.new(b, m.inputs[1])
        return m.outputs["Value"]

    def smooth_band(val, low, high, x, y, label=""):
        mr = add_node("MapRange", label, x, y)
        mr.interpolation_type = "SMOOTHSTEP"
        mr.clamp = True
        mr.inputs["From Min"].default_value = low
        mr.inputs["From Max"].default_value = high
        links.new(val, mr.inputs["Value"])
        return mr.outputs["Result"]

    geom = add_node("NewGeometry", "Geometry", -1550, 320)
    normal = geom.outputs["Normal"]

    dot_u = add_node("VectorMath", "Cam Right u", -1300, 440)
    dot_u.operation = "DOT_PRODUCT"
    dot_u.inputs[1].default_value = (CAM_RIGHT.x, CAM_RIGHT.y, CAM_RIGHT.z)
    links.new(normal, dot_u.inputs[0])
    u = dot_u.outputs["Value"]

    dot_v = add_node("VectorMath", "Cam Up v", -1300, 260)
    dot_v.operation = "DOT_PRODUCT"
    dot_v.inputs[1].default_value = (CAM_UP.x, CAM_UP.y, CAM_UP.z)
    links.new(normal, dot_v.inputs[0])
    v = dot_v.outputs["Value"]

    u2 = math_op("MULTIPLY", u, u, -1080, 460, "u^2")
    v2 = math_op("MULTIPLY", v, v, -1080, 320, "v^2")
    r2 = math_op("ADD", u2, v2, -900, 390, "r^2")
    r = math_op("SQRT", r2, None, -740, 390, "r")

    # Spherical bowl curvature: deep rich royal azure in lower-mid hemisphere curving softly up the flanks
    u2_curve = math_op("MULTIPLY", u2, -0.32, -860, 160, "Side curve")
    v_curved = math_op("ADD", v, u2_curve, -680, 200, "Curved v")
    v_01 = add_node("MapRange", "V to 0..1", -520, 200)
    v_01.clamp = True
    v_01.inputs["From Min"].default_value = -0.98
    v_01.inputs["From Max"].default_value = 0.96
    links.new(v_curved, v_01.inputs["Value"])

    # Saturated jewel-glass internal volume matching reference samples cleanly
    core_col = add_ramp("Optical Core", v_01.outputs["Result"], [
        (0.00, (0.006, 0.56, 0.95)),   # glowing lower aqua-blue curve
        (0.16, (0.001, 0.17, 0.72)),   # rich deep royal azure belly (#0282e6)
        (0.36, (0.001, 0.20, 0.76)),   # vibrant azure core
        (0.56, (0.008, 0.46, 0.89)),   # smooth cerulean-cyan transition
        (0.76, (0.042, 0.74, 0.97)),   # bright sky cyan upper dome (#3fe0f5)
        (0.92, (0.14, 0.86, 0.98)),    # airy aqua top dome
        (1.00, (0.38, 0.94, 1.00)),    # crisp cyan-white top edge
    ], -300, 360)

    # Tight localized icy aqua-white contact glow at the bottom apex (u=0, v=-0.91)
    v_bot = math_op("ADD", v, 0.91, -1060, -40, "v+0.91")
    v_bot_s = math_op("MULTIPLY", v_bot, 1.72, -900, -40, "Scale bot Y")
    u_bot_s = math_op("MULTIPLY", u, 1.05, -900, -160, "Scale bot X")
    bot_d2 = math_op("ADD", math_op("MULTIPLY", u_bot_s, u_bot_s, -720, -160),
                     math_op("MULTIPLY", v_bot_s, v_bot_s, -720, -40), -540, -100, "Bot dist^2")
    bot_d = math_op("SQRT", bot_d2, None, -380, -100, "Bot dist")

    bottom_glow = add_ramp("Bottom Contact Core", bot_d, [
        (0.00, (0.64, 1.15, 1.18)),    # crisp icy white-cyan center (#a9fdfd)
        (0.24, (0.06, 0.82, 0.96)),    # radiant electric aqua ring (#4ffafc)
        (0.55, (0.004, 0.24, 0.38)),   # smooth blend into azure belly
        (0.85, (0.00, 0.00, 0.00)),
    ], -180, -100)

    # Tight, crisp glass Fresnel silhouette rim
    rim_base = add_ramp("Glass Edge Rim", r, [
        (0.00, (0.0, 0.0, 0.0)),
        (0.88, (0.0, 0.01, 0.02)),
        (0.95, (0.08, 0.34, 0.44)),
        (0.985, (0.28, 0.68, 0.78)),
        (1.00, (0.56, 0.88, 0.95)),
    ], -460, -340)

    # Crisp thin icy-white glass crown rim right along the very top apex
    top_arc_r = smooth_band(r, 0.935, 0.99, -720, -560, "Top arc r")
    top_arc_v = smooth_band(v, 0.45, 0.90, -720, -700, "Top arc v")
    top_arc_val = math_op("MULTIPLY", math_op("MULTIPLY", top_arc_r, top_arc_v, -520, -620), 0.52, -360, -620)

    # --- Crisp Translucent Studio Softbox #1 (Upper-Left Curved Window: 9:45 -> 12:30) ---
    ul_dot = math_op(
        "ADD",
        math_op("MULTIPLY", u, -0.50, -1080, -900),
        math_op("MULTIPLY", v, 0.86, -1080, -1020),
        -900, -960, "UL Dir"
    )
    ul_dir_mask = smooth_band(ul_dot, 0.34, 0.72, -720, -960, "UL Dir Mask")
    ul_r_in = smooth_band(r, 0.50, 0.72, -720, -1100, "UL R in")
    ul_r_out = smooth_band(r, 0.945, 0.92, -720, -1240, "UL R out")
    ul_broad = math_op(
        "MULTIPLY",
        math_op("MULTIPLY", math_op("MULTIPLY", ul_dir_mask, ul_r_in, -520, -1020), ul_r_out, -360, -1100),
        0.38, -180, -1100, "UL Broad"
    )

    # Crisp pearlescent outer arc inside upper-left softbox (10:15 -> 12:10)
    ul_arc_dot = math_op(
        "ADD",
        math_op("MULTIPLY", u, -0.60, -1080, -1340),
        math_op("MULTIPLY", v, 0.80, -1080, -1460),
        -900, -1400, "UL Arc Dir"
    )
    ul_arc_mask = smooth_band(ul_arc_dot, 0.62, 0.80, -720, -1400, "UL Arc Mask")
    ul_arc_r_in = smooth_band(r, 0.78, 0.825, -720, -1540, "UL Arc R in")
    ul_arc_r_out = smooth_band(r, 0.942, 0.918, -720, -1660, "UL Arc R out")
    ul_arc = math_op(
        "MULTIPLY",
        math_op("MULTIPLY", math_op("MULTIPLY", ul_arc_mask, ul_arc_r_in, -520, -1480), ul_arc_r_out, -360, -1480),
        0.48, -180, -1480, "UL Arc"
    )

    # --- Secondary Crisp Curved Window Reflection #2 (Upper-Right Shoulder: 1:45 -> 2:45) ---
    ur_dot = math_op(
        "ADD",
        math_op("MULTIPLY", u, 0.82, -1080, -1820),
        math_op("MULTIPLY", v, 0.57, -1080, -1940),
        -900, -1880, "UR Dir"
    )
    ur_dir_mask = smooth_band(ur_dot, 0.74, 0.82, -720, -1880, "UR Dir Mask")
    ur_r_in = smooth_band(r, 0.69, 0.735, -720, -2020, "UR R in")
    ur_r_out = smooth_band(r, 0.935, 0.912, -720, -2160, "UR R out")
    ur_soft = math_op(
        "MULTIPLY",
        math_op("MULTIPLY", math_op("MULTIPLY", ur_dir_mask, ur_r_in, -520, -1960), ur_r_out, -360, -1960),
        0.52, -180, -1960, "UR Softbox"
    )

    spec_ul = math_op("ADD", ul_broad, ul_arc, 20, -1240, "Spec UL")
    spec_rest = math_op("ADD", ur_soft, top_arc_val, 20, -1680, "Spec UR+Top")
    spec_total = math_op("ADD", spec_ul, spec_rest, 200, -1440, "Spec Total")

    spec_vec = add_node("VectorMath", "Spec RGB", 380, -1440)
    spec_vec.operation = "SCALE"
    spec_vec.inputs[0].default_value = (0.94, 0.99, 1.0)
    links.new(spec_total, spec_vec.inputs["Scale"])

    add1 = add_node("VectorMath", "Core + Bottom", 60, 260)
    add1.operation = "ADD"
    links.new(core_col, add1.inputs[0])
    links.new(bottom_glow, add1.inputs[1])

    add2 = add_node("VectorMath", "Add Rim", 260, 200)
    add2.operation = "ADD"
    links.new(add1.outputs["Vector"], add2.inputs[0])
    links.new(rim_base, add2.inputs[1])

    add3 = add_node("VectorMath", "Add Reflections", 480, 140)
    add3.operation = "ADD"
    links.new(add2.outputs["Vector"], add3.inputs[0])
    links.new(spec_vec.outputs["Vector"], add3.inputs[1])

    emit = add_node("Emission", "Glass Orb Shader", 680, 140)
    emit.inputs["Strength"].default_value = 1.0
    links.new(add3.outputs["Vector"], emit.inputs["Color"])

    out = add_node("OutputMaterial", "Output", 880, 140)
    links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_studio_floor_material():
    mat, tree, bsdf = new_material("Studio Backdrop")
    # Calibrated with world=(0.27) + overhead Sun (1.58) -> clean uniform #dddddf + dark tight shadow
    bsdf.inputs["Base Color"].default_value = (0.78, 0.78, 0.793, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.96
    bsdf.inputs["Specular IOR Level"].default_value = 0.04
    return mat


def rounded_rect_sdf(x, y, hx, hy, r):
    qx = abs(x) - (hx - r)
    qy = abs(y) - (hy - r)
    outside = math.hypot(max(qx, 0.0), max(qy, 0.0))
    inside = min(max(qx, qy), 0.0)
    return outside + inside - r


def create_binding(surface):
    """Sculpted hardcover navy leather binding with rolled outer lip, crisp debossed
    perimeter groove, rounded back corners wrapping visibly around the pages, and compact U-spine."""
    width = 3.16
    depth = 2.86
    corner_r = 0.36
    y_center_shift = 0.22
    cols = 240
    rows = 136

    vertices = []
    faces = []

    for r in range(rows + 1):
        v = r / rows
        along = -math.cos(math.pi * v)  # -1 front .. +1 back
        edge_dist_y = depth * (1.0 - abs(along))
        offset_y = max(0.0, corner_r - edge_dist_y)
        corner_inset = corner_r - math.sqrt(max(0.0, corner_r**2 - offset_y**2))

        for c in range(cols + 1):
            u_signed = c * 2.0 / cols - 1.0
            x = u_signed * (width - corner_inset)
            span = abs(x)

            # Compact, crisp U-shaped spine cradle at center
            spine_bell = math.exp(-((span / 0.36) ** 3.0))
            front_mask = max(0.0, -along) ** 1.35

            y_local = along * depth - 0.22 * spine_bell * front_mask
            y = y_local + y_center_shift

            z_board = 0.34
            z_spine_drop = 0.23 * spine_bell
            z = z_board - z_spine_drop + 0.015 * (1.0 - spine_bell) * (1.0 - abs(u_signed) * 0.4)

            local_hy = depth + 0.22 * spine_bell * (1.0 if along < 0 else 0.0)
            sdf = rounded_rect_sdf(x, y_local, width, local_hy, corner_r)
            d_in = max(0.0, -sdf)

            # Plump rolled outer rim (0..0.145) + crisp debossed perimeter groove (0.145..0.22)
            rim_bump = 0.072 * math.sin(math.pi * min(d_in / 0.145, 1.0))
            groove_dip = -0.066 * math.exp(-((d_in - 0.17) / 0.023) ** 2)
            groove_scale = 1.0 - 0.30 * spine_bell * (1.0 - front_mask)
            z += rim_bump + groove_dip * groove_scale

            vertices.append((x, y, z))
            if r and c:
                idx = len(vertices) - 1
                faces.append((idx - cols - 2, idx - cols - 1, idx, idx - 1))

    mesh = bpy.data.meshes.new("Binding")
    mesh.from_pydata(vertices, [], faces)
    obj = bpy.data.objects.new("Binding", mesh)
    scene.collection.objects.link(obj)
    mesh.materials.append(surface)
    for poly in mesh.polygons:
        poly.use_smooth = True

    solid = obj.modifiers.new("BoardThickness", "SOLIDIFY")
    solid.thickness = 0.24
    solid.offset = -1.0

    bevel = obj.modifiers.new("RolledEdge", "BEVEL")
    bevel.width = 0.10
    bevel.segments = 6
    bevel.limit_method = "ANGLE"
    bevel.angle_limit = 0.95
    return obj


def create_page_leaf(
    name,
    width,
    depth,
    base_z,
    arch_height,
    outer_drop,
    edge_lift,
    back_rise,
    corner_r,
    thickness,
    surface,
    front_pull=0.0,
    crease_sharpness=3.6,
    back_valley_dip=0.0,
    y_shift=0.0,
):
    cols = 180
    rows = 48
    vertices = []
    faces = []

    for r in range(rows + 1):
        v = r / rows
        along = -math.cos(math.pi * v)  # -1 front .. +1 back
        back_t = (along + 1.0) * 0.5  # 0 front .. 1 back

        edge_dist_y = depth * (1.0 - abs(along))
        offset_y = max(0.0, corner_r - edge_dist_y)
        corner_inset = corner_r - math.sqrt(max(0.0, corner_r**2 - offset_y**2))

        for c in range(cols + 1):
            u_signed = c * 2.0 / cols - 1.0
            x = u_signed * (width - corner_inset)
            u_raw = abs(x) / max(width, 1e-4)
            u = min(1.0, math.sqrt(u_raw * u_raw + 0.0020) - math.sqrt(0.0020))

            # Lush open-book gull-wing arch: crisp V climb from spine -> rounded dome -> clean outer curl
            spine_climb = 1.0 - math.exp(-u * crease_sharpness)
            dome = spine_climb * (1.0 - outer_drop * (u ** 1.75)) + 0.24 * math.sin(math.pi * u)

            curl = edge_lift * (u ** 1.38)

            # Graceful rounded crest peaking mid-outer (u~0.68) and sloping gently down toward outer rim
            # so the navy leather's rounded upper-left and upper-right back corners stay clearly visible
            shoulder = math.sin(math.pi * min(u * 0.98, 1.0)) ** 1.15
            back_lift = back_rise * (back_t ** 1.30) * shoulder

            gutter_cup = -back_valley_dip * math.exp(-((u / 0.30) ** 2)) * (0.20 + 0.80 * back_t)

            front_mask = max(0.0, -along)
            y = along * depth + y_shift - front_pull * spine_climb * front_mask + 0.16 * (1.0 - spine_climb) * front_mask
            z = base_z + arch_height * dome + curl + back_lift + gutter_cup

            # Smooth physical cradle clearance beneath the glass orb so pages never clip the sphere silhouette
            r_xy = math.hypot(x - ORB_CENTER.x, y - ORB_CENTER.y)
            clear_r = ORB_RADIUS + 0.08
            if r_xy < clear_r:
                sphere_bottom = ORB_CENTER.z - math.sqrt(max(0.0, clear_r * clear_r - r_xy * r_xy))
                if z > sphere_bottom:
                    # Smoothly ease page down to cradle beneath the orb
                    t_c = min(1.0, (clear_r - r_xy) / 0.45)
                    smooth_c = t_c * t_c * (3.0 - 2.0 * t_c)
                    z = z * (1.0 - smooth_c) + min(z, sphere_bottom) * smooth_c
                    if z > sphere_bottom + 0.01:
                        z = sphere_bottom

            vertices.append((x, y, z))
            if r and c:
                idx = len(vertices) - 1
                faces.append((idx - cols - 2, idx - cols - 1, idx, idx - 1))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    mesh.materials.append(surface)
    for poly in mesh.polygons:
        poly.use_smooth = True

    solid = obj.modifiers.new("SheetThickness", "SOLIDIFY")
    solid.thickness = thickness
    solid.offset = 0.0

    bevel = obj.modifiers.new("PaperEdge", "BEVEL")
    bevel.width = thickness * 0.42
    bevel.segments = 4
    bevel.limit_method = "ANGLE"
    bevel.angle_limit = 1.0
    return obj


def add_area_light(
    name,
    location,
    target,
    energy,
    size,
    size_y=None,
    color=(1.0, 1.0, 1.0),
    visible_diffuse=True,
    visible_glossy=True,
    visible_camera=False,
):
    bpy.ops.object.light_add(type="AREA", location=location)
    lamp = bpy.context.object
    lamp.name = name
    lamp.data.energy = energy
    lamp.data.color = color
    if size_y is not None:
        lamp.data.shape = "RECTANGLE"
        lamp.data.size = size
        lamp.data.size_y = size_y
    else:
        lamp.data.shape = "DISK"
        lamp.data.size = size
    lamp.rotation_euler = (Vector(target) - lamp.location).to_track_quat("-Z", "Y").to_euler()
    lamp.visible_diffuse = visible_diffuse
    lamp.visible_glossy = visible_glossy
    lamp.visible_camera = visible_camera
    return lamp


# --- Materials ---
navy_leather = make_navy_leather()
lower_stack_paper = make_paper_material("Lower Stack Paper", is_top_spread=False, is_lower_stack=True)
mid_leaf_paper = make_paper_material("Turning Leaf Paper", is_top_spread=False, is_lower_stack=False)
top_paper = make_paper_material("Top Spread Paper", is_top_spread=True, is_lower_stack=False)
orb_mat = make_orb_material()
floor_mat = make_studio_floor_material()

# --- Geometry ---
binding = create_binding(navy_leather)

# Dense lower page stack (12 crisp thin layers neatly framed inside the rolled navy leather perimeter)
num_stack = 12
for i in range(num_stack):
    t = i / (num_stack - 1)
    create_page_leaf(
        name=f"PageStack_{i:02d}",
        width=2.92 - 0.09 * t,
        depth=2.36 - 0.08 * t,
        base_z=0.14 + 0.032 * i,
        arch_height=0.58 + 0.07 * t,
        outer_drop=0.47,
        edge_lift=0.01 * t,
        back_rise=0.01 + 0.02 * t,
        corner_r=0.13 + 0.03 * t,
        thickness=0.022,
        surface=lower_stack_paper,
        front_pull=0.04,
        crease_sharpness=4.6,
        back_valley_dip=0.04,
        y_shift=-0.02,
    )

# 4 upper gracefully arched turning leaves with crisp stepped side edges & warm golden-tan air gaps
upper_specs = [
    # (width, depth, base_z, arch_h, outer_drop, edge_lift, back_rise, corner_r, thick, mat, front_pull, sharp, dip, y_sh)
    (2.78, 2.22, 0.52, 0.72, 0.46, 0.06, 0.06, 0.16, 0.032, mid_leaf_paper, 0.09, 4.1, 0.06, -0.02),
    (2.65, 2.12, 0.55, 0.85, 0.45, 0.14, 0.11, 0.19, 0.034, mid_leaf_paper, 0.15, 3.7, 0.09, -0.01),
    (2.52, 2.02, 0.58, 0.98, 0.43, 0.22, 0.17, 0.22, 0.036, mid_leaf_paper, 0.21, 3.3, 0.12,  0.00),
    (2.39, 1.93, 0.61, 1.12, 0.41, 0.28, 0.24, 0.25, 0.038, top_paper,      0.27, 2.9, 0.15,  0.02),
]
for idx, (w, d, bz, ah, od, el, br, cr, th, mat, fp, sh, dip, ysh) in enumerate(upper_specs):
    create_page_leaf(
        name=f"TurningLeaf_{idx}",
        width=w,
        depth=d,
        base_z=bz,
        arch_height=ah,
        outer_drop=od,
        edge_lift=el,
        back_rise=br,
        corner_r=cr,
        thickness=th,
        surface=mat,
        front_pull=fp,
        crease_sharpness=sh,
        back_valley_dip=dip,
        y_shift=ysh,
    )

# --- Cyan Glass Orb (nestled down inside the glowing electric-cyan spine valley) ---
bpy.ops.mesh.primitive_uv_sphere_add(segments=192, ring_count=96, radius=ORB_RADIUS, location=ORB_CENTER)
orb = bpy.context.object
orb.name = "ReadingLightOrb"
bpy.ops.object.shade_smooth()
orb.visible_shadow = False
orb.visible_diffuse = False
orb.data.materials.append(orb_mat)

# --- Studio Floor ---
bpy.ops.mesh.primitive_plane_add(size=140.0, location=(0.0, 0.0, -0.115))
floor = bpy.context.object
floor.name = "StudioFloor"
floor.data.materials.append(floor_mat)

# --- Calibrated Studio Lighting ---
# 1. Centered overhead soft Sun: uniform #dddddf floor + dark tight symmetrical contact shadow
bpy.ops.object.light_add(type="SUN", location=(0.0, 0.0, 12.0))
sun = bpy.context.object
sun.name = "OverheadStudioSun"
sun.data.energy = 1.58
sun.data.angle = math.radians(28.0)
sun.data.color = (1.0, 1.0, 1.0)
sun.rotation_euler = (math.radians(-6.5), 0.0, 0.0)

# 2. Cool back-rim strip to illuminate the pebbled navy leather side rims (#3d5170) & back corners
add_area_light(
    "LeatherRim",
    location=(0.0, 7.2, 5.2),
    target=(0.0, 0.0, 0.35),
    energy=245.0,
    size=8.4,
    size_y=1.8,
    color=(0.80, 0.90, 1.0),
    visible_diffuse=True,
    visible_glossy=True,
)

# 3. Low cool-tinted front grazing sheen strictly for the rolled pebbled front leather lip
add_area_light(
    "FrontLipSheen",
    location=(0.0, -7.8, 2.5),
    target=(0.0, -2.5, 0.30),
    energy=215.0,
    size=7.0,
    size_y=1.2,
    color=(0.74, 0.87, 1.0),
    visible_diffuse=False,
    visible_glossy=True,
)

# 4. Physical cyan gutter light tucked right beneath the orb illuminating the V-crease & inner open pages
add_area_light(
    "CyanGutterGlow",
    location=(0.0, -0.02, 1.12),
    target=(0.0, -0.02, 0.40),
    energy=62.0,
    size=1.18,
    color=(0.0, 0.80, 1.0),
    visible_diffuse=True,
    visible_glossy=False,
)

# --- Perspective Camera ---
bpy.ops.object.camera_add(location=CAM_LOC)
camera = bpy.context.object
camera.name = "IconCamera"
camera.rotation_euler = (CAM_TARGET - CAM_LOC).to_track_quat("-Z", "Y").to_euler()
camera.data.type = "PERSP"
camera.data.lens = 70.0
camera.data.sensor_width = 36.0
scene.camera = camera

scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"

bpy.ops.wm.save_as_mainfile(filepath=str(output / "reading-light.blend"))

scene.render.filepath = str(output / "reading-light.png")
bpy.ops.render.render(write_still=True)

if os.getenv("ICON_SKIP_TRANSPARENT", "0") != "1":
    floor.visible_camera = False
    scene.render.film_transparent = True
    scene.render.filepath = str(output / "reading-light-transparent.png")
    bpy.ops.render.render(write_still=True)
