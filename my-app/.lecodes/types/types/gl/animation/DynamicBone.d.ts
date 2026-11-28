import { Aspect } from "../../core/Aspect";
import type { FieldMeta } from "../../core/fields";
import { Vec3, type Vec3Like } from "../../math/vec";
import { Node } from "../Node";
/** One value for the chain, or `[root, tip]` interpolated down it by depth. */
export type DynamicBoneCurve = number | readonly [root: number, tip: number];
/** `'none'`, `'probe'` (a ray from the chain root down against the physics world, every frame), a
 *  height (a horizontal plane at that world y) or a world point (a plane through it, `floorNormal` up). */
export type DynamicBoneFloor = "none" | "probe" | number | Vec3Like;
/** `'auto'` = every DynamicBoneCollider under the model; `'humanoid'` = those plus capsules generated
 *  on the standard humanoid bones (hips, spine, head, limbs — the Ragdoll's layout); `'none'`; or the
 *  nodes carrying the colliders to use. */
export type DynamicBoneColliders = "auto" | "humanoid" | "none" | Node[];
/** The cloth's SIDE of every collider marked `oneSided`: `'none'` = no side, every collider pushes a bone to
 *  its nearest surface (tails, ropes); `'auto'` = away from the root bone's own axis (a cloak's strips round
 *  a spine face out from it); a vector = a fixed direction in the root bone's frame (a cape hanging BEHIND
 *  the arms: the body's backward). A one-sided collider that is moving AWAY from that side — an arm swinging
 *  forward under the cape — puts a bone it has run into over to the side instead of carrying it: the arm
 *  passes through the cloth and the cape hangs behind it again, instead of being dragged round the body.
 *  Still, or moving toward the cloth, it pushes like any other collider, so cloth draped on an arm at rest
 *  stays where it is. Two-sided colliders (the body's) never read the side. */
export type DynamicBoneSide = "none" | "auto" | Vec3Like;
/** A capsule (or a sphere) riding a bone — what dynamic bones stay out of. Attach to a body bone:
 *  `hips.aspect(DynamicBoneCollider, { radius: 0.12, to: 'Spine' })`. The capsule runs from
 *  `offset` (the bone's origin by default) to the `to` bone's origin, or to `end` (both in the bone's
 *  local space); neither = a sphere at `offset`. Picked up by every DynamicBone on the same model
 *  with `colliders: 'auto'` / `'humanoid'`, or listed explicitly. */
export declare class DynamicBoneCollider extends Aspect<"dynamicBoneCollider", Node> {
    static readonly aspect = "dynamicBoneCollider";
    private _radius;
    /** Radius in metres, in the world: the bone's scale does not touch it (`offset` / `end` are in the bone's own units). */
    get radius(): number;
    set radius(v: number);
    private _offset;
    /** Start of the capsule in the bone's local space (default: the bone's origin). */
    get offset(): Vec3Like;
    set offset(v: Vec3Like);
    private _end?;
    /** End of the capsule in the bone's local space (a sphere when neither `end` nor `to` is set). */
    get end(): Vec3Like | undefined;
    set end(v: Vec3Like | undefined);
    private _to?;
    /** The bone the capsule reaches (its origin), instead of `end`. */
    get to(): string | undefined;
    set to(v: string | undefined);
    private _oneSided;
    /** ONE-SIDED: the cloth belongs on the chain's `side` of this capsule (see DynamicBone.side). While the capsule
     *  moves away from that side it puts a bone it has run into over to the side instead of carrying it — an arm
     *  under a cape may push the cape back, never drag it forward round the body. Needs a `side` on the DynamicBone. */
    get oneSided(): boolean;
    set oneSided(v: boolean);
    static fields: FieldMeta<DynamicBoneCollider>;
    private _id;
    private _segment;
    onAttach(): void;
    /** A field changed: re-describe the capsule to the engine. Every field is live. */
    protected flush(): void;
    onDetach(): void;
}
export declare class DynamicBone extends Aspect<"dynamicBone", Node> {
    static readonly aspect = "dynamicBone";
    /** Whether this host simulates dynamic bones. False, never a throw, on Web Lite and in headless
     *  tests; there the aspect attaches, warns once, and `chain` stays empty. */
    static get supported(): boolean;
    private _bones?;
    /** Only these bones (by name) join the chain — the root always does, a bone left out takes its
     *  subtree with it. Default: the root's whole subtree. */
    get bones(): string[] | undefined;
    set bones(v: string[] | undefined);
    private _depth;
    /** Depth limit under the root (0 = no limit). */
    get depth(): number;
    set depth(v: number);
    private _radius;
    /** Particle radius for the collisions, metres. */
    get radius(): DynamicBoneCurve;
    set radius(v: DynamicBoneCurve);
    private _stiffness;
    /** 0..1 — how fast a bone returns to the animated shape (per 1/60 s). 0 = a rope, 1 = rigid. */
    get stiffness(): DynamicBoneCurve;
    set stiffness(v: DynamicBoneCurve);
    private _damping;
    /** 0..1 — velocity lost per 1/60 s. 0.02 swings like a rope, 0.1 settles like a tail, 0.3 is honey. */
    get damping(): DynamicBoneCurve;
    set damping(v: DynamicBoneCurve);
    private _gravity;
    /** m/s² downward. A hanging rest pose feels none of it (the bone length cancels it); a pose that
     *  sticks out droops by as much as `stiffness` lets it. */
    get gravity(): DynamicBoneCurve;
    set gravity(v: DynamicBoneCurve);
    private _angleLimit;
    /** Max deviation from the animated direction, degrees per bone (0 = free). */
    get angleLimit(): DynamicBoneCurve;
    set angleLimit(v: DynamicBoneCurve);
    private _mass;
    /** Relative mass per bone. A bone-length constraint moves its two ends in inverse proportion to
     *  their masses (the root is kinematic): `[3, 1]` makes a tail's base carry its tip, `1` shares
     *  evenly like a rope. */
    get mass(): DynamicBoneCurve;
    set mass(v: DynamicBoneCurve);
    private _pinned?;
    /** Bones (by name) that ride the animation exactly while their subtrees still simulate: a sheet's
     *  several roots under one anchor (a cloak's seven strips under the spine), so ONE chain owns them all
     *  and `link` ties neighbouring strips — neighbours in THIS order, so list the strips round the ring
     *  (front-left … back … front-right); the front stays open. */
    get pinned(): string[] | undefined;
    set pinned(v: string[] | undefined);
    private _pinGive;
    /** Metres a PINNED bone may be pushed off its animated place by a collider — a soft pin. Its particle
     *  collides and takes the edge pushes like a free bone (the strip below hangs from where it IS) and is
     *  drawn back to the animation when the collider leaves; the bone's local translation follows. A hard
     *  pin (0) at a capsule's edge made the first free bone below it jitter: the edge push on a segment
     *  with an immovable end is a lever, and a touch near the root threw the child out. 2–3 cm for a
     *  cloak's roots under a shoulder capsule. */
    get pinGive(): number;
    set pinGive(v: number);
    private _follow;
    /** 0..1 of the character's travel the chain takes rigidly (0 = the full whip on a dash, 1 = it
     *  moves with the body and only the pose's own motion swings it). */
    get follow(): number;
    set follow(v: number);
    private _wind;
    /** World wind, m/s². */
    get wind(): Vec3Like;
    set wind(v: Vec3Like);
    private _spin;
    /** The BODY'S TURN, ≥ 0. Above 0 the chain lives in the parent bone's ROTATING frame: `damping` acts
     *  against the body's rigid motion (its travel plus its spin), so a heavily damped cloak RIDES a turn —
     *  sweeps round with the back — instead of standing in the world while the character spins under it and
     *  being dragged round after. The turn's inertia comes back as the frame's forces, scaled by this value:
     *  a centrifugal push `ω² · r` along each bone's animated direction from the axis (the hem, farthest
     *  from the spine, flies out and, on the chain's length, up). The frame's own physics is built in: the
     *  whip back when the turn starts and forward when it stops, Coriolis. 1 = the physical push; more = a
     *  bigger fling. With low damping the frame reproduces a free particle (nothing is counted twice);
     *  an animation's spine sway is ~1 % of a 900°/s turn. A rotation over 90° in one frame (a respawn
     *  facing) counts as a snap, not a spin. 0 = the plain translational frame, no turn forces. */
    get spin(): number;
    set spin(v: number);
    private _spinInertia;
    /** With `spin`: the cloth's INERTIA against the body's turn, seconds — the cloth's own rotation follows the
     *  body's with this time constant. It falls behind when a turn starts (by about ω·τ: 45° at 900°/s and 0.05),
     *  rides once caught up, and keeps turning past the back when the body stops (the same angle, eased out over
     *  τ). Smooth by construction. 0 = glued to the turn; large = the cloth stays in the world while the body spins. */
    get spinInertia(): number;
    set spinInertia(v: number);
    private _link;
    /** 0..1 strength of the ties between neighbouring columns at the same depth (a cloak). */
    get link(): number;
    set link(v: number);
    private _weight;
    /** 0..1 blend from the animation (0) to the simulation (1). At 0 nothing is simulated and the
     *  chain re-arms on the animated pose when it comes back. */
    get weight(): number;
    set weight(v: number);
    private _rate;
    /** Substep rate, Hz (≤ 4 substeps per frame). */
    get rate(): number;
    set rate(v: number);
    private _teleport;
    /** A root jump longer than this in one frame (metres) resets the chain instead of whipping it. */
    get teleport(): number;
    set teleport(v: number);
    private _floor;
    /** What the particles stay above: `'none'`, `'probe'`, a height, or a world point. */
    get floor(): DynamicBoneFloor;
    set floor(v: DynamicBoneFloor);
    private _floorNormal;
    /** The floor plane's normal when `floor` is a point. */
    get floorNormal(): Vec3Like;
    set floorNormal(v: Vec3Like);
    private _floorFriction;
    /** Friction against the floor, a Coulomb coefficient: a resting bone's slide loses up to
     *  `floorFriction · gravity · dt` of speed per substep (0 = ice, 1 = a rubber sole). While a bone
     *  rests on the floor or a collider, `stiffness` and `angleLimit` let go of it: the surface's
     *  reaction outranks the spring, or a hem folded on the floor would run away along it. */
    get floorFriction(): number;
    set floorFriction(v: number);
    private _iterations;
    /** Constraint passes per substep (1..8, default 4). Each pass shares every bone length between its
     *  ends, so a pull needs passes to travel down a long chain: a long rope may want 8, a short tail is
     *  fine with 2. */
    get iterations(): number;
    set iterations(v: number);
    private _colliders;
    /** What the chain collides with (see DynamicBoneColliders). */
    get colliders(): DynamicBoneColliders;
    set colliders(v: DynamicBoneColliders);
    private _side;
    /** The cloth's outside — makes the colliders one-sided (see DynamicBoneSide). */
    get side(): DynamicBoneSide;
    set side(v: DynamicBoneSide);
    private _guideHold;
    /** How firmly `guide()` targets are HELD through the constraint passes, 0..1. At 0 a guide is applied once
     *  before the passes and the length / link passes may drag the bone back toward its un-guided neighbours
     *  within the same frame; at 0.5 it is re-pulled after every pass with half its weight (converges with the
     *  passes), at 1 with its full weight (a target the bone length cannot reach then jitters). */
    get guideHold(): number;
    set guideHold(v: number);
    private _edges;
    /** The chain's EDGES collide with the capsules too — every bone segment and every link, not only the bones'
     *  particles: a capsule thinner than a bone's length (a forearm) no longer passes through the cloth between
     *  two bones. Off = particles only. */
    get edges(): boolean;
    set edges(v: boolean);
    static fields: FieldMeta<DynamicBone>;
    private _id;
    private _chain;
    private _depths;
    private _blob;
    private _sent;
    private _floorKey;
    private _colliderKey;
    private _collidersDirty;
    private _collidersRef;
    private _own;
    private _colliderSet;
    /** The bones of the chain, the root first. */
    get chain(): readonly Node[];
    onAttach(): void;
    /** Every field is live: a write marks the chain dirty and what changed is pushed here, once, before
     *  the next step (the floor and the collider list are each keyed, so a point written every frame
     *  costs one compare). */
    protected flush(): void;
    onDetach(): void;
    /** Snap the chain onto the animated pose next frame (a teleport, a camera cut). */
    reset(): void;
    /** GUIDES: world points the bones' particles are drawn to each substep before the constraints —
     *  weight 1 = there before them, the rest of the chain hangs, collides and links as before (a cape's
     *  strips riding the arms). Replaces the previous set; an empty list clears. A late-phase script
     *  (after the animator, before the engine's chain stage) refreshes it every frame. */
    guide(rows: readonly {
        bone: Node;
        at: Vec3Like;
        weight: number;
    }[]): void;
    /** The particles' world positions (the bones, then the leaves' virtual tips) — for a debug draw. */
    get particles(): Vec3[];
    private _collect;
    private _fill;
    /** Neighbour links: the bones at the same depth tied pairwise, the columns in the order of `pinned` (a cloak's
     *  strips listed round the ring) — columns not listed there follow in tree order. Tree order alone is the
     *  engine's child order, which for a GLB is the file's node order REVERSED (Filament prepends each child), so
     *  strips added to a rig later were tied across the body instead of to their neighbours: the ermine's cloak
     *  had one true neighbour pair out of eight, the rest were rods through the chest. */
    private _links;
    private _sync;
    private _pushFloor;
    private _pushColliders;
    /** Capsules on the standard humanoid bones, sized like the Ragdoll's parts. */
    private _makeHumanoid;
}
