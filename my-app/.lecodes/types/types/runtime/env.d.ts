/**
 * `env` in the APP — the project's `PUBLIC_*` keys (src/core/env.ts says what `env` is): a maps key
 * restricted to the app's id, an analytics id, a Sentry DSN. The values are baked into the bundle at
 * compile time (./envValues.ts, replaced by the compile), so they are there offline and without a
 * backend. Any other key is a secret: the compile refuses `env.STRIPE_KEY` in app code — read it in a
 * `*.server.ts` file and call an endpoint.
 */
import { type Env } from "../core/env";
/** The app's public keys. A `PUBLIC_*` key that is not set throws `EnvError` on read. */
export declare const env: Env;
