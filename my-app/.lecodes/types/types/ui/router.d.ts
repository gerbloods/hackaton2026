import { Presentable, type DismissOptions, type PresentOptions, type Transition } from "./presentable";
type RouterOptions = {
    showDefaultBackButton?: boolean;
};
export type NavigateOptions = {
    /** Transition to play. Defaults: `"push"` for push; replace follows the theme's
     *  `replaceTransition` (`"none"` out of the box); a pop plays the way back the destination it
     *  pops remembers. */
    transition?: Transition;
    /** The way BACK from the destination — what `Router.pop()` without a transition, the edge swipe
     *  and the system's back play when they take it off the stack. Default: the transition it came
     *  with, the other way round (a push goes back with a pop, a slide from the bottom leaves
     *  downwards; a zoom goes back with a fade). A `replace` that names none keeps the way back of
     *  the destination it replaces: it belongs to the place in the stack. */
    popTransition?: Transition;
};
export type PopOptions = {
    /** Transition to play instead of the way back the popped destination remembers. */
    transition?: Transition;
};
/** Stack navigation over `Presentable` destinations. `init` once with the home page, then
 *  `push`/`replace`/`pop`; the back gesture/button pops natively. A direct `page.open()` suspends
 *  the router until `restore()`. */
type Router = {
    /** The top of the router stack (not necessarily what's on screen — see `Presentable.current`). */
    get current(): Presentable | null;
    /** Mount the router with `homePage` as the stack root — the app's navigation entry point. */
    init(homePage: Presentable, opts?: RouterOptions): void;
    /** Push a destination onto the stack — a `UIScreen`, a `Scene`, a `Scene2D` or a `NativeView`.
     *  The back gesture/button pops it. Destinations with async preparation
     *  (`ARScene`: camera permission + warm render) return a Promise — the current page stays
     *  visible until they're ready, and a rejection (permission denied / superseded) leaves the
     *  stack untouched. */
    push(page: Presentable, opts?: NavigateOptions): void | Promise<void>;
    /** Swap the top of the stack for `page` — no back entry to the replaced one. */
    replace(page: Presentable, opts?: NavigateOptions): void | Promise<void>;
    /** Pop the top destination (the programmatic twin of the back gesture); `to` unwinds to a
     *  stack index in one step. */
    pop(to?: number, opts?: PopOptions): void;
    /** Blank the router's page, keeping the stack — `restore()` brings it back. A destination
     *  opened directly stays visible. */
    hide(opts?: DismissOptions): void;
    /** Re-present the stack top after `hide()` or a direct `open()` suspended the router. */
    restore(opts?: PresentOptions): void;
    /** `"change"` fires on every stack change — pushes, pops, and native back gestures — with the
     *  new top destination. */
    addEventListener(channel: "change", callback: (page: Presentable) => void): void;
    removeEventListener(channel: "change", callback: (page: Presentable) => void): void;
};
export declare const Router: Router;
export {};
