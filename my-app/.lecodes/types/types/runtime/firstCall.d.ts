/**
 * The client transport's first-call rule (./rpc.ts), kept apart so a host that calls a backend as a
 * device — a flow's `call` step, `lecodes call` (tools/cli/src/dev/backendCall.ts) — follows the very
 * same rule: a device with no token yet sends its first call alone and the calls behind it wait, so a
 * backend that mints a token on first contact (`request.session`, a guest session) mints ONE — two
 * calls in flight would each get their own and the device would end up with whichever landed last.
 * Once per device per run: the gate opens for good when the first call is back, whether or not it
 * brought a token. Pure: no bridges, no globals.
 */
export type FirstCallGate = <T>(hasToken: () => boolean, send: () => Promise<T>) => Promise<T>;
/** One gate per device (and backend): `gate(hasToken, send)` runs `send` under the rule. */
export declare const firstCallGate: () => FirstCallGate;
