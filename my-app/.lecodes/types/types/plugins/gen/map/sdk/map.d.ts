import { type NativeView } from "../../../../plugin";
import { type CameraMove, type FitOptions, type LineLayer, type LineLayerOptions, type LngLat, type MapCamera, type MapOptions, type MapPaddingValues, type MapTap, type MarkerLayer, type MarkerLayerOptions, type UserLocationOptions } from "./mapState";
export { _toGeoJson, type CameraMove, type FitOptions, type LineLayer, type LineLayerOptions, type LngLat, type MapCamera, type MapOptions, type MapPaddingValues, type MapStyle, type MapStyleName, type MapTap, type MarkerItem, type MarkerLayer, type MarkerLayerOptions, type MarkerTap, type UserLocationOptions, } from "./mapState";
export interface MapView extends NativeView {
    /** The style loaded and the map is interactive (queued calls have been replayed). */
    onReady(callback: () => void): this;
    /** A tap that hit no feature of a managed layer. */
    onTap(callback: (tap: MapTap) => void): this;
    /** The camera settled after a gesture or an animation. */
    onMove(callback: (camera: MapCamera) => void): this;
    /** The map reported a problem — a style that wouldn't load, a source it couldn't reach. Never
     *  fatal; with no handler the message goes to `console.error`, so it is never silent. */
    onError(callback: (error: {
        message: string;
    }) => void): this;
    /** A named marker layer (one GeoJSON source). If the style already declares a source with this
     *  name, its layers are used as-is and only the data is pushed; otherwise the plugin creates the
     *  source and default marker layers (colored dot, `icon`, `title` label; clusters on request). */
    markers(name: string, options?: MarkerLayerOptions): MarkerLayer;
    /** A named line layer (one GeoJSON source) — same style-first rule as `markers`. */
    line(name: string, options?: LineLayerOptions): LineLayer;
    /** Raw escape hatch: replace the data of any GeoJSON source in the style. */
    setData(source: string, geojson: object): this;
    flyTo(center: LngLat, options?: CameraMove): this;
    jumpTo(center: LngLat, options?: CameraMove): this;
    /** Fit the camera to these points (padding + the view padding respected). */
    fitPoints(points: LngLat[], options?: FitOptions): this;
    /** Content inset: the part of the view covered by your UI (`"40%"` = of the view's size).
     *  Camera operations center inside the remaining area. */
    setPadding(padding: MapPaddingValues): this;
    getCamera(): Promise<MapCamera>;
    /** Move the user puck (the map draws it; the position comes from you — `Geolocation.watch`).
     *  `null` hides it. */
    setUserLocation(lngLat: LngLat | null, options?: UserLocationOptions): this;
}
/**
 * Create a map view. `MapView.supported` reports whether this host registered a "map" view —
 * check it before offering the feature.
 */
export declare const MapView: {
    (options?: MapOptions): MapView;
    /** Whether this host registered a "map" view. */
    readonly supported: boolean;
};
