/**
 * `computed(fn)` — a server function the runtime keeps fresh (server global). The app calls it once,
 * like an endpoint, or subscribes to it: the value now, and again whenever the data it read changes.
 *
 *   export const roomView = computed(async (code: string) => {           // game.server.ts
 *     const room = await db.room.where({ code }).first()
 *     const players = await db.player.where({ room: code }).select({ name: true, device: true })
 *     return { room, players, me: request.session }
 *   })
 *
 *   const sub = roomView.subscribe(code, (view) => { room.value = view })   // app: now, then on every change
 *   sub.close()
 *   const view = await roomView(code)                                        // app: one call
 *
 * The app's `computed` (src/core/signals.ts) is the same idea: a value derived from its inputs, made
 * again when they change. The app's inputs are signals; the server's are the database's rows. Hence its
 * two rules: it only READS (a write inside is an error), and its value follows from its data and its
 * arguments alone (`Math.random()` inside = a value that is new at every run).
 *
 * How it stays fresh (./computedHost.ts): a subscription runs `fn` in the subscriber's request scope
 * (`request.session`, `db.auth`), and every read the db client sends meanwhile becomes a WATCH of the
 * database (./db/watch.ts). When the database says a watched result may have changed, `fn` runs again —
 * once for any number of signals during a run — and the subscriber hears the value only when it differs
 * from the last one (JSON equality). The subscription rides the channel socket (a `sub` frame with
 * `computed: true`, ../runtime/wire.ts); the hub (./channelHub.ts) holds it across a new worker (a deploy,
 * an eviction) and runs it there again.
 *
 * Identity, as a channel's: the export (`<path>#<name>`), set by the runtime when the bundle is loaded
 * (`loadServerModules`). In the bundle the export is callable — another server function may
 * `await roomView(code)`, its reads are then that function's own — and `subscribe` only throws; in the
 * app it is the proxy `__computed` of src/runtime/rpc.ts.
 *
 * Who is here: `roomView.watchers(code)` — the sessions subscribed to it with these arguments now (the
 * hub's table, read as a channel's `members` is: ./channel.ts `askPresence`). A read, not a hook: inside
 * a computed it is one more input, and a join or a leave there runs that computed again (./computedHost.ts).
 */
import { type ChannelSubscription } from "./channel";
import type { Resource } from "../runtime/resource";
export type ComputedOptions = {
    /** The server refused the subscription (its first run threw), or a later run failed: an `RpcError`,
     *  its `status` the thrown one. Without it the failure is logged. A refused subscription is asked
     *  again when the session changes; after a failed later run the last value stands and the next change
     *  runs it again. */
    error?: (e: Error & {
        readonly status: number;
    }) => void;
};
/** A server function the runtime keeps fresh: `computed(async (…args) => value)`. */
export interface ServerComputed<A extends unknown[], R> {
    /** One call, as an endpoint's. */
    (...args: A): Promise<R>;
    /** App: `handler` gets the value now, and again each time it changes, until `close()`; the arguments
     *  before it are the function's. */
    subscribe(...args: [...args: A, handler: (value: R) => void, options?: ComputedOptions]): ChannelSubscription;
    /** App: the subscription as the `Resource` a screen draws — `loading` until the first value, then
     *  `ready` with each value as the server sends it, `failed` when the server refused it (a later failure
     *  leaves the value). `reload()` subscribes again; `close()` ends it (the screen's `onClose`). */
    resource(...args: A): Resource<R>;
    /** Server: the sessions (`request.session`) subscribed to it with these arguments now, each once — the
     *  arguments as the app passed them, matched as JSON. Inside a `computed`, a join or a leave runs it again. */
    watchers(...args: A): Promise<number[]>;
}
export declare const computed: <A extends unknown[], R>(fn: (...args: A) => Promise<R>) => ServerComputed<A, R>;
export declare const isComputed: (v: unknown) => v is ComputedRecord;
