import { ServiceChannel } from "../../../../plugin";
import type { PushEvents, PushHandled, PushParams, PushPayload, PushRegistration, PushStatus } from "../contract";
/** What the halves register under. */
export declare const NAME = "push";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 2;
/** Permission + registration state. Never prompts. */
export declare const getStatus: (service: ServiceChannel<PushEvents>) => Promise<PushStatus>;
/** Ask for the permission (the first time) and register this device. Idempotent.
 *  Rejects with "denied" / "unavailable". */
export declare const register: (service: ServiceChannel<PushEvents>) => Promise<PushRegistration>;
/** Remove this device's registration.
 *  Rejects with "unavailable". */
export declare const unregister: (service: ServiceChannel<PushEvents>) => Promise<void>;
/** The notification that cold-started this world, or null. Stable across calls. */
export declare const getLaunch: (service: ServiceChannel<PushEvents>) => Promise<PushPayload | null>;
/** Which notifications the app handles itself in the foreground; the rest get the system banner.
 *  Until it is called nothing is handled.
 *  Contract version 2: an older half rejects the call — ask `supports("setMessageHandled")`. */
export declare const setMessageHandled: (service: ServiceChannel<PushEvents>, handled: PushHandled) => Promise<void>;
/** A method of the contract. */
export type Method = "getStatus" | "register" | "unregister" | "getLaunch" | "setMessageHandled";
/** Whether this host has the service "push" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "push" with the wire's methods as its own. */
export declare class PushBase extends ServiceChannel<PushEvents> {
    constructor(params?: PushParams);
    /** Permission + registration state. Never prompts. */
    getStatus(): Promise<PushStatus>;
    /** Ask for the permission (the first time) and register this device. Idempotent.
     *  Rejects with "denied" / "unavailable". */
    register(): Promise<PushRegistration>;
    /** Remove this device's registration.
     *  Rejects with "unavailable". */
    unregister(): Promise<void>;
    /** The notification that cold-started this world, or null. Stable across calls. */
    getLaunch(): Promise<PushPayload | null>;
    /** Which notifications the app handles itself in the foreground; the rest get the system banner.
     *  Until it is called nothing is handled.
     *  Contract version 2: an older half rejects the call — ask `supports("setMessageHandled")`. */
    setMessageHandled(handled: PushHandled): Promise<void>;
}
