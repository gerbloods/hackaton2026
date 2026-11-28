import type { ClickEvent } from "../runtime/touch";
import type { UIImage } from "./UIImage";
import { type BaseStyle, type DrawableStyle, type ElementStyle, type TextStyle, type UIElementBase } from "./UINode";
export type UITextStyle = ElementStyle & TextStyle & DrawableStyle;
/** A text label — or, inside another text, a run of its paragraph (drawn inline, with its own
 *  style and `onClick`; the paragraph's `lineHeight` / `textAlign` / `lineClamp` / box props rule
 *  the line, a run's are ignored). A `UIImage` among its parts is an icon in the line. */
export interface UIText extends UIElementBase<UITextStyle, DrawableStyle & BaseStyle & TextStyle> {
    readonly type: "text";
    /** The displayed string — writable at any time. A text of runs reads the strings of its runs in
     *  order (an image run adds nothing); assigning a string replaces the runs with it. */
    text: string;
    /** Fired on a completed tap / click on the text; on a run, on its own glyphs. The text becomes a
     *  touch target with its own `$pressed` / `$hovered` classes. */
    onClick(callback: (ev: ClickEvent<UIText>) => void): this;
}
/** A part of a text: a string or a number (a run with no style of its own — it takes the text's), a
 *  `UIText` (a run with its own style and `onClick`), a `UIImage` (an icon in the line: its `width` /
 *  `height`, a 1em square without them, centred on the text's middle), or falsy (skipped — a
 *  conditional part). */
export type UITextPart = string | number | UIText | UIImage | null | undefined | false;
/** A `UIText` argument: a part, or an array of parts (flattened one level). */
export type UITextPartArg = UITextPart | UITextPart[];
/** Create a text label — a string, or `() => string` for reactive text that re-renders when a
 *  signal it read changes. */
export declare function UIText(text: string | (() => string)): UIText;
/** Create a text of runs from an array of parts, or from `() => string | parts` — reactive content
 *  that re-renders when a signal it read changes (a string run at the same place is updated in
 *  place, a `UIText` run stays mounted). */
export declare function UIText(parts: UITextPart[] | (() => string | UITextPart[])): UIText;
/** Create a text of runs: each string is a run in the text's style, each `UIText` a run with its own
 *  style and `onClick`, each `UIImage` an icon in the line, drawn inline in one paragraph. Arrays
 *  flatten one level, falsy parts are skipped.
 *  `UIText("Agree to the ", UIText("terms").style({ color: theme.accent }).onClick(open), ".")` */
export declare function UIText(...parts: UITextPartArg[]): UIText;
