import { type ColorInput } from "../core/color";
import { Vec2, type Vec2Like } from "../math/vec";
import { Canvas } from "../canvas/Canvas";
import { Node2D, type Node2DTweenProps } from "./Node2D";
import type { Texture2D } from "./Texture2D";
import type { Material2D } from "./Material2D";
import { type TweenMeta } from "../animate/tween/spec";
import type { Animation } from "../animate/tween/Animation";
/** Animatable sprite props on top of the 2D transform. */
export type SpriteTweenProps = Node2DTweenProps & {
    opacity?: number | number[];
    color?: ColorInput | ColorInput[];
};
/** Anything that can back a sprite: a texture, or a Canvas (baked to a texture on assign). */
export type TextureSource = Texture2D | Canvas;
export type SpriteOptions = {
    /** Omit the texture for a solid rect of `color` with `size`. */
    texture?: TextureSource;
    /** Pivot, [0,0] = top-left .. [1,1] = bottom-right. Use [0.5, 1] (feet) for Y-sorted depth. */
    anchor?: Vec2Like;
    /** World size; defaults to the texture's pixel dimensions. */
    size?: Vec2Like;
    /** Normalized UV sub-rect [u0,v0,u1,v1]. */
    frame?: [number, number, number, number];
    /** Tint multiplied with the texture. */
    color?: ColorInput;
    opacity?: number;
    /** Coarse draw order 0..7, default 4 — see {@link Node2D.renderPriority}. */
    renderPriority?: number;
    /** Blend + sampling — see {@link Material2D}. Default `Material2D.default`. */
    material?: Material2D;
    position?: Vec2Like;
};
export declare class Sprite extends Node2D {
    private _texture?;
    private _anchor;
    private _color;
    private _opacity;
    private _flipX;
    private _flipY;
    private _size;
    private _material?;
    constructor(options?: SpriteOptions);
    /** The art; undefined = a solid rect of `color` (the engine's white texture). */
    get texture(): Texture2D | undefined;
    set texture(t: TextureSource | undefined);
    /** Current world size: explicit override if set, else the texture's pixel dimensions (a Canvas-backed
     *  sprite defaults to the canvas's LOGICAL size, so pixelRatio is crispness only, not size). */
    get size(): Vec2;
    set size(v: Vec2Like);
    get anchor(): Vec2;
    set anchor(v: Vec2Like);
    /** Set the UV sub-rect (normalized). */
    set frame(uv: [number, number, number, number]);
    /** Set the sub-rect in texture pixels. */
    setFramePx(px: number, py: number, pw: number, ph: number): this;
    /** Tween `opacity` / `color` and the transform — see {@link Node2D.animateTo}. */
    animateTo(props: SpriteTweenProps & TweenMeta): Animation;
    animateFrom(props: SpriteTweenProps & TweenMeta): Animation;
    get color(): ColorInput;
    set color(c: ColorInput);
    get opacity(): number;
    set opacity(a: number);
    /** Blend + sampling ({@link Material2D}); undefined = the default (alpha, renderer filter, clamp).
     *  A material is data: assign a new one to change it. */
    get material(): Material2D | undefined;
    set material(m: Material2D);
    get flipX(): boolean;
    set flipX(v: boolean);
    get flipY(): boolean;
    set flipY(v: boolean);
}
