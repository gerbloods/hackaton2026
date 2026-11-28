import { ServiceChannel } from "../../../../plugin";
import type { AudioOutput, DeviceInfo, MediaConstraints, RtcMediaEvents, RtcMediaParams, TrackInfo, TrackSettings, VideoConstraints } from "../contract";
/** What the halves register under. */
export declare const NAME = "rtcMedia";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** Capture: prompts for the permissions it needs, resolves with the new tracks — the microphone
 *  first when both were asked for. Neither kind asked for is `failed`.
 *  Rejects with "denied" / "notFound" / "failed". */
export declare const getUserMedia: (service: ServiceChannel<RtcMediaEvents>, constraints: MediaConstraints) => Promise<TrackInfo[]>;
/** The devices the host can capture with (labels need a granted permission on the web). */
export declare const enumerateDevices: (service: ServiceChannel<RtcMediaEvents>) => Promise<DeviceInfo[]>;
/** A disabled track is not sent: the other side learns it (`remoteMedia`, inactive) and shows
 *  what it likes instead. The device stays open; the track stays in every connection. Only a
 *  local track: a received track's id is `notFound`.
 *  Rejects with "notFound". */
export declare const setTrackEnabled: (service: ServiceChannel<RtcMediaEvents>, trackId: string, enabled: boolean) => Promise<void>;
/** Re-aim a local video track: the other camera, another size or rate. The track and its id
 *  stay; every connection keeps sending it.
 *  Rejects with "notFound" / "failed". */
export declare const applyConstraints: (service: ServiceChannel<RtcMediaEvents>, trackId: string, constraints: VideoConstraints) => Promise<void>;
/** Empty for a track that is not a local camera.
 *  Rejects with "notFound". */
export declare const getTrackSettings: (service: ServiceChannel<RtcMediaEvents>, trackId: string) => Promise<TrackSettings>;
/** The most a local video track may take, bits per second (default 1 500 000). It is encoded
 *  once for every connection that sends it, so the ceiling is the track's; the size and the rate
 *  under it follow the network by themselves.
 *  Rejects with "notFound". */
export declare const setMaxVideoBitrate: (service: ServiceChannel<RtcMediaEvents>, trackId: string, bitrate: number) => Promise<void>;
/** End a track: the device is released, every connection stops sending it, the id is
 *  forgotten. A no-op for an unknown id and for a received track's (its connection owns it). */
export declare const stopTrack: (service: ServiceChannel<RtcMediaEvents>, trackId: string) => Promise<void>;
/** Route the audio of the call: the earpiece (or a headset when one is connected) or the
 *  loudspeaker. A no-op on the web. */
export declare const setAudioOutput: (service: ServiceChannel<RtcMediaEvents>, output: AudioOutput) => Promise<void>;
/** A method of the contract. */
export type Method = "getUserMedia" | "enumerateDevices" | "setTrackEnabled" | "applyConstraints" | "getTrackSettings" | "setMaxVideoBitrate" | "stopTrack" | "setAudioOutput";
/** Whether this host has the service "rtcMedia" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** The devices: capture, the device list, the audio route. One session for the app. */
export declare class RtcMediaBase extends ServiceChannel<RtcMediaEvents> {
    constructor(params?: RtcMediaParams);
    /** Capture: prompts for the permissions it needs, resolves with the new tracks — the microphone
     *  first when both were asked for. Neither kind asked for is `failed`.
     *  Rejects with "denied" / "notFound" / "failed". */
    getUserMedia(constraints: MediaConstraints): Promise<TrackInfo[]>;
    /** The devices the host can capture with (labels need a granted permission on the web). */
    enumerateDevices(): Promise<DeviceInfo[]>;
    /** A disabled track is not sent: the other side learns it (`remoteMedia`, inactive) and shows
     *  what it likes instead. The device stays open; the track stays in every connection. Only a
     *  local track: a received track's id is `notFound`.
     *  Rejects with "notFound". */
    setTrackEnabled(trackId: string, enabled: boolean): Promise<void>;
    /** Re-aim a local video track: the other camera, another size or rate. The track and its id
     *  stay; every connection keeps sending it.
     *  Rejects with "notFound" / "failed". */
    applyConstraints(trackId: string, constraints: VideoConstraints): Promise<void>;
    /** Empty for a track that is not a local camera.
     *  Rejects with "notFound". */
    getTrackSettings(trackId: string): Promise<TrackSettings>;
    /** The most a local video track may take, bits per second (default 1 500 000). It is encoded
     *  once for every connection that sends it, so the ceiling is the track's; the size and the rate
     *  under it follow the network by themselves.
     *  Rejects with "notFound". */
    setMaxVideoBitrate(trackId: string, bitrate: number): Promise<void>;
    /** End a track: the device is released, every connection stops sending it, the id is
     *  forgotten. A no-op for an unknown id and for a received track's (its connection owns it). */
    stopTrack(trackId: string): Promise<void>;
    /** Route the audio of the call: the earpiece (or a headset when one is connected) or the
     *  loudspeaker. A no-op on the web. */
    setAudioOutput(output: AudioOutput): Promise<void>;
}
