import { Aspect } from "../core/Aspect";
import { Vec2, type Vec2Like } from "../math/vec";
import { type Node2D } from "./Node2D";
import { PhysicsGroup2D } from "./groups2d";
export type MotionType = "static" | "kinematic" | "dynamic";
/** A neutral solid surface. Deliberately the same default as 3D `Physics.friction`. */
export declare const DEFAULT_FRICTION = 0.6;
export interface PhysicsConfig {
    /** Gravity in world units/s² (Y-up: down is negative). Default [0, -980]. */
    gravity?: Vec2Like;
    /** Pixels per meter — tunes Box2D's internal tolerances; you still author in world units. Default 64.
     *  Only applies before the world exists (it is a global solver tolerance). */
    pixelsPerMeter?: number;
    /** Solver sub-steps per fixed step. Default 4. */
    subSteps?: number;
}
/** Closest raycast hit. */
export interface RayHit {
    node: Node2D | null;
    point: Vec2;
    normal: Vec2;
    fraction: number;
}
export declare class Physics2D extends Aspect<"physics", Node2D> {
    static readonly aspect = "physics";
    private _motion;
    /** Static (walls, floors), kinematic (script-driven platforms), or dynamic (fully simulated).
     *  Default "dynamic", and LIVE: freeze a crate into `'static'`, hand a ragdoll to `'dynamic'`. */
    get motion(): MotionType;
    set motion(m: MotionType);
    private _fixedRotation;
    /** Lock rotation (essential for platformer characters). Live. */
    get fixedRotation(): boolean;
    set fixedRotation(v: boolean);
    private _bullet;
    /** Continuous collision for fast-moving bodies (projectiles). Live. */
    get bullet(): boolean;
    set bullet(v: boolean);
    private _mass;
    private _friction;
    private _bounce;
    private _gravityScale;
    private _linearDamping;
    private _angularDamping;
    private _group;
    private _repush;
    private _h;
    /** Which collision group this body belongs to (see Physics2D.addGroup). Live. */
    get group(): PhysicsGroup2D | undefined;
    set group(g: PhysicsGroup2D | undefined);
    /** Mass in world units. Omitted (or 0) = derived from the collider's AREA, so a big crate really is
     *  heavier than a small one. Setting it scales the shape-derived mass data, keeping the rotational
     *  inertia in the same ratio — a lopsided collider still tips the way its geometry says. */
    get mass(): number;
    set mass(v: number);
    /** Surface friction. 0 is frictionless, ~1 grippy; two bodies COMBINE as sqrt(a×b), so the lower
     *  value wins the argument. Default 0.6 — a neutral solid, matching 3D. */
    get friction(): number;
    set friction(v: number);
    /** Bounciness, 0..1 — the fraction of the approach speed returned on impact. Two bodies combine as
     *  MAX (the bouncier one wins — the opposite of friction), and below ~64 units/s no bounce is
     *  applied at all, which is what stops a ball jittering on the floor forever. */
    get bounce(): number;
    set bounce(v: number);
    private _pushMaterial;
    /** Native physics body id. 0 until attached, or if the build has no physics support. Mirrors 3D `Physics.id`. */
    get id(): number;
    onAttach(): void;
    onDetach(): void;
    /** Linear velocity in world units/second (fresh Vec2 on read). */
    get velocity(): Vec2;
    set velocity(v: Vec2Like);
    /** Angular velocity in degrees/second. */
    get angularVelocity(): number;
    set angularVelocity(degPerSec: number);
    /** Per-body gravity multiplier: 1 = full world gravity, 0 = floats, <0 = repelled. */
    get gravityScale(): number;
    set gravityScale(scale: number);
    get linearDamping(): number;
    set linearDamping(d: number);
    get angularDamping(): number;
    set angularDamping(d: number);
    /** Pause this body — it stops simulating and stops colliding until re-enabled. */
    set enabled(v: boolean);
    /** Box2D puts resting bodies to sleep; wake one to make it react to a change you made by hand. */
    set awake(v: boolean);
    /** Apply an instantaneous impulse at the centre of mass (never spins the body) and wake it. */
    applyImpulse(v: Vec2Like): this;
    /** Apply an impulse at a WORLD point — the lever arm becomes spin. Use this when the push has a real
     *  point of contact: a bullet's hit point, a blast pushing a prop at its base. */
    applyImpulseAt(v: Vec2Like, worldPoint: Vec2Like): this;
    /** Apply a continuous force (world units) and wake the body. */
    applyForce(v: Vec2Like): this;
    /** Set the world's gravity / solver settings. OPTIONAL: the world is created on the first body with
     *  gravity [0, -980], 64 px/m and 4 sub-steps. Calling this later changes gravity LIVE and leaves
     *  bodies alone. */
    static configure(config?: PhysicsConfig): void;
    /** World gravity, live. */
    static get gravity(): Vec2;
    static set gravity(g: Vec2Like);
    private static _gravity;
    /** Whether this host has 2D physics (a 2D engine built with CREATOR_2D_PHYSICS). False, never a
     *  throw, where there is no 2D engine at all (a 3d / core engine variant). It reports
     *  the build, not the world — there is nothing else to guard, since the world creates itself. */
    static get supported(): boolean;
    /** Render interpolation of body transforms between the fixed 60 Hz steps (global; default on). Turn
     *  off to save per-frame transform writes when you have many moving bodies / don't need >60 Hz
     *  smoothness — bodies then advance in discrete steps. */
    private static _interpolation;
    static get interpolation(): boolean;
    static set interpolation(on: boolean);
    /**
     * Register a collision group. Groups are SUBTRACTIVE and SYMMETRIC (see groups2d.ts):
     *
     *     const player  = Physics2D.addGroup()
     *     const bullets = Physics2D.addGroup().ignoreSelf().ignore(player)
     */
    static addGroup(label?: string): PhysicsGroup2D;
    /** The implicit group of every body that never named one - name it to exclude "everything else". */
    static get defaultGroup(): PhysicsGroup2D;
    /** Closest body hit by the segment, or null. `node` resolves the hit entity. */
    static raycast(from: Vec2Like, to: Vec2Like, q?: Query2D): RayHit | null;
    /** Every body along the segment, NEAREST FIRST - a piercing bullet, a laser, "how many walls are
     *  between us". Capped at 32 hits. */
    static raycastAll(from: Vec2Like, to: Vec2Like, q?: Query2D): RayHit[];
    /** Topmost body (solid or sensor) whose shape contains the world point, or null. "Topmost" means
     *  by DRAW order - renderPriority, then z - so picking agrees with what the player sees. */
    static overlapPoint(p: Vec2Like, q?: Query2D): Node2D | null;
    /** Everything within `radius` of a point - an explosion, an aura, an aggro range. */
    static overlapCircle(centre: Vec2Like, radius: number, q?: Query2D): Node2D[];
    /** Everything inside an axis-aligned box (centre + HALF-extents) - a room, a camera bound. */
    static overlapBox(centre: Vec2Like, half: Vec2Like, q?: Query2D): Node2D[];
    /**
     * Everything touching a capsule from-to of the given radius. A capsule is the shape a DIRECTED
     * question has: a beam with width, a sword arc, "does my radius fit through this gap" - none of
     * which an axis-aligned box can express.
     *
     * It is also the SWEPT test: a circle of radius r moving from A to B during a frame sweeps exactly
     * this capsule, so a fast projectile checked this way cannot tunnel through a thin wall the way two
     * separate position checks do.
     */
    static overlapCapsule(from: Vec2Like, to: Vec2Like, radius: number, q?: Query2D): Node2D[];
}
/** Which groups a query may hit, and what to skip. */
export type Query2D = {
    /** Only hit bodies in these groups. Omitted = everything. */
    groups?: PhysicsGroup2D[];
    /** Skip these nodes - the "don't hit myself" case a ray fired from inside its own body needs. */
    ignore?: Node2D | Node2D[];
};
