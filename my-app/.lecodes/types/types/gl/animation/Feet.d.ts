import { Vec3 } from "../../math/vec";
import type { KneeAxisReport, StepHandler } from "./core";
/** The feet settings (`anim.feet.set()` / the properties of `anim.feet`). Distances are metres, times
 *  seconds. Every key is optional and only the keys given change. */
export type FeetOptions = {
    /** The contact bones per side — `'LeftFoot'`, or with a toe / ball `['LeftFoot', 'LeftToeBase']`.
     *  Default: classified from the bone names (Mixamo / Unity / Blender / UE). Setting them re-bakes
     *  every clip's contacts and phase. */
    left?: string | string[];
    right?: string | string[];
    /** FOOT LOCK: a foot the shown clip calls planted is pinned where it landed — heel to ball, rolling
     *  as the clip rolls — and the leg re-solved to keep it there while the body moves on. Off by default. */
    lock?: boolean;
    /** GROUND IK: each foot is put on the ground the engine probes under it (stairs, a slope, a kerb),
     *  aligned to its normal, the pelvis lowered so the leg can reach. Needs a physics world to probe;
     *  without one the ground is the node's own plane. Off by default. */
    ik?: boolean;
    /** How far the pelvis may drop for the ground (default 0.35). */
    pelvis?: number;
    /** A locked foot never absorbs more residual than this — beyond it the anchor follows the animation
     *  instead of fighting it (default 0.10). */
    unlockDistance?: number;
    /** The lock's ease in / out, seconds (default 0.08 / 0.12). */
    lockIn?: number;
    lockOut?: number;
    /** 0..1: how much the foot tilts onto the ground normal (default 1). */
    align?: number;
    /** The probe ray's reach above and below the ankle (default 0.6). */
    probe?: number;
    /** The lock plants only once the animated ankle moves slower than this, m/s (default 0.2). Raise it
     *  to pin a foot a transition is still dragging. */
    plantSpeed?: number;
};
/** One foot after this frame's evaluation (`anim.feet.state(side)`): whether the lock holds it, the
 *  lock's weight (eased 0…1), where it was pinned and where the leg was asked to put the ankle — all world. */
export type FootState = {
    locked: boolean;
    weight: number;
    anchor: Vec3;
    target: Vec3;
};
export declare class Feet {
    private readonly _c;
    private readonly _o;
    /** Change several settings at once; only the keys given change. Chainable. */
    set(options: FeetOptions): this;
    /** The current settings (what was set; unset keys are the engine's defaults). */
    get options(): Readonly<FeetOptions>;
    get lock(): boolean;
    set lock(v: boolean);
    get ik(): boolean;
    set ik(v: boolean);
    get pelvis(): number;
    set pelvis(v: number);
    get unlockDistance(): number;
    set unlockDistance(v: number);
    get lockIn(): number;
    set lockIn(v: number);
    get lockOut(): number;
    set lockOut(v: number);
    get align(): number;
    set align(v: number);
    get probe(): number;
    set probe(v: number);
    get plantSpeed(): number;
    set plantSpeed(v: number);
    /** The contact bones (`undefined` = classified from the names). */
    get left(): string | string[] | undefined;
    set left(v: string | string[] | undefined);
    get right(): string | string[] | undefined;
    set right(v: string | string[] | undefined);
    /** One foot's state after this frame's evaluation — where the lock holds it and with what weight
     *  (a debug beam under the foot). `undefined` on a host without the feet stage, or before anything played. */
    state(side: "left" | "right"): FootState | undefined;
    /** The skeleton's calibrated KNEE HINGE AXIS for a side (thigh-local, unit) with its confidence report —
     *  measured once over every bound clip's knee rotation track. `undefined` = no leg chain, or no knee
     *  motion bound to calibrate from. */
    kneeAxis(side: "left" | "right"): KneeAxisReport | undefined;
    /** A foot planted (world position) — audio, dust, decals. Fires for what the BASE layer shows, from
     *  the clip's own contacts; a clip with no contacts fires nothing. */
    onStep(cb: StepHandler): this;
    offStep(cb: StepHandler): this;
    private pushBones;
    private push;
}
