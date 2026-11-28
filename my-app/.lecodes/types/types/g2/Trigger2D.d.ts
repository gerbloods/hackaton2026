import { Aspect } from "../core/Aspect";
import { PhysicsGroup2D } from "./groups2d";
import type { Node2D } from "./Node2D";
export declare class Trigger2D extends Aspect<"trigger", Node2D> {
    static readonly aspect = "trigger";
    private _h;
    private _enabled;
    private _group;
    private _repush;
    /** Which collision group this zone belongs to. Live. */
    get group(): PhysicsGroup2D | undefined;
    set group(g: PhysicsGroup2D | undefined);
    /** Native physics body id (0 if no physics support). Mirrors 3D `Trigger.id`. */
    get id(): number;
    onAttach(): void;
    onDetach(): void;
    /** Switch the zone off and on — a spent pickup, a hitbox that is only live during a swing. */
    get enabled(): boolean;
    set enabled(v: boolean);
}
