import type { TouchStartEvent, TrackHandler } from "./touch";
/** One reading of a gesture, handed to `onStart` / `onMove` / `onEnd` (a fresh object each time). */
export interface Gesture {
    /** The centroid of the live fingers, in the event's client coordinates (logical px). */
    centerX: number;
    centerY: number;
    /** The centroid's move since the previous `onMove` (0 on start / end). */
    deltaX: number;
    deltaY: number;
    /** Mean finger distance to the centroid over the previous one (1 with one finger, 1 on start / end). */
    scale: number;
    /** The mean change of each finger's angle about the centroid since the previous `onMove`, radians,
     *  positive = clockwise on screen (0 with one finger, 0 on start / end). */
    rotation: number;
    /** The number of live fingers (0 in `onEnd`: the last one lifted). */
    pointers: number;
}
/** What `trackGesture` takes: the gesture's callbacks and the claim every finger's track makes. */
export interface GestureHandler {
    /** Passed to every finger's `ev.track(...)` on a UI element (default `true`: a scrollable above
     *  never takes the pan). A scene has no contender: it is not sent there. */
    claim?: TrackHandler["claim"];
    /** The first finger landed. */
    onStart?(g: Gesture): void;
    /** Any finger moved: the change since the previous `onMove`. */
    onMove?(g: Gesture): void;
    /** The last finger lifted. */
    onEnd?(g: Gesture): void;
    /** The host cancelled one of the fingers: the whole gesture is over. */
    onCancel?(): void;
}
/** Anything that hands out touchstarts: a UI element (`onTouchStart`) or a scene / node
 *  (`addEventListener("touchstart", …)`). */
export type GestureTarget = {
    onTouchStart(callback: (ev: TouchStartEvent<any>) => void): unknown;
} | {
    addEventListener(channel: "touchstart", callback: (ev: TouchStartEvent<any>) => void): void;
    removeEventListener(channel: "touchstart", callback: (ev: TouchStartEvent<any>) => void): void;
};
/**
 * Follow pan, pinch and twist on `target` as one gesture: every finger that lands on it is tracked,
 * and `onMove` reports the change of the whole set since the previous move — the centroid's move,
 * the spread's ratio, the twist's angle. One finger is a gesture too (a pan, scale 1, rotation 0).
 *
 * ```ts
 * trackGesture(scene, {
 *   onMove(g) { zoom *= g.scale; angle += g.rotation; panX += g.deltaX; panY += g.deltaY },
 * })
 * ```
 */
export declare const trackGesture: (target: GestureTarget, handler: GestureHandler) => {
    remove(): void;
};
