import { type ColorInput } from "../core/color";
import { Node2D } from "./Node2D";
import type { Geometry2D } from "./Geometry2D";
import type { Texture2D } from "./Texture2D";
import type { Material2D } from "./Material2D";
import type { TextureSource, SpriteTweenProps } from "./Sprite";
import { type TweenMeta } from "../animate/tween/spec";
import type { Animation } from "../animate/tween/Animation";
import type { Vec2Like } from "../math/vec";
export type Mesh2DOptions = {
    /** The shape: positions, uv, triangles (+ colours, skin weights). Shareable between meshes. */
    geometry: Geometry2D;
    /** Omit for the white texel: the mesh draws its vertex colours × `color`. A Canvas bakes on assign. */
    texture?: TextureSource;
    /** The texture region [u0, v0, u1, v1] (normalised) the geometry's 0..1 uv map into; default the whole texture. */
    frame?: [number, number, number, number];
    /** Tint multiplied with the texture and the vertex colours. */
    color?: ColorInput;
    opacity?: number;
    /** Blend + sampling — see {@link Material2D}. Default `Material2D.default`. */
    material?: Material2D;
    /** A 1-screen-px anti-alias fringe round the outline (default false) — see {@link Mesh2D.antialias}. */
    antialias?: boolean;
    /** Coarse draw order 0..7, default 4 — see {@link Node2D.renderPriority}. */
    renderPriority?: number;
    /** Draw order within a renderPriority — see {@link Node2D.z}. */
    z?: number;
    position?: Vec2Like;
    /** Degrees, CCW. */
    rotation?: number;
    scale?: Vec2Like | number;
};
export declare class Mesh2D extends Node2D {
    private _geometry;
    private _texture?;
    private _frame;
    private _color;
    private _opacity;
    private _material?;
    private _antialias;
    constructor(options: Mesh2DOptions);
    /** The shape. A write re-sends it whole (and its colours) — the live vertices / colours go back to
     *  the geometry's — and an attached Skin2D binds to it again (checked first: the new geometry must
     *  carry `bones` / `weights` for the skin's bones). Assign it again after changing its arrays. */
    get geometry(): Geometry2D;
    set geometry(g: Geometry2D);
    /** The art; undefined = the white texel (the vertex colours × `color`). A Canvas bakes to a texture
     *  on assign. The geometry, the frame and the skin stay. */
    get texture(): Texture2D | undefined;
    set texture(t: TextureSource | undefined);
    /** The texture region [u0, v0, u1, v1] (normalised, v down) the geometry's uv map into. */
    get frame(): [number, number, number, number];
    set frame(uv: [number, number, number, number]);
    /** The frame in texture pixels (x, y from the image's top-left). Needs the texture (its size). */
    setFramePx(px: number, py: number, pw: number, ph: number): this;
    /** Tween `opacity` / `color` and the transform — see {@link Node2D.animateTo}. */
    animateTo(props: SpriteTweenProps & TweenMeta): Animation;
    animateFrom(props: SpriteTweenProps & TweenMeta): Animation;
    /** Tint, multiplied with the texture and the vertex colours. */
    get color(): ColorInput;
    set color(c: ColorInput);
    get opacity(): number;
    set opacity(a: number);
    /** Blend + sampling ({@link Material2D}); undefined = the default. A material is data: assign a new one. */
    get material(): Material2D | undefined;
    set material(m: Material2D);
    /** A 1-logical-px anti-alias fringe round the outline (the edges of one triangle), alpha 1 → 0 in the
     *  edge's colour and uv, at any zoom; outward is away from each edge's triangle as drawn, so a mirrored
     *  parent needs nothing. Default false. `worldVertices()` does not include it. */
    get antialias(): boolean;
    set antialias(on: boolean);
    /** Live positions, x,y pairs, as many as the geometry's vertices — no re-triangulation, the uv and
     *  the triangles stay. With a skin they are BIND-space positions (the skin moves them after). This
     *  mesh only: the shared Geometry2D is not touched. */
    setVertices(xy: ArrayLike<number>): this;
    /** Live per-vertex colours, straight RGBA 0..255 (4 per vertex), × `color` / `opacity`; null = back to
     *  the geometry's (or white). This mesh only. */
    setColors(rgba: ArrayLike<number> | null): this;
    /** The vertices as drawn: world x,y pairs after the transform and the skin, from the CURRENT bone
     *  transforms (what the next draw shows). Works headless. */
    worldVertices(): Float32Array;
}
