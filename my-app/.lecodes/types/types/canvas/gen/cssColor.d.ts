/** A color: straight float32 RGBA, 0..1. */
export interface CssRgba {
    r: number;
    g: number;
    b: number;
    a: number;
}
/** The named colors as 0xRRGGBBAA: the 148 CSS Color 4 names, transparent and clear (= transparent). */
export declare const CSS_COLOR_NAMES: Readonly<Record<string, number>>;
/** A CSS color → straight float32 RGBA, or null when `input` is not a color. */
export declare const parseCssColor: (input: string) => CssRgba | null;
/** A float channel → a byte, as the header's toByte: float32, clamp (NaN → 0), round half up (0.5 → 128). */
export declare const cssToByte: (v: number) => number;
/** 0xRRGGBBAA (unsigned). */
export declare const cssRgba8: (c: CssRgba) => number;
/** '#rrggbbaa', lower-case. */
export declare const cssHex8: (c: CssRgba) => string;
