import { type Animation } from "./Animation";
import type { Vec2Like, Vec3Like } from "../../math/vec";
import type { QuatLike } from "../../math/quat";
import type { Mat4Like } from "../../math/mat4";
import type { ColorInput } from "../../core/color";
import { type TweenMeta } from "./spec";
/** What `animate()` tweens: a number (a FLOAT, never a packed color), a color (any CSS color string,
 *  through `Color` — delivered as rgba 0..1; a string that is not a color throws), a 2 / 3-vector (a
 *  3-array is a vector, not a color), a quaternion (slerp), or a 4x4 matrix (position / rotation /
 *  scale). */
export type AnimateValue = number | string | Vec2Like | Vec3Like | QuatLike | Mat4Like | ColorInput;
/** `onUpdate` receives a number for a number; every other kind arrives as the SAME `Float32Array`
 *  every frame (overwritten in place — copy it if you keep it). A matrix is the 16 floats. */
export type AnimateOut<T> = T extends number ? number : Float32Array;
export type AnimateOptions<T extends AnimateValue> = Omit<TweenMeta, "commit" | "layer"> & {
    /** Start value (required unless `values` is given). */
    from?: T;
    /** End value. */
    to?: T;
    /** Keyframes instead of from/to (offsets via `times`). */
    values?: T[];
    onUpdate(value: AnimateOut<T>): void;
    /** After the last frame of a run that reached its end (not on cancel). */
    onComplete?(): void;
};
/** Tween a free value and apply it yourself in `onUpdate` — the primitive for anything without a
 *  native channel (material params, volumes, numbers a Canvas draws). Same easing / keyframes /
 *  `loop` / `clock` as `animateTo`; returns the {@link Animation} handle. Default clock: `'ui'`. */
export declare const animate: <T extends AnimateValue>(options: AnimateOptions<T>) => Animation;
