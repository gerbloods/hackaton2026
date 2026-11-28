export type SoundOptions = {
    /** Keep two channels (2D playback of stereo material — music beds, ambiences). Default: the clip
     *  is decoded MONO, which is what 3D spatialization needs and what SFX are anyway. */
    stereo?: boolean;
};
export declare class Sound {
    /** The urls this clip was loaded from (one per variant). */
    readonly urls: readonly string[];
    private readonly _durations;
    private _channels;
    private _disposed;
    private _last;
    private constructor();
    /** Fetch + decode. An array = variants: `play` picks a random one (never the same twice in a row
     *  when there are 3 or more). Rejects with the failing url when a file cannot be decoded. */
    static load(src: string | string[], options?: SoundOptions): Promise<Sound>;
    /** Seconds (the first variant's). 0 for a silent clip. */
    get duration(): number;
    /** Decoded channel count: 1, or 2 with `{ stereo: true }`. */
    get channels(): number;
    /** How many variants this clip carries. */
    get variants(): number;
    /** True when the engine has this clip (false on hosts without audio, or after dispose). */
    get ready(): boolean;
    get disposed(): boolean;
    /** Free the engine's PCM. Voices playing it stop at once. Idempotent. */
    dispose(): void;
}
