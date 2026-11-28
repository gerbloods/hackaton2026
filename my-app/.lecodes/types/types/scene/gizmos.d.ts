import { type ColorInput } from "../core/color";
import { type Mat4Like } from "../math/mat4";
import type { Vec3Like } from "../math/vec";
/** The anchor of a gizmo call: any object with an engine entity id (a `Node`). */
export type GizmoAnchor = {
    readonly id: number;
};
export type GizmoStyle = {
    /** Any color (a CSS color string, `0xRRGGBB`, `[r, g, b(, a)]`; its alpha multiplies `alpha`);
     *  default a neutral light gray. */
    color?: ColorInput;
    /** 0..1, default 1. */
    alpha?: number;
    /** Anchor: points are in this node's LOCAL frame (scale ignored); the lines follow the node
     *  live, are pickable (a click selects the node) and turn the selection accent when it is
     *  selected. Omit for world-space lines (not pickable). */
    node?: GizmoAnchor | null;
};
/** One color batch of LINES (flat `[x,y,z, x,y,z]` per segment) — what a host hands the engine
 *  (`color` a CSS color string, '#rrggbbaa' from here). With `entityId` the segments are in that
 *  entity's local frame (see GizmoStyle.node). */
export type GizmoBatch = {
    color: string;
    alpha: number;
    segments: number[];
    entityId?: number;
};
/** The per-run collector (owned by the scene loader's EditorRun). Batches are keyed by style so a
 *  hundred same-colored segments cost one draw. */
export declare class GizmoBuffer {
    batches: GizmoBatch[];
    private _byStyle;
    clear(): void;
    segments(style: GizmoStyle | undefined): number[];
}
/**
 * Editor-only line drawing, available inside generator `rebuild()`, `make()` factories and editor
 * tool hooks. Points are WORLD space. Drawn by the scene editor's viewport overlay (depth-test
 * off — a path through a wall is still a path); invisible everywhere else.
 */
export declare const Gizmos: {
    /** One segment from `a` to `b`. */
    line(a: Vec3Like, b: Vec3Like, style?: GizmoStyle): void;
    /** Consecutive segments through `points`; `closed` joins the last point back to the first. */
    polyline(points: readonly Vec3Like[], style?: GizmoStyle & {
        closed?: boolean;
    }): void;
    /** A wireframe camera frustum looking down −Z: the four edges from the origin to a rect
     *  `length` metres ahead sized by `fov` (vertical, degrees) × `aspect` (default 16:9), plus an
     *  "up" fin above the rect. Anchor it (`{ node }`) for a camera node's marker — the frustum
     *  then follows the node's pose; `matrix` places an unanchored one in world space. */
    frustum(fov: number, style?: GizmoStyle & {
        aspect?: number;
        length?: number;
        matrix?: Mat4Like;
    }): void;
    /** A three-axis cross centred on `p` (a point marker); `size` = half extent, default 0.1. */
    cross(p: Vec3Like, size?: number, style?: GizmoStyle): void;
};
