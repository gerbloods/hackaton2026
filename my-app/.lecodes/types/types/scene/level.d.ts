import { Node } from "../gl/Node";
import { type Vec3Like } from "../math/vec";
/** One placement handed to a `build` function (all coordinates local to the group). */
export type LevelSpot = {
    /** 0-based placement index. */
    index: number;
    /** Local position the node will be placed at (before jitter was already applied). */
    position: [number, number, number];
    /** Yaw in degrees the node will face (already resolved from the `yaw` option). */
    yaw: number;
    /** Deterministic per-call random stream (seeded) — use for per-spot variation. */
    rng: () => number;
};
/** What to place: a GLB url (loaded once, cloned per spot), or a builder function. A builder
 *  returning `null` skips that spot (thin a line, punch a gap in a grid). */
export type LevelBuild = string | ((spot: LevelSpot) => Node | null | Promise<Node | null>);
/** Static collision for url builds: 'mesh' = exact triangles, 'convex' = convex hull,
 *  'box' = auto box from the mesh bounds, 'none' (default) = no collider. */
export type LevelCollider = "mesh" | "convex" | "box" | "none";
type PlaceCommon = {
    build: LevelBuild;
    /** Static Shape+Physics attached to url-built nodes (default 'none'). Function builds attach
     *  their own aspects instead. */
    collider?: LevelCollider;
    /** Facing: degrees, 'random', 'face' (forward +Z toward the helper's direction), or 'align'
     *  (the model's X length-axis along the direction — what fence/wall panels want). Each helper
     *  picks its natural default. */
    yaw?: number | "random" | "face" | "align";
    /** Random XZ offset per spot, meters: a radius, or [maxX, maxZ]. */
    jitter?: number | [number, number];
    /** Seed for the deterministic random stream (default 1). */
    seed?: number;
    /** Child name prefix (default: the url's basename, else 'item'). */
    name?: string;
};
export type LevelLineOptions = PlaceCommon & {
    from: Vec3Like;
    to: Vec3Like;
    /** Fixed number of placements (endpoints included when count > 1)… */
    count?: number;
    /** …or a spacing in meters (placements from `from` toward `to`, last one ≤ `to`). */
    step?: number;
};
export type LevelGridOptions = PlaceCommon & {
    /** Grid center (default [0,0,0]). */
    center?: Vec3Like;
    cols: number;
    rows: number;
    /** Cell size in meters: one number or [alongX, alongZ]. */
    spacing: number | [number, number];
};
export type LevelRingOptions = PlaceCommon & {
    /** Ring center (default [0,0,0]). */
    center?: Vec3Like;
    radius: number;
    count: number;
    /** Start angle in degrees (default 0 = +X). */
    start?: number;
    /** Arc to cover in degrees (default 360 = full ring, end exclusive). */
    arc?: number;
    /** 'face' orientation for rings: toward the center ('in', default) or away ('out'). */
    facing?: "in" | "out";
};
export type LevelScatterOptions = PlaceCommon & {
    /** Rectangle center (default [0,0,0]). */
    center?: Vec3Like;
    /** Rectangle extent in meters: [sizeX, sizeZ] or one number for a square. */
    size: number | [number, number];
    count: number;
    /** Minimum distance between any two placements (rejection-sampled; the helper places as many
     *  as fit within the attempt budget and logs when it falls short). */
    minSpacing?: number;
    /** Keep-out circles `{ x, z, r }` (local), or a predicate — return true to REJECT a point. */
    avoid?: {
        x: number;
        z: number;
        r: number;
    }[] | ((x: number, z: number) => boolean);
    /** Y for every placement (default 0 — scatter is planar; vary height in a build fn). */
    y?: number;
};
export type LevelPlaceOptions = PlaceCommon & {
    /** Explicit spots: [x, y, z] or [x, y, z, yawDegrees]. */
    at: (readonly number[])[];
};
/** Procedural level building — see the module header. All helpers return a Promise<Node> group to
 *  return from a `make()` factory (or add to a scene from plain code). */
export declare const Level: {
    line: (opts: LevelLineOptions) => Promise<Node>;
    grid: (opts: LevelGridOptions) => Promise<Node>;
    ring: (opts: LevelRingOptions) => Promise<Node>;
    scatter: (opts: LevelScatterOptions) => Promise<Node>;
    place: (opts: LevelPlaceOptions) => Promise<Node>;
    /** The seeded PRNG the helpers use (mulberry32) — for custom generators that must stay
     *  deterministic alongside them. */
    rng: (seed: number) => (() => number);
};
export {};
