import type { BlendPosition } from "./core";
export declare class Loop {
    private readonly _r;
    private readonly _c;
    /** Position on the axis (number) or plane (`[x, y]`) — units are whatever the positions use. Live
     *  even while a one-shot plays (the loop returns at the new mix). */
    get value(): BlendPosition;
    set value(v: BlendPosition);
    /** Where the loop is in its GAIT cycle, 0–1: 0 at a left-foot-down, 0.5 at a right-foot-down —
     *  one clock for every member, aligned by their contacts (a walk and a run whose feet land at
     *  different fractions of their clips still agree). Set it to jump the cycle: `playLoop(def,
     *  { phase })` on the way in, or here to re-sync with something else. */
    get phase(): number;
    set phase(v: number);
    /** Each member's share of the mix, 0–1. */
    get weights(): Record<string, number>;
}
