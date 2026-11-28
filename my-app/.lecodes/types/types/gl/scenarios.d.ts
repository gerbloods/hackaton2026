import { Aspect } from "../core/Aspect";
import type { FieldMeta } from "../core/fields";
import type { InspectorUI } from "../core/InspectorUI";
import { Node } from "./Node";
import { Model } from "./Model";
type LoopMode = "once" | "loop" | "pingpong";
/** Travel from the node's starting position to a target node in `duration` seconds. */
export declare class MoveTo extends Aspect<"moveTo"> {
    /** Where to travel — place an Empty node and pick it. */
    target: Node | null;
    /** Seconds for the full trip. */
    duration: number;
    /** Seconds to wait before starting. */
    delay: number;
    /** once = stop at the target · loop = restart from the start point · pingpong = back and forth. */
    mode: LoopMode;
    /** Motion curve. */
    easing: "smooth" | "linear";
    static readonly aspect = "moveTo";
    static editor: {
        rebuild: boolean;
    };
    static fields: FieldMeta<MoveTo>;
    private _t;
    private _start;
    update(dt: number): void;
    /** Editor-only path line (edit mode; play mode never calls this). */
    rebuild(): void;
}
/** Travel through the children of a path node (add an Empty per waypoint) in `duration` seconds.
 *  `loop` runs the circuit closed (last → first); `pingpong` goes back and forth along the open
 *  path; `once` stops at the last waypoint. */
export declare class FollowPath extends Aspect<"followPath"> {
    /** A node whose CHILDREN are the waypoints, in file order. */
    path: Node | null;
    /** Seconds for one full pass of the path. */
    duration: number;
    /** Seconds to wait before starting. */
    delay: number;
    mode: LoopMode;
    /** Turn to face the direction of travel. */
    orient: boolean;
    /** Which local axis leads when orienting. */
    forward: "-z" | "z" | "x" | "-x";
    static readonly aspect = "followPath";
    static editor: {
        rebuild: boolean;
    };
    static fields: FieldMeta<FollowPath>;
    private _t;
    private _points;
    update(dt: number): void;
    /** Editor-only waypoint polyline (edit mode; play mode never calls this). */
    rebuild(): void;
}
/** Continuous rotation about one of the node's local axes, degrees per second. */
export declare class Spin extends Aspect<"spin"> {
    /** Degrees per second. */
    speed: number;
    /** Local axis to spin around. */
    axis: "x" | "y" | "z";
    static readonly aspect = "spin";
    static fields: FieldMeta<Spin>;
    update(dt: number): void;
}
/** Keep the node facing a target node (a turret tracking, a signpost, a camera aimed at a hero).
 *  Accessor `node.facing` — NOT `lookAt`, which would shadow the `Node.lookAt()` method. */
export declare class LookAt extends Aspect<"facing"> {
    /** The node to face. */
    target: Node | null;
    /** Which local axis points at the target. */
    forward: "-z" | "z" | "x" | "-x";
    /** 0 = snap instantly; otherwise seconds of turn lag (bigger = slower, smoother). */
    smoothing: number;
    static readonly aspect = "facing";
    static editor: {
        rebuild: boolean;
    };
    static fields: FieldMeta<LookAt>;
    update(dt: number): void;
    /** Editor-only sight line (edit mode; play mode never calls this). */
    rebuild(): void;
}
/** Start a GLB animation clip when the scene runs. Attach to a `model:` node; the inspector card
 *  lists the model's clips live and can preview them while editing. */
export declare class PlayAnimation extends Aspect<"playAnimation", Model> {
    /** Clip name; empty = the model's first clip. */
    clip: string;
    loop: boolean;
    /** Playback rate (1 = authored speed). */
    speed: number;
    static readonly aspect = "playAnimation";
    static fields: FieldMeta<PlayAnimation>;
    private _preview?;
    onAttach(): void;
    static inspector(ui: InspectorUI, a: PlayAnimation): void;
}
export {};
