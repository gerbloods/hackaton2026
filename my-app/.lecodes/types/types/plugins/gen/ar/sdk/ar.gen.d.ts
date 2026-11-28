import { ServiceChannel, type Entity, type EventReaders, type File } from "../../../../plugin";
import type { AREvents, ARParams, HitResult, HitTarget, ImageTarget, Pose, QRTarget, StartOptions } from "../contract";
/** What the halves register under. */
export declare const NAME = "ar";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 2;
/** The events whose payload holds a File: read before a listener sees it. */
export declare const READERS: EventReaders;
/** Start tracking; resolves at the first frame. A second start rejects "busy".
 *  Needs the "camera" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "busy" / "unavailable" / "failed". */
export declare const start: (service: ServiceChannel<AREvents>, options?: StartOptions) => Promise<void>;
/** Stop tracking: the camera is released, the scene's projection and background cleared. Not
 *  running is not an error. */
export declare const stop: (service: ServiceChannel<AREvents>) => Promise<void>;
/** Replace the set of image targets of a RUNNING session without restarting it (the tracking, the
 *  planes and the anchors stay); an image no longer in the set stops driving its entity (its
 *  `image` event says `tracked: false` once if it was tracked). Before `start`, the images are
 *  `StartOptions.images`.
 *  Rejects with "notRunning" / "failed". */
export declare const setImages: (service: ServiceChannel<AREvents>, images: ImageTarget[]) => Promise<void>;
/** The twin of `setImages` for QR codes: replace the set of QR targets of a RUNNING session
 *  without restarting it; a code no longer in the set stops driving its entity (`tracked: false`
 *  once if it was tracked). Before `start`, the codes are `StartOptions.codes`. A half that tracks
 *  no codes (the plain-camera web arm) rejects "failed".
 *  Contract version 2: an older half rejects the call — ask `supports("setCodes")`.
 *  Rejects with "notRunning" / "failed". */
export declare const setCodes: (service: ServiceChannel<AREvents>, codes: QRTarget[]) => Promise<void>;
/** What is under a point of the scene's view — in its touches' space (a scene touch's `clientX` /
 *  `clientY`: the units of the gl facade's viewport) — nearest first. Empty when nothing is, or on
 *  a host without surfaces (the web).
 *  Rejects with "notRunning". */
export declare const hitTest: (service: ServiceChannel<AREvents>, x: number, y: number, target?: HitTarget) => Promise<HitResult[]>;
/** Pin `entity` to `pose`: the host's anchor drives its matrix from now on (and keeps it true
 *  as the world map refines).
 *  Rejects with "notRunning". */
export declare const anchor: (service: ServiceChannel<AREvents>, entity: Entity, pose: Pose) => Promise<void>;
/** Stop driving `entity` (its matrix stays where it was). */
export declare const release: (service: ServiceChannel<AREvents>, entity: Entity) => Promise<void>;
/** The latest camera frame as a JPEG (the raw image, not the composite — that is
 *  `Scene.capture()`).
 *  Rejects with "notRunning" / "failed". */
export declare const captureFrame: (service: ServiceChannel<AREvents>) => Promise<File>;
/** A method of the contract. */
export type Method = "start" | "stop" | "setImages" | "setCodes" | "hitTest" | "anchor" | "release" | "captureFrame";
/** Whether this host has the service "ar" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "ar" with the wire's methods as its own. */
export declare class ARBase extends ServiceChannel<AREvents> {
    constructor(params?: ARParams);
    /** Start tracking; resolves at the first frame. A second start rejects "busy".
     *  Needs the "camera" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "busy" / "unavailable" / "failed". */
    start(options?: StartOptions): Promise<void>;
    /** Stop tracking: the camera is released, the scene's projection and background cleared. Not
     *  running is not an error. */
    stop(): Promise<void>;
    /** Replace the set of image targets of a RUNNING session without restarting it (the tracking, the
     *  planes and the anchors stay); an image no longer in the set stops driving its entity (its
     *  `image` event says `tracked: false` once if it was tracked). Before `start`, the images are
     *  `StartOptions.images`.
     *  Rejects with "notRunning" / "failed". */
    setImages(images: ImageTarget[]): Promise<void>;
    /** The twin of `setImages` for QR codes: replace the set of QR targets of a RUNNING session
     *  without restarting it; a code no longer in the set stops driving its entity (`tracked: false`
     *  once if it was tracked). Before `start`, the codes are `StartOptions.codes`. A half that tracks
     *  no codes (the plain-camera web arm) rejects "failed".
     *  Contract version 2: an older half rejects the call — ask `supports("setCodes")`.
     *  Rejects with "notRunning" / "failed". */
    setCodes(codes: QRTarget[]): Promise<void>;
    /** What is under a point of the scene's view — in its touches' space (a scene touch's `clientX` /
     *  `clientY`: the units of the gl facade's viewport) — nearest first. Empty when nothing is, or on
     *  a host without surfaces (the web).
     *  Rejects with "notRunning". */
    hitTest(x: number, y: number, target?: HitTarget): Promise<HitResult[]>;
    /** Pin `entity` to `pose`: the host's anchor drives its matrix from now on (and keeps it true
     *  as the world map refines).
     *  Rejects with "notRunning". */
    anchor(entity: Entity, pose: Pose): Promise<void>;
    /** Stop driving `entity` (its matrix stays where it was). */
    release(entity: Entity): Promise<void>;
    /** The latest camera frame as a JPEG (the raw image, not the composite — that is
     *  `Scene.capture()`).
     *  Rejects with "notRunning" / "failed". */
    captureFrame(): Promise<File>;
}
