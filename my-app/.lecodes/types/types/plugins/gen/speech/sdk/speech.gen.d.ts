import { ServiceChannel } from "../../../../plugin";
import type { SpeechEvents, SpeechOptions, SpeechParams } from "../contract";
/** What the halves register under. */
export declare const NAME = "speech";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Start listening. One listening per session: a second start rejects "busy". "unavailable":
 *  no recognizer on this device, or none for the language / on the device.
 *  Needs the "speech" and "microphone" permissions: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "busy" / "unavailable" / "failed". */
export declare const start: (service: ServiceChannel<SpeechEvents>, options?: SpeechOptions) => Promise<void>;
/** Stop listening and finish: the final result of what was heard, then `end`. Not listening is
 *  not an error. */
export declare const stop: (service: ServiceChannel<SpeechEvents>) => Promise<void>;
/** Stop and drop what was heard: `end`, no result. */
export declare const abort: (service: ServiceChannel<SpeechEvents>) => Promise<void>;
/** The languages this host recognizes, BCP-47; empty when the host cannot say (the web). */
export declare const supportedLanguages: (service: ServiceChannel<SpeechEvents>) => Promise<string[]>;
/** A method of the contract. */
export type Method = "start" | "stop" | "abort" | "supportedLanguages";
/** Whether this host has the service "speech" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "speech" with the wire's methods as its own. */
export declare class SpeechBase extends ServiceChannel<SpeechEvents> {
    constructor(params?: SpeechParams);
    /** Start listening. One listening per session: a second start rejects "busy". "unavailable":
     *  no recognizer on this device, or none for the language / on the device.
     *  Needs the "speech" and "microphone" permissions: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "busy" / "unavailable" / "failed". */
    start(options?: SpeechOptions): Promise<void>;
    /** Stop listening and finish: the final result of what was heard, then `end`. Not listening is
     *  not an error. */
    stop(): Promise<void>;
    /** Stop and drop what was heard: `end`, no result. */
    abort(): Promise<void>;
    /** The languages this host recognizes, BCP-47; empty when the host cannot say (the web). */
    supportedLanguages(): Promise<string[]>;
}
