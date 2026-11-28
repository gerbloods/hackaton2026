import type { Transition } from "./presentable";
export type ThemeValues = Record<string, string | number | null>;
/** The keys the SDK itself reads — the ROLES of a theme. An app's own keys sit beside them in the
 *  same call; kit components (`UITabs`) and the defaults of screens and text read these and nothing
 *  else, so one palette colors the app and the kit alike. A color is a string, never a number. */
export type ThemeRoles = {
    /** The background of every screen. */
    bg?: string | null;
    /** A raised surface — cards, bars, sheets. The tab bar's background (without it: `bg`). */
    surface?: string | null;
    /** Hairlines and outlines. The tab bar's top line. */
    border?: string | null;
    /** Text that names no `color` of its own. */
    text?: string | null;
    /** Secondary text and inactive controls. The tab bar's inactive tabs. */
    textMuted?: string | null;
    /** The brand / active color. The tab bar's active tab. */
    accent?: string | null;
    /** The font of text that names no `fontFamily` of its own. */
    fontFamily?: string | null;
    /** The light / dark look of what the platform draws — iOS's glass and system tab bar, Android's
     *  date / time dialogs — for elements that name no `colorScheme` of their own (`"system"`: the
     *  device's setting). Unset = each platform's default. Not a value a style reads, so the global
     *  has no static `theme.colorScheme`. */
    colorScheme?: "light" | "dark" | "system" | null;
};
/** What only the app-wide `theme()` takes: the comfort knobs (logical px) and the Router's default
 *  `replace` transition. */
export type ThemeAppKeys = {
    "comfort-top"?: number | string | null;
    "comfort-bottom"?: number | string | null;
    "comfort-left"?: number | string | null;
    "comfort-right"?: number | string | null;
    replaceTransition?: Transition | null;
};
/** What only a scope (`el.theme()`) takes: the insets of the element's own AREA, in logical px —
 *  how much of each of its edges something else covers (a bar floating over its content). Inside
 *  the scope `safe-<edge>` is this value and `comfort-<edge>` is this value PLUS the comfort knob,
 *  so a screen written for the whole display (`pb: "comfort-bottom"`) is right inside it too. `0` =
 *  the edge is not the screen's (something else already stands between them): only the knob is
 *  left. `null` gives the edge back to the scope above (the device's, at the top). */
export type ThemeScopeKeys = {
    "safe-top"?: number | null;
    "safe-bottom"?: number | null;
    "safe-left"?: number | null;
    "safe-right"?: number | null;
};
/** The `var(--key)` strings of the keys a `theme()` call defined — plain strings, so a helper's
 *  `(color = colors.accent)` parameter takes any color. */
export type ThemeAccessors<T> = {
    readonly [K in Exclude<keyof T, "replaceTransition">]: string;
};
/** App theme: callable to merge variables (`theme({...})` — re-calling re-styles the live UI, so
 *  dark mode is just a second call), with the roles as static properties (`theme.accent`,
 *  `theme["comfort-top"]`, …) for code that has no tokens module to import. */
export declare const theme: (<T extends ThemeRoles & ThemeAppKeys & Record<string, string | number | Transition | null>>(values: T & { [K in Exclude<keyof T, "replaceTransition">]: string | number | null; }) => ThemeAccessors<T>) & {
    /** The background of every screen. */
    readonly bg: "var(--bg)";
    /** A raised surface — cards, bars, sheets. */
    readonly surface: "var(--surface)";
    /** Hairlines and outlines. */
    readonly border: "var(--border)";
    /** DEFAULT text color — text without a `color` of its own follows it (unset = the host's
     *  default: white). Set it once for a light theme instead of a color on every label. */
    readonly text: "var(--text)";
    /** Secondary text and inactive controls. */
    readonly textMuted: "var(--textMuted)";
    /** The brand / active color. */
    readonly accent: "var(--accent)";
    /** DEFAULT text font — text without a `fontFamily` of its own follows it. */
    readonly fontFamily: "var(--fontFamily)";
    /** Raw comfort knobs (logical px). The bare `comfort-top` style TOKEN applies the safe-area
     *  formula — these accessors read the knob value itself, for manual composition. */
    readonly "comfort-top": "var(--comfort-top)";
    readonly "comfort-bottom": "var(--comfort-bottom)";
    readonly "comfort-left": "var(--comfort-left)";
    readonly "comfort-right": "var(--comfort-right)";
};
