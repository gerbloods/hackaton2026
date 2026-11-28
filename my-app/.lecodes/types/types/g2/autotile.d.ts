/** A fill entry: an atlas index, or [index, weight] for seeded scatter variants. */
export type FillEntry = number | [number, number];
export type Dir4 = [number, number, number, number];
/** One side's tiles: a single index (used for every cell along that side), or — with `size` > 1 —
 *  the `size` indices ALONG it (n/s run left→right, w/e run top→bottom). */
export type EdgeSlot = number | number[];
/** A whole `size`×`size` piece: one index (drawn in every cell of the block), or size² indices
 *  row-major. Path pieces and parts are blocks — at size 1 they are just a tile. */
export type TileBlock = number | number[];
/** `size`² indices, row-major within the block. */
export type FillBlock = number[];
/** A named element placed BY HAND (a pedestrian crossing in a road, a gate in a fence). It carries
 *  its own `id`, so the map stores it like any material — but it CONNECTS as its parent, so the
 *  run continues straight through it. Never picked at random: you paint it from the palette, ONE
 *  CELL at a time, and the tile is worked out from where that cell sits. */
export type TilePart = {
    /** Stable small int, unique across every material and part of the tileset. */
    id: number;
    /** Which run the art is drawn for — 'v' vertical, 'h' horizontal. It also picks the art: the
     *  element varies ACROSS the line (a crossing has one tile per lane) and repeats along it, so
     *  `tiles` is `size` long, indexed by row for 'h' and by column for 'v'. */
    axis?: "v" | "h";
    /** The tiles — one index, `size` across the run when `axis` is set, else the size² block. */
    tiles?: TileBlock;
};
/** A block variant: the block, or [block, weight] for seeded scatter. */
export type BlockEntry = FillBlock | [FillBlock, number];
/** One transition set of a patch material — the tiles its border shows against a neighbor. */
export type PatchSlots = {
    /** Edge line tiles [n, e, s, w] — e.g. `edges[0]` draws where the patch stops toward the top. */
    edges?: [EdgeSlot, EdgeSlot, EdgeSlot, EdgeSlot];
    /** Convex corner tiles [ne, se, sw, nw] — the patch's outside corners. Always one cell. */
    outer?: Dir4;
    /** Concave corner tiles [ne, se, sw, nw] — the notch where two patch arms meet. One cell. */
    inner?: Dir4;
};
export type PatchMaterial = {
    /** Stable small int — what `cells('…')` stores when a map carries Autotile2D. */
    id: number;
    kind: "patch";
    /** Editor swatch color ('#4a7c3a'). */
    color?: string;
    /** Block size in cells (default 1). With 2 or 3 the material is classified block-to-block on a
     *  lattice anchored at the map origin, `fill` holds size² tiles and each edge `size` tiles. */
    size?: number;
    /** Interior tile — one index, or an ARRAY of scatter variants (each `index` or
     *  `[index, weight]`; bare indices weigh 1): `fill: [261, [262, 0.1], [263, 0.05]]`.
     *  With `size` > 1 it is instead the row-major BLOCK of size² indices
     *  (`fill: [130, 131, 146, 147]`), or a list of such blocks for scatter variants. */
    fill: number | FillEntry[] | BlockEntry[];
    /** Transition sets keyed by the neighboring material's name; '*' = any other neighbor
     *  (including empty). Baked packs draw a material fading into a SPECIFIC background. */
    over?: Record<string, PatchSlots>;
    /** Hand-placed elements that connect as this material (see TilePart). */
    parts?: Record<string, TilePart>;
};
export type PathMaterial = {
    id: number;
    kind: "path";
    color?: string;
    /** Cells ACROSS the line (default 1). A `size: 2` road is two lanes wide: connectivity runs
     *  block to block and every piece below is a 2×2 block instead of one tile. */
    size?: number;
    /** No connections at all. */
    isolated?: TileBlock;
    /** End caps [n, e, s, w] — `ends[0]` connects toward the top only. */
    ends?: [TileBlock, TileBlock, TileBlock, TileBlock];
    /** [vertical (n+s), horizontal (e+w)]. */
    straights?: [TileBlock, TileBlock];
    /** Elbows [ne, se, sw, nw] — `corners[0]` connects top + right. */
    corners?: [TileBlock, TileBlock, TileBlock, TileBlock];
    /** T pieces [n, e, s, w] — `tees[0]` is the tee MISSING the top connection. */
    tees?: [TileBlock, TileBlock, TileBlock, TileBlock];
    /** All four connections. */
    cross?: TileBlock;
    /** Hand-placed elements that connect as this material (see TilePart). */
    parts?: Record<string, TilePart>;
};
export type TileMaterial = PatchMaterial | PathMaterial;
export type TilesetDef = {
    /** The atlas image — write `asset('./TileSet.png')`. */
    image: string;
    /** Atlas cell size in image pixels — a number (square) or [w, h]. */
    tile: number | [number, number];
    /** Named materials; names are the editor/`over:` vocabulary, `id`s are what maps store. */
    materials?: Record<string, TileMaterial>;
};
export declare const normalizeFill: (fill: number | FillEntry[]) => [number, number][];
/** A material's block size — 1 unless it declares `size` (clamped to a positive int). */
export declare const blockSize: (mat: TileMaterial) => number;
/** One cell of a block: a scalar covers the whole block, an array reads row-major. Undefined =
 *  unassigned (missing, or the negative sentinel the editor writes for a blank slot). */
export declare const blockTile: (block: TileBlock | undefined, n: number, lx: number, ly: number) => number | undefined;
/** How many tiles a part holds: `size` across the run when it declares an axis, else the block. */
export declare const partSlots: (part: TilePart, n: number) => number;
/** The cell value that draws atlas tile `index` verbatim in a material map. */
export declare const rawCell: (index: number) => number;
/** True for a cell holding a raw atlas tile rather than a material id. */
export declare const isRawCell: (v: number) => boolean;
/** The atlas index behind a raw cell (garbage in, garbage out — guard with isRawCell). */
export declare const rawIndex: (v: number) => number;
export declare const TILE_INDEX_MASK = 268435455;
/** The atlas index behind a (possibly oriented) tile value. */
export declare const tileIndex: (v: number) => number;
/** Clockwise quarter-turns (0–3) of a tile value. */
export declare const tileTurns: (v: number) => number;
/** Whether the tile is mirrored horizontally (the mirror applies before the rotation). */
export declare const tileFlip: (v: number) => boolean;
/** True when the value carries any orientation (renderers keep the fast path otherwise). */
export declare const tileOriented: (v: number) => boolean;
/** Build an oriented tile value: `index`, mirrored when `flip`, then `turns` quarter-turns CW. */
export declare const packTile: (index: number, turns?: number, flip?: boolean) => number;
/** The value rotated a further 90° clockwise. */
export declare const rot90: (v: number) => number;
/** The value rotated a further 180°. */
export declare const rot180: (v: number) => number;
/** The value rotated a further 270° clockwise (90° counter-clockwise). */
export declare const rot270: (v: number) => number;
/** The value mirrored horizontally (on screen — existing turns are re-based, group math). */
export declare const flipX: (v: number) => number;
/** The tile a part draws in a cell — indexed ACROSS the run ('h' by row, 'v' by column) so one
 *  element covers a lane each and repeats along the run; without an axis it is a plain block. */
export declare const partTile: (part: TilePart, n: number, lx: number, ly: number) => number | undefined;
/** `fill` as weighted BLOCKS of `size`² indices (row-major). Size 1 keeps the scalar/scatter
 *  reading; with size > 1 a flat number array is one positional block, an array of arrays is the
 *  variant list, and a bare number fills the whole block. Missing entries read as -1. */
export declare const fillBlocks: (fill: PatchMaterial["fill"], size?: number) => [number[], number][];
/**
 * Derive display atlas indices from a material-id grid (row-major, row 0 = top, -1 = empty).
 * Values that match no material id pass through unchanged (so converting maps degrades
 * gracefully); -1 stays -1. Deterministic: same inputs + seed → same output on every platform.
 */
export declare const deriveCells: (def: TilesetDef, cols: number, rows: number, cells: ArrayLike<number>, seed?: number) => Int32Array;
