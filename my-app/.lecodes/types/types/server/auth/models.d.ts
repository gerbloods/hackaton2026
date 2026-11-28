/**
 * The two models sign-in adds to a database — `defineDb({...}).withAuth({ model: "User" })`:
 *
 *   Session   one device: the hash of its token, the user it is signed in as (none = a guest), and the
 *             device's push address when it told one (what a push channel's `send` reaches the user by)
 *   Identity  one way a user signs in: `email:<address>` or `login:<name>` (with the password's hash
 *             when one is set) — several per user.
 *
 * They are the PLATFORM's: a project never declares them and never writes to them — it may refer to a
 * session (`t.one("Session")`: a guest's cart) and read both through `db.auth.sessions` /
 * `db.auth.identities`, which leave the secrets out. The user model is the project's own, an ordinary
 * `model({...})`: the platform creates a row of it the first time someone signs in and knows nothing
 * of it but the id.
 */
export type { AppConfig } from "./appConfig";
/** What an `Identity` row is of: an email, or a login (a name with no address behind it). */
export type IdentityProvider = "email" | "login";
export declare const AUTH_SESSION_MODEL = "Session";
export declare const AUTH_IDENTITY_MODEL = "Identity";
/** A session as a project reads it (`db.auth.sessions`, a `t.one("Session")` relation). */
export declare const sessionPublicFields: () => {
    createdAt: import("../db").Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
    lastSeenAt: import("../db").Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
    revoked: import("../db").Field<boolean, {
        kind: "scalar";
        scalar: "bool";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
};
export type SessionPublicFields = ReturnType<typeof sessionPublicFields>;
/** The whole `Session`; `user` points at the model `withAuth` named. */
export declare const sessionFields: (userModel: string) => {
    pendingEmail: import("../db").Field<string, {
        kind: "scalar";
        scalar: "string";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    codeHash: import("../db").Field<string, {
        kind: "scalar";
        scalar: "string";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    codeExpires: import("../db").Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    codeAttempts: import("../db").Field<number, {
        kind: "scalar";
        scalar: "int";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
    /** The device's address at the platform's push relay (`x-lecodes-push` of its calls) — the session's own
     *  secret, like the token: never read back by a project (../push/host.ts sends by it). */
    pushAddress: import("../db").Field<string, {
        kind: "scalar";
        scalar: "string";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    /** The push channels by user this device is subscribed to, and for whom: the JSON of
     *  `{ user, channels }` (../push/host.ts). Another user signing in on the device is not that user:
     *  what the device subscribed to as someone else reaches nobody. */
    pushSubscribed: import("../db").Field<string, {
        kind: "scalar";
        scalar: "string";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    user: import("../db").Field<never, {
        kind: "one";
        scalar: "";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: string;
    }>;
    createdAt: import("../db").Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
    lastSeenAt: import("../db").Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
    revoked: import("../db").Field<boolean, {
        kind: "scalar";
        scalar: "bool";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
    /** sha256 of the bearer token the device holds — the token itself is never stored. */
    tokenHash: import("../db").Field<string, import("../db/fields").Meta<{
        kind: "scalar";
        scalar: "string";
    }>>;
};
/** A sign-in method as a project reads it (`db.auth.identities`) — no hash. */
export declare const identityPublicFields: () => {
    /** `"email" | "login"` */
    provider: import("../db").Field<string, import("../db/fields").Meta<{
        kind: "scalar";
        scalar: "string";
    }>>;
    /** What the person types to sign in: the address, or the login. */
    subject: import("../db").Field<string, import("../db/fields").Meta<{
        kind: "scalar";
        scalar: "string";
    }>>;
    /** When the subject was proven (a code). Unset = a password sign-up whose address wasn't confirmed. */
    verifiedAt: import("../db").Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    createdAt: import("../db").Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
};
export type IdentityPublicFields = ReturnType<typeof identityPublicFields>;
/** The whole `Identity`. */
export declare const identityFields: (userModel: string) => {
    /** `<provider>:<subject>` — marcidb has no composite @unique, this is the one-row-per-identity guarantee. */
    key: import("../db").Field<string, import("../db/fields").Meta<{
        kind: "scalar";
        scalar: "string";
    }>>;
    /** scrypt hash of the password (`email` / `login` identities). */
    hash: import("../db").Field<string, {
        kind: "scalar";
        scalar: "string";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    /** `"email" | "login"` */
    provider: import("../db").Field<string, import("../db/fields").Meta<{
        kind: "scalar";
        scalar: "string";
    }>>;
    /** What the person types to sign in: the address, or the login. */
    subject: import("../db").Field<string, import("../db/fields").Meta<{
        kind: "scalar";
        scalar: "string";
    }>>;
    /** When the subject was proven (a code). Unset = a password sign-up whose address wasn't confirmed. */
    verifiedAt: import("../db").Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: true;
        hasDefault: false;
        array: false;
        isId: false;
        model: "";
    }>;
    createdAt: import("../db").Field<number, {
        kind: "scalar";
        scalar: "date";
        optional: false;
        hasDefault: true;
        array: false;
        isId: false;
        model: "";
    }>;
    user: import("../db").Field<never, import("../db/fields").Meta<{
        kind: "one";
        model: string;
    }>>;
};
