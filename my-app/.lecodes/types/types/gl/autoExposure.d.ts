export type AutoExposureOptions = {
    /** The lowest offset, in stops (default -2): how far a bright place may darken the picture. */
    min?: number;
    /** The highest offset, in stops (default 3): how far a dark place may brighten it. */
    max?: number;
    /** The share of the difference that is corrected, 0..1 (default 0.6). 1 brings every place to
     *  `target`; lower keeps dark places darker and bright ones brighter. */
    slope?: number;
    /** The linear brightness the picture is steered toward (default 0.18, mid grey). Raise or lower
     *  it until the offset rests at 0 where the level's `exposureCompensation` was authored. */
    target?: number;
    /** Time constant, seconds, when the scene got BRIGHTER and the picture darkens (default 0.4). */
    darken?: number;
    /** Time constant, seconds, when the scene got DARKER and the picture brightens (default 1.2). */
    brighten?: number;
    /** Stops a new goal must differ from the current one to replace it (default 0.25). */
    deadZone?: number;
    /** The measure is the mean between these two percentiles of the frame, 0..1 (default 0.4 and
     *  0.95): everything darker than `low` and brighter than `high` is left out. */
    low?: number;
    high?: number;
};
/** The scene's auto exposure (`scene.autoExposure`): `enabled` turns it on, every option is a live
 *  field, `apply(options)` writes the named ones. Off by default. An overlay scene shares its
 *  parent's camera: set it on the parent. */
export declare class AutoExposure {
    private _enabled;
    private _o;
    private readonly _sceneId;
    /** Whether this host can meter the scene; false = the exposure stays the authored one. */
    get supported(): boolean;
    get enabled(): boolean;
    set enabled(v: boolean);
    /** `true` / `false` = on / off with the current options; an object = on, with the named options
     *  changed. */
    apply(options: boolean | AutoExposureOptions): this;
    get min(): number;
    set min(v: number);
    get max(): number;
    set max(v: number);
    get slope(): number;
    set slope(v: number);
    get target(): number;
    set target(v: number);
    get darken(): number;
    set darken(v: number);
    get brighten(): number;
    set brighten(v: number);
    get deadZone(): number;
    set deadZone(v: number);
    get low(): number;
    set low(v: number);
    get high(): number;
    set high(v: number);
    /** The stops applied on top of the authored exposure right now (0 while off). Writing it puts
     *  the exposure there at once; it eases on toward `goal` from that value. */
    get offset(): number;
    set offset(stops: number);
    /** The offset the meter is heading to. */
    get goal(): number;
    /** The brightness last measured, in stops against display white at the authored exposure; NaN
     *  until the first measure arrives (and while off). The number to log while tuning. */
    get brightness(): number;
    private _send;
}
