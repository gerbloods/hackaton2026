export declare class ClickEvent<T = any> {
    readonly type = "click";
    readonly pointerId: number;
    readonly clientX: number;
    readonly clientY: number;
    /** World-space hit position (2D scenes only; undefined in 3D). */
    worldX?: number;
    worldY?: number;
    target: T;
    constructor(clientX: number, clientY: number, pointerId: number);
}
export interface TrackHandler {
    onMove?(pos: {
        clientX: number;
        clientY: number;
        deltaX: number;
        deltaY: number;
    }): void;
    onEnd?(pos: {
        clientX: number;
        clientY: number;
        deltaX: number;
        deltaY: number;
    }): void;
    onCancel?(): void;
    claim?: boolean | "pan-x" | "pan-y" | "pan-down" | "pan-up" | "pan-left" | "pan-right";
}
/** What a track on a SURFACE takes — a Scene, a Scene2D and their nodes, a plugin's fullscreen view,
 *  a plugin's host node: a {@link TrackHandler} without `claim`. A claim settles who gets a pan
 *  among the UI's own contenders (a scrollable, a sheet, a pager, the back swipe); a surface has
 *  none — every pointer the UI over it did not take is its own, and a plugin's control keeps its
 *  gestures whatever a track says. */
export type SurfaceTrackHandler = Omit<TrackHandler, "claim">;
/** The touchstart of a surface (see {@link SurfaceTrackHandler}): its `track` takes no `claim`. */
export type SurfaceTouchStartEvent<T = any> = TouchStartEvent<T, SurfaceTrackHandler>;
export declare class TouchStartEvent<T = any, H extends SurfaceTrackHandler = TrackHandler> {
    readonly type = "touchstart";
    readonly pointerId: number;
    readonly clientX: number;
    readonly clientY: number;
    /** World-space hit position (2D scenes only; undefined in 3D). */
    worldX?: number;
    worldY?: number;
    target: T;
    constructor(clientX: number, clientY: number, pointerId: number);
    /** Capture subsequent moves/end for this pointer (drag/pan gestures). */
    track(handler: H): void;
}
/** Delivered to a `UIButton` `onLongPress` handler when a finger is held on the button past the
 *  host's long-press threshold. Like `TouchStartEvent` it can `track(...)` the rest of the gesture —
 *  so the common "press-and-hold, then drag to move" flow is one handler: start the drag from here. */
export declare class LongPressEvent<T = any> {
    readonly type = "longpress";
    readonly pointerId: number;
    readonly clientX: number;
    readonly clientY: number;
    /** World-space hit position (2D scenes only; undefined in 3D). */
    worldX?: number;
    worldY?: number;
    target: T;
    constructor(clientX: number, clientY: number, pointerId: number);
    /** Capture subsequent moves/end for this pointer — drag the element after the hold. */
    track(handler: TrackHandler): void;
}
/** What a hover `track()` takes: the cursor's moves inside the element (only delivered when
 *  `onMove` is present — otherwise the host never crosses into JS for them), `onEnd` when it
 *  leaves (with the last position), `onCancel` when the element went away underneath it. No
 *  `claim`: a hover competes with nothing. */
export interface HoverTrackHandler {
    onMove?(pos: {
        clientX: number;
        clientY: number;
        deltaX: number;
        deltaY: number;
    }): void;
    onEnd?(pos: {
        clientX: number;
        clientY: number;
        deltaX: number;
        deltaY: number;
    }): void;
    onCancel?(): void;
}
/** Delivered to a `UIButton` `onMouseEnter` handler when a mouse cursor (no button) enters the
 *  button. There is no separate leave event: `ev.track({ onEnd })` follows this hover to its end,
 *  `onMove` follows the cursor inside — the visual state itself is the reserved `$hovered` class.
 *  Touch never produces one. */
export declare class MouseEnterEvent<T = any> {
    readonly type = "mouseenter";
    readonly clientX: number;
    readonly clientY: number;
    target: T;
    constructor(clientX: number, clientY: number);
    /** Follow this hover: moves inside the element, its end (the cursor left), its cancel. */
    track(handler: HoverTrackHandler): void;
}
