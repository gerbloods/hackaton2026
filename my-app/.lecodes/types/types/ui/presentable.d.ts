import type { EasingInput } from "../animate/tween/easing";
import type { WidgetSet } from "./UILayer";
/** The built-in transitions (ui/transitions.ts holds what each one is). `push` / `pop` are the
 *  stacked-navigation pair — the incoming screen slides over the other one, which drifts and dims;
 *  the rest are two-screen moves. */
export type TransitionName = "push" | "pop" | "slide-from-left" | "slide-from-right" | "slide-from-top" | "slide-from-bottom" | "zoom" | "zoom-in" | "zoom-out" | "fade" | "none";
/**
 * One screen's pose in a transition — the keys of an `animateTo` bag a transition can move, with
 * the side's own timing. An array is a list of keyframes, as there.
 */
export type TransitionPose = {
    /** A transform list, as in a style — and here a `%` in `translate` is a percent of the screen's
     *  own box: `"translateX(100%)"` is one width to the right. */
    transform?: string | string[];
    opacity?: number | number[];
    /** Black over this screen, 0..1: how dark the screen UNDER the other one gets. */
    dim?: number | number[];
    /** A widget's overlay layer (its scrim) in the pose — a widget's enter / exit pose only
     *  (`UIModal.transition`): `"transparent"` fades the scrim in with the dialog. */
    overlayColor?: string | string[];
    /** ms (default 300). */
    duration?: number;
    /** ms to wait; the screen holds its first pose through it. */
    delay?: number;
    /** Any curve `animateTo` takes (default `ease-in-out`). */
    easing?: EasingInput;
};
/**
 * A transition between two destinations, described by where each side is when it is NOT at rest:
 * the incoming one comes FROM `enter`, the outgoing one goes TO `exit`. A side left out stays put.
 *
 * ```ts
 * Router.push(page, { transition: { enter: { transform: "translateY(100%)", duration: 400 }, exit: { dim: 0.3 } } })
 * ```
 *
 * A screen's own `transform` / `opacity` are not seen while a transition moves it (put a lasting
 * effect on a child). A scene or a native view never moves: next to one of them only the
 * screen's side plays, above it.
 */
export interface TransitionSpec {
    /** The incoming destination's start: it moves from this pose to rest. */
    enter?: TransitionPose;
    /** The outgoing destination's end: it moves from rest to this pose. */
    exit?: TransitionPose;
    /** Which side is above the other while they move (default `"enter"`). */
    onTop?: "enter" | "exit";
}
export type Transition = TransitionName | TransitionSpec;
export type PresentOptions = {
    /** Transition to play while this destination replaces the current one (default "none" for a
     *  direct open(); the Router applies its own defaults — push/pop, and the theme's
     *  `replaceTransition` for replace). */
    transition?: Transition;
};
/** `close()` / `Router.hide()`: the transition the destination leaves with (default "none"). */
export type DismissOptions = {
    transition?: Transition;
};
/**
 * Anything that can be shown as the app's current destination: a `UIScreen`, a `Scene` /
 * `ARScene`, a `Scene2D` or a `NativeView` — never a node of a layout. One Presentable is visible at a time;
 * open it directly (`p.open()` — replaces the current destination, suspending an active Router
 * until `Router.restore()`) or navigate with `Router.push/replace/pop`.
 *
 * `onOpen`/`onClose` are the presentation lifecycle (fired when the destination becomes / stops
 * being the visible one — including router pushes covering it and pops revealing it).
 */
export interface Presentable {
    open(options?: PresentOptions): void | this | Promise<void>;
    /** Close this destination if it is the one on screen (nothing takes its place). One that is not
     *  on screen — already replaced by a `Router.init/push/replace` or another `open()` — is left as
     *  it is, so `Router.init(home); scene.close()` keeps `home` visible. */
    close(options?: DismissOptions): void;
    onOpen(callback: () => void): this;
    onClose(callback: () => void): this;
    onBack(callback: () => void): this;
    /** The destination's widgets (docs/plans/widgets-plan.md): a dialog, a HUD, a sheet — what floats
     *  over it. `x.widgets(a, b)` sets them, `x.widgets.append` / `.remove` manage them, `x.widgets.list`
     *  reads them; the same on a `UIScreen` (apart from its `children`), a `Scene`, a `Scene2D`, a
     *  `NativeView`. A widget shows with its destination unless its style says
     *  `display: "none"`; `show()` / `hide()` flip that. */
    readonly widgets: WidgetSet<this>;
}
/** Runtime companion of the `Presentable` interface (declaration merging): the navigation
 *  state that isn't tied to the Router. */
export declare const Presentable: Readonly<{
    /** The destination visible right now (a `UIScreen`, `Scene`, `Scene2D` or `NativeView`), or
     *  `null` before the first open. Distinct from `Router.current` — that is the
     *  top of the router stack, which stays meaningful while the router is suspended by a direct
     *  `open()`; this is what is actually on screen. `UIWidget.show()` attaches to it. */
    readonly current: Presentable | null;
}>;
