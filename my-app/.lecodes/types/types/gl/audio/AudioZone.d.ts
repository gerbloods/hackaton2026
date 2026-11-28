import { Aspect } from "../../core/Aspect";
import { type ReverbParams, type ReverbPreset } from "../../audio/Bus";
import { type Vec3Like } from "../../math/vec";
import type { Node } from "../Node";
export declare class AudioZone extends Aspect<"audioZone", Node> {
    static readonly aspect = "audioZone";
    private _box;
    private _sphere;
    private _reverb;
    private _blend;
    private _bus;
    /** The engine's zone id — what `audio.stats.listenerZone` reports while the listener is inside. */
    get id(): number;
    /** Half-extents [hx, hy, hz]; falls back to the node's Shape box, then a 1 m cube. */
    get box(): Vec3Like | null;
    set box(v: Vec3Like | null);
    /** Radius; falls back to the node's Shape sphere. */
    get sphere(): number | null;
    set sphere(v: number | null);
    /** A preset name or explicit params (see Bus.reverb). */
    get reverb(): ReverbPreset | ReverbParams;
    set reverb(v: ReverbPreset | ReverbParams);
    /** Crossfade depth in metres inside the border (0 = a hard edge). Default 1. */
    get blend(): number;
    set blend(v: number);
    /** The bus the zone's reverb rides on. Default `sfx`. */
    get bus(): string;
    set bus(v: string);
    onAttach(): void;
    onDetach(): void;
    private _push;
}
