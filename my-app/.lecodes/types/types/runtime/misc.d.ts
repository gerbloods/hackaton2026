import type { ColorInput } from "../core/color";
/** Show a transient toast notification. */
export declare const toast: (msg: string) => void;
/** Open `url` in the system browser / external handler (fire-and-forget, like `share`). Silent
 *  no-op on hosts without one (headless). */
export declare const openURL: (url: string) => void;
export type SvgSourceValue = {
    readonly svg: string;
    /** The source-level tint (a mask recolor under the `tintColor` style, which wins): any color, or
     *  a theme `var(--…)`. */
    tintColor: ColorInput | null;
};
/** Wrap raw SVG XML so it can be used as an image source. */
export declare const SvgSource: (svg: string) => SvgSourceValue;
/** The type of the value: what `SvgSource(xml)`, `assetIcon("lucide:bell")` and `asset("./logo.svg")`
 *  all return, and what `UIImage` / `bgImage` take — ONE name for an SVG image source, global to a
 *  project like the function (host.d.ts names it for the macros). */
export type SvgSource = SvgSourceValue;
