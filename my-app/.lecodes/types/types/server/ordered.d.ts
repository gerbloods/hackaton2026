/**
 * `ordered(key, fn)` — calls with one key run one after another (server global). A worker runs its
 * calls concurrently and every `await` lets another one in, so a read-check-write under a key (a
 * room's code) needs the key's other calls to wait: a chain of promises per key, in this worker. A
 * key is dropped when its chain drains; different keys run in parallel; nothing else is kept (the
 * state stays in the database). Honest because one worker serves a project at a time — the runner
 * lets the new worker of a deploy take calls only once the old one's are done (tools/runner/src/project.ts).
 *
 * Two rules: keep the body short (the key's other callers wait; a call has 30 s), and no `ordered` of a
 * key from inside its own body (it would wait for itself) — that rejects. The keys a body holds follow
 * its async chain in an AsyncLocalStorage: a body's sibling (another call of the same request) is not
 * taken for re-entry, nor is a timer that fires after the body ended. The class comes over a global seam
 * the host runtime installs (./runtime.ts): the bundle carries its own copy of this module and imports
 * nothing. Without the seam the queue still works; only re-entry is not caught.
 */
export type OrderedKey = string | number;
/** Run `fn` once every earlier call of `key` has finished; its result (or failure) is the call's. */
export declare const ordered: <T>(key: OrderedKey, fn: () => T | Promise<T>) => Promise<T>;
