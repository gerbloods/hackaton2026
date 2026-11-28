import { NetPlayer, type NetEvents, type NetLaunch, type NetMessage, type NetRole, type NetStatus } from "./core";
import { NetEntity, Replicated, stats, type NetCorrection, type NetInput, type NetKind, type NetTransform } from "./replication";
export { NetPlayer, NetEntity, Replicated };
export type { NetEvents, NetLaunch, NetMessage, NetRole, NetStatus, NetInput, NetKind, NetTransform, NetCorrection };
declare class NetImpl {
    get role(): NetRole;
    get status(): NetStatus;
    get isServer(): boolean;
    get isClient(): boolean;
    /** True on hosts that ship the transport (desktop, the 3d/full Android variants, iOS). Web: false. */
    get supported(): boolean;
    /** What the exe was launched as (`--server --port N` / `--connect ADDR`), or null. */
    get launch(): NetLaunch | null;
    get me(): NetPlayer;
    get players(): readonly NetPlayer[];
    player(id: number): NetPlayer | undefined;
    /** Our round trip to the server (client), 0 otherwise. */
    get rtt(): number;
    /** The simulation tick — one per fixed step (`updateFixed`). The server's is THE tick; a client
     *  runs a few ticks ahead so its inputs arrive in time. */
    get tick(): number;
    /** The server tick this machine is SHOWING the others at: on a client, its estimate of the server's
     *  clock less the interpolation delay (fractional); `tick` everywhere else, where nothing is
     *  interpolated. What a client names when it tells the server "as I saw it". */
    get viewTick(): number;
    /** Live counters: snapshots, input lead / `ahead`, corrections, missed inputs, bytes out. */
    get stats(): typeof stats;
    /** Start serving on `port`. From offline this makes us the host (a player who is also the
     *  server); on the dedicated exe (`Net.launch.role === "server"`) there is no local player.
     *  `accept` is the game's say in the handshake: it is given what the client's `connect` passed as
     *  `hello` and returns a reason to refuse (the client's `reject` event carries it), nothing to accept. */
    listen(opts?: {
        port?: number;
        maxClients?: number;
        name?: string;
        dedicated?: boolean;
        accept?: (hello: unknown, who: {
            name: string;
        }) => string | null | void;
    }): boolean;
    /** Connect to a host/server (`address` = "ip:port"). Resolves once the server welcomed us.
     *  `hello` = anything JSON the game wants the server to see before it lets us in (its
     *  `Net.listen({ accept })`, then `player.hello`); the SDK only carries it. */
    connect(target: {
        address: string;
    }, opts?: {
        name?: string;
        hello?: unknown;
    }): Promise<void>;
    /** Client → offline. Host/server → everyone is dropped, back to offline. */
    disconnect(): void;
    /** Declare a message type once; the name is the wire id. `unreliable` = channel 1 (fire-and-forget). */
    message<T = void>(name: string, opts?: {
        unreliable?: boolean;
    }): NetMessage<T>;
    /** Client → server (offline / host: delivered in-process, `from` = our own player). */
    send<T>(msg: NetMessage<T>, data: T): void;
    /** Server → every player (incl. the host's own), minus `except`. */
    broadcast<T>(msg: NetMessage<T>, data: T, opts?: {
        except?: NetPlayer | null;
    }): void;
    /** Subscribe to a built-in event or to a message (`from` = the sending player on the server,
     *  null on a client — the server sent it). Returns `Net` for chaining. */
    on<K extends keyof NetEvents>(event: K, cb: NetEvents[K]): this;
    on<T>(msg: NetMessage<T>, cb: (data: T, from: NetPlayer | null) => void): this;
    off<K extends keyof NetEvents>(event: K, cb: NetEvents[K]): this;
    off<T>(msg: NetMessage<T>, cb: (data: T, from: NetPlayer | null) => void): this;
    /** The per-tick input layout (one per game): `const PlayerInput = Net.input({ moveX: 0, moveY: 0, jump: false })`.
     *  Fields: number → f32, boolean → 1 bit, number[] → f32 × length. */
    input<T extends object>(defaults: T): NetInput<T>;
    /** Set this tick's input — from `updateFixed`, once per tick, on the machine that owns the player
     *  (client / host / offline). The owner's sim reads it back through `rep.input(PlayerInput)`; a
     *  client also ships it to the server for the same tick. */
    setInput<T extends object>(inp: NetInput<T>, values: Partial<T>): void;
    /** A replicated entity type: the defaults are the snapshot layout (same field rules as `input`),
     *  `transform` tells the SDK which fields mirror the node's pose, `client` births the proxy on a
     *  client when the server spawns one (`new Node().aspect(Replicated, { kind, owner })`) — it may
     *  be set later, `Kind.client = …`, where the client's code lives. `discrete` names the numeric
     *  fields that are never interpolated (an index, a count); `correction` tunes how the owner's
     *  prediction is brought back to the server's state (all in the game's own units). */
    kind<S extends object>(name: string, defaults: S, opts?: {
        transform?: NetTransform;
        client?: (rep: NetEntity<S>, scene: any) => any;
        discrete?: readonly (keyof S & string)[];
        correction?: Partial<NetCorrection>;
    }): NetKind<S>;
    /** Every replicated entity this machine knows. */
    get entities(): readonly NetEntity[];
    entity(netId: number): NetEntity | undefined;
    /** Dev only: yojimbo's network simulator on our side of the wire (latency/jitter in ms, loss in %). */
    simulate(opts: {
        latency?: number;
        jitter?: number;
        loss?: number;
    }): void;
}
export declare const Net: NetImpl;
