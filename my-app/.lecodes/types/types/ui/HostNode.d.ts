import { type SurfaceTouchStartEvent } from "../runtime/touch";
import { Element, type AnimateStyle, type Classes, type ElementStyle, type Style } from "./UINode";
export interface HostNodeElement<S extends ElementStyle = ElementStyle> {
    /** Style: `.style({...})` merges (chainable); `el.style.key = v` writes one prop, a `() => v`
     *  value binds it to signals — the box's styles and the ones the contract lists. */
    get style(): Style<this, S>;
    /** Style-class proxy (`el.class.checked = true`, `el.class({ … })`) — see {@link Classes}. */
    get class(): Classes<this>;
    /** Tween to the target style (`duration`, `easing`, …); returns the Animation. */
    animateTo: AnimateStyle<this, S>;
    /** Tween from the given style to the current one (entrance animations). */
    animateFrom: AnimateStyle<this, S>;
}
/** The element of a plugin's host node — the base of the generated `<Name>Node`. An app builds the
 *  generated class (`new TabBarNode({ items })`), styles it with `.style()` like any element and
 *  listens with its `onX`; the subclass's statics `NAME` (the kind) and `measure` (the contract's
 *  flag) are read at construction. */
export declare class HostNodeElement<S extends ElementStyle = ElementStyle> extends Element<"hostnode"> {
    constructor();
    /** A finger came down on the node, at once — before the host's control tells a tap from a drag.
     *  `ev.track({ onMove, onEnd, onCancel })` follows that finger; the moves cross into JS only when
     *  `onMove` is given. The control keeps its own gestures: the track watches, it takes nothing
     *  from it (no `claim`). `trackGesture(node, …)` works on it. */
    onTouchStart(callback: (ev: SurfaceTouchStartEvent<this>) => void): this;
    /** Write the prop `name` as its wire text (the generated setter's encoding); `null` clears it. */
    protected _prop(name: string, value: string | null): void;
    /** One method call on the host's instance: its result, or the host's rejection. `since` = the
     *  method's `@since`: a host whose half is older refuses it here, before the half is asked. */
    protected _call(method: string, args: any[], since?: number): Promise<any>;
    /** Listen to the instance's event `event` (a generated `onX`): the payload as the host sent it. */
    protected _on(event: string, callback: (payload?: any) => void): void;
}
