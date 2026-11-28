/** The keys whose value IS a color — every color property with its aliases: normalize the value
 *  to '#rrggbbaa'. Pass-throughs: null / undefined (a reset), any string containing "var(" (the
 *  core resolves theme vars), rippleColor's "default" (a core keyword). */
export declare const COLOR_KEYS: ReadonlySet<string>;
/** The shorthands that expand into a color property. A color is only ONE of their value forms:
 *  never normalize the value whole — "2px solid red", a gradient or an image path go to the core
 *  raw (its shorthand parsers read the colors inside with the same grammar), a number on
 *  `border*` is a WIDTH; only a number / color array on `background` is a color. */
export declare const COLOR_SHORTHAND_KEYS: ReadonlySet<string>;
