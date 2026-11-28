import { AspectHost } from "../core/Aspect";
import { Vec3, type Vec3Like } from "../math/vec";
import { Quat, type QuatLike } from "../math/quat";
import { Mat4, type Mat4Like } from "../math/mat4";
import type { Geometry } from "./Geometry";
import { Material } from "./Material";
import type { CompAxis, CompWriter } from "../core/compWrite";
import type { ClickEvent, SurfaceTouchStartEvent } from "../runtime/touch";
import type { Animation } from "../animate/tween/Animation";
import { type TweenMeta } from "../animate/tween/spec";
/** Animatable transform props of a 3D node: a value tweens from the current one, an ARRAY OF
 *  VALUES is a keyframe list (`position: [[0,0,0], [0,2,0]]`). */
export type NodeTweenProps = {
    position?: Vec3Like | Vec3Like[];
    scale?: number | Vec3Like | (number | Vec3Like)[];
    quaternion?: QuatLike | QuatLike[];
    /** Degrees, YXZ; interpolated per axis without shortest-arc, so `[0, 720, 0]` spins twice. */
    eulerAngles?: Vec3Like | Vec3Like[];
};
export type NodeEvents = {
    click: (ev: ClickEvent<Node | null>) => void;
    touchstart: (ev: SurfaceTouchStartEvent<Node | null>) => void;
    /** A physics contact/trigger overlap began (the other body's node). Needs a Shape + Physics/Trigger. */
    enter: (other: Node) => void;
    /** A physics contact/trigger overlap ended. */
    exit: (other: Node) => void;
};
export declare class Node extends AspectHost<NodeEvents> implements CompWriter {
    /** Native entity id. */
    get id(): number;
    private _matrix?;
    private _worldMatrix?;
    private _boneCache?;
    /** Materials assigned through setMaterial, by primitive slot (a Mesh fills slot 0 itself). */
    protected _materials?: Material[];
    constructor(internalId?: number | Handle);
    /** Geometry, if this node is a Mesh (used by physics auto-shape). Overridden by Mesh. */
    get geometry(): Geometry | undefined;
    get name(): string;
    set name(value: string);
    get visible(): boolean;
    set visible(value: boolean);
    /**
     * The node's visibility LAYERS, a bit mask 1..255. The scene's own view draws every layer; a render
     * view (a secondary `Camera`'s or a `ReflectionProbe`'s, their `layers` option) draws only the
     * renderables whose layers share a bit with its mask — which is what layers are for: leaving a subtree
     * out of a second camera (the car out of the reflection probe riding on it, the player's own body out
     * of a mirror). A node without a layer
     * of its own takes its nearest ancestor's, else 1, so a car's layer covers everything parented under
     * it; `0` clears the node's own (inherit again). `visible = false` wins over any layer. Reads the
     * effective bits. A host without layers draws everything everywhere (reads 1, a write warns once).
     */
    get layer(): number;
    set layer(mask: number);
    private static _warnedLayer;
    private _sync;
    get matrix(): Mat4;
    set matrix(m: Mat4Like);
    get worldMatrix(): Mat4;
    set worldMatrix(m: Mat4Like);
    private _setOwnedPosition;
    private _setOwnedRotation;
    get position(): Vec3;
    set position(v: Vec3Like);
    get x(): number;
    set x(v: number);
    get y(): number;
    set y(v: number);
    get z(): number;
    set z(v: number);
    _writeComp(_prop: string, axis: CompAxis, v: number): void;
    get scale(): Vec3;
    set scale(v: Vec3Like | number);
    get quaternion(): Quat;
    set quaternion(v: QuatLike);
    /** Tween the transform to the given values — `node.animateTo({ position: [0, 2, 0], duration: 800,
     *  easing: 'inOutCubic' })`; arrays of values are keyframes. Runs on the game clock (pauses with
     *  the game) unless `clock: 'ui'`. Returns the {@link Animation} handle. Phase 1: plain nodes —
     *  a physics-owned node (a body / character) is not routed through its engine object yet. */
    animateTo(props: NodeTweenProps & TweenMeta): Animation;
    /** Tween FROM the given values to the node's current transform (an entrance). */
    animateFrom(props: NodeTweenProps & TweenMeta): Animation;
    get eulerAngles(): Vec3;
    set eulerAngles(v: Vec3Like);
    get forward(): Vec3;
    get worldPosition(): Vec3;
    get worldScale(): Vec3;
    get worldQuaternion(): Quat;
    get worldEulerAngles(): Vec3;
    get parent(): Node | null;
    get children(): Node[];
    get childCount(): number;
    getChild(index: number): Node | null;
    /** Parent the given nodes under this one. */
    add(...children: Node[]): this;
    setParent(parent: Node | null, worldPositionStays?: boolean): this;
    traverse(callback: (node: Node) => void): void;
    /** The material assigned to slot 0 through this API (null before one is set — a GLB part's own
     *  glTF material stays native-side). */
    get material(): Material | null;
    set material(m: Material);
    /** Replace the material of one primitive slot (`index` = the primitive's order in the glTF
     *  mesh; a primitive-shape Mesh has one slot). */
    setMaterial(material: Material, index?: number): this;
    /** The material previously assigned to `index` (null when none was — see Mesh for the probe). */
    getMaterial(index?: number): Material | null;
    /** Find a descendant by name — bones of a loaded Model included (`hero.bone('RightHand').add(sword)`).
     *  Same rule the Animator binds clips with: exact name first, then the part after the last `:` / `|`
     *  (Mixamo `mixamorig:Hips` matches `Hips`); a skinned joint beats a plain node of the same name.
     *  Cached per name; null if absent. */
    bone(name: string): Node | null;
    /** Orient the node so the given axis (default "-z", "forward") points at a world point. */
    lookAt(point: Vec3Like, mode?: "z" | "-z" | "x" | "-x" | "y" | "-y", ortho?: Vec3Like): this;
    addEventListener<K extends keyof NodeEvents>(channel: K, callback: NodeEvents[K]): void;
    /** Destroy this node and its whole subtree. Every aspect in the subtree is detached first (its
     *  `onDetach` runs: physics bodies released, updaters unregistered, listeners dropped) — native
     *  `destroyEntity` frees the entity tree but knows nothing about JS-side aspects, and a destroyed
     *  node's `update()` must not keep ticking. Deepest nodes go first, then this one. */
    destroy(): void;
}
