import { type Vec3Like } from "../math/vec";
export type MeshKind = "triangles" | "vertices" | "edges";
/** A geometry file — what `lecodes assets geometry <model.glb>` writes (`<model>.geometry.json`):
 *  one merged, world-space triangle buffer. `Geometry.load(asset('./casing.geometry.json'))`. */
export type GeometryData = {
    format?: "lecodes-geometry";
    version?: number;
    /** xyz per vertex. */
    vertices: ArrayLike<number>;
    /** xyz per vertex (unit length). */
    normals: ArrayLike<number>;
    /** uv per vertex. */
    uv: ArrayLike<number>;
    /** Triangle list, ≤ 65535 vertices addressed. */
    indices: ArrayLike<number>;
};
export declare class Geometry {
    vertices: Float32Array;
    normals: Float32Array;
    indices: Uint16Array;
    uv: Float32Array;
    /** Lightmap UV set (2 floats per vertex, non-overlapping, inside the unit square) — the
     *  `Lightmap` atlas samples a Mesh through it. The box and cylinder builders fill it (their `uv`
     *  tiles per face, which would fold every face onto the same texels); absent = the host reuses
     *  `uv`, which is right for a plane. */
    uv1?: Float32Array;
    /** Per-vertex COLOURS: 4 bytes (r, g, b, a) per vertex, 0..255. A material that declares
     *  `requires: [color]` reads them through `getColor()` — one mesh, many colours, no material per
     *  shade (a debug drawer, a gradient along a curve). Absent = every vertex white, which is what
     *  the built-in materials expect. */
    colors?: Uint8Array;
    constructor(vertices: Float32Array, normals: Float32Array, indices: Uint16Array, uv: Float32Array);
    translate(x: number, y: number, z: number): this;
    scale(x: number, y: number, z: number): this;
    scaleUV(x: number, y: number): this;
    set kind(kind: MeshKind);
    /** A box; `size` (default 1) scales the vertices AND lays the lightmap chart out in proportion to
     *  the faces' areas (a floor's top face gets the texels, not its 1 m side strips). */
    static box(size?: Vec3Like | number): Geometry;
    static sphere(options?: SphereOptions): Geometry;
    static cylinder(options?: CylinderOptions): Geometry;
    /** A capsule along Y, centred at the origin: a cylinder `length` long (between the two cap centres)
     *  with a hemisphere of `radius` on each end — one closed surface, smooth across the seams. */
    static capsule(options?: CapsuleOptions): Geometry;
    static plane(options?: PlaneOptions): Geometry;
    /** A Geometry from a geometry file's contents (`GeometryData` — see `Geometry.load`). The arrays
     *  are copied into typed buffers, so the source object can be dropped. */
    static fromData(data: GeometryData): Geometry;
    /** Load a geometry file: `lecodes assets geometry casing.glb` → `casing.geometry.json` →
     *  `await Geometry.load(asset('./casing.geometry.json'))`. A GLB's triangles as a plain buffer,
     *  for `Particles({ mesh })` debris (shell casings, rubble) and `Mesh.from`.
     *  A `.json` project file is INLINED by the compiler — `asset('./x.json')` is the parsed data, not
     *  a URL — so that form (and `import data from './x.json'`) is read directly, no fetch; a string
     *  (a URL, a non-`.json` asset such as `.geo`) is fetched. */
    static load(source: string | GeometryData): Promise<Geometry>;
}
export type SphereOptions = {
    radius?: number;
    widthSegments?: number;
    heightSegments?: number;
};
export type CapsuleOptions = {
    radius?: number;
    /** Distance between the two cap centres (the straight part); 0 = a sphere. Default 1. */
    length?: number;
    /** Segments around the axis. */
    widthSegments?: number;
    /** Rings per hemisphere (pole to equator). */
    capSegments?: number;
};
export type CylinderOptions = {
    radius?: number;
    radiusTop?: number;
    radiusBottom?: number;
    edges?: number;
    smooth?: boolean;
};
export type PlaneOptions = {
    normal?: Vec3Like;
};
