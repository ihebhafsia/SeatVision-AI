import json
import math
import struct
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "apps" / "web" / "public" / "assets" / "stadium" / "bernabeu-2024-v1.glb"

MATERIALS = [
    {"name": "turf", "baseColorFactor": [0.12, 0.48, 0.20, 1.0]},
    {"name": "pitch-marking", "baseColorFactor": [0.94, 0.96, 0.92, 1.0]},
    {"name": "concrete", "baseColorFactor": [0.38, 0.42, 0.48, 1.0]},
    {"name": "seat-east-west", "baseColorFactor": [0.15, 0.35, 0.66, 1.0]},
    {"name": "seat-north", "baseColorFactor": [0.55, 0.19, 0.72, 1.0]},
    {"name": "seat-south", "baseColorFactor": [0.72, 0.19, 0.32, 1.0]},
    {"name": "obstruction", "baseColorFactor": [0.06, 0.08, 0.12, 1.0]},
    {"name": "roof", "baseColorFactor": [0.20, 0.23, 0.28, 1.0]},
]


def vec3(x, y, z):
    return (float(x), float(y), float(z))


def add_box(meshes, min_xyz, max_xyz, material):
    x0, y0, z0 = min_xyz
    x1, y1, z1 = max_xyz
    vertices = [
        vec3(x0, y0, z0), vec3(x1, y0, z0),
        vec3(x1, y1, z0), vec3(x0, y1, z0),
        vec3(x0, y0, z1), vec3(x1, y0, z1),
        vec3(x1, y1, z1), vec3(x0, y1, z1),
    ]
    triangles = [
        0, 2, 1, 0, 3, 2,
        4, 5, 6, 4, 6, 7,
        0, 1, 5, 0, 5, 4,
        3, 7, 6, 3, 6, 2,
        0, 4, 7, 0, 7, 3,
        1, 2, 6, 1, 6, 5,
    ]
    meshes.setdefault(material, {"vertices": [], "indices": []})
    primitive = meshes[material]
    base = len(primitive["vertices"]) // 3
    primitive["vertices"].extend(value for vertex in vertices for value in vertex)
    primitive["indices"].extend(index + base for index in triangles)


def add_annular_ellipse(meshes, y0, y1, outer_x, outer_z, inner_x, inner_z, segments, material):
    vertices = []
    indices = []
    for i in range(segments):
        angle0 = 2 * math.pi * i / segments
        angle1 = 2 * math.pi * (i + 1) / segments
        for angle, outer in ((angle0, True), (angle1, True)):
            pass

        outer0 = (outer_x * math.cos(angle0), z_outer := outer_z * math.sin(angle0))
        outer1 = (outer_x * math.cos(angle1), outer_z * math.sin(angle1))
        inner0 = (inner_x * math.cos(angle0), inner_z * math.sin(angle0))
        inner1 = (inner_x * math.cos(angle1), inner_z * math.sin(angle1))

        base = len(vertices) // 3
        vertices.extend([
            outer0[0], y0, outer0[1],
            outer1[0], y0, outer1[1],
            outer0[0], y1, outer0[1],
            outer1[0], y1, outer1[1],
            inner0[0], y0, inner0[1],
            inner1[0], y0, inner1[1],
            inner0[0], y1, inner0[1],
            inner1[0], y1, inner1[1],
        ])
        indices.extend([
            base, base + 4, base + 5,
            base, base + 5, base + 1,
            base + 2, base + 3, base + 7,
            base + 2, base + 7, base + 6,
            base, base + 1, base + 3,
            base, base + 3, base + 2,
            base + 4, base + 6, base + 7,
            base + 4, base + 7, base + 5,
        ])

    primitive = meshes.setdefault(material, {"vertices": [], "indices": []})
    base = len(primitive["vertices"]) // 3
    primitive["vertices"].extend(vertices)
    primitive["indices"].extend(index + base for index in indices)


meshes = {}

# Turf and pitch markings.
add_box(meshes, (-52.5, -0.12, -34.0), (52.5, 0.0, 34.0), "turf")
add_box(meshes, (-0.09, 0.012, -34.0), (0.09, 0.02, 34.0), "pitch-marking")
add_box(meshes, (-52.5, 0.012, -34.0), (52.5, 0.02, -33.82), "pitch-marking")
add_box(meshes, (-52.5, 0.012, 33.82), (52.5, 0.02, 34.0), "pitch-marking")

# Simplified perimeter stands and tier bands.
tier_heights = [2.5, 9.2, 14.5, 21.0, 28.5, 36.0]
tier_depth = 6.0
for tier_index, tier_y in enumerate(tier_heights):
    tier_top = tier_y + (5.2 if tier_index == 0 else 6.5)
    tier_width = 7.0
    add_box(meshes, (52.5 + tier_index * tier_depth, tier_y - 1.0, -34.0),
            (52.5 + tier_width + tier_index * tier_depth, tier_top, 34.0), "seat-north")
    add_box(meshes, (-52.5 - tier_width - tier_index * tier_depth, tier_y - 1.0, -34.0),
            (-52.5 - tier_index * tier_depth, tier_top, 34.0), "seat-south")
    add_box(meshes, (-52.5, tier_y - 1.0, 34.0 + tier_index * tier_depth),
            (52.5, tier_top, 34.0 + tier_width + tier_index * tier_depth), "seat-east-west")
    add_box(meshes, (-52.5, tier_y - 1.0, -34.0 - tier_width - tier_index * tier_depth),
            (52.5, tier_top, -34.0 - tier_index * tier_depth), "seat-east-west")

# Four perimeter concrete vomitoria and LED boards.
add_box(meshes, (51.8, 0.0, -34.0), (53.0, 1.1, 34.0), "concrete")
add_box(meshes, (-53.0, 0.0, -34.0), (-51.8, 1.1, 34.0), "concrete")
add_box(meshes, (-52.5, 0.0, 33.8), (52.5, 1.1, 34.8), "concrete")
add_box(meshes, (-52.5, 0.0, -34.8), (52.5, 1.1, -33.8), "concrete")

add_box(meshes, (53.1, 0.9, -34.0), (53.5, 1.2, 34.0), "obstruction")
add_box(meshes, (-53.5, 0.9, -34.0), (-53.1, 1.2, 34.0), "obstruction")
add_box(meshes, (-52.5, 0.9, 34.9), (52.5, 1.2, 35.3), "obstruction")
add_box(meshes, (-52.5, 0.9, -35.3), (52.5, 1.2, -34.9), "obstruction")

# Retractable roof and 360-degree halo ring.
add_annular_ellipse(meshes, 44.2, 45.2, 91.0, 74.0, 82.0, 65.0, 64, "roof")
add_annular_ellipse(meshes, 40.8, 42.2, 67.0, 48.0, 64.5, 45.5, 64, "obstruction")


def create_accessor(buffer_views, data, target, component_type, type_name, count, min_values=None, max_values=None):
    start = len(BIN)
    buffer_views.append({
        "buffer": 0,
        "byteOffset": start,
        "byteLength": len(data),
        "target": target,
    })
    return {
        "bufferView": len(buffer_views) - 1,
        "componentType": component_type,
        "count": count,
        "type": type_name,
        "min": min_values,
        "max": max_values,
    }


accessors = []
primitives = []
buffer_views = []
BIN = bytearray()

for material_name in (name["name"] for name in MATERIALS):
    primitive = meshes.get(material_name)
    if not primitive:
        continue

    vertices = primitive["vertices"]
    indices = primitive["indices"]

    position_data = bytearray()
    for vertex in vertices:
        position_data.extend(struct.pack("<f", vertex))

    while len(position_data) % 4:
        position_data.append(0)
    position_offset = len(BIN)
    BIN.extend(position_data)
    position_view = len(buffer_views)
    buffer_views.append({
        "buffer": 0,
        "byteOffset": position_offset,
        "byteLength": len(position_data),
        "target": 34962,
    })

    position_values = [vertices[i:i + 3] for i in range(0, len(vertices), 3)]
    mins = [min(values) for values in zip(*position_values)]
    maxs = [max(values) for values in zip(*position_values)]
    position_accessor = len(accessors)
    accessors.append({
        "bufferView": position_view,
        "componentType": 5126,
        "count": len(position_values),
        "type": "VEC3",
        "min": mins,
        "max": maxs,
    })

    index_data = bytearray()
    for index in indices:
        index_data.extend(struct.pack("<I", index))
    index_offset = len(BIN)
    BIN.extend(index_data)
    index_view = len(buffer_views)
    buffer_views.append({
        "buffer": 0,
        "byteOffset": index_offset,
        "byteLength": len(index_data),
        "target": 34963,
    })
    index_accessor = len(accessors)
    accessors.append({
        "bufferView": index_view,
        "componentType": 5125,
        "count": len(indices),
        "type": "SCALAR",
    })

    material_index = next(index for index, name in enumerate(MATERIALS) if name["name"] == material_name)
    primitives.append({
        "attributes": {"POSITION": position_accessor},
        "indices": index_accessor,
        "material": material_index,
        "mode": 4,
    })

gltf_materials = [
    {
        "name": material["name"],
        "pbrMetallicRoughness": {
            "baseColorFactor": material["baseColorFactor"],
            "metallicFactor": 0.0,
            "roughnessFactor": 0.82,
        },
    }
    for material in MATERIALS
]

gltf = {
    "asset": {
        "version": "2.0",
        "generator": "SeatVision AI procedural stadium generator",
        "copyright": "CC0-1.0 - original procedural geometry",
    },
    "scene": 0,
    "scenes": [{"nodes": [0]}],
    "nodes": [{"name": "Bernabeu_2024_Simplified_Demo", "mesh": 0}],
    "meshes": [{"name": "Bernabeu_2024_Simplified_Demo", "primitives": primitives}],
    "materials": gltf_materials,
    "buffers": [{"byteLength": len(BIN)}],
    "bufferViews": buffer_views,
    "accessors": accessors,
}

json_chunk = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
json_chunk += b" " * ((4 - len(json_chunk) % 4) % 4)
bin_chunk = bytes(BIN)
bin_chunk += b"\0" * ((4 - len(bin_chunk) % 4) % 4)

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with OUTPUT.open("wb") as glb:
    glb.write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(json_chunk) + 8 + len(bin_chunk)))
    glb.write(struct.pack("<I4s", len(json_chunk), b"JSON"))
    glb.write(json_chunk)
    glb.write(struct.pack("<I4s", len(bin_chunk), b"BIN\x00"))
    glb.write(bin_chunk)

print(f"Generated {OUTPUT}")
print(f"Size: {OUTPUT.stat().st_size} bytes")
