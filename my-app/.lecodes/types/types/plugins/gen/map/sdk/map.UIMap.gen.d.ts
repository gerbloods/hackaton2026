import { HostNodeElement, type ElementStyle, type Json, type Listener } from "../../../../plugin";
import type { LngLat, MapCamera, MapCameraMove, MapEvents, MapFitOptions, MapLayerKind, MapLayerOptions, MapPadding, MapProps, MapUserLocationOptions } from "../contract";
/** What the halves register under: the node's kind. */
export declare const NAME = "map";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** The node's styles: its box's, and the ones its host reads (the contract's `styles`). */
export type UIMapNodeStyle = ElementStyle;
/** The map as a node of the layout: a box in a screen, sized by its styles, drawn by the host's map
 *  view; the holder paints the box (radius, border, shadow) over it. */
export declare class UIMapNode extends HostNodeElement<UIMapNodeStyle> {
    /** What the halves register under: the node's kind. */
    static readonly NAME = "map";
    /** The contract's version. */
    static readonly VERSION = 1;
    /** The node is sized by its styles: the host is never asked to measure it. */
    static readonly measure = false;
    /** Whether this host registered the node "map". Read at run time, on every access. */
    static get supported(): boolean;
    /** What the app set last, prop by prop: what a getter answers (nothing is read from the host). */
    private readonly _values;
    /** The props are set in the contract's order: one that names others (a selection among
     *  items) is declared after them. */
    constructor(props?: Partial<MapProps>);
    /** A style URL the map fetches itself. (`style` is the element's `.style()`: the View's param
     *  `style`, renamed.) */
    get styleUrl(): string | undefined;
    set styleUrl(value: string | undefined);
    /** A style as JSON text; wins over `styleUrl`. It has no base url: every url INSIDE it (sources,
     *  sprite, glyphs) must be absolute. */
    get styleJson(): string | undefined;
    set styleJson(value: string | undefined);
    get center(): LngLat | undefined;
    set center(value: LngLat | undefined);
    /** Default 12 with a center, when the map is made. */
    get zoom(): number | undefined;
    set zoom(value: number | undefined);
    get minZoom(): number | undefined;
    set minZoom(value: number | undefined);
    get maxZoom(): number | undefined;
    set maxZoom(value: number | undefined);
    /** Degrees clockwise from north. */
    get bearing(): number | undefined;
    set bearing(value: number | undefined);
    /** Degrees from the vertical. */
    get pitch(): number | undefined;
    set pitch(value: number | undefined);
    /** The two-finger rotate gesture. Default true. */
    get rotate(): boolean | undefined;
    set rotate(value: boolean | undefined);
    /** The two-finger tilt gesture. Default false. */
    get tilt(): boolean | undefined;
    set tilt(value: boolean | undefined);
    /** The style loaded and the map takes calls. Fires again after every style reload. */
    onReady(callback: Listener<MapEvents, "ready">): this;
    onTap(callback: Listener<MapEvents, "tap">): this;
    /** The camera settled after a gesture or an animation. */
    onMoveEnd(callback: Listener<MapEvents, "moveEnd">): this;
    /** A problem that is never fatal: a style that would not load, a source out of reach. */
    onError(callback: Listener<MapEvents, "error">): this;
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
