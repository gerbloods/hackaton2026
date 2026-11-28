import type { ColorInput } from "../core/color";
import type { Vec2Like } from "../math/vec";
import { type AspectEntry, type MakeEntry as SharedMakeEntry } from "../scene/grammar";
import { Scene2D } from "./Scene2D";
import { Node2D } from "./Node2D";
import { Sprite } from "./Sprite";
import { Tilemap } from "./Tilemap";
import { Path2D, type PathShape2D, type Stroke2D } from "./Path2D";
import { Text2D, type TextAlign2D, type TextOutline2D, type TextOverflow2D } from "./Text2D";
import { Particles2D, type Particles2DOptions } from "./Particles2D";
import { type Material2DOptions } from "./Material2D";
import { SpriteSheet } from "./SpriteSheet";
import type { SpriteAnimation } from "./SpriteAnimation";
import type { CellsData } from "./cells";
import type { With } from "../core/Aspect";
export type Scene2dEnv = {
    /** Background color — '#5a6b3b', 0x5a6b3b, or [r,g,b] in 0..1. */
    background?: ColorInput;
    /** Default texture sampling: 'nearest' (crisp pixel art, engine default) or 'linear'. A node's
     *  `material.filter` overrides it. */
    filter?: "nearest" | "linear";
    /** Top-down depth: among nodes of one renderPriority and one z, the one lower on screen draws on
     *  top (see Scene2D.ySort). */
    ySort?: boolean;
    /** Pixel-art crispness: snap the camera to whole screen pixels (seeds CameraFollow's
     *  `pixelSnap`, and the initial camera position lands on whole world units). */
    pixelPerfect?: boolean;
    /** Physics world gravity (Y-up: down is negative). Presence configures the world before any
     *  body is created — `[0, 0]` for top-down worlds. Omit to leave the world unconfigured. */
    gravity?: Vec2Like;
};
/** A sprite node: one named entry of an imported `.sprite.ts` sheet. The sheet is ART only —
 *  colliders/bodies are scene semantics: put Shape2D / Physics2D / Trigger2D in `aspects`. */
export type SpriteSourceDef = {
    /** The imported sheet handle: `import props from './props.sprite'` … `sheet: props`. */
    sheet: SpriteSheet;
    /** The entry name; omit when the sheet declares exactly one sprite. */
    name?: string;
    /** Start this clip immediately (sliced entries with clips). */
    clip?: string;
    /** Initial facing for `perDirection` clips. */
    direction?: string;
};
export type TilemapSourceDef = {
    /** The tileset image — `asset('./TileSet.png')`. */
    texture: string;
    /** On-screen cell size in world units — a number (square) or [w, h]. */
    tile: number | [number, number];
    /** Atlas grid: how the texture slices into tiles, [atlasCols, atlasRows]. */
    atlas: [number, number];
    /** The map: a `cells('…')` payload — or any `{ cols, rows, data }` of your own. */
    cells: CellsData | {
        cols: number;
        rows: number;
        data: number[] | Int32Array;
    };
};
/** A vector node (Path2D): a polyline / polygon (`points`) or an outline drawn with the pen (`shape`,
 *  curves included), in the node's local frame. */
export type PathSourceDef = ({
    points: readonly Vec2Like[];
    shape?: undefined;
} | {
    shape: PathShape2D;
    points?: undefined;
}) & {
    /** Close the stroke's ring (fills always close). Default false. */
    closed?: boolean;
    /** A `shape`'s flattening tolerance, local units (default 0.25). */
    tolerance?: number;
    /** A number = `{ width }`. Omit = no stroke. */
    stroke?: Stroke2D | number;
    /** Omit = no fill. */
    fill?: ColorInput;
    /** Hole rings — fills only. */
    holes?: readonly (readonly Vec2Like[])[];
    /** Edge anti-aliasing (default true). */
    antialias?: boolean;
};
/** A text node (Text2D). `font` is a STRING: a family registered by `font("…")` (what the macro
 *  compiles to, e.g. "Inter") or a font file URL — `asset('./fonts/Brand.ttf')`. */
export type TextSourceDef = {
    font: string;
    text: string;
    /** The em (as UIText sizes a font; default 16), in `units`. */
    fontSize?: number;
    /** 'world' (default) or 'px' — logical screen px, constant while the camera zooms. */
    units?: "world" | "px";
    /** Default white. */
    color?: ColorInput;
    align?: TextAlign2D;
    /** Wrap width in the node's units (world, or logical px with `units: 'px'`); omit = no wrap. */
    maxWidth?: number;
    /** Cap at N lines (UIText's `lineClamp`); 0 / omitted = unlimited. */
    maxLines?: number;
    /** How a clamped block's last line ends: "ellipsis" (default) or "clip". */
    overflow?: TextOverflow2D;
    /** Multiplier of the font's own line height. */
    lineHeight?: number;
    /** Extra spacing in em. */
    letterSpacing?: number;
    outline?: TextOutline2D;
    /** Block anchor, [0,0] top-left … [1,1] bottom-right; default [0.5, 0.5]. */
    anchor?: Vec2Like;
};
/** A particle system node (Particles2D): the Particles2D options, with `texture` as a STRING — the
 *  sheet image's URL (`asset('./spark.png')`), loaded with Texture2D.load. The blend is the node's
 *  generic `material`; position / z / renderPriority are the node's too. */
export type Particles2DSourceDef = Omit<Particles2DOptions, "texture" | "material" | "position" | "z" | "renderPriority"> & {
    texture?: string;
};
/** A camera marker node: seeds the scene camera's starting position (+ zoom). To MOVE the camera
 *  in play, attach `CameraFollow` to the node being followed — not aspects on this marker. */
export type Camera2dNodeDef = {
    zoom?: number;
};
export type Scene2dNodeDef = {
    sprite?: SpriteSourceDef;
    tilemap?: TilemapSourceDef;
    path?: PathSourceDef;
    text?: TextSourceDef;
    particles?: Particles2DSourceDef;
    camera?: Camera2dNodeDef;
    /** A code-built subtree — `make(factoryFn, { ...literal args })`, factory returns a Node2D. */
    make?: SharedMakeEntry<any, Node2D>;
    position?: Vec2Like;
    /** Degrees, CCW. */
    rotation?: number;
    scale?: Vec2Like | number;
    /** Coarse draw order 0 (first) … 7 (last), default 4 — see Node2D.renderPriority. */
    renderPriority?: number;
    /** Draw order within a renderPriority (higher = on top); with `env.ySort`, equal z sorts by Y. */
    z?: number;
    /** The subtree sorts as one unit (a character's parts) — see Node2D.sortGroup. */
    sortGroup?: boolean;
    /** Blend + sampling (sprite, tilemap, text and particles nodes; only `blend` matters for a text) —
     *  see Material2D. */
    material?: Material2DOptions;
    /** Sprite tint / text colour (sprite and text nodes). */
    color?: ColorInput;
    /** Sprite opacity 0..1 (sprite nodes only). */
    opacity?: number;
    flipX?: boolean;
    flipY?: boolean;
    visible?: boolean;
    /** Editor-only: the move gizmo won't target this node (fields still edit). No runtime effect. */
    locked?: boolean;
    aspects?: readonly AspectEntry<any>[];
    children?: Record<string, Scene2dNodeDef>;
};
export type Scene2dCameraDef = {
    position?: Vec2Like;
    zoom?: number;
};
export type Scene2dDef = {
    env?: Scene2dEnv;
    /** Starting camera when there's no camera NODE (a camera node wins). */
    camera?: Scene2dCameraDef;
    nodes?: Record<string, Scene2dNodeDef>;
};
type SourceNodeOf<N extends Scene2dNodeDef> = N extends {
    sprite: {
        clip: string;
    };
} ? Sprite & {
    anim: SpriteAnimation;
} : N extends {
    sprite: SpriteSourceDef;
} ? Sprite : N extends {
    tilemap: TilemapSourceDef;
} ? Tilemap : N extends {
    path: PathSourceDef;
} ? Path2D : N extends {
    text: TextSourceDef;
} ? Text2D : N extends {
    particles: Particles2DSourceDef;
} ? Particles2D : Node2D;
type AspectsOf<N extends Scene2dNodeDef> = N extends {
    aspects: readonly AspectEntry<infer A>[];
} ? A : never;
type NodeOf<N extends Scene2dNodeDef> = [
    AspectsOf<N>
] extends [never] ? SourceNodeOf<N> : With<SourceNodeOf<N>, AspectsOf<N>>;
type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never;
type ChildMapsOf<T extends Record<string, Scene2dNodeDef>> = {
    [K in keyof T]: T[K] extends {
        children: infer C extends Record<string, Scene2dNodeDef>;
    } ? NodesOf<C> : never;
}[keyof T];
type NodesOf<T extends Record<string, Scene2dNodeDef>> = {
    [K in keyof T]: NodeOf<T[K]>;
} & ([ChildMapsOf<T>] extends [never] ? unknown : UnionToIntersection<ChildMapsOf<T>>);
export type Scene2dNodes<D extends Scene2dDef> = D["nodes"] extends Record<string, Scene2dNodeDef> ? NodesOf<D["nodes"]> : Record<string, Node2D>;
export type LoadedScene2d<D extends Scene2dDef> = {
    scene: Scene2D;
    nodes: Scene2dNodes<D>;
};
export declare class Scene2dHandle<D extends Scene2dDef = Scene2dDef> {
    readonly def: D;
    private _loading?;
    constructor(def: D);
    /** Instantiate the scene (idempotent — subsequent calls return the same instance). Does not open. */
    load(): Promise<LoadedScene2d<D>>;
    /** Load and make active (only the active 2D scene renders). */
    open(): Promise<LoadedScene2d<D>>;
}
/**
 * Define a 2D scene as data — the default export of a `.scene2d.ts` file. Returns a typed handle:
 * `const { scene, nodes } = await handle.open()` gives `nodes.<name>` typed by its source block
 * (Sprite / Tilemap / Path2D / Text2D / Particles2D / Node2D) with its `use(...)`d aspects attached.
 */
export declare const defineScene2d: <const D extends Scene2dDef>(def: D) => Scene2dHandle<D>;
export {};
