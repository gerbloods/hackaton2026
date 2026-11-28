export type EventMap = Record<string, (...args: any[]) => void>;
export declare class Emitter<E extends EventMap> {
    private _listeners;
    addEventListener<K extends keyof E>(channel: K, callback: E[K]): void;
    removeEventListener<K extends keyof E>(channel: K, callback: E[K]): void;
    /** Fire all listeners on a channel. Protected: only the owning class emits. */
    protected dispatch<K extends keyof E>(channel: K, ...args: Parameters<E[K]>): void;
    protected hasListeners<K extends keyof E>(channel: K): boolean;
    /** Drop every listener on every channel (used when the owning object is disposed). */
    protected clearListeners(): void;
}
