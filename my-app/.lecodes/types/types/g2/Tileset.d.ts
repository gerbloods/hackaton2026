import { Aspect } from "../core/Aspect";
import type { Node2D } from "./Node2D";
import { type TilesetDef, type TileMaterial } from "./autotile";
export declare class Tileset {
    private _def;
    constructor(def: TilesetDef);
    /** The tileset definition (read-only by convention — the editor owns the file). */
    get def(): TilesetDef;
    /** Names of the declared materials, in file order. */
    get materialNames(): string[];
    /** A material by name. */
    material(name: string): TileMaterial | undefined;
    /** The cell value maps store for a named material (what you paint / pass in `data`). */
    id(name: string): number | undefined;
    /** Derive display atlas indices from a material-id grid (what Autotile2D does at load). */
    derive(cols: number, rows: number, data: ArrayLike<number>, seed?: number): Int32Array;
}
/** Declare a tileset (the default export of a `.tiles.ts` file). */
export declare const defineTileset: (def: TilesetDef) => Tileset;
/**
 * Marks a tilemap node's `cells` as MATERIAL ids of a tileset instead of raw atlas indices:
 * `aspects: [use(Autotile2D, { tileset: world })]`. The scene2d loader derives the display
 * indices (neighbor-mask autotile + seeded scatter, deterministic) before building the tilemap;
 * the aspect itself holds no behavior. Change `seed` to reshuffle scatter variants.
 */
export declare class Autotile2D extends Aspect<"autotile", Node2D> {
    static readonly aspect = "autotile";
    /** The imported `.tiles.ts` handle. */
    tileset: Tileset | null;
    /** Scatter seed — same seed, same map, same result on every platform. */
    seed: number;
}
