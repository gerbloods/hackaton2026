export type Damper<T extends number | number[]> = ((target: T, dt: number) => T) & {
    /** Snap the damper's internal current value (e.g. on teleport). */
    setValue(value: T): void;
};
declare function smoothDamp(initial: number, smoothTime: number, maxSpeed?: number): Damper<number>;
declare function smoothDamp(initial: number[], smoothTime: number, maxSpeed?: number): Damper<number[]>;
export declare const Mathf: {
    PI: number;
    TAU: number;
    EPSILON: number;
    DEG2RAD: number;
    RAD2DEG: number;
    deg2rad: (deg: number) => number;
    rad2deg: (rad: number) => number;
    clamp: (v: number, min: number, max: number) => number;
    clamp01: (v: number) => number;
    lerp: (a: number, b: number, t: number) => number;
    inverseLerp: (a: number, b: number, v: number) => number;
    remap: (v: number, inMin: number, inMax: number, outMin: number, outMax: number) => number;
    /** Move `a` toward `b` by at most `maxDelta`. */
    moveTowards: (a: number, b: number, maxDelta: number) => number;
    /** Frame-rate-independent exponential approach (good default: lambda 5..15). */
    damp: (a: number, b: number, lambda: number, dt: number) => number;
    sign: (x: number) => number;
    /** Loop a value into [0, length). */
    repeat: (t: number, length: number) => number;
    /** Ping-pong a value in [0, length]. */
    pingPong: (t: number, length: number) => number;
    random: (min?: number, max?: number) => number;
    randomInt: (min: number, max: number) => number;
    /**
     * Critically-damped follow (Unity SmoothDamp). Returns a stateful damper you call every frame:
     *   const d = Mathf.smoothDamp([x, y], 0.15)
     *   pos = d(targetPos, dt)
     * Works on a number or a numeric array (vec2 / vec3).
     */
    smoothDamp: typeof smoothDamp;
};
export {};
