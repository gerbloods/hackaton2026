import { Aspect } from "../core/Aspect";
import { type Vec2Like } from "../math/vec";
import type { Sprite } from "./Sprite";
/** Per-clip frame list, or an object for per-clip fps/loop/direction overrides. */
export type Clip = number[] | {
    frames: number[];
    fps?: number;
    loop?: boolean;
    perDirection?: boolean;
};
export declare class SpriteAnimation extends Aspect<"anim", Sprite> {
    static readonly aspect = "anim";
    /** Grid cell size in texture pixels (defaults to the full texture). */
    size?: [number, number];
    /** Grid columns override — for sheets with padding; defaults to floor(texWidth / cellWidth). */
    cols?: number;
    /** Pixel origin of the grid in the texture — cells index from here (a SpriteSheet region). */
    origin?: [number, number];
    /** Default fps for clips that don't override it. */
    fps: number;
    /** Default loop for clips that don't override it. */
    loop: boolean;
    /** Named clips; frame indices are row-major into the grid. Set via the attach opts. */
    clips: Record<string, Clip>;
    /** Facing names in texture-row order (row i = directions[i]) for `perDirection` clips. */
    directions?: string[];
    private _clipIds;
    private _clipNames;
    private _current;
    private _defined;
    private _queued;
    private _dir;
    onAttach(): void;
    /** (Re)build native clips from `this.clips`. Called on attach; call again after changing clips. */
    define(): this;
    private _define;
    /**
     * Play a clip by name. Re-playing the active clip is a no-op (keeps it running smoothly).
     * For a `perDirection` clip, `dir` picks the facing — a direction name or a movement vector
     * (nearest compass row wins); omitted, the last direction (or the first row) is kept.
     */
    play(name: string, dir?: string | Vec2Like): this;
    stop(): this;
    /** Current facing (last direction resolved by play()), or null before the first directional play. */
    get direction(): string | null;
    set speed(value: number);
    get current(): string | null;
    get frame(): number;
    private _resolveDir;
}
