"""
Generates a low-poly 3D model (.glb) of a farmer wearing full APD (PPE):
- Yellow Hazmat / Wearpack suit
- Protective Hood
- Safety Goggles (Kacamata Pelindung)
- Chemical Respirator / Mask (Masker/Respirator)
- Chemical-resistant Nitrile Gloves (Sarung Tangan)
- Heavy Rubber Boots (Sepatu Boot)
- Blue Agricultural Backpack Sprayer with Spray Lance & Hose
"""
import json
import struct
import math

class GlbBuilder:
    def __init__(self):
        self.vertices = []     # List of (x, y, z)
        self.normals = []      # List of (nx, ny, nz)
        self.indices = []      # List of (i0, i1, i2)
        self.materials = []    # List of glTF material dicts
        self.primitives = []   # List of {material_idx, index_offset, index_count}
        
    def add_material(self, name, r, g, b, roughness=0.6, metallic=0.1, alpha=1.0):
        mat = {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": [r, g, b, alpha],
                "roughnessFactor": roughness,
                "metallicFactor": metallic
            }
        }
        self.materials.append(mat)
        return len(self.materials) - 1

    def add_box(self, cx, cy, cz, sx, sy, sz, mat_idx):
        start_idx = len(self.indices)
        v_offset = len(self.vertices)
        
        hx, hy, hz = sx / 2.0, sy / 2.0, sz / 2.0
        
        # 6 faces of a cube with proper normals
        faces = [
            # (+Z, Front)
            ([ (cx-hx, cy-hy, cz+hz), (cx+hx, cy-hy, cz+hz), (cx+hx, cy+hy, cz+hz), (cx-hx, cy+hy, cz+hz) ], (0, 0, 1)),
            # (-Z, Back)
            ([ (cx+hx, cy-hy, cz-hz), (cx-hx, cy-hy, cz-hz), (cx-hx, cy+hy, cz-hz), (cx+hx, cy+hy, cz-hz) ], (0, 0, -1)),
            # (+Y, Top)
            ([ (cx-hx, cy+hy, cz+hz), (cx+hx, cy+hy, cz+hz), (cx+hx, cy+hy, cz-hz), (cx-hx, cy+hy, cz-hz) ], (0, 1, 0)),
            # (-Y, Bottom)
            ([ (cx-hx, cy-hy, cz-hz), (cx+hx, cy-hy, cz-hz), (cx+hx, cy-hy, cz+hz), (cx-hx, cy-hy, cz+hz) ], (0, -1, 0)),
            # (+X, Right)
            ([ (cx+hx, cy-hy, cz+hz), (cx+hx, cy-hy, cz-hz), (cx+hx, cy+hy, cz-hz), (cx+hx, cy+hy, cz+hz) ], (1, 0, 0)),
            # (-X, Left)
            ([ (cx-hx, cy-hy, cz-hz), (cx-hx, cy-hy, cz+hz), (cx-hx, cy+hy, cz+hz), (cx-hx, cy+hy, cz-hz) ], (-1, 0, 0))
        ]
        
        for face_verts, norm in faces:
            base = len(self.vertices)
            for v in face_verts:
                self.vertices.append(v)
                self.normals.append(norm)
            self.indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])
            
        count = len(self.indices) - start_idx
        self.primitives.append({
            "material": mat_idx,
            "index_start": start_idx,
            "index_count": count
        })

    def add_cylinder(self, cx, cy, cz, radius, height, mat_idx, segments=12):
        start_idx = len(self.indices)
        hh = height / 2.0
        
        # Side faces
        for i in range(segments):
            angle1 = (i / segments) * 2.0 * math.pi
            angle2 = ((i + 1) / segments) * 2.0 * math.pi
            
            x1, z1 = radius * math.cos(angle1), radius * math.sin(angle1)
            x2, z2 = radius * math.cos(angle2), radius * math.sin(angle2)
            
            n1 = (math.cos(angle1), 0, math.sin(angle1))
            n2 = (math.cos(angle2), 0, math.sin(angle2))
            
            base = len(self.vertices)
            self.vertices.append((cx + x1, cy - hh, cz + z1))
            self.normals.append(n1)
            
            self.vertices.append((cx + x2, cy - hh, cz + z2))
            self.normals.append(n2)
            
            self.vertices.append((cx + x2, cy + hh, cz + z2))
            self.normals.append(n2)
            
            self.vertices.append((cx + x1, cy + hh, cz + z1))
            self.normals.append(n1)
            
            self.indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])

        # Top cap
        top_center_idx = len(self.vertices)
        self.vertices.append((cx, cy + hh, cz))
        self.normals.append((0, 1, 0))
        for i in range(segments):
            angle = (i / segments) * 2.0 * math.pi
            self.vertices.append((cx + radius * math.cos(angle), cy + hh, cz + radius * math.sin(angle)))
            self.normals.append((0, 1, 0))
            
        for i in range(segments):
            v1 = top_center_idx + 1 + i
            v2 = top_center_idx + 1 + ((i + 1) % segments)
            self.indices.extend([top_center_idx, v1, v2])

        # Bottom cap
        bot_center_idx = len(self.vertices)
        self.vertices.append((cx, cy - hh, cz))
        self.normals.append((0, -1, 0))
        for i in range(segments):
            angle = (i / segments) * 2.0 * math.pi
            self.vertices.append((cx + radius * math.cos(angle), cy - hh, cz + radius * math.sin(angle)))
            self.normals.append((0, -1, 0))
            
        for i in range(segments):
            v1 = bot_center_idx + 1 + i
            v2 = bot_center_idx + 1 + ((i + 1) % segments)
            self.indices.extend([bot_center_idx, v2, v1])

        count = len(self.indices) - start_idx
        self.primitives.append({
            "material": mat_idx,
            "index_start": start_idx,
            "index_count": count
        })

    def export_glb(self, filepath):
        # Merge primitives sharing same material
        merged_prims = {}
        for p in self.primitives:
            m = p["material"]
            if m not in merged_prims:
                merged_prims[m] = []
            merged_prims[m].extend(self.indices[p["index_start"]: p["index_start"] + p["index_count"]])

        # Calculate bounding boxes
        min_pos = [min(v[i] for v in self.vertices) for i in range(3)]
        max_pos = [max(v[i] for v in self.vertices) for i in range(3)]

        # Pack binary buffer
        # Buffer layout:
        # 1. Vertices (float32 x 3)
        # 2. Normals (float32 x 3)
        # 3. Indices for each material primitive (uint16)
        
        pos_bytes = bytearray()
        for v in self.vertices:
            pos_bytes.extend(struct.pack("<3f", *v))
            
        norm_bytes = bytearray()
        for n in self.normals:
            norm_bytes.extend(struct.pack("<3f", *n))

        index_bytes_list = []
        gltf_primitives = []
        
        bin_data = bytearray()
        bin_data.extend(pos_bytes)
        norm_offset = len(bin_data)
        bin_data.extend(norm_bytes)
        
        # Pad to 4 bytes
        while len(bin_data) % 4 != 0:
            bin_data.append(0)

        buffer_views = [
            # 0: Positions
            {
                "buffer": 0,
                "byteOffset": 0,
                "byteLength": len(pos_bytes),
                "target": 34962 # ARRAY_BUFFER
            },
            # 1: Normals
            {
                "buffer": 0,
                "byteOffset": norm_offset,
                "byteLength": len(norm_bytes),
                "target": 34962 # ARRAY_BUFFER
            }
        ]

        accessors = [
            # 0: Position accessor
            {
                "bufferView": 0,
                "byteOffset": 0,
                "componentType": 5126, # FLOAT
                "count": len(self.vertices),
                "type": "VEC3",
                "max": max_pos,
                "min": min_pos
            },
            # 1: Normal accessor
            {
                "bufferView": 1,
                "byteOffset": 0,
                "componentType": 5126, # FLOAT
                "count": len(self.normals),
                "type": "VEC3"
            }
        ]

        for mat_id, idx_list in merged_prims.items():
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
                "target": 34963 # ELEMENT_ARRAY_BUFFER
            })
            
            acc_idx = len(accessors)
            accessors.append({
                "bufferView": bv_idx,
                "byteOffset": 0,
                "componentType": 5123, # UNSIGNED_SHORT
                "count": len(idx_list),
                "type": "SCALAR",
                "max": [max(idx_list)],
                "min": [min(idx_list)]
            })
            
            gltf_primitives.append({
                "attributes": {
                    "POSITION": 0,
                    "NORMAL": 1
                },
                "indices": acc_idx,
                "material": mat_id
            })

        while len(bin_data) % 4 != 0:
            bin_data.append(0)

        gltf = {
            "asset": {
                "version": "2.0",
                "generator": "AgriSafe AR 3D Generator"
            },
            "scene": 0,
            "scenes": [{"nodes": [0]}],
            "nodes": [{
                "name": "PetaniAPD",
                "mesh": 0
            }],
            "meshes": [{
                "name": "FarmerMesh",
                "primitives": gltf_primitives
            }],
            "materials": self.materials,
            "accessors": accessors,
            "bufferViews": buffer_views,
            "buffers": [{
                "byteLength": len(bin_data)
            }]
        }

        json_bytes = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
        while len(json_bytes) % 4 != 0:
            json_bytes += b' '

        glb_len = 12 + 8 + len(json_bytes) + 8 + len(bin_data)
        
        # Write GLB file
        with open(filepath, "wb") as f:
            # GLB Header
            f.write(struct.pack("<4sII", b"glTF", 2, glb_len))
            # Chunk 0: JSON
            f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
            f.write(json_bytes)
            # Chunk 1: BIN
            f.write(struct.pack("<II", len(bin_data), 0x004E4942))
            f.write(bin_data)
            
        print(f"Successfully generated GLB: {filepath} ({glb_len} bytes)")


def generate_petani_model(out_path):
    builder = GlbBuilder()
    
    # Define Materials
    # APD Yellow Hazmat suit
    mat_yellow = builder.add_material("APD_Yellow", 0.96, 0.77, 0.08, roughness=0.4, metallic=0.05)
    # APD Boots (Black heavy rubber)
    mat_boots = builder.add_material("APD_Boots", 0.12, 0.12, 0.14, roughness=0.3, metallic=0.1)
    # Nitrile Gloves (Chemical blue)
    mat_gloves = builder.add_material("APD_Gloves", 0.08, 0.45, 0.78, roughness=0.3, metallic=0.1)
    # Respirator / Mask (Gray/White silicone with dual filters)
    mat_respirator = builder.add_material("APD_Respirator", 0.85, 0.86, 0.88, roughness=0.5, metallic=0.2)
    mat_filter = builder.add_material("APD_RespiratorFilter", 0.25, 0.25, 0.28, roughness=0.6, metallic=0.3)
    # Goggles (Dark gray frame + Cyan transparent-feel lens)
    mat_goggle_frame = builder.add_material("Goggle_Frame", 0.15, 0.15, 0.18, roughness=0.3, metallic=0.2)
    mat_goggle_lens = builder.add_material("Goggle_Lens", 0.4, 0.8, 0.95, roughness=0.1, metallic=0.9)
    # Sprayer Backpack Tank (Cyan/Blue Tank + Yellow lid)
    mat_tank = builder.add_material("Sprayer_Tank", 0.05, 0.55, 0.85, roughness=0.3, metallic=0.1)
    mat_tank_lid = builder.add_material("Sprayer_Lid", 0.95, 0.25, 0.15, roughness=0.5, metallic=0.1)
    # Straps and metal wand
    mat_strap = builder.add_material("Sprayer_Strap", 0.18, 0.18, 0.2, roughness=0.8, metallic=0.0)
    mat_metal = builder.add_material("Sprayer_Wand", 0.7, 0.72, 0.75, roughness=0.2, metallic=0.8)
    # Brass nozzle
    mat_brass = builder.add_material("Sprayer_Nozzle", 0.88, 0.75, 0.25, roughness=0.2, metallic=0.9)

    # 1. BOOTS (Sepatu Boot Karet K3)
    # Left boot
    builder.add_box(-0.16, 0.12, 0.04, 0.14, 0.24, 0.22, mat_boots)
    builder.add_box(-0.16, 0.04, 0.12, 0.14, 0.08, 0.14, mat_boots) # toe tip
    # Right boot
    builder.add_box(0.16, 0.12, 0.04, 0.14, 0.24, 0.22, mat_boots)
    builder.add_box(0.16, 0.04, 0.12, 0.14, 0.08, 0.14, mat_boots) # toe tip

    # 2. LEGS & PANTS (Wearpack K3)
    # Left leg
    builder.add_cylinder(-0.16, 0.50, 0.0, 0.09, 0.55, mat_yellow)
    # Right leg
    builder.add_cylinder(0.16, 0.50, 0.0, 0.09, 0.55, mat_yellow)

    # 3. TORSO (Baju Hazmat / Wearpack Tahan Air)
    # Pelvis
    builder.add_box(0.0, 0.80, 0.0, 0.44, 0.18, 0.26, mat_yellow)
    # Chest & Upper body
    builder.add_box(0.0, 1.05, 0.0, 0.48, 0.36, 0.28, mat_yellow)
    # Zipper storm flap
    builder.add_box(0.0, 1.05, 0.145, 0.05, 0.36, 0.02, mat_yellow)

    # 4. HEAD & HOOD (Kapuchon / Penutup Kepala)
    # Neck
    builder.add_cylinder(0.0, 1.28, 0.0, 0.08, 0.12, mat_yellow)
    # Head with hood
    builder.add_box(0.0, 1.45, -0.02, 0.26, 0.28, 0.26, mat_yellow)

    # 5. SAFETY GOGGLES (Kacamata Pelindung K3)
    # Goggle frame
    builder.add_box(0.0, 1.48, 0.13, 0.24, 0.09, 0.05, mat_goggle_frame)
    # Goggle glass lens
    builder.add_box(-0.06, 1.48, 0.155, 0.09, 0.06, 0.02, mat_goggle_lens)
    builder.add_box(0.06, 1.48, 0.155, 0.09, 0.06, 0.02, mat_goggle_lens)
    # Goggle strap around head
    builder.add_box(0.0, 1.48, -0.03, 0.27, 0.04, 0.27, mat_goggle_frame)

    # 6. RESPIRATOR / MASKER KIMIA (Masker Respirator Ganda)
    # Nose & mouth cup
    builder.add_box(0.0, 1.37, 0.14, 0.14, 0.11, 0.08, mat_respirator)
    # Left cartridge filter
    builder.add_cylinder(-0.08, 1.36, 0.15, 0.04, 0.05, mat_filter)
    # Right cartridge filter
    builder.add_cylinder(0.08, 1.36, 0.15, 0.04, 0.05, mat_filter)

    # 7. ARMS & GLOVES (Sarung Tangan Karet Nitril)
    # Left shoulder / arm (holding sprayer hose/trigger)
    builder.add_cylinder(-0.30, 1.10, 0.02, 0.07, 0.30, mat_yellow)
    builder.add_cylinder(-0.31, 0.88, 0.10, 0.065, 0.24, mat_yellow)
    # Left glove (holding trigger)
    builder.add_box(-0.31, 0.74, 0.20, 0.08, 0.12, 0.08, mat_gloves)

    # Right arm (extended holding spray wand)
    builder.add_cylinder(0.30, 1.10, 0.02, 0.07, 0.30, mat_yellow)
    builder.add_cylinder(0.32, 0.90, 0.15, 0.065, 0.25, mat_yellow)
    # Right glove
    builder.add_box(0.32, 0.76, 0.28, 0.08, 0.12, 0.08, mat_gloves)

    # 8. BACKPACK SPRAYER (Tangki Semprot Pestisida & Nozel)
    # Blue chemical tank
    builder.add_box(0.0, 1.05, -0.22, 0.38, 0.44, 0.18, mat_tank)
    # Tank lid on top
    builder.add_cylinder(0.0, 1.28, -0.22, 0.08, 0.04, mat_tank_lid)
    # Tank straps over shoulders
    builder.add_box(-0.16, 1.10, 0.0, 0.05, 0.32, 0.32, mat_strap)
    builder.add_box(0.16, 1.10, 0.0, 0.05, 0.32, 0.32, mat_strap)
    
    # Spray wand / lance (Metal rod)
    builder.add_cylinder(0.32, 0.75, 0.55, 0.015, 0.65, mat_metal)
    # Brass spray tip / cone nozzle
    builder.add_cylinder(0.32, 0.75, 0.88, 0.03, 0.04, mat_brass)

    # Export
    builder.export_glb(out_path)

if __name__ == "__main__":
    generate_petani_model("C:/Users/Admin/.gemini/antigravity/scratch/Agrisafe/assets/models/petani_apd.glb")
