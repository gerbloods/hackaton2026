import { type ColorInput } from "../core/color";
import { Vec2, type Vec2Like } from "../math/vec";
import { Node2D } from "./Node2D";
import type { Material2D } from "./Material2D";
export type StrokeJoin2D = "miter" | "round" | "bevel";
export type StrokeCap2D = "butt" | "round" | "square";
export type Stroke2D = {
    /** Line width. In `units: 'world'` (default) world units; in `'px'` logical screen pixels — constant
     *  on screen while the camera zooms (map roads, debug lines). */
    width: number;
    /** Default white. */
    color?: ColorInput;
    units?: "world" | "px";
    /** How segments meet; default 'miter'. */
    join?: StrokeJoin2D;
    /** How an OPEN path's ends look; default 'butt'. */
    cap?: StrokeCap2D;
    /** A band around the line, `width` in the stroke's units; default colour black. Drawn UNDER every
     *  node's body at the same z, so two outlined roads merge at their junction (give a class of roads
     *  one z; a different z isolates). */
    outline?: {
        width: number;
        color?: ColorInput;
    };
};
/** Draws a {@link Path2D}'s outline with the pen: `(p) => { p.moveTo(0, 0); p.quadTo(50, 80, 100, 0) }`. */
export type PathShape2D = (p: PathBuilder2D) => void;
type PathStyle2D = {
    /** Close the ring (a polygon). Fills always close; this is about the stroke. Default false for
     *  line(), shape(), arc() and a plain constructor, true for polygon() / rect() / roundRect() /
     *  ellipse() / circle(); a shape's `close()` closes it too. */
    closed?: boolean;
    /** A number = `{ width }`. Omit = no stroke. */
    stroke?: Stroke2D | number;
    /** Omit = no fill. */
    fill?: ColorInput;
    /** Hole rings — fills only. */
    holes?: readonly (readonly Vec2Like[])[];
    /** Curves only: the most a chord of the flattened outline strays from its curve, in local units.
     *  Default 0.25; the engine clamps it to 0.01..100. Smaller = more points, smoother up close. */
    tolerance?: number;
    /** Edge anti-aliasing (default true). Off for crisp pixel-art lines. */
    antialias?: boolean;
    position?: Vec2Like;
    /** Degrees, CCW. */
    rotation?: number;
    scale?: Vec2Like | number;
    /** Draw order within a renderPriority — see {@link Node2D.z}. */
    z?: number;
    /** Coarse draw order 0..7, default 4 — see {@link Node2D.renderPriority}. */
    renderPriority?: number;
    /** Only `blend` matters for a path (no texture); see Material2D. */
    material?: Material2D;
};
/** The outline as `points` (a polyline / polygon) or as a `shape` (drawn with curves). */
export type Path2DOptions = PathStyle2D & ({
    points: readonly Vec2Like[];
    shape?: undefined;
} | {
    shape: PathShape2D;
    points?: undefined;
});
type ShapeOptions = Omit<PathStyle2D, "closed">;
/**
 * The pen of {@link Path2D.shape}: Canvas2D's path vocabulary in the node's local frame. Y is up, so
 * angles (radians) turn counter-clockwise on screen; `clockwise: true` sweeps the other way. A path
 * is ONE subpath: a `moveTo` after something was drawn, or anything after `close()`, is dropped by
 * the engine (it logs it). Curves are flattened natively, within the path's `tolerance`.
 */
export declare class PathBuilder2D {
    private verb;
    /** Start the outline at (x, y). */
    moveTo(x: number, y: number): this;
    /** A straight segment to (x, y). */
    lineTo(x: number, y: number): this;
    /** A quadratic Bézier through control point (cx, cy) to (x, y). */
    quadTo(cpx: number, cpy: number, x: number, y: number): this;
    /** A cubic Bézier through control points (c1x, c1y), (c2x, c2y) to (x, y). */
    cubicTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number): this;
    /** Canvas2D arcTo: a line towards (x1, y1), rounded by an arc of `radius` tangent to it and to the
     *  line from (x1, y1) to (x2, y2) — a rounded corner. */
    arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): this;
    /** A circular arc around (cx, cy) from `startAngle` to `endAngle` (radians), after a line from the
     *  current point to its start. */
    arc(cx: number, cy: number, radius: number, startAngle: number, endAngle: number, clockwise?: boolean): this;
    /** An elliptical arc around (cx, cy), radii (rx, ry) turned by `rotation` (radians), from `startAngle`
     *  to `endAngle` — Canvas2D ellipse(). */
    ellipse(cx: number, cy: number, rx: number, ry: number, rotation: number, startAngle: number, endAngle: number, clockwise?: boolean): this;
    /** A closed rounded rectangle from corner (x, y), `w` × `h`: one radius, or one per corner as CSS
     *  lists them — [top-left, top-right, bottom-right, bottom-left] as they read on screen. Radii too
     *  big for a side shrink together. A whole outline of its own: draw it on an empty pen. */
    roundRect(x: number, y: number, w: number, h: number, radius: number | readonly [number, number, number, number]): this;
    /** Close the outline (the stroke joins its end to its start). Ends the path. */
    close(): this;
}
export declare class Path2D extends Node2D {
    private _pts;
    private _shape;
    private _verbs;
    private _coords;
    private _tolerance;
    private _closed;
    private _stroke;
    private _outlined;
    private _fill;
    private _holes;
    private _antialias;
    private _material?;
    constructor(options: Path2DOptions);
    /** An open polyline. */
    static line(points: readonly Vec2Like[], stroke: Stroke2D | number, options?: Omit<PathStyle2D, "stroke" | "fill" | "closed">): Path2D;
    /** A closed polygon; give it a `fill` and / or a `stroke`. */
    static polygon(points: readonly Vec2Like[], options?: ShapeOptions): Path2D;
    /** An outline drawn with the pen — lines and curves; open unless `close()` or `closed: true`. */
    static shape(shape: PathShape2D, options?: PathStyle2D): Path2D;
    /** A rectangle of `size` centred on the node's origin. */
    static rect(size: Vec2Like, options?: ShapeOptions): Path2D;
    /** A rounded rectangle of `size` centred on the node's origin (as `rect`): one corner radius, or one
     *  per corner [top-left, top-right, bottom-right, bottom-left]; radii too big for a side shrink together. */
    static roundRect(size: Vec2Like, radius: number | readonly [number, number, number, number], options?: ShapeOptions): Path2D;
    /** An ellipse of radii [rx, ry] centred on the node's origin. */
    static ellipse(radii: Vec2Like, options?: ShapeOptions): Path2D;
    /** A circle centred on the node's origin. */
    static circle(radius: number, options?: ShapeOptions): Path2D;
    /** A circular arc around the node's origin from `startAngle` to `endAngle` (radians, counter-clockwise
     *  unless `clockwise`). An open stroke unless `closed` (the chord joins its ends; a fill is then the
     *  disc's segment). */
    static arc(radius: number, startAngle: number, endAngle: number, options?: PathStyle2D & {
        clockwise?: boolean;
    }): Path2D;
    /** The outer ring (local frame). Of a `shape`: the points the engine flattened it to. A write makes
     *  this a polyline path and re-tessellates natively — move the node instead when you can. */
    get points(): Vec2[];
    set points(points: readonly Vec2Like[]);
    /** The outline drawn with the pen (null for a `points` path). A write replaces the outline: the
     *  builder runs once and the engine flattens what it drew. */
    get shape(): PathShape2D | null;
    set shape(shape: PathShape2D);
    /** Curves only: the most a chord of the flattened outline strays from its curve, local units
     *  (default 0.25). A write re-flattens the shape. */
    get tolerance(): number;
    set tolerance(v: number);
    /** Whether the stroke closes the ring (fills always close; a shape's `close()` closes it too). */
    get closed(): boolean;
    set closed(v: boolean);
    private _sendShape;
    /** The stroke, or null = none. A number = `{ width }`. */
    get stroke(): Stroke2D | null;
    set stroke(s: Stroke2D | number | null);
    /** The fill colour, or null = no fill. */
    get fill(): ColorInput | null;
    set fill(c: ColorInput | null);
    /** Hole rings (fills only). A write replaces them all. */
    get holes(): Vec2[][];
    set holes(rings: readonly (readonly Vec2Like[])[]);
    /** Edge anti-aliasing (default true); off for crisp pixel-art lines. */
    get antialias(): boolean;
    set antialias(v: boolean);
    /** Blend ({@link Material2D}) — only `blend` matters for a path. Undefined = the default (alpha). */
    get material(): Material2D | undefined;
    set material(m: Material2D);
}
export {};
