import { Aspect } from "../../core/Aspect";
import { type Vec3Like } from "../../math/vec";
import { type QuatLike } from "../../math/quat";
import type { Node } from "../Node";
import type { AnimationClip } from "./AnimationClip";
import { type ActiveClip, type ClipInfo, type ClipEventHandler, type LayerOptions, type LoopDef, type LoopOptions, type PlayOptions, type StopOptions } from "./core";
import { Feet } from "./Feet";
import { Warp } from "./Warp";
import type { Loop } from "./Loop";
import type { Layer } from "./Layer";
import type { Playback } from "./Playback";
/** Level of detail for a GLB instance (docs/lod-plan.md): `'auto'` = the engine's pick by screen size and
 *  visibility, or a fixed level 0 (full) … 3 (coarsest mesh, animation every 4th frame without fingers). */
export type LodMode = "auto" | 0 | 1 | 2 | 3;
export declare class Animator extends Aspect<"anim", Node> {
    static readonly aspect = "anim";
    private _c;
    private _rootMotion;
    private _rootRotation;
    /** The feet: the contact bones, the foot lock, ground IK, footstep events. See `Feet`. */
    feet: Feet;
    /** The warp: stride and orientation fitted to the body's real motion, the step warp dials. See `Warp`. */
    warp: Warp;
    onAttach(): void;
    onDetach(): void;
    /** The clip list, in order: the GLB's embedded clips, then the clips you added (an added clip with an
     *  embedded clip's name takes its place). */
    get clips(): readonly AnimationClip[];
    /** One clip by name or index — the resource: its name, duration, tracks, events. `undefined` if none. */
    clip(ref: string | number): AnimationClip | undefined;
    /** Add a clip under a name (default: its own) — from another file, procedural, or sliced. Chainable. */
    addClip(name: string | AnimationClip, clip?: AnimationClip): this;
    /** What the engine measured about a clip on THIS skeleton (unlike `clip()`, which is the file's data):
     *  speed, travel, turn, the foot contacts, the gait phase, its cycle, and comparisons with other clips.
     *  Binds the clip on first ask. `undefined` if there is no such clip. */
    clipInfo(clip: string | number): ClipInfo | undefined;
    /** Play a one-shot: by name, index, or the first clip. It takes the layer over from whatever it showed,
     *  transitioned over `fade`. `await` the Playback: it resolves at the hand-over (`true`, or `false` if cut
     *  short), and what you start right then is what the clip hands over to (nothing = back to the loop). */
    play(clip?: string | number, options?: PlayOptions): Playback;
    /** Set the LOOP — what shows when no one-shot plays: a clip, or a blend space (`{ Idle: 0, Run: 6 }`, drive
     *  the returned object's `value`). Takes the layer over, a one-shot included. `stop()` removes it. */
    playLoop(def: LoopDef, options?: LoopOptions): Loop | undefined;
    /** Fade everything out, on every layer → the rest pose. */
    stop(options?: StopOptions): this;
    /** The current loop (the object the last `playLoop()` returned), if any. */
    get loop(): Loop | undefined;
    /** A one-shot hasn't handed over yet. */
    get busy(): boolean;
    /** What every layer shows this frame, with weights: a one-shot, or a loop's members with their shares. */
    get active(): ActiveClip[];
    /** Where the base layer is in the GAIT CYCLE: 0 at a left-foot-down, 0.5 at a right-foot-down; -1 when
     *  what plays has no cycle. What `play(clip, { phase: 'match' })` matches against. */
    get phase(): number;
    /** A clip's playhead, seconds (-1 = not bound). */
    time(clip: string | number): number;
    /** Scrub a clip's playhead, seconds — inspectors and debug boards (pair with `speed = 0`). Nothing is
     *  faded or re-picked. */
    seek(clip: string | number, time: number): void;
    /** Re-aim a playing turn clip's warp (`play({ turn })`) to `deg` for the rest of the clip; `undefined` = off. */
    setTurn(clip: string | number, deg: number | undefined): void;
    /** Global playback rate: 0.3 = slow-mo, 0 = pause. */
    get speed(): number;
    set speed(v: number);
    /** Clip events (`clip.addEvent(0.4, 'hit')` → `anim.on('hit', …)`). */
    on(event: string, cb: ClipEventHandler): this;
    off(event: string, cb: ClipEventHandler): this;
    /** A new layer on top (masked override / additive); the returned object is its handle. */
    addLayer(options?: LayerOptions): Layer;
    /** The root bone's horizontal travel comes OFF the pose and moves the node — or its CharacterController
     *  (on this node or an ancestor) as a velocity, so it collides. For clips whose hips actually travel. A
     *  character under a `Locomotion` gets this from its displacement mode instead. */
    get rootMotion(): boolean;
    set rootMotion(on: boolean);
    /** With `rootMotion`: the root bone's TURN is root motion too — it comes off the pose and turns the node,
     *  so a turn clip leaves the character facing where it took it. Off by default (a walk's hip sway is a
     *  turn too); on for a rig whose root carries the heading (`lecodes assets retarget --root-rotation yaw`). */
    get rootRotation(): boolean;
    set rootRotation(on: boolean);
    /** The body's WORLD velocity this frame (m/s): what `anim.warp`'s stride and orientation fit the clips
     *  to. A `Locomotion` feeds it itself; when you drive the gait by hand set it every frame (the
     *  CharacterController's velocity, or your own). Reads back the last value fed. */
    get motion(): readonly [number, number, number];
    set motion(v: {
        x: number;
        y: number;
        z: number;
    } | readonly [number, number, number]);
    private _motion;
    /** SOCKETS: named frames on a bone of this rig — a weapon's grip / magazine / bolt empties, placed in
     *  the scene editor. A NODE socket is read by the engine every frame (a socket on a moving part
     *  follows it); a `{ position, quaternion }` one is fixed in the bone's space. The default set is the
     *  LIVE one (the weapon in the hands); `set: 'tr15'` names a DONOR set — the same sockets on the gun a
     *  take was authored on, which a clip's `anchors()` refer to. Chainable.
     *    arms.anim.sockets('ik_hand_gun', { grip_r: w.gripR, grip_l: w.gripL, mag: w.mag })
     *    arms.anim.sockets('ik_hand_gun', { grip_l: { position: [0.03, -0.12, -0.05] } }, { set: 'tr15' }) */
    sockets(joint: Node | string, table: Record<string, Node | {
        position?: Vec3Like;
        quaternion?: QuatLike;
    }>, options?: {
        set?: string;
    }): this;
    /** Drop a socket (the live set, or `set`). */
    removeSocket(name: string, set?: string): this;
    /** `'auto'` (default): a character small on screen or out of view is evaluated every 2nd / 4th frame
     *  without its finger, toe and twist joints; `'full'`: every frame, every joint (a hero seen through a
     *  scope). Independent of `Model.lod`, the mesh level. */
    get lod(): "auto" | "full";
    set lod(v: "auto" | "full");
    /** The native animator's id — 0 until something is played or bound. */
    get _id(): number;
    /** Bind a clip to the base layer without playing it; its native slot (-1 = no such clip). */
    _slot(clip: string | number): number;
}
