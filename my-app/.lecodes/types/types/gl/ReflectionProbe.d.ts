import { Node } from "./Node";
import { RenderTexture } from "./RenderTexture";
/** `new ReflectionProbe(options)`: the cube, what its view draws, and how often. */
export type ReflectionProbeOptions = {
    /** The cube's edge, texels per face side (default 128): a power of two, 16..4096, when prefiltered; 1..4096 otherwise.
     *  A probe is light, not a picture — 64..128 is plenty for a car's reflections. */
    size?: number;
    /** The layers its view draws, a bit mask over `Node.layer` (default 0xff = everything): leave out the probe's own
     *  carrier, or the cube is the inside of the car it rides on. Fixed. */
    layers?: number;
    /** Shadows in its view (default `false`): with them, a full cube renders its own shadow maps six times. Fixed. */
    shadows?: boolean;
    /** Faces drawn per render, 1..6, round-robin (default 6 = the whole cube) — `probe.facesPerFrame`. */
    facesPerFrame?: number;
    /** Render once every N frames drawn (default 1 = every frame) — `probe.everyNth`. */
    everyNth?: number;
    /** Filter the cube for ROUGHNESS (default `true`; `size` a power of two then). Without it the cube has one sharp level:
     *  under `scene.environment` only mirror-like surfaces (roughness near 0) are right, and the diffuse ambient stays the
     *  scene's own probe's. With it the GPU filters every completed cube into five roughness levels — a brushed or painted
     *  body shows its surroundings blurred as much as its roughness says — and the roughest level becomes the diffuse
     *  ambient: what the probe sees lights matte surfaces too (a red wall tints them red).
     *
     *  COST: one filtering per completed cube (every render at `facesPerFrame` 6, every third at 2), on the frame after:
     *  the cube's mip chain plus a pass per level whose taps are the level's texels × `samples` — for a 64 cube at the
     *  default 256 samples about 2 million cube taps — and ten small driver submissions on the CPU. `everyNth` /
     *  `facesPerFrame` space the filterings out. Fixed. */
    prefilter?: boolean;
    /** The filter's samples per texel, 1..2048 (default 256 — a quarter of Filament's offline default: each sample reads
     *  the mip that matches its footprint, which keeps a low count smooth; raise it if a mid-roughness surface reads
     *  blotchy). Smoothness for time; read with `prefilter` only. */
    samples?: number;
    /** Near clip plane in metres (default 0.01). Fixed. */
    near?: number;
    /** Far clip plane in metres (default 1000). Fixed. */
    far?: number;
};
/**
 * A REFLECTION PROBE: a cube of the scene's light drawn around a point, live — chrome and glass show what is actually
 * around them, moving objects included. A Node: place it, or parent it (`car.add(probe)` — it rides along); the six faces
 * look along the world axes from its WORLD position (its rotation and scale are ignored). It draws once it is in a scene
 * (added to one, or under a node that is), every frame that scene is on show — after the frame's update passes, before
 * the scene's own picture — in linear HDR light (no tone mapping) at the scene camera's exposure. It sees the scene's
 * renderables, lights, environment and sky, not its overlays.
 *
 * Two ways to use it:
 *  - `scene.environment = probe`: the scene's reflections come from the cube instead of the scene's own probe
 *    (`SceneOptions.ibl`) — and, prefiltered (the default), its diffuse ambient too. A probe in no scene yet starts in
 *    that one.
 *  - `probe.texture` in a material that samples a cube itself (a custom shader's samplerCubemap): the same cube as a
 *    `RenderTexture` — when prefiltered, the filtered one, five roughness levels.
 *
 * COST: a full render is six passes over the scene, plus (prefiltered) a GPU filtering per completed cube (`prefilter`
 * says what one costs). Keep `size` small (128 is a lot), spread the cube over frames (`facesPerFrame: 2` = a whole cube
 * every 3 frames, a third of the cost each), render less often (`everyNth`), leave out what it need not see (`layers` —
 * its carrier first), keep `shadows` off, and turn it off once a static surrounding is drawn (`enabled = false` keeps the
 * last cube).
 *
 * LIFETIME: the cube and its view live as long as the probe — keep a reference (`scene.environment` holds it too).
 * Destroying the probe's node stops the view (the cube keeps its last light); moving it to another scene later does not
 * move the view. Throws on a host without render textures (`createRenderTexture` — the web hosts, for now).
 */
export declare class ReflectionProbe extends Node {
    /** The cube the probe draws (`cubemap`, linear HDR light) — the filtered one, five roughness levels, when `prefilter`. */
    readonly texture: RenderTexture;
    /** Filtered for roughness (the `prefilter` option). */
    readonly prefilter: boolean;
    private readonly _layers;
    private readonly _shadows;
    private readonly _near;
    private readonly _far;
    private _enabled;
    private _everyNth;
    private _facesPerFrame;
    constructor(options?: ReflectionProbeOptions);
    /** Whether the probe draws (default `true`). Off keeps the last cube and costs nothing — a probe that has drawn its
     *  static surroundings once; back on, it renders on the next frame drawn. */
    get enabled(): boolean;
    set enabled(on: boolean);
    /** Render once every N frames DRAWN (default 1 = every frame). The count restarts with each change: the next frame
     *  drawn renders, then one in every N. */
    get everyNth(): number;
    set everyNth(n: number);
    /** The cube's faces drawn per render, 1..6 (default 6), round-robin from where the last render stopped: 2 spreads a
     *  whole cube over 3 renders at a third of the cost each. A prefiltered cube is filtered each time it completes. */
    get facesPerFrame(): number;
    set facesPerFrame(n: number);
}
