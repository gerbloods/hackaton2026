import { type ColorInput } from "../core/color";
import { Vec2, type Vec2Like } from "../math/vec";
import { Node2D } from "./Node2D";
import type { Font2D } from "./Font2D";
import type { Material2D } from "./Material2D";
export type TextAlign2D = "left" | "center" | "right";
/** How a clamped block's last line ends (see `maxLines`): "ellipsis" (default) trims it to fit
 *  `maxWidth` and ends it with "…"; "clip" cuts it as it is. */
export type TextOverflow2D = "ellipsis" | "clip";
export type TextOutline2D = {
    /** Halo width in em: 0.05 thin … 0.15 the maximum. 0 = none. */
    width: number;
    /** Default black. */
    color?: ColorInput;
};
export type Text2DOptions = {
    font: Font2D;
    text: string;
    /** The em (the font's own em square, as UIText sizes a font). `units: 'world'` (default) world
     *  units; `'px'` logical screen px — constant while the camera zooms (map labels, nameplates).
     *  Default 16. */
    fontSize?: number;
    units?: "world" | "px";
    /** Default white. */
    color?: ColorInput;
    /** Line alignment inside the block; default 'left'. */
    align?: TextAlign2D;
    /** Wrap width in the node's units (world, or logical px with `units: 'px'` — the units of
     *  `fontSize`); omit = no wrap. '\n' always breaks. */
    maxWidth?: number;
    /** Cap the block at N lines (the 2D twin of UIText's `lineClamp`); `bounds` is the clamped block.
     *  0 / omitted = unlimited. */
    maxLines?: number;
    /** How the last line of a clamped block ends; only meaningful with `maxLines`. Default "ellipsis". */
    overflow?: TextOverflow2D;
    /** Multiplier of the font's own line height (default: the font's). */
    lineHeight?: number;
    /** Extra spacing between letters, in em. Default 0. */
    letterSpacing?: number;
    /** A halo around the glyphs; omit = none. */
    outline?: TextOutline2D;
    /** Block anchor, [0,0] top-left … [1,1] bottom-right; default [0.5, 0.5] (centred on the node). */
    anchor?: Vec2Like;
    position?: Vec2Like;
    /** Degrees, CCW. */
    rotation?: number;
    scale?: Vec2Like | number;
    /** Draw order within a renderPriority — see {@link Node2D.z}. */
    z?: number;
    /** Coarse draw order 0..7, default 4 — see {@link Node2D.renderPriority}. */
    renderPriority?: number;
    /** Only `blend` matters for a text; see Material2D. */
    material?: Material2D;
};
export declare class Text2D extends Node2D {
    private _font;
    private _text;
    private _fontSize;
    private _units;
    private _color;
    private _align;
    private _maxWidth?;
    private _maxLines;
    private _overflow;
    private _lineHeight?;
    private _letterSpacing;
    private _outline;
    private _anchor;
    private _material?;
    constructor(options: Text2DOptions);
    private _sendText;
    private _sendStyle;
    /** The string; '\n' breaks a line. A write re-lays out the block natively. */
    get text(): string;
    set text(v: string);
    get font(): Font2D;
    set font(f: Font2D);
    /** The em (as UIText sizes a font), in `units`. */
    get fontSize(): number;
    set fontSize(v: number);
    /** 'world' (default) scales with the camera; 'px' = logical screen px, constant while zooming. */
    get units(): "world" | "px";
    set units(v: "world" | "px");
    get color(): ColorInput;
    set color(c: ColorInput);
    get align(): TextAlign2D;
    set align(v: TextAlign2D);
    /** Wrap width in the node's units (world, or logical px with `units: 'px'`); undefined = no wrap. */
    get maxWidth(): number | undefined;
    set maxWidth(v: number | undefined);
    /** The line cap (UIText's `lineClamp`); 0 = unlimited. */
    get maxLines(): number;
    set maxLines(v: number);
    /** How a clamped block's last line ends: "ellipsis" (default) or "clip". */
    get overflow(): TextOverflow2D;
    set overflow(v: TextOverflow2D);
    /** Multiplier of the font's own line height; undefined = the font's. */
    get lineHeight(): number | undefined;
    set lineHeight(v: number | undefined);
    /** Extra spacing between letters, in em. */
    get letterSpacing(): number;
    set letterSpacing(v: number);
    /** The halo, or null = none. */
    get outline(): TextOutline2D | null;
    set outline(o: TextOutline2D | null);
    /** Block anchor, [0,0] top-left … [1,1] bottom-right. */
    get anchor(): Vec2;
    set anchor(v: Vec2Like);
    /** Blend ({@link Material2D}) — only `blend` matters for a text. Undefined = the default (alpha). */
    get material(): Material2D | undefined;
    set material(m: Material2D);
    /** The laid-out block [width, height] in the node's units (world, or logical px with `units: 'px'`),
     *  after wrap and clamp (from the engine). One line is the font's line pitch tall — Inter's is
     *  1.21 × fontSize. */
    get bounds(): Vec2;
}
