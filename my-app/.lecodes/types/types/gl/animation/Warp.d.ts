/** What `anim.warp` turns on. Speeds are m/s, angles degrees, distances metres. */
export type WarpOptions = {
    /** Fit the stride to the speed the body actually travels at. `[min, max]` clamps the scale (default
     *  0.85…1.2). A CORRECTION: a pack whose takes already read right at the speeds it is played at wants
     *  none of this; open the range for a pack that must cover speeds it was never recorded at. The clip's
     *  own speed is its root motion — an in-place loop takes part only with a declared pace (see above). */
    stride?: boolean | [number, number];
    /** Turn the lower body toward where the body really travels; a number caps the turn in degrees
     *  (default 20). The whole twist lives in one joint: a few degrees read as a lean, a lot as a broken
     *  back. Only applied while the gait LOOP shows — a start, a turn or a stop walks a path of its own. */
    orientation?: boolean | number;
    /** Below this speed — the game's or the clip's — both warps are off (default 0.2). */
    minSpeed?: number;
    /** How far the pelvis may drop to keep a stretched leg from locking straight (default 0.25). */
    pelvis?: number;
    /** The stride scale's own spring, seconds (default 0.15): the shown clip's recorded speed steps at every
     *  switch, so the scale is smoothed rather than followed. */
    strideTime?: number;
};
/** STEP WARP dials (`anim.warp.step`): `stride` scales each foot's travel-direction offset from its hip,
 *  `lift` = metres ADDED to its height (swing-gated; negative = a shuffle; half of it raises the pelvis),
 *  `pitch` (degrees, + = toes up) rotates each foot about its lateral axis, `slope` (degrees, + = ascending)
 *  the invisible staircase — feet on the incline, auto pitch, the character raised to hold each planted
 *  foot on its tread. A tuning bench's dial; locomotion will drive this itself later. */
export type StepWarpOptions = {
    stride?: number;
    lift?: number;
    pitch?: number;
    slope?: number;
};
export declare class Warp {
    private readonly _c;
    private _o;
    private _step;
    /** Replace the settings: `true` = both warps with the defaults, `false` / `{}` = off, or the options.
     *  (Replaces, does not merge — what is not asked for is off.) Chainable. */
    set(w: WarpOptions | boolean): this;
    /** The current settings. */
    get options(): Readonly<WarpOptions>;
    get stride(): boolean | [number, number];
    set stride(v: boolean | [number, number]);
    get orientation(): boolean | number;
    set orientation(v: boolean | number);
    get minSpeed(): number;
    set minSpeed(v: number);
    get pelvis(): number;
    set pelvis(v: number);
    get strideTime(): number;
    set strideTime(v: number);
    /** The step warp dials; `null` = off. */
    get step(): StepWarpOptions | null;
    set step(v: StepWarpOptions | null | undefined);
    private push;
}
