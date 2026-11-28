import { type Vec3Like } from "../math/vec";
import { Bus } from "./Bus";
import type { Sound } from "./Sound";
import { Voice } from "./Voice";
export type PlaySoundOptions = {
    /** 0 … 1 (and above, at your own risk). Default 1. */
    volume?: number;
    /** Playback rate, 1 = unchanged. Default 1. */
    pitch?: number;
    loop?: boolean;
    /** Bus name; default: the source's bus, `sfx` for 2D. */
    bus?: string;
    /** Higher survives voice stealing when the pool is full. Default 0. */
    priority?: number;
    /** Fade-in seconds. Default 0. */
    fade?: number;
    /** Seconds into the clip to start from. */
    startAt?: number;
    /** 2D only: -1 left … 1 right. */
    pan?: number;
};
export type Rolloff = "none" | "inverse" | "linear" | "exponential";
/** Distance model of an AudioSource / playAt. */
export type SpatialOptions = {
    /** Metres of full volume around the source. Default 1. */
    minDistance?: number;
    /** Metres beyond which the source no longer gets quieter. Default 50. */
    maxDistance?: number;
    /** How volume falls between the two: `inverse` (default, physical), `linear`, `exponential`, `none`. */
    rolloff?: Rolloff;
};
export declare const ROLLOFF: Record<Rolloff, number>;
export type AudioStats = {
    voicesPlaying: number;
    voicesMono: number;
    voicesStereo: number;
    /** Voices displaced (or dropped) by a fuller pool since start. */
    stolen: number;
    clips: number;
    clipBytes: number;
    /** Master peak since the previous read, linear (1 = full scale). */
    peak: number;
    sampleRate: number;
    /** The reverb zone the listener is in (0 = none) and how far inside (0 … 1). */
    listenerZone: number;
    zoneBlend: number;
    /** Voices rendered binaurally right now (see `audio.hrtf`). */
    hrtfVoices: number;
};
declare class AudioSystem {
    private readonly _buses;
    private _hrtf;
    private _hrtfVoices;
    private _timeScalePitch;
    /** True when this host mixes sound. Everything below is a silent no-op otherwise. */
    get supported(): boolean;
    /** HRTF binaural rendering (MIT KEMAR filters on the CPU): sounds get a real up / down / behind in
     *  HEADPHONES. Off by default — on speakers it only smears the image. Applies to the `hrtfVoices`
     *  nearest 3D voices; the rest keep plain panning. A host built without the filters (an iOS App
     *  Clip: they are 184 KB) keeps every voice on the panner — `stats.hrtfVoices` stays 0. */
    get hrtf(): boolean;
    set hrtf(v: boolean);
    /** `Time.scale` also pitches the sfx bus: slow motion drops every effect's tone, like a film. Default
     *  false — a pause only mutes sfx, the menu click keeps its pitch. */
    get timeScalePitch(): boolean;
    set timeScalePitch(v: boolean);
    /** How many voices get the (CPU-heavier) binaural path. Default 16. */
    get hrtfVoices(): number;
    set hrtfVoices(n: number);
    /** A bus by name — the five built-ins, or an app-defined one created on first use. */
    bus(name: string): Bus;
    get master(): Bus;
    /** 2D playback (UI, stingers, music one-shots). */
    play(sound: Sound, options?: PlaySoundOptions): Voice;
    /** A one-shot at a world position with its own transient source — impacts, ricochets, debris.
     *  The source is freed when the voice ends. */
    playAt(sound: Sound, position: Vec3Like, options?: PlaySoundOptions & SpatialOptions): Voice;
    /** Stop every voice on every bus (fade in seconds). */
    stopAll(fade?: number): void;
    /** Engine counters for a debug overlay or a perf log. */
    get stats(): AudioStats;
}
export declare const audio: AudioSystem;
export type { AudioSystem };
