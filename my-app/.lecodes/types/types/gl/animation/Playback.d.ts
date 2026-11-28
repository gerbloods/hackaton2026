import type { AnimationClip } from "./AnimationClip";
import type { StopOptions } from "./core";
import type { Layer } from "./Layer";
export declare class Playback implements PromiseLike<boolean> {
    private readonly _r;
    private readonly _c;
    /** The clip that plays. */
    get clip(): AnimationClip;
    /** The layer it plays on. */
    get layer(): Layer;
    /** Clock (s). */
    get time(): number;
    /** 0–1 through the clip (the current cycle, when looping). */
    get progress(): number;
    /** Where this clip is in the GAIT cycle now, 0–1 (-1 when it has none). */
    get phase(): number;
    /** The root yaw the clip has turned the body by so far, radians (+ = left) — a turn clip's progress. */
    get turned(): number;
    /** The root yaw still to come: where this clip will leave the body facing, relative to now (rad). */
    get turnLeft(): number;
    /** The horizontal distance the clip's root has travelled so far, metres. */
    get travelled(): number;
    /** Not handed over yet (the clip still owns the layer). */
    get playing(): boolean;
    /** Contribution to the pose: 1 while this clip is the layer's source, 0 once something else took
     *  the layer over (the difference between the two poses is what decays, not this weight). */
    get weight(): number;
    /** Resolves at the hand-over (`true`) or when cut short (`false`) — the promise `await playback`
     *  uses; the one to return from async functions or put in `Promise.all`. */
    get done(): Promise<boolean>;
    then<A = boolean, B = never>(onFulfilled?: ((v: boolean) => A | PromiseLike<A>) | null, onRejected?: ((e: unknown) => B | PromiseLike<B>) | null): Promise<A | B>;
    /** Move the clock (s). */
    seek(time: number): this;
    /** Cut this clip short (the layer's loop comes back if nothing else takes over), over `fade`. */
    stop(options?: StopOptions): this;
}
