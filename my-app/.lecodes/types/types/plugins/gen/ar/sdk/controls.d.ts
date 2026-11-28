import { type Node, type Scene } from "../../../../plugin";
export type ControlsOptions = {
    /** Smallest uniform scale the pinch gesture allows (default 0.08). */
    minScale?: number;
    /** Largest uniform scale the pinch gesture allows (default 2). */
    maxScale?: number;
    /** One-finger drag moves the target across the ground plane, at its height (default true). */
    pan?: boolean;
    /** Two-finger pinch scales the target (default true). */
    pinch?: boolean;
    /** Two-finger twist rotates the target around its Y axis (default true). */
    twist?: boolean;
};
/** Returned by `addControls` — call `remove()` to detach the gesture listeners. */
export type ControlsHandle = {
    remove(): void;
};
export declare const attachControls: (scene: Scene, target: Node, options?: ControlsOptions) => ControlsHandle;
