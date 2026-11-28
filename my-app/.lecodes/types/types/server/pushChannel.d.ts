/**
 * Push channels: the server's notifications to devices — the twin of ./channel.ts for what reaches
 * someone while the app is closed. One export types both sides, and it is addressed the way a channel
 * is: to everyone subscribed, to a group, or to a signed-in user.
 *
 *   export const newsPushChannel = pushChannel()                                   // to everyone subscribed
 *   export const orderPushChannel = pushChannel<{ orderId: number }>()             // to a group of the project's own
 *     .groupBy((orderId: number) => orderId)
 *   export const messagePushChannel = pushChannel<{ chatId: number }>().groupByUser()   // to a signed-in user
 *
 *   await newsPushChannel.send({ title: "New menu" })                                              // server
 *   await orderPushChannel.send(order.id, { title: "Order ready", data: { orderId: order.id } })
 *   await messagePushChannel.send(chat.peer, { title: author.name, data: { chatId } })
 *
 *   newsPushChannel.subscribe()                 // app: the OS asks the permission here, the first time
 *   orderPushChannel.subscribe(order.id)
 *   messagePushChannel.subscribe()              // after the sign-in
 *   orderPushChannel.onTap(({ data }) => Router.push(OrderScreen(data.orderId)))
 *
 * ONE RULE for every kind: a device hears a channel from its `subscribe(...args)` — which registers the device
 * (the permission dialog, once) — to its `unsubscribe(...args)`. Nothing is asked of the person by itself.
 *
 * WITHOUT SIGN-IN (`pushChannel()`, `.groupBy(fn)`): the server runs the channel's hooks the way a channel's
 * are run (`authorize`, then `groupBy` with the app's arguments, in the subscriber's request scope). The
 * subscription is the PLATFORM's: it is kept there beside the device, outlives the app's run. `send` reaches
 * the devices subscribed now; the platform's push console can send to the same subscribers. Needs no database.
 *
 * BY USER (`.groupByUser()`): the subscription is the SESSION's, of the project's db with sign-in
 * (`defineDb(...).withAuth(...)`): the session carries the address of its device (the app's transport tells it
 * with every call) and the channels it subscribed to as its user. `send(user, …)` reaches the user's signed-in
 * devices that subscribed. A sign-out leaves the device on a guest session, which no `send` reaches — whatever
 * the app did or forgot; the same user signing in again finds the subscription, another user none.
 * A user with no device is zero sends, not an error.
 *
 * `send` needs no request: a timer may call it. The server holds no push key: the host sends through the
 * platform (./push/host.ts), reached here over the `globalThis.__lecodesPushSend` seam (the compiled bundle
 * carries its own SDK copy — ./context.ts). A channel's identity is its export (`<path>#<name>`), assigned
 * when the bundle is loaded (`loadServerModules`), and it travels in the notification: the app's side hears
 * each channel's own.
 *
 * In the app the export is another object — the proxy `__pushChannel` of src/runtime/rpc.ts — which is
 * why `subscribe` / `onTap` / `onMessage` here only throw.
 */
import { type ChannelGroup, type ChannelSubscription, type UserRef } from "./channel";
export type { ChannelSubscription };
/** Whom a notification of a channel by user goes to: a user id, or a row that has one. */
export type PushTarget = UserRef;
/** What a notification shows, and what it carries for the app (`data`, the channel's type). */
export type PushMessage<D> = {
    /** Up to 200 characters. */
    title: string;
    /** The second line, up to 1000 characters. */
    body?: string;
    /** A link for the app to open on a tap (`onTap` gets it — it is not opened by itself). */
    url?: string;
    /** The number on the app's icon (iOS; 0 clears it). */
    badge?: number;
} & (undefined extends D ? {
    data?: D;
} : {
    data: D;
});
/** A notification as the app receives it: what was sent, and the channel it came through. */
export type PushNotification<D> = PushMessage<D> & {
    channel: string;
};
type PushData = Record<string, unknown> | undefined;
/** What the app hears of any push channel. */
interface PushListener<D extends PushData> {
    /** App: a notification of this channel was tapped — while the app ran, or to start it. Lives until `close()`. */
    onTap(handler: (notification: PushNotification<D>) => void): ChannelSubscription;
    /** App: a notification of this channel arrived while the app was in the foreground: the app shows it
     *  (the host shows no banner); a channel without this handler gets the system banner. */
    onMessage(handler: (notification: PushNotification<D>) => void): ChannelSubscription;
}
/** A push channel every subscribed device hears alike. */
export interface PushChannel<D extends PushData = undefined> extends PushListener<D> {
    /** Who may subscribe: runs on the server at every `subscribe`, throw to refuse. */
    authorize(check: () => void | Promise<void>): PushChannel<D>;
    /** Split the subscribers: `group` runs on the server at every `subscribe` — with what the app passed —
     *  and answers the group of that device. Throw to refuse. */
    groupBy<K extends ChannelGroup, A extends unknown[] = []>(group: (...args: A) => K | Promise<K>): GroupedPushChannel<D, K, A>;
    /** To a signed-in user, on every device they are signed in on and subscribed from (the db needs
     *  `withAuth`). A sign-out ends it by itself. */
    groupByUser(): UserPushChannel<D>;
    /** Server: send `message` to every subscribed device. Answers how many it went to — none is 0, not an error. */
    send(message: PushMessage<D>): Promise<{
        sent: number;
    }>;
    /** App: subscribe this device. The first time the OS asks the permission. `true` = subscribed; `false` =
     *  the person refused notifications, or this host has none. Kept by the platform until `unsubscribe()`:
     *  calling it again is harmless. */
    subscribe(): Promise<boolean>;
    /** App: this device hears the channel no more. */
    unsubscribe(): Promise<void>;
}
/** A push channel whose subscribers are in groups (`groupBy`). */
export interface GroupedPushChannel<D extends PushData, K extends ChannelGroup, A extends unknown[]> extends PushListener<D> {
    /** Server: send `message` to the devices subscribed to `group`. Answers how many it went to. */
    send(group: K, message: PushMessage<D>): Promise<{
        sent: number;
    }>;
    /** App: subscribe this device; the arguments go to the channel's `groupBy`. The first time the OS asks the
     *  permission. `true` = subscribed; `false` = the person refused notifications, or this host has none. */
    subscribe(...args: A): Promise<boolean>;
    /** App: this device leaves the group these arguments mean. */
    unsubscribe(...args: A): Promise<void>;
}
/** A push channel to the signed-in users (`groupByUser`). */
export interface UserPushChannel<D extends PushData> extends PushListener<D> {
    /** Server: send `message` to every device `user` is signed in on and subscribed from (one id or several).
     *  Answers how many devices it went to — none is 0, not an error. */
    send(user: PushTarget | PushTarget[], message: PushMessage<D>): Promise<{
        sent: number;
    }>;
    /** App: this device hears the channel for the signed-in user (after the sign-in: before it, a 401). The
     *  first time the OS asks the permission. `true` = subscribed; `false` = the person refused notifications,
     *  or this host has none. Kept until `unsubscribe()` or another user's sign-in on the device. */
    subscribe(): Promise<boolean>;
    /** App: this device hears the channel no more. */
    unsubscribe(): Promise<void>;
}
type Hook = (...args: any[]) => unknown;
/** What the host reads of a push channel (src/server/runtime.ts). */
export type PushChannelRecord = {
    /** set by the runtime: `<path>#<export>` */
    __id: string | null;
    readonly __pushChannel: true;
    __authorize: Hook | null;
    __groupBy: Hook | null;
    /** `groupByUser()`: the devices are the user's sessions, the subscription is the session's */
    __byUser: boolean;
};
/** Whom a `send` goes to: the users' devices (a channel by user), or the devices subscribed to a group
 *  (`null` = a channel without groups). */
export type PushAudience = {
    users: number[];
} | {
    group: ChannelGroup | null;
};
/** The host's sender (./push/host.ts): the channel, whom, the message → how many devices. */
export type PushSender = (channelId: string, to: PushAudience, message: PushMessage<any>) => Promise<{
    sent: number;
}>;
/** Where a device's subscription is: a group of a channel the app subscribes to (`null` = no groups), or the
 *  session of a channel by user, with the user it is signed in as. */
export type PushSubscription = {
    group: ChannelGroup | null;
} | {
    session: number;
    user: number;
};
/** The host's keeper of subscriptions (./push/host.ts): the device at `address` hears the channel there from
 *  now on (`on`), or no more. `false` = the platform does not know the address. */
export type PushSubscriber = (channelId: string, where: PushSubscription, address: string | null, on: boolean) => Promise<boolean>;
/** Host hook (runner / local backend / test harness): where `send` delivers to. */
export declare const setPushSender: (sender: PushSender | null) => void;
/** Host hook: where a device's subscription is kept. */
export declare const setPushSubscriber: (subscriber: PushSubscriber | null) => void;
/** The ids of a by-user `send`'s first argument, each once; throws on what is not a user. */
export declare const pushTargetIds: (user: unknown) => number[];
export declare const pushChannel: <D extends PushData = undefined>() => PushChannel<D>;
export declare const isPushChannel: (v: unknown) => v is PushChannelRecord;
