import { Aspect } from "../../core/Aspect";
import type { FieldMeta } from "../../core/fields";
import type { CompAxis, CompWriter } from "../../core/compWrite";
import { Vec3, type Vec3Like } from "../../math/vec";
import { type Node } from "../Node";
export type MotionType = "static" | "dynamic" | "kinematic";
export interface PhysicsConfig {
    /** Gravity in world units/s² (Y-up: down is negative). Default [0, -9.81, 0]. */
    gravity?: Vec3Like;
    /** Max simultaneous bodies (resizes the world; only before any body exists). Default 4096. */
    maxBodies?: number;
}
/** Closest raycast hit. */
export interface RayHit {
    node: Node | null;
    point: Vec3;
    normal: Vec3;
    fraction: number;
}
/**
 * What a body's friction already is the moment the host creates it. This is part of the ABI, not an
 * assumption: bridges.d.ts states it, so every host owes us this value. Knowing it lets attach skip
 * a bridge call per body whenever nobody named a surface.
 */
export declare const DEFAULT_FRICTION = 0.6;
export declare class Physics extends Aspect<"physics", Node> implements CompWriter {
    static readonly aspect = "physics";
    /** Render interpolation of body transforms between the fixed 60 Hz steps (global; default on). Turn
     *  off to save per-frame transform writes when you have many moving bodies / don't need >60 Hz
     *  smoothness — bodies then advance in discrete steps. */
    private static _interpolation;
    static get interpolation(): boolean;
    static set interpolation(on: boolean);
    /** Default "dynamic". */
    motion: MotionType;
    /** Mass in kg for dynamic bodies (default 1). Ignored for static/kinematic. */
    mass: number;
    /**
     * Surface friction: 0 = ice, ~1 = grippy asphalt, and values above 1 are allowed (rubber on
     * tarmac).
     *
     * The engine COMBINES the two touching bodies as `sqrt(a * b)`, so the LOWER value dominates and
     * the floor caps everything standing on it. The default **0.6** is a neutral solid surface (the
     * raw Jolt default of 0.2 is ice by game standards); dry tarmac a car should corner on wants a
     * `1`, ice `0.02`. A Vehicle's tires read the GROUND body's value, so this is the single number
     * that decides how well a car corners.
     *
     * Live: `floor.physics.friction = 0.02` (an ice patch) pushes the new surface to the body at
     * once. (chisel keeps an instance setter whose name appears as an object-literal key anywhere in
     * the bundle, so `aspect(Physics, { friction })` at build survives tree-shaking even when no code
     * reads `.friction`.)
     */
    get friction(): number;
    set friction(v: number);
    private _friction;
    /** Scene-editor inspector: `motion` as a dropdown (a string default alone infers a text box). */
    static fields: FieldMeta<Physics>;
    private _bodyId;
    private static _refusedWarned;
    onAttach(): void;
    onDetach(): void;
    /** Native Jolt body id. 0 until attached, or if the build has no physics support. */
    get id(): number;
    /** Linear velocity in world units/second (fresh Vec3 on read; `velocity.y = 5` written directly on
     *  the aspect is compiled to a component write — see `_writeComp`). */
    get velocity(): Vec3;
    set velocity(v: Vec3Like);
    /**
     * Angular velocity — **degrees/second about each world axis** (the SDK's angle unit everywhere;
     * the engine works in radians and converts here). Fresh Vec3 on read.
     *
     * This is the only handle on a body's spin, and placing an object usually needs it: a `position`
     * write is a pure teleport, so a crate that was tumbling keeps tumbling at its new home. Putting
     * something down is `body.velocity = [0,0,0]; body.angularVelocity = [0,0,0]; node.position = p`.
     */
    get angularVelocity(): Vec3;
    set angularVelocity(v: Vec3Like);
    _writeComp(prop: string, axis: CompAxis, v: number): void;
    /** Apply an instantaneous impulse (kg·m/s) and wake the body. */
    applyImpulse(v: Vec3Like): this;
    /** The same impulse applied at a WORLD-SPACE point instead of the centre of mass: the lever arm
     *  becomes angular impulse, so the body spins as well as moves (a bullet hitting a crate off
     *  centre, a blast lifting it by its base). Falls back to the central impulse on an older host. */
    applyImpulseAt(v: Vec3Like, point: Vec3Like): this;
    /** Configure gravity / limits. Call once before creating bodies. */
    static configure(config?: PhysicsConfig): void;
    /** Whether this host has 3D physics (an engine built with CREATOR_GL_PHYSICS). False, never a
     *  throw, where there is no 3D engine at all. */
    static get supported(): boolean;
    /** The motion of the body on `node`, read off the engine: it answers for a body the SDK never made (a static the
     *  level cache built, which has no `Physics` aspect until a hit reaches it, and no body-making one ever). null = no
     *  body on this node. The way to tell a wall from a prop on a hit: `Physics.motionOf(hit.node) === "static"`. */
    static motionOf(node: Node | null): MotionType | null;
    /** Closest pickable body hit by the ray from `origin` along `dir` (up to `maxDist`), or null. `node` is the body's
     *  node — for a static the level cache built, a wrapper made on this hit (Node.ts nodeOf), carrying the placement's
     *  passive aspects; its `Physics` is read with `Physics.motionOf`. */
    static raycast(origin: Vec3Like, dir: Vec3Like, maxDist?: number): RayHit | null;
}
