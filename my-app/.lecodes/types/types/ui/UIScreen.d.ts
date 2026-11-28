import { TouchStartEvent } from "../runtime/touch";
import { type DismissOptions, type PresentOptions } from "./presentable";
import { ContainerElement, type BaseStyle, type ContainerStyle, type DrawableStyle, type PaddingStyle, type TextStyle, type UIChildArg, type UIContainerBase, type UINodeChild, type ChildrenFn } from "./UINode";
import { type WidgetHost, type WidgetSet } from "./UILayer";
export type UIScreenStyle = ContainerStyle & DrawableStyle & PaddingStyle & BaseStyle & TextStyle;
/** A screen — the root the router/host mounts, sized to its slot. A screen NEVER scrolls: it is
 *  fixed chrome (header, tab bar) plus, when the content overflows, one `UIScrollable` body child
 *  (`flexGrow: 1`). Scroll events and pull-to-refresh live on the scroll containers
 *  (`UIScrollable`, `UIVirtualizedList`). */
export interface UIScreen extends UIContainerBase<UIScreenStyle, DrawableStyle & BaseStyle> {
    readonly type: "screen";
    /** Show this screen as the current destination (replaces whatever is visible — a screen, a
     *  scene, a native view — suspending an active Router until `Router.restore()`). */
    open(options?: PresentOptions): void;
    /** Dismiss if this screen is the visible destination. */
    close(options?: DismissOptions): void;
    /** Hardware/system back while this screen is current. */
    onBack(callback: () => void): this;
    /** @deprecated Renamed `onBack` (2026-09-26). An alias for the projects compiled before the
     *  rename; removed with the release that recompiles them. */
    onBackPressed(callback: () => void): this;
    /** The screen became the visible destination (first open, or revealed by a pop). */
    onOpen(callback: () => void): this;
    /** The screen stopped being visible — closed, replaced, or covered by a push. */
    onClose(callback: () => void): this;
    /**
     * Keep this screen's native state when a pager releases it: instead of dropping its view, the
     * host keeps it (scroll position, input text), so re-pushing the SAME screen object restores it
     * in place. `onClose`/`onOpen` still fire on detach/re-attach. Free it with `destroy()`.
     */
    keepAlive(enabled?: boolean): this;
    /**
     * The screen's ADDRESS on the web: while the screen is the one shown, the browser's address
     * bar shows it, and a link copied from there opens the app with it (`app.launchUrl`). A route,
     * not a page's address: `"/product/42"`, `"/search?q=shoes"` — the app never sees where the
     * page is served from. Call it again to change the address of a screen that is shown (a
     * filter, a search): the entry of the browser's history is replaced, not added to. `null`
     * takes the address away; a screen with none keeps the address of the one under it.
     *
     * The way in is the app's: read `app.launchUrl` at start and listen to the `"url"` event, as
     * for a deep link on a phone. No-op on hosts without an address bar.
     *
     * ```ts
     * const ProductScreen = (id: string) => UIScreen(...).url(`/product/${id}`)
     * ```
     */
    url(route: string | null): this;
    /** Touch began on the screen; `ev.track(...)` takes over the rest of the gesture. */
    onTouchStart(callback: (ev: TouchStartEvent<UIScreen>) => void): this;
    /** The screen's widgets — a dialog, a sheet, a toast: `UIScreen(content).widgets(dialog)` sets
     *  them, `widgets.append` / `.remove` manage them, `widgets.list` reads them. Never among
     *  `children`: that is the content. A widget is laid out and painted over the whole screen (on a
     *  pager page: over the pager too) and shows with it unless its style says `display: "none"`. */
    readonly widgets: WidgetSet<this>;
}
export declare class ScreenElement extends ContainerElement<"screen"> implements WidgetHost {
    constructor(type: "screen", style: any, children: any);
    /** The content — the children read from the runtime without the widget tail. */
    get children(): any[];
    private _widgetSet?;
    get widgets(): WidgetSet<this>;
    open(options?: PresentOptions): void;
    close(options?: DismissOptions): void;
    protected ol: (() => void)[];
    onOpen(callback: () => void): this;
    protected cl: (() => void)[];
    onClose(callback: () => void): this;
    keepAlive(enabled?: boolean): this;
    url(route: string | null): this;
    readonly touchStartListeners: any[];
    onTouchStart(callback: any): this;
    private _backButtonCallback?;
    onBack(callback: any): this;
    /** @deprecated see the interface */
    onBackPressed(callback: any): this;
}
/** Create a screen. Present it with `.open()`, or via `Router` / `UIPager`. Same argument forms
 *  as `UIColumn`. */
export declare function UIScreen(...children: UIChildArg[]): UIScreen;
export declare function UIScreen(children: UINodeChild[] | ChildrenFn): UIScreen;
