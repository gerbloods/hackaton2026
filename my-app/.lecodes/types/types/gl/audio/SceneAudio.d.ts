import type { Node } from "../Node";
export declare class SceneAudio {
    private _listener;
    private _doppler;
    /** The node the engine listens from; null (default) = the active camera. */
    get listener(): Node | null;
    set listener(node: Node | null);
    /** Multiplies every source's doppler amount (0 = off everywhere). Default 1. */
    get dopplerFactor(): number;
    set dopplerFactor(v: number);
}
