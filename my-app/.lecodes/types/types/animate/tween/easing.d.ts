import type { Easing } from "../easings";
export declare const EASE_LINEAR = 0;
export declare const EASE_NAMED = 1;
export declare const EASE_BEZIER = 2;
export declare const EASE_STEPS = 3;
export declare const EASE_TABLE = 4;
/** Samples per table (t = i / 64). Interpolation error for the smooth built-ins is < 1e-3. */
export declare const EASE_TABLE_SIZE = 65;
export type EasingSpec = {
    kind: number;
    /** kind-specific parameters: NAMED [id], BEZIER [x1, y1, x2, y2], STEPS [n, jumpAtStart], TABLE [tableIndex] */
    p: [number, number, number, number];
    /** TABLE only — the samples, appended to the blob's table section by the builder. */
    table?: Float32Array;
};
/** A curve in the options bag: a name, `"cubic-bezier(x1,y1,x2,y2)"`, `"steps(n)"`, a bezier tuple,
 *  or any `Easing` function. */
export type EasingInput = string | readonly [number, number, number, number] | Easing;
/** The named curves: name → its id on the wire (creator-tween's `ctweenEaseNamed` implements the
 *  same list by id). Names alone — this is all `parseEasing` needs, so a bundle that only NAMES a
 *  curve carries no formula.
 *
 *  EASING_IDS and ALIASES are NAME TABLES (src/chisel.ts `chiselNames`): the bundler keeps the
 *  entries whose names the bundle's code spells (a string literal anywhere in reachable code, an
 *  alias's own value included). Keep them plain object literals read as `TABLE[name]`: any other
 *  use in the SDK keeps a table whole. */
export declare const EASING_IDS: Record<string, number>;
/** The CSS `ease-in-out` curve — also UIKit's default animation curve, and web-lite's transition
 *  default: what every host tweened with before the keyframe core. */
export declare const CSS_EASE_IN_OUT: [number, number, number, number];
export declare const LINEAR: EasingSpec;
/** The default of every track with a TARGET (`animateTo` / `animateFrom` / `Timeline.add` on an
 *  element, a 3D / 2D object): `ease-in-out` (2026-09-27; linear before). `animate()` — a raw
 *  progress the app maps itself — stays linear. Write `easing: "linear"` for uniform motion. */
export declare const DEFAULT_EASING: EasingSpec;
/** Sample an `Easing` function into a table. Endpoints are forced exact so a curve that is
 *  numerically 0.9999 at 1 still lands on the keyframe. */
export declare const sampleEasing: (fn: Easing) => Float32Array;
/** Normalize one easing input. Unknown strings fall back to linear with a console warning (a typo
 *  should be visible, not a silent snap). */
export declare const parseEasing: (input: EasingInput | undefined) => EasingSpec;
/** Evaluate an `EasingSpec` at `u` ∈ [0, 1] — the JS twin of `ctweenEase`. */
export declare const evalEasing: (e: EasingSpec, u: number) => number;
