import { type FetchResponse, type File } from "../runtime/fetch";
import type { Canvas } from "../canvas/Canvas";
/** `Texture.load` options. */
export type TextureLoadOptions = {
    /** `true` (default): colour, stored sRGB. `false`: data (normal map, mask, heightmap) — kept linear. */
    srgb?: boolean;
    /** Ignore `Texture.maxSize` for this texture (a lightmap page, a lookup table). */
    fullSize?: boolean;
};
export declare class Texture {
    static _maxSize: number;
    /** Engine-wide cap on texture size (a "texture quality" setting), 0 = none. A KTX2 wider or
     *  taller than this loses its top mip levels on load (nothing resampled, less memory and
     *  bandwidth), a glTF PNG/JPEG is downsampled. Reaches textures loaded AFTER it is set — a loaded
     *  level keeps its textures — so set it up front (`SceneOptions.maxTextureSize`, or before the
     *  level loads) and apply a menu change on the next level load. Lightmap pages are exempt
     *  (`TextureLoadOptions.fullSize`). A host may pin it (desktop `CREATOR_TEXTURE_MAX_SIZE`). */
    static _anisotropy: number;
    /** Engine-wide anisotropic filtering, 1 (off) … 16 (default 2; `SceneOptions.anisotropy` sets it up
     *  front). A sampler is baked when its texture is bound, so like `maxSize` this reaches textures
     *  loaded AFTER it — set it before the level loads. Measured on a lightmapped interior at 720p:
     *  4× costs ~20 % of the frame over 1× on an integrated GPU. A host may pin it. */
    static get anisotropy(): number;
    static set anisotropy(level: number);
    static get maxSize(): number;
    static set maxSize(size: number);
    readonly width: number;
    readonly height: number;
    /** Horizontal wrap mode (U). */
    wrapS: number;
    /** Vertical wrap mode (V). */
    wrapT: number;
    constructor(width: number, height: number, id: Handle | number);
    static fromCanvas(canvas: Canvas): Texture;
    /** A texture from raw pixels: `channels` (1–4, default 4) UBYTE per pixel, row-major, `width ×
     *  height × channels` bytes; `srgb` (default true for colour) picks the sRGB internal format —
     *  pass false for data (a heightmap, a mask). No mips. Throws on a host without the call. */
    static fromPixels(width: number, height: number, data: Uint8Array, opts?: {
        channels?: 1 | 2 | 3 | 4;
        srgb?: boolean;
    }): Texture;
    /** Re-upload a rectangle of a `fromPixels` texture (same channel count). */
    update(x: number, y: number, width: number, height: number, data: Uint8Array): void;
    /** Decode an image (PNG / JPG, or a KTX2 the core transcodes) into a texture. `srgb` (default
     *  true) says the bytes are COLOUR, stored sRGB so the GPU linearises them on sample; pass
     *  `false` for DATA — a normal map, a mask, a heightmap — which must come back as stored (a
     *  flat normal read through sRGB bends by ~35°). A KTX2 decides by its own header. Image
     *  textures get a mip chain (trilinear) on hosts that build one. */
    static load(source: string | FetchResponse | File, options?: TextureLoadOptions): Promise<Texture>;
}
