import type { GeoOptions, GeoPosition } from "../contract";
export type { GeoOptions, GeoPosition };
/** A live `Geolocation.watch()` subscription — `stop()` it when the screen goes away. */
export interface GeoWatch {
    stop(): void;
}
/**
 * The device position. `Geolocation.supported` reports whether this host registered the
 * service — check it before offering location features.
 */
export declare const Geolocation: {
    /** Whether this host registered a "geolocation" service. */
    readonly supported: boolean;
    /** One position fix. Prompts for permission on first use; rejects on denial ("denied"), no
     *  provider ("unavailable"), or `options.timeout` elapsing ("timeout"). */
    getCurrent(options?: GeoOptions): Promise<GeoPosition>;
    /** Continuous updates. Resolves once watching (permission granted + provider started) — so a
     *  denial is a rejection, never a silently dead callback. One host watch serves every
     *  subscriber; the options of the watch that starts it win. Always `stop()` when done. */
    watch(callback: (position: GeoPosition) => void, options?: GeoOptions): Promise<GeoWatch>;
};
