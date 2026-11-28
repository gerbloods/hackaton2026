import { ModalElement, type UIModalCloseReason, type UIModalShow, type UIModalStyle } from "./UIModal";
import type { UIWidget } from "./UIWidget";
import { type ChildrenFn, type UIChildArg, type UINodeChild } from "./UINode";
export type UIBottomSheetStyle = UIModalStyle;
/** Where a dragged sheet is: `position` is the share of the screen it shows, in the units of
 *  `detents()` — `0.6` on the detent `0.6`, anything between two of them under the finger, toward
 *  `0` as it is dragged away (a content-sized sheet: `1` whole, `0` gone). `clientX` / `clientY` =
 *  the finger, as in a touch event. */
export type SheetDragPosition = {
    position: number;
    clientX: number;
    clientY: number;
};
/** The end of a sheet's drag: where it was let go ({@link SheetDragPosition}) and where it goes
 *  from there by itself. */
export type SheetDragEnd = SheetDragPosition & {
    /** The detent it settles on; `-1` = it was dragged away (the dismissal). */
    detent: number;
    /** That detent's position; `0` when it leaves. */
    target: number;
    /** How long the sheet takes to get there, ms — the `duration` of an `animateTo()` that goes along
     *  with it. `0`: it is there already (the drag went back to the scroll inside the sheet). */
    settleMs: number;
};
/** What `ev.track(...)` of a sheet's drag takes. */
export interface SheetDragHandler {
    /** The finger moved the sheet. Without it the host sends no moves at all: nothing runs in JS
     *  between the drag's start and its end. */
    onMove?(pos: SheetDragPosition): void;
    /** The sheet let the gesture go: the finger lifted (it settles — `target`, `settleMs`), or the
     *  gesture went back to the scroll inside the sheet (it stands on its top detent). Always called. */
    onEnd?(end: SheetDragEnd): void;
}
/** Delivered to `onDragStart`: a finger began to move the sheet. `track(...)` follows this drag to
 *  its end, as with a touch. */
export declare class SheetDragStartEvent {
    readonly type = "sheetdragstart";
    /** Where the sheet is as the drag takes it — between two detents when the finger caught it on its way. */
    readonly position: number;
    readonly clientX: number;
    readonly clientY: number;
    target: UIBottomSheet;
    constructor(position: number, clientX: number, clientY: number);
    /** Follow this drag: the sheet's moves under the finger, and its end. */
    track(handler: SheetDragHandler): void;
}
/**
 * A bottom sheet: a `UIWidget` pinned to the bottom edge. By default it is **content-sized** —
 * as tall as what's inside (capped at the screen), one position, drag down to dismiss (the
 * action-sheet shape). Call `detents()` for the multi-position map-app model instead: snap
 * positions the user drags between on native hosts. Ships as a widget node on the wire (no new
 * node type — docs/bottom-sheet-plan.md): hosts without sheet support show a static bottom panel.
 *
 * With detents, content lays out at the HIGHEST detent's size; lower detents show the top
 * slice. The scrim, `bindShow` / `onDismiss`, `onOpen` / `onClose` all come from the modal
 * machinery; the drag below the lowest detent is the sheet's third dismissal gesture, routed like
 * the scrim tap. The host hears whether a drag may dismiss (`sheetDismissible`):
 * `dismissible(false)`, or a bound sheet with no `onDismiss`, resists instead.
 *
 * ```ts
 * const actions = UIBottomSheet(rows).style({ bgColor: "#1c1c1e", borderRadius: 16 })   // content-sized, show()
 *
 * const card = UIBottomSheet(place).bindShow(() => data.value.pick != null).onDismiss(on.unpick)   // the data's
 *
 * const mapSheet = UIBottomSheet(results).style({ bgColor: "#1c1c1e", borderRadius: 16 })
 *   .detents([0.3, 0.6, 1]).dismissible(false)                                            // persistent: show() once placed
 *   .onDetent(i => map.setPadding(...))
 * ```
 */
export interface UIBottomSheet extends UIWidget {
    /** Snap positions as fractions of screen height, ascending. Also sizes the sheet: its box is
     *  the last (highest) detent; set this before `show()`. Without a `detents()` call the sheet
     *  is CONTENT-SIZED instead — one position, as tall as its children (up to the screen). */
    detents(list: number[]): this;
    /** Snap to a detent (animated). Clamped to the detents range; fires `onDetent`. */
    setDetent(index: number): void;
    /** Current detent index. */
    readonly detent: number;
    /** Fires on every settle: a finger snap on native hosts, or a `setDetent()` call. */
    onDetent(callback: (index: number) => void): this;
    /** A finger began to move the sheet — past the touch slop, or as the list inside it reached its
     *  top and gave the gesture over; a touch that only scrolls that list, or taps, is not one.
     *  `ev.track({ onMove, onEnd })` follows the drag: move what goes with the sheet in `onMove`, and
     *  in `onEnd` `animateTo()` the `target` over `settleMs` — the sheet's own settle is the
     *  host's and is not reported frame by frame, nor is a `setDetent()` / `show()` / `hide()`. One
     *  finger can give several drags: the gesture goes back to the list at the top detent (`onEnd`)
     *  and returns (`onDragStart` again). Native hosts and Web Lite.
     *
     *  ```ts
     *  sheet.onDragStart(ev => {
     *    search.blur()
     *    ev.track({
     *      onMove: ({ position }) => bar.style({ opacity: 1 - position }),
     *      onEnd: ({ target, settleMs }) => bar.animateTo({ opacity: 1 - target, duration: settleMs }),
     *    })
     *  })
     *  ```
     */
    onDragStart(callback: (ev: SheetDragStartEvent) => void): this;
    /** Bind the shown state, as on `UIModal`: a function of the data (`bindShow(() =>
     *  data.value.pick != null)`) or a signal. */
    bindShow(value: UIModalShow): this;
    /** Slide in to the current detent. While already shown: to the front of the other widgets, where
     *  it stands (no slide, no `onOpen`). Bound: as on `UIModal`. */
    show(): void;
    /** Slide out, fade the scrim. No-op while hidden. */
    hide(): void;
    /** The user asked to close — a scrim tap, the back press, a drag below the lowest detent. The
     *  one hook for all three; a bound sheet needs it to be dismissible at all (it resists the drag
     *  otherwise). When the callback leaves the sheet open, it slides back to its detent. */
    onDismiss(callback: () => void): this;
    /** Called when the sheet opens. */
    onOpen(callback: () => void): this;
    /** Called when the sheet starts closing — `"hidden"` by a dismissal, `hide()` or the data;
     *  `"freed"` when it went with its screen (the element is dead then). */
    onClose(callback: (reason: UIModalCloseReason) => void): this;
    /** `dismissible(false)`: scrim taps, the back button and dragging below the lowest detent no
     *  longer close the sheet (a drag collapses to the lowest detent instead). The back press of a
     *  sheet with a scrim is kept; of one without (`overlayColor: null`, the persistent map sheet) it
     *  goes on to what is under it — the screen, the router. Default `true`. */
    dismissible(enabled: boolean): this;
}
export declare class BottomSheetElement extends ModalElement {
    _detents: number[];
    _detent: number;
    readonly _detentListeners: ((index: number) => void)[];
    readonly _dragListeners: ((ev: SheetDragStartEvent) => void)[];
    /** The handlers the listeners of the drag in flight gave to `ev.track`. */
    _dragTracks: SheetDragHandler[];
    constructor(style: UIBottomSheetStyle, children: UINodeChild[] | ChildrenFn);
    _syncDismissible(): void;
    detents(list: number[]): this;
    get detent(): number;
    setDetent(index: number): void;
    onDetent(callback: (index: number) => void): this;
    onDragStart(callback: (ev: SheetDragStartEvent) => void): this;
}
/** Create a bottom sheet (see {@link UIBottomSheet}) — content-sized by default; call
 *  `.detents([...])` for snap positions. Same argument forms as `UIColumn`. */
export declare function UIBottomSheet(...children: UIChildArg[]): UIBottomSheet;
export declare function UIBottomSheet(children: UINodeChild[] | ChildrenFn): UIBottomSheet;
