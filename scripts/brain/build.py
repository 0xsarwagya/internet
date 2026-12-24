"""Builds public/brain/brain.bin and lib/brain-regions.json from Brain for Blender.

blender -b --factory-startup -P scripts/brain/build.py -- <folder with the two unpacked archives> <output folder>
"""

import glob
import json
import os
import sys

import bmesh
import bpy
import numpy as np

HEMISPHERE_TRIANGLES = 14000
STRUCTURE_TRIANGLES = {
    "Accumbens-area": 900,
    "Caudate": 1500,
    "Putamen": 1500,
    "Hippocampus": 1600,
    "Cerebellum-Cortex": 5000,
    "Brain-Stem": 1500,
}
WELD_DISTANCE_MM = 1e-2
LARGEST_GAP_EDGES = 60
INT16_MAX = 32767
SIDE_PREFIXES = {"Left": "lh.", "Right": "rh."}


def read_ply(path):
    with open(path) as ply:
        lines = ply.read().splitlines()
    header_end = lines.index("end_header")
    sizes = {line.split()[1]: int(line.split()[2]) for line in lines[:header_end] if line.startswith("element")}
    first_face = header_end + 1 + sizes["vertex"]
    vertices = [tuple(map(float, line.split()[:3])) for line in lines[header_end + 1 : first_face]]
    faces = [tuple(map(int, line.split()[1:4])) for line in lines[first_face : first_face + sizes["face"]]]
    return vertices, faces


def join_parts(parts):
    """One Blender mesh whose material index remembers which part a face came from."""
    vertices, faces, part_of_face = [], [], []
    for part_index, (part_vertices, part_faces) in enumerate(parts):
        offset = len(vertices)
        vertices += part_vertices
        faces += [tuple(index + offset for index in face) for face in part_faces]
        part_of_face += [part_index] * len(part_faces)
    mesh = bpy.data.meshes.new("brain")
    mesh.from_pydata(vertices, [], faces)
    for _ in parts:
        mesh.materials.append(bpy.data.materials.new("part"))
    mesh.polygons.foreach_set("material_index", part_of_face)
    return mesh


def fill_gaps(editable):
    """The atlas leaves out triangles that straddle two regions. Unfilled, they use up the whole triangle budget."""
    gap_edges = [edge for edge in editable.edges if edge.is_boundary]
    if not gap_edges:
        return
    filled = bmesh.ops.holes_fill(editable, edges=gap_edges, sides=LARGEST_GAP_EDGES)["faces"]
    for face in filled:
        neighbours = [other.material_index for edge in face.edges for other in edge.link_faces if other is not face]
        if neighbours:
            face.material_index = max(set(neighbours), key=neighbours.count)
    bmesh.ops.triangulate(editable, faces=filled)
    bmesh.ops.recalc_face_normals(editable, faces=editable.faces)


def weld(mesh):
    editable = bmesh.new()
    editable.from_mesh(mesh)
    bmesh.ops.remove_doubles(editable, verts=editable.verts, dist=WELD_DISTANCE_MM)
    fill_gaps(editable)
    editable.to_mesh(mesh)
    editable.free()


def simplify(paths, max_triangles):
    mesh = join_parts([read_ply(path) for path in paths])
    weld(mesh)
    holder = bpy.data.objects.new("brain", mesh)
    bpy.context.scene.collection.objects.link(holder)
    decimate = holder.modifiers.new("decimate", "DECIMATE")
    decimate.ratio = min(1, max_triangles / len(mesh.polygons))
    decimate.use_collapse_triangulate = True
    result = holder.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    result.calc_loop_triangles()
    vertices = np.array([vertex.co[:] for vertex in result.vertices])
    triangles = np.array([triangle.vertices[:] for triangle in result.loop_triangles])
    part_of_triangle = np.array([triangle.material_index for triangle in result.loop_triangles])
    return vertices, triangles, part_of_triangle


def cortex_groups(source):
    for side in ("lh", "rh"):
        paths = sorted(glob.glob(f"{source}/pial_DK_ply/{side}.pial.DK.*.ply"))
        names = [f"{side}.{os.path.basename(path).split('.')[3]}" for path in paths]
        yield names, simplify(paths, HEMISPHERE_TRIANGLES)


def structure_groups(source):
    for structure, max_triangles in STRUCTURE_TRIANGLES.items():
        for path in sorted(glob.glob(f"{source}/subcortical_ply/*{structure}.ply")):
            side = os.path.basename(path).split("-")[0]
            yield [SIDE_PREFIXES.get(side, "") + structure], simplify([path], max_triangles)


def to_screen_axes(vertices):
    """From right, front, up to right, up, back."""
    return np.stack([vertices[:, 0], vertices[:, 2], -vertices[:, 1]], 1)


def collect(groups):
    all_vertices, all_triangles, regions = [], [], []
    vertex_offset = index_offset = 0
    for names, (vertices, triangles, part_of_triangle) in groups:
        vertices = to_screen_axes(vertices)
        for part_index, name in enumerate(names):
            part = triangles[part_of_triangle == part_index]
            center = vertices[np.unique(part)].mean(0)
            regions.append({"name": name, "start": index_offset, "count": part.size, "center": center})
            all_triangles.append(part + vertex_offset)
            index_offset += part.size
        all_vertices.append(vertices)
        vertex_offset += len(vertices)
    return np.concatenate(all_vertices), np.concatenate(all_triangles), regions


def write(output, vertices, triangles, regions):
    assert len(vertices) <= np.iinfo(np.uint16).max
    lowest, highest = vertices.min(0), vertices.max(0)
    middle, half_size = (lowest + highest) / 2, (highest - lowest).max() / 2
    positions = np.round((vertices - middle) / half_size * INT16_MAX).astype("<i2").tobytes()
    padding = b"\0" * (-len(positions) % 4)
    with open(f"{output}/brain.bin", "wb") as binary:
        binary.write(positions + padding + triangles.astype("<u2").tobytes())
    for region in regions:
        region["center"] = [round(float(value), 3) for value in (region["center"] - middle) / half_size]
    rows = ",\n".join("    " + json.dumps(region) for region in regions)
    counts = f'  "vertexCount": {len(vertices)},\n  "indexCount": {triangles.size},\n'
    with open(f"{output}/brain-regions.json", "w") as atlas:
        atlas.write(f'{{\n{counts}  "regions": [\n{rows}\n  ]\n}}\n')


source_folder, output_folder = sys.argv[sys.argv.index("--") + 1 :]
write(output_folder, *collect([*cortex_groups(source_folder), *structure_groups(source_folder)]))
