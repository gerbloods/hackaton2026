import { ServiceChannel } from "../../../../plugin";
import type { GeoOptions, GeoPosition, GeolocationEvents, GeolocationParams } from "../contract";
/** What the halves register under. */
export declare const NAME = "geolocation";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** One fix.
 *  Needs the "location" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "unavailable" / "timeout". */
export declare const getCurrent: (service: ServiceChannel<GeolocationEvents>, options?: GeoOptions) => Promise<GeoPosition>;
/** Start the session's watch; resolves once it is live (the provider started).
 *  A second call while watching resolves at once and keeps the first call's options.
 *  Needs the "location" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "unavailable". */
export declare const startWatch: (service: ServiceChannel<GeolocationEvents>, options?: GeoOptions) => Promise<void>;
export declare const stopWatch: (service: ServiceChannel<GeolocationEvents>) => Promise<void>;
/** A method of the contract. */
export type Method = "getCurrent" | "startWatch" | "stopWatch";
/** Whether this host has the service "geolocation" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "geolocation" with the wire's methods as its own. */
export declare class GeolocationBase extends ServiceChannel<GeolocationEvents> {
    constructor(params?: GeolocationParams);
    /** One fix.
     *  Needs the "location" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "unavailable" / "timeout". */
    getCurrent(options?: GeoOptions): Promise<GeoPosition>;
    /** Start the session's watch; resolves once it is live (the provider started).
     *  A second call while watching resolves at once and keeps the first call's options.
     *  Needs the "location" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "unavailable". */
    startWatch(options?: GeoOptions): Promise<void>;
    stopWatch(): Promise<void>;
}
