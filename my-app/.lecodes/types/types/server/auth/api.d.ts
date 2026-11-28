/**
 * `db.auth` — the BUNDLE side of sign-in, what `*.server.ts` code calls on a db made with
 * `defineDb({...}).withAuth({ model: "User" })`:
 *
 *   const db = defineDb({ User, Post }).withAuth({ model: "User" })
 *
 *   export async function register(login: string, password: string, name: string) {
 *     await db.auth.signUpWithPassword(login, password, { name })
 *   }
 *   export async function me()                { return db.auth.user().select({ id: true, name: true }) }
 *   export async function removePost(id: number) {
 *     await db.auth.requireUser({ role: "admin" }).select({ id: true })
 *     …
 *   }
 *
 * The platform knows a request's session and the ID of its user (the host resolved the token before
 * the endpoint ran). Everything else about a user is a row of the project's own model, and is READ:
 * `user()` / `requireUser()` are queries over that model — typed by it, run when awaited — narrowed to
 * the user of the request. Sign-in operations forward to the host's `AuthOps` on
 * `globalThis.__lecodesAuth` (a seam: the compiled bundle carries its own SDK copy).
 */
/** The collections of a db with auth, by role (defineDb.ts). */
export type AuthCollections = {
    model: string;
    user: any;
    session: any;
    identity: any;
};
export declare const createAuthApi: (tables: () => AuthCollections) => {
    user: () => any;
    requireUser: (where?: Record<string, unknown>) => any;
    readonly sessionId: number;
    signUpWithPassword: (login: string, password: string, data?: Record<string, unknown>) => Promise<void>;
    signInWithPassword: (login: string, password: string) => Promise<void>;
    setPassword: (password: string) => Promise<void>;
    sendCode: (email: string) => Promise<void>;
    signInWithCode: (email: string, code: string) => Promise<void>;
    signIn: (userId: number) => Promise<void>;
    signOut: () => Promise<void>;
    readonly sessions: any;
    readonly identities: any;
};
