/**
 * The project's keys as code reads them: `env.NAME` — one word on both sides. Server code
 * (`*.server.ts`, src/server/env.ts) reads every key; the app (src/runtime/env.ts) only the
 * `PUBLIC_*` ones, baked into its bundle at compile time — a bundle is public, so a key the app
 * carries is public by its name, and the compile refuses any other name in app code.
 *
 * A key is a `string`, never `string | undefined`: reading one that is not set THROWS `EnvError`,
 * with the fix in the message. `"NAME" in env` tells without throwing; `Object.keys(env)` lists
 * what is set. Only a key's shape throws: `then`, symbols, inspection hooks read as undefined, so
 * `await env`, `console.log(env)` and JSON.stringify behave.
 */
export type Env = {
    readonly [name: string]: string;
};
/** How a key is named — in `.env`, in Settings → Keys, in code. */
export declare const ENV_NAME: RegExp;
/** A key the app may carry: the only names the client bundle gets. */
export declare const PUBLIC_ENV_PREFIX = "PUBLIC_";
export declare const isPublicEnvName: (name: string) => boolean;
export declare class EnvError extends Error {
    readonly key: string;
    constructor(key: string);
}
/** The `env` object over a source of values (read on every access: the server's are set by the host). */
export declare const makeEnv: (read: () => Record<string, string>) => Env;
