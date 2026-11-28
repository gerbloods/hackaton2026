import { ViewChannel, type Json } from "../../../../plugin";
import type { LngLat, MapCamera, MapCameraMove, MapEvents, MapFitOptions, MapLayerKind, MapLayerOptions, MapPadding, MapParams, MapUserLocationOptions } from "../contract";
/** What the halves register under. */
export declare const NAME = "map";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Make sure the GeoJSON source `source` exists. A source the style declares is used as is (its
 *  layers draw, only data flows); otherwise the half creates it with the default layers of `kind`.
 *  Rejects with "notReady". */
export declare const ensureLayer: (view: ViewChannel<MapEvents>, source: string, kind: MapLayerKind, options?: MapLayerOptions) => Promise<void>;
export declare const removeLayer: (view: ViewChannel<MapEvents>, source: string) => Promise<void>;
/** Replace the data of a GeoJSON source: a Feature or a FeatureCollection.
 *  Rejects with "notReady". */
export declare const setData: (view: ViewChannel<MapEvents>, source: string, geojson: Json) => Promise<void>;
export declare const flyTo: (view: ViewChannel<MapEvents>, center: LngLat, options?: MapCameraMove) => Promise<void>;
export declare const jumpTo: (view: ViewChannel<MapEvents>, center: LngLat, options?: MapCameraMove) => Promise<void>;
/** Fit the camera to the points.
 *  Rejects with "noPoints". */
export declare const fitPoints: (view: ViewChannel<MapEvents>, points: LngLat[], options?: MapFitOptions) => Promise<void>;
/** The part of the view covered by the app's UI; camera moves center inside the rest. */
export declare const setPadding: (view: ViewChannel<MapEvents>, padding: MapPadding) => Promise<void>;
/** Rejects with "notReady". */
export declare const getCamera: (view: ViewChannel<MapEvents>) => Promise<MapCamera>;
/** Move the user puck; null hides it. */
export declare const setUserLocation: (view: ViewChannel<MapEvents>, lngLat: LngLat | null, options?: MapUserLocationOptions) => Promise<void>;
/** A method of the contract. */
export type Method = "ensureLayer" | "removeLayer" | "setData" | "flyTo" | "jumpTo" | "fitPoints" | "setPadding" | "getCamera" | "setUserLocation";
/** Whether this host has the view "map" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The view "map" with the wire's methods as its own. */
export declare class MapViewBase extends ViewChannel<MapEvents> {
    constructor(params?: MapParams);
    /** Make sure the GeoJSON source `source` exists. A source the style declares is used as is (its
     *  layers draw, only data flows); otherwise the half creates it with the default layers of `kind`.
     *  Rejects with "notReady". */
    ensureLayer(source: string, kind: MapLayerKind, options?: MapLayerOptions): Promise<void>;
    removeLayer(source: string): Promise<void>;
    /** Replace the data of a GeoJSON source: a Feature or a FeatureCollection.
     *  Rejects with "notReady". */
    setData(source: string, geojson: Json): Promise<void>;
    flyTo(center: LngLat, options?: MapCameraMove): Promise<void>;
    jumpTo(center: LngLat, options?: MapCameraMove): Promise<void>;
    /** Fit the camera to the points.
     *  Rejects with "noPoints". */
    fitPoints(points: LngLat[], options?: MapFitOptions): Promise<void>;
    /** The part of the view covered by the app's UI; camera moves center inside the rest. */
    setPadding(padding: MapPadding): Promise<void>;
    /** Rejects with "notReady". */
    getCamera(): Promise<MapCamera>;
    /** Move the user puck; null hides it. */
    setUserLocation(lngLat: LngLat | null, options?: MapUserLocationOptions): Promise<void>;
}
