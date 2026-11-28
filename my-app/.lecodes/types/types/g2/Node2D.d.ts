import { AspectHost } from "../core/Aspect";
import type { CompAxis, CompWriter } from "../core/compWrite";
import { Vec2, type Vec2Like } from "../math/vec";
import type { ClickEvent, SurfaceTouchStartEvent } from "../runtime/touch";
import type { Animation } from "../animate/tween/Animation";
import { type TweenMeta } from "../animate/tween/spec";
/** Animatable transform props of a 2D node; an array of values is a keyframe list. */
export type Node2DTweenProps = {
    x?: number | number[];
    y?: number | number[];
    position?: Vec2Like | Vec2Like[];
    /** Degrees. */
    rotation?: number | number[];
    scale?: number | Vec2Like | (number | Vec2Like)[];
};
export { Vec2, type Vec2Like };
export type Node2DEvents = {
    /** A looping animation clip wrapped around (fires each loop). */
    loopReached: (clip: string) => void;
    /** A non-looping animation clip finished. */
    completed: (clip: string) => void;
    /** A physics contact / sensor overlap began (the other node, plus where and how hard). The
     *  contact's `normal` points AWAY from the other node, so `normal.y > 0.7` reads as "I landed on
     *  top of it". Sensor overlaps and `exit` carry zeros. */
    enter: (other: Node2D, contact: Contact2D) => void;
    exit: (other: Node2D, contact: Contact2D) => void;
    /** Pointer up over this node's Physics2D shape (a tap/click). */
    click: (ev: ClickEvent<Node2D | null>) => void;
    /** Pointer down on this node's Physics2D shape. Call ev.track(...) to capture the drag. */
    touchstart: (ev: SurfaceTouchStartEvent<Node2D | null>) => void;
};
/** Where a contact happened, delivered as the second argument of 'enter'. `speed` is the approach
 *  speed at impact (world units/s) — scale an impact sound with it. Zeros on sensor and 'exit'
 *  events, which have no manifold. */
export type Contact2D = {
    point: Vec2;
    normal: Vec2;
    speed: number;
};
export declare class Node2D extends AspectHost<Node2DEvents> implements CompWriter {
    /** Native entity id. */
    get id(): number;
    /** Optional debug/editor name (plain JS data — scene2d files stamp their node names here). */
    name?: string;
    protected _x: number;
    protected _y: number;
    protected _rotation: number;
    protected _sx: number;
    protected _sy: number;
    protected _renderPriority: number;
    protected _z: number;
    protected _visible: boolean;
    private _pushXf;
    constructor(internalId?: number | Handle);
    private _pull;
    get x(): number;
    set x(v: number);
    get y(): number;
    set y(v: number);
    _writeComp(_prop: string, axis: CompAxis, v: number): void;
    get position(): Vec2;
    set position(v: Vec2Like);
    /** Rotation in degrees (CCW). */
    get rotation(): number;
    set rotation(deg: number);
    get scale(): Vec2;
    set scale(v: Vec2Like | number);
    /** Tween the transform — `node.animateTo({ x: 120, rotation: 90, duration: 400, easing: 'outBack' })`;
     *  arrays are keyframes. Game clock unless `clock: 'ui'`. Returns the {@link Animation} handle. */
    animateTo(props: Node2DTweenProps & TweenMeta): Animation;
    /** Tween FROM the given values to the node's current transform. */
    animateFrom(props: Node2DTweenProps & TweenMeta): Animation;
    /** Coarse draw order: 0 draws first, 7 last, 4 is the default — the 3D `Mesh.renderPriority`.
     *  Within one priority `z` orders, then (with `scene.ySort` on) world Y. Rounded and clamped to 0..7. */
    get renderPriority(): number;
    set renderPriority(v: number);
    /** Draw order within a renderPriority (higher = on top); with `scene.ySort` on, equal z sorts by world Y. */
    get z(): number;
    set z(v: number);
    /** The subtree sorts as ONE unit in the scene, at this node's (renderPriority, z, world Y): two groups
     *  never interleave, whatever z their members have. Inside, the members order by their own z (this
     *  node's own drawable counts as z 0) and nothing Y-sorts — a character Y-sorts whole while its parts
     *  keep their order. Nested flags: the outermost wins. Default false. */
    get sortGroup(): boolean;
    set sortGroup(v: boolean);
    protected _sortGroup: boolean;
    /** The node's own flag; a hidden node hides its whole subtree (a group hides its children). */
    get visible(): boolean;
    set visible(v: boolean);
    get parent(): Node2D | null;
    set parent(p: Node2D | null);
    get children(): readonly Node2D[];
    /** Attach children to this node (each keeps its current world transform). Returns this. */
    add(...children: Node2D[]): this;
    /** Detach a direct child (reparents it to root, keeping its world transform). Returns this. */
    remove(child: Node2D): this;
    /**
     * Reparent this node. `keepWorld` (default true) recomputes the local transform so the on-screen
     * position/rotation/scale is unchanged; pass false to keep the local transform and move with the
     * new parent. Self/descendant parents are rejected natively (no cycles).
     */
    setParent(parent: Node2D | null, keepWorld?: boolean): this;
    /** World-space position (composes all ancestors). */
    get worldPosition(): Vec2;
    /** Convert a world-space point into this node's local space (and back). */
    worldToLocal(p: Vec2Like): Vec2;
    localToWorld(p: Vec2Like): Vec2;
    private _syncLocalFromNative;
    addEventListener<K extends keyof Node2DEvents>(channel: K, callback: Node2DEvents[K]): void;
    /** Destroy this node and its whole subtree (children go with it — the 3D / UI contract). Every
     *  aspect in the subtree detaches first (physics bodies released, updaters unregistered). */
    destroy(): void;
}
