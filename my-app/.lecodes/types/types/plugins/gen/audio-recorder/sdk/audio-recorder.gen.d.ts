import { ServiceChannel } from "../../../../plugin";
import type { AudioRecorderEvents, AudioRecorderParams, RecordOptions, Recording } from "../contract";
/** What the halves register under. */
export declare const NAME = "audioRecorder";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Start recording. One recording per session: a second start rejects "busy".
 *  Needs the "microphone" permission: the host asks before the call, "denied" when refused.
 *  Rejects with "denied" / "busy" / "failed". */
export declare const start: (service: ServiceChannel<AudioRecorderEvents>, options?: RecordOptions) => Promise<void>;
/** Pause: the events stop, the duration does not grow. Rejects "notRecording" before a start
 *  or after the recording ended.
 *  Rejects with "notRecording" / "failed". */
export declare const pause: (service: ServiceChannel<AudioRecorderEvents>) => Promise<void>;
/** Rejects with "notRecording" / "failed". */
export declare const resume: (service: ServiceChannel<AudioRecorderEvents>) => Promise<void>;
/** Stop and get the recording (also after `ended`: the file was kept). Rejects "failed" when
 *  nothing could be encoded.
 *  Rejects with "notRecording" / "failed". */
export declare const stop: (service: ServiceChannel<AudioRecorderEvents>) => Promise<Recording>;
/** Stop and discard. Nothing to discard is not an error. */
export declare const cancel: (service: ServiceChannel<AudioRecorderEvents>) => Promise<void>;
/** A method of the contract. */
export type Method = "start" | "pause" | "resume" | "stop" | "cancel";
/** Whether this host has the service "audioRecorder" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The service "audioRecorder" with the wire's methods as its own. */
export declare class AudioRecorderBase extends ServiceChannel<AudioRecorderEvents> {
    constructor(params?: AudioRecorderParams);
    /** Start recording. One recording per session: a second start rejects "busy".
     *  Needs the "microphone" permission: the host asks before the call, "denied" when refused.
     *  Rejects with "denied" / "busy" / "failed". */
    start(options?: RecordOptions): Promise<void>;
    /** Pause: the events stop, the duration does not grow. Rejects "notRecording" before a start
     *  or after the recording ended.
     *  Rejects with "notRecording" / "failed". */
    pause(): Promise<void>;
    /** Rejects with "notRecording" / "failed". */
    resume(): Promise<void>;
    /** Stop and get the recording (also after `ended`: the file was kept). Rejects "failed" when
     *  nothing could be encoded.
     *  Rejects with "notRecording" / "failed". */
    stop(): Promise<Recording>;
    /** Stop and discard. Nothing to discard is not an error. */
    cancel(): Promise<void>;
}
