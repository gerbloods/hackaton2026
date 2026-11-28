import { type Vec2Like } from "../math/vec";
import { Sprite } from "./Sprite";
import { SpriteAnimation, type Clip } from "./SpriteAnimation";
import { Texture2D } from "./Texture2D";
/**
 * A named region of the image. Just a rect is a static sprite; `slice` subdivides the rect into an
 * animation grid ([cols, rows] — the cell is rect size / counts); `clips` names frame runs over
 * that grid (local, row-major). A sliced entry with NO clips loops all of its cells in order.
 */
export type SheetSprite = {
    /** Pixel rect [x, y, w, h] in the image. */
    rect?: [number, number, number, number];
    /** Subdivide the rect into an animation grid: [cols, rows]. */
    slice?: [number, number];
    /** Playback fps for this sprite's animation (defaults to the sheet fps, then 12). */
    fps?: number;
    /** Named clips over the local grid (see SpriteAnimation). Omit to loop every cell. */
    clips?: Record<string, Clip>;
    /** Facing names in local-row order for `perDirection` clips (compass tokens: S/SE/E/…). */
    directions?: string[];
    /** Overrides the sheet anchor. */
    anchor?: Vec2Like;
};
export type SpriteSheetDef = {
    /** The image URL — write `asset('./sheet.png')`. */
    image: string;
    /** Default pivot for every sprite made from this sheet ([0.5, 1] = feet, for Y-sorted worlds). */
    anchor?: Vec2Like;
    /** Default fps for sliced sprites / clips that don't override it. */
    fps?: number;
    /** The named sprites. */
    sprites?: Record<string, SheetSprite>;
};
export type SpriteMakeOptions = {
    position?: Vec2Like;
    /** Coarse draw order 0..7, default 4 — see {@link Node2D.renderPriority}. */
    renderPriority?: number;
    /** Draw order within a renderPriority — see {@link Node2D.z}. */
    z?: number;
    /** Overrides the sheet/sprite anchor. */
    anchor?: Vec2Like;
    /** Start this clip immediately (sliced sprites with clips). */
    clip?: string;
    /** Initial facing for `perDirection` clips. */
    direction?: string;
};
export declare class SpriteSheet {
    private _def;
    private _tex;
    private _loading;
    constructor(def: SpriteSheetDef);
    /** The sheet definition (read-only by convention — the editor owns the file). */
    get def(): SpriteSheetDef;
    /** The loaded texture, or null before load() resolves. */
    get texture(): Texture2D | null;
    /** Load the sheet's texture (idempotent). make() starts this automatically. */
    load(): Promise<Texture2D>;
    /** Names of the sheet's sprites. */
    get spriteNames(): string[];
    /** Build a named sprite; starting a clip hands back the animation handle. */
    make(name: string, opts: SpriteMakeOptions & {
        clip: string;
    }): Sprite & {
        anim: SpriteAnimation;
    };
    make(name: string, opts?: SpriteMakeOptions): Sprite;
    /** The pixel rect [x, y, w, h] of a named sprite's REGION (the whole rect, sliced or not). */
    rectOf(name: string): [number, number, number, number] | null;
    private _applyTexture;
}
/** Declare a sprite sheet (the default export of a `.sprite.ts` file). */
export declare const defineSpriteSheet: (def: SpriteSheetDef) => SpriteSheet;
