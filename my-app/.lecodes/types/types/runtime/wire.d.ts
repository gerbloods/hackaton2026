/**
 * The frames of the channel socket (`<serverUrl>/ws`) — the ONE description both ends are written
 * against: the client transport (./rpc.ts) and the server's hub (../server/channelHub.ts, which the
 * runner and the local backend of `lecodes dev` both run). JSON text frames, one per message.
 *
 *   → hello   who is on this socket. Sent first, and again whenever the session changes: the server
 *             then DROPS the socket's subscriptions (they were granted to someone else) and the
 *             client sends them again, under new ids.
 *   → sub     subscribe to channel `ch`; `args` are what the app passed to `subscribe` before the
 *             handler — the channel's `groupBy` reads them. With `computed: true`, to the computed
 *             `ch` (../server/computed.ts): `args` are its arguments.
 *   → unsub
 *   ← session a token minted while the socket was served (the first contact of a guest): the client
 *             stores it; nothing is dropped, the server already has it.
 *   ← ok      the subscription stands; `group` is where the server put it (null = a channel without
 *             groups). The client learns its group only here — it never names one. A computed's
 *             group is a number the server made for that one subscription, and `data` its value.
 *   ← err     refused (a hook threw) — the subscription is gone. For a computed: refused when it comes
 *             before the `ok` (the first run threw); after it, a later run failed and the
 *             subscription stands. `ai`: an `AiError` the code let escape, its code — as a call's
 *             envelope carries it (./rpc.ts `RpcError.ai`). `wait`: no error at all — a guest at a channel
 *             by user (`groupByUser`): the client keeps the subscription, tells the app nothing, and
 *             sends it again when the session changes.
 *   ← ev      one published message, addressed by channel + group so the server sends one frame to
 *             every socket of a group; the client hands it to each of its subscriptions there. For a
 *             computed: its next value, sent only when it differs from the last one.
 *
 * A group's value is not a secret: its subscriber is told it.
 *
 * A CHAT (`ai.createChat` / `ai.getChat`) never crosses: an endpoint hands out its id, a string. The app's
 * `ai.messagesResource(id)` (./rpc.ts `chatMessages`) is a computed subscription of the reserved id
 * `AI_CHAT_CHANNEL`, its args `[<chat id>]` — nothing but the id is asked for: the `ok` carries the chat as it is
 * now (`ChatSnapshot`: the last 200 stored messages, the answer being written and its calls of tools, whether one
 * is), and each `ev` one change of it (`ChatEvent`). An `err` before the `ok` is a chat that is not (404, an id
 * that is no UUID 400); after it, the chat was deleted (404). A new socket, a new worker, a deploy: the `ok`
 * again, the chat as the new process sees it. That is all the wire has of a chat: the id is the right to READ
 * it. Writing a message is the server code's, inside the project's own endpoints.
 */
/** What `groupBy` may answer. `42` and `"42"` are two groups. */
export type ChannelGroup = string | number;
