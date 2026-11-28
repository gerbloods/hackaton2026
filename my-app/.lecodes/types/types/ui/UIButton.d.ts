import type { ClickEvent as ClickEventType, TouchStartEvent as TouchStartEventType, LongPressEvent as LongPressEventType, MouseEnterEvent as MouseEnterEventType } from "../runtime/touch";
import { type ElementStyle, type ContainerStyle, type DrawableStyle, type TextStyle, type UIChildArg, type UIContainerBase, type UINodeChild, type ChildrenFn, type BaseStyle, type Color } from "./UINode";
export type UIButtonStyle = ElementStyle & DrawableStyle & ContainerStyle & TextStyle & {
    rippleColor?: Color | "default";
};
/** A tappable container — row + centered children by default. Press feedback via the `$pressed`
 *  class block or `rippleColor`. */
export interface UIButton extends UIContainerBase<UIButtonStyle, DrawableStyle & BaseStyle> {
    readonly type: "button";
    /** Fired on a completed tap/click. */
    onClick(callback: (ev: ClickEventType<UIButton>) => void): this;
    /** Fired when a touch begins; `ev.track(...)` takes over the rest of the gesture (dragging). */
    onTouchStart(callback: (ev: TouchStartEventType<UIButton>) => void): this;
    /** Fired when a finger is held on the button past the long-press threshold. The event can
     *  `ev.track(...)` the rest of the gesture (like `onTouchStart`), so a hold can flow straight into
     *  dragging the element. A handled long-press suppresses the click that would follow the release. */
    onLongPress(callback: (ev: LongPressEventType<UIButton>) => void): this;
    /** Fired when a mouse cursor (no button) enters the button — desktop / web; touch never fires it.
     *  There is no leave event: `ev.track({ onMove, onEnd, onCancel })` follows the hover to its
     *  end. The visual state is the reserved `$hovered` class (cascades like `$pressed`). */
    onMouseEnter(callback: (ev: MouseEnterEventType<UIButton>) => void): this;
    /** Is a finger currently down on the button? */
    readonly isPressed: boolean;
    /** Is a mouse cursor currently over the button (the topmost interactive node under it)? */
    readonly isHovered: boolean;
}
/** Create a button (row + centered by default — the icon+label shape). Same argument forms as
 *  `UIColumn`; attach behavior with `.onClick(...)`. */
export declare function UIButton(...children: UIChildArg[]): UIButton;
export declare function UIButton(children: UINodeChild[] | ChildrenFn): UIButton;
