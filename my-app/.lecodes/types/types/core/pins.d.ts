/** The handle of a wrapper whose resource is gone: `id` 0, nothing to finalize. Replacing `_h`
 *  with it drops the real handle, so the runtime's record can go. */
export declare const DEAD_HANDLE: Handle;
export interface Pinned {
    readonly _h: Handle;
    /** The runtime freed the resource underneath (an ancestor's free): mark the wrapper dead. */
    _freed?(): void;
}
export declare class Pins<T extends Pinned> {
    private readonly map;
    /** Keep `obj` alive and findable while native owns its resource. */
    pin(obj: T | null | undefined): void;
    unpin(id: number): void;
    get(id: number): T | undefined;
    has(id: number): boolean;
    /** The runtime freed these resources: drop the pins, tell the wrappers. */
    freed(ids: number[]): void;
}
