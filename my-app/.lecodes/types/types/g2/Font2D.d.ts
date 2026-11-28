import { type FetchResponse, type File } from "../runtime/fetch";
export type Font2DOptions = {
    /** For a registered family: the face's weight (default 400; the nearest registered one is used). */
    weight?: number;
    /** For a registered family: the italic face (default false). */
    italic?: boolean;
};
export declare class Font2D {
    /** Native font handle. */
    readonly id: number;
    private _key?;
    /** A registered family name (what `font("inter")` compiles to, e.g. "Inter") picks the ttf of
     *  (weight ?? 400, italic); anything else is a URL / asset path / response / File fetched as is
     *  (`asset('./fonts/Brand.ttf')`). Cached per resolved URL: a family loads once. */
    static load(source: string | FetchResponse | File, options?: Font2DOptions): Promise<Font2D>;
    /** Free the native font (and its atlas) — for every holder of this cached font; a later load
     *  parses it again. Texts still using it stop drawing. */
    destroy(): void;
}
