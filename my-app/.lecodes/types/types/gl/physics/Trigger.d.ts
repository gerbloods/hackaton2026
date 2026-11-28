import { Aspect } from "../../core/Aspect";
import type { Node } from "../Node";
export declare class Trigger extends Aspect<"trigger", Node> {
    static readonly aspect = "trigger";
    private _bodyId;
    /** Native body id (0 if no physics support). */
    get id(): number;
    onAttach(): void;
    onDetach(): void;
}
