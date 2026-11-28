import { ContainerElement, type BaseStyle, type ChildrenFn, type DrawableStyle, type ElementStyle, type UIElementBase, type UINodeChild } from "./UINode";
import type { UIScreen } from "./UIScreen";
import type { NavigateOptions, PopOptions } from "./router";
/** Styles a pager accepts — layout box + drawable (background, borders, …). Pages style
 *  themselves; the pager only owns its own slot. */
export type UIPagerStyle = ElementStyle & DrawableStyle;
/**
 * The screen-navigation element: sibling **tabs** that swipe natively side to side, each with its
 * own navigation **stack**. `push` opens a screen on top of the current tab (within the pager);
 * `pop` / the native edge back-swipe unwinds it. A one-tab pager is a plain navigation stack.
 *
 * ```ts
 * const pager = UIPager([ HomeScreen(), ProfileScreen() ])   // two tabs, side by side
 * Router.init(UIScreen([ pager.style({ flexGrow: 1 }), tabBar ]))
 *
 * // from anywhere inside a hosted screen — no reference threading:
 * UIPager.push(PostScreen(id))
 * ```
 *
 * To open something over *everything* (above bars, above the pager), use `Router.push` instead.
 */
export interface UIPager extends UIElementBase<UIPagerStyle, DrawableStyle & BaseStyle> {
    readonly type: "pager";
    /** Replace the pager's tabs — one screen per tab, in order. Every tab becomes a fresh
     *  one-screen stack (pushed screens are dropped) and the selection is clamped into range;
     *  screens that were already tabs keep their state. Pass a function for reactive tabs. */
    setContent(tabs: UIScreen[] | (() => UIScreen[])): this;
    /** Switch to tab `index`. **Instant by default** — the tab-bar convention (tabs are parallel
     *  modes, not neighbors); pass `animated: true` for the direction-aware slide of top-tab /
     *  pager UIs. Out-of-range and same-index calls are no-ops. Tabs keep their stacks: selecting
     *  away and back restores the tab exactly where it was, pushed screens included. */
    select(index: number, animated?: boolean): this;
    /** The selected tab index (0-based). */
    readonly index: number;
    /** Fires when the selected tab changes and has settled — a user swipe or `select()`. */
    onSelect(callback: (index: number) => void): this;
    /** Push `screen` on top of the **current tab**; the edge back-swipe (or `pop()`) removes it.
     *  Other tabs are unaffected. Transitions as in `Router.push`: `"push"` unless one is named, and
     *  the screen remembers its way back (`popTransition`, or the mirror of the way it came). */
    push(screen: UIScreen, opts?: NavigateOptions): this;
    /** Pop the current tab's top screen (no-op at the tab root — the root never pops). The
     *  programmatic twin of the native edge back-swipe. Plays the way back the screen remembers
     *  unless a transition is named. */
    pop(opts?: PopOptions): this;
    /** Unwind the current tab back to its root screen in one step: the top screen leaves with its
     *  way back (or the named transition), the ones between are never shown. */
    popToRoot(opts?: PopOptions): this;
    /** Swap the current tab's top screen for `screen` without growing the stack (at depth 1 this
     *  swaps the tab's root). `"fade"` unless a transition is named; the way back stays the one of
     *  the place in the stack unless `popTransition` names another. */
    replace(screen: UIScreen, opts?: NavigateOptions): this;
    /** The current tab's screens, root → top (read-only snapshot). */
    readonly stack: UIScreen[];
    /** The current tab's stack depth — 1 means only the root. While `depth > 1`, swiping between
     *  tabs is disabled (the horizontal gesture belongs to the back-swipe). */
    readonly depth: number;
    /** Fires when the current tab's depth changes — push, pop, replace, or a back-swipe. */
    onChange(callback: (depth: number) => void): this;
    /** The pages, tab-major (every tab's stack root → top). */
    readonly children: UIScreen[];
}
export declare class PagerElement extends ContainerElement<"pager"> {
    _openCount: number;
    private scl;
    private ncl;
    constructor(style: UIPagerStyle | null, tabs: UIScreen[]);
    /** Start offset of tab `i`'s segment in the flat `_pages`. */
    private _offset;
    /** Push the whole picture to the runtime. */
    private _sync;
    get children(): any[];
    get index(): number;
    get stack(): UIScreen[];
    get depth(): number;
    onSelect(callback: (index: number) => void): this;
    onChange(callback: (depth: number) => void): this;
    select(index: number, animated?: boolean): this;
    push(screen: UIScreen, opts?: NavigateOptions): this;
    pop(opts?: PopOptions): this;
    popToRoot(opts?: PopOptions): this;
    replace(screen: UIScreen, opts?: NavigateOptions): this;
    private _rebuild;
    setContent(children: UINodeChild[] | ChildrenFn): this;
    append(...nodes: UINodeChild[]): this;
    insert(index: number, ...nodes: UINodeChild[]): this;
    remove(...nodesToDelete: UINodeChild[]): this;
    _reconcile(next: UINodeChild[]): void;
    private _emitSelect;
    private _emitChange;
    private _track;
    _activate(): void;
    _deactivate(): void;
}
/** Callable factory + ambient statics. The name `UIPager` is a value (this factory) and a type
 *  (the instance interface above) — a standard value/type merge. */
interface UIPagerConstructor {
    /** Tabs — each argument is a screen or an array of screens (arrays flatten one level, falsy
     *  entries are skipped). One screen → a plain navigation stack rooted at it (push/pop, no tab
     *  swiping); several → swipeable sibling tabs, fixed at construction, each starting as its own
     *  one-screen stack. */
    (...tabs: (UIScreen | UIScreen[] | false | null | undefined)[]): UIPager;
    /** The pager that owns the currently visible screen, or `null` when the visible screen isn't
     *  hosted by one. With pagers nested inside pages, resolves to the **innermost** — so ambient
     *  calls act on the pager the user is actually looking at. */
    readonly current: UIPager | null;
    /** `UIPager.current.push(screen)` — push onto the pager owning the visible screen, no
     *  reference threading. No-op with a console warning when there is no current pager. */
    push(screen: UIScreen, opts?: NavigateOptions): void;
    /** `UIPager.current.pop()` — pop the visible pager's current tab (no-op at the tab root, or
     *  with a warning when there is no current pager). */
    pop(opts?: PopOptions): void;
    /** `UIPager.current.popToRoot()` — unwind the visible pager's current tab to its root. */
    popToRoot(opts?: PopOptions): void;
}
/**
 * Create a pager — THE screen-navigation element: an array of screens becomes swipeable sibling
 * tabs, a single screen becomes a plain stack. Navigate within it via `pager.push/pop/replace`
 * (per-tab) and `pager.select(i)` (between tabs), or from any child screen via the ambient
 * `UIPager.push` / `UIPager.pop` / `UIPager.current`. Pages are full `UIScreen`s (own
 * `onOpen`/`onClose`); give the pager `flexGrow: 1` or a size so it doesn't
 * collapse. `Router` stays the way to open a destination ON TOP of the pager.
 */
export declare const UIPager: UIPagerConstructor;
export {};
