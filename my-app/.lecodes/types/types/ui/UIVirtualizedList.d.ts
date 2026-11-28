import { Element, type Color, type DrawableStyle, type ElementStyle, type UIElementBase, type UINodeChild } from "./UINode";
export type UIVirtualizedListStyle = DrawableStyle & ElementStyle & {
    /** Tint of the native pull-to-refresh spinner (pairs with `onRefresh`). */
    refreshControlColor?: Color;
    /** Same key and semantics as UIScrollable's; `"none"` keeps a chat composer's keyboard up no
     *  matter how the history is scrolled. */
    keyboardDismissMode?: "interactive" | "scroll" | "none";
};
interface VListBaseConfig<T> {
    /** Stable unique key of an item. */
    keyOf: (item: T) => string;
    /** Subtree factory — called when the item enters the window; the subtree lives until it
     *  leaves. */
    render: (item: T) => UINodeChild;
    /** Height estimate (px) used before the first measurement — a number, or a per-item function
     *  (chat: `msg => 40 + Math.ceil(msg.text.length / 35) * 20`). Read when the item is added. */
    estimatedHeight: number | ((item: T) => number);
    /** Extra px around the viewport kept mounted. Default: one viewport height. */
    overscan?: number;
    /** Chat mode: the first layout starts scrolled to the end, and appends auto-scroll while the
     *  list sits at the bottom. */
    inverted?: boolean;
}
/** A list fed by `data`: the rows are read reactively, the way a container's function children
 *  are. Such a list has no imperative feed (`append` and the rest are not on its type). */
export interface VListBoundConfig<T> extends VListBaseConfig<T> {
    /** The rows, read reactively: the list follows the signals this reads. Rows are told apart by
     *  `keyOf`; a row whose item is another object re-renders. The change is told from the keys:
     *  rows gone are removals, new rows are inserts where they stand (a chat at its bottom follows
     *  an append; rows above the reader move nothing), a reorder rewrites the keys. */
    data: () => T[];
}
/** A list fed by hand: `setData` / `append` / `prepend` / `update` / `removeByKey`. */
export interface VListFedConfig<T> extends VListBaseConfig<T> {
    data?: undefined;
}
export type VListConfig<T> = VListBoundConfig<T> | VListFedConfig<T>;
/** What both forms of the list share: the items held, scrolling, the scroll / refresh / edge
 *  callbacks. */
export interface UIVirtualizedListBase<T = unknown> extends UIElementBase<UIVirtualizedListStyle> {
    readonly type: "vlist";
    /** Number of data items (mounted or not). */
    readonly itemCount: number;
    /** The data item under `key`, if any. */
    getItem(key: string): T | undefined;
    /** Scroll to `offset` px. */
    scrollTo(offset: number, animated?: boolean): void;
    /** Scroll to the item with `key`. */
    scrollToKey(key: string, animated?: boolean): void;
    /** Scroll to the end of the content. */
    scrollToEnd(animated?: boolean): void;
    /** Scroll position changed (px from the start edge). */
    onScroll(callback: (scrollPosition: number) => void): this;
    /** Pull-to-refresh: the spinner stays until the returned promise settles. */
    onRefresh(callback: () => void | Promise<void>): this;
    /** Fires within `thresholdPx` of the content's bottom edge — once, re-armed after leaving the
     *  edge (a runtime-side latch). Infinite-scroll loading. */
    onEndReached(thresholdPx: number, callback: () => void): this;
    /** Same, for the top edge — chat history loading. */
    onStartReached(thresholdPx: number, callback: () => void): this;
}
/** A virtualized list fed by `data` (a function over signals): write the signal, the list follows. */
export interface UIBoundVirtualizedList<T = unknown> extends UIVirtualizedListBase<T> {
}
/** A virtualized list fed by hand. Each call goes straight to the runtime: `append` is O(1). */
export interface UIFedVirtualizedList<T = unknown> extends UIVirtualizedListBase<T> {
    /** Replace the data wholesale — diffed by key like a `data` write (vanished keys are removed,
     *  new ones inserted where they stand, a reorder rewrites). */
    setData(items: T[]): this;
    /** Append items to the end (auto-scrolls when `inverted` and resting at the bottom). */
    append(...items: T[]): this;
    /** Insert at the start WITHOUT a scroll jump (the runtime compensates the offset). */
    prepend(...items: T[]): this;
    /** Update items with the same keys: mounted ones re-render; the cached height persists until
     *  re-measured. */
    update(...items: T[]): this;
    /** Remove items by key. */
    removeByKey(...keys: string[]): this;
}
/** A windowed (virtualized) list: only the items near the viewport are mounted — for long feeds
 *  and chats. Fed by `data`, a function over signals, or by hand (`append` and the rest); which
 *  one is the config's and the type's. */
export type UIVirtualizedList<T = unknown> = UIBoundVirtualizedList<T> | UIFedVirtualizedList<T>;
export declare class VListElement<T> extends Element<"vlist"> implements UIFedVirtualizedList<T> {
    private readonly sl;
    private readonly erl;
    private readonly strl;
    private _refreshCallback?;
    private keys;
    private items;
    /** The rows on the runtime's window: the subtree and the item it was rendered from. */
    private mounted;
    private keyOf;
    private renderItem;
    private estimate;
    private readonly _overscan;
    private readonly _inverted;
    private readonly _bound;
    private _endThreshold;
    private _startThreshold;
    private _inited;
    constructor(config: VListConfig<T>);
    private _ensure;
    /** The two feeds are exclusive per list: a hand-made change to a list `data` feeds would be
     *  undone by the binding's next run, so it is refused and logged. */
    private _fed;
    /** The data as it is now against what the runtime holds. Keys new are inserts where they stand in
     *  the new order, keys gone removals after them — both anchored by the runtime (a chat follows an
     *  append, rows added above a row the reader still sees move nothing, new rows in the place of
     *  removed ones are shown there) — as long as the keys kept keep their order; a reorder rewrites
     *  the keys (measured heights stay). A mounted row whose item is another object re-renders. */
    private _apply;
    /** The new rows of `items` (keys not held yet, repeats dropped), registered. */
    private _register;
    setData(items: T[]): this;
    append(...items: T[]): this;
    prepend(...items: T[]): this;
    update(...items: T[]): this;
    removeByKey(...keys: string[]): this;
    get itemCount(): number;
    getItem(key: string): T | undefined;
    scrollTo(offset: number, animated?: boolean): void;
    scrollToKey(key: string, animated?: boolean): void;
    scrollToEnd(animated?: boolean): void;
    onScroll(callback: (scrollPosition: number) => void): this;
    onRefresh(callback: () => void | Promise<void>): this;
    onEndReached(thresholdPx: number, callback: () => void): this;
    onStartReached(thresholdPx: number, callback: () => void): this;
}
/** Create a virtualized list (`keyOf` + `render` + `estimatedHeight` required). With `data` the
 *  list follows the signals it reads and has no hand feed; without it, feed it with `setData` /
 *  `append` / `prepend` / `update` / `removeByKey`. Give it a size (`flexGrow: 1` as a screen body). */
export declare function UIVirtualizedList<T>(config: VListBoundConfig<T>): UIBoundVirtualizedList<T>;
export declare function UIVirtualizedList<T>(config: VListFedConfig<T>): UIFedVirtualizedList<T>;
export {};
