import type { FoliageKind } from "./Model";
export declare const MAGIC = 1414742860, VERSION = 2, NONE = 4294967295;
export declare const HEADER = 11, KIND = 4, PLACEMENT = 20, RECORD = 6;
export declare const ShapeKind: {
    readonly None: 0;
    readonly Mesh: 1;
    readonly Convex: 2;
    readonly Box: 3;
    readonly Sphere: 4;
    readonly Cylinder: 5;
    readonly Capsule: 6;
    readonly AutoBox: 7;
};
export type ShapeKind = number;
export type Digest = [number, number];
export type StaticKind = {
    name: string;
    lightmap: boolean;
    foliage: FoliageKind;
};
/** A record: a rect (`page` + `st`) or an object light (`page === NONE`, `slabs` = the floats lightmapObjectApply takes). */
export type StaticRecord = {
    ordinal: number;
    page: number;
    st?: number[];
    slabs?: number[];
};
export type StaticPlacement = {
    kind: number;
    path: string;
    root: number;
    pos: number[];
    quat: number[];
    scale: number[];
    castShadows: boolean;
    receiveShadows: boolean;
    shape: ShapeKind;
    params: number[];
    records: StaticRecord[];
};
export type StaticsFile = {
    defs: Digest;
    bake: Digest;
    kinds: StaticKind[];
    placements: StaticPlacement[];
};
/** Two independent 32-bit hashes over `s` (FNV-1a and a multiplicative xor mix), chained from `seed`: 64 bits of
 *  "did this change", which is all a header needs. */
export declare const hash64: (s: string, seed?: Digest) => Digest;
export declare const NO_BAKE: Digest;
/** The bake's identity as the cache keys it: what a rebake changes. `bake` is the `.bake` JSON. */
export declare const bakeDigest: (bake: {
    size: number;
    pages: number;
    texel: number;
    texels?: number;
    instances: unknown[];
    uv1?: string | null;
} | null) => Digest;
/** What a `.bake` instance carries that the cache keeps (the SDK's BakeInstance, structurally). */
export type BakeRecordSource = {
    key: string;
    receiver: boolean;
    small?: boolean;
    page?: number;
    st?: number[];
    light?: {
        axis: number;
        from: number;
        to: number;
        cubes: number[][][];
        probes: number[];
    };
};
/** The records of every bake instance keyed by node PATH (`<path>@<ordinal>` and whole-node `<path>` alike), in the
 *  shape the cache stores — the same join the runtime makes when it binds a bake the slow way. */
export declare const recordsByPath: (instances: BakeRecordSource[]) => Map<string, StaticRecord[]>;
/** The file's bytes for `f`. */
export declare const encode: (f: StaticsFile) => Uint8Array;
/** The header alone: null when `bytes` is not a cache of this version. */
export declare const readHeader: (bytes: Uint8Array) => {
    defs: Digest;
    bake: Digest;
    kinds: number;
    placements: number;
    records: number;
    floats: number;
    stringBytes: number;
} | null;
/** The whole file as data: null when it is not one. */
export declare const decode: (bytes: Uint8Array) => StaticsFile | null;
/** `f` with its records replaced by `bake`'s (joined by placement path) and its bake digest restamped — what
 *  `lecodes level build` does after a bake, with no host run. `null` bake = no records, NO_BAKE. */
export declare const stitch: (f: StaticsFile, bake: {
    size: number;
    pages: number;
    texel: number;
    texels?: number;
    instances: BakeRecordSource[];
    uv1?: string | null;
} | null) => StaticsFile;
