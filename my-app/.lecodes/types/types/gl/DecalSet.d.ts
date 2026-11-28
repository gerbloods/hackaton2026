import { Node } from "./Node";
import { Material } from "./Material";
import type { Texture } from "./Texture";
import { type Vec3Like } from "../math/vec";
import { type QuatLike } from "../math/quat";
import { type ColorInput } from "../core/color";
/** Per-decal look and life — defaults come from the set's options. */
export type DecalOptions = {
    /** Image width and height on the surface (world units); a number = square. Default 0.2. */
    size?: number | [number, number];
    /** Projection depth (world units): how far in front of and behind the hit point the decal still
     *  lands. Default = the smaller of width / height. */
    depth?: number;
    /** Atlas cell (row-major from the top-left) for a set with a `sheet`; `"random"` picks one.
     *  Default 0. */
    frame?: number | "random";
    /** Tint multiplied into the image. Default white. */
    tint?: ColorInput;
    /** 0..1 on top of the tint's alpha. Default 1. */
    opacity?: number;
    /** Seconds until the decal is gone; 0 = stays until recycled. Default 0. */
    life?: number;
    /** Seconds to fade in after spawning. Default 0. */
    fadeIn?: number;
    /** Seconds of fade at the end of `life` (ignored with life 0). Default 0. */
    fadeOut?: number;
    /** Opacity multipliers at the image's BOTTOM and TOP edge (−Y / +Y), interpolated along it — a
     *  tire mark that darkens as the slide deepens. Default `[1, 1]`. */
    gradient?: [number, number];
    /** Tilt of the image's bottom and top edge, as a unit-space slope (Δy per Δx across the box):
     *  the edge pivots on the corner of the side it keeps and cuts INTO the box on the other, so two
     *  boxes can meet on one shared line — what `DecalTrail` uses to mitre its joints. `0` = square.
     *  Default `[0, 0]`. */
    caps?: [number, number];
};
export type DecalSetOptions = DecalOptions & {
    /** The material — `Material.decal({ map })` by default (`map` below is its shortcut). A custom
     *  material must keep decal.mat's vertex contract. */
    material?: Material;
    /** Atlas texture for the default material. */
    map?: Texture;
    /** Tangent-space normal atlas (same cell grid) → a RELIEF decal that bends the surface's
     *  lighting instead of painting a colour (`Material.decal` `normalMap`). Footprints and dents
     *  need only this; a bullet hole gives `map` too and its colour multiplies in. */
    normalMap?: Texture;
    /** Relief strength for `normalMap`. Default 1. Default material only. */
    bump?: number;
    /** Atlas grid of the map: columns, or [columns, rows]. Default 1 (the whole texture). */
    sheet?: number | [number, number];
    /** Slot budget — the most decals alive at once. Default 256. */
    max?: number;
    /** Soft fraction (0..1) of the box's half depth at both ends, so an oblique surface leaves the
     *  box gently. Default 0.3. Default material only. */
    edge?: number;
    /** Surfaces turned more than this away from the projection axis fade out — the cosine of the
     *  angle (0.3 ≈ 72°) keeps a floor hit off the wall it meets; 0 = project onto anything.
     *  Default 0.3. Default material only. */
    angleFade?: number;
    /** HDR boost of the image (0 = none). Default material only. */
    emissive?: number;
    name?: string;
    /** Coarse draw order, 0 (first) … 7 (last) — see `Mesh.renderPriority`. Default 3: a decal is
     *  part of the surface it sits on, so it draws before every other blended thing (meshes 4,
     *  particles 5) — the engine's depth sort compares object centres, and a set spread over the
     *  level has no useful centre. */
    renderPriority?: number;
};
/** `spawn` placement: where the image sits on the surface. */
export type DecalSpawnOptions = DecalOptions & {
    /** World direction the image's top points along the surface (projected onto it) — a footprint's
     *  travel direction. Default: a random spin. */
    up?: Vec3Like;
    /** Extra spin around the normal, radians. Default: random when `up` is not given, else 0. */
    rotation?: number;
};
/** `place` / `update` placement: a full frame, like a node looking INTO the surface (its −Z is the
 *  projection direction, +Y the image's top). */
export type DecalPlacement = DecalOptions & {
    position: Vec3Like;
    /** A quaternion, or Euler degrees (YXZ) like `Node.eulerAngles`. Default identity = projecting
     *  down −Z. */
    rotation?: QuatLike | Vec3Like;
};
export declare class DecalSet extends Node {
    private _material;
    private readonly _max;
    private readonly _cols;
    private readonly _rows;
    private readonly _defaults;
    private readonly _rec;
    private readonly _slots;
    private static _warned;
    constructor(options?: DecalSetOptions);
    get material(): Material;
    /** Decals alive right now. */
    get count(): number;
    /** The slot budget the set was created with. */
    get max(): number;
    /** Coarse draw order, 0 … 7 — see `Mesh.renderPriority`. Write-only. */
    set renderPriority(v: number);
    /** Stamp a decal on a surface: `point` on it, `normal` out of it (a raycast hit, a foot plant
     *  with `Vec3.up`). Returns the slot for `update` / `remove` (−1 when the host draws none). */
    spawn(point: Vec3Like, normal: Vec3Like, options?: DecalSpawnOptions): number;
    /** Place a decal by a full frame (an editor-placed stain, a moving marker). Returns the slot. */
    place(placement: DecalPlacement): number;
    /** Move / restyle a placed decal; fields left out keep the values it was placed with. Its birth
     *  time (the life clock) is kept. */
    update(slot: number, placement: Partial<DecalPlacement>): this;
    remove(slot: number): this;
    clear(): this;
    private _writePlacement;
}
/** A `DecalTrail`'s look: the strip's width, and what every segment carries. */
export type DecalTrailOptions = Omit<DecalOptions, "size" | "caps" | "gradient"> & {
    /** Width of the strip on the surface, world units. */
    width: number;
};
/**
 * A continuous strip of decals along a path — a tire's skid mark, a dragged body, a tread track.
 * Feed it points (`add`) as the thing moves; every new point becomes one box-decal SEGMENT from the
 * previous point, its image's up along the travel, and the joints between segments are MITRED: each
 * box is cut along the bisector it shares with its neighbour (`caps`), so the strip has no overlaps
 * darkening the outside of a bend and no wedges of gap on the inside. The opacity given with each
 * point is interpolated along the segment (`gradient`), so a mark can darken as a slide deepens and
 * fade as it ends. Segments are the set's decals — same ring, same `max` budget: a set of 900 holds
 * 900 segments across every trail drawn from it.
 *
 * The previous segment is REWRITTEN when the next point arrives (its far cap becomes the shared
 * mitre), through `DecalSet.update`'s path — a recycled slot is simply left alone by the engine.
 */
export declare class DecalTrail {
    private _prev;
    private _seg;
    readonly set: DecalSet;
    readonly options: DecalTrailOptions;
    constructor(set: DecalSet, options: DecalTrailOptions);
    /** Extend the strip to `point` on a surface with `normal`, `opacity` (0..1) at that point. The
     *  first call after a start / `end()` only anchors the strip. Returns the new segment's slot, or
     *  −1 when nothing was drawn (the anchor, a point that did not move, no host support). */
    add(point: Vec3Like, normal: Vec3Like, opacity?: number): number;
    /** Finish the strip. With a `point`, one last segment runs out to it at opacity 0 — a mark that
     *  tapers away instead of stopping dead. The next `add` anchors a new strip. */
    end(point?: Vec3Like, normal?: Vec3Like): this;
    private _rewrite;
    /** Write one segment's box: the strip between its joints, extended past each mitred joint by the
     *  mitre's reach (w/2 · |slope|) so the tilted cap still passes through the joint's centre. */
    private _box;
}
