import { type FetchResponse, type File } from "../runtime/fetch";
import type { Canvas } from "../canvas/Canvas";
export type Texture2DLoadOptions = {
    /** Build the full mip chain (natively, from the decoded pixels; any size): drawn smaller than its
     *  pixel size under a `linear` filter the texture samples trilinearly instead of skipping texels —
     *  zoomed-out hi-res art, a mesh scaled down. Default false: pixel art (`nearest`) never wants them,
     *  and they cost a third more memory. */
    mipmaps?: boolean;
};
export declare class Texture2D {
    /** Native texture handle. */
    readonly id: number;
    readonly width: number;
    readonly height: number;
    constructor(id: number, width: number, height: number);
    static fromCanvas(canvas: Canvas): Texture2D;
    static load(source: string | FetchResponse | File, options?: Texture2DLoadOptions): Promise<Texture2D>;
    destroy(): void;
}
