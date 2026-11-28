import { AnimationClip } from "./AnimationClip";
import { Loop } from "./Loop";
import { Layer } from "./Layer";
import { Playback } from "./Playback";
import { Vec3 } from "../../math/vec";
import type { Node } from "../Node";
/** A position on a blend axis (1D) or plane (2D). */
export type BlendPosition = number | readonly [number, number];
export type PlayOptions = {
    /** Transition seconds — how long the difference to the pose the layer SHOWED (its loop, a one-shot,
     *  or rest) takes to decay. Default `0` = cut: a fade is always asked for, never implied. Also the
     *  transition back to the loop at the end unless `fadeOut` overrides it. */
    fade?: number;
    /** Transition seconds for the way in only (overrides `fade`). */
    fadeIn?: number;
    /** One-shots: the transition BACK to the loop after the end (overrides `fade`; `0` = cut at the end).
     *  The clip plays to its last frame; the loop then takes over and the difference between the two poses
     *  (and their velocities) decays over this time, so no part of the clip is cut — to play less of it,
     *  give it an `end`. On a layer with no loop the clip HOLDS its last frame (a rock that broke stays
     *  broken) — `anim.stop({ fade })` is the way back to rest. */
    fadeOut?: number;
    /** Playback rate for this clip (default 1). */
    speed?: number;
    /** Rewind even if the clip is already playing (default: rewind only if it isn't). */
    restart?: boolean;
    /** Play a WINDOW of the clip, seconds of the clip: enter at `start` (default 0; only when the play
     *  rewinds — see `restart`) and treat `end` (default the clip's end) as the end — the hand-over fires
     *  there, the last frame held there, events beyond it never fire. Only the swing of a longer take, the
     *  wind-up without the recovery. A window that lives in the clip table belongs in
     *  `AnimationClip.from(clip, { from, to })` instead. Not combined with `phase`. Hosts without the
     *  window play the whole clip. */
    start?: number;
    end?: number;
    /** Enter the clip at a point in the GAIT CYCLE instead of at its start: `'match'` = the phase the
     *  layer shows right now (the walk's left foot is down → the turn clip starts where its left foot
     *  is down too, so nothing slides), or a number 0–1. Clips without a gait cycle ignore it. */
    phase?: number | "match";
    /** TURN WARP (degrees, + = left): the node turns this much in total over the clip instead of what the
     *  clip's baked heading says — its turn curve scaled, so the difference grows where the clip turns and
     *  pivots about the planted foot. A 45° start played with `turn: 60` turns 60; played with `turn: 45`
     *  it lands on 45 exactly whatever the clip's own run-off. Needs `rootMotion` + `rootRotation` and a
     *  clip with a baked heading (`lecodes assets marks` / `retarget`); a clip that turns under 10° is
     *  left alone. Ignored by hosts without it. */
    turn?: number;
};
export type StopOptions = {
    fade?: number;
};
export type LoopOptions = {
    /** Transition seconds from whatever the layer shows — its previous loop, a one-shot still playing,
     *  or rest. Default `0` = cut: a loop wanting a transition asks for one (`{ fade: 0.2 }`). */
    fade?: number;
    /** Playback rate of the loop's clips (default 1). */
    speed?: number;
    /** Where in the CYCLE to start, 0–1, or `'match'` = where the layer is now (what a gait loop taking
     *  over from a start / turn clip wants). The members share one clock, so this is every member's phase. */
    phase?: number | "match";
};
/** A blend member with its CYCLE given explicitly: `at` = its position, `offset` = its gait phase at t = 0
 *  (0 = a left-foot-down, 0.5 = a right-foot-down, 0–1), `cycles` = how many gait cycles the clip holds
 *  (a two-stride loop: 2). Both are measured offline from the clip's foot marks. Members given as a
 *  bare position run in normalized time and have no cycle (nothing phase-matches to them). */
export type BlendMember = {
    at: BlendPosition;
    offset?: number;
    cycles?: number;
};
/** What a layer loops: one clip (name / index), or a blend space `{ name: position | { at, offset, cycles } }`. */
export type LoopDef = string | number | Record<string, BlendPosition | BlendMember>;
/** One clip the layer shows this frame — `layer.active` / `anim.active` (a debug overlay's list). */
export type ActiveClip = {
    name: string;
    clip: AnimationClip;
    /** contribution to the pose, 0–1: the shown one-shot 1, a loop member its blend share */
    weight: number;
    /** clock (s) */
    time: number;
    /** a member of the layer's loop (else the layer's one-shot) */
    loop: boolean;
};
export type LayerOptions = {
    /** Bone name(s): the layer drives only these subtrees (`'Spine1'` = upper body). Default: the whole rig. */
    mask?: string | string[];
    /** Blend each clip's DELTA from its own first frame on top of the layers below (lean, breathe, recoil)
     *  instead of overriding them. */
    additive?: boolean;
    /** Layer contribution 0–1 (default 1). */
    weight?: number;
};
export type ClipEventHandler = (clip: string, layer: Layer) => void;
/** A foot planted: which one, and where in the world it landed. */
export type StepHandler = (side: "left" | "right", position: Vec3) => void;
/** A loop's GAIT CYCLE as two numbers — what a blend member's `{ offset, cycles }` wants: φ(t) = offset +
 *  cycles · t / duration, 0 = a left-foot-down. `residual` = the worst foot-down's distance from that line
 *  (cycles; a clean loop sits under 0.03), `steps` = the foot-downs it was fitted through. */
export type ClipCycle = {
    offset: number;
    cycles: number;
    residual: number;
    steps: number;
};
/** A loop's cycle found by POSE against a reference loop (`clipInfo(clip).alignTo(ref)`): the `{ offset,
 *  cycles }` under which it shows the reference's pose at the reference's phase. `score` = the fit at that
 *  alignment (metres, the joint distance + velocity measure), `margin` = how much worse the runner-up
 *  alignment ≥ 0.2 cycle away is — near 0 means ambiguous (a mirror pair, an in-place idle). */
export type ClipAlign = {
    offset: number;
    cycles: number;
    score: number;
    margin: number;
};
/** What the engine measured on a clip once it was bound to this skeleton (`anim.clipInfo('Walk')`).
 *  The root curves are of the clip's ROOT bone — its travel is what root motion would move. */
export type ClipInfo = {
    /** total horizontal root travel, metres */
    travel: number;
    /** mean root speed over the clip, m/s */
    speed: number;
    /** total root yaw, radians (+ = left) */
    turn: number;
    /** the root barely moves — an in-place clip */
    inPlace: boolean;
    /** The gait cycle fitted through the foot contacts (a foot already down at t = 0 is not a step) —
     *  the numbers a blend member takes as `{ offset, cycles }`. Undefined: no steps. */
    cycle(): ClipCycle | undefined;
    /** This loop's cycle found by POSE against `reference` (its cycle given, else `reference`'s `cycle()`,
     *  else offset 0 / one cycle — the answer is then relative to the reference's own time). Reads no marks:
     *  a markless loop (swimming, breathing, an upper-body sway) gets a cycle, and a marked one gets a
     *  second opinion — a mirrored anchor shows as a 0.5 disagreement with `cycle()`. Undefined: nothing to compare. */
    alignTo(reference: string | number, cycle?: {
        offset: number;
        cycles: number;
    }): ClipAlign | undefined;
    /** the clip has a gait cycle (feet planting in turn) — `phaseAt` is meaningful */
    hasPhase: boolean;
    /** When each foot TOUCHES the ground, seconds — the phase anchor. `still` is the window inside it
     *  where the foot is genuinely STATIONARY (a touching foot still rolls for its first beats, and a
     *  stop take's final plant touches long before the body has braked); absent = never still.
     *  `at` = where the foot is at the touch's start ([x, y, z], model space). */
    contacts: {
        side: "left" | "right";
        from: number;
        to: number;
        at: [number, number, number];
        still?: {
            from: number;
            to: number;
        };
    }[];
    /** the HANDS on the ground (a cartwheel, a roll, a vault) — from the clip's marks in the GLB; empty when none */
    hands: {
        side: "left" | "right";
        from: number;
        to: number;
        at: [number, number, number];
        still?: {
            from: number;
            to: number;
        };
    }[];
    /** A CLIMBING clip's tread levels (a stair or slope take): the model-space heights its feet plant
     *  at, sorted ascending, with the riser (median level spacing — the step height the clip was
     *  authored for). Absent on a flat clip. */
    treads?: {
        riser: number;
        levels: number[];
    };
    /** the gait phase at `time`: 0 at a left-foot-down, 0.5 at a right-foot-down; -1 without a cycle */
    phaseAt(time: number): number;
    /** cumulative root travel (m) at `time` */
    travelAt(time: number): number;
    /** cumulative root yaw (rad, + = left) at `time` */
    turnAt(time: number): number;
    /** the root's own speed at `time`, m/s — how fast the clip is moving the body right there */
    speedAt(time: number): number;
    /** the PELVIS' yaw relative to the clip's heading at `time` (rad, + = left, wrapped to ±π): the stance twist
     *  the heading leaves out — an idle stands ~43° off the course it starts along, a stop's tail turns into that
     *  stance while the heading holds. A controller that switches clips mid-pose can keep the PELVIS continuous
     *  (turn the node by the difference between the two clips' values) where keeping the course would swing
     *  the body. Without a baked heading: the pelvis' yaw at frame 0 throughout. */
    pelvisYawAt(time: number): number;
    /** the unit travel direction at `time` ([x, z], model space, held through stills) — integrate
     *  direction × d(travel) to reconstruct the root's 2D path (a treadmill display, a turn's arc) */
    directionAt(time: number): [number, number];
    /** the first time the clip has turned `yaw` radians (+ = left): where to enter a turn a body has
     *  already begun, so the clip continues the move instead of restarting it */
    timeAtTurn(yaw: number): number;
    /** How far this clip's pose is from `target`'s, in metres — the joint distance plus the velocity
     *  difference over a tenth of a second, the planted foot weighted most. That difference is exactly
     *  what a hand-over hands the transition to decay away, so it says what switching to `target` would
     *  cost at `time`. The two are lined up by cycle PHASE (a clip that continues the walk) or by TIME
     *  (`align: 'time'` — two clips that both begin from standing share no cycle). */
    fitTo(target: string | number, time: number, options?: {
        align?: "phase" | "time";
    }): number | undefined;
    /** The earliest moment (seconds) at which handing over to `target` costs no more than `within`
     *  metres — a start's last steps ARE the walk, so this is where it stops being worth playing.
     *  `atContact` (default true) snaps to the next foot-down: a switch under a planted foot is the one
     *  the eye forgives. -1 = the clip never gets that close. */
    exitTo(target: string | number, options?: {
        within?: number;
        atContact?: boolean;
        align?: "phase" | "time";
    }): number;
    /** The knee's bend plane at `time`, predicted from the skeleton's calibrated hinge axis carried by
     *  this clip's own thigh rotation — continuous even where the leg is straight (where a plane
     *  derived from positions is pure noise). `pole` = unit direction from the hip→ankle line toward
     *  the knee (a two-bone solver's bend direction), `normal` = the plane's normal; both in the model
     *  pose's frame. Undefined = no leg chain, or no knee motion bound to calibrate from. */
    kneePoleAt(side: "left" | "right", time: number): {
        pole: [number, number, number];
        normal: [number, number, number];
    } | undefined;
    /** The clip's baked physics at `time` (unit body mass, model space): `com` = the body's center of
     *  mass (biomechanical segment fractions on the classified bones), `velocity` = its velocity
     *  (= linear momentum per kg), `angular` = the angular momentum about the COM (m²/s per kg,
     *  low-passed ~0.5 s — the REGULATED component, e.g. a turn's sustained yaw; the per-stride
     *  pitch/roll exchange between the limbs and the trunk is filtered out),
     *  `support` = per-foot load [left, right] — contact-gated, split by where the COM stands between
     *  the feet, scaled by the vertical force proxy (above 1 on a landing impact, 0 in flight).
     *  A model, not a measurement — meant for ranking transitions and display, both sides of any
     *  comparison sharing the same model. Undefined = nothing classified on this skeleton. */
    physicsAt(time: number): {
        com: [number, number, number];
        velocity: [number, number, number];
        angular: [number, number, number];
        support: [number, number];
    } | undefined;
    /** The clip's MATCHING FEATURE ROW at `time` — a fresh Float32Array(37) in the clip's heading
     *  frame at that time (x lateral, + left; y up; z forward): 0–5 feet positions relative to the
     *  pelvis' ground point, 6–11 feet velocities, 12–14 pelvis velocity, 15 pelvis height, 16–18
     *  COM velocity, 19–20 support L/R, 21–22 contact phase L/R, 23 yaw angular momentum, 24–31 the
     *  clip's own path 0.3/0.6/1.0/1.5 s ahead as (lateral, forward) pairs, 32–35 facing change at
     *  those horizons (rad, + = left), 36 cyclic flag. What a trajectory-and-state matcher compares.
     *  Undefined = no leg chain. */
    featuresAt(time: number): Float32Array | undefined;
    /** The take is a LOOP by measurement: its seam is continuous (feet back where they started
     *  relative to the root, no turn). Starts, stops and turns are not. */
    cyclic: boolean;
};
/** The calibrated knee hinge-axis report (`anim.feet.kneeAxis('left')`): the axis in the thigh's local
 *  frame, and the calibration's own confidence — the angular spread of its measurements (radians;
 *  a real knee comes in at a few degrees) over `samples` consecutive-frame deltas of the pack.
 *  `plant` = the calibrated PLANT HEIGHTS (model space): where the ankle / toe actually sit under
 *  full weight, the median of the pack's still-window lows — absent when nothing plants. */
export type KneeAxisReport = {
    axis: [number, number, number];
    spreadMean: number;
    spreadMax: number;
    samples: number;
    plant?: {
        ankleY: number;
        toeY: number;
    };
};
/** A clip bound to a layer — one per (clip, layer), reused by every play. `playback` = the most recent
 *  one-shot on it (`playing` while it still owns the layer; kept after that so its handle can still be
 *  read — a restart re-enters the same slot with a new record). */
export type SlotRec = {
    name: string;
    clip: AnimationClip;
    slot: number;
    layer: LayerRec;
    inBlend: boolean;
    playback?: PlaybackRec;
};
export type PlaybackRec = {
    slot: SlotRec;
    playing: boolean;
    done: Promise<boolean>;
    resolve: (natural: boolean) => void;
};
export type LayerRec = {
    index: number;
    view: Layer;
    slots: SlotRec[];
    loop?: LoopRec;
    weight: number;
    mask: string;
    additive: boolean;
};
export type LoopRec = {
    layer: LayerRec;
    members: {
        name: string;
        slot: SlotRec;
    }[];
    value: BlendPosition;
    view: Loop;
    dead: boolean;
};
export declare class Core {
    id: number;
    /** Added clips by name (`addClip`) — the lookup index; an added name overrides an embedded one. */
    readonly table: Map<string, AnimationClip>;
    readonly layers: LayerRec[];
    speed: number;
    private _embedded?;
    private readonly _added;
    private _list?;
    private readonly _listeners;
    readonly node: Node;
    constructor(node: Node);
    embedded(): AnimationClip[];
    /** The ordered clip list: the GLB's clips in file order (an added clip of the same name takes the
     *  embedded one's place), then the remaining added clips in insertion order. Cached until addClip. */
    clips(): AnimationClip[];
    addClip(name: string, clip: AnimationClip): void;
    /** A clip by name (added first, then embedded), or by index into `clips()` (none = the first). */
    resolveClip(ref: string | number | undefined): [string, AnimationClip] | undefined;
    private clipNames;
    /** Create the native animator on demand. False = nothing to animate (warned). */
    ensure(): boolean;
    /** The native animator for the RIG alone — an IK chain or a socket on a model that has no clips
     *  still needs the joint tree described to the engine. False = no transform hierarchy (warned). */
    ensureRig(): boolean;
    destroy(): void;
    newLayer(options?: LayerOptions): LayerRec;
    addLayer(options: LayerOptions): Layer;
    /** Arm the layer's next transition with a wind-up: see `Layer.anticipate`. */
    anticipate(L: LayerRec, amount: number): void;
    pushLayer(L: LayerRec): void;
    /** The layer's slot for the clip — bound on first use, reused after that. */
    slotFor(L: LayerRec, name: string, clip: AnimationClip): SlotRec | undefined;
    /** The base layer's native slot for a clip, bound on first ask (-1 = no such clip / no animator). */
    slotIndex(ref: string | number): number;
    play(L: LayerRec, ref: string | number | undefined, o: PlayOptions): Playback;
    /** A one-shot on the layer hasn't handed over yet. */
    busy(L: LayerRec): boolean;
    settle(p: PlaybackRec, natural: boolean): void;
    /** Resolve every pending playback on the layer as cut short. */
    private settleLayer;
    stopSlot(s: SlotRec, fade: number): void;
    stopLayer(L: LayerRec, fade: number): void;
    stopAll(fade: number): void;
    loop(L: LayerRec, def: LoopDef, o: LoopOptions): Loop | undefined;
    /** The phase the layer shows, 0–1 through the gait cycle (-1 = nothing / no cycle). */
    layerPhase(L: LayerRec): number;
    /** The entry phase of a play / playLoop: a number as given, `'match'` = what the layer shows now
     *  (undefined when it shows no cycle — then the clip starts at its own beginning). */
    private entryPhase;
    /** The loop's phase through its cycle, 0–1 (the members share one clock). */
    loopPhase(b: LoopRec): number;
    setLoopPhase(b: LoopRec, phase: number): void;
    setLoopValue(b: LoopRec, v: BlendPosition): void;
    /** What the layer shows this frame: its source — the one-shot, or the loop's members with their
     *  blend shares — in binding order (stable rows). */
    active(L: LayerRec): ActiveClip[];
    slotWeight(s: SlotRec): number;
    /** The slot's gait phase now, wrapped into 0–1 (-1 without a cycle). */
    slotPhase(s: SlotRec): number;
    /** A baked curve of the slot at its current time: 1 travel (m) / 2 yaw (rad) / 3 speed (m/s). */
    slotCurveAt(s: SlotRec, which: 1 | 2 | 3): number;
    /** The clip's total root yaw, radians (+ = left). */
    slotTurn(s: SlotRec): number;
    slotTime(s: SlotRec): number;
    seek(s: SlotRec, time: number): void;
    /** Scrub: set a bound clip's playhead directly, seconds — an inspector's tool. */
    seekTime(ref: string | number, time: number): void;
    /** Re-aim a playing clip's TURN WARP (see `PlayOptions.turn`): the clip's baked heading is scaled so that the
     *  whole clip turns `deg` — set mid-play, the scale applies to what is still to come, so a controller that
     *  wants a different heading while a turn plays asks for (the clip's total × what it still needs / what
     *  the clip still turns). Undefined `deg` switches the warp off. */
    setTurnOf(ref: string | number, deg: number | undefined): void;
    /** A bound clip's current playhead, seconds (-1 = not bound). */
    timeOf(ref: string | number): number;
    /** What the engine measured on the clip once it was bound to this skeleton — binds it if needed. */
    clipInfo(ref: string | number): ClipInfo | undefined;
    /** The skeleton's calibrated knee hinge axis for a side, with its confidence report — measured once
     *  over every bound clip's knee rotation track. Undefined = no leg chain / no knee motion bound. */
    kneeAxis(side: "left" | "right"): KneeAxisReport | undefined;
    /** STEP WARP v2 (the warp rewrite's knobs): `stride` scales each foot's travel-direction offset
     *  from its hip — the step shortens or lengthens, uniformly through stance and swing; `lift` is
     *  METRES added to each foot's height, gated to the swing by the contact marks (0 = neutral,
     *  negative = a shuffle — no probing), and half of what it adds raises the pelvis so the body
     *  steps higher with the foot; `pitch` (degrees, + = toes up) rotates each foot about its
     *  own lateral axis — a slope's foot rotation; `slope` (degrees, + = ascending) is the INVISIBLE
     *  STAIRCASE: foot heights follow the incline (leading foot higher) and the feet auto-pitch by
     *  the same angle — pair it with raising the character by tan(slope) × the stride-scaled clip
     *  travel (`clipInfo(clip).travelAt`), which holds every planted foot's world height constant on
     *  its own tread. Solved in the calibrated knee hinge plane with a SOFT reach (a leg at its limit
     *  keeps a residual knee bend instead of popping against the clamp), and whenever a leg would
     *  overreach — a descent, a long stride — the pelvis lowers by exactly the excess (weighted by
     *  the contact marks, spring-followed; zero when nothing overreaches, so an ascent or a shorter
     *  stride is untouched). Omit / null = stage off. */
    setStepWarp(options?: {
        stride?: number;
        lift?: number;
        pitch?: number;
        slope?: number;
    } | null): void;
    /** A slot for a clip on the base layer, bound on demand — what the pair-wise measures address. */
    private slotOf;
    /** The baked distance curve between two clips, cached per pair (the engine caches the bake itself;
     *  this keeps the samples on the JS side so a controller can read them per frame without copying). */
    private readonly _fit;
    private fitCurve;
    /** The earliest moment handing `src` over to `target` costs no more than `within` metres. */
    private fitExit;
    /** The contact bones, '
  '-joined per side ("" = classify by name). */
    private _feet?;
    setFeet(left: string, right: string): void;
    /** Stride / orientation warping, as the engine's fixed-order parameter array. */
    private _warp?;
    setWarp(params: Float32Array): void;
    /** The body's world velocity this frame (m/s) — the game side of the stride / orientation fit. Nothing
     *  to feed before the animator exists; hosts without the warp stage have no method. */
    setMotion(vx: number, vy: number, vz: number): void;
    /** The feet stage (lock / ground IK), as the engine's fixed-order parameter array. */
    private _feetParams?;
    setFeetParams(params: Float32Array): void;
    /** One foot's lock state after this frame's evaluation into `out` (8 floats); false = no such foot
     *  or no feet stage on this host. */
    footState(side: 0 | 1, out: Float32Array): boolean;
    private static _warnedIk;
    private hasIk;
    /** A chain ending in `endEntity` (kind 0 two-bone: the bone, its parent, its grandparent; 1 look-at). 0 = none. */
    ikCreate(kind: 0 | 1, endEntity: number): number;
    ikDestroy(ik: number): void;
    ikSet(ik: number, params: Float32Array): void;
    ikNodes(ik: number, target: number, pole: number, rotation: number): void;
    ikAnchor(ik: number, socket: string): void;
    ikState(ik: number, out: Float32Array): boolean;
    /** Sockets by "set/name", replayed when the animator is (re)created. */
    private readonly _sockets;
    /** Define a socket on joint `joint` (a bone's entity): a NODE socket (read by the engine every frame) or a
     *  fixed TRS in the joint's space. set "" = the live set, any other name = a donor's. */
    setSocket(set: string, name: string, joint: number, node: number, trs: Float32Array | null): void;
    removeSocket(set: string, name: string): void;
    private pushSocket;
    private readonly _steps;
    onStepHandler(cb: StepHandler): void;
    offStepHandler(cb: StepHandler): void;
    private onStep;
    setSpeed(v: number): void;
    setRootMotion(on: boolean, rotation?: boolean): void;
    on(event: string, cb: ClipEventHandler): void;
    off(event: string, cb: ClipEventHandler): void;
    /** Native slot event: 0 completed / 1 loop / 2 settled (no longer a source) / 3 hand-over / 4+i clip event i. */
    private onEvent;
}
