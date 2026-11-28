import type { PushEvents, PushPayload, PushRegistration, PushStatus } from "../contract";
export type { PushPayload, PushStatus };
export type PushEvent = keyof PushEvents;
/**
 * Remote push notifications. `Push.supported` reports whether this host registered the
 * service — check it before offering notification features.
 *
 * A project with a backend needs none of this: its `pushChannel()` exports are heard with their
 * own `onTap` / `onMessage`, and the device is registered by the channel's `subscribe()`.
 * `Push` is for the rest — a project without push channels that only
 * wants the device registered (for the push console's campaigns), and the notifications sent
 * outside a channel (a push key, `lecodes pn send`).
 */
export declare const Push: {
    /** Whether this host registered a "push" service. */
    readonly supported: boolean;
    /** Permission + registration state. Never prompts. */
    getStatus(): Promise<PushStatus>;
    /** Ask for permission (first time) and register this device → the opaque address your server
     *  targets. Idempotent — safe to call every launch; rejects "denied" / "unavailable". */
    register(): Promise<PushRegistration>;
    /** Remove this device's registration (the address stops receiving). */
    unregister(): Promise<void>;
    /** The notifications sent outside a push channel: "tap" = tapped (the one that started the app
     *  too); "message" = arrived while the app is open (the app shows it, the host no banner). */
    addEventListener(event: PushEvent, callback: (payload: PushPayload) => void): void;
    removeEventListener(event: PushEvent, callback: (payload: PushPayload) => void): void;
};
/** Installs the push runtime for the SDK's transport and its push-channel proxies (lecodes-sdk/plugin
 *  `_pushRuntime`). A line of every server stub of a project with push channels — never app code. */
export declare const __pushEnable: () => void;
