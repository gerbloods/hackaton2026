import type { ActiveClip, LoopDef, LoopOptions, PlayOptions, StopOptions } from "./core";
import type { Loop } from "./Loop";
import type { Playback } from "./Playback";
export declare class Layer {
    private readonly _r;
    private readonly _c;
    /** Play a one-shot on this layer (transitioned over `fade`); resolves at its hand-over. */
    play(clip?: string | number, options?: PlayOptions): Playback;
    /** Set / transition this layer's loop (a clip, or a blend space) — over `fade` from whatever the
     *  layer shows, a one-shot included (it is cut short). */
    playLoop(def: LoopDef, options?: LoopOptions): Loop | undefined;
    /** Fade everything on this layer out — one-shots and its loop. */
    stop(options?: StopOptions): this;
    /** ANTICIPATION for the NEXT play / playLoop on this layer (consumed by it): the transition begins with
     *  every joint moving AGAINST the new clip's motion - `amount` x its velocity - and the transition's
     *  spring brings it round: a wind-up before the swing. Position and rotation, the joints the layer
     *  drives. 0.3-1 reads as a natural anticipation; the duration is the transition's own fade.
     *  Ignored by hosts without it. */
    anticipate(amount: number): this;
    /** This layer's current loop (the object the last `playLoop()` returned), if any. */
    get loop(): Loop | undefined;
    /** Where this layer is in the gait cycle, 0–1 (-1 = what it shows has no cycle). */
    get phase(): number;
    /** Layer contribution 0–1. */
    get weight(): number;
    set weight(v: number);
    /** A one-shot on this layer hasn't handed over yet. */
    get busy(): boolean;
    /** What this layer shows this frame with its weight — its one-shot, or its loop's members. */
    get active(): ActiveClip[];
}
