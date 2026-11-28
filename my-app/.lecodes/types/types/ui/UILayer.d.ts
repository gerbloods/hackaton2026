import type { UIWidget } from "./UIWidget";
/** A widget slot: a widget, or a falsy value (skipped). */
export type UIWidgetChild = UIWidget | null | undefined | false;
/** The widgets of a destination as `widgets()` takes them: a list, or a function for reactive
 *  content (re-run when a signal read inside it changes, reconciled against the shown ones). */
export type UIWidgetContent = UIWidgetChild[] | (() => UIWidgetChild[]);
/**
 * The widgets of a destination — a dialog, a sheet, a HUD: what floats over it, laid out and
 * painted in its box above everything else. Call it to set them (`screen.widgets(dialog)`, same
 * argument forms as `UIColumn`: widgets, arrays of them, or ONE function for reactive content);
 * `append` / `remove` manage them one at a time; `list` reads them. A widget shows with its
 * destination unless its style says `display: "none"`; `show()` / `hide()` flip that, and
 * `show()` puts it on top of the others — a shown one too (it comes to the front).
 *
 * ```ts
 * const home = UIScreen(content).widgets(dialog, sheet)
 * scene.widgets(hud)
 * scene.widgets(() => [hud, paused() && pauseMenu])
 * home.widgets.append(toast); home.widgets.remove(toast)
 * home.widgets.list   // [dialog, sheet] — never in `children`
 * ```
 */
export interface WidgetSet<Owner> {
    (...widgets: (UIWidgetChild | UIWidgetChild[])[]): Owner;
    (widgets: UIWidgetContent): Owner;
    /** Add widgets at the end (on top). */
    append(...widgets: UIWidgetChild[]): void;
    /** Take widgets out (they stay valid while you hold them; a dropped one is freed). */
    remove(...widgets: UIWidgetChild[]): void;
    /** The widgets, bottom to top — a snapshot read from the runtime. */
    readonly list: UIWidget[];
}
