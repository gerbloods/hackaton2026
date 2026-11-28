import { Aspect } from "../../core/Aspect";
import type { FieldMeta } from "../../core/fields";
import { type PlaySoundOptions, type Rolloff } from "../../audio/audio";
import type { Sound } from "../../audio/Sound";
import type { Voice } from "../../audio/Voice";
import type { Node } from "../Node";
export type AudioCone = {
    /** Degrees of full volume around the node's −Z. */
    inner: number;
    /** Degrees where the volume has fallen to `outerGain`. */
    outer: number;
    /** Volume behind the source, 0 … 1. */
    outerGain?: number;
};
export declare class AudioSource extends Aspect<"audio", Node> {
    static readonly aspect = "audio";
    static fields: FieldMeta<AudioSource>;
    private _minDistance;
    private _maxDistance;
    private _rolloff;
    private _cone;
    private _doppler;
    private _spread;
    private _occlusion;
    private _bus;
    /** Metres of full volume around the node. Default 1. */
    get minDistance(): number;
    set minDistance(v: number);
    /** Metres beyond which the source no longer gets quieter. Default 50. */
    get maxDistance(): number;
    set maxDistance(v: number);
    /** `inverse` (default), `linear`, `exponential`, `none`. */
    get rolloff(): Rolloff;
    set rolloff(v: Rolloff);
    /** Directional source along the node's −Z; null = omnidirectional (default). */
    get cone(): AudioCone | null;
    set cone(v: AudioCone | null);
    /** Doppler amount 0 … 1 (0 = off, the default) — needs the node to actually move. */
    get doppler(): number;
    set doppler(v: number);
    /** 0 = pin-point panning (default) … 1 = the same on every speaker (a big, close source). */
    get spread(): number;
    set spread(v: number);
    /** The engine raycasts listener → source (against solid bodies) and muffles the voices when
     *  something is in the way. Default false. */
    get occlusion(): boolean;
    set occlusion(v: boolean);
    /** Default bus for voices on this source. Default `sfx`. */
    get bus(): string;
    set bus(v: string);
    /** Live voices on this source. */
    get voices(): number;
    onAttach(): void;
    onDetach(): void;
    /** Play a clip from this node. */
    play(sound: Sound, options?: PlaySoundOptions): Voice;
    /** Stop every voice on this source (fade in seconds). */
    stopAll(fade?: number): void;
    private _push;
}
