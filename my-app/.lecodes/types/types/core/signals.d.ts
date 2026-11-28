/** Runs every pending effect now instead of waiting for the microtask (test/host hook). */
export declare const flushEffects: () => void;
export interface Signal<T> {
    value: T;
    /** Read without subscribing the current effect/computed. */
    peek(): T;
    /**
     * Kept on the device under `key`: what the last run left there replaces the initial value (when
     * it is there and reads as JSON), and every write is saved. JSON values only — a date, a class
     * instance or a function does not survive the round trip. `signal<Line[]>([]).stored("cart")`.
     */
    stored(key: string): Signal<T>;
}
export interface Computed<T> {
    readonly value: T;
    /** Read without subscribing the current effect/computed (still recomputes if stale). */
    peek(): T;
}
/**
 * A reactive value. Reading `.value` inside an `effect`/`computed` (or a function-valued style
 * prop / `UIText` content) subscribes it; writing `.value` re-runs subscribers (batched — once
 * per microtask).
 */
export declare function signal<T>(initialValue: T): Signal<T>;
export declare function signal<T = undefined>(): Signal<T | undefined>;
/** A lazily-cached derived value: recomputes on read after any of its dependencies changed. */
export declare function computed<T>(fn: () => T): Computed<T>;
/**
 * Runs `fn` now and again whenever any signal/computed it read changes (batched per microtask).
 * Returns a dispose function; an undisposed effect lives for the rest of the app run.
 */
export declare function effect(fn: () => void): () => void;
/** The shape UINode's Element exposes for binding ownership. */
export interface BindingHost {
}
