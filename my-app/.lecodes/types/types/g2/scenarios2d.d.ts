import { Aspect } from "../core/Aspect";
import type { Node2D } from "./Node2D";
import type { Scene2D } from "./Scene2D";
/**
 * Ease the scene camera toward this node every frame (attach it to the player). In a `.scene2d.ts`
 * file the loader wires `scene` automatically; from hand-written code pass it yourself:
 * `hero.aspect(CameraFollow, { scene })`.
 *
 * The eased position accumulates at full precision and only the value PUSHED to the camera is
 * snapped — reading the snapped camera back as the ease-from value would let tiny sub-pixel steps
 * round to zero near settle (the follow would stall a few px off-centre, then jump).
 */
export declare class CameraFollow extends Aspect<"cameraFollow", Node2D> {
    static readonly aspect = "cameraFollow";
    /** The scene2d loader injects the scene into aspects that declare this. */
    static readonly wantsScene = true;
    /** The scene whose camera follows (wired by the scene file loader). */
    scene: Scene2D | null;
    /** Exponential time constant in seconds; smaller = snappier, 0 = pin the node to centre. */
    smooth: number;
    /** Camera offset from the node, in world units. */
    offset: [number, number];
    /** Quantize the camera to whole screen pixels so eased motion never shimmers pixel art.
     *  Defaults to the scene's `env.pixelPerfect` (true when unset). */
    pixelSnap: boolean;
    private _x;
    private _y;
    private readonly _grid;
    update(dt: number): void;
}
