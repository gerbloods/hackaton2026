import { System } from "../../core/Aspect";
import { Vec3, type Vec3Like } from "../../math/vec";
import type { Node } from "../Node";
import type { Scene } from "../Scene";
export declare const NAV_AGENT: {
    readonly RADIUS: 0;
    readonly HEIGHT: 1;
    readonly MAX_SPEED: 2;
    readonly MAX_ACCELERATION: 3;
    readonly COLLISION_QUERY_RANGE: 4;
    readonly PATH_OPTIMIZATION_RANGE: 5;
    readonly SEPARATION_WEIGHT: 6;
    readonly AVOIDANCE: 7;
    readonly INCLUDE_FLAGS: 8;
    readonly EXCLUDE_FLAGS: 9;
    readonly ANTICIPATE_TURNS: 10;
    readonly OPTIMIZE_VIS: 11;
    readonly OPTIMIZE_TOPO: 12;
    readonly COUNT: 13;
};
export declare const NAV_READ: {
    readonly POS_X: 0;
    readonly POS_Y: 1;
    readonly POS_Z: 2;
    readonly VEL_X: 3;
    readonly VEL_Y: 4;
    readonly VEL_Z: 5;
    readonly DVEL_X: 6;
    readonly DVEL_Y: 7;
    readonly DVEL_Z: 8;
    readonly STATE: 9;
    readonly TARGET_STATE: 10;
    readonly REMAINING: 11;
    readonly PARTIAL: 12;
    readonly STRIDE: 13;
};
/** The agent size a navmesh is built for (and the crowd's defaults). */
export type NavAgentSize = {
    /** metres — polygons are eroded by it. Default 0.4 */
    radius?: number;
    /** metres. Default 1.8 */
    height?: number;
    /** the highest step walked over, metres. Default 0.4 */
    climb?: number;
    /** the steepest walkable slope, degrees. Default 50 */
    slope?: number;
};
export type NavMeshLoadOptions = {
    /** `asset('./assets/nav/<scene>.navmesh')` — what `lecodes navmesh bake` writes. */
    data: string;
    /** The agent size the bake uses (the file records it; the crowd reads it back). */
    agent?: NavAgentSize;
    /** Named areas → traversal cost (1 = plain ground). Ids are assigned in this order (1..15); the
     *  bake stores the names, queries and agents refer to them (`include` / `exclude`, `cost`). */
    areas?: Record<string, number>;
};
/** The file header `lecodes navmesh bake` wrote. */
export type NavMeshInfo = {
    version: number;
    agent: {
        radius: number;
        height: number;
        climb: number;
        slope: number;
    };
    cell: number;
    cellHeight: number;
    tileSize: number;
    bounds: [[number, number, number], [number, number, number]];
    stats: {
        tiles: number;
        polys: number;
        verts: number;
        triangles: number;
        volumes: number;
        links: number;
    };
    meta: {
        scene?: string;
        areas?: Record<string, number>;
        costs?: Record<string, number>;
        [k: string]: unknown;
    } | null;
};
/** A straight path: the corners to walk, plus whether it stops short of the target. */
export type NavPath = Vec3[] & {
    partial: boolean;
};
export type NavQueryOptions = {
    /** Only these areas (names). Default: every area. */
    include?: string[];
    /** Never these areas (names). */
    exclude?: string[];
    /** Search half-extents around each endpoint (how far off the mesh a point may be). Default [2, 4, 2]. */
    extents?: Vec3Like;
};
export type NavRaycastHit = {
    hit: boolean;
    point: Vec3;
    normal: Vec3;
};
/** The crowd behind a scene's agents — a system `NavMesh.load` attaches to the scene so the whole
 *  crowd advances once per fixed step, BEFORE every `NavAgent` applies its slot (`static after`). */
export declare class NavCrowd extends System<"navCrowd"> {
    static readonly aspect = "navCrowd";
    updateFixed(dt: number): void;
    onDetach(): void;
}
export declare class NavMesh {
    /** True while `lecodes navmesh bake` runs the app — skip menus and build the level straight away. */
    static get baking(): boolean;
    /** The navmesh agents bind to (the last one loaded; one per world at a time). */
    static active: NavMesh | null;
    private static byScene;
    private static overrides;
    private static warned;
    private static baked;
    /** Leave a static body out of the bake (`nav: false` in a scene file). */
    static exclude(node: Node): void;
    /** A static body nobody may walk on (`nav: 'unwalkable'`): its footprint is cut out. */
    static unwalkable(node: Node): void;
    /** A static body's surface belongs to a named area (`navArea: 'road'`; names from `load`'s `areas`). */
    static area(node: Node, name: string): void;
    /** Forget every override (a scene rebuild). */
    static clear(): void;
    static of(scene: Scene): NavMesh | null;
    /** Load the level's navmesh — or, under `lecodes navmesh bake`, dump the collision geometry for
     *  it. Resolves null when nothing was loaded (no bake yet, a host without navigation, bake mode). */
    static load(scene: Scene, opts: NavMeshLoadOptions): Promise<NavMesh | null>;
    readonly scene: Scene;
    readonly info: NavMeshInfo;
    /** The agent size the mesh was built for. */
    readonly agent: {
        radius: number;
        height: number;
        climb: number;
        slope: number;
    };
    /** Named areas → ids (from the bake; `load`'s `areas` when the file has none). */
    readonly areas: Record<string, number>;
    private _debug;
    private _seed;
    private _disposed;
    private constructor();
    private static areaIds;
    /** The include/exclude flag mask for a list of area names (undefined = every area). */
    flags(names?: string[]): number;
    private masks;
    /** Traversal cost of a named area (1 = plain ground; > 1 = avoided when a cheaper way exists). */
    cost(area: string, cost: number): void;
    /** The straight (string-pulled) path from → to. Empty when an endpoint is off the mesh;
     *  `.partial` when the target is unreachable (the path ends at the closest polygon). */
    findPath(from: Vec3Like, to: Vec3Like, opts?: NavQueryOptions & {
        maxCorners?: number;
    }): NavPath;
    /** The closest point on the mesh (within `extents` of `p`), or null. */
    nearest(p: Vec3Like, opts?: NavQueryOptions): Vec3 | null;
    /** Can an agent walk straight from → to? `hit` = a wall in between (at `point`, facing `normal`). */
    raycast(from: Vec3Like, to: Vec3Like, opts?: NavQueryOptions): NavRaycastHit;
    /** A random reachable point — within walking distance `radius` of `center`, or anywhere on the
     *  mesh. Deterministic: the sequence depends only on the calls made (a seeded generator). */
    randomPoint(center?: Vec3Like, radius?: number, opts?: NavQueryOptions): Vec3 | null;
    /** Draw the polygon mesh (a flat unlit surface 3 cm above the walkable area). */
    get debug(): boolean;
    set debug(on: boolean);
    /** Release the host handles (a scene teardown). Agents fall back to inert. */
    dispose(): void;
    private static bake;
}
