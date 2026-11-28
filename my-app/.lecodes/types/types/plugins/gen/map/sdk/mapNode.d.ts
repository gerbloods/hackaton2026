import type { HostNodeElement } from "../../../../plugin";
import { type UIMapNodeStyle } from "./map.UIMap.gen";
import { type CameraMove, type FitOptions, type LineLayer, type LineLayerOptions, type LngLat, type MapCamera, type MapOptions, type MapPaddingValues, type MapStyle, type MapTap, type MarkerLayer, type MarkerLayerOptions, type UserLocationOptions } from "./mapState";
export type { UIMapNodeStyle };
/**
 * The map as a node of the layout:
 *
 * ```ts
 * const map = UIMapNode({ center: [56.2415, 58.0105], zoom: 14 })
 *   .style({ height: 240, borderRadius: 16 })
 * map.markers("office").set([{ id: "office", lngLat: [56.2415, 58.0105], title: "Our office" }])
 * UIScreen(UIText("Visit us"), map, UIText("Lenina 1, Perm"))
 * ```
 *
 * A box like any element: size it with its styles (a `height`, or `flexGrow` in a column); it
 * measures nothing itself. Its corners follow `borderRadius` (the node clips: `overflow: "hidden"`
 * is its default style). Everything else is `MapView`'s: the layers, the camera calls, the events,
 * the queue until `onReady`. Branch on `UIMapNode.supported`: where it is `false` (the web player,
 * desktop, headless runs, a build without the `map` plugin) the node is an empty box.
 */
export interface UIMapNode extends HostNodeElement<UIMapNodeStyle> {
    /** The style — a ready-made name, a URL, a bundled `asset()`, a read file or the style object
     *  ({@link MapStyle}). Writing another one reloads it: `onReady` fires again once it has loaded
     *  (the layers, their data, the padding and the user's dot come back on their own); the calls
     *  made meanwhile wait for it. Writing the same one does nothing. */
    mapStyle: MapStyle;
    /** The camera's center, `[lng, lat]` — writing it moves the camera there at once (the zoom and
     *  the rest stay). Reads what was written last: the camera itself is `onMove` / `getCamera()`. */
    center: LngLat | undefined;
    /** The zoom (default 12 with a center) — writing it zooms at once, the center kept. The props
     *  written in one tick (`center`, `zoom`, `bearing`, `pitch`) are one jump. */
    zoom: number | undefined;
    minZoom: number | undefined;
    maxZoom: number | undefined;
    /** Degrees clockwise from north. */
    bearing: number | undefined;
    /** Degrees from the vertical. */
    pitch: number | undefined;
    /** The two-finger rotate gesture. Default true. */
    rotate: boolean | undefined;
    /** The two-finger tilt gesture. Default false. */
    tilt: boolean | undefined;
    /** The style loaded and the map is interactive (queued calls have been replayed); again after
     *  every style reload. */
    onReady(callback: () => void): this;
    /** A tap that hit no feature of a managed layer. */
    onTap(callback: (tap: MapTap) => void): this;
    /** The camera settled after a gesture or an animation. */
    onMove(callback: (camera: MapCamera) => void): this;
    /** The map reported a problem — a style that wouldn't load, a source it couldn't reach. Never
     *  fatal; with no handler the message goes to `console.error`. */
    onError(callback: (error: {
        message: string;
    }) => void): this;
    /** A named marker layer — see `MapView.markers`. */
    markers(name: string, options?: MarkerLayerOptions): MarkerLayer;
    /** A named line layer — see `MapView.line`. */
    line(name: string, options?: LineLayerOptions): LineLayer;
    /** Raw escape hatch: replace the data of any GeoJSON source in the style. */
    setData(source: string, geojson: object): this;
    flyTo(center: LngLat, options?: CameraMove): this;
    jumpTo(center: LngLat, options?: CameraMove): this;
    /** Fit the camera to these points (padding + the view padding respected). */
    fitPoints(points: LngLat[], options?: FitOptions): this;
    /** Content inset: the part of the map covered by your UI (`"40%"` = of the node's size). Camera
     *  operations center inside the remaining area. */
    setPadding(padding: MapPaddingValues): this;
    getCamera(): Promise<MapCamera>;
    /** Move the user puck (the position comes from you — `Geolocation.watch`); `null` hides it. */
    setUserLocation(lngLat: LngLat | null, options?: UserLocationOptions): this;
}
/**
 * Create a map node — see {@link UIMapNode}. The options are `MapView`'s: the style (default
 * `"liberty"`), the first view (`center`, `zoom`, `bearing`, `pitch`), the zoom range and the
 * gestures. Default style `overflow: "hidden"`.
 */
export declare const UIMapNode: {
    (options?: MapOptions): UIMapNode;
    /** Does this host draw the map node (iOS, Android and Web Lite with the `map` plugin)? Read at run
     *  time, on every access. */
    readonly supported: boolean;
};
