import type { UIContainerStyle } from "./UIContainer";
import { type BoundingClientRect, type UIChildArg, type UIContainerBase, type UINodeChild, type ChildrenFn, type Color } from "./UINode";
export type ScrollStyle = {
    showScrollbar?: boolean;
    overscrollMode?: "none" | "absorb" | "default";
    /** Tint of the native pull-to-refresh spinner (pairs with `onRefresh`). */
    refreshControlColor?: Color;
    /** How a scroll gesture in THIS scrollable dismisses the keyboard: `"interactive"` (default) —
     *  dragging over the keyboard slides it away (chat feel); `"scroll"` — any drag dismisses
     *  immediately; `"none"` — never (tap-outside policy still applies). */
    keyboardDismissMode?: "interactive" | "scroll" | "none";
    /** Paging: when the drag ends, rest on a direct child's boundary along the scroll axis — the
     *  value picks where the child sits in the viewport; `"none"` (default) is free scrolling. Snap
     *  targets are the children themselves, so item widths can differ (card-carousel-with-peek); a
     *  carousel is a horizontal scrollable of full-width children + `snap: "start"`. */
    snap?: "none" | "start" | "center" | "end";
};
export type UIScrollableStyle = UIContainerStyle & ScrollStyle & {
    scrollDirection?: "horizontal" | "vertical";
};
/** A scroll container — vertical by default, `scrollDirection: "horizontal"` for carousels/chip
 *  rows. The scrolling body of a screen (screens themselves never scroll). */
export interface UIScrollable extends UIContainerBase<UIScrollableStyle> {
    readonly type: "scrollable";
    /** Scroll position changed (px from the start edge); `options` thin the calls out
     *  ({@link ScrollListenOptions}). */
    onScroll(callback: (scrollPosition: number) => void, options?: ScrollListenOptions): UIScrollable;
    /** The scroll gesture ended (finger lifted). */
    onScrollRelease(callback: () => void): UIScrollable;
    /** Pulled past the content edge by `delta` px. */
    onOverscroll(callback: (delta: number) => void): UIScrollable;
    /** Pull-to-refresh: the spinner stays until the returned promise settles. Vertical only. */
    onRefresh(callback: () => void | Promise<void>): UIScrollable;
    /** Scroll to `offset` px from the start edge (clamped to the content), gliding unless `animated`
     *  is false. */
    scrollTo(offset: number, animated?: boolean): void;
    /** Scroll to the end of the content. */
    scrollToEnd(animated?: boolean): void;
    /** Scroll so that `element` — anything inside this scrollable — sits at the start (default), the
     *  center or the end of the viewport; `offset` px are left before it (after it for `"end"`).
     *  False = nothing was done: one of the two is not laid out yet (try again from an `onLayout`). */
    scrollToElement(element: {
        getBoundingClientRect(): BoundingClientRect | null;
    }, options?: ScrollToElementOptions): boolean;
    /** The scroll position right now, px from the start edge (0 before the first layout). */
    readonly scrollPosition: number;
    /** The farthest `scrollPosition`: the content beyond the viewport (0 when it all fits). */
    readonly scrollMax: number;
}
export type ScrollListenOptions = {
    /** The callback waits until the position has moved this many px from the one it last heard, or
     *  has reached an edge (the start or the end) it was not at — fewer calls, and the sign of the
     *  change between two calls is the direction of travel. Where a scroll comes to rest between the
     *  two is not reported: `scrollPosition` reads it. Default 0: every change. */
    threshold?: number;
};
export type ScrollToElementOptions = {
    align?: "start" | "center" | "end";
    offset?: number;
    animated?: boolean;
};
/** Create a scroll container (same argument forms as `UIColumn`). As a screen body, pair with
 *  `flexGrow: 1`. */
export declare function UIScrollable(...children: UIChildArg[]): UIScrollable;
export declare function UIScrollable(children: UINodeChild[] | ChildrenFn): UIScrollable;
