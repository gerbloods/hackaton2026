import { type UIWidget, type UIWidgetStyle, WidgetElement } from "./UIWidget";
import { type BaseStyle, type ChildrenFn, type Color, type DrawableStyle, type UIChildArg, type UINodeChild } from "./UINode";
import { type Signal } from "../core/signals";
export type UIModalStyle = UIWidgetStyle;
/**
 * The modal's hidden pose: `show()` animates from it, `hide()` animates to it. `duration` (ms)
 * applies to both directions.
 */
export type UIModalTransition = DrawableStyle & BaseStyle & {
    overlayColor?: Color | null;
    duration?: number;
};
/** What `bindShow()` takes: a function of the data, or a signal the modal also writes (`false` on
 *  a dismissal, `show()` / `hide()` set it). */
export type UIModalShow = (() => boolean) | Signal<boolean>;
/**
 * A dialog: a `UIWidget` with the modal boilerplate built in. Comes with a scrim
 * (`overlayColor: "rgba(0, 0, 0, 0.5)"` unless overridden), is HIDDEN until shown, animates on
 * every show / hide (a 200 ms fade by default — swap the pose via `transition()`; the runtime
 * plays it as tracks that never touch the style).
 *
 * Centred by default: an axis with no position of its own is centred in the screen, so a dialog is
 * `.style({ left: 24, right: 24 })` and nothing vertical. Set `top` / `bottom` only to move it off
 * the centre on purpose — a `top: "40%"` pins the top edge, it does not centre.
 *
 * One state, shown or not, driven one of two ways:
 * - `show()` / `hide()` from code — an action sheet opened by a button;
 * - `bindShow(…)`: a function of the data (`bindShow(() => data.value.confirm)` — the data is the
 *   truth, `show()` / `hide()` are refused) or a `Signal<boolean>` the modal reads AND writes.
 *
 * A dismissal — the scrim tap, the back press, a sheet dragged below its lowest detent — is ONE
 * request, `onDismiss`. By default it hides an unbound modal and writes `false` into a bound
 * signal; a bound function has nowhere to write, so a modal bound to one without `onDismiss`
 * cannot be dismissed (a forced choice — the same as `dismissible(false)`; the back press of one
 * that may not be dismissed is kept behind a scrim and goes on without one). `display` is not a
 * modal's switch (a bound display died on the first dismissal, which wrote a static
 * `display: "none"` over the binding — the dialog never opened again). Deprecated, for the
 * transition period a `.style({ display })` is still accepted, with a warning: a function becomes
 * `bindShow(() => fn() !== "none")`, a value a show() / hide(); it will throw again.
 */
export interface UIModal extends UIWidget {
    /**
     * Bind the shown state. A function: the modal follows the data, and `show()` / `hide()` are
     * errors — flip the data (`onDismiss` is where a dismissal goes). A signal: read and written —
     * a dismissal sets it `false`, `show()` / `hide()` set it.
     *
     * ```ts
     * UIModal(...).bindShow(() => data.value.confirm).onDismiss(on.cancel)   // the data is the truth
     * UIModal(...).bindShow(confirmOpen)                                       // a Signal<boolean>
     * ```
     */
    bindShow(value: UIModalShow): this;
    /** Show and play the entrance transition. While already shown: to the front of the other widgets
     *  of its place, nothing replayed, no `onOpen` (bound or not). Hidden and bound to a signal: writes
     *  `true` into it; bound to a function: an error (flip the data). */
    show(): void;
    /** Play the exit transition, then hide. No-op while hidden. Bound: as `show()`. */
    hide(): void;
    /**
     * Replace the show/hide animation. `hidden` is the off-screen pose — `show()` animates from
     * it, `hide()` animates to it. Default `{ opacity: 0, duration: 200 }` (a fade); the pose
     * replaces it wholesale, so a slide without a fade is just the slide. The scrim keeps its own
     * fade unless the pose sets `overlayColor` itself.
     *
     * ```ts
     * sheet.transition({ transform: "translateY(480px)", duration: 250 })   // bottom sheet
     * ```
     */
    transition(hidden: UIModalTransition): this;
    /** The user asked to close: a scrim tap, the back press, a sheet dragged below its lowest
     *  detent. Replaces the default (hide, or `false` into the signal): the callback decides —
     *  usually the action that flips the data the modal is bound to. */
    onDismiss(callback: () => void): this;
    /** Called when the modal is shown — whoever showed it. */
    onOpen(callback: () => void): this;
    /** Called when the modal starts hiding — whoever hid it: `"hidden"` by hide(), a dismissal or the
     *  data; `"freed"` when the modal went with its screen or layer (the element is dead then: it
     *  cannot be shown again — release what the modal held). */
    onClose(callback: (reason: UIModalCloseReason) => void): this;
    /** `dismissible(false)`: the dismissal gestures are off — the scrim tap does nothing, a sheet
     *  resists below its lowest detent (a forced choice, the persistent map sheet). The back press: a
     *  modal with a scrim keeps it (nothing happens — a mandatory dialog is not escaped by back); one
     *  without (`overlayColor: null`) lets it go on to the screen, the pager, the router under it, as
     *  if it were not there. An `onBack` of its own takes it either way. Default `true`. */
    dismissible(enabled: boolean): this;
}
/** Why a modal's onClose fired: hidden by someone, or freed with its screen / layer. */
export type UIModalCloseReason = "hidden" | "freed";
export declare class ModalElement extends WidgetElement {
    _dismissible: boolean;
    _transition: UIModalTransition;
    readonly _openListeners: (() => void)[];
    readonly _closeListeners: ((reason: UIModalCloseReason) => void)[];
    readonly _dismissListeners: (() => void)[];
    private _poseObj?;
    private _poseKey;
    constructor(style: UIModalStyle, children: UINodeChild[] | ChildrenFn);
    private _bindDisplay;
    transition(hidden: UIModalTransition): this;
    bindShow(value: UIModalShow): this;
    /** Shown already: to the front (`_raise`) — a bound one too, the data said shown and the call
     *  asks only for the order. Hidden: a show, the binding's way. */
    show(): void;
    hide(): void;
    _setOpen(open: boolean): void;
    onDismiss(callback: () => void): this;
    onOpen(callback: () => void): this;
    onClose(callback: (reason: UIModalCloseReason) => void): this;
    dismissible(enabled: boolean): this;
}
/** Create a modal dialog (see {@link UIModal}): give it to its screen (`.widgets(dialog)`) and
 *  `show()` it from a tap, bind it to the data with `bindShow(() => …)`, or `show()` a parentless
 *  one from anywhere. Same argument forms as `UIColumn`. */
export declare function UIModal(...children: UIChildArg[]): UIModal;
export declare function UIModal(children: UINodeChild[] | ChildrenFn): UIModal;
