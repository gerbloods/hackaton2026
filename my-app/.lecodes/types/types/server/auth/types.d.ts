/**
 * Shared shapes of the auth layer. Two sides meet through them:
 *  - the BUNDLE side (`db.auth`, ./api.ts) — what `*.server.ts` code calls;
 *  - the HOST side (./host.ts) — sessions, passwords and email codes, run by the runner with the
 *    project's db handle. Installed on `globalThis.__lecodesAuth`.
 */
import type { RequestContext } from "../context";
/** Per-request auth state, resolved by the host before the endpoint runs (`RequestContext.auth`): the
 *  device's session and the id of the user it is signed in as. Nothing of the user's row — a project
 *  reads that itself (`db.auth.user()`). */
export type AuthState = {
    sessionId: number;
    userId: number | null;
    /** The push address of the device, as the session holds it after this request's header was read (null = none). */
    pushAddress?: string | null;
    /** A token to hand back to the client in this response (a new guest session, or a rotation). */
    issuedToken?: string;
};
/** Host operations `db.auth` forwards to (all request-scoped through `ctx`). A sign-in resolves once the
 *  session is bound; who it is bound to is read through `db.auth.user()`. */
export type AuthOps = {
    /** `data` = the fields of the new user's row (the project's own model). */
    signUpWithPassword(ctx: RequestContext, login: string, password: string, data?: Record<string, unknown>): Promise<void>;
    signInWithPassword(ctx: RequestContext, login: string, password: string): Promise<void>;
    setPassword(ctx: RequestContext, password: string): Promise<void>;
    sendCode(ctx: RequestContext, email: string): Promise<void>;
    signInWithCode(ctx: RequestContext, email: string, code: string): Promise<void>;
    signIn(ctx: RequestContext, userId: number): Promise<void>;
    signOut(ctx: RequestContext): Promise<void>;
    /** The sessions of the current user (or just this device's, when signed out), as a query. */
    sessions(ctx: RequestContext): any;
    /** The current user's sign-in methods, as a query — the hash is not in it. */
    identities(ctx: RequestContext): any;
};
