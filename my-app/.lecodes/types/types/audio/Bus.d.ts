export type ReverbPreset = "room" | "hall" | "cave" | "arena" | "bathroom" | "outdoor";
export type ReverbParams = {
    /** 0 (a closet) … 1 (a cathedral). */
    roomSize?: number;
    /** High-frequency loss per reflection, 0 … 1. */
    damping?: number;
    /** Stereo width of the tail, 0 … 1. */
    width?: number;
    /** Wet amount, 0 … 1. */
    mix?: number;
    /** Seconds before the tail starts (a big hall: 0.02 … 0.05). */
    preDelay?: number;
};
export type EchoParams = {
    /** Seconds between repeats (up to 2). */
    delay?: number;
    /** Feedback, 0 … 0.95 — how many repeats survive. */
    decay?: number;
    /** Wet amount, 0 … 1. */
    mix?: number;
};
export declare const REVERB_PRESETS: Record<ReverbPreset, Required<ReverbParams>>;
export declare class Bus {
    readonly name: string;
    private _volume;
    private _muted;
    private _reverb;
    private _echo;
    private _lowpass;
    private get _live();
    get volume(): number;
    set volume(v: number);
    get muted(): boolean;
    set muted(v: boolean);
    /** A preset name, explicit params, or null (off). */
    get reverb(): ReverbPreset | ReverbParams | null;
    set reverb(v: ReverbPreset | ReverbParams | null);
    get echo(): EchoParams | null;
    set echo(v: EchoParams | null);
    /** Low-pass cutoff in Hz (20 … 20000), null = off. */
    get lowpass(): number | null;
    set lowpass(v: number | null);
    /** Stop every voice on this bus (fade in seconds). */
    stopAll(fade?: number): void;
}
