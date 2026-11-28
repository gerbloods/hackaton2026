import { Node2D } from "./Node2D";
import type { Texture2D } from "./Texture2D";
import type { Material2D } from "./Material2D";
export type TilemapOptions = {
    texture: Texture2D;
    /** Map grid size (in tiles). */
    cols: number;
    rows: number;
    /** On-screen cell size in world units — a single number (square) or [w, h]. */
    tile: number | [number, number];
    /** Atlas grid: how the texture is sliced into tiles, [atlasCols, atlasRows]. */
    atlas: [number, number];
    /** Row-major tile indices into the atlas (-1 = empty), length cols*rows. Row 0 is the top row. */
    data: number[] | Int32Array;
    /** Blend + sampling — see {@link Material2D}. Default `Material2D.default`. */
    material?: Material2D;
};
export declare class Tilemap extends Node2D {
    readonly cols: number;
    readonly rows: number;
    private _material?;
    constructor(options: TilemapOptions);
    /** Blend + sampling ({@link Material2D}); undefined = the default (alpha, renderer filter, clamp).
     *  A material is data: assign a new one to change it. */
    get material(): Material2D | undefined;
    set material(m: Material2D);
    setTile(x: number, y: number, index: number): this;
}
