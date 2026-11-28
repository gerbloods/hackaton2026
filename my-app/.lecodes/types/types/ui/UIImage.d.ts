import type { CacheMode, FetchResponse } from "../runtime/fetch";
import type { SvgSourceValue as SvgSource } from "../runtime/misc";
import type { File } from "../runtime/fetch";
import { Canvas } from "../canvas/Canvas";
import type { Scene2D } from "../g2/Scene2D";
import type { ClickEvent } from "../runtime/touch";
import { type Color, type ElementStyle, type UIElementBase } from "./UINode";
export type UIImageStyle = ElementStyle & {
    borderRadius?: number;
    objectFit?: "cover" | "contain" | "fill";
    tintColor?: Color;
};
/** A baked Canvas surface as an image source. The UI backend resolves it to a UI texture. */
export type CanvasImageSource = {
    canvasSurface: number;
};
/** A live 2D scene as an image source: the host draws the scene into the node's box every frame
 *  (the scene's camera, projected into the box). No intrinsic size — give the node a width and
 *  height. */
export type Scene2DImageSource = {
    scene2d: number;
};
/** Accepted image sources. A Canvas is baked to a surface marker on assign; a Scene2D becomes a
 *  live-scene marker. */
export type ImageSource = string | FetchResponse | File | SvgSource | Canvas | Scene2D;
/** The stored/resolved image source (a Canvas is resolved to a surface marker, a Scene2D to a
 *  live-scene marker). */
export type ResolvedImageSource = string | FetchResponse | File | SvgSource | CanvasImageSource | Scene2DImageSource;
/** An image element. Sources: URL / `asset(...)`, fetch response / File, an SVG source
 *  (`assetIcon`), a live Canvas (`canvas.update()` refreshes the node in place), or a live Scene2D
 *  (drawn into the box every frame — a minimap). Inside a `UIText` it is an icon in the line (a run
 *  of the paragraph, sized by its `width` / `height`, a 1em square without them). */
export interface UIImage extends UIElementBase<UIImageStyle> {
    readonly type: "image";
    /** The image source — writable to swap the picture in place. */
    get src(): ResolvedImageSource;
    set src(value: ImageSource);
    /** Render only a sub-rectangle of the source texture (texture pixels) — the atlas/spritesheet
     *  primitive: crop once, then swap the rect per frame for sprite animation. The rect's w/h
     *  become the node's intrinsic size and override `objectFit` — the cropped frame fills the box. */
    setSourceRect(x: number, y: number, w: number, h: number): this;
    /** Keep the picture of a url source on the device, so it shows without a network — the modes of
     *  `fetch` ({@link CacheMode}): `"force-cache"` for a picture that never changes under its
     *  address (shown from the copy, no request), `"fallback"` for one that may (the network first,
     *  the copy when it is not reached). It holds for the sources set later too. One copy per
     *  address, shared with `fetch` and `preloadImage`. Other sources (an `asset`, a file, a canvas)
     *  are already on the device. */
    cache(mode: CacheMode): this;
    /** A picture to show in the box until the one of `src` is there — the small copy a list already
     *  showed, under the full photo of the page behind it: `UIImage(photo.src).preview(photo.thumb)`.
     *  It is drawn as the picture itself would be (the same `objectFit`, corners, tint) and gives way
     *  the moment that one can be drawn; a preview already in the host's memory (shown before,
     *  `preloadImage`) is there on the first frame. It never sizes the element — give the image a
     *  width and height, or an `aspectRatio` — and it is kept on the device in the image's own
     *  `cache` mode. A preview that cannot be loaded is no preview: the box stays as its style has
     *  it, and nothing is reported. It stays for the sources set later, so set the two together when
     *  the picture changes; `null` takes it away. */
    preview(src: string | FetchResponse | File | null): this;
    /** Called when the picture of `src` is there to draw, with its own size in pixels (an SVG's: its
     *  document's size) — once per source: again after `src` is written. A picture already in the
     *  host's memory is reported as well, right after the element is shown. A Canvas and a Scene2D
     *  are live sources with nothing to load: neither this nor `onError` is called for them.
     *
     *  ```ts
     *  UIImage(photo).style({ width: "100%" }).onLoad(({ width, height }) => ratio.value = width / height)
     *  ```
     *
     *  A host loads a picture when it first lays the element out or draws it. */
    onLoad(callback: (size: {
        width: number;
        height: number;
    }) => void): this;
    /** Called when the picture of `src` will not be there: the address was not reached, or what came
     *  is not a picture. Once per source, as `onLoad`. The element stays as its style has it (its
     *  `bgColor`), the `preview` if it has one — show what stands for the picture here:
     *
     *  ```ts
     *  const failed = signal(false)
     *  UIImage(url).style({ display: () => failed.value ? "none" : "flex" }).onError(() => failed.value = true)
     *  ``` */
    onError(callback: (error: Error) => void): this;
    /** Fired on a completed tap / click on the image; inside a text, on the icon in the line. The
     *  image becomes a touch target with its own `$pressed` / `$hovered` classes. */
    onClick(callback: (ev: ClickEvent<UIImage>) => void): this;
}
/** Create an image element from a source (see {@link ImageSource}). */
export declare function UIImage(src: ImageSource): UIImage;
/** Load an image ahead of the element that shows it, so the element draws it at once instead of
 *  an empty box filling in later — a first screen kept behind the launch screen until its
 *  pictures are there (`app.splash`), the next slide of a story:
 *
 *  ```ts
 *  app.splash.hold()
 *  const rows = await loadHome()
 *  await Promise.allSettled(rows.slice(0, 6).map((row) => preloadImage(row.photo, { width: 160, height: 160 })))
 *  app.splash.hide()
 *  ```
 *
 *  It is the same load a `UIImage` of that address makes — one request, whichever of the two asks
 *  first, and the image stays in the host's memory for the elements that come later. `width` ×
 *  `height` is the box the image will be shown in (logical px): with it the picture is decoded for
 *  that box too, and the element shows it on its first frame; without it only the file is brought,
 *  and the element still decodes it (no network by then). `cache` keeps the file on the device as
 *  well ({@link CacheMode}, as `UIImage(...).cache(...)`) — the pictures an app needs without a
 *  network are brought this way:
 *
 *  ```ts
 *  for (const place of places) preloadImage(place.photo, { cache: "force-cache" }).catch(() => {})
 *  ```
 *
 *  Rejects when the image cannot be loaded or decoded. Resolves at once on a host that has no
 *  preloading — nothing to wait for there. */
export declare function preloadImage(url: string, options?: {
    width?: number;
    height?: number;
    cache?: CacheMode;
}): Promise<void>;
