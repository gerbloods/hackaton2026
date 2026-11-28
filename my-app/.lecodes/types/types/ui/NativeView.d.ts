import { type SurfaceTouchStartEvent } from "../runtime/touch";
import { type WidgetSet } from "./UILayer";
import { type DismissOptions, type PresentOptions } from "./presentable";
/** An instance of a host-registered platform view (map, QR scanner, camera preview, …) — a
 *  fullscreen destination (`open()`, `Router.push`), never a child of a screen. Talk to it via the
 *  `call`/`on` channel. */
export interface NativeView {
    /** The registered view kind this instance resolves to (the `registerView` name). */
    readonly viewName: string;
    /** Creation params, passed to the host factory (JSON-serializable). */
    readonly params: any;
    /** Show fullscreen as the current destination (see Presentable). */
    open(options?: PresentOptions): void;
    /** Dismiss if this is the visible destination. */
    close(options?: DismissOptions): void;
    /** Became the visible destination. */
    onOpen(callback: () => void): this;
    /** Stopped being the visible destination. */
    onClose(callback: () => void): this;
    /** Hardware/system back while current. */
    onBack(callback: () => void): this;
    /** A finger came down on the view (every pointer the widgets over it did not take), at once —
     *  before the view tells a tap from a drag. `ev.track({ onMove, onEnd, onCancel })` follows that
     *  finger; the moves cross into JS only when `onMove` is given. The view keeps its own gestures:
     *  the track watches and takes nothing from it (no `claim`). `trackGesture(view, …)` works on it. */
    onTouchStart(callback: (ev: SurfaceTouchStartEvent<this>) => void): this;
    /** Invoke a method on the native view (`map.call("setCenter", [lng, lat])`). Args and the
     *  result are plain data (and Uint8Array). Rejects if the host has no such view/method. */
    call(method: string, ...args: any[]): Promise<any>;
    /** Subscribe to an event the native view emits (`map.on("markerTap", cb)`). */
    on(event: string, callback: (data?: any) => void): this;
    off(event: string, callback: (data?: any) => void): this;
    /** The widgets over the view when it is presented (`Presentable.widgets`): `map.widgets(header, card)`. */
    readonly widgets: WidgetSet<this>;
}
/**
 * Create an instance of a host-registered platform view — a fullscreen destination:
 * `Router.push(NativeView("map"))`. `NativeView.supported(name)` reports whether this host
 * registered a factory for it.
 */
export declare const NativeView: {
    (name: string, params?: object): NativeView;
    /** Whether this host registered a `registerView` factory under `name`. */
    supported(name: string): boolean;
    /** The contract version of the host's view `name`: 0 when it has none, 1 for one written by hand. */
    version(name: string): number;
};
