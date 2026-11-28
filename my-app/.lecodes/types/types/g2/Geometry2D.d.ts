import { type Vec2Like } from "../math/vec";
/** The arrays a {@link Geometry2D} is built from: plain number arrays or typed arrays. */
export type Geometry2DData = {
    /** x,y pairs in the mesh node's local frame (Y up). */
    vertices: ArrayLike<number>;
    /** u,v pairs, one per vertex, 0..1 relative to the mesh's `frame`; v = 0 is the top of the image. */
    uv: ArrayLike<number>;
    /** A triangle list: every three indices one triangle. */
    indices: ArrayLike<number>;
    /** Straight RGBA, 4 bytes (0..255) per vertex, multiplied with the mesh's `color` / `opacity`. */
    colors?: ArrayLike<number>;
    /** 4 bone indices per vertex, into the Skin2D's `bones`. Comes with `weights`. */
    bones?: ArrayLike<number>;
    /** 4 weights per vertex; copied and normalised (each vertex's four sum to 1). Comes with `bones`. */
    weights?: ArrayLike<number>;
};
/** One bone for {@link Geometry2D.autoWeights}: a segment `[from, to]` in the mesh's local (bind) frame,
 *  or a single point (a zero-length segment). */
export type Bone2DSegment = readonly [Vec2Like, Vec2Like] | Vec2Like;
export declare class Geometry2D {
    /** x,y pairs, the node's local frame, Y up. */
    vertices: Float32Array;
    /** u,v pairs, 0..1 relative to the mesh's frame; v = 0 is the top of the image. */
    uv: Float32Array;
    /** A triangle list. */
    indices: Uint16Array;
    /** Straight RGBA per vertex (4 bytes); undefined = white. */
    colors?: Uint8Array;
    /** 4 bone indices per vertex (into Skin2D.bones); with `weights`. */
    bones?: Uint8Array;
    /** 4 weights per vertex; with `bones`. */
    weights?: Float32Array;
    constructor(data: Geometry2DData);
    /** The number of vertices (`vertices.length / 2`). */
    get vertexCount(): number;
    /**
     * A `size` sheet of `segments` = [cols, rows] cells, (cols + 1) × (rows + 1) vertices row by row from
     * the top-left, uv covering 0..1 (the whole frame). `anchor` is where the node's origin sits on the
     * sheet, the Sprite's convention: [0, 0] top-left … [1, 1] bottom-right, default the centre. Cells are
     * what a deformation bends at: a cape wants rows, a tail columns.
     */
    static grid(size: Vec2Like, segments?: Vec2Like, options?: {
        anchor?: Vec2Like;
    }): Geometry2D;
    /**
     * A filled outline, triangulated: either winding, concave outlines, no holes; the triangles come out
     * counter-clockwise. A repeated point (the closing one included) is dropped.
     *
     * Plain (no `spacing`, no `points`): ear clipping of the outline alone — its points are the vertices,
     * n − 2 triangles. Long triangles across the shape: fine for a rigid piece, but a skin bends it badly.
     *
     * `spacing` (local units, > 0) puts vertices INSIDE: the outline is resampled so no side is longer
     * than `spacing` (every corner kept, a long side cut evenly) and a triangular lattice of that pitch
     * fills the inside, kept half a pitch off the outline (no slivers along it). `points` adds your own
     * interior vertices — rows across a joint, say; one outside the outline, on it (within 0.01% of the
     * bounding-box diagonal), or on top of a vertex already there is dropped silently. With either, the
     * triangles are the constrained Delaunay triangulation (the outline's sides kept as edges), and the
     * outline must be simple: one that crosses or touches itself throws.
     *
     * Vertex order — what `bones` / `weights` and `mesh.setVertices` index: the outline's points first
     * (resampled: each corner, then the points cut into the side after it), then the lattice (row by row
     * from the bottom, left to right), then the kept `points` in the order given. At most 65535 in all.
     *
     * uv = each vertex's place in the outline's bounding box (v = 0 at its top), or in `uvBounds` =
     * [minX, minY, maxX, maxY] (local, Y-up) — the picture's rect when the outline was traced on a
     * larger image.
     */
    static polygon(outline: readonly Vec2Like[], options?: {
        spacing?: number;
        points?: readonly Vec2Like[];
        uvBounds?: readonly [number, number, number, number];
    }): Geometry2D;
    /**
     * Weights from bone SEGMENTS — `segments[i]` is bone i (the Skin2D's `bones[i]`) drawn in this
     * geometry's frame at bind: `[from, to]`, or one point. Per vertex: the distance to every segment;
     * the nearest bone weighs 1, any other `(1 - t²)²` with t = (its distance − the nearest's) / `falloff`
     * (0 from t = 1 on — a smooth, compact falloff, flat at the nearest, so the blend has no crease where
     * the nearest bone changes); the 4 largest are kept and normalised. So a vertex as near two bones (at
     * a joint) is split evenly, and the blend band is about `falloff` wide on each side. `falloff` is in
     * local units, default 10% of the geometry's bounding-box diagonal. Writes `bones` / `weights`.
     *
     * `distance` is how far a vertex is from a bone. `"euclidean"` (the default): in a straight line.
     * `"mesh"`: THROUGH the mesh, along its triangle edges, starting from the triangles the segment
     * touches — so a bone does not weigh what is near in a straight line but far along the body (a head
     * lowered to the chest, a leg drawn against the belly, both arms of a U). Use it when parts of one
     * mesh lie close to each other; it needs interior vertices (`polygon(outline, { spacing })`, a grid)
     * to mean anything — an outline-only mesh has its edges across the shape. A vertex no bone reaches
     * through the mesh (an island apart from every bone) is weighed by the straight distances.
     */
    autoWeights(segments: readonly Bone2DSegment[], options?: {
        falloff?: number;
        distance?: "euclidean" | "mesh";
    }): this;
}
