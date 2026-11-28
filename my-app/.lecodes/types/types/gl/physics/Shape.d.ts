import { Aspect } from "../../core/Aspect";
import type { FieldMeta } from "../../core/fields";
import { type Vec3Like } from "../../math/vec";
import type { Node } from "../Node";
/** Which geometry a Shape uses — the one-of the fields below encode (see `_build`'s order). */
export type ShapeKind = "auto" | "box" | "sphere" | "cylinder" | "capsule" | "mesh" | "convex" | "heightfield";
/** A node-local AABB, in the node's OWN frame (its own transform excluded), before world scale. */
export type ShapeBounds = {
    min: [number, number, number];
    max: [number, number, number];
};
/** Dimensions measured from a node's rendered geometry — what `Shape.fit` writes, and the numbers
 *  the scene editor's "Fit to mesh" button puts in the file. Exactly one dimension key is set (none
 *  for a mesh/convex kind, whose geometry is the mesh itself); `origin` centres it on the art. */
export type ShapeFit = {
    box?: [number, number, number];
    sphere?: number;
    cylinder?: {
        halfHeight: number;
        radius: number;
    };
    capsule?: {
        halfHeight: number;
        radius: number;
    };
    origin: [number, number, number];
};
export declare class Shape extends Aspect<"shape", Node> {
    static readonly aspect = "shape";
    private _box?;
    private _sphere?;
    private _cylinder?;
    private _capsule?;
    private _mesh?;
    private _heightfield?;
    private _origin?;
    private _raycast;
    /** Box half-extents [hx, hy, hz] (world units). */
    get box(): Vec3Like | undefined;
    set box(v: Vec3Like | undefined);
    /** Sphere radius. */
    get sphere(): number | undefined;
    set sphere(v: number | undefined);
    /** Cylinder aligned on Y: half-height + radius. */
    get cylinder(): {
        halfHeight: number;
        radius: number;
    } | undefined;
    set cylinder(v: {
        halfHeight: number;
        radius: number;
    } | undefined);
    /** Capsule aligned on Y: half-height of the cylinder section + radius. */
    get capsule(): {
        halfHeight: number;
        radius: number;
    } | undefined;
    set capsule(v: {
        halfHeight: number;
        radius: number;
    } | undefined);
    /** The node's own triangles (a Mesh's geometry or a Model's GLB, world scale applied).
     *  `true` = exact triangle mesh — static/kinematic bodies, triggers, characters' ground and picking
     *  only (a dynamic body can't be a triangle mesh; Physics throws). `'convex'` = convex hull of the
     *  vertices, works for dynamic bodies too. A Model uses its bind pose (skinned parts skipped). */
    get mesh(): boolean | "convex" | undefined;
    set mesh(v: boolean | "convex" | undefined);
    /** The node's terrain (`Terrain.create(...).node`) as a Jolt height field — the exact drawn grid,
     *  holes included (docs/terrain-plan.md). Static / kinematic / picking / character ground only,
     *  like `mesh: true`. `terrain.commit()` pushes edits into the live shape. */
    get heightfield(): boolean | undefined;
    set heightfield(v: boolean | undefined);
    /**
     * The shape's centre, relative to the node's origin — world units in the node's ROTATED frame
     * (the node's scale is ignored, exactly like the explicit dimensions above). Default [0, 0, 0].
     *
     * A model's pivot is rarely its centre of volume (a character stands ON its origin, a wheel hangs
     * off its axle), so a collider centred on the pivot is half sunk into the floor. `origin` lifts it
     * without moving the node: `{ capsule: { halfHeight: 0.6, radius: 0.3 }, origin: [0, 0.9, 0] }`.
     * `fit()` and the scene editor's "Fit to mesh" fill it in from the rendered bounds.
     *
     * On a DYNAMIC body the offset also moves the centre of mass, so a lopsided collider tips the way
     * you would expect. With no `origin` an auto shape (`{}`) still centres itself on the node's own
     * mesh bounds — only explicit dimensions sit on the pivot by default.
     */
    get origin(): Vec3Like | undefined;
    set origin(v: Vec3Like | undefined);
    /** Whether pointer rays can hit this shape (click / touchstart). Default true. Live, at once. */
    get raycast(): boolean;
    set raycast(v: boolean);
    /** Scene-editor inspector: the geometry fields (accessors, so they are listed here by name). */
    static fields: FieldMeta<Shape>;
    private _shapeId;
    private _bodyId;
    /** Centre the "auto" box measured for itself — used when `origin` isn't set explicitly. */
    private _autoOrigin;
    /** Geometry props as of the last build (see _changed). */
    private _sig;
    onAttach(): void;
    onDetach(): void;
    /** A dimension, the kind or the origin was written: rebuild the geometry when it actually changed.
     *  The body keeps its id and velocity. */
    private _changed;
    /**
     * Measure the node's rendered geometry and size the collider to it — the code half of the scene
     * editor's "Fit to mesh". Keeps the current kind unless one is passed; `auto` becomes an explicit
     * box, and a mesh/convex shape only has its `origin` cleared (its geometry IS the mesh).
     *
     *   crate.aspect(Shape, {}).shape.fit()             // box around what the model actually draws
     *   hero.aspect(Shape, {}).shape.fit('capsule')     // capsule of the same height + girth
     *
     * A model loads asynchronously, so fit AFTER its `load()` resolves — an empty subtree measures as
     * nothing and the call is a no-op (it warns). Rebuilds the live shape, keeping the body.
     */
    fit(kind?: ShapeKind): this;
    /** Which geometry this shape currently uses (the `_build` dispatch, as a name). */
    get kind(): ShapeKind;
    /**
     * The node's subtree AABB in its OWN local frame (its own transform excluded), or null when there
     * is nothing to measure. Reads the engine's bounds — which cover a loaded GLB and every child —
     * and falls back to a Mesh node's own CPU geometry on hosts without them.
     */
    static boundsOf(node: Node): ShapeBounds | null;
    /**
     * Dimensions + origin that make `kind` hug what `node` renders — world units, so the node's world
     * scale is baked in exactly as the Shape fields expect. Null when the node has no geometry (a
     * model that hasn't loaded, an empty).
     */
    static fitTo(node: Node, kind?: ShapeKind): ShapeFit | null;
    /**
     * The measuring itself, over plain numbers: a node-local AABB + the node's world scale in, shape
     * dimensions out. Separate from `fitTo` so the scene-editor harness can measure a node from
     * ANOTHER bundle without touching accessors the bundler may have shaken out of it.
     *
     * A sphere takes the LARGEST half-extent and a cylinder/capsule the larger of X/Z, so the fit
     * reads as the object's silhouette rather than as an enclosing ball; adjust from there.
     */
    static fitBounds(bounds: ShapeBounds, scale: Vec3Like, kind?: ShapeKind): ShapeFit;
    private _createPickBody;
    private _rebuild;
    /** The character this node belongs to tries the geometry on. Jolt validates the fit (standing up
     *  under a pipe) and can refuse; a refusal changes nothing in the engine. The feet stay planted, so
     *  on success the node has already moved by the change in the shape's lower bound when this returns. */
    private _offerToCharacter;
    private _build;
    private _applyOrigin;
    private _signature;
    private _buildHeightField;
    private _buildMesh;
    private _buildAutoBox;
}
