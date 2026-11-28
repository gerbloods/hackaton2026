import { ViewChannel, type File } from "../../../../plugin";
import type { CameraEvents, CameraParams, Facing } from "../contract";
/** What the halves register under. */
export declare const NAME = "camera";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Capture a still frame as a JPEG.
 *  Rejects with "failed". */
export declare const takePhoto: (view: ViewChannel<CameraEvents>) => Promise<File>;
/** Switch the camera while the preview is live. */
export declare const setFacingMode: (view: ViewChannel<CameraEvents>, mode: Facing) => Promise<void>;
/** A method of the contract. */
export type Method = "takePhoto" | "setFacingMode";
/** Whether this host has the view "camera" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The view "camera" with the wire's methods as its own. */
export declare class CameraViewBase extends ViewChannel<CameraEvents> {
    constructor(params?: CameraParams);
    /** Capture a still frame as a JPEG.
     *  Rejects with "failed". */
    takePhoto(): Promise<File>;
    /** Switch the camera while the preview is live. */
    setFacingMode(mode: Facing): Promise<void>;
}
