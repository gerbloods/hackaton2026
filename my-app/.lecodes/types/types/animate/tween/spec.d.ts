import { type EasingInput, type EasingSpec } from "./easing";
export declare const BLOB_VERSION = 1;
export declare const DOM_UI = 0;
export declare const DOM_GL_NODE = 1;
export declare const DOM_GL_LIGHT = 2;
export declare const DOM_GL_CAMERA = 3;
export declare const DOM_NODE2D = 4;
export declare const DOM_SPRITE2D = 5;
export declare const DOM_VALUE = 6;
export declare const KIND_FLOAT = 0;
export declare const KIND_FLOAT_UNIT = 1;
export declare const KIND_COLOR = 2;
export declare const KIND_TRANSFORM = 3;
export declare const KIND_TRANSFORM_MATRIX = 4;
export declare const KIND_VEC3 = 5;
export declare const KIND_QUAT = 6;
export declare const KIND_EULER = 7;
export declare const KIND_DISCRETE = 8;
export declare const KIND_STRING = 9;
export declare const KIND_VEC2 = 10;
export declare const KIND_MAT4 = 11;
export declare const KIND_SHADOW = 12;
export declare const CLOCK_UI = 0;
export declare const CLOCK_GAME = 1;
export declare const lanesOf: (kind: number) => number;
/** One normalized value: numeric lanes, or a string (string-lane kinds). */
export type TweenValue = {
    lanes: number[];
} | {
    str: string;
};
/** A target's answer to "can you animate `prop`?": the writer domain, the id resolver, the value
 *  normalizer, and the commit hook (UI writes the last key into its stored style). */
export type TweenChannel = {
    domain: number;
    /** Host handle at play time — a number (entity, web node id) or the host's opaque node object
     *  (creator-pkg hands `_id` out as one); falsy = not addressable right now (unmounted), the
     *  track is skipped. Handed to the host in the blob's `targets` list, never in the float data. */
    id: () => unknown;
    /** Normalize one keyframe value; `null` = not animatable (a warning, the value is committed only). */
    value: (v: unknown) => ({
        kind: number;
        sig?: string;
    } & TweenValue) | null;
    commit?: (v: unknown) => void;
};
/** Implemented by every animatable class (Element, Node, Node2D, Sprite, Light, Camera). */
export interface TweenTarget {
}
export type Keyframe = {
    /** 0..1 within the track. */
    t: number;
    easing: EasingSpec;
    /** `undefined` = capture at play. */
    value?: TweenValue;
    /** The bag value as written — what the old-host path forwards verbatim. */
    raw?: unknown;
};
export type Track = {
    target: TweenTarget;
    prop: string;
    channel: TweenChannel;
    kind: number;
    lanes: number;
    sig?: string;
    atMs: number;
    durMs: number;
    commit: boolean;
    keys: Keyframe[];
};
export type TweenSpec = {
    clock: number;
    /** One iteration, ms — the last track's end (holds included). */
    durationMs: number;
    delayMs: number;
    /** -1 = forever. */
    iterations: number;
    pingPong: boolean;
    rate: number;
    tracks: Track[];
    /** Time-callbacks, ms; index = the event index the host reports. */
    calls: number[];
};
/** Meta keys of an `animateTo` / `Timeline.add` bag — everything that is not a prop target. */
export declare const TWEEN_META: Set<string>;
export type TweenMeta = {
    /** Tween length in **milliseconds** (default 225). */
    duration?: number;
    /** Wait before starting, **milliseconds**. The first keyframe holds through the wait. A loop delays once. */
    delay?: number;
    /** A curve for every prop, or a per-prop map (`{ width: 'outExpo', opacity: 'linear' }`). Names
     *  (`outCubic`, `inOutSine`, `outBack`, …), `cubic-bezier(…)` / a `[x1, y1, x2, y2]` tuple,
     *  `steps(n)`, or any `Easing` function. Default `ease-in-out` (cubic-bezier(0.42, 0, 0.58, 1),
     *  the curve UIKit and CSS transitions ease with); `"linear"` for uniform motion. */
    easing?: EasingInput | Record<string, EasingInput>;
    /** Keyframe offsets 0..1 for array-valued props (default: evenly spaced). */
    times?: number[];
    /** `true` = forever, a number = that many cycles. A loop never commits. */
    loop?: boolean | number;
    /** `"ping-pong"` (default) there and back each cycle; `"restart"` snaps back and replays. */
    loopMode?: "restart" | "ping-pong";
    /** `false` = animate without writing the last keyframe into the element's style. */
    commit?: boolean;
    /** `'ui'` = wall time (menus animate while the game is paused); `'game'` follows `Time.scale`.
     *  Default: `'ui'` on UI elements, `'game'` on 3D / 2D nodes. */
    clock?: "ui" | "game";
    /** Legacy escape hatch (old hosts only). */
    layer?: number;
};
export declare const DEFAULT_DURATION_MS = 225;
export declare const warnOnce: (key: string, msg: string) => void;
/** Resolve the per-prop easing from the bag; nothing given (or no entry for `prop` in a per-prop
 *  map) = `fallback` — the tracks' DEFAULT_EASING, linear for a value tween. */
export declare const easingFor: (easing: TweenMeta["easing"], prop: string, fallback?: EasingSpec) => EasingSpec;
/** Iteration count from `loop`: 1 = one-shot, -1 = forever, n = cycles. */
export declare const iterationsOf: (loop: TweenMeta["loop"]) => number;
/** A UI style value: number → FLOAT; "12px" / "50%" → FLOAT_UNIT; other strings → STRING (the host
 *  decides color vs discrete); booleans → DISCRETE. The element hands over the WIRE value
 *  (UINode.tweenChannel): a color key arrives as a string, never a packed number. */
export declare const uiValue: (v: unknown) => ({
    kind: number;
    sig?: string;
} & TweenValue) | null;
/** Parse `"translate(10px, 20px) rotate(45deg) scale(1.2)"` into a signature + lanes, or null when a
 *  function is unknown (the caller falls back to matrix decomposition on the host). `scale(2)` and
 *  `translate(5px)` complete their second argument like CSS.
 *
 *  A `%` in a translate is a percent of the target's own box (`translateX(100%)` → `translateX%`
 *  [100]; a translate mixing the units splits into its two axes), the way the runtime reads a
 *  style's transform: the box is measured when the matrix is composed, so a track fits any size. */
export declare const parseTransformList: (s: string) => {
    sig: string;
    lanes: number[];
} | null;
export declare const transformLanes: (sig: string) => number;
export declare const vec3Value: (v: unknown) => {
    kind: number;
    lanes: number[];
} | null;
export declare const quatValue: (v: unknown) => {
    kind: number;
    lanes: number[];
} | null;
export declare const eulerValue: (v: unknown) => {
    kind: number;
    lanes: number[];
} | null;
export declare const vec2Value: (v: unknown) => {
    kind: number;
    lanes: number[];
} | null;
export declare const floatValue: (v: unknown) => {
    kind: number;
    lanes: number[];
} | null;
export declare const colorValue: (v: unknown, toRgba: (c: any) => [number, number, number, number]) => {
    kind: number;
    lanes: [number, number, number, number];
} | null;
/** A free value for animate(): number → FLOAT, a color string → COLOR, arrays / vectors by length
 *  (2 → VEC2, 3 → VEC3, 4 → QUAT, 16 → MAT4 decomposed into position · quaternion · scale). */
export declare const valueValue: (v: unknown) => ({
    kind: number;
} & TweenValue) | null;
/** Is this bag value a KEYFRAME ARRAY for a vector prop, as opposed to one vector? A vector value
 *  is an array of NUMBERS (`[0, 2, 0]`); anything else in the array is a list of keyframes —
 *  `[[0,0,0], [0,2,0]]`, `[new Vec3(), …]`, and the UI's `color: ['#fff', '#e29a22']`. */
export declare const isVectorKeyframes: (v: unknown) => boolean;
/** Build one track's keyframes from a bag value: a single value = one explicit key (the other end
 *  captured), an array = explicit keys spaced by `times` or evenly. `fromCurrent` says which end is
 *  implicit (animateTo: the first; animateFrom: the last). Returns null when a value can't be
 *  animated (already warned). */
export declare const makeTrack: (target: TweenTarget, prop: string, raw: unknown, meta: TweenMeta, atMs: number, fromCurrent: boolean, vectorProp: boolean) => Track | null;
/** Every (prop → value) entry of a bag, meta keys stripped. */
export declare const bagProps: (bag: Record<string, unknown>) => [string, unknown][];
/** The value of a numeric track at local time `ms` (the C evaluator's rule: first key holds before,
 *  last after; eased segment between). `out` receives `track.lanes` numbers. */
export declare const evaluateTrack: (track: Track, ms: number, out: number[]) => void;
export type TweenBlob = {
    data: Float32Array;
    strings: string[];
    targets: unknown[];
};
/** Flatten a spec for `_creatorTree.tweenCreate`. Tracks whose target has no host id right now are
 *  dropped (the animation still runs its clock, calls and finish). */
export declare const buildBlob: (spec: TweenSpec) => TweenBlob;
