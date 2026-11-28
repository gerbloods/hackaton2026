export type ColorInput = string | number | readonly [number, number, number] | readonly [number, number, number, number];
export declare const Color: {
    /** [r,g,b] in 0..1 — for the 2D engine's float color setters. */
    toRgb01(c: ColorInput): [number, number, number];
    /** [r,g,b,a] in 0..1. */
    toRgba01(c: ColorInput): [number, number, number, number];
    /** 0xRRGGBB packed int — for the 3D engine's color uniforms / skybox. */
    toPackedRgb(c: ColorInput): number;
    /** 0xRRGGBBAA packed int (unsigned). */
    toPackedRgba(c: ColorInput): number;
    /** '#rrggbbaa' (lower-case, always eight digits) — the UI wire form and the 3D material color. */
    toHexString(c: ColorInput): string;
    /** [r,g,b,a] in 0..1, or `null` when `c` is not a color — the non-throwing probe. */
    tryParse(c: unknown): [number, number, number, number] | null;
};
