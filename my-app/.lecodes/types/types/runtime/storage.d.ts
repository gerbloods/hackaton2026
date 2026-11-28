declare const methods: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
};
export type LocalStorage = typeof methods & {
    [key: string]: any;
};
export declare const localStorage: LocalStorage;
export declare const secureStorage: {
    /** The value saved under `key`, or null when there is none. */
    get(key: string): Promise<string | null>;
    /** Save `value` under `key`, replacing what was there. */
    set(key: string, value: string): Promise<void>;
    /** Delete the value under `key`; a key that is not there is fine. */
    remove(key: string): Promise<void>;
};
export {};
