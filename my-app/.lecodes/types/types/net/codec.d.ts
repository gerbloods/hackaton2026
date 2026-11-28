export type FieldKind = 0 | 1 | 2;
export type Field = {
    key: string;
    kind: FieldKind;
    len: number;
    step: boolean;
};
export type Layout = {
    fields: Field[];
    floats: number;
    bools: number;
    bytes: number;
    sig: string;
};
export declare const makeLayout: (defaults: Record<string, unknown>, what: string, discrete?: readonly string[]) => Layout;
/** A fresh state object shaped like the defaults (arrays copied, never shared). */
export declare const cloneDefaults: <T extends object>(defaults: T) => T;
/** Copy the layout's fields from `from` into `into` (array elements copied in place; unknown keys
 *  ignored — a JSON spawn state or a partial `setInput`). */
export declare const assignState: (layout: Layout, into: any, from: any) => void;
export declare const packInto: (view: DataView, offset: number, layout: Layout, s: any) => number;
export declare const unpackFrom: (view: DataView, offset: number, layout: Layout, into: any) => number;
/** `out = a + (b − a) · t` for the numeric fields; booleans and the discrete ones take `b`'s. */
export declare const lerpState: (layout: Layout, a: any, b: any, t: number, out: any) => void;
/** FNV-1a over a string → 8 hex chars. Enough to tell two bundles' schemas apart. */
export declare const hashString: (s: string) => string;
