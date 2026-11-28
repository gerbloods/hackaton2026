/**
 * Request context for server code. The runner keeps the current request in an AsyncLocalStorage
 * and exposes it through `globalThis.__lecodesRequest` — a *global* seam on purpose: the compiled
 * server bundle carries its own copy of this module (chisel bundles the SDK in), so the host can't
 * hand it a value by import. `request` reads through that seam; outside a request (module load,
 * timers after the response) every member is undefined.
 *
 * `session` is decided in ONE place, the host runtime (./runtime.ts `defineSession`), for endpoints
 * and channel hooks alike: every host (the runner, `lecodes dev`, a test) gets it by running calls
 * through `createInvoker` / `createSubscribeGuard`.
 */
export type RequestContext = {
    /** Endpoint id `<path>#<export>` (or the channel id for a subscription's hooks). */
    id: string;
    headers: Record<string, string>;
    ip?: string;
    /** Bearer session token as sent by the client transport (raw; auth resolves it). */
    sessionToken?: string;
    /** Set by the auth runtime after resolving the token — read via `db.auth`, not here. */
    auth?: unknown;
    /** The device of the request — `request.session`. Defined by the host runtime (./runtime.ts), read lazily:
     *  a host never sets it. */
    readonly session?: number;
    /** The files a multipart call carried, as the receiving process left them (./files/host.ts `Upload`). */
    uploads?: unknown[];
    /** What `/files/<id>/<name>` is appended to in a stored file's url: the backend's own base, as this request reached it. */
    filesBase?: string;
};
/** `quiet`: the host's own read, not the code's (a stored file's url is made of the request's `filesBase`).
 *  Every other read is the code's: inside a computed it makes the run its subscriber's alone (./computedHost.ts). */
type Provider = (quiet?: boolean) => RequestContext | undefined;
/** Host hook (runner / test harness): install the current-request provider. */
export declare const setRequestProvider: (provider: Provider | null) => void;
/** The current request (server global). Undefined members outside a request. */
export declare const request: {
    readonly id: string | undefined;
    readonly headers: Record<string, string>;
    readonly ip: string | undefined;
    /** The calling device: a number that stays the same for as long as the app keeps its storage, without
     *  sign-in; with `withAuth` it is `db.auth.sessionId`. Not a secret — the token behind it is. */
    readonly session: number | undefined;
};
export {};
