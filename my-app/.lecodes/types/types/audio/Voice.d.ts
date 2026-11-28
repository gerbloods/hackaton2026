import { Emitter } from "../core/events";
export type VoiceEvents = {
    /** The voice is over: the clip ended, `stop` completed, or the pool reused the slot. */
    ended: () => void;
};
export declare class Voice extends Emitter<VoiceEvents> {
    private _volume;
    private _pitch;
    private _pan;
    private _over;
    addEventListener<K extends keyof VoiceEvents>(channel: K, callback: VoiceEvents[K]): void;
    /** True while the engine plays this voice. */
    get playing(): boolean;
    /** Seconds into the clip. */
    get time(): number;
    get volume(): number;
    set volume(v: number);
    get pitch(): number;
    set pitch(v: number);
    /** 2D voices only: -1 left … 1 right. */
    get pan(): number;
    set pan(v: number);
    /** Stop now, or fade out over `fade` seconds. `ended` fires from the engine afterwards. */
    stop(options?: {
        fade?: number;
    }): void;
}
