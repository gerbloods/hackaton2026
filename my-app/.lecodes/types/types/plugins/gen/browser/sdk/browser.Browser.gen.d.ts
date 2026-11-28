import { ServiceChannel } from "../../../../plugin";
import type { BrowserEvents, BrowserOpenOptions, BrowserParams, BrowserResult } from "../contract";
/** What the halves register under. */
export declare const NAME = "browser";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Show `url` in the system's in-app browser sheet. Resolves when the sheet is dismissed — with
 *  the callback URL when the platform intercepted one. One sheet at a time.
 *  Rejects with "busy" / "invalid". */
export declare const show: (service: ServiceChannel<BrowserEvents>, url: string, options?: BrowserOpenOptions) => Promise<BrowserResult>;
/** Dismiss the sheet; a no-op without one. */
export declare const dismiss: (service: ServiceChannel<BrowserEvents>) => Promise<void>;
/** A method of the contract. */
export type Method = "show" | "dismiss";
/** Whether this host has the service "browser" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "browser" with the wire's methods as its own. */
export declare class BrowserBase extends ServiceChannel<BrowserEvents> {
    constructor(params?: BrowserParams);
    /** Show `url` in the system's in-app browser sheet. Resolves when the sheet is dismissed — with
     *  the callback URL when the platform intercepted one. One sheet at a time.
     *  Rejects with "busy" / "invalid". */
    show(url: string, options?: BrowserOpenOptions): Promise<BrowserResult>;
    /** Dismiss the sheet; a no-op without one. */
    dismiss(): Promise<void>;
}
