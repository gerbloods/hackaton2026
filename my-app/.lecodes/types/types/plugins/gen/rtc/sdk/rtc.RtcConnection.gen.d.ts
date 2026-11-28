import { ServiceChannel } from "../../../../plugin";
import type { ConnectionStats, DataChannelInit, MediaKind, RtcConnectionEvents, RtcConnectionParams, TrackInfo } from "../contract";
/** What the halves register under. */
export declare const NAME = "rtcConnection";
/** The contract's version: the highest `@since` of its members. */
export declare const VERSION = 1;
/** The offering side. `iceRestart` for every offer after the first.
 *  Rejects with "failed" / "closed". */
export declare const createOffer: (service: ServiceChannel<RtcConnectionEvents>, iceRestart?: boolean) => Promise<string>;
/** The answering side: takes the offer, resolves with the answer.
 *  Rejects with "failed" / "closed". */
export declare const acceptOffer: (service: ServiceChannel<RtcConnectionEvents>, offer: string) => Promise<string>;
/** The offering side: takes the answer.
 *  Rejects with "failed" / "closed". */
export declare const acceptAnswer: (service: ServiceChannel<RtcConnectionEvents>, answer: string) => Promise<void>;
/** A candidate of the other side (its `candidate:` line), or a relay's (`typ relay`); "" = it
 *  has no more. A line that cannot be read (a name instead of an address) is skipped, not an
 *  error; so is, on a `relayOnly` connection, any line that is not `typ relay`. */
export declare const addIceCandidate: (service: ServiceChannel<RtcConnectionEvents>, candidate: string) => Promise<void>;
/** Send a local track of rtcMedia (the microphone, the camera); null = stop sending that kind.
 *  Rejects with "notFound" / "failed" / "closed". */
export declare const setTrack: (service: ServiceChannel<RtcConnectionEvents>, kind: MediaKind, trackId: string | null) => Promise<void>;
/** The two tracks this connection receives; they exist from the start (`muted` until the other
 *  side sends). The video one goes to rtcVideo's setTrack; the audio one plays by itself.
 *  Rejects with "failed" / "closed". */
export declare const getRemoteTracks: (service: ServiceChannel<RtcConnectionEvents>) => Promise<{
    audio: TrackInfo;
    video: TrackInfo;
}>;
/** Leave this peer's sound out of what is played.
 *  Rejects with "failed" / "closed". */
export declare const setRemoteAudioMuted: (service: ServiceChannel<RtcConnectionEvents>, muted: boolean) => Promise<void>;
/** Zeros, state "new", before the first description.
 *  Rejects with "failed" / "closed". */
export declare const getStats: (service: ServiceChannel<RtcConnectionEvents>) => Promise<ConnectionStats>;
/** Resolves with the channel's id; `dataChannelOpen` says when it can send.
 *  Rejects with "failed" / "closed". */
export declare const createDataChannel: (service: ServiceChannel<RtcConnectionEvents>, label: string, options?: DataChannelInit) => Promise<number>;
/** A message of at most 64 KB.
 *  Rejects with "notFound" / "failed" / "closed". */
export declare const sendText: (service: ServiceChannel<RtcConnectionEvents>, channelId: number, text: string) => Promise<void>;
/** Rejects with "notFound" / "failed" / "closed". */
export declare const sendBinary: (service: ServiceChannel<RtcConnectionEvents>, channelId: number, data: Uint8Array) => Promise<void>;
/** Bytes queued and not yet sent.
 *  Rejects with "notFound". */
export declare const getBufferedAmount: (service: ServiceChannel<RtcConnectionEvents>, channelId: number) => Promise<number>;
/** Rejects with "notFound". */
export declare const setBufferedAmountLowThreshold: (service: ServiceChannel<RtcConnectionEvents>, channelId: number, threshold: number) => Promise<void>;
/** `dataChannelClose` follows. A no-op for an unknown id. */
export declare const closeDataChannel: (service: ServiceChannel<RtcConnectionEvents>, channelId: number) => Promise<void>;
/** A method of the contract. */
export type Method = "createOffer" | "acceptOffer" | "acceptAnswer" | "addIceCandidate" | "setTrack" | "getRemoteTracks" | "setRemoteAudioMuted" | "getStats" | "createDataChannel" | "sendText" | "sendBinary" | "getBufferedAmount" | "setBufferedAmountLowThreshold" | "closeDataChannel";
/** Whether this host has the service "rtcConnection" — and, given a method, a half new enough for it
 *  (a method added after the first version of the contract is tagged `@since`). */
export declare const supports: (method?: Method) => boolean;
/** One peer: a session, created with its servers, closed by the SDK's close(). */
export declare class RtcConnectionBase extends ServiceChannel<RtcConnectionEvents> {
    constructor(params?: RtcConnectionParams);
    /** The offering side. `iceRestart` for every offer after the first.
     *  Rejects with "failed" / "closed". */
    createOffer(iceRestart?: boolean): Promise<string>;
    /** The answering side: takes the offer, resolves with the answer.
     *  Rejects with "failed" / "closed". */
    acceptOffer(offer: string): Promise<string>;
    /** The offering side: takes the answer.
     *  Rejects with "failed" / "closed". */
    acceptAnswer(answer: string): Promise<void>;
    /** A candidate of the other side (its `candidate:` line), or a relay's (`typ relay`); "" = it
     *  has no more. A line that cannot be read (a name instead of an address) is skipped, not an
     *  error; so is, on a `relayOnly` connection, any line that is not `typ relay`. */
    addIceCandidate(candidate: string): Promise<void>;
    /** Send a local track of rtcMedia (the microphone, the camera); null = stop sending that kind.
     *  Rejects with "notFound" / "failed" / "closed". */
    setTrack(kind: MediaKind, trackId: string | null): Promise<void>;
    /** The two tracks this connection receives; they exist from the start (`muted` until the other
     *  side sends). The video one goes to rtcVideo's setTrack; the audio one plays by itself.
     *  Rejects with "failed" / "closed". */
    getRemoteTracks(): Promise<{
        audio: TrackInfo;
        video: TrackInfo;
    }>;
    /** Leave this peer's sound out of what is played.
     *  Rejects with "failed" / "closed". */
    setRemoteAudioMuted(muted: boolean): Promise<void>;
    /** Zeros, state "new", before the first description.
     *  Rejects with "failed" / "closed". */
    getStats(): Promise<ConnectionStats>;
    /** Resolves with the channel's id; `dataChannelOpen` says when it can send.
     *  Rejects with "failed" / "closed". */
    createDataChannel(label: string, options?: DataChannelInit): Promise<number>;
    /** A message of at most 64 KB.
     *  Rejects with "notFound" / "failed" / "closed". */
    sendText(channelId: number, text: string): Promise<void>;
    /** Rejects with "notFound" / "failed" / "closed". */
    sendBinary(channelId: number, data: Uint8Array): Promise<void>;
    /** Bytes queued and not yet sent.
     *  Rejects with "notFound". */
    getBufferedAmount(channelId: number): Promise<number>;
    /** Rejects with "notFound". */
    setBufferedAmountLowThreshold(channelId: number, threshold: number): Promise<void>;
    /** `dataChannelClose` follows. A no-op for an unknown id. */
    closeDataChannel(channelId: number): Promise<void>;
}
