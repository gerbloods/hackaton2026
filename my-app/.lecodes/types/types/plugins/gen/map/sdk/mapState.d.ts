import { type FetchResponse } from "../../../../plugin";
import type { LngLat, MapCamera, MapCameraMove, MapFitOptions, MapMethods, MapPadding, MapParams, MapTap as WireTap, MapUserLocationOptions } from "../contract";
export type { LngLat, MapCamera };
export type CameraMove = MapCameraMove;
export type FitOptions = MapFitOptions;
export type MapPaddingValues = MapPadding;
export type UserLocationOptions = MapUserLocationOptions;
/** The ready-made styles a map falls back on — [OpenFreeMap](https://openfreemap.org): OSM data,
 *  no key, no registration, no request limits, commercial use allowed, and the whole stack is
 *  open-source if you'd rather self-host. `liberty` is the default. Credit them (and OSM) in your
 *  app: "© OpenFreeMap © OpenMapTiles, data from OpenStreetMap". A public free instance is a
 *  donation-funded service with no SLA — for a product with real traffic, run your own tiles and
 *  pass that style's URL instead. */
export type MapStyleName = "liberty" | "bright" | "positron" | "dark" | "fiord";
/**
 * Where the map's style comes from:
 *
 * - a **name** — `"liberty"` (the default), `"positron"`, … see {@link MapStyleName}: a ready-made
 *   style on a free public tile server, so `MapView()` alone already draws a world map;
 * - a **URL** — `"https://tiles.example.com/styles/city/style.json"`, the map fetches it;
 * - a **bundled style** — `asset("./map/style.json")`: the file ships inside the app and the
 *   wrapper hands its text to the map, so the style itself needs no server (tiles, sprites and
 *   glyphs are still fetched from whatever urls it names);
 * - an **already-read file** — a `FetchResponse` from `fetchLocal("style.json")` or
 *   `await fetch(url)` (a style downloaded once and cached in `files`);
 * - the **style object** itself — the natural way to substitute a tile-server address at runtime:
 *   `{ ...style, sources: { openmaptiles: { type: "vector", url: `${server}/data/v3.json` } } }`.
 *
 * Whichever form: **every url INSIDE the style (`sources[].url`, `sprite`, `glyphs`) must be
 * absolute.** maplibre-native, unlike maplibre-gl-js, resolves no relative ones — a style with
 * them loads to an empty basemap (your layers still draw). A tileserver-gl instance emits
 * relative urls until its `publicUrl` is configured.
 */
export type MapStyle = MapStyleName | (string & {}) | FetchResponse | object;
export interface MapOptions extends Omit<MapParams, "style" | "styleJson"> {
    /** The MapLibre style: a ready-made name (`"liberty"` — the default, `"positron"`, …), a URL,
     *  a style bundled with the app (`asset("./style.json")`), an already-read file
     *  (`fetchLocal("style.json")`, `await fetch(url)`) or the style object itself — see
     *  {@link MapStyle}. */
    style?: MapStyle;
}
/** A tap on the map itself — not on a feature of a managed layer. */
export interface MapTap {
    lngLat: LngLat;
    /** View-space point, px. */
    point: [number, number];
}
/** One marker. `id` comes back in `onTap`; `icon` names an image of the style's sprite; `color` /
 *  `title` feed the default layers; extra keys become feature properties. */
export interface MarkerItem {
    id: string | number;
    lngLat: LngLat;
    icon?: string;
    color?: string;
    title?: string;
    [property: string]: any;
}
export interface MarkerTap {
    id: string | number;
    lngLat: LngLat;
    /** Every property of the tapped feature (the item's keys, `id` and `lngLat` excluded). */
    properties: Record<string, any>;
}
export interface MarkerLayerOptions {
    /** Group nearby markers into clusters (a cluster tap zooms in). Default false. */
    cluster?: boolean;
    /** Cluster radius, px (default 50). */
    clusterRadius?: number;
    /** Zoom at which clusters stop forming (default: maxZoom − 1). */
    clusterMaxZoom?: number;
}
export interface LineLayerOptions {
    color?: string;
    /** Px (default 4). */
    width?: number;
    /** 0–1 (default 1). */
    opacity?: number;
}
export interface MarkerLayer {
    readonly name: string;
    /** Replace the layer's markers. */
    set(items: MarkerItem[]): this;
    clear(): this;
    /** A marker (or any feature of this layer's source) was tapped. */
    onTap(callback: (marker: MarkerTap) => void): this;
}
export interface LineLayer {
    readonly name: string;
    /** Replace the line with these vertices. */
    set(coordinates: LngLat[]): this;
    clear(): this;
}
/** What a surface of the map sends: one call of the contract's MapMethods over its channel (the
 *  View's `_call`, the node's). */
export type MapWire = (method: string, args: unknown[]) => Promise<any>;
/** The wire's calls the wrapper sends without waiting for an answer: what a queue entry replays. */
type SendMethod = "ensureLayer" | "setData" | "flyTo" | "jumpTo" | "fitPoints" | "setPadding" | "setUserLocation";
type SendArgs<M extends SendMethod> = Parameters<MapMethods[M]>;
/** One map's app-side state: what the app put on it, the queue until `ready`, the listeners. The
 *  wrapper feeds it its surface's events (`hostReady`, `hostTap`, `hostMove`, `hostError`). */
export declare class MapState {
    private _ready;
    private _queue;
    private readonly _layers;
    /** Style-lifetime state, re-applied on every `ready` (see STATEFUL). */
    private readonly _specs;
    private readonly _data;
    private _padding?;
    private _user?;
    private readonly _readyCallbacks;
    private readonly _tapCallbacks;
    private readonly _moveCallbacks;
    private readonly _errorCallbacks;
    private readonly _what;
    private readonly _wire;
    /** `what` names the surface in messages (`MapView`, `UIMapNode`). */
    constructor(what: string, wire: MapWire);
    onReady(callback: () => void): void;
    onTap(callback: (tap: MapTap) => void): void;
    onMove(callback: (camera: MapCamera) => void): void;
    onError(callback: (error: {
        message: string;
    }) => void): void;
    markers(name: string, options: MarkerLayerOptions): MarkerLayer;
    line(name: string, options: LineLayerOptions): LineLayer;
    setData(source: string, geojson: object): void;
    setPadding(padding: MapPaddingValues): void;
    setUserLocation(lngLat: LngLat | null, options: UserLocationOptions): void;
    /** Queue until `ready`, then straight through. Rejections are logged, never thrown: a
     *  fire-and-forget camera / data call has no caller to reject to. */
    send<M extends SendMethod>(method: M, args: SendArgs<M>): void;
    /** The node's style is being replaced: what the app sends waits for the new style's `ready`
     *  (which re-applies the style's state, as after any style load). */
    styleChanged(): void;
    /** A style load — the first one or a reload — starts from a style that knows nothing about the
     *  app's layers, so re-apply them all, then whatever else waited in the queue. Without this a
     *  second `ready` (a host that loads its default style before the app's, a style swap) leaves a
     *  correct-looking map with no data on it. */
    hostReady(): void;
    hostMove(camera: MapCamera): void;
    hostError(error: {
        message: string;
    }): void;
    hostTap(tap: WireTap): void;
    private _layer;
}
