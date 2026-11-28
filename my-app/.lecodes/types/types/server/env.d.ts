/**
 * `env` on the SERVER — every key of the project (src/core/env.ts says what `env` is). The values
 * (Settings → Keys on le.codes, the project's `.env` on this machine) are handed to the bundle by the
 * host that runs it (`setEnv`) through the `globalThis.__lecodesEnv` seam — a global on purpose,
 * like `__lecodesRequest`: the bundle carries its own SDK copy, so the host can't pass a value by
 * import. The compile lists the names the server code reads (serverSplit.ts `scanEnvReads`) so a
 * deploy can warn before any call does.
 */
import { type Env } from "../core/env";
export { ENV_NAME, PUBLIC_ENV_PREFIX, isPublicEnvName, EnvError, type Env } from "../core/env";
/** Host hook (runner / local backend / tests): the values the bundle reads. `null` = none set. */
export declare const setEnv: (values: Record<string, string> | null) => void;
/** The project's keys. A missing key throws `EnvError` on read. */
export declare const env: Env;
