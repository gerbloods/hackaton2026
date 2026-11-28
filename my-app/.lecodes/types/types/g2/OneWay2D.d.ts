import { Aspect } from "../core/Aspect";
import { type Vec2Like } from "../math/vec";
import type { Node2D } from "./Node2D";
export declare class OneWay2D extends Aspect<"oneWay", Node2D> {
    static readonly aspect = "oneWay";
    private _normal;
    private _arc;
    private _enabled;
    /** Which side is solid. Default `[0, 1]` — solid from above, i.e. a floor you pass through from
     *  below. `[1, 0]` is a wall you can only enter from the left. */
    get normal(): Vec2Like;
    set normal(v: Vec2Like);
    /** How far off `normal` an approach still counts as coming from the solid side, in degrees.
     *  Default 90 — the whole half-plane, which is what a platform wants. */
    get arc(): number;
    set arc(v: number);
    /** Turn the one-way behaviour off, making the surface solid from both sides again. */
    get enabled(): boolean;
    set enabled(v: boolean);
    onAttach(): void;
    onDetach(): void;
    private _push;
}
