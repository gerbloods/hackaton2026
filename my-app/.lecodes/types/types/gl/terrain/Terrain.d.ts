import { Node } from "../Node";
import { Material } from "../Material";
import { Texture } from "../Texture";
import { Geometry } from "../Geometry";
import { type ColorInput } from "../../core/color";
import { Vec3, type Vec3Like } from "../../math/vec";
export type TerrainLayer = {
    /** Albedo texture (a URL / `asset()` handle, or a loaded Texture). Unset = white. Its ALPHA is the layer's roughness
     *  map (`lecodes assets terrain-pack --roughness` puts it there): an opaque albedo reads 1. */
    albedo?: string | Texture;
    /** Metres per texture repeat. Default 8. */
    tiling?: number;
    /** Perceptual roughness of the layer — a factor on the albedo's alpha (its roughness map), the whole value when the
     *  albedo is opaque. A terrain has no metallic: ground is a dielectric. Default 1. */
    roughness?: number;
    /** Normal-map strength (0 = the layer's slot of the pack is not read). Default 0 — set 1 when the
     *  layer has a normal map in `normals`. */
    normalScale?: number;
    /** Sample this layer triplanar in world space (cliff rock): no stretching on steep slopes; its
     *  normal map is then skipped. Default false. */
    triplanar?: boolean;
    /** The layer's MEAN COLOUR, for the plants: a grass blade's base takes the colour of the soil it stands in (the
     *  vegetation tier's cards read the control map and these four colours). Unset on every layer = no tint. */
    color?: ColorInput;
};
export type TerrainOptions = {
    /** Samples per side (square). 257 / 513 / 1025 are the usual sizes. Default 129. */
    size?: number;
    sizeX?: number;
    sizeZ?: number;
    /** Metres between samples. Default 1. */
    cellSize?: number;
    /** Cells per chunk side (≤ 255). Default 64. */
    chunk?: number;
    /** Heights in metres: an array of sizeX × sizeZ (row-major, z rows), or a function of the sample's
     *  LOCAL position in metres. Default flat 0. */
    heights?: Float32Array | ((x: number, z: number) => number);
    /** A byte per sample, 1 = hole (a triangle needs its three samples valid). */
    holes?: Uint8Array;
    /** RGBA layer weights per sample (normalised in the shader). Default: all layer 0. */
    control?: Uint8Array;
    layers?: TerrainLayer[];
    /** The two normal-map packs: `[layers 0+1, layers 2+3]` — XY of the even layer in RG, the odd in BA. */
    normals?: [string | Texture | undefined, (string | Texture)?];
    /** Multiplier on every layer's albedo. */
    tint?: ColorInput;
    name?: string;
    /** A material to use instead of `Material.terrain()` (a custom terrain shader with the same uniforms). */
    material?: Material;
};
/** A region of the terrain in LOCAL metres (XZ). `node` = the XZ footprint of a node's triangles. */
export type TerrainRegion = {
    circle: {
        x: number;
        z: number;
        r: number;
    };
} | {
    rect: {
        x: number;
        z: number;
        w: number;
        h: number;
    };
} | {
    polygon: readonly (readonly [number, number])[];
} | {
    node: Node;
};
export type ConformOptions = {
    /** How far below the target surface the ground sits (keeps bilinear terrain strictly under a
     *  curved road between samples). Default 0.05. */
    offset?: number;
    /** Metres over which the surrounding ground blends back to its old height. Default 4; 0 = hard edge. */
    falloff?: number;
    /** `both` (default) cuts and fills; `lower` only cuts; `raise` only fills. */
    mode?: "both" | "lower" | "raise";
};
export type RibbonOptions = {
    /** Width in metres. */
    width: number;
    /** Metres of ribbon per texture repeat along its length. Default = width. */
    uvScale?: number;
};
/** A brush dab for `sculpt` — LOCAL metres. */
export type SculptOptions = {
    x: number;
    z: number;
    /** Brush radius in metres. */
    radius: number;
    /** `raise` / `lower` by `amount` metres at full weight; `smooth` blends toward the 3×3 average
     *  (`amount` 0…1 = how far); `flatten` pulls toward `target` (default: the height under the
     *  centre) by `amount` 0…1. Default raise. */
    mode?: "raise" | "lower" | "smooth" | "flatten";
    amount?: number;
    /** 0…1 — the share of the radius at full weight; the rest feathers out (default 0.5). */
    hardness?: number;
    target?: number;
};
/** `snapshot()` — the three sample arrays, copied; `restore()` puts them back (undo, a level reset). */
export type TerrainSnapshot = {
    heights: Float32Array;
    holes: Uint8Array;
    control: Uint8Array;
};
/** A ray hit on the terrain (`raycast` local, `raycastWorld` world). */
export type TerrainHit = {
    point: Vec3;
    normal: Vec3;
    distance: number;
};
export type AutoPaintRules = {
    /** The layer everything starts as. Default 0. */
    base?: number;
    /** Slope rule: the layer takes over between `from` and `to` degrees of slope. */
    slope?: {
        layer: number;
        from: number;
        to: number;
    };
    /** Height rule: the layer takes over between `from` and `to` metres (snow line). */
    height?: {
        layer: number;
        from: number;
        to: number;
    };
    /** Low rule: the layer takes over BELOW `to` metres, fading in from `from` (valley floors). */
    low?: {
        layer: number;
        from: number;
        to: number;
    };
};
/** What Shape { heightfield } reads off a terrain node (`node._terrain`). */
export type TerrainData = {
    sizeX: number;
    sizeZ: number;
    cellSize: number;
    heights: Float32Array;
    holes: Uint8Array | null;
};
export declare class Terrain {
    /** The node the terrain hangs off: transform it to place the ground; add it to the scene. */
    readonly node: Node;
    readonly sizeX: number;
    readonly sizeZ: number;
    readonly cellSize: number;
    readonly chunk: number;
    /** sizeX × sizeZ heights in metres, row-major (z rows). Edit, then `commit()`. */
    readonly heights: Float32Array;
    /** A byte per sample, 1 = hole. */
    readonly holes: Uint8Array;
    /** RGBA layer weights per sample. */
    readonly control: Uint8Array;
    /** The splat material (`Material.terrain()` unless one was passed). */
    readonly material: Material;
    /** Resolves when every layer texture has loaded (the terrain renders white until then). */
    readonly ready: Promise<void>;
    layers: TerrainLayer[];
    private _native;
    private _chunkMeshes;
    private _controlTex;
    private _dirty;
    private _holesTouched;
    private _controlDirty;
    private _anyHole;
    private _cast;
    private _receive;
    private constructor();
    /** Build a terrain from data / a generator (synchronous; `ready` resolves once its textures loaded). */
    static create(opts?: TerrainOptions): Terrain;
    /** The terrain a node carries (the node `Terrain.create` returned), or null. */
    static of(node: Node | null | undefined): Terrain | null;
    /** Load a `.terrain` file (`Terrain.serialize` / the editor / `lecodes terrain import`); layer textures
     *  are not in the file — pass them in `opts` (they are asset handles the file cannot hold). */
    static load(url: string, opts?: Omit<TerrainOptions, "size" | "sizeX" | "sizeZ" | "heights" | "holes" | "control">): Promise<Terrain>;
    private get _grid();
    /** Height at a local (x, z) on the drawn triangles; NaN in a hole or outside the grid. */
    heightAt(x: number, z: number): number;
    /** The drawn triangle's normal at a local (x, z) (unit Vec3, +Y up). */
    normalAt(x: number, z: number): Vec3;
    /** The LAYER WEIGHTS at a local (x, z) — what the splat shader blends there: the control map read bilinearly
     *  between its samples and normalised to sum 1 (`[1, 0, 0, 0]` where the map is empty, as the shader has
     *  it). Index = the layer's in `layers`. Outside the grid the edge answers. This is how a game asks WHAT the
     *  ground is under a point — footprints in the sand and none on the cobble, a footstep sound per layer, dust
     *  by surface — and the blend is already in the numbers, so a transition is a fade and not a line. */
    weightsAt(x: number, z: number): [number, number, number, number];
    /** The heaviest layer's index at a local (x, z) — `weightsAt` when only "which one" is asked. */
    layerAt(x: number, z: number): number;
    /** The smooth (vertex) normal at integer sample (ix, iz). */
    sampleNormal(ix: number, iz: number): Vec3;
    /** Extent in local metres: `[width, depth]`. */
    get extent(): [number, number];
    /** Min / max height over the grid. */
    get heightRange(): [number, number];
    /** A world-space point into the terrain's local frame. */
    toLocal(p: Vec3Like): Vec3;
    /** A local point into world space. */
    toWorld(p: Vec3Like): Vec3;
    /** The ground's WORLD height under a world (x, z): NaN off the grid / in a hole. */
    worldHeightAt(x: number, z: number): number;
    /** Nearest hit of a LOCAL ray on the drawn triangles (holes let it through), null on a miss.
     *  Exact against what is rendered — the editor's brush and a host without physics pick with it. */
    raycast(origin: Vec3Like, dir: Vec3Like, maxDistance?: number): TerrainHit | null;
    /** `raycast` in WORLD space — through the node's transform (rotation + uniform scale). */
    raycastWorld(origin: Vec3Like, dir: Vec3Like, maxDistance?: number): TerrainHit | null;
    /** Write a rectangle of samples (`src` = w × h heights, row-major). */
    setHeights(x0: number, z0: number, w: number, h: number, src: ArrayLike<number>): this;
    /** Apply `fn(oldHeight, weight, x, z)` over a region; `weight` is 1 inside, fading to 0 over
     *  `falloff` metres outside it. The building block of flatten / raise / hole. */
    shape(region: TerrainRegion, fn: (h: number, w: number, x: number, z: number) => number, falloff?: number): this;
    /** Flatten a region to `height` (a plateau / a building pad), blending over `falloff` metres. */
    flatten(region: TerrainRegion, height: number, opts?: {
        falloff?: number;
    }): this;
    /** Raise (or lower, negative) a region by `delta` metres, blending over `falloff` metres. */
    raise(region: TerrainRegion, delta: number, opts?: {
        falloff?: number;
    }): this;
    /** Copies of heights / holes / control — an undo point or a level reset. */
    snapshot(): TerrainSnapshot;
    /** Put a `snapshot()` back (same grid size) — everything marked dirty for the next `commit()`. */
    restore(s: TerrainSnapshot): this;
    /** One brush dab: raise / lower / smooth / flatten a disc of `radius` metres around (x, z), feathered
     *  by `hardness` — the editor's sculpt tool and runtime deformation (craters, digging) share it. */
    sculpt(opts: SculptOptions): this;
    /** Cut a hole (no triangles, no collision, no navmesh) — or fill one back with `on = false`. */
    hole(region: TerrainRegion, on?: boolean): this;
    /**
     * Conform the ground to a mesh — the terrain takes the target's TOP surface minus `offset` under
     * its footprint (a road sits exactly on it, nothing pokes through), and blends back to the old
     * ground over `falloff` metres around it. `target` = a node (a Mesh, a Model, or a node holding
     * them — every triangle in the subtree counts), a Geometry in local coordinates, or a raw soup
     * (9 floats per triangle, local). Call again after the target moves.
     */
    conform(target: Node | Geometry | Float32Array, opts?: ConformOptions): this;
    /** `conform` to a ribbon along `points` (world/local metres, see `ribbon`) — the road stamp. */
    conformPath(points: readonly Vec3Like[], opts: ConformOptions & RibbonOptions): this;
    /**
     * A flat ribbon Geometry along a polyline (the road mesh AND the conform target): `width` metres,
     * vertices take the points' own Y, UV0 = (across 0…1, along / uvScale). Build it from heights you
     * sampled with `heightAt` and smoothed, then `Mesh.from(geometry, { material })` + `conform`.
     * It also carries a lightmap UV (uv1: along 0…1 × across 0…width/length — the strip's true aspect,
     * so `lecodes lightmap bake` gives it uniform texels), which makes the road a bake receiver.
     */
    static ribbon(points: readonly Vec3Like[], opts: RibbonOptions): Geometry;
    /** Write RGBA layer weights for a rectangle of samples (`rgba` = w × h × 4 bytes). */
    paint(x0: number, z0: number, w: number, h: number, rgba: ArrayLike<number>): this;
    /** Paint `layer` over a region with `strength` (0…1), feathered over `falloff` metres. */
    paintLayer(region: TerrainRegion, layer: number, strength?: number, falloff?: number): this;
    /** Paint the whole terrain from slope / height rules (grass on the flats, rock on cliffs, snow on
     *  the peaks, dirt in the valleys) — the CPU pass a procedural level starts from. */
    paintAuto(rules?: AutoPaintRules): this;
    private _blendLayer;
    /** Push every pending edit to the engine: chunk renderables + the height-field collider for the
     *  dirty rectangle, the control texture. Call once after a batch of edits. */
    commit(): this;
    set castShadows(v: boolean);
    get castShadows(): boolean;
    set receiveShadows(v: boolean);
    get receiveShadows(): boolean;
    /** The whole terrain as a `.terrain` file (LTER: heights quantised to 16 bits, holes, control). */
    serialize(): ArrayBuffer;
    /** Decode a `.terrain` file into create() options (heights back in metres). */
    static parse(buf: ArrayBuffer): {
        sizeX: number;
        sizeZ: number;
        cellSize: number;
        chunk: number;
        heights: Float32Array;
        holes: Uint8Array;
        control: Uint8Array;
        layers: TerrainLayer[];
    };
    private _build;
    private _buildFallbackChunk;
    private _rebuildFallbackChunks;
    private _applyShadows;
    private _uploadControl;
    /** The layers' colours to the vegetation tier (TerrainLayer.color), once the control map exists. */
    private _pushGroundTint;
    private _applyLayers;
    /** Re-push layer scalars after editing `layers` (textures given as Texture apply too). */
    applyLayers(): Promise<void>;
    private _touch;
    private _touchControl;
    /** The sample rectangle a region (+ falloff) touches, or null when it misses the grid. */
    private _regionRect;
    /** Per-sample weights over `r`: 1 inside the region, smooth 1→0 across `falloff` metres outside. */
    private _regionWeights;
    /** World matrix of the node (column-major). */
    private _world;
    /** A target's triangles in the terrain's LOCAL frame, 9 floats per triangle. */
    private _triangles;
}
