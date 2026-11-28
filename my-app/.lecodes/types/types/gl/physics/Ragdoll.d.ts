import { Aspect } from "../../core/Aspect";
import type { FieldMeta } from "../../core/fields";
import { type Vec3Like } from "../../math/vec";
import { Node } from "../Node";
export interface RagdollHinge {
    /** The hinge axis in the MODEL's space (its rest pose: +Z forward, +Y up, +X the model's left in
     *  glTF). Perpendicular to the bone; the engine drops any component along it. */
    axis: Vec3Like;
    /** The bend range about `axis` in degrees, relative to the pose the ragdoll was built in — a knee
     *  is `{ axis: [1, 0, 0], min: 0, max: 140 }`: it folds one way only. */
    min: number;
    max: number;
}
export interface RagdollPart {
    /** The bone the body sits on — its origin is the joint. */
    bone: string;
    /** The bone the capsule points at (the next joint down). Omitted = a leaf: `length` along the line
     *  from the parent part's origin (a head, a hand, a foot without toes). */
    to?: string;
    /** The bone of the part this one hangs from (default: the previous part in the list). The root
     *  has none. */
    parent?: string;
    /** Capsule radius in metres (default 0.05). */
    radius?: number;
    /** Length in metres: a leaf's, or an override of the distance to `to`. */
    length?: number;
    /** This part's share of the ragdoll's `mass` (relative weight, default 1). */
    mass?: number;
    /** Cone half-angle in degrees the part may swing off its parent (default 30). Ignored with `hinge`. */
    swing?: number;
    /** Twist half-angle in degrees about its own axis (default 20). */
    twist?: number;
    /** A one-way joint instead of the cone. */
    hinge?: RagdollHinge;
}
/** How the body lies: on its back (the chest points up), prone (the chest points down), or on a side. */
export type RagdollFacing = "up" | "down" | "side";
export interface RagdollActivateOptions {
    /** A LAUNCH added to every part's own motion (world m/s) — an explosion, a throw. The bones' own
     *  motion (the run, the swinging arms) is measured by the engine and needs no help. */
    velocity?: Vec3Like;
    /** The motors' strength from the first step (default: the current `strength`). */
    strength?: number;
    /** The root anchored to the animation from the first step (default: the current `anchored`). */
    anchored?: boolean;
}
export interface RagdollDeactivateOptions {
    /** Seconds the animator takes to transition OUT of the fallen pose into whatever plays next (a
     *  get-up take started right after, or the loop). 0 (default) = a cut. Move the model node under
     *  the hips before this call: the bones are handed back against its new transform. */
    blend?: number;
}
export interface RagdollHitOptions {
    /** How long the body stays powered before the bones go back to the animator (s, default 0.6). */
    duration?: number;
    /** The transition out of the reaction's last physical pose (s, default 0.25). */
    blend?: number;
    /** The motors' strength during the reaction (default 1). */
    strength?: number;
}
export declare class Ragdoll extends Aspect<"ragdoll", Node> {
    static readonly aspect = "ragdoll";
    /** Whether this host can drop a body: 3D physics with ragdoll parts. False, never a throw,
     *  without physics or on an older host. A host that has it can still refuse the parts
     *  (`activate()` returns false). */
    static get supported(): boolean;
    /** The parts: `'humanoid'` (default) finds the standard bones by name; a list places bodies on any
     *  bones — parents before children. */
    parts: RagdollPart[] | "humanoid";
    /** Total mass in kg (default 70), split between the parts by their `mass` shares. */
    mass: number;
    /** Friction of every part (default 0.6 — the physics default). */
    friction: number;
    /** Linear / angular damping of every part; 0 = Jolt's own 0.05. More angular damping settles a
     *  flailing body sooner. */
    linearDamping: number;
    angularDamping: number;
    /** What the parts collide with. `'static'` (default): the static geometry and other such ragdolls
     *  only — dynamic bodies, character controllers and vehicles pass through a fallen body, which then
     *  never shoves or blocks anything and costs nothing when they meet. `'all'`: a regular dynamic
     *  body that bumps into everything (and gets kicked awake by everything). */
    collide: "static" | "all";
    /** Once every part of a LIMP body has come to rest the parts turn static where they lie (default
     *  true): the pose holds, nothing can wake a settled body and it costs the solver nothing —
     *  `deactivate()` / `activate()` still work (activate makes it dynamic again). A driven or anchored
     *  body never freezes. */
    freeze: boolean;
    /** Seconds limp after which the body freezes whatever it is doing — a twitch on a slope or a pile
     *  never sleeps on its own. 0 (default) = no cap. */
    freezeAfter: number;
    /** The joint motors: the position spring's frequency in Hz (default 6 — higher = a stiffer, quicker
     *  return to the animated pose) and damping ratio (default 1 = critical, no overshoot). */
    driveFrequency: number;
    driveDamping: number;
    /** The motors' torque limit at strength 1, in N·m per kg of the part (default 12: ~180 N·m at the
     *  hips of an 80 kg body, ~25 at a forearm). Lower = a hit displaces a limb more before the
     *  animation wins it back. */
    driveTorque: number;
    /** Joint friction in N·m per kg of the part (default 0.3): a torque that resists any joint motion,
     *  motor or not — a limp body folds instead of flopping like jelly. */
    jointFriction: number;
    /** Where the joint limits come from. `'clips'` (default): measured from the animation — at the first
     *  activation that finds clips on the model's animator, every joint's swing and twist range over
     *  every bound clip becomes its limit (plus `limitsMargin` on each side), so the motors never
     *  target a pose the limits forbid and a limp body settles into poses the clips use; until clips
     *  are bound the part table's cones apply. `'table'`: the part table's cones and hinges only. */
    limits: "clips" | "table";
    /** Degrees added on each side of a learned range (default 10). */
    limitsMargin: number;
    static fields: FieldMeta<Ragdoll>;
    private _id;
    private _active;
    private _bones;
    private _strength;
    private _anchored;
    private _hipsFwd;
    private _hipsUp;
    private _ramp;
    private _release;
    onAttach(): void;
    onDetach(): void;
    /** Hand the bones to physics from the pose they are in right now, each moving as it did over the
     *  last two frames (the engine measures: a runner keeps travelling, a swinging arm keeps swinging). */
    activate(opts?: RagdollActivateOptions): boolean;
    /** Take the bones back: the animator's pose shows again from the next frame — through a `blend`
     *  out of the fallen pose when asked (play the get-up take right after, with its own fade: it
     *  starts from where the body lies). */
    deactivate(opts?: RagdollDeactivateOptions): void;
    /** Physics owns the bones right now. */
    get active(): boolean;
    /** Active and every part asleep (or frozen) — the body has come to rest. */
    get settled(): boolean;
    /** The joint motors' strength, 0..1: how hard every joint is pulled toward the pose the animator
     *  shows (0 = off — a limp body). Kept across activations. */
    get strength(): number;
    set strength(v: number);
    /** The hips follow the animation kinematically (the body stands in its clip while physics moves the
     *  limbs — hit reactions, a stagger). Off = the hips are a free body (a fall). */
    get anchored(): boolean;
    set anchored(v: boolean);
    /** The joints give way: the strength ramps to 0 over `seconds` and the anchor comes off — a body
     *  shot mid-stride keeps its pose for a moment and then collapses, instead of switching off. */
    goLimp(seconds?: number): void;
    /** A flinch: the body powers up anchored to its animation (if it is not already active), the struck
     *  part gets the impulse (N·s, at a world point), and after `duration` the bones go back to the
     *  animator through `blend`. On a limp body (a corpse) it is just the impulse. */
    hit(bone: string, v: Vec3Like, at?: Vec3Like, opts?: RagdollHitOptions): boolean;
    /** The root part's bone (the hips): where the body is. */
    get root(): Node | null;
    /** How the body lies: `'up'` on its back (the chest points up), `'down'` prone, `'side'` otherwise.
     *  Read while it is down, to pick the get-up take. */
    get facing(): RagdollFacing;
    /** Where the head points along the ground, as a yaw in degrees (the model node's `eulerAngles` y
     *  that faces that way): where a get-up take that rises head-first ends up facing. A body still
     *  upright answers with the way its chest faces. */
    get heading(): number;
    /** The bones that carry a part, in order. */
    get bones(): string[];
    /** The rigid-body id of a part (0 if none) — for the plain body calls. */
    bodyOf(bone: string): number;
    /** Push one part: an impulse in N·s, at a world point (a hit) or through its centre. Wakes the body. */
    impulse(bone: string, v: Vec3Like, at?: Vec3Like): boolean;
    /** The strength ramp (goLimp) and the hit reaction's hand-back. */
    update(dt: number): void;
}
