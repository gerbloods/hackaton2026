import { type Computed } from "../core/signals";
import type { AiErrorCode } from "../server/ai";
/** Why a call failed: the server's refusal in its words — or `offline`, the request never reached
 *  it (then `message` is the transport's note, not something to show; say it in your own words).
 *  `status` is the refusal's (the server's `ApiError`'s; 0 offline; absent when what failed was no call),
 *  `ai` the code of a refusal of the project's model (`AiError`: "limit", "budget", "busy", …) — what code
 *  branches on, where `message` is what a person reads. */
export type Failure = {
    readonly message: string;
    readonly offline: boolean;
    readonly status?: number;
    readonly ai?: AiErrorCode;
};
/** What was asked of the server, at any moment: one value a screen draws in its three states. */
export type Loaded<T> = {
    readonly state: "loading";
} | {
    readonly state: "ready";
    readonly data: T;
} | ({
    readonly state: "failed";
} & Failure);
/** The data once it is there; `otherwise` until then. */
export declare const dataOf: <T>(loaded: Loaded<T>, otherwise: T) => T;
/** The failure, or null while there is none. */
export declare const failureOf: <T>(loaded: Loaded<T>) => Failure | null;
export interface Resource<T> {
    /** The request now — read in an effect, a computed or a binding, the screen follows it. */
    readonly value: Loaded<T>;
    /** Read without subscribing. */
    peek(): Loaded<T>;
    /** Ask again. What is shown stays until the answer. After `close()` it follows again. */
    reload(): void;
    /** Stop following: nothing is asked and no answer arrives until `reload()` — a screen's `onClose`,
     *  with `reload()` in its `onOpen`. What is shown stays. */
    close(): void;
}
/**
 * What `load` answers, as a `Loaded` signal: asked at once, again when a signal `load` read changes
 * and on `reload()`. An answer that arrives after a newer request was made is dropped. While the
 * data is asked for again, what is there stays. With `initial` — rows the bundle carries — the data
 * is ready from the start and the server's answer replaces it; a failure then leaves it as it is,
 * since what is shown is real. `close()` stops it: the signals are no longer followed and an answer
 * on its way is dropped; `reload()` asks again and follows them again.
 */
export declare function resource<T>(load: () => Promise<T>, options?: {
    initial?: T;
}): Resource<T>;
export type Action<A extends unknown[], R> = ((...args: A) => Promise<R | null>) & {
    /** True while a call runs; a call made meanwhile is ignored (it resolves to null). */
    readonly busy: Computed<boolean>;
    /** Why the last call failed; null when it did not. Cleared as a call starts. */
    readonly error: Computed<Failure | null>;
};
/**
 * Something the person does that the server must carry out. Resolves to what the server answered,
 * or null when the call failed (then `error` says why) or was ignored while busy.
 */
export declare function action<A extends unknown[], R>(run: (...args: A) => Promise<R>): Action<A, R>;
