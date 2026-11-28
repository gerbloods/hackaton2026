import { Aspect } from "../../core/Aspect";
import { type Vec3Like } from "../../math/vec";
import { Quat } from "../../math/quat";
import type { Node } from "../Node";
import type { Core } from "./core";
type Target = Node | Vec3Like;
/** What both chains share: the native handle, the parameter push, the readback. */
declare abstract class Chain<Name extends string> extends Aspect<Name, Node> {
    protected _rig?: Core;
    protected _ik: number;
    protected _weight: number;
    protected _enabled: boolean;
    protected abstract readonly kind: 0 | 1;
    /** 0–1 contribution (blend in/out, e.g. foot planting only while grounded). */
    get weight(): number;
    set weight(v: number);
    /** Solve every frame (default). */
    get enabled(): boolean;
    set enabled(v: boolean);
    /** After the last solve: how far the end bone still is from its target, metres (0 = reached). */
    get error(): number;
    onAttach(): void;
    onDetach(): void;
    protected params(): Float32Array;
    /** Push the description to the engine (a no-op until attached). */
    protected abstract push(): void;
}
/** Two-bone analytic IK (limbs). Attach to the END bone: `foot.aspect(IK.TwoBone, { target })` solves
 *  upper (grandparent) + mid (parent) so the end reaches `target`; `pole` steers the bend (knee /
 *  elbow) — a Node or world point; `anchor` makes it ride a socket of the rig instead (see the file
 *  header). */
declare class TwoBone extends Chain<"ik"> {
    static readonly aspect = "ik";
    protected readonly kind: 0;
    private _target?;
    private _pole?;
    private _rotation?;
    private _rotationWeight;
    private _anchor;
    private _anchorTime;
    private _anchorPin;
    /** Where the end bone should be (a Node — read by the engine every frame — or a world position). */
    get target(): Target | undefined;
    set target(v: Target | undefined);
    /** Bend hint — the mid joint is pulled toward it (a Node or a world point). */
    get pole(): Target | undefined;
    set pole(v: Target | undefined);
    /** World rotation the END bone takes after the solve — a Node (its world rotation) or a Quat. Unset =
     *  the end bone keeps its animated rotation (a hand on a grip, a foot on a slope want it set). Blended
     *  by `weight · rotationWeight`. An anchored chain takes its rotation from the socket instead. */
    get rotation(): Node | Quat | undefined;
    set rotation(v: Node | Quat | undefined);
    /** 0–1 contribution of `rotation` (on top of `weight`); for an anchored chain, of the socket's turn. */
    get rotationWeight(): number;
    set rotationWeight(v: number);
    /** ANCHORED: the name of the LIVE socket the end bone rides (`anim.sockets(...)`) — its target and
     *  rotation come from the socket and the playing clips' anchor spans; `target` / `pole` / `rotation`
     *  are ignored. '' = a plain chain. */
    get anchor(): string;
    set anchor(v: string);
    /** Anchored: how fast the hand moves between sockets — the halflife (s) of the spring the applied
     *  delta follows the wanted one with (default 0.05). */
    get anchorTime(): number;
    set anchorTime(v: number);
    /** Anchored: 0..1 how hard the end bone is PINNED on its socket while the playing clips leave it there
     *  (a GAP in their spans — the hand is holding the gun). 1 = it sits exactly on the socket, so nothing
     *  in the pose below can slide it along the gun; 0 (default) = it keeps the take's own relation to the
     *  socket, moved by the delta. A clip's SPANS carry their own pin and default to 0, because a hand on
     *  its way to a magazine must keep the take's motion — so this knob is about holding, not reaching. */
    get anchorPin(): number;
    set anchorPin(v: number);
    /** After the last solve: the anchor delta applied — how far (m) and how much (rad) the live socket
     *  moved the hand off the take's own pose. 0 for a plain chain. */
    get anchorDelta(): {
        distance: number;
        angle: number;
    };
    protected push(): void;
}
/** Aim a bone at a target (head / eyes / turret). Attach to the bone itself:
 *  `head.aspect(IK.LookAt, { target: camera, limit: 70 })`. `axis` is the bone's LOCAL forward
 *  (the direction that should point at the target) — rigs differ; default −Z, Mixamo heads look
 *  along +Z of the head bone in most exports, so pass `axis: [0, 0, 1]` there if it faces backwards. */
declare class LookAt extends Chain<"lookAt"> {
    static readonly aspect = "lookAt";
    protected readonly kind: 1;
    private _target?;
    private _axis;
    private _limit;
    /** What to look at (a Node — read by the engine every frame — or a world position). */
    get target(): Target | undefined;
    set target(v: Target | undefined);
    /** The bone's local axis that should point at the target. */
    get axis(): Vec3Like;
    set axis(v: Vec3Like);
    /** Max deflection from the animated direction, in degrees (default 80). */
    get limit(): number;
    set limit(v: number);
    protected push(): void;
}
/** Inverse kinematics aspects — attach to bones (see file header). */
export declare const IK: {
    TwoBone: typeof TwoBone;
    LookAt: typeof LookAt;
};
export type IKTwoBone = TwoBone;
export type IKLookAt = LookAt;
export {};
