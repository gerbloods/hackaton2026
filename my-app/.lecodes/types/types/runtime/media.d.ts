import { Emitter } from "../core/events";
import { Texture } from "../gl/Texture";
import type { File, FetchResponse } from "./fetch";
type MediaEvents = {
    /** Fired at each loop boundary while `loop` is true. */
    loopReached: () => void;
    /** Fired once when playback reaches the end while `loop` is false. */
    completed: () => void;
};
declare abstract class MediaPlayer extends Emitter<MediaEvents> {
    protected _src: string;
    private _playing;
    private _loop;
    private _volume;
    play(): void;
    pause(): void;
    /** Pause and rewind to the start. */
    stop(): void;
    get playing(): boolean;
    set playing(value: boolean);
    get volume(): number;
    set volume(value: number);
    get loop(): boolean;
    set loop(value: boolean);
    /** Current playback position, in seconds. Settable to seek. */
    get time(): number;
    set time(value: number);
    /** Total media length in seconds (0 until metadata has loaded). */
    get duration(): number;
    /** @deprecated There is nothing to dispose — a player the app stops referencing is released by
     *  the runtime (a playing one at its end). Kept as `stop()` so old code still silences the player;
     *  call `stop()` / `pause()` instead. */
    dispose(): void;
}
export declare class AudioPlayer extends MediaPlayer {
    constructor(src?: string | File | FetchResponse);
}
export declare class VideoPlayer extends MediaPlayer {
    constructor(src?: string | File | FetchResponse);
    /** A 3D Texture that samples this video (e.g. for a Material.video()). Owned by the player. */
    get texture(): Texture;
}
export {};
