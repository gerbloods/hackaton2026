import { type ElementStyle, type DrawableStyle, type TextStyle, type Color, type BaseStyle, type UIElementBase } from "./UINode";
type InputStyle = {
    placeholder?: string;
    placeholderColor?: Color;
    /**
     * Keyboard hint, NOT a validator — `number` does not block pasted letters; validate in your own
     * onChange. The phone-pad value is `phone` (LeCodes has no `tel`).
     *
     * `date` / `time` are PICKER kinds, not keyboards: the host opens its native picker in the
     * keyboard slot (iOS wheels / browser calendar) and free typing is disabled. `value` is always
     * canonical — `YYYY-MM-DD` for `date`, `HH:MM` (24h) for `time` — while the field displays a
     * localized string; set/compare values in the canonical form only.
     */
    type?: "text" | "password" | "search" | "phone" | "email" | "number" | "decimal" | "url" | "date" | "time";
    /**
     * What the layout does while the keyboard is up (decided by the FOCUSED input). `true` (default):
     * the layout viewport shrinks to the area above the keyboard — one relayout. `false`: the keyboard
     * overlays the UI with NO layout recalculation — for chat composers that manage their own inset
     * (pair with `app.keyboardHeight` / the app `"keyboard"` event) and full-screen canvases where a
     * reflow is worse than overlap.
     */
    keyboardShrink?: boolean;
    /**
     * Whether a tap on a non-interactive area dismisses the keyboard while THIS input is focused
     * (like `keyboardShrink`, the policy of the focused input). `true` (default): tapping dead
     * space blurs — but a tap on a button or another input NEVER dismisses; the control acts and
     * focus stays. `false`: taps never dismiss — the chat-composer policy. `blur()`, the return
     * key (per `enterKey`), and the platform's own gestures (iOS drag-down over the keyboard)
     * still work in both modes. Scrolling never dismisses the keyboard on any setting.
     */
    keyboardDismiss?: boolean;
    /**
     * Takes the focus when its screen opens — the keyboard is up from the first moment. For a
     * screen made for typing: a composer, a chat, a search, a one-field form; not the first field
     * of a long form. Once per input (a screen shown again does not take the keyboard back); one
     * per screen. The SDK's own behaviour over `focus()`: a design tool shows the screen as it opens.
     */
    autofocus?: boolean;
    /** Hard cap on the text length — enforced by the host while typing/pasting. */
    maxLength?: number;
    /** Auto-capitalization hint; omitted = platform default. */
    autocapitalize?: "none" | "words" | "sentences" | "characters";
    /** Enable/disable the platform autocorrection & suggestions; omitted = platform default. */
    autocorrect?: boolean;
};
export type UIInputStyle = ElementStyle & DrawableStyle & TextStyle & InputStyle;
/** UIInput-only (a UITextArea's Enter is a newline, period): the return-key label. */
type SubmitStyle = {
    /**
     * Return-key label. On submit the keyboard dismisses UNLESS `enterKey` is `"next"` — then the
     * app is expected to call `otherInput.focus()` from `onSubmit`, so the keyboard never blinks.
     */
    enterKey?: "done" | "go" | "next" | "search" | "send";
};
/** A single-line text input. Keyboard/picker kind via the `type` style, return-key behavior via
 *  `enterKey` + `onSubmit`; keyboard policy on `keyboardShrink`/`keyboardDismiss`. */
export interface UIInput extends UIElementBase<UIInputStyle & SubmitStyle, DrawableStyle & BaseStyle> {
    readonly type: "input";
    /** The field's text. Writable at any time; reads return the live text (the host owns the field
     *  while the user types — IME composition, paste, the maxLength clamp, date/time canonicalization). */
    value: string;
    /** The text changed — fires on every user edit. */
    onChange(callback: (value: string) => void): UIInput;
    /** Gained focus (keyboard opens). */
    onFocus(callback: () => void): UIInput;
    /** Lost focus. */
    onBlur(callback: () => void): UIInput;
    /** The keyboard's return key was pressed. `value` is the current text. See `enterKey`. */
    onSubmit(callback: (value: string) => void): UIInput;
    /** Focus the input (opens the keyboard). */
    focus(): void;
    /** Release focus (dismisses the keyboard when this input held it). */
    blur(): void;
}
/** A multi-line text field — see the {@link UITextArea} factory for the auto-grow contract. */
export interface UITextArea extends UIElementBase<UIInputStyle, DrawableStyle & BaseStyle> {
    readonly type: "textarea";
    /** The field's text — same contract as {@link UIInput.value}. */
    value: string;
    /** The text changed — fires on every user edit. */
    onChange(callback: (value: string) => void): UITextArea;
    /** Gained focus (keyboard opens). */
    onFocus(callback: () => void): UITextArea;
    /** Lost focus. */
    onBlur(callback: () => void): UITextArea;
    /** Focus the text area (opens the keyboard). */
    focus(): void;
    /** Release focus (dismisses the keyboard when this text area held it). */
    blur(): void;
}
/** Create a single-line text input. Read/write the text via `.value`, listen with
 *  `onChange`/`onSubmit`; style keys `placeholder`, `type`, `enterKey`, … configure it. */
export declare function UIInput(): UIInput;
export declare function UIInput(style: UIInputStyle): UIInput;
/**
 * Multi-line text field. Enter is a newline (submit lives on UIInput / your own button).
 *
 * Auto-grow: with no explicit `height` the field measures its own content and grows line by
 * line — clamp the range with `minHeight` / `maxHeight` (past `maxHeight` the text scrolls
 * inside). A fixed `height` opts out and scrolls internally from the start. Chat composers are
 * the canonical use: a bare textarea in a padded pill, `maxHeight` at ~5 lines.
 */
export declare function UITextArea(): UITextArea;
export declare function UITextArea(style: UIInputStyle): UITextArea;
export {};
