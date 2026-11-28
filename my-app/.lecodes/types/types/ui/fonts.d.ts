type FontOptions = {
    weight?: number;
    style?: "normal" | "italic";
};
/** Register a font face from a URL at runtime under `fontFamily`; resolves once it's ready to
 *  use in styles. For registry/project fonts prefer the compile-time `font()` macro — this is the
 *  dynamic escape hatch. */
export declare function registerFont(fontFamily: string, url: string, options?: FontOptions): Promise<void>;
/** The macro's registration call (a bundle global, like `__rpc`). `url` is either a full URL (a
 *  project / vendored entry) or a cdn base ending in "." — the format is appended here: the host's
 *  for the UI tree, always ttf for 2D text. */
export declare function __registerFont(family: string, url: string, weight: number, italic: boolean): void;
export {};
