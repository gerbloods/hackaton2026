import { ViewChannel } from "../../../../plugin";
import type { ObjectFit, RtcVideoEvents, RtcVideoParams } from "../contract";
/** What the halves register under. */
export declare const NAME = "rtcVideo";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Draw another track; null = black.
 *  Rejects with "notFound". */
export declare const setTrack: (view: ViewChannel<RtcVideoEvents>, trackId: string | null) => Promise<void>;
export declare const setObjectFit: (view: ViewChannel<RtcVideoEvents>, fit: ObjectFit) => Promise<void>;
export declare const setMirror: (view: ViewChannel<RtcVideoEvents>, mirror: boolean) => Promise<void>;
/** A method of the contract. */
export type Method = "setTrack" | "setObjectFit" | "setMirror";
/** Whether this host has the view "rtcVideo" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** A view drawing one video track, local or remote. */
export declare class RtcVideoBase extends ViewChannel<RtcVideoEvents> {
    constructor(params?: RtcVideoParams);
    /** Draw another track; null = black.
     *  Rejects with "notFound". */
    setTrack(trackId: string | null): Promise<void>;
    setObjectFit(fit: ObjectFit): Promise<void>;
    setMirror(mirror: boolean): Promise<void>;
}
