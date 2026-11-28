import { TouchStartEvent } from "../runtime/touch";
import { ContainerElement, type BaseStyle, type Color, type ContainerStyle, type DrawableStyle, type PaddingStyle, type PositionStyle, type UIChildArg, type UIContainerBase, type UINodeChild, type ChildrenFn } from "./UINode";
import type { Presentable } from "./presentable";
export type UIWidgetStyle = ContainerStyle & DrawableStyle & PaddingStyle & BaseStyle & PositionStyle & {
    /** Shown (`"flex"`, the default) or not: what `show()` / `hide()` write, what a state block may
     *  flip (`$open: { display: "flex" }`). */
    display?: "none" | "flex";
    /** A layer behind the widget that intercepts clicks — `"transparent"` still intercepts, `null`
     *  removes the layer. A tap on it fires `onOverlayTap`. */
    overlayColor?: Color | null;
};
/** A floating overlay that belongs to a DESTINATION, not to a box (docs/plans/widgets-plan.md): a
 *  dialog, a sheet, a HUD, a mini-player. A widget is one of the `widgets` of the place it belongs
 *  to — `UIScreen(content).widgets(dialog)`, `scene.widgets(hud)` — and is laid out and painted in
 *  the box of the outermost presented destination that contains it: absolutely positioned in that
 *  box, above everything else in it (an axis with no `top` / `bottom`, `left` / `right` of its own is
 *  centred). A widget on a tab page covers the tab bar and rides the
 *  shell's push and pop. A widget among the children of a box is an error: a floating element of
 *  a box is an absolute child, not a widget.
 *
 *  It shows with its place unless its style says `display: "none"`; `show()` / `hide()` flip that,
 *  and so does a state block (`$class: { display: "flex" }`). `UIModal` / `UIPopover` /
 *  `UIBottomSheet` build on it. */
export interface UIWidget extends UIContainerBase<UIWidgetStyle, DrawableStyle & BaseStyle & {
    overlayColor?: Color | null;
}> {
    readonly type: "widget";
    /** Show the widget: `display: "flex"`, on top of its root — it moves to the end of its
     *  destination's widgets, so a dialog opened later covers an earlier one and a HUD declared after
     *  it. On a widget already shown it brings it to the front: the same move, nothing hidden or
     *  replayed, no `onOpen` (the topmost one stays as it is). A widget that belongs nowhere goes
     *  ABOVE EVERY destination — a global loader, a dialog opened from anywhere — and stays there,
     *  hidden by `hide()`, until it is given a place. */
    show(): void;
    /** Hide the widget: `display: "none"`. It stays where it is, ready for the next `show()`. */
    hide(): void;
    /** Shown right now by its own display (`show()` ran, `hide()` hasn't, no state block hides
     *  it). True for a widget hidden WITH its page or its covered screen: that is its place's
     *  visibility, not the widget's. */
    readonly isShown: boolean;
    /** @deprecated A widget is one of the `widgets` of the place it belongs to (2026-10-07): write
     *  `UIScreen(content).widgets(widget)` / `scene.widgets(widget)` instead. This alias is
     *  `owner.widgets.append(widget)` with the widget hidden, so the `show()` that follows flips it as
     *  on any placed widget; `attachTo(null)` takes it out, and the next `show()` puts it above every
     *  destination. For the projects compiled before the change; removed with the release that
     *  recompiles them. */
    attachTo(owner: Presentable | null): this;
    /** Touch began on the widget; `ev.track(...)` takes over the rest of the gesture. */
    onTouchStart(callback: (ev: TouchStartEvent<UIWidget>) => void): this;
    /** Tap on the overlay layer (requires an `overlayColor`). */
    onOverlayTap(callback: () => void): this;
    /** Hardware/system back while the widget is shown: the press is the widget's (nothing under it
     *  hears it). */
    onBack(callback: () => void): this;
    /** @deprecated Renamed `onBack` (2026-09-26). An alias for the projects compiled before the
     *  rename; removed with the release that recompiles them. */
    onBackPressed(callback: () => void): this;
}
export declare class WidgetElement extends ContainerElement<"widget"> {
    scrollable: false;
    constructor(type: "widget", style: UIWidgetStyle, children: UINodeChild[] | ChildrenFn);
    show(): void;
    hide(): void;
    get isShown(): boolean;
    /** @deprecated see the interface */
    attachTo(owner: Presentable | null): this;
    readonly touchStartListeners: any[];
    onTouchStart(callback: any): this;
    readonly otl: (() => void)[];
    onOverlayTap(callback: () => void): this;
    private _backButtonCallback?;
    onBack(callback: any): this;
    /** @deprecated see the interface */
    onBackPressed(callback: any): this;
}
/** Create a widget (same argument forms as `UIColumn`). Give it to the destination it belongs to —
 *  `UIScreen(content).widgets(w)`, `scene.widgets(w)` — position it with absolute-style props
 *  (`top`/`left`/`bottom`/`right`), then `show()`/`hide()`. */
export declare function UIWidget(...children: UIChildArg[]): UIWidget;
export declare function UIWidget(children: UINodeChild[] | ChildrenFn): UIWidget;
