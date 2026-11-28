import { type FetchResponse } from "../../runtime/fetch";
import type { Vec3Like } from "../../math/vec";
import type { QuatLike } from "../../math/quat";
/** A keyframe: `[time (s), value]`. */
export type ClipKey<V> = [number, V];
export type ClipInterpolation = "linear" | "step";
/** Curves for one target node (bone name), any subset of the three channels. */
export type ClipTrackDef = {
    position?: ClipKey<Vec3Like | [number, number, number]>[];
    rotation?: ClipKey<QuatLike | [number, number, number, number]>[];
    scale?: ClipKey<Vec3Like | [number, number, number]>[];
    interpolation?: ClipInterpolation;
};
export type ClipDef = {
    /** Clip length in seconds — defaults to the last key time across all tracks. */
    duration?: number;
    /** Target node name → its curves. Names bind to bones (or any child node) at Animator attach. */
    tracks: Record<string, ClipTrackDef>;
};
export type ClipInfo = {
    name: string;
    duration: number;
    trackCount: number;
};
/** What `AnimationClip.from(clip, …)` derives from a clip. */
export type DeriveOptions = {
    /** The clip MIRRORED — left ↔ right, the motion on the other side of the body (a stop that brakes on the
     *  left foot brakes on the right). Derived on the rig of the clip's own file (joints pair by name, the
     *  sagittal plane comes from the rest pose), so the result is the same on every model: its contacts,
     *  phase, root motion and heading are the mirrored ones, its name is `<name>_M`. Only clips from a GLB
     *  carry a rig; a curve-built clip cannot be mirrored. */
    mirror?: boolean;
    /** Start of the window, seconds of the source (default 0). */
    from?: number;
    /** End of the window, seconds of the source (default the clip's end). */
    to?: number;
};
export declare class AnimationClip {
    /** Source name (the clip's name inside its file; `"clip"` for procedural clips). Informational —
     *  an Animator addresses clips by the key YOU give it. */
    readonly name: string;
    /** Length in seconds. */
    readonly duration: number;
    /** Number of animated (node, channel) tracks. */
    readonly trackCount: number;
    private constructor();
    /** Mark a moment of the clip (SECONDS from its start) with an event name: `kick.addEvent(0.4, 'hit')`
     *  → `anim.on('hit', (clip, layer) => …)` fires when the playhead crosses it, loops included.
     *  Events are part of the clip: every model playing it gets them; `AnimationClip.from(clip, { from, to })`
     *  keeps the ones inside the window, re-timed. Chainable. */
    addEvent(time: number, name: string): this;
    private _pushEvents;
    /** ANCHOR SPANS for a bone — what an anchored IK chain ending in `bone` rides while this clip plays
     *  (`IK.TwoBone` with `anchor`; the sockets come from `anim.sockets(...)`). `donor` names the socket
     *  set of the gun the take was AUTHORED on ('' = the live set: no delta); `spans` = `[from, to,
     *  socket, rotation?, pin?]` in SECONDS — the socket the hand is on through that window (`''` = free:
     *  it rides the joint itself), `rotation` 0..1 how much of the socket's turn it takes (default 1),
     *  `pin` 0..1 how much it sits ON the socket instead of keeping its own relation to it (default 0: a
     *  magazine is REACHED, and the take's motion is what carries the hand there).
     *  Gaps between spans = the chain's own socket, pinned by the chain's `anchorPin` — that is where a
     *  hand holding the gun is nailed to the grip, so the layers below cannot slide it. A clip WITHOUT
     *  anchors takes no part: the hand keeps the take's own relation to the gun. Part of the clip, like
     *  events; `AnimationClip.from` carries them re-timed. Chainable.
     *    reload.anchors('hand_l', { donor: 'tr15', spans: [[0.9, 1.4, 'mag'], [1.4, 2.0, ''], [2.0, 2.4, 'mag'], [2.4, 2.7, 'bolt']] }) */
    anchors(bone: string, def: {
        donor?: string;
        spans?: readonly (readonly [number, number, string, number?, number?])[];
    }): this;
    /** Drop a bone's anchor spans. */
    clearAnchors(bone: string): this;
    private _pushAnchors;
    /** Load ONE clip from a GLB: the file's only/first clip, or the one named / at the given index. */
    static load(source: string | FetchResponse, clip?: string | number): Promise<AnimationClip>;
    /** Load EVERY clip of a GLB (library files), keyed by clip name. */
    static loadAll(source: string | FetchResponse): Promise<Record<string, AnimationClip>>;
    /** Build a clip from curves in code — no DCC needed. Keys are `[time, value]`; a track binds to the
     *  node of that name when the clip is used by an Animator (bones, or any child node). */
    static fromCurves(def: ClipDef): AnimationClip;
    /** A NEW clip derived from `clip`: its mirror (`{ mirror: true }` — the other side of the body), a window
     *  of it (`{ from, to }` seconds of the source, re-timed to 0; array-slice semantics), or both. Cut a
     *  too-long take down to the action, carve several sub-clips out of one packed timeline, get the
     *  left-footed stop from the right-footed one:
     *
     *    clips: { Kick: AnimationClip.from(kick, { from: 0.2, to: 1.1 }), StopM: AnimationClip.from(stop, { mirror: true }) }
     *
     *  A window drops the keys outside it and interpolates exact boundary values in, so the clip starts and
     *  ends precisely on the source's pose at the cut points. Everything downstream (blend spaces, events'
     *  times, root motion, foot contacts, phase sync) sees a normal clip. */
    static from(clip: AnimationClip, options: DeriveOptions): AnimationClip;
    private static _label;
    private static _loadSet;
}
