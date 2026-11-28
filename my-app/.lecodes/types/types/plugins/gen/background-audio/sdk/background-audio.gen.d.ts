import { ServiceChannel } from "../../../../plugin";
import type { BackgroundAudioEvents, BackgroundAudioParams, Status, Track } from "../contract";
/** What the halves register under. */
export declare const NAME = "backgroundAudio";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Play a record; the one that played is let go. Resolves once the half took it — what becomes
 *  of it is the `state` event ("loading", then "playing" or "failed"). */
export declare const play: (service: ServiceChannel<BackgroundAudioEvents>, track: Track) => Promise<void>;
/** Not playing is not an error. */
export declare const pause: (service: ServiceChannel<BackgroundAudioEvents>) => Promise<void>;
/** Go on after a pause; after "ended", from the start. Nothing without a record. */
export declare const resume: (service: ServiceChannel<BackgroundAudioEvents>) => Promise<void>;
/** Seconds from the start, clamped to the record. Before the length is known: where it starts. */
export declare const seek: (service: ServiceChannel<BackgroundAudioEvents>, position: number) => Promise<void>;
/** Let the record go: nothing plays, the system's player is gone, the state is "idle". */
export declare const stop: (service: ServiceChannel<BackgroundAudioEvents>) => Promise<void>;
/** Everything at once, as it is now: for an app that comes back from the background. */
export declare const status: (service: ServiceChannel<BackgroundAudioEvents>) => Promise<Status>;
/** A method of the contract. */
export type Method = "play" | "pause" | "resume" | "seek" | "stop" | "status";
/** Whether this host has the service "backgroundAudio" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "backgroundAudio" with the wire's methods as its own. */
export declare class BackgroundAudioBase extends ServiceChannel<BackgroundAudioEvents> {
    constructor(params?: BackgroundAudioParams);
    /** Play a record; the one that played is let go. Resolves once the half took it — what becomes
     *  of it is the `state` event ("loading", then "playing" or "failed"). */
    play(track: Track): Promise<void>;
    /** Not playing is not an error. */
    pause(): Promise<void>;
    /** Go on after a pause; after "ended", from the start. Nothing without a record. */
    resume(): Promise<void>;
    /** Seconds from the start, clamped to the record. Before the length is known: where it starts. */
    seek(position: number): Promise<void>;
    /** Let the record go: nothing plays, the system's player is gone, the state is "idle". */
    stop(): Promise<void>;
    /** Everything at once, as it is now: for an app that comes back from the background. */
    status(): Promise<Status>;
}
export type BackgroundAudio = BackgroundAudioBase & {
    /** Whether this host registered the service "backgroundAudio". */
    readonly supported: boolean;
    /** Whether the host's half has `method`: false on a host whose half is older than it. */
    supports(method: Method): boolean;
};
export declare const BackgroundAudio: BackgroundAudio;
