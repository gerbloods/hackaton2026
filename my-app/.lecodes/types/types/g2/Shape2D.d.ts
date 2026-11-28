import { Aspect } from "../core/Aspect";
import type { FieldMeta } from "../core/fields";
import { type Vec2Like } from "../math/vec";
import type { Node2D } from "./Node2D";
export declare class Shape2D extends Aspect<"shape", Node2D> {
    static readonly aspect = "shape";
    private _box?;
    private _circle?;
    private _cap?;
    private _segment?;
    private _polygon?;
    private _chain?;
    private _loop?;
    private _flip?;
    private _origin?;
    /** Box half-extents [hw, hh] (world units). */
    get box(): Vec2Like | undefined;
    set box(v: Vec2Like | undefined);
    /** Circle radius. */
    get circle(): number | undefined;
    set circle(v: number | undefined);
    /** Capsule between two local points, with a radius. */
    get capsule(): {
        from: Vec2Like;
        to: Vec2Like;
        radius: number;
    } | undefined;
    set capsule(v: {
        from: Vec2Like;
        to: Vec2Like;
        radius: number;
    } | undefined);
    /** Thin segment (an edge) between two local points. */
    get segment(): {
        from: Vec2Like;
        to: Vec2Like;
    } | undefined;
    set segment(v: {
        from: Vec2Like;
        to: Vec2Like;
    } | undefined);
    /** Convex polygon, up to 8 local points (a convex hull is computed — a CONCAVE outline silently
     *  becomes its hull; use `chain` for those). */
    get polygon(): Vec2Like[] | undefined;
    set polygon(v: Vec2Like[] | undefined);
    /**
     * A polyline of connected segments — the one shape that expresses a long CONCAVE surface (rolling
     * terrain, a cave wall) in one piece, seam-free. Pass only the points that should be solid; the
     * tangent points Box2D needs at the ends are synthesised here.
     *
     * STATIC bodies only (a polyline has no area, so no mass), at least 2 points (4 with `loop`), and it
     * must not self-intersect. It is ONE-SIDED: solid on the right of the point order — walk the points
     * so that the solid material is on your right, or set `flip`.
     */
    get chain(): Vec2Like[] | undefined;
    set chain(v: Vec2Like[] | undefined);
    /** `chain`: close the contour (an island / a room boundary). Needs at least 4 points. */
    get loop(): boolean | undefined;
    set loop(v: boolean | undefined);
    /** `chain`: put the solid side on the other side of the line. */
    get flip(): boolean | undefined;
    set flip(v: boolean | undefined);
    /** The collider's centre relative to the node, in world units. Applies to EVERY kind — it
     *  translates a capsule's / segment's / polygon's / chain's points too, unlike the old `offset`. */
    get origin(): Vec2Like | undefined;
    set origin(v: Vec2Like | undefined);
    /** Scene-editor inspector: the geometry fields (accessors, so they are listed here by name). */
    static fields: FieldMeta<Shape2D>;
    private _handle;
    onDetach(): void;
    /**
     * A dimension was written: swap the fixture in place — same body, same id, same velocity, same
     * position. Nothing happens when the signature is unchanged, so writing the same dimensions every
     * frame is free.
     */
    private _changed;
    private _create;
    /**
     * Box2D's chain wants the two TANGENT points as extra entries and does not collide on its first or
     * last edge — pass it your outline verbatim and you lose both end segments (four points give ONE).
     * So the caller passes only the solid points and the ends are extrapolated here: `p0 + (p0 - p1)`.
     * A loop needs none of that (every point is interior) but does need 4 of them.
     */
    private _createChain;
    private _signature;
}
