import { Aspect } from "../core/Aspect";
import { Vec3 } from "../math/vec";
import type { Node } from "../gl/Node";
import { Scene } from "../gl/Scene";
import { type Layout } from "./codec";
import { NetPlayer } from "./core";
export type NetTransform = "pos" | "pos+rot" | "none";
/** How an owner's prediction is brought back to the server's state. The SDK knows nothing of what
 *  the entity is, so the defaults are neutral: every disagreement counts, none is a teleport. */
export type NetCorrection = {
    /** A vertical disagreement below this is ignored (world units). 0 = none ignored. A body that
     *  snaps to a floor differs by a little between two machines, and lifting it by that feeds itself. */
    deadbandY: number;
    /** A disagreement of this much or more is a teleport: the body jumps and `correction` stays zero
     *  (world units). Infinity = always smoothed. */
    snap: number;
    /** The decay time constant of the visual offset `correction` (seconds). 0 = no smoothing. */
    tau: number;
};
/** The per-tick input layout: `const PlayerInput = Net.input({ moveX: 0, moveY: 0, jump: false })`. */
export type NetInput<T extends object = any> = {
    readonly layout: Layout;
    readonly defaults: T;
    readonly __t?: T;
};
/** A replicated entity type: `const PlayerKind = Net.kind('player', { pos: [0,0,0], hp: 100 }, { transform: 'pos', client })`. */
export type NetKind<S extends object = any> = {
    readonly name: string;
    readonly layout: Layout;
    readonly defaults: S;
    /** Which state fields the SDK samples on the server and applies to a client proxy: `pos` (a
     *  `pos: [x,y,z]` field), `pos+rot` (+ a `rot: [x,y,z,w]` quaternion field), or `none`. */
    readonly transform: NetTransform;
    readonly correction: NetCorrection;
    /** Births the client-side proxy on spawn; the SDK attaches `Replicated` to what it returns.
     *  Assignable: a declaration both ends share may leave it to the client's own module. */
    client?: (rep: NetEntity<S>, scene: Scene | null) => Node | void;
    readonly __t?: S;
};
/** Live counters (`Net.stats`): how the clocks and the prediction are doing. */
export declare const stats: {
    /** client: snapshots received */ snapshots: number;
    /** client: how far ahead of the server's simulation our newest input was at the last snapshot */ ahead: number;
    /** client: our tick minus the estimated server tick */ lead: number;
    /** client: tick nudges (+1 / −1) by the lead control */ nudges: number;
    /** owner: corrections applied, the largest one and their sum (metres) — `sum / corrections` = the typical one */ corrections: number;
    maxCorrection: number;
    sumCorrection: number;
    /** server: inputs that arrived late (the last one was repeated), all clients */ missed: number;
    /** bytes sent on the unreliable channel (snapshots / inputs) */ bytesOut: number;
};
export declare class NetEntity<S extends object = any> {
    /** Session-unique id, assigned by the server. */
    readonly netId: number;
    readonly kind: NetKind<S>;
    /** The owning player's id; 0 = the server's own (props, the game state). */
    readonly ownerId: number;
    /** Server: the authoritative state you write (`pos` is sampled from the node). Client remote:
     *  interpolated. Client owner: the newest authoritative state. */
    readonly state: S;
    /** The node carrying this entity (server: yours; client: what the kind's factory returned). */
    node: Node | null;
    /** Owner on a client: the visual offset left by the last correction, decaying to zero — add it to
     *  what you DRAW (a child mesh, the camera), never to physics. */
    readonly correction: Vec3;
    constructor(netId: number, kind: NetKind<S>, ownerId: number, s: S);
    get owner(): NetPlayer | null;
    /** Our own player owns it (offline: everything owned by `Net.me`). */
    get isMine(): boolean;
    /** This machine runs the simulation for it: the server always, a client for what it owns
     *  (prediction). A remote proxy on a client is interpolation only. */
    get simulated(): boolean;
    /** The owner's input for the tick being simulated — the ring entry on the server (the last one
     *  repeated when it is late), the local input on the owner / host / offline. */
    input<T extends object>(inp: NetInput<T>): T;
    /** `input()` is an input the owner gave — false until the first one exists (the server before
     *  the owner's first packet, the owner before its first `Net.setInput`), when it is the defaults. */
    get hasInput(): boolean;
    /** Client: `state` was refreshed (a snapshot landed / the interpolation moved). */
    on(event: "state", cb: (s: S) => void): this;
    off(event: "state", cb: (s: S) => void): this;
}
export declare const declareKind: <S extends object>(name: string, defaults: S, opts?: {
    transform?: NetTransform;
    client?: NetKind<S>["client"];
    discrete?: readonly string[];
    correction?: Partial<NetCorrection>;
}) => NetKind<S>;
export declare const declareInput: <T extends object>(defaults: T) => NetInput<T>;
export declare const setInput: <T extends object>(inp: NetInput<T>, values: Partial<T>) => void;
export declare const currentTick: () => number;
export declare const viewTick: () => number;
export declare const allEntities: () => NetEntity[];
export declare const entityById: (netId: number) => NetEntity | undefined;
/**
 * The server's handle on a replicated entity — attach it to the node that IS the entity:
 * `new Node().aspect(Replicated, { kind: PlayerKind, owner: player })`. From then on the entity exists
 * on every client (the kind's `client` factory births the proxy there, and the SDK attaches this same
 * aspect to it), its state is packed into every snapshot, and `node.destroy()` despawns it everywhere.
 * `node.replicated.state` / `.isMine` / `.simulated` / `.input()` are the same on both sides.
 */
export declare class Replicated extends Aspect<"replicated", Node> {
    static readonly aspect = "replicated";
    /** Server: the entity type (required). */
    kind: NetKind<any>;
    /** Server: the owning player, or null for the server's own. */
    owner: NetPlayer | null;
    protected onAttach(): void;
    protected onDetach(): void;
    /** The entity itself (what the client factory received). */
    get entity(): NetEntity;
    get netId(): number;
    get state(): any;
    get isMine(): boolean;
    get simulated(): boolean;
    get ownerPlayer(): NetPlayer | null;
    get correction(): Vec3;
    /** The owner's input for the tick being simulated (see `NetEntity.input`). */
    input<T extends object>(inp: NetInput<T>): T;
    get hasInput(): boolean;
}
export declare const installReplication: () => void;
