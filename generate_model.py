"""
Generates the AgriSafe Kids mascot Pak Tani as two .glb figurines:
- petani_apd_benar.glb: chibi farmer with full APD (woven caping with rings,
  big safety goggles, mask, long sleeves, turmeric gloves, boots) waving
  while holding a backpack sprayer lance.
- petani_apd_salah.glb: same pose without any APD (hair visible, worried
  face, short sleeves, shorts, bare feet) for the educational contrast.
Colors follow the web design palette (leaf green, turmeric, terracotta,
soil brown, cream paper). Run: python3 generate_model.py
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

    def add_ellipsoid(self, cx, cy, cz, rx, ry, rz, mat_idx, rings=10, sectors=12, rot_x=0.0):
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

    def add_lofted_tube(self, spine_points, radii, mat_idx, sectors=12, cap_start=True, cap_end=True):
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

    def add_capsule_limb(self, p0, p1, r0, r1, mat_idx, sectors=12):
        """Smooth rounded-end tapered limb between two 3D points."""
        # Add intermediate ring + hemispherical caps via small step extensions
        dir_v = v_norm(v_sub(p1, p0))
        mid = v_mul(v_add(p0, p1), 0.5)
        rm = (r0 + r1) * 0.5 * 0.96
        self.add_lofted_tube([p0, mid, p1], [r0, rm, r1], mat_idx, sectors=sectors, cap_start=True, cap_end=True)
        # Rounded joint spheres at both ends
        self.add_ellipsoid(p0[0], p0[1], p0[2], r0 * 0.98, r0 * 0.98, r0 * 0.98, mat_idx, rings=6, sectors=10)
        self.add_ellipsoid(p1[0], p1[1], p1[2], r1 * 0.98, r1 * 0.98, r1 * 0.98, mat_idx, rings=6, sectors=10)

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

    def add_torus(self, center, ring_rx, ring_ry, tube_r, mat_idx,
                  axis="z", a0=0.0, a1=2.0 * math.pi, ring_sectors=24, tube_sectors=8):
        """Elliptical torus (or arc) for caping rings, goggle frames and straps.

        axis picks the ring plane: "z" = XY plane facing +Z (goggle frame),
        "y" = XZ plane around the vertical axis (caping ring, head strap),
        "x" = YZ plane. a0..a1 sweeps the ring (either direction) so arcs
        can leave the face open.
        """
        if axis == "z":
            u, v, w = (1.0, 0.0, 0.0), (0.0, 1.0, 0.0), (0.0, 0.0, 1.0)
        elif axis == "y":
            u, v, w = (1.0, 0.0, 0.0), (0.0, 0.0, 1.0), (0.0, 1.0, 0.0)
        else:
            u, v, w = (0.0, 1.0, 0.0), (0.0, 0.0, 1.0), (1.0, 0.0, 0.0)

        full = abs(abs(a1 - a0) - 2.0 * math.pi) < 1e-6
        steps = ring_sectors if full else max(4, int(ring_sectors * abs(a1 - a0) / (2.0 * math.pi)))
        ring_bases = []
        for i in range(steps + 1):
            a = a0 + (a1 - a0) * i / steps
            ca, sa = math.cos(a), math.sin(a)
            ring_c = v_add(center, v_add(v_mul(u, ring_rx * ca), v_mul(v, ring_ry * sa)))
            radial = v_norm(v_add(v_mul(u, ca), v_mul(v, sa)))
            ring_bases.append(len(self.vertices))
            for j in range(tube_sectors + 1):
                phi = 2.0 * math.pi * j / tube_sectors
                n = v_norm(v_add(v_mul(radial, math.cos(phi)), v_mul(w, math.sin(phi))))
                self.vertices.append(v_add(ring_c, v_mul(n, tube_r)))
                self.normals.append(n)

        stride = tube_sectors + 1
        for i in range(steps):
            for j in range(tube_sectors):
                i0 = ring_bases[i] + j
                i1 = i0 + 1
                i2 = ring_bases[i + 1] + j
                i3 = i2 + 1
                self._add_tri(mat_idx, i0, i2, i1)
                self._add_tri(mat_idx, i1, i2, i3)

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
            "asset": {"version": "2.0", "generator": "AgriSafe Kids Mascot Generator v3"},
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

        print(f"Generated mascot GLB: {filepath} ({glb_len} bytes, {len(self.vertices)} verts)")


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


def _srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _mat(b, name, hex_color, roughness=0.6, metallic=0.0, alpha=1.0):
    """Add a material from an sRGB hex color (stored linear, as glTF expects)."""
    h = hex_color.lstrip("#")
    r, g, bl = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return b.add_material(
        name, _srgb_to_linear(r), _srgb_to_linear(g), _srgb_to_linear(bl),
        roughness=roughness, metallic=metallic, alpha=alpha,
    )


def generate_petani_model(out_path, mode="benar"):
    b = GlbBuilder()
    benar = (mode == "benar")

    # --- Palette selaras desain web "buku cerita sawah" ---
    skin = _mat(b, "Kulit", "#F2B183", roughness=0.55)
    skin_dark = _mat(b, "Kulit_Bayangan", "#DE9668", roughness=0.6)
    hair = _mat(b, "Rambut_Hitam", "#2B2118", roughness=0.75)
    ink = _mat(b, "Tinta_Mata", "#1E3A2B", roughness=0.35)
    white = _mat(b, "Putih_Mata", "#FFFFFF", roughness=0.25)
    cheek = _mat(b, "Pipi_Merona", "#F49A8A" if benar else "#EE6F5C", roughness=0.7)
    mouth = _mat(b, "Mulut", "#8A4B2F", roughness=0.6)
    tongue = _mat(b, "Lidah", "#E87A7A", roughness=0.6)
    shirt = _mat(b, "Baju_HijauDaun" if benar else "Kaus_Terakota",
                 "#1E6B3C" if benar else "#E4572E", roughness=0.7)
    shirt_dark = _mat(b, "Baju_AksenGelap", "#14532D" if benar else "#C2431F", roughness=0.7)
    cream = _mat(b, "Krem_Kertas", "#FFF6E5", roughness=0.8)
    turmeric = _mat(b, "Kunyit", "#FFC531", roughness=0.55)
    terracotta = _mat(b, "Terakota", "#E4572E", roughness=0.65)
    pants = _mat(b, "Celana_CokelatTanah", "#8A5A33", roughness=0.75)
    pants_dark = _mat(b, "Celana_AksenGelap", "#6E4525", roughness=0.75)
    boot = _mat(b, "SepatuBot_HijauPekat", "#14532D", roughness=0.45)
    sole = _mat(b, "Sol_Gelap", "#26312B", roughness=0.8)
    straw = _mat(b, "Caping_Jerami", "#E3B968", roughness=0.85)
    straw_dark = _mat(b, "Caping_AnyamanGelap", "#C79A45", roughness=0.85)
    goggle_frame = _mat(b, "Kacamata_FrameHijau", "#14532D", roughness=0.4)
    goggle_lens = _mat(b, "Kacamata_LensaLangit", "#7FC8E8", roughness=0.12, metallic=0.1, alpha=0.45)
    mask_mat = _mat(b, "Masker_Krem", "#FFFDF4", roughness=0.85)
    mask_line = _mat(b, "Masker_GarisLipatan", "#C9D6C5", roughness=0.85)
    glove = _mat(b, "SarungTangan_Kunyit", "#FFC531", roughness=0.6)
    tank = _mat(b, "Tangki_Kunyit", "#FFC531", roughness=0.4)
    tank_lid = _mat(b, "Tangki_TutupHijau", "#1E6B3C", roughness=0.45)
    strap = _mat(b, "Strap_Terakota", "#E4572E", roughness=0.7)
    hose = _mat(b, "Selang_HijauPekat", "#1E3A2B", roughness=0.7)
    metal = _mat(b, "Tongkat_Logam", "#B9C4C9", roughness=0.3, metallic=0.8)
    brass = _mat(b, "Nozzle_Kuningan", "#D9A441", roughness=0.25, metallic=0.9)
    mist = _mat(b, "Kabut_Semprotan", "#BFE6F5", roughness=0.9, alpha=0.14)
    droplet = _mat(b, "Tetesan_Semprotan", "#7FC8E8", roughness=0.4, alpha=0.55)
    grass = _mat(b, "Alas_Rumput", "#2F9E44", roughness=0.9)
    grass_dark = _mat(b, "Alas_RumputGelap", "#1E6B3C", roughness=0.9)
    soil = _mat(b, "Alas_Tanah", "#8A5A33", roughness=0.95)
    sweat = _mat(b, "Tetes_Keringat", "#7FC8E8", roughness=0.2, alpha=0.85)

    # ==========================================================
    # ALAS FIGURINE: cakram tanah + rumput, rumpun padi, bunga
    # ==========================================================
    b.add_lofted_tube([(0.0, 0.0, 0.0), (0.0, 0.032, 0.0)], [0.47, 0.47], soil, sectors=24)
    b.add_lofted_tube([(0.0, 0.028, 0.0), (0.0, 0.052, 0.0)], [0.45, 0.45], grass, sectors=24)

    tuft_angles = [0.5, 1.15, 1.9, 2.7, 3.5, 4.3, 5.1, 5.8]
    for k, ang in enumerate(tuft_angles):
        tx, tz = 0.37 * math.cos(ang), 0.37 * math.sin(ang)
        for lean in (-0.35, 0.0, 0.35):
            tip = (tx + 0.045 * math.sin(ang + lean), 0.052 + 0.13, tz + 0.045 * math.cos(ang + lean))
            b.add_lofted_tube(
                [(tx, 0.045, tz), ((tx + tip[0]) / 2, 0.115, (tz + tip[2]) / 2), tip],
                [0.017, 0.011, 0.0015],
                grass_dark if k % 2 else grass, sectors=6,
            )
    for k, ang in enumerate([0.85, 2.3, 3.9, 5.45]):
        fx, fz = 0.40 * math.cos(ang), 0.40 * math.sin(ang)
        b.add_capsule_limb((fx, 0.05, fz), (fx, 0.10, fz), 0.006, 0.006, grass_dark, sectors=6)
        b.add_ellipsoid(fx, 0.115, fz, 0.020, 0.020, 0.020,
                        turmeric if k % 2 else cream, rings=8, sectors=10)

    # ==========================================================
    # KAKI PENDEK: celana panjang + bot (benar) / pendek + telanjang (salah)
    # ==========================================================
    for sx in (-1, 1):
        hip = (0.11 * sx, 0.60, 0.0)
        knee = (0.135 * sx, 0.37, 0.02)
        ankle = (0.145 * sx, 0.18, 0.0)
        b.add_capsule_limb(hip, knee, 0.105, 0.088, pants, sectors=11)
        if benar:
            b.add_capsule_limb(knee, ankle, 0.085, 0.072, pants, sectors=11)
            # Sepatu bot hijau pekat: batang, garis kunyit, kaki, sol
            b.add_capsule_limb((0.145 * sx, 0.32, 0.0), (0.145 * sx, 0.11, 0.01),
                               0.088, 0.082, boot, sectors=11)
            b.add_torus((0.145 * sx, 0.285, 0.0), 0.090, 0.090, 0.015, turmeric,
                        axis="y", ring_sectors=24, tube_sectors=8)
            b.add_ellipsoid(0.145 * sx, 0.095, 0.075, 0.088, 0.062, 0.145, boot,
                            rings=12, sectors=11)
            b.add_ellipsoid(0.145 * sx, 0.062, 0.075, 0.092, 0.028, 0.150, sole,
                            rings=8, sectors=11)
        else:
            # Manset celana pendek + betis kulit + kaki telanjang ber-jari
            b.add_torus((0.135 * sx, 0.375, 0.02), 0.092, 0.092, 0.022, pants_dark,
                        axis="y", ring_sectors=24, tube_sectors=8)
            b.add_capsule_limb(knee, ankle, 0.072, 0.058, skin, sectors=12)
            b.add_ellipsoid(0.145 * sx, 0.085, 0.065, 0.075, 0.052, 0.130, skin,
                            rings=10, sectors=12)
            for toe in (-0.038, 0.0, 0.038):
                b.add_ellipsoid(0.145 * sx + toe, 0.070, 0.185, 0.020, 0.018, 0.026,
                                skin, rings=6, sectors=8)

    # ==========================================================
    # BADAN BULAT BERISI + kerah, kancing/kantong, ikat pinggang
    # ==========================================================
    torso_spine = [
        (0.0, 0.50, 0.0), (0.0, 0.62, 0.005), (0.0, 0.78, 0.01),
        (0.0, 0.92, 0.005), (0.0, 1.00, 0.0), (0.0, 1.06, 0.0),
    ]
    torso_radii = [
        (0.195, 0.150), (0.235, 0.175), (0.250, 0.188),
        (0.232, 0.170), (0.198, 0.145), (0.108, 0.098),
    ]
    b.add_lofted_tube(torso_spine, torso_radii, shirt, sectors=18)
    # Bahu bulat
    for sx in (-1, 1):
        b.add_ellipsoid(0.215 * sx, 0.96, 0.0, 0.092, 0.092, 0.092, shirt,
                        rings=12, sectors=11)
    # Kerah kunyit/krem
    b.add_torus((0.0, 1.045, 0.0), 0.108, 0.098, 0.030,
                turmeric if benar else cream, axis="y", ring_sectors=24, tube_sectors=8)
    # Kancing kunyit di dada-perut
    for by, bz in [(0.95, 0.175), (0.85, 0.196), (0.75, 0.202), (0.65, 0.190)]:
        b.add_ellipsoid(0.0, by, bz, 0.024, 0.024, 0.014, turmeric, rings=8, sectors=10)
    # Kantong dada
    b.add_ellipsoid(-0.115, 0.87, 0.150, 0.056, 0.046, 0.022,
                    turmeric if benar else cream, rings=10, sectors=12, rot_x=0.25)
    # Ikat pinggang + gesper
    b.add_torus((0.0, 0.555, 0.002), 0.218, 0.168, 0.028, pants_dark,
                axis="y", ring_sectors=24, tube_sectors=8)
    b.add_box(0.0, 0.555, 0.198, 0.080, 0.056, 0.028, turmeric)

    # ==========================================================
    # LENGAN: kanan memegang tongkat, kiri melambai (pose sama 2 mode)
    # Lengan bawah tertutup kain (benar) vs kulit (salah)
    # ==========================================================
    hand_mat = glove if benar else skin
    forearm_mat = shirt if benar else skin

    # Lengan kanan (+x): bahu -> siku -> pergelangan di tongkat
    r_shoulder, r_elbow, r_wrist = (0.22, 0.95, 0.02), (0.345, 0.74, 0.10), (0.325, 0.58, 0.29)
    b.add_capsule_limb(r_shoulder, r_elbow, 0.082, 0.070, shirt, sectors=11)
    if not benar:  # manset lengan pendek
        b.add_capsule_limb((0.315, 0.80, 0.08), r_elbow, 0.076, 0.074, shirt_dark, sectors=12)
    b.add_capsule_limb(r_elbow, r_wrist, 0.066, 0.056, forearm_mat, sectors=11)
    if benar:  # manset sarung tangan
        b.add_capsule_limb((0.328, 0.615, 0.255), r_wrist, 0.064, 0.062, glove, sectors=12)
    b.add_ellipsoid(0.325, 0.555, 0.345, 0.068, 0.068, 0.072, hand_mat, rings=12, sectors=11)
    b.add_ellipsoid(0.272, 0.585, 0.345, 0.026, 0.026, 0.026, hand_mat, rings=8, sectors=10)

    # Lengan kiri (-x): terangkat melambai, siku menekuk
    l_shoulder, l_elbow, l_wrist = (-0.22, 0.95, 0.0), (-0.365, 1.03, 0.04), (-0.345, 1.25, 0.08)
    b.add_capsule_limb(l_shoulder, l_elbow, 0.082, 0.070, shirt, sectors=11)
    if not benar:
        b.add_capsule_limb((-0.335, 1.015, 0.032), l_elbow, 0.076, 0.074, shirt_dark, sectors=12)
    b.add_capsule_limb(l_elbow, l_wrist, 0.066, 0.056, forearm_mat, sectors=11)
    if benar:
        b.add_capsule_limb((-0.348, 1.205, 0.072), l_wrist, 0.064, 0.062, glove, sectors=12)
    b.add_ellipsoid(-0.34, 1.325, 0.09, 0.070, 0.075, 0.045, hand_mat, rings=12, sectors=11)
    for fx, fy in [(-0.385, 1.415), (-0.34, 1.435), (-0.295, 1.415)]:
        b.add_capsule_limb((fx, 1.375, 0.09), (fx, fy, 0.09), 0.017, 0.015, hand_mat, sectors=8)
    b.add_capsule_limb((-0.278, 1.31, 0.09), (-0.245, 1.35, 0.09), 0.017, 0.015, hand_mat, sectors=8)

    # ==========================================================
    # TANGKI SEMPROT KUNYIT + strap, selang, tongkat, kabut
    # ==========================================================
    b.add_ellipsoid(0.0, 0.83, -0.255, 0.195, 0.265, 0.115, tank, rings=16, sectors=18)
    b.add_capsule_limb((0.0, 1.07, -0.255), (0.0, 1.13, -0.255), 0.062, 0.062, tank_lid, sectors=12)
    b.add_ellipsoid(0.0, 1.145, -0.255, 0.040, 0.028, 0.040, tank_lid, rings=8, sectors=12)
    # Emblem daun di punggung tangki
    b.add_ellipsoid(0.0, 0.86, -0.368, 0.072, 0.095, 0.016, tank_lid, rings=12, sectors=11)
    b.add_capsule_limb((-0.035, 0.795, -0.382), (0.035, 0.925, -0.382), 0.008, 0.008, cream, sectors=6)
    # Strap bahu terakota
    for sx in (-0.125, 0.125):
        strap_pts = eval_bezier(
            (sx, 1.02, -0.20), (sx, 1.11, 0.02), (sx, 0.92, 0.195), (sx, 0.60, 0.185), steps=12)
        b.add_lofted_tube(strap_pts, (0.038, 0.015), strap, sectors=10)

    hose_pts = eval_bezier(
        (0.14, 0.64, -0.24), (0.34, 0.48, -0.08), (0.40, 0.44, 0.16), (0.33, 0.53, 0.30), steps=16)
    b.add_lofted_tube(hose_pts, 0.017, hose, sectors=10)

    # Gagang + tongkat ke depan-bawah + nozzle kuningan
    b.add_capsule_limb((0.33, 0.53, 0.30), (0.335, 0.545, 0.42), 0.022, 0.020, hose, sectors=10)
    lance_end = (0.365, 0.40, 0.80)
    b.add_capsule_limb((0.335, 0.545, 0.42), lance_end, 0.013, 0.011, metal, sectors=10)
    nozzle_end = (0.372, 0.375, 0.855)
    b.add_capsule_limb(lance_end, nozzle_end, 0.024, 0.016, brass, sectors=12)
    # Kabut lembut + tetesan menyebar (deterministik)
    b.add_lofted_tube(
        [nozzle_end, (0.385, 0.315, 0.97), (0.395, 0.25, 1.10)],
        [0.018, 0.070, 0.125], mist, sectors=11, cap_start=False, cap_end=False)
    drops = [
        (0.36, 0.34, 0.93), (0.42, 0.30, 0.98), (0.33, 0.28, 1.00), (0.40, 0.22, 1.06),
        (0.31, 0.24, 1.08), (0.46, 0.27, 1.04), (0.37, 0.18, 1.12), (0.28, 0.31, 1.05),
        (0.44, 0.35, 0.95), (0.35, 0.27, 1.13),
    ]
    for dx, dy, dz in drops:
        b.add_ellipsoid(dx, dy, dz, 0.016, 0.020, 0.016, droplet, rings=6, sectors=8)

    # ==========================================================
    # KEPALA BESAR + WAJAH EKSPRESIF
    # ==========================================================
    b.add_capsule_limb((0.0, 1.02, 0.0), (0.0, 1.12, 0.01), 0.075, 0.070, skin, sectors=12)
    head_c = (0.0, 1.29, 0.01)
    b.add_ellipsoid(*head_c, 0.212, 0.202, 0.192, skin, rings=14, sectors=20)
    for sx in (-1, 1):  # telinga
        b.add_ellipsoid(0.208 * sx, 1.28, 0.01, 0.034, 0.052, 0.032, skin, rings=10, sectors=12)

    # Mata besar: putih + iris + highlight (di balik lensa pada mode benar)
    for sx in (-1, 1):
        b.add_ellipsoid(0.078 * sx, 1.315, 0.158, 0.047, 0.058, 0.032, white, rings=12, sectors=11)
        b.add_ellipsoid(0.078 * sx, 1.310, 0.184, 0.027, 0.036, 0.018, ink, rings=10, sectors=12)
        b.add_ellipsoid(0.078 * sx - 0.010, 1.330, 0.200, 0.009, 0.009, 0.006, white,
                        rings=6, sectors=8)
    # Alis: santai (benar) vs khawatir miring (salah)
    if benar:
        b.add_capsule_limb((-0.118, 1.398, 0.150), (-0.042, 1.410, 0.168), 0.011, 0.010, hair, sectors=8)
        b.add_capsule_limb((0.042, 1.410, 0.168), (0.118, 1.398, 0.150), 0.010, 0.011, hair, sectors=8)
    else:
        b.add_capsule_limb((-0.120, 1.388, 0.148), (-0.040, 1.418, 0.166), 0.011, 0.010, hair, sectors=8)
        b.add_capsule_limb((0.040, 1.418, 0.166), (0.120, 1.388, 0.148), 0.010, 0.011, hair, sectors=8)
    # Pipi merona + hidung
    for sx in (-1, 1):
        b.add_ellipsoid(0.132 * sx, 1.205, 0.140, 0.048, 0.030, 0.022, cheek, rings=10, sectors=12)
    b.add_ellipsoid(0.0, 1.245, 0.192, 0.020, 0.026, 0.020, skin_dark, rings=10, sectors=12)

    if benar:
        # --- Masker krem: badan, garis lipatan, tali ke telinga ---
        b.add_ellipsoid(0.0, 1.195, 0.150, 0.110, 0.064, 0.072, mask_mat, rings=14, sectors=18)
        for fy, fz, fw in [(1.228, 0.205, 0.072), (1.195, 0.220, 0.082), (1.162, 0.205, 0.072)]:
            b.add_capsule_limb((-fw, fy, fz - 0.028), (0.0, fy, fz), 0.006, 0.006, mask_line, sectors=6)
            b.add_capsule_limb((0.0, fy, fz), (fw, fy, fz - 0.028), 0.006, 0.006, mask_line, sectors=6)
        for sx in (-1, 1):
            b.add_capsule_limb((0.098 * sx, 1.185, 0.140), (0.205 * sx, 1.275, 0.030),
                               0.007, 0.007, mask_line, sectors=6)
        # --- Kacamata pelindung besar: frame, lensa, jembatan, tali ---
        for sx in (-1, 1):
            b.add_ellipsoid(0.080 * sx, 1.318, 0.180, 0.056, 0.050, 0.020, goggle_lens,
                            rings=12, sectors=11)
            b.add_torus((0.080 * sx, 1.318, 0.192), 0.064, 0.057, 0.017, goggle_frame,
                        axis="z", ring_sectors=24, tube_sectors=8)
        b.add_capsule_limb((-0.022, 1.330, 0.195), (0.022, 1.330, 0.195), 0.013, 0.013,
                           goggle_frame, sectors=8)
        # Tali melingkari kepala, terbuka di wajah (arc lewat belakang)
        b.add_torus((0.0, 1.325, 0.01), 0.218, 0.198, 0.015, goggle_frame, axis="y",
                    a0=0.72, a1=-2.42, ring_sectors=24, tube_sectors=8)
        # --- Caping lebar: kerucut jerami, ring anyaman, pita terakota ---
        b.add_lofted_tube(
            [(0.0, 1.435, 0.0), (0.0, 1.520, 0.0), (0.0, 1.610, 0.0), (0.0, 1.695, 0.0)],
            [0.345, 0.235, 0.125, 0.018], straw, sectors=24, cap_start=False, cap_end=True)
        for ry, rr in [(1.462, 0.312), (1.535, 0.218), (1.605, 0.130)]:
            b.add_torus((0.0, ry, 0.0), rr, rr, 0.013, straw_dark, axis="y",
                        ring_sectors=24, tube_sectors=8)
        b.add_torus((0.0, 1.640, 0.0), 0.088, 0.088, 0.020, terracotta, axis="y",
                    ring_sectors=24, tube_sectors=8)
        b.add_ellipsoid(0.0, 1.700, 0.0, 0.026, 0.022, 0.026, terracotta, rings=8, sectors=12)
        # Jambul rambut kecil mengintip di bawah caping
        for sx in (-1, 1):
            b.add_ellipsoid(0.185 * sx, 1.375, 0.045, 0.038, 0.055, 0.045, hair,
                            rings=10, sectors=12)
    else:
        # --- Rambut terlihat penuh + poni ---
        b.add_ellipsoid(0.0, 1.375, -0.028, 0.218, 0.150, 0.198, hair, rings=16, sectors=18)
        for hx, hy, hz, hr in [(-0.115, 1.445, 0.115, 0.062), (0.0, 1.470, 0.125, 0.068),
                               (0.115, 1.445, 0.115, 0.062)]:
            b.add_ellipsoid(hx, hy, hz, hr, hr * 0.82, hr, hair, rings=10, sectors=12)
        # Mulut kecil terbuka khawatir + lidah
        b.add_ellipsoid(0.0, 1.150, 0.178, 0.030, 0.038, 0.018, mouth, rings=10, sectors=12)
        b.add_ellipsoid(0.0, 1.132, 0.190, 0.020, 0.014, 0.010, tongue, rings=8, sectors=10)
        # Tetes keringat kepanasan
        b.add_ellipsoid(0.175, 1.415, 0.105, 0.020, 0.032, 0.020, sweat, rings=10, sectors=12)
        b.add_ellipsoid(-0.185, 1.360, 0.085, 0.016, 0.026, 0.016, sweat, rings=8, sectors=10)

    b.export_glb(out_path)
    return b


if __name__ == "__main__":
    import os
    base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "models")
    os.makedirs(base, exist_ok=True)
    generate_petani_model(os.path.join(base, "petani_apd_benar.glb"), mode="benar")
    generate_petani_model(os.path.join(base, "petani_apd_salah.glb"), mode="salah")
