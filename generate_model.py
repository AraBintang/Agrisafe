"""
Generates a smooth, anatomically proportioned 3D model (.glb) of a human farmer
wearing full K3 APD (PPE) for pesticide spraying:
- Contoured Yellow Hazmat / Wearpack Suit with Hood & Collar
- Safety Goggles (Kacamata Pelindung) with Strap & Glossy Lenses
- Dual-Cartridge Chemical Respirator Mask (Masker / Respirator)
- Articulated Arms & Blue Nitrile Chemical Gloves (Sarung Tangan Nitril)
- Sculpted Heavy Rubber Boots with Soles (Sepatu Boot Karet)
- Ergonomic Blue Backpack Sprayer, Curved Hose, Trigger Grip, Angled Spray Lance & Brass Nozzle
"""
import json
import struct
import math


def v_sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def v_add(a, b):
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def v_mul(a, s):
    return (a[0] * s, a[1] * s, a[2] * s)


def v_cross(a, b):
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def v_norm(a):
    l = math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])
    if l < 1e-8:
        return (0.0, 1.0, 0.0)
    return (a[0] / l, a[1] / l, a[2] / l)


def v_dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def perp_frame(tangent):
    """Return orthonormal basis (u, v) perpendicular to unit tangent."""
    t = v_norm(tangent)
    ref = (1.0, 0.0, 0.0) if abs(t[0]) < 0.85 else (0.0, 0.0, 1.0)
    u = v_norm(v_cross(ref, t))
    v = v_norm(v_cross(t, u))
    return u, v


class GlbBuilder:
    def __init__(self):
        self.vertices = []
        self.normals = []
        self.indices_by_mat = {}
        self.materials = []

    def add_material(self, name, r, g, b, roughness=0.55, metallic=0.05, alpha=1.0):
        mat = {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": [r, g, b, alpha],
                "roughnessFactor": roughness,
                "metallicFactor": metallic,
            },
        }
        if alpha < 1.0:
            mat["alphaMode"] = "BLEND"
        self.materials.append(mat)
        idx = len(self.materials) - 1
        self.indices_by_mat[idx] = []
        return idx

    def _add_tri(self, mat_idx, i0, i1, i2):
        # Ensure geometric winding matches average vertex normal
        p0, p1, p2 = self.vertices[i0], self.vertices[i1], self.vertices[i2]
        face_n = v_cross(v_sub(p1, p0), v_sub(p2, p0))
        avg_n = v_add(v_add(self.normals[i0], self.normals[i1]), self.normals[i2])
        if v_dot(face_n, avg_n) < 0:
            self.indices_by_mat[mat_idx].extend([i0, i2, i1])
        else:
            self.indices_by_mat[mat_idx].extend([i0, i1, i2])

    def add_ellipsoid(self, cx, cy, cz, rx, ry, rz, mat_idx, rings=12, sectors=18, rot_x=0.0):
        """Smooth UV ellipsoid with optional X-axis tilt (radians)."""
        base = len(self.vertices)
        cos_rx = math.cos(rot_x)
        sin_rx = math.sin(rot_x)

        for r in range(rings + 1):
            phi = math.pi * r / rings  # 0 (top) to pi (bottom)
            y_unit = math.cos(phi)
            sin_phi = math.sin(phi)
            for s in range(sectors + 1):
                theta = 2.0 * math.pi * s / sectors
                x_unit = sin_phi * math.cos(theta)
                z_unit = sin_phi * math.sin(theta)

                lx = rx * x_unit
                ly = ry * y_unit
                lz = rz * z_unit

                # Rotate around local X
                ry_rot = ly * cos_rx - lz * sin_rx
                rz_rot = ly * sin_rx + lz * cos_rx

                # Ellipsoid surface normal
                nx_l = x_unit / max(rx, 1e-5)
                ny_l = y_unit / max(ry, 1e-5)
                nz_l = z_unit / max(rz, 1e-5)
                ny_rot = ny_l * cos_rx - nz_l * sin_rx
                nz_rot = ny_l * sin_rx + nz_l * cos_rx
                n = v_norm((nx_l, ny_rot, nz_rot))

                self.vertices.append((cx + lx, cy + ry_rot, cz + rz_rot))
                self.normals.append(n)

        stride = sectors + 1
        for r in range(rings):
            for s in range(sectors):
                i0 = base + r * stride + s
                i1 = i0 + 1
                i2 = i0 + stride
                i3 = i2 + 1
                if r != 0:
                    self._add_tri(mat_idx, i0, i2, i1)
                if r != rings - 1:
                    self._add_tri(mat_idx, i1, i2, i3)

    def add_lofted_tube(self, spine_points, radii, mat_idx, sectors=14, cap_start=True, cap_end=True):
        """
        Sweep an elliptical or circular profile along a 3D spine.
        radii can be float, (rx, rz) tuple, or list of floats / (ru, rv) tuples per spine point.
        """
        n_pts = len(spine_points)
        assert n_pts >= 2

        norm_radii = []
        for i in range(n_pts):
            r = radii[i] if isinstance(radii, list) else radii
            if isinstance(r, (tuple, list)):
                norm_radii.append((float(r[0]), float(r[1])))
            else:
                norm_radii.append((float(r), float(r)))

        # Compute consistent parallel-transport-like frames along spine
        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = v_sub(spine_points[1], spine_points[0])
            elif i == n_pts - 1:
                t = v_sub(spine_points[-1], spine_points[-2])
            else:
                t = v_sub(spine_points[i + 1], spine_points[i - 1])
            tangents.append(v_norm(t))

        # Initial frame
        u0, v0 = perp_frame(tangents[0])
        frames = [(u0, v0)]
        for i in range(1, n_pts):
            t_cur = tangents[i]
            u_prev = frames[-1][0]
            # Project u_prev onto plane perpendicular to t_cur
            u_proj = v_sub(u_prev, v_mul(t_cur, v_dot(u_prev, t_cur)))
            if math.sqrt(v_dot(u_proj, u_proj)) < 1e-5:
                u_cur, v_cur = perp_frame(t_cur)
            else:
                u_cur = v_norm(u_proj)
                v_cur = v_norm(v_cross(t_cur, u_cur))
            frames.append((u_cur, v_cur))

        ring_bases = []
        for i in range(n_pts):
            p = spine_points[i]
            ru, rv = norm_radii[i]
            u, v = frames[i]
            ring_start = len(self.vertices)
            ring_bases.append(ring_start)
            for s in range(sectors + 1):
                ang = 2.0 * math.pi * s / sectors
                ca, sa = math.cos(ang), math.sin(ang)
                offset = v_add(v_mul(u, ru * ca), v_mul(v, rv * sa))
                n_dir = v_norm(v_add(v_mul(u, ca / max(ru, 1e-4)), v_mul(v, sa / max(rv, 1e-4))))
                self.vertices.append(v_add(p, offset))
                self.normals.append(n_dir)

        stride = sectors + 1
        for i in range(n_pts - 1):
            r0 = ring_bases[i]
            r1 = ring_bases[i + 1]
            for s in range(sectors):
                i0 = r0 + s
                i1 = r0 + s + 1
                i2 = r1 + s
                i3 = r1 + s + 1
                self._add_tri(mat_idx, i0, i2, i1)
                self._add_tri(mat_idx, i1, i2, i3)

        if cap_start:
            t0 = v_mul(tangents[0], -1.0)
            c_idx = len(self.vertices)
            self.vertices.append(spine_points[0])
            self.normals.append(t0)
            p0 = spine_points[0]
            ru, rv = norm_radii[0]
            u, v = frames[0]
            cap_ring = len(self.vertices)
            for s in range(sectors + 1):
                ang = 2.0 * math.pi * s / sectors
                off = v_add(v_mul(u, ru * math.cos(ang)), v_mul(v, rv * math.sin(ang)))
                self.vertices.append(v_add(p0, off))
                self.normals.append(t0)
            for s in range(sectors):
                self._add_tri(mat_idx, c_idx, cap_ring + s + 1, cap_ring + s)

        if cap_end:
            tn = tangents[-1]
            c_idx = len(self.vertices)
            self.vertices.append(spine_points[-1])
            self.normals.append(tn)
            pn = spine_points[-1]
            ru, rv = norm_radii[-1]
            u, v = frames[-1]
            cap_ring = len(self.vertices)
            for s in range(sectors + 1):
                ang = 2.0 * math.pi * s / sectors
                off = v_add(v_mul(u, ru * math.cos(ang)), v_mul(v, rv * math.sin(ang)))
                self.vertices.append(v_add(pn, off))
                self.normals.append(tn)
            for s in range(sectors):
                self._add_tri(mat_idx, c_idx, cap_ring + s, cap_ring + s + 1)

    def add_capsule_limb(self, p0, p1, r0, r1, mat_idx, sectors=14):
        """Smooth rounded-end tapered limb between two 3D points."""
        # Add intermediate ring + hemispherical caps via small step extensions
        dir_v = v_norm(v_sub(p1, p0))
        mid = v_mul(v_add(p0, p1), 0.5)
        rm = (r0 + r1) * 0.5 * 0.96
        self.add_lofted_tube([p0, mid, p1], [r0, rm, r1], mat_idx, sectors=sectors, cap_start=True, cap_end=True)
        # Rounded joint spheres at both ends
        self.add_ellipsoid(p0[0], p0[1], p0[2], r0 * 0.98, r0 * 0.98, r0 * 0.98, mat_idx, rings=8, sectors=sectors)
        self.add_ellipsoid(p1[0], p1[1], p1[2], r1 * 0.98, r1 * 0.98, r1 * 0.98, mat_idx, rings=8, sectors=sectors)

    def add_box(self, cx, cy, cz, sx, sy, sz, mat_idx, rot_x=0.0):
        hx, hy, hz = sx / 2.0, sy / 2.0, sz / 2.0
        cos_rx, sin_rx = math.cos(rot_x), math.sin(rot_x)

        def xform(lx, ly, lz):
            ry = ly * cos_rx - lz * sin_rx
            rz = ly * sin_rx + lz * cos_rx
            return (cx + lx, cy + ry, cz + rz)

        def xform_n(nx, ny, nz):
            ry = ny * cos_rx - nz * sin_rx
            rz = ny * sin_rx + nz * cos_rx
            return v_norm((nx, ry, rz))

        faces = [
            ([(-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)], (0, 0, 1)),
            ([(hx, -hy, -hz), (-hx, -hy, -hz), (-hx, hy, -hz), (hx, hy, -hz)], (0, 0, -1)),
            ([(-hx, hy, hz), (hx, hy, hz), (hx, hy, -hz), (-hx, hy, -hz)], (0, 1, 0)),
            ([(-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz), (-hx, -hy, hz)], (0, -1, 0)),
            ([(hx, -hy, hz), (hx, -hy, -hz), (hx, hy, -hz), (hx, hy, hz)], (1, 0, 0)),
            ([(-hx, -hy, -hz), (-hx, -hy, hz), (-hx, hy, hz), (-hx, hy, -hz)], (-1, 0, 0)),
        ]
        for fv, fn in faces:
            base = len(self.vertices)
            n = xform_n(*fn)
            for v in fv:
                self.vertices.append(xform(*v))
                self.normals.append(n)
            self._add_tri(mat_idx, base, base + 1, base + 2)
            self._add_tri(mat_idx, base, base + 2, base + 3)

    def export_glb(self, filepath):
        min_pos = [min(v[i] for v in self.vertices) for i in range(3)]
        max_pos = [max(v[i] for v in self.vertices) for i in range(3)]

        pos_bytes = bytearray()
        for v in self.vertices:
            pos_bytes.extend(struct.pack("<3f", *v))

        norm_bytes = bytearray()
        for n in self.normals:
            norm_bytes.extend(struct.pack("<3f", *n))

        bin_data = bytearray()
        bin_data.extend(pos_bytes)
        norm_offset = len(bin_data)
        bin_data.extend(norm_bytes)
        while len(bin_data) % 4 != 0:
            bin_data.append(0)

        buffer_views = [
            {"buffer": 0, "byteOffset": 0, "byteLength": len(pos_bytes), "target": 34962},
            {"buffer": 0, "byteOffset": norm_offset, "byteLength": len(norm_bytes), "target": 34962},
        ]
        accessors = [
            {
                "bufferView": 0,
                "byteOffset": 0,
                "componentType": 5126,
                "count": len(self.vertices),
                "type": "VEC3",
                "max": max_pos,
                "min": min_pos,
            },
            {
                "bufferView": 1,
                "byteOffset": 0,
                "componentType": 5126,
                "count": len(self.normals),
                "type": "VEC3",
            },
        ]

        gltf_primitives = []
        for mat_id, idx_list in self.indices_by_mat.items():
            if not idx_list:
                continue
            ibytes = bytearray()
            for idx in idx_list:
                ibytes.extend(struct.pack("<H", idx))
            while len(bin_data) % 4 != 0:
                bin_data.append(0)

            cur_offset = len(bin_data)
            bin_data.extend(ibytes)

            bv_idx = len(buffer_views)
            buffer_views.append({
                "buffer": 0,
                "byteOffset": cur_offset,
                "byteLength": len(ibytes),
                "target": 34963,
            })

            acc_idx = len(accessors)
            accessors.append({
                "bufferView": bv_idx,
                "byteOffset": 0,
                "componentType": 5123,
                "count": len(idx_list),
                "type": "SCALAR",
                "max": [max(idx_list)],
                "min": [min(idx_list)],
            })

            gltf_primitives.append({
                "attributes": {"POSITION": 0, "NORMAL": 1},
                "indices": acc_idx,
                "material": mat_id,
            })

        while len(bin_data) % 4 != 0:
            bin_data.append(0)

        gltf = {
            "asset": {"version": "2.0", "generator": "AgriSafe AR Humanoid 3D Generator v2"},
            "scene": 0,
            "scenes": [{"nodes": [0]}],
            "nodes": [{"name": "PetaniAPD", "mesh": 0}],
            "meshes": [{"name": "PetaniAPDMesh", "primitives": gltf_primitives}],
            "materials": self.materials,
            "accessors": accessors,
            "bufferViews": buffer_views,
            "buffers": [{"byteLength": len(bin_data)}],
        }

        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        while len(json_bytes) % 4 != 0:
            json_bytes += b" "

        glb_len = 12 + 8 + len(json_bytes) + 8 + len(bin_data)
        with open(filepath, "wb") as f:
            f.write(struct.pack("<4sII", b"glTF", 2, glb_len))
            f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
            f.write(json_bytes)
            f.write(struct.pack("<II", len(bin_data), 0x004E4942))
            f.write(bin_data)

        print(f"Generated human-like GLB: {filepath} ({glb_len} bytes, {len(self.vertices)} verts)")


def eval_bezier(p0, p1, p2, p3, steps=10):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1.0 - t
        x = (mt**3)*p0[0] + 3*(mt**2)*t*p1[0] + 3*mt*(t**2)*p2[0] + (t**3)*p3[0]
        y = (mt**3)*p0[1] + 3*(mt**2)*t*p1[1] + 3*mt*(t**2)*p2[1] + (t**3)*p3[1]
        z = (mt**3)*p0[2] + 3*(mt**2)*t*p1[2] + 3*mt*(t**2)*p2[2] + (t**3)*p3[2]
        pts.append((x, y, z))
    return pts


def generate_petani_model(out_path, mode="benar"):
    b = GlbBuilder()
    is_benar = (mode == "benar")

    # Materials
    mat_yellow = b.add_material("Baju_KemejaBiru", 0.65, 0.80, 0.88, roughness=0.65, metallic=0.02)
    mat_yellow_dark = b.add_material("Celana_BiruTua", 0.16, 0.24, 0.36, roughness=0.70, metallic=0.02)
    mat_caping = b.add_material("Topi_Caping", 0.78, 0.62, 0.32, roughness=0.82, metallic=0.0)
    mat_hair = b.add_material("Rambut_Hitam", 0.10, 0.09, 0.08, roughness=0.80, metallic=0.0)
    mat_skin = b.add_material("Skin_Face", 0.86, 0.68, 0.54, roughness=0.60, metallic=0.0)
    mat_boots = b.add_material("APD_Boots", 0.20, 0.22, 0.24, roughness=0.40, metallic=0.05)
    mat_boot_sole = b.add_material("APD_BootSole", 0.12, 0.12, 0.12, roughness=0.7, metallic=0.02)
    mat_gloves = b.add_material("APD_NitrileGloves", 0.08, 0.58, 0.72, roughness=0.32, metallic=0.06)
    mat_respirator = b.add_material("APD_Respirator", 0.94, 0.96, 0.98, roughness=0.45, metallic=0.05)
    mat_filter = b.add_material("APD_RespiratorFilter", 0.22, 0.24, 0.28, roughness=0.55, metallic=0.25)
    mat_goggle_frame = b.add_material("Eye_Dark", 0.12, 0.12, 0.14, roughness=0.35, metallic=0.10)
    mat_goggle_lens = b.add_material("Goggle_Lens", 0.38, 0.85, 0.98, roughness=0.10, metallic=0.55, alpha=0.82)
    mat_tank = b.add_material("Sprayer_Tank", 0.95, 0.72, 0.12, roughness=0.35, metallic=0.08)
    mat_tank_lid = b.add_material("Sprayer_Lid", 0.90, 0.22, 0.16, roughness=0.45, metallic=0.10)
    mat_strap = b.add_material("Sprayer_StrapHose", 0.16, 0.17, 0.19, roughness=0.75, metallic=0.05)
    mat_metal = b.add_material("Sprayer_Lance", 0.76, 0.78, 0.82, roughness=0.22, metallic=0.88)
    mat_brass = b.add_material("Sprayer_Nozzle", 0.90, 0.74, 0.24, roughness=0.22, metallic=0.92)
    mat_mist = b.add_material("Sprayer_Mist", 0.45, 0.86, 0.52, roughness=0.9, metallic=0.0, alpha=0.38)

    # ==========================================================
    # 1. HUMAN TORSO (Anatomical Spine: Hips -> Waist -> Chest -> Shoulders -> Neck)
    # ==========================================================
    torso_spine = [
        (0.0, 0.78, 0.0),    # pelvis bottom
        (0.0, 0.88, 0.01),   # hip
        (0.0, 1.00, 0.01),   # waist (slimmer)
        (0.0, 1.16, 0.015),  # chest (broader)
        (0.0, 1.28, 0.005),  # upper chest / shoulder line
        (0.0, 1.33, 0.0),    # collar base
    ]
    torso_radii = [
        (0.16, 0.11),
        (0.175, 0.12),
        (0.16, 0.115),
        (0.205, 0.135),
        (0.21, 0.12),
        (0.095, 0.085),
    ]
    b.add_lofted_tube(torso_spine, torso_radii, mat_yellow, sectors=18)

    # Shoulder deltoid rounding
    b.add_ellipsoid(-0.22, 1.24, 0.0, 0.085, 0.085, 0.085, mat_yellow, rings=10, sectors=14)
    b.add_ellipsoid(0.22, 1.24, 0.0, 0.085, 0.085, 0.085, mat_yellow, rings=10, sectors=14)

    # Hazmat front zipper storm flap & waist elastic band
    b.add_lofted_tube(
        [(0.0, 0.85, 0.118), (0.0, 1.00, 0.116), (0.0, 1.16, 0.134), (0.0, 1.30, 0.105)],
        [(0.022, 0.012), (0.022, 0.012), (0.022, 0.012), (0.020, 0.010)],
        mat_yellow_dark, sectors=8
    )

    # ==========================================================
    # 2. NECK, OPEN HUMAN HEAD, HAIR, EYES, NOSE & SMILE
    # ==========================================================
    # Neck (skin)
    b.add_capsule_limb((0.0, 1.31, 0.0), (0.0, 1.40, 0.01), 0.062, 0.058, mat_skin, sectors=14)

    # Human Head (full skin)
    b.add_ellipsoid(0.0, 1.50, 0.005, 0.108, 0.132, 0.118, mat_skin, rings=16, sectors=22)

    # Hair (top & back of head, natural male farmer hairstyle)
    b.add_ellipsoid(0.0, 1.555, -0.015, 0.114, 0.095, 0.122, mat_hair, rings=14, sectors=20)
    b.add_ellipsoid(0.0, 1.505, -0.055, 0.110, 0.110, 0.085, mat_hair, rings=12, sectors=16)

    # Ears
    b.add_ellipsoid(-0.108, 1.495, 0.0, 0.018, 0.032, 0.022, mat_skin, rings=8, sectors=10)
    b.add_ellipsoid(0.108, 1.495, 0.0, 0.018, 0.032, 0.022, mat_skin, rings=8, sectors=10)

    # Eyes & Eyebrows
    b.add_ellipsoid(-0.038, 1.515, 0.110, 0.014, 0.012, 0.010, mat_goggle_frame, rings=8, sectors=10)
    b.add_ellipsoid(0.038, 1.515, 0.110, 0.014, 0.012, 0.010, mat_goggle_frame, rings=8, sectors=10)
    b.add_capsule_limb((-0.055, 1.540, 0.106), (-0.022, 1.542, 0.110), 0.007, 0.006, mat_hair, sectors=6)
    b.add_capsule_limb((0.022, 1.542, 0.110), (0.055, 1.540, 0.106), 0.006, 0.007, mat_hair, sectors=6)

    # Nose
    b.add_ellipsoid(0.0, 1.485, 0.122, 0.014, 0.020, 0.018, mat_skin, rings=8, sectors=10)

    # Gentle Smile
    b.add_capsule_limb((-0.028, 1.448, 0.108), (0.0, 1.442, 0.114), 0.005, 0.005, mat_hair, sectors=6)
    b.add_capsule_limb((0.0, 1.442, 0.114), (0.028, 1.448, 0.108), 0.005, 0.005, mat_hair, sectors=6)

    if is_benar:
        # Caping (Topi Kerucut tipis di atas kepala, tidak menutupi wajah)
        b.add_lofted_tube(
            [(0.0, 1.59, 0.0), (0.0, 1.66, 0.0), (0.0, 1.73, 0.0)],
            [0.21, 0.11, 0.015],
            mat_caping, sectors=20, cap_start=False, cap_end=True
        )
        # Masker Kain/Medis menempel rapi di mulut & hidung
        b.add_ellipsoid(0.0, 1.45, 0.108, 0.052, 0.036, 0.024, mat_respirator, rings=10, sectors=14)

    # ==========================================================
    # 3. LEGS (CELANA PANJANG VS CELANA PENDEK) & BOOTS VS BARE FEET
    # ==========================================================
    leg_lower_mat = mat_yellow_dark if is_benar else mat_skin
    # Left Leg: Hip -> Knee -> Ankle
    b.add_capsule_limb((-0.115, 0.82, 0.0), (-0.125, 0.50, 0.015), 0.086, 0.068, mat_yellow_dark, sectors=14)
    b.add_capsule_limb((-0.125, 0.50, 0.015), (-0.130, 0.22, -0.01), 0.066, 0.056, leg_lower_mat, sectors=14)

    # Right Leg: Hip -> Knee -> Ankle
    b.add_capsule_limb((0.115, 0.82, 0.0), (0.125, 0.50, 0.025), 0.086, 0.068, mat_yellow_dark, sectors=14)
    b.add_capsule_limb((0.125, 0.50, 0.025), (0.130, 0.22, 0.01), 0.066, 0.056, leg_lower_mat, sectors=14)

    # Footwear: Sepatu Boots (Benar) vs Kaki Telanjang (Salah)
    if is_benar:
        for side, z_off in [(-0.130, -0.01), (0.130, 0.01)]:
            b.add_capsule_limb((side, 0.25, z_off), (side, 0.065, z_off), 0.062, 0.056, mat_boots, sectors=14)
            b.add_ellipsoid(side, 0.048, z_off + 0.055, 0.058, 0.045, 0.115, mat_boots, rings=10, sectors=14)
            b.add_ellipsoid(side, 0.015, z_off + 0.055, 0.061, 0.016, 0.118, mat_boot_sole, rings=6, sectors=14)
    else:
        for side, z_off in [(-0.130, -0.01), (0.130, 0.01)]:
            b.add_ellipsoid(side, 0.035, z_off + 0.045, 0.048, 0.030, 0.105, mat_skin, rings=8, sectors=12)

    # ==========================================================
    # 4. ARTICULATED ARMS (BAJU PENDEK) & GLOVES (BENAR) VS BARE HANDS (SALAH)
    # ==========================================================
    hand_mat = mat_gloves if is_benar else mat_skin

    # Left Arm
    l_shoulder = (-0.22, 1.24, 0.0)
    l_elbow = (-0.27, 1.00, 0.02)
    l_wrist = (-0.24, 0.80, 0.12)
    b.add_capsule_limb(l_shoulder, l_elbow, 0.062, 0.052, mat_yellow, sectors=14)
    b.add_capsule_limb(l_elbow, l_wrist, 0.050, 0.044, mat_skin, sectors=14)
    b.add_capsule_limb(l_wrist, (-0.23, 0.73, 0.15), 0.046, 0.042, hand_mat, sectors=12)
    b.add_ellipsoid(-0.225, 0.70, 0.165, 0.038, 0.048, 0.032, hand_mat, rings=8, sectors=12)

    # Right Arm
    r_shoulder = (0.22, 1.24, 0.0)
    r_elbow = (0.27, 1.01, 0.08)
    r_wrist = (0.25, 0.87, 0.28)
    b.add_capsule_limb(r_shoulder, r_elbow, 0.062, 0.052, mat_yellow, sectors=14)
    b.add_capsule_limb(r_elbow, r_wrist, 0.050, 0.044, mat_skin, sectors=14)
    r_hand = (0.25, 0.85, 0.34)
    b.add_capsule_limb(r_wrist, r_hand, 0.046, 0.042, hand_mat, sectors=12)
    b.add_ellipsoid(r_hand[0], r_hand[1], r_hand[2] + 0.02, 0.040, 0.044, 0.046, hand_mat, rings=8, sectors=12)

    # ==========================================================
    # 5. ERGONOMIC BACKPACK SPRAYER, STRAPS, CURVED HOSE & LANCE
    # ==========================================================
    # Rounded Backpack Sprayer Tank hugging the back
    b.add_ellipsoid(0.0, 1.08, -0.20, 0.165, 0.22, 0.095, mat_tank, rings=12, sectors=18)
    # Red filler cap on top of tank
    b.add_capsule_limb((0.0, 1.27, -0.20), (0.0, 1.31, -0.20), 0.042, 0.042, mat_tank_lid, sectors=12)

    # Shoulder harness straps hugging torso
    for sx in (-0.125, 0.125):
        strap_pts = eval_bezier(
            (sx, 1.24, -0.13),
            (sx, 1.32, 0.02),
            (sx, 1.15, 0.135),
            (sx, 0.90, 0.118),
            steps=10
        )
        b.add_lofted_tube(strap_pts, (0.022, 0.009), mat_strap, sectors=8)

    # Curved black rubber hose connecting tank bottom-right to trigger grip in right hand
    hose_pts = eval_bezier(
        (0.12, 0.92, -0.16),
        (0.26, 0.78, -0.05),
        (0.28, 0.76, 0.16),
        (0.25, 0.83, 0.31),
        steps=14
    )
    b.add_lofted_tube(hose_pts, 0.013, mat_strap, sectors=8)

    # Trigger handle in right glove
    handle_p0 = (0.25, 0.83, 0.31)
    handle_p1 = (0.25, 0.86, 0.43)
    b.add_capsule_limb(handle_p0, handle_p1, 0.018, 0.016, mat_strap, sectors=10)

    # Metal spray lance extending forward and slightly downward toward crops
    lance_end = (0.25, 0.74, 0.86)
    b.add_capsule_limb(handle_p1, lance_end, 0.011, 0.009, mat_metal, sectors=10)

    # Angled brass spray nozzle tip
    nozzle_end = (0.25, 0.71, 0.90)
    b.add_capsule_limb(lance_end, nozzle_end, 0.018, 0.014, mat_brass, sectors=10)

    # Subtle translucent green spray cone mist from nozzle
    mist_pts = [nozzle_end, (0.25, 0.63, 1.00), (0.25, 0.54, 1.12)]
    b.add_lofted_tube(mist_pts, [0.015, 0.055, 0.11], mat_mist, sectors=12, cap_start=False, cap_end=False)

    b.export_glb(out_path)


if __name__ == "__main__":
    generate_petani_model("C:/Users/Admin/.gemini/antigravity/scratch/Agrisafe/assets/models/petani_apd_benar.glb", mode="benar")
    generate_petani_model("C:/Users/Admin/.gemini/antigravity/scratch/Agrisafe/assets/models/petani_apd_salah.glb", mode="salah")
