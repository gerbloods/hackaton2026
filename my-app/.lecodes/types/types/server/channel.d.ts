/**
 * Channels: the server's messages to the app. A server function is a call from the app to the
 * server; a channel is the other direction, typed by the same export.
 *
 *   export const postsChannel = channel<Post>()                       // to everyone listening
 *   export const noticesChannel = channel<Notice>()                   // to each their own
 *     .groupBy(async () => (await db.auth.requireUser().select({ id: true })).id)
 *
 *   export const messagesChannel = channel<Message>().groupByUser()   // to the signed-in user
 *
 *   postsChannel.publish(post)                  // server
 *   noticesChannel.publish(userId, notice)
 *   messagesChannel.publish(chat.peer, message)
 *
 *   postsChannel.subscribe(post => …)           // app
 *   noticesChannel.subscribe(notice => …)
 *   messagesChannel.subscribe(message => …)
 *
 * `groupBy` runs on the server when an app subscribes, with what the app passed to `subscribe`
 * before the handler, and answers the group that subscriber is in; `publish(group, message)` reaches
 * that group. `authorize` only decides who may listen. Both refuse by throwing (`ApiError`), and
 * both run in the request scope of the subscriber, so `db.auth` works in them.
 *
 * `groupByUser()` is the group of a database with sign-in (`defineDb(...).withAuth(...)`): the
 * subscriber's group is its signed-in user, read off the session — no hook, no query. A guest is not
 * refused: its subscription WAITS (no error, nothing logged) and is asked again when the session
 * changes, so the app subscribes once, wherever it likes, and hears from the sign-in to the sign-out.
 *
 * A channel's identity is its export (`<path>#<name>`), assigned by the runtime when the bundle is
 * loaded (`loadServerModules`); `publish` before that is an error. Delivery goes through the
 * `globalThis.__lecodesPublish` seam the host installs (same reason as ./context.ts: the bundle
 * carries its own SDK copy). In the app the export is another object altogether — the proxy
 * `__channel` of src/runtime/rpc.ts — which is why `subscribe` here only throws.
 *
 * Presence: `roomChannel.members(code)` (and a computed's `watchers(...args)`, ./computed.ts) — the
 * sessions subscribed to a group now. The hub (./channelHub.ts) holds that table; the read goes to it
 * through the `globalThis.__lecodesPresence` seam the host installs (./computedHost.ts
 * `setPresenceProvider`), keyed by the export and the subscription's key as JSON (`presenceKey`).
 */
import type { ChannelGroup } from "../runtime/wire";
export type { ChannelGroup };
/** What `subscribe` answers: the subscription lives until `close()`. */
export type ChannelSubscription = {
    close(): void;
};
export type SubscribeOptions = {
    /** The connection dropped and came back: what was published in between is lost — read the state again. */
    reconnect?: () => void;
    /** The server refused the subscription (a hook threw): an `RpcError`, its `status` the hook's.
     *  Without it the refusal is logged. The subscription is not over: the server is asked again
     *  when the session changes, so this may be called more than once. */
    error?: (e: Error & {
        readonly status: number;
    }) => void;
};
/** A channel every subscriber hears alike. */
export interface Channel<M> {
    /** Who may listen: runs on the server at every subscription, throw to refuse. */
    authorize(check: () => void | Promise<void>): Channel<M>;
    /** Split the subscribers: `group` runs on the server at every subscription — with what the app
     *  passed to `subscribe` — and answers the group of that subscriber. Throw to refuse. */
    groupBy<K extends ChannelGroup, A extends unknown[] = []>(group: (...args: A) => K | Promise<K>): GroupedChannel<M, K, A>;
    /** To each signed-in user their own: the subscriber's group is its user (the db needs `withAuth`).
     *  A guest's subscription waits for the sign-in, a sign-out ends what it hears. */
    groupByUser(): UserChannel<M>;
    /** Server: send `message` to every subscriber (at most once — nothing is kept for a socket that is away). */
    publish(message: M): void;
    /** Server: the sessions (`request.session`) subscribed now, each once. Inside a `computed`, a join or a
     *  leave runs it again. */
    members(): Promise<number[]>;
    /** App: listen until `close()`. */
    subscribe(handler: (message: M) => void, options?: SubscribeOptions): ChannelSubscription;
}
/** A channel whose subscribers are in groups (`groupBy`). */
export interface GroupedChannel<M, K extends ChannelGroup, A extends unknown[]> {
    /** Server: send `message` to the subscribers of `group`. */
    publish(group: K, message: M): void;
    /** Server: the sessions (`request.session`) subscribed to `group` now, each once. Inside a `computed`,
     *  a join or a leave runs it again. */
    members(group: K): Promise<number[]>;
    /** App: listen until `close()`; the arguments before the handler go to the channel's `groupBy`. */
    subscribe(...args: [...args: A, handler: (message: M) => void, options?: SubscribeOptions]): ChannelSubscription;
}
/** A user of the project: its id, or a row that has one (`db.auth.requireUser().select({ id: true })`, a relation). */
export type UserRef = number | {
    id: number;
};
/** A channel whose subscribers are the signed-in users, each in their own group (`groupByUser`). */
export interface UserChannel<M> {
    /** Server: send `message` to `user`, on every device that listens now. */
    publish(user: UserRef, message: M): void;
    /** Server: the sessions (`request.session`) of `user` subscribed now, each once. */
    members(user: UserRef): Promise<number[]>;
    /** App: listen until `close()`. Before a sign-in it waits; it hears from the sign-in to the sign-out. */
    subscribe(handler: (message: M) => void, options?: SubscribeOptions): ChannelSubscription;
}
type Publisher = (channelId: string, group: ChannelGroup | null, message: unknown) => void;
/** Host hook (runner / local backend / test harness): where `publish` delivers to. A message that holds the
 *  server's chat (`ai.createChat`'s, `ai.getChat`'s) is refused at the `publish`, saying to send `chat.id`
 *  (./ai/chat.ts `ChatValueError`) — looked for only in a project that has chats (its chat host says so:
 *  ./ai/chatHost.ts). */
export declare const setChannelPublisher: (publisher: Publisher | null) => void;
/** What a presence read asks the host: the sessions subscribed to export `id` under `key` (`presenceKey`). */
export type PresenceAsk = (id: string, key: string) => Promise<number[]>;
/** The key a subscription is present under, the hub's and the reads' alike: a computed's arguments, a
 *  channel's group (null without groups) — as JSON. */
export declare const presenceKey: (what: unknown) => string;
export declare const isChannelGroup: (v: unknown) => v is ChannelGroup;
export declare const channel: <M = unknown>() => Channel<M>;
export declare const isChannel: (v: unknown) => v is ChannelRecord;
