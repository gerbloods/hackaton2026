declare class TimeClock {
    private _scale;
    private _paused;
    /** The fixed step: what `updateFixed(dt)` receives, every time, on every machine (1/60). Under
     *  `scale` the NUMBER of fixed steps per frame changes, never this value. */
    readonly fixedDt: number;
    /** Seconds of GAME time since the app started (scaled; stops while paused). */
    now: number;
    /** Seconds of wall-clock time since the app started (never stops). */
    unscaledNow: number;
    /** This frame's delta in game seconds — what `update(dt)` receives. 0 while paused. */
    dt: number;
    /** This frame's wall-clock delta in seconds (the host's frame time, clamped by the engine). */
    unscaledDt: number;
    /** Frames dispatched since the app started (counts paused frames too). */
    frame: number;
    /** Speed of the game relative to wall-clock: 1 normal, 0.5 half speed, 2 double. Applied to
     *  `dt`, `now` AND the engines' physics / animation / particle clocks. Negative or NaN → 0. */
    get scale(): number;
    set scale(v: number);
    /** Freeze the game: `dt` reads 0, aspects without `updateWhilePaused` are skipped, the engines'
     *  simulations stop. `scale` is remembered and restored on resume. */
    get paused(): boolean;
    set paused(v: boolean);
    /** The scale the engines currently run at (0 while paused). */
    get effectiveScale(): number;
    private _push;
}
/** The game clock — scale / pause the whole game, read `dt` / `now` anywhere. */
export declare const Time: TimeClock;
export {};
