import type { Listener, NativeView } from "../../../../plugin";
import type { AudioConstraints, AudioOutput, ConnectionState, ConnectionStats, DataChannelInit, DeviceInfo, DeviceKind, FacingMode, MediaKind, ObjectFit, RtcVideoEvents, TrackSettings, VideoConstraints } from "../contract";
export { UIRTCVideoNode, type UIRTCVideoNodeStyle } from "./rtcVideoNode";
export type { AudioConstraints, AudioOutput, ConnectionState, ConnectionStats, DataChannelInit, DeviceInfo, DeviceKind, FacingMode, MediaKind, ObjectFit, RtcVideoEvents, TrackSettings, VideoConstraints, };
/** An event of this API: its `type`, the object it happened on, and the fields of its type. */
export type RtcEvent<T, K extends string, Fields = {}> = {
    readonly type: K;
    readonly target: T;
} & Fields;
/** What every object of the API emits from: `addEventListener` / `removeEventListener`, and the
 *  `on<type>` properties each class declares. `M` maps an event's type to the event. */
export declare class RtcEventTarget<M extends object> {
    private readonly _listeners;
    addEventListener<K extends keyof M & string>(type: K, listener: (event: M[K]) => void): void;
    removeEventListener<K extends keyof M & string>(type: K, listener: (event: M[K]) => void): void;
}
export interface RtcTrackEventMap {
    /** A local track: the OS took the device and did not give it back. A received one: its connection closed. */
    ended: RtcEvent<RtcTrack, "ended">;
    /** A received track: its sender stopped sending (the camera went off, the microphone was muted). */
    mute: RtcEvent<RtcTrack, "mute">;
    /** A received track: its sender sends again. */
    unmute: RtcEvent<RtcTrack, "unmute">;
}
export interface RtcConnectionEventMap {
    statechange: RtcEvent<RtcConnection, "statechange", {
        state: ConnectionState;
    }>;
    /** A candidate of this side for the other one: its `candidate:` line, for the app's signaling. */
    icecandidate: RtcEvent<RtcConnection, "icecandidate", {
        candidate: string;
    }>;
    /** The network changed under the call: the side that made the offer calls `createOffer(true)`. */
    icerestartneeded: RtcEvent<RtcConnection, "icerestartneeded">;
    /** The other side started or stopped sending a kind; `track` is the received track of that kind. */
    remotemedia: RtcEvent<RtcConnection, "remotemedia", {
        kind: MediaKind;
        active: boolean;
        track: RtcTrack;
    }>;
    /** A channel the other side opened — open already. */
    datachannel: RtcEvent<RtcConnection, "datachannel", {
        channel: RtcDataChannel;
    }>;
}
export interface RtcDataChannelEventMap {
    open: RtcEvent<RtcDataChannel, "open">;
    /** A string for a text message, the bytes for a binary one. */
    message: RtcEvent<RtcDataChannel, "message", {
        data: string | Uint8Array;
    }>;
    bufferedamountlow: RtcEvent<RtcDataChannel, "bufferedamountlow">;
    close: RtcEvent<RtcDataChannel, "close">;
}
export interface RtcMediaEventMap {
    /** A device was plugged in or removed (a headset, a camera). */
    devicechange: RtcEvent<RtcMediaDevices, "devicechange">;
}
/** One track of audio or video: captured here (`RtcMedia.getUserMedia`) or received from a
 *  connection (`connection.remoteAudio` / `remoteVideo`). A handle of the host's track: one object
 *  per track, whoever names it. */
export declare class RtcTrack extends RtcEventTarget<RtcTrackEventMap> {
    /** The host's id of the track. */
    readonly id: string;
    readonly kind: MediaKind;
    /** The device's name for a local track; "" for a received one. */
    readonly label: string;
    /** Received from a connection, not captured here. */
    readonly remote: boolean;
    private _enabled;
    private _muted;
    private _state;
    onended: ((event: RtcTrackEventMap["ended"]) => void) | null;
    onmute: ((event: RtcTrackEventMap["mute"]) => void) | null;
    onunmute: ((event: RtcTrackEventMap["unmute"]) => void) | null;
    /** A local track: false = not sent (the other side gets `remotemedia`, inactive); the device stays
     *  open and the track stays in every connection. A received track: the app's flag only — leave a
     *  peer's sound out with `connection.setRemoteAudioMuted(true)`. */
    get enabled(): boolean;
    set enabled(value: boolean);
    /** A received track whose sender is not sending (its camera is off, its microphone muted). */
    get muted(): boolean;
    get readyState(): "live" | "ended";
    /** End a local track: the device is released, every connection stops sending it. A received
     *  track is only let go of here. */
    stop(): void;
    /** Re-aim a local video track: the other camera (`facingMode`), another device, size or rate.
     *  The track and its id stay; every connection keeps sending it. */
    applyConstraints(constraints?: VideoConstraints): Promise<void>;
    /** What a local video track captures with (a promise: the host knows). {} for a received track. */
    getSettings(): Promise<TrackSettings>;
    /** The most a local video track may take, bits per second (default 1 500 000): one ceiling for
     *  every connection that sends it; the size and the rate under it follow the network. */
    setMaxBitrate(bitrate: number): Promise<void>;
}
/** What to capture: `true` for the default (the front camera at 1280×720, 30 fps; the microphone
 *  with the voice processing on), an object to say more. */
export interface RtcMediaConstraints {
    audio?: boolean | AudioConstraints;
    video?: boolean | VideoConstraints;
}
/** The devices of the app — `RtcMedia`. */
export declare class RtcMediaDevices extends RtcEventTarget<RtcMediaEventMap> {
    /** Heard once the devices were asked anything (`getUserMedia`, `enumerateDevices`). */
    ondevicechange: ((event: RtcMediaEventMap["devicechange"]) => void) | null;
    /** Whether this host registered the "rtcMedia" service — the devices. */
    get supported(): boolean;
    /** Capture: asks for the permissions it needs, resolves with the new tracks — the microphone
     *  first when both were asked for. Rejects "denied" / "notFound" / "failed". */
    getUserMedia(constraints?: RtcMediaConstraints): Promise<RtcTrack[]>;
    /** The devices the host can capture with (their labels need a granted permission on the web). */
    enumerateDevices(): Promise<DeviceInfo[]>;
    /** Where the call's audio plays on a phone: the earpiece (or a headset) or the loudspeaker. A
     *  no-op on the web. */
    setAudioOutput(output: AudioOutput): Promise<void>;
}
/** The devices: capture, the device list, the audio route. Host-optional — `RtcMedia.supported`
 *  before offering a call. */
export declare const RtcMedia: RtcMediaDevices;
/** The ICE servers of a connection: STUN only ("stun:host:port"), one URL or several. */
export interface RtcIceServer {
    urls: string | string[];
}
export interface RtcConnectionOptions {
    /** STUN servers; the reflexive address a server sees is offered as a candidate. */
    iceServers?: RtcIceServer[];
    /** Never reveal an address of this device: the only path is the relay's candidate the app adds
     *  (`typ relay`), whatever else it adds — no candidate of its own goes into a description or out
     *  as `icecandidate`, and of the other side's only `typ relay` ones are taken (passed to
     *  `addIceCandidate` or inside its description: every other kind is ignored), so the two never
     *  meet directly. Without a relay candidate it never connects; after an ICE restart, add the new
     *  reservation's. Default false. */
    relayOnly?: boolean;
}
/**
 * A connection to one peer — a session of the host, made with the connection and ended by
 * `close()`. Both kinds of media and the data channels are in it from the first offer: sending a
 * track, stopping it or opening a channel is never a new offer; the only second offer is an ICE
 * restart. Signaling — carrying the offer, the answer and the candidates to the other side — is the
 * app's. Host-optional: `RtcConnection.supported`; `new RtcConnection()` throws where it is false.
 */
export declare class RtcConnection extends RtcEventTarget<RtcConnectionEventMap> {
    /** Whether this host registered the "rtcConnection" service. */
    static get supported(): boolean;
    /** Resolves when `remoteAudio` / `remoteVideo` are known (asked for when the connection is made). */
    readonly ready: Promise<void>;
    private _state;
    private _remoteAudio;
    private _remoteVideo;
    /** `remoteMedia` that came before the remote tracks were known. */
    private _heldMedia;
    private readonly _channels;
    /** Our channels the host has not given an id yet: an event of an unknown id may be theirs. */
    private readonly _creating;
    private _heldChannelEvents;
    /** While a description is being made, the candidates it raises wait for its promise. */
    private _describing;
    private _heldCandidates;
    /** After the app's close(): what the dying session still says is no event, and nothing is called. */
    private _closedByApp;
    onstatechange: ((event: RtcConnectionEventMap["statechange"]) => void) | null;
    onicecandidate: ((event: RtcConnectionEventMap["icecandidate"]) => void) | null;
    onicerestartneeded: ((event: RtcConnectionEventMap["icerestartneeded"]) => void) | null;
    onremotemedia: ((event: RtcConnectionEventMap["remotemedia"]) => void) | null;
    ondatachannel: ((event: RtcConnectionEventMap["datachannel"]) => void) | null;
    constructor(options?: RtcConnectionOptions);
    /** "new" → "connecting" → "connected"; "disconnected" while the path is lost (it heals, or the
     *  offering side restarts ICE), "failed" when it is gone, "closed" after `close()`. */
    get state(): ConnectionState;
    /** The audio this connection receives: it plays by itself. Null until `ready`. */
    get remoteAudio(): RtcTrack | null;
    /** The video this connection receives: draw it with a `UIRTCVideoNode` or an `RTCVideoView`.
     *  Null until `ready`. */
    get remoteVideo(): RtcTrack | null;
    /** The offering side: the offer to send. `iceRestart` for every offer after the first.
     *  Rejects "failed" / "closed". */
    createOffer(iceRestart?: boolean): Promise<string>;
    /** The answering side: takes the offer, resolves with the answer to send. Rejects "failed" / "closed". */
    acceptOffer(offer: string): Promise<string>;
    /** The offering side: takes the answer. Rejects "failed" / "closed". */
    acceptAnswer(answer: string): Promise<void>;
    /** A candidate of the other side (its `candidate:` line), or a relay's (`typ relay`). A line that
     *  cannot be read is skipped; so is, on a `relayOnly` connection, any that is not `typ relay`. */
    addIceCandidate(candidate: string): Promise<void>;
    /** Send a local track (the microphone, the camera); null = stop sending that kind. Never a new
     *  offer. Rejects "notFound" / "failed" / "closed". */
    setTrack(kind: MediaKind, track: RtcTrack | null): Promise<void>;
    /** Leave this peer's sound out of what is played (true), or back in. */
    setRemoteAudioMuted(muted: boolean): Promise<void>;
    /** What a call screen and a bug report need: the round trip, the bitrates, the loss. Rejects "closed". */
    getStats(): Promise<ConnectionStats>;
    /** Open a data channel, in-band (never a new offer). It is "connecting" until the other side
     *  has it; what is sent before is queued. */
    createDataChannel(label: string, options?: DataChannelInit): RtcDataChannel;
    /** End the connection: the session with the host ends, every channel closes (`close`), the
     *  received tracks end (`ended`). No `statechange` follows; every method rejects "closed" after. */
    close(): void;
    private _describe;
    private _remoteMedia;
    private _channelEvent;
    private _replayChannelEvents;
}
export type RtcDataChannelState = "connecting" | "open" | "closing" | "closed";
/** A data channel of a connection: strings and bytes, ordered and reliable unless its options said
 *  otherwise. Made by `connection.createDataChannel()` or by the other side (`datachannel`). */
export declare class RtcDataChannel extends RtcEventTarget<RtcDataChannelEventMap> {
    readonly label: string;
    private readonly _conn;
    private _state;
    private _threshold;
    /** What was sent before it opened. */
    private _queue;
    onopen: ((event: RtcDataChannelEventMap["open"]) => void) | null;
    onmessage: ((event: RtcDataChannelEventMap["message"]) => void) | null;
    onbufferedamountlow: ((event: RtcDataChannelEventMap["bufferedamountlow"]) => void) | null;
    onclose: ((event: RtcDataChannelEventMap["close"]) => void) | null;
    get readyState(): RtcDataChannelState;
    /** Send a string or bytes. Before the channel opened it is queued (a copy) and goes when it
     *  opens. Resolves when the host took it; rejects "closed" on a closing or closed channel, or
     *  with the host's code. Leaving it unawaited is fine. */
    send(data: string | Uint8Array | ArrayBuffer | ArrayBufferView): Promise<void>;
    /** Bytes queued and not yet sent (a promise: the host counts them), with what waits for the
     *  channel to open (a string counted by its length). */
    getBufferedAmount(): Promise<number>;
    /** `bufferedamountlow` fires when the buffered amount falls to it. Default 0. */
    get bufferedAmountLowThreshold(): number;
    set bufferedAmountLowThreshold(value: number);
    /** Close the channel; `close` follows. One that has not opened closes at once. */
    close(): void;
    private _send;
}
export interface RTCVideoViewOptions {
    /** The track to draw; none = black. */
    track?: RtcTrack | null;
    /** Default "cover". */
    objectFit?: ObjectFit;
    /** Flip horizontally — the front camera's preview. Default false. */
    mirror?: boolean;
}
/** One video track fullscreen: a destination of its own — `Router.push(view)` or `open()`, its
 *  controls over it as `widgets`. `track` may change at any time. A picture that is a part of a
 *  screen (a call's tiles) is a `UIRTCVideoNode`. */
export interface RTCVideoView extends NativeView {
    /** The track drawn; null = black. */
    track: RtcTrack | null;
    objectFit: ObjectFit;
    mirror: boolean;
    /** `resize`: the first frame, and every change of the picture's size. */
    on<K extends keyof RtcVideoEvents & string>(event: K, callback: Listener<RtcVideoEvents, K>): this;
    off<K extends keyof RtcVideoEvents & string>(event: K, callback: Listener<RtcVideoEvents, K>): this;
}
/**
 * Create a fullscreen video view (push it, or open it). `RTCVideoView.supported` reports whether
 * this host has it — check it before offering the feature. A picture inside a screen is
 * `UIRTCVideoNode`.
 */
export declare const RTCVideoView: {
    (options?: RTCVideoViewOptions): RTCVideoView;
    /** Whether this host registered an "rtcVideo" view. */
    readonly supported: boolean;
};
