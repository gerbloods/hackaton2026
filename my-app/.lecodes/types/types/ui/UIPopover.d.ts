import { ModalElement, type UIModal, type UIModalStyle } from "./UIModal";
import { type BoundingClientRect, type ChildrenFn, type UIChildArg, type UINodeChild } from "./UINode";
export type UIPopoverStyle = UIModalStyle;
/** What a popover can anchor to: any element (it reads `getBoundingClientRect()`), or a raw
 *  `{x, y}` point — a long-press context menu anchors to the touch position. */
export type UIPopoverAnchor = {
    getBoundingClientRect(): BoundingClientRect | null;
} | {
    x: number;
    y: number;
};
/**
 * An anchored menu: a `UIModal` whose scrim is transparent (invisible but still intercepting —
 * an outside tap dismisses, and nothing underneath can scroll while it's open) and whose
 * position comes from the anchor passed to `show(anchor)`: below the anchor's left edge,
 * flipped above when there's no room, clamped into the viewport. Position is computed once per
 * show — anchored popovers don't follow their anchor. Backs dropdowns, context menus, and
 * tooltips; create it **once** at module scope and reuse it.
 */
export interface UIPopover extends UIModal {
    /** Position next to `anchor` (an element or an `{x, y}` point), put the popover where the
     *  anchor is — the anchor's screen, page or surface content, found through the tree, so the
     *  menu lands where it was opened and goes with it — and play the entrance transition. A
     *  popover with no anchor and no parent goes to the app layer; without an anchor it shows
     *  wherever its own style puts it. */
    show(anchor?: UIPopoverAnchor): void;
}
export declare class PopoverElement extends ModalElement {
    private _anchorRect?;
    private _placedLeft?;
    private _placedTop?;
    constructor(style: UIPopoverStyle, children: UINodeChild[] | ChildrenFn);
    show(anchor?: UIPopoverAnchor): void;
    private _place;
}
/** Create an anchored popover (see {@link UIPopover}) — create once at module scope, then
 *  `show(anchor)` next to an element or `{x, y}` point. Same argument forms as `UIColumn`. */
export declare function UIPopover(...children: UIChildArg[]): UIPopover;
export declare function UIPopover(children: UINodeChild[] | ChildrenFn): UIPopover;
