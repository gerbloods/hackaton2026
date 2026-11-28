export type Listener = (...args: any[]) => void;
export type NetRole = "offline" | "host" | "client" | "server";
export type NetStatus = "idle" | "connecting" | "online" | "error";
/** A typed message key: `const Fire = Net.message<{ dir: number[] }>("fire")`. The type lives in
 *  TypeScript only; the payload is JSON. */
export type NetMessage<T = unknown> = {
    readonly name: string;
    readonly unreliable: boolean;
    readonly __t?: T;
};
export type NetEvents = {
    /** Client: welcomed by the server. Host/server: listening. */
    connect: () => void;
    /** The connection ended (`reason` from the transport, e.g. "timed out", "kicked"). */
    disconnect: (reason: string) => void;
    /** The server refused us (`reason`: "full" | "version" | "schema" | a kick reason). */
    reject: (reason: string) => void;
    join: (player: NetPlayer) => void;
    leave: (player: NetPlayer, reason: string) => void;
    error: (message: string) => void;
};
export type NetLaunch = {
    role: "server" | "client";
    address: string;
    port: number;
    maxClients: number;
};
/** Link statistics (`player.rtt` / `player.loss` read them): the bridge's `NetStats`. */
export type NetStats = {
    rtt: number;
    loss: number;
    sentKbps: number;
    receivedKbps: number;
};
export declare const CH_RELIABLE = 0;
export declare const CH_UNRELIABLE = 1;
export declare const PROTO = 3;
export declare const LOCAL_SLOT = -1;
export declare const bridge: () => typeof _creatorNet | null;
export declare class NetPlayer {
    /** Session-unique id assigned by the server (1 = the host's own player when hosting). */
    readonly id: number;
    name: string;
    readonly connectedAt: number;
    /** A local bag for game facts (score, team, ready). NOT replicated — anything a client must see
     *  goes through a message or replicated state. */
    data: any;
    /** Server: what this player's `Net.connect(…, { hello })` carried (the game's own: a build, a
     *  token) — the value `Net.listen({ accept })` was asked about. Undefined everywhere else. */
    hello: unknown;
    private _leave;
    constructor(id: number, name: string, slot: number);
    get isMe(): boolean;
    /** Round trip to this player in ms (server side) or to the server (our own player on a client). */
    get rtt(): number;
    get loss(): number;
    /** Server → this player. */
    send<T>(msg: NetMessage<T>, data: T): void;
    kick(reason?: string): void;
    on(event: "leave", cb: (player: NetPlayer, reason: string) => void): this;
    off(event: "leave", cb: (player: NetPlayer, reason: string) => void): this;
}
export declare const state: {
    role: NetRole;
    status: NetStatus;
    isServer: boolean;
    isClient: boolean;
    me: NetPlayer | null;
    players: NetPlayer[];
    nextId: number;
    /** a session is up: the phase hooks are installed and pump every frame */
    active: boolean;
    events: Map<string, Listener[]>;
    handlers: Map<string, Listener[]>;
    connectResolve: null | (() => void);
    connectReject: null | ((e: Error) => void);
    myName: string;
    /** client: the game's own part of the `$hello` (`Net.connect(…, { hello })`), opaque to the SDK */
    hello: unknown;
    /** server: the game's say in the handshake (`Net.listen({ accept })`) — a reason refuses */
    accept: null | ((hello: unknown, who: {
        name: string;
    }) => string | null | void);
};
export declare const hooks: {
    frameEarly: null | ((dt: number) => void);
    frameFixed: null | ((dt: number) => void);
    frameLate: null | ((dt: number) => void);
    /** client: extra `$hello` fields (schema hash) */
    helloExtra: null | (() => Record<string, unknown>);
    /** server: a reject reason for this `$hello`, or null to accept */
    helloCheck: null | ((data: any) => string | null);
    /** server: extra `$welcome` fields (tick, kind table) */
    welcomeExtra: null | (() => Record<string, unknown>);
    /** server: right after `$welcome` + `$join` went out — send the live entities to the newcomer */
    afterWelcome: null | ((p: NetPlayer) => void);
    /** client: the `$welcome` arrived (before the connect event) */
    onWelcome: null | ((data: any) => void);
    /** client: a reserved `$` message the roster does not know (spawn / despawn) */
    clientReserved: null | ((name: string, data: any) => void);
    /** binary payloads (channel 1): inputs on the server, snapshots on the client */
    serverBinary: null | ((p: NetPlayer, channel: number, data: ArrayBuffer) => void);
    clientBinary: null | ((channel: number, data: ArrayBuffer) => void);
    /** server: a player is gone (after the leave event) */
    playerLeft: null | ((p: NetPlayer) => void);
    /** the session ends (before the state resets); `role` = the role we are leaving */
    reset: null | ((role: NetRole) => void);
};
export declare const emit: (event: keyof NetEvents, ...args: any[]) => void;
export declare const playerBySlot: (slot: number) => NetPlayer | undefined;
export declare const addPlayer: (id: number, name: string, slot: number) => NetPlayer;
export declare const removePlayer: (p: NetPlayer, reason: string) => void;
export declare const ensureMe: () => NetPlayer;
export declare const sendRaw: (slot: number, channel: number, payload: string | ArrayBuffer) => boolean;
export declare const queueLocal: (fn: () => void) => void;
export declare const dispatchMessage: (name: string, data: unknown, from: NetPlayer | null) => void;
export declare const deliverTo: (p: NetPlayer, msg: NetMessage<any>, data: unknown) => void;
export declare const broadcastRaw: (payload: string | ArrayBuffer, except: NetPlayer | null, channel?: number) => void;
export declare const startPhases: () => void;
export declare const stopPhases: () => void;
export declare const resetToOffline: () => void;
export declare const pump: () => void;
