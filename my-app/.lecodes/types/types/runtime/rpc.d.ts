/**
 * Client transport for the app backend (docs/backend-plan.md §3.2 / §3.3). The compiler replaces
 * every `*.server.ts` module in the client bundle with a stub whose exports are built by the three
 * globals below — user code never calls them; it imports the server function and calls it.
 *
 *   export const listNotes = __rpc("<serverUrl>", "notes.server.ts#listNotes")
 *   export const chat      = __channel("<serverUrl>", "chat.server.ts#chat")
 *   export const roomView  = __computed("<serverUrl>", "game.server.ts#roomView")
 *   export const db        = __serverOnly("schema.server.ts#db")
 *
 * Wire (implemented by the runner):
 *   POST <serverUrl>/api/<id>   body {"args":[…]}, `authorization: Bearer <session>` when known,
 *                               `x-lecodes-push: <address>` once the device registered for notifications
 *                               — with a `File` among the arguments: multipart, the field `args` is
 *                               that JSON with `{"$file": <i>}` where the file stood, `file<i>` the files
 *   → 200 {"ok":true,"result":…,"session"?:"…"} | {"ok":false,"status":n,"message":"…","ai"?:"<code>","session"?:"…"}
 *   WS   <serverUrl>/ws  the channel socket — its frames are ./wire.ts
 *
 * The session token is transport-owned (cookie-like): stored under `lecodes.session:<serverUrl>` in
 * localStorage, sent on every call and on the socket, replaced whenever a response carries `session`.
 * User code never sees it — "am I logged in" is an endpoint (`me()`), see the plan.
 *
 * `online` (the app's global) is what this transport last learned of its backends: both the calls and
 * the socket go through here, so it is kept here (docs/plans/multiplayer-plan.md D5a).
 *
 * A chat (`ai.createChat` / `ai.getChat`, ../server/ai/chat.ts) never comes here: an endpoint hands out its id,
 * and the app's `ai.messagesResource(id)` (./ai.ts) is `chatMessages` below — a subscription over the socket that
 * only reads the chat (writing is the project's own endpoints').
 */
import { type Computed } from "../core/signals";
import { type Resource } from "./resource";
import type { AiErrorCode } from "../server/errors";
import type { ChannelSubscription } from "../server/channel";
/** Rejection value of a failed endpoint call: `status` mirrors the server's `ApiError`
 *  (0 = the request itself failed: no network / no server). */
export declare class RpcError extends Error {
    readonly status: number;
    /** The call was refused because the project's model was: the code of the `AiError` the server's code let
     *  escape — `credits` and `budget` (402), `busy` (429; a 429 without it is the transport's own "too many
     *  calls"), `limit` (429: a chat's message past the daily limit of the person who sent it), `unavailable`
     *  (503 — always under `lecodes dev`, where no model answers), `incomplete` (502). Never `invalid`: that one is
     *  the server code's mistake, a 500 like any other. Absent for every other error. */
    readonly ai?: AiErrorCode;
    constructor(status: number, message: string, ai?: AiErrorCode);
}
/**
 * Does the app reach its backend: `true` until a call fails without reaching it (`RpcError` status 0)
 * or the channel socket drops and starts reconnecting; `true` again once the socket opens, a message
 * comes over it, or a call is answered — with an error too. With several backends, all of them. Read
 * `.value` in a binding, a `computed` or an `effect`; it is not the device's network (`device.online`)
 * and says nothing of whether what a screen shows is old: a computed re-delivers by itself.
 */
export declare const online: Computed<boolean>;
/** Build the client proxy of endpoint `id`. Positional args travel as a JSON array. */
export declare const __rpc: (serverUrl: string, id: string) => (...args: unknown[]) => Promise<any>;
/** A server-only export (db, models, helpers) referenced from client code: any use throws. */
export declare const __serverOnly: (id: string) => any;
/**
 * Build the client proxy of channel `id` — what a `channel()` export of a `*.server.ts` file is in
 * the app (its type is the server's: src/server/channel.ts). `subscribe([...args,] handler, options?)`:
 * what stands before the handler travels to the channel's `groupBy`.
 */
export declare const __channel: (serverUrl: string, id: string) => {
    subscribe(...all: unknown[]): ChannelSubscription;
    publish(): never;
    members(): never;
};
/**
 * Build the client proxy of computed `id` — what a `computed()` export of a `*.server.ts` file is in the
 * app (its type is the server's: src/server/computed.ts). Called, it is an endpoint call;
 * `subscribe([...args,] handler, { error? })` hears its value now (the `ok`) and on every change (an `ev`
 * to the subscription's own group), over the channel socket.
 */
export declare const __computed: (serverUrl: string, id: string) => ((...args: unknown[]) => Promise<any>) & {
    subscribe(...all: unknown[]): ChannelSubscription;
    resource(...args: unknown[]): Resource<unknown>;
    watchers(): never;
};
/**
 * Build the client proxy of push channel `id` — what a `pushChannel()` export of a `*.server.ts` file is
 * in the app (its type is the server's: src/server/pushChannel.ts). The notifications come off the push
 * plugin, through the runtime its wrapper installed (`__pushEnable()`, the first line of the stubs of a
 * project with push channels — ./pushSeam.ts): `onTap` hears this channel's taps (the one that started
 * the app included), `onMessage` its arrivals while the app is in the foreground. On a host without the
 * plugin a handler is recorded and never called, like the plugin's own listeners.
 *
 * `subscribe(...args)`: the device registers first — the OS asks the permission here, the first time — and
 * then the server is told, through the channel's subscription endpoint (src/server/runtime.ts
 * `pushSubscriptionId`): the call carries the device's address as every call does; the channel's hooks decide
 * its group and the platform keeps the subscription, or — a channel by user — the caller's session does. `false` = no notifications on this
 * device (refused, or a host without push) — nothing was asked of the server.
 */
export declare const __pushChannel: (serverUrl: string, id: string) => {
    onTap: (handler: unknown) => ChannelSubscription;
    onMessage: (handler: unknown) => ChannelSubscription;
    subscribe(...args: unknown[]): Promise<boolean>;
    unsubscribe(...args: unknown[]): Promise<void>;
    send(): never;
};
