import { Aspect } from "../../core/Aspect";
import { Vec3, type Vec3Like } from "../../math/vec";
import { Animator } from "./Animator";
import type { FeetOptions } from "./Feet";
import type { WarpOptions } from "./Warp";
import type { Node } from "../Node";
/** How fast the character wants to go: the gait picks its clips and its speed. */
export type Gait = "walk" | "run" | "sprint";
/** What the engine shows: the idle, a start, the gait loop, a turn while moving, a stop, a turn on the spot —
 *  an ACTION (`act()`): a one-shot that owns the body until it hands over — or the STRAFE blend (`move({ strafe })`). */
export type LocomotionState = "idle" | "start" | "move" | "turn" | "stop" | "spin" | "action" | "strafe";
/** Who moves the body:
 *  `'hybrid'` (the default) — the clip's own recorded motion moves it; while the gait loop shows it
 *    is ADJUSTED toward what the simulation wants by at most `tuning.adjust` metres a second, and a
 *    start / turn / stop / spin moves it alone. The recording keeps the feet honest, the clamp keeps
 *    the player in charge of the arcs. What a pack authored with root motion wants.
 *  `'code'` — the simulation moves it and the animation has to be warped to follow (stride warping);
 *    for packs recorded in place.
 *  `'data'` — the clips' root motion moves it and nothing adjusts it; the simulation only predicts. */
export type Displacement = "hybrid" | "code" | "data";
/** One clip of the set: its name, or the name with what the clip itself cannot say — `gait` (which
 *  gait a transition belongs to: a walking body plays the walking starts, stops and turns; left out =
 *  any gait) — and overrides for what the engine would otherwise measure: `angle` (degrees the clip
 *  turns the body, + = left) for a start / turn / spin, `speed` (m/s) for a gait clip. */
export type LocomotionClip = string | {
    clip: string;
    gait?: Gait;
    angle?: number;
    speed?: number;
};
/** The clips the selector may show. Everything but `idle` is a list; an empty one simply means the
 *  engine never shows that kind (a pack without turns steers through them instead). */
export type LocomotionSet = {
    /** standing still */
    idle?: LocomotionClip;
    /** the gait loop's members, slowest first — walk, run, sprint. Blended by the simulated speed. */
    gaits?: LocomotionClip[];
    /** standing → moving, one per direction (the engine picks by the turn each one makes) */
    starts?: LocomotionClip[];
    /** moving → standing */
    stops?: LocomotionClip[];
    /** turns taken while moving */
    turns?: LocomotionClip[];
    /** turns on the spot — what a facing still owed by a standing body plays */
    spins?: LocomotionClip[];
    /** the STRAFE set: the same gait recorded forward, backward, to either side and on the diagonals — the members of
     *  the directional blend `move(dir, { face, strafe: true })` shows. `angle` = the way a take travels in the body's
     *  frame (degrees, + = left); left out, the engine reads it off the take's root. */
    strafes?: LocomotionClip[];
};
/** The tuning. Times are seconds, speeds m/s, angles degrees. */
export type LocomotionTuning = {
    /** How briskly the simulated speed reaches the wanted one — the halflife of the difference, per
     *  gait (default 0.27 walking, 0.2 running). Smaller = more responsive, larger = heavier. */
    responseWalk?: number;
    responseRun?: number;
    /** How briskly the body brakes when nothing is asked for (default 0.15). Braking is not
     *  acceleration backwards: a body plants and stops in far less than it takes to reach a run, and
     *  with the gait's own number the tail of the curve is a long, visible glide. */
    responseStop?: number;
    /** The same for the facing (default 0.15). */
    responseFacing?: number;
    /** Top speed per gait. Left out (the default), each gait travels at the speed its own clip was
     *  recorded at — which is what keeps the feet from sliding. */
    speeds?: Partial<Record<Gait, number>>;
    /** The step warp's split when a gait is asked for at a speed that is not its clip's own: the
     *  STRIDE (spatial squash of the leg's reach) gets ratio^strideShare, clamped to `strideBand`,
     *  and the cadence takes all the rest — the asked speed is always delivered exactly.
     *  0 = all cadence (slow motion), 1 = all stride (within the band). Default 0.5. */
    strideShare?: number;
    /** How far the stride's share may squash or stretch the legs' reach (default [0.85, 1.15]) —
     *  past it the warp re-bends legs the clip authored straight. */
    strideBand?: [number, number];
    /** PIN the step warp's stride ratio (a tuning bench's knob): the step width is held at exactly
     *  this, whatever speed is asked — the body's speed falls out of stride × cadence instead of
     *  driving the split. Leave out (or 0) for automatic. */
    warpStride?: number;
    /** PIN the step warp's cadence ratio the same way — the animation's pace held at exactly this.
     *  With both pinned, stride and pace are fully independent. Leave out (or 0) for automatic. */
    warpCadence?: number;
    /** Cap on how fast the body may turn by STEERING, deg/s (default: uncapped) — the arc it walks when
     *  the heading is off by less than `turnMin`. A start / turn / spin clip owns the facing while it
     *  turns: the body then turns exactly as much as the (warped) animation does. */
    turnRate?: number;
    /** Heading error that plays a turn clip instead of steering through it (default 60°). Which turn
     *  clip is not a threshold: every one is entered where the gait phase allows nearest to its pivot,
     *  and the one whose turn LEFT from there best answers the error wins. */
    turnMin?: number;
    /** Facing still owed by a standing body that turns it on the spot (default 30°). Less than this it
     *  accepts — a standing body never rotates by code, that is the one thing no tuning makes look right. */
    spinMin?: number;
    /** Transition seconds between clips (default 0.2), and into the idle after a stop (default 0.3). */
    blend?: number;
    stopBlend?: number;
    /** How far a start / turn / spin clip's recorded turn may be SCALED so it delivers exactly the heading
     *  asked for, as a fraction (default 0.3 = ×0.7 … ×1.3). What lies beyond the clamp is steered once
     *  the body moves. 0 = the recording is law. */
    yawWarp?: number;
    /** A start or a turn hands over to the gait loop at the first foot-down after its turn is delivered
     *  at which its pose is within this many metres of the loop's — the engine's baked fit curve —
     *  instead of at its end (default 0.15). 0 = at the end. */
    exitTolerance?: number;
    /** A stop asked to move again resumes the gait loop while the body still travels at this fraction of
     *  the gait's speed or more (default 0.5); slower, it starts afresh. */
    resumeSpeed?: number;
    /** …and then let it play this many more FOOT-DOWNS before handing over (default 0). `exitTolerance`
     *  answers "when has this pose become the walk's", which is the earliest honest moment and not always
     *  the best-looking one — a start that has just found the gait still reads as a start for another step
     *  or two. 1 or 2 gives a take room to finish its thought; a take that runs out hands over at its own
     *  end regardless, so nothing can hang. */
    exitSteps?: number;
    /** How much braking room, in metres, to trade for each second of a stop take's lead-in that would
     *  otherwise be skipped (default 0). A stop cannot be rewound — the variants are one cycle long, so
     *  no earlier frame has the same foot down — so the only way to begin a stop nearer its own start is
     *  to prefer the VARIANT that starts there for the foot the body happens to be on. Raise it (0.5…1.5)
     *  to see the whole braking gesture; leave it at 0 to land exactly where the body should stop. */
    stopEarly?: number;
    /** How much braking room, in metres, one extra FOOT-DOWN in the stop is worth (default 0). A stop
     *  take is one cycle long, so wanting another step means wanting a LONGER variant, and a longer one
     *  lands the body further along than it asked to stop — the trade is this number. Around 1 buys a
     *  second step on a pack like Mobility Pro; 0 lands exactly where the body should stop. */
    stopSteps?: number;
    /** How far a stop take's pose may be from the one showing, in metres, for it to be entered BEFORE
     *  its own first foot-down (default 0.25). Ahead of that footfall a take's phase curve is an
     *  extrapolation: it can match the body's phase arithmetically with the legs at a different stage
     *  of the stride, which is why the pose is asked directly. 0 = never enter a take early — the body
     *  then takes whatever later entry matches its foot, which on a walk can be three quarters of the
     *  way through a take, on top of one of its plants. */
    stopFit?: number;
    /** What a metre of POSE distance at the entry is worth against a metre of braking room when the
     *  variants are ranked (default 1). Both are metres and the feet pay both: room the body has not
     *  got is taken out of the root while a foot is planted, and a pose the transition has to hide is
     *  dragged out of that same foot over the blend. 0 = rank by braking room alone, which picks a
     *  take by where it ENDS and lets it start from any pose at all. */
    stopPose?: number;
    /** Input magnitude below which a stick counts as released (default 0.2). */
    deadZone?: number;
    /** `displacement: 'hybrid'`: how far, m/s, the body may be pushed off what the animation recorded,
     *  toward what the simulation wants, while the gait loop shows (default 0.5) — a start, turn, stop
     *  or spin moves the body alone, since pushing it there is its planted foot skating. 0 = the
     *  recording is law; large = the code is law — responsive, and the feet start lying. */
    adjust?: number;
};
/** One stop take as the selector weighed it, from `stopReport()`. A stop is chosen for the foot the
 *  body stands on and the room it needs: `phaseOk` and `afterFirstStep` are the two pass/fail rules,
 *  `score` ranks whatever passed (lower wins), and `chosen` marks the one that plays. */
export type StopCandidate = {
    /** the take's clip name */
    clip: string;
    /** seconds into it the entry would be — near its end means its braking gesture is skipped */
    at: number;
    /** metres it still travels from that entry */
    room: number;
    /** metres this body needs to come to rest (the same for every row) */
    need: number;
    /** seconds from the entry to its next foot-down */
    wait: number;
    /** foot-downs left after the entry: 0 = it plants where it stands */
    steps: number;
    /** does it have a frame at the body's own cycle phase (the right foot down)? */
    phaseOk: boolean;
    /** is that frame at or after its own first foot-down? Ahead of it the phase curve is an
     *  extrapolation — it can match arithmetically at the wrong stage of the stride */
    afterFirstStep: boolean;
    /** …and it is ahead of it, but its POSE matched what is showing closely enough to be let in
     *  anyway (`fit` under `tuning.stopFit`) */
    earlyByPose: boolean;
    /** the one that is playing */
    chosen: boolean;
    /** |room − need| + the pose distance + how late in the take (lower wins) */
    score: number;
    /** how far this entry's pose is from the one showing, in the fit measure's metres (-1 = not
     *  measured). Under `tuning.stopFit` an entry ahead of the take's first foot-down is allowed. */
    fit: number;
};
export type LocomotionEvents = {
    /** What the selector shows changed. */
    state: (state: LocomotionState) => void;
};
export declare class Locomotion extends Aspect<"loco", Node, LocomotionEvents> {
    static readonly aspect = "loco";
    /** Whether this host runs the locomotion selector. False, never a throw, on Web Lite and in
     *  headless tests; there the aspect attaches, warns once, and the body stays `'idle'`. */
    static get supported(): boolean;
    /** The animator whose clips are shown. Default: the first one on this node or under it (a Model
     *  child), which is the usual character — a capsule node with the model inside. */
    animator?: Animator;
    /** The clips the selector may show. */
    set: LocomotionSet;
    /** Who moves the body (see `Displacement`). */
    displacement: Displacement;
    /** The feel (see `LocomotionTuning`). */
    tuning: LocomotionTuning;
    /** Fit the POSE to what the body does — stride and orientation warping (see `Animator.warp`, which
     *  this simply sets). The simulation feeds the engine the body's motion every frame, so here it
     *  only has to be turned on: `warp: true`, or `{ stride: [0.7, 1.4], orientation: 45 }`. Off by
     *  default — a pack whose gaits already cover the speeds it is played at does not need it. */
    warp?: WarpOptions | boolean;
    /** The FEET (see `Animator.feet`, which this simply sets). Default: the foot lock on, ground IK off
     *  — a planted foot stays where it landed through every transition the selector makes, which is the
     *  last of the slide once the recording moves the body. `true` = lock + ground IK (stairs, slopes);
     *  `false` = neither; or the options themselves. */
    feet?: FeetOptions | boolean;
    private _loco;
    private _dir;
    private _face;
    private _mag;
    private _gait;
    private _seq;
    private _act;
    private _strafe;
    private readonly _in;
    private readonly _out;
    private readonly _names;
    private _report?;
    private get anim();
    private get controller();
    protected onAttach(): void;
    protected onDetach(): void;
    /** Re-read the set and the tuning — after changing either at runtime (a weapon that changes the
     *  walk, a slowed-down character). */
    rebuild(): void;
    /** Register one clip of the set: the engine measures the clip's own turn / speed unless given. */
    private enter;
    /** Why the stop that is playing is the one that plays: every candidate the selector weighed, in
     *  the order it weighed them. Read it when a stop looks wrong — the answer is usually that the
     *  take that would have looked right was rejected by one of the two rules, not that the score
     *  picked badly. Empty until a stop has been chosen (and on hosts without the debug read). */
    stopReport(): StopCandidate[];
    /** Re-push the TUNING alone — the numbers, not the clip set. What a live tweak wants (a debug
     *  slider, a character that gets heavier when hurt): `rebuild()` also re-measures the set, which
     *  mid-clip is more than a changed number asks for. */
    retune(): void;
    private pushTuning;
    /** State the movement intent for this frame: a world direction (its length is the stick's pull,
     *  clamped to 1) and the gait. `null` = no movement — the body stops, but it keeps facing where it
     *  was last asked to, and turns there on the spot if it still owes the turn.
     *  `face` states a facing of its own (aiming, a camera-relative shooter) — and with `strafe: true` the body MOVES
     *  where the direction points while it faces there: the loop becomes the directional blend of `set.strafes` (a
     *  guard, a lock-on), the facing is steered standing too, state `'strafe'`. Stated every frame like the rest. */
    move(direction: Vec3Like | null | undefined, options?: {
        gait?: Gait;
        face?: Vec3Like;
        strafe?: boolean;
    }): void;
    /** Play an ACTION: a one-shot that OWNS the body the way a start or a stop does — a roll, a backstep, a lunging
     *  attack. Its recording moves the body alone (in every displacement mode but `'data'`, where the host does),
     *  the steering and the selector stand by, and when it hands over the usual rules carry on: a direction held
     *  starts (or, still carrying speed, runs on), nothing held stands.
     *
     *  `direction` is where its TRAVEL must go, world (`Vec3`, or a heading in degrees, 0 = +Z, + = toward +X). A
     *  clip travels some way relative to the body — forward, left, back; measured off its own root, or `angle`
     *  (degrees, + = left) — and the body is turned by what is left between that and `direction`, over `turn`
     *  seconds (default 0.12), so the travel lands exactly where it was pointed. Which clip to play is yours to
     *  pick: the one whose travel is nearest the direction IN THE BODY'S FRAME (`direction − facing`) leaves the
     *  least to turn. Left out = it plays where the body faces.
     *
     *  `at` enters the clip that many seconds in (a wind-up skipped), `rate` plays it faster or slower (its metres
     *  stay, the time changes), `travel` takes only that share of its recorded travel (an attack aimed at a target:
     *  0.3 to stop at the blade's length from one that is close, 1.3 to reach one a step too far — the pose is
     *  untouched, so keep it to a fast step; `{ share, at, after }` takes another share from clip time `at` on: a
     *  swing's take travels on after its cut, into a body that stands at the blade's length), `dash` THROWS the body
     *  `distance` metres along the action's direction on top of that, inside `time` seconds (default 0.12) from its first
     *  step, eased out — the gap to a target closed in the wind-up, the blow struck from where it lands (scaling a take's
     *  own step is a slide stretched over the whole swing), `fade` is the transition into it and `out` the one out of it (default: the tuning's
     *  `blend`; an action ends in ITS stance, not the idle's, and a longer way out is what hides that), and `exit` is the
     *  clip time from which a MOVE intent may take over — the cancel window: along the way the body faces at once, a
     *  heading that needs a turn as soon as the body has slowed to where a start can answer; with nothing asked for it plays out, to
     *  its end (an action ends in its own recovery, at rest), and the body then STANDS THE WAY THE ACTION LEFT IT:
     *  the facing intent that outlives a released key is not a demand after an action — no turn on the spot.
     *  WHEN an action may be asked for (out of another one, out of a start) is the caller's rule: this cuts into
     *  whatever shows. `state` reads `'action'` while it does. False = no such clip. */
    act(clip: string, options?: {
        direction?: Vec3Like | number;
        angle?: number;
        turn?: number;
        at?: number;
        exit?: number;
        fade?: number;
        out?: number;
        rate?: number;
        travel?: number | {
            share: number;
            at: number;
            after: number;
        };
        dash?: {
            distance: number;
            time?: number;
        };
    }): boolean;
    /** Face this way without moving — the facing intent on its own (`Vec3`, or a heading in degrees,
     *  0 = +Z, + = toward +X). A standing body turns to it on the spot. */
    face(direction: Vec3Like | number): void;
    /** The gait the intent asks for. */
    get gait(): Gait;
    set gait(g: Gait);
    /** Is a movement intent standing right now? (The debug answer to "is a key held".) */
    get moving(): boolean;
    /** The direction the intent points, world. */
    get direction(): Vec3;
    /** The heading the intent asks the body to face, degrees (0 = +Z, + = toward +X). */
    get heading(): number;
    /** The speed the intent asks for, m/s — it jumps the moment a key goes down or the gait changes.
     *  `speed` is what the body has made of it. */
    get intentSpeed(): number;
    /** What the selector shows. */
    get state(): LocomotionState;
    /** The body's speed, m/s — the simulation's, which is what the animation is fitted to. */
    get speed(): number;
    /** The body's velocity, world m/s. */
    get velocity(): Vec3;
    /** Where the body faces, degrees (0 = +Z, + = toward +X) — the node's yaw, which this drives. */
    get facing(): number;
    /** Where the base layer is in the gait cycle, 0–1 (-1 when what shows has no cycle). */
    get phase(): number;
    /** How far the STOP that is showing was entered from the phase the body was on, in cycles, signed —
     *  measured at the switch. 0 while no stop shows; ±0.5 would be the other foot on the ground. */
    get stopFootOffset(): number;
    /** Foot-downs left in the stop that is showing, counted from the frame it was entered at. 0 means it
     *  was entered past its own last footfall — the body will not step, it will only settle. -1 when no
     *  stop shows. The number behind "he did not take a step, he just pulled the foot back". */
    get stopStepsLeft(): number;
    /** Seconds from the frame the shown stop was entered at to its next foot-down. Large means it was
     *  entered just AFTER a footfall: the leg is planted and then held still until the one after, which
     *  reads as a foot that sticks. -1 when no stop shows. */
    get stopStepWait(): number;
    /** Degrees the clip showing still turns the body by (a start / turn / spin, after its warp); 0 for
     *  the loop and the idle — the heading the engine has committed to but not yet delivered. */
    get yawLeft(): number;
    /** The shown transition's clip time and the time it hands over at, seconds (-1 for the loop / idle;
     *  `exitAt` -1 = at the clip's end). A debug readout. */
    get clipTime(): number;
    get exitAt(): number;
    /** Where the body will be in 0.2 / 0.4 / 0.7 s if the intent holds — the path the selector judges
     *  a turn by, and a debug overlay's dots. */
    get trajectory(): Vec3[];
    protected updateBefore(dt: number): void;
    protected updateFixed(dt: number): void;
}
