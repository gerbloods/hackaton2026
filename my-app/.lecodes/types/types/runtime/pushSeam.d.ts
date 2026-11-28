/**
 * The seam between the app's transport (./rpc.ts) and the push plugin's wrapper (src/plugins/gen/push/sdk/push.ts).
 *
 * A push channel (`pushChannel()` of a *.server.ts file — src/server/pushChannel.ts) is heard in the app through
 * the plugin: its taps and foreground arrivals come off the plugin's service. The transport, for its part, tells
 * the server the device's address (the `x-lecodes-push` header of every call) and registers the device when the
 * app subscribes to a channel (`subscribe()`) — never by itself. Neither may import the wrapper: an app without push channels
 * would then carry the plugin. So the wrapper installs itself here — `__pushEnable()`, a line the compiler puts at
 * the top of every server stub of a project with push channels — and the transport reads what is installed.
 */
export type PushRuntime = {
    /** This device's address for the app, once known (after a registration, or the status of an earlier one). */
    address(): string | null;
    /** The app subscribes to a push channel: the permission (the OS dialog, the first time) and the registration.
     *  Answers the device's address; null = the person refused, or this host has no push. Never throws. */
    register(): Promise<string | null>;
    /** The address of an earlier registration, asked of the host without a prompt (null = none). Never throws. */
    known(): Promise<string | null>;
    /** Hear the taps ("tap") or the foreground arrivals ("message") of one push channel, by its id. Returns the remover. */
    on(kind: "tap" | "message", channel: string, handler: (payload: any) => void): () => void;
};
/** What the wrapper installed; null = the app has no push channels (or the plugin is not in the bundle). */
export declare const _pushRuntime: {
    current: PushRuntime | null;
};
