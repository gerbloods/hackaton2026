import { Texture2D } from "../g2/Texture2D";
import { File, type FetchResponse } from "../runtime/fetch";
import type { SvgSourceValue } from "../runtime/misc";
import { Recorder, Gradient, type ImageRef, type TextAlignName, type TextBaselineName, type LineJoinName, type LineCapName, type FillRuleName } from "./gen/recorder";
export { Gradient };
export type TextAlign = TextAlignName;
export type TextBaseline = TextBaselineName;
export type LineJoin = LineJoinName;
export type LineCap = LineCapName;
export type FillRule = FillRuleName;
export interface CanvasTextMetrics {
    width: number;
    ascent: number;
    descent: number;
}
export declare class Canvas extends Recorder {
    /** Brand so `Sprite`/`UIImage`/`Material` can accept a Canvas anywhere a texture source is expected. */
    readonly __canvas: true;
    width: number;
    height: number;
    /** Device-pixel multiplier (draw at 2 for crisp retina text). Applied by the backend. */
    pixelRatio: number;
    private _drawn?;
    private _tex2d?;
    private _uiBound;
    private _lastBakeLen;
    private _warnedGrowth;
    constructor(width: number, height: number, opts?: {
        pixelRatio?: number;
    });
    /** Change the surface size; takes effect on the next bake. */
    resize(width: number, height: number): this;
    /** Blit a `Bitmap` (a snapshot from `toBitmap()` or `loadImage()`) onto this canvas. All coordinates
     *  are LOGICAL — including the source sub-rect in the 9-arg form (it's scaled by the bitmap's
     *  pixelRatio here). Records a DRAW_IMAGE op, so the blit runs at bake time; the canvas keeps the
     *  Bitmap alive until `reset()` removes the op. Three browser-style forms:
     *    drawImage(bmp, dx, dy)                         — whole bitmap at its natural size
     *    drawImage(bmp, dx, dy, dw, dh)                 — whole bitmap, scaled into dw×dh
     *    drawImage(bmp, sx, sy, sw, sh, dx, dy, dw, dh) — a sub-rect of the bitmap, scaled into dw×dh */
    drawImage(img: Bitmap | ImageRef, dx: number, dy: number): this;
    drawImage(img: Bitmap | ImageRef, dx: number, dy: number, dw: number, dh: number): this;
    drawImage(img: Bitmap | ImageRef, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number): this;
    /** Decode an image source into a standalone `Bitmap` you can blit with `drawImage()` — either an
     *  `SvgSource(...)` (drawn by the core, painted by the host) or a `FetchResponse` / `File` holding
     *  already-fetched image bytes (decoded; an SVG file is detected). This is async because the web host
     *  decodes with the browser; `await` it ONCE, then `drawImage(bitmap, …)` is synchronous and the Bitmap
     *  is reusable. The returned Bitmap owns a native surface at the image's natural pixel size
     *  (`pixelRatio` 1), freed once nothing references the Bitmap (`destroy()` frees it early). Typical use:
     *    const logo = await canvas.loadImage(SvgSource(svg))   // or: await fetch(url) → the response
     *    canvas.drawImage(logo, 0, 0)                          // sync, blit as often as you like */
    loadImage(source: SvgSourceValue | FetchResponse | File): Promise<Bitmap>;
    /** Measure `text` in the current font and letterSpacing on THIS platform. The one synchronous
     *  round-trip. */
    measureText(text: string): CanvasTextMetrics;
    /** Discard the recording (and the Bitmaps its drawImage ops kept alive). */
    reset(): this;
    /** Bake and return the 2D texture (created once, then cached). */
    texture(): Texture2D;
    /** Re-rasterize and re-upload to every texture this canvas produced (call after redrawing) — the
     *  cached 2D and/or 3D texture, whichever engines this canvas was baked into. */
    update(): this;
    /** Copy the current pixels into a standalone, immutable `Bitmap` — independent of this canvas, so
     *  later drawing/`reset()` never touches it. Draw it back with `drawImage()`, export it with
     *  `toFile()`, or use it to "flatten" an ever-growing drawing so re-bakes stay O(1):
     *    const next = canvas.toBitmap()                 // bakes with the previous snapshot still alive
     *    canvas.reset(); canvas.drawImage(next, 0, 0)   // one op replaces the whole history
     *  The canvas keeps a drawn Bitmap alive while its drawImage is recorded, and the old snapshot goes
     *  on its own once reset() dropped it — no destroy() needed. */
    toBitmap(): Bitmap;
    /** Encode the current pixels to an image `File` — 'image/png' (default) or 'image/jpeg'. The File
     *  is an opaque host buffer handle (`name`/`size` only): append it to a FormData to upload, load it
     *  as a texture (`Texture2D.load(file)`), or hand it to a share/save sheet. */
    toFile(name?: string, type?: string): Promise<File>;
    /** Free the surface now instead of when the canvas is dropped (an image still showing it goes blank).
     *  The recording stays: a later bake makes a new surface. */
    destroy(): void;
}
/** Duck-type guard so consumers can accept a Canvas anywhere a texture source is expected. */
export declare const isCanvas: (v: unknown) => v is Canvas;
/** An immutable RGBA8 snapshot of a canvas, produced by `Canvas.toBitmap()` / `loadImage()`. It owns its
 *  own baked surface (a copy), so the source canvas can keep drawing or `reset()` without affecting it.
 *  Use it to stamp/blit back (`canvas.drawImage(bitmap, …)`), to export (`bitmap.toFile()`), or as a
 *  cheap "layer" you composite. Its surface is freed once nothing references the Bitmap (a canvas that
 *  drew it keeps it until `reset()`); `destroy()` frees it early. */
export declare class Bitmap {
    readonly __bitmap: true;
    /** Logical width, matching the Canvas it was captured from (pixelRatio is crispness, not size). */
    readonly width: number;
    readonly height: number;
    readonly pixelRatio: number;
    constructor(surface: Handle | number | null, width: number, height: number, pixelRatio: number);
    /** Device-pixel dimensions of the stored bitmap (`width * pixelRatio`, rounded). */
    get pixelWidth(): number;
    get pixelHeight(): number;
    /** Encode to an image `File` — 'image/png' (default) or 'image/jpeg'. See `Canvas.toFile`. */
    toFile(name?: string, type?: string): Promise<File>;
    /** Free the native surface now instead of when the bitmap is dropped. It must not be drawn or encoded
     *  afterwards (a canvas whose recording still draws it blits nothing). */
    destroy(): void;
}
/** Duck-type guard for a Bitmap (see `isCanvas`). */
export declare const isBitmap: (v: unknown) => v is Bitmap;
