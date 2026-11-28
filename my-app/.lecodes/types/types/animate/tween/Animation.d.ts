import { CLOCK_GAME, CLOCK_UI, type TweenSpec } from "./spec";
/** Playback control shared by element tweens and timelines. Times are **milliseconds**. */
export interface Animation {
    /** One iteration, ms. */
    readonly duration: number;
    /** Position inside the current iteration, ms. Writable = seek. */
    time: number;
    /** 0..1 of the whole animation (iterations included). Writable = seek. */
    progress: number;
    /** Playback rate; negative runs backwards, 0 freezes. */
    rate: number;
    readonly playing: boolean;
    /** Resolves `true` when the animation reaches its end, `false` when cancelled, replaced or replayed. Never rejects. */
    readonly finished: Promise<boolean>;
    /** Start from t = 0 (a running animation restarts). */
    play(): this;
    pause(): this;
    resume(): this;
    /** Jump to `ms`; playback state is unchanged. */
    seek(ms: number): this;
    /** Jump to the end: values land, commits apply, `finished` resolves `true`. */
    finish(): this;
    /** Stop where it is — no commit, `finished` resolves `false`. */
    cancel(): this;
    onFinish(fn: (done: boolean) => void): this;
}
/** The concrete handle — what the SDK instantiates behind `animateTo` / `animateFrom` / `Timeline`.
 *  User code sees the {@link Animation} interface; the class itself must stay in the public
 *  declarations because `TimelineImpl` extends it — marking it internal (even mentioning the tag in
 *  this comment: the strip is a substring match) drops the timeline's playback members. */
export declare class TweenAnimation implements Animation {
    private _started;
    private _endTime;
    private _playing;
    private _rate;
    private _finished;
    private _resolve;
    private _settled;
    private _listeners;
    constructor(spec: TweenSpec);
    private _newPromise;
    private _settle;
    get duration(): number;
    get playing(): boolean;
    get finished(): Promise<boolean>;
    get rate(): number;
    set rate(r: number);
    get time(): number;
    set time(ms: number);
    get progress(): number;
    set progress(p: number);
    private _totalMs;
    private _elapsedMs;
    private _seekTotal;
    /** Create the host animation (paused at t = 0) if it doesn't exist. */
    private _ensure;
    private _destroy;
    play(): this;
    pause(): this;
    resume(): this;
    seek(ms: number): this;
    finish(): this;
    cancel(): this;
    onFinish(fn: (done: boolean) => void): this;
}
export { CLOCK_UI, CLOCK_GAME };
