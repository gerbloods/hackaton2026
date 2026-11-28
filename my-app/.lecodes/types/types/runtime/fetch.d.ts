/**
 * What a request does with the device cache — the copies of answers kept on the device, so an app
 * opens without a network. Nothing is kept unless a mode asks for it. A copy is the body of a GET
 * that answered 200, under its address; each app has its own, within a size the host sets (the
 * copies used longest ago go first).
 *
 * - `"fallback"` — ask the network and keep the answer; when no answer comes (no connection, the
 *   `timeout`), the copy instead. For what changes: a list, a profile, a picture that is replaced
 *   under the same address.
 * - `"force-cache"` — the copy when there is one, without asking; else the network, and the answer
 *   is kept. For what never changes under its address: a photo, a versioned file.
 * - `"no-store"` — the network only.
 */
export type CacheMode = "fallback" | "force-cache" | "no-store";
export type FetchOptions = {
    body?: any;
    method?: string;
    headers?: Record<string, string>;
    useOnce?: boolean;
    onProgress?: (progress: {
        loaded: number;
        total?: number;
    }) => void;
    /** Keep the answer on the device, or use the copy kept there — see {@link CacheMode}. A GET only. */
    cache?: CacheMode;
    /** How long the request may take, ms, before it fails as an unreachable server does — and, with
     *  `cache: "fallback"`, answers with the copy. Without it the host's own limit applies. */
    timeout?: number;
};
export interface FetchResponse {
    readonly status: number;
    /** True when the body is the device cache's copy and not the server's answer to this request:
     *  with `cache: "fallback"`, the server was not reached. */
    readonly cached: boolean;
    json<T = any>(): T;
    text(): string;
    /** The body's bytes, a copy — a binary format of your own (`asset('./levels/1.bin')`), parsed in
     *  code with a DataView. Synchronous, like `text()`. */
    bytes(): Uint8Array;
    /** @deprecated A no-op: the body is freed with the response's handle (owned handles). Apps written
     *  against the pre-owned SDK still call it after `text()` / `json()`; remove the call. */
    dispose(): void;
}
export declare const fetch: (url: string, options?: FetchOptions) => Promise<FetchResponse>;
/** The device cache of this app — what `fetch`, `UIImage(...).cache(...)` and `preloadImage` kept
 *  with a {@link CacheMode}. */
export declare const cache: {
    /** The bytes kept now, and how many may be (0 = this host keeps no cache). */
    usage: () => {
        bytes: number;
        quota: number;
    };
    /** Drop every copy — a sign-out, a "free up space" button. */
    clear: () => void;
};
export declare const fetchLocal: (path: string) => FetchResponse;
/** A handle to a picked / fetched file (see openFilePicker). */
export declare class File {
    readonly name: string;
    readonly size: number;
    /** The media type (`image/jpeg`, `application/pdf`) — on the SERVER only: an endpoint's `File` parameter carries
     *  what the server read from the bytes on arrival. A file in the app has none (a declaration, no field). */
    readonly type?: string;
    constructor(systemId: number, name: string, size: number);
}
type FormDataValue = string | number | boolean | File | FetchResponse;
export declare class FormData {
    private _entries;
    append(name: string, value: FormDataValue, filename?: string): void;
    delete(name: string): void;
}
export {};
