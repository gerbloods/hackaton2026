import { TweenAnimation } from "./Animation";
import { type AnimateOptions, type AnimateValue } from "./animateValue";
import { type TweenMeta, type TweenTarget } from "./spec";
export type TimelineOptions = {
    /** `'ui'` (default) = wall time; `'game'` follows `Time.scale` and pauses with the game. */
    clock?: "ui" | "game";
    /** Repeat the whole timeline: `true` = forever, a number = cycles. */
    loop?: boolean | number;
    loopMode?: "restart" | "ping-pong";
    /** Wait before the first play, ms. */
    delay?: number;
};
/** Where a track goes: ms, a label, or `[label, offsetMs]`. Default = the current end (sequencing). */
export type TimelinePosition = number | string | [string, number];
export type TimelineAddOptions = {
    at?: TimelinePosition;
    /** With several targets: each starts this many ms after the previous one. */
    stagger?: number;
};
/** A choreography: tracks on many targets at absolute times, JS calls, labels and holds, driven by
 *  one clock. Build it once, `play()` on every entrance — `play()` restarts from t = 0 and the pose
 *  at any time is fully defined by the tracks (the first keyframe of a track holds before it
 *  starts, the last one after it ends). */
export declare class TimelineImpl extends TweenAnimation {
    private _labels;
    private _end;
    constructor(options?: TimelineOptions);
    private _at;
    private _grow;
    /** Animate `props` on one target or several (staggered), like `animateTo` — arrays are keyframes,
     *  `duration` / `easing` / `times` / `commit` apply. The bag's `delay` shifts the track after `at`. */
    add(target: TweenTarget | TweenTarget[], props: Record<string, unknown> & TweenMeta, options?: TimelineAddOptions): this;
    /** Like `add` with the `animateFrom` shape: the target's own state is the implicit last keyframe. */
    addFrom(target: TweenTarget | TweenTarget[], props: Record<string, unknown> & TweenMeta, options?: TimelineAddOptions): this;
    /** A free-value track (see the `animate()` global): the host evaluates it and calls `onUpdate`
     *  every frame with the value. */
    animate<T extends AnimateValue>(options: AnimateOptions<T>, at?: TimelinePosition): this;
    /** Call `fn` when playback crosses `at` (forward or backward), in time order, always before
     *  finish, never from a previous run. */
    call(at: TimelinePosition, fn: () => void): this;
    /** Name a time — for `at`, `seek` and callers (`tl.labels.landed`). Default = the current end. */
    label(name: string, at?: TimelinePosition): this;
    /** Named times, ms. */
    get labels(): Record<string, number>;
    /** Extend the timeline with stillness after its current end. */
    hold(ms: number): this;
    /** The current end, ms (tracks, calls and holds). */
    get end(): number;
    /** `seek` also accepts a label. */
    seek(at: number | string): this;
}
/** The timeline handle type (see {@link TimelineImpl} for the members). */
export type Timeline = TimelineImpl;
/** Create a timeline — `Timeline()` / `Timeline({ clock: 'game', loop: true })`. */
export declare function Timeline(options?: TimelineOptions): Timeline;
