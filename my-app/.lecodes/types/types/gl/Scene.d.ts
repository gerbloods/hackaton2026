import { type ColorInput } from "../core/color";
import { type Aspect, type AspectCtor, type FieldOf, type TargetOf } from "../core/Aspect";
import { Presentable, type DismissOptions, type PresentOptions } from "../ui/presentable";
import { type WidgetSet } from "../ui/UILayer";
import { File } from "../runtime/fetch";
import type { ClickEvent, SurfaceTouchStartEvent } from "../runtime/touch";
import { AutoExposure, type AutoExposureOptions } from "./autoExposure";
import { Camera } from "./Camera";
import { SceneAudio } from "./audio/SceneAudio";
import { Material } from "./Material";
import { PostProcessing, type PostProcessingOptions } from "./postProcessing";
import { ReflectionProbe } from "./ReflectionProbe";
import { Node } from "./Node";
/** `SceneOptions.taa` / `scene.setAntialias("taa", 4, taa)`: the temporal anti-aliasing knobs. */
export type TaaOptions = {
    /** Render the 3D at this fraction (0.5–1) and TAA-upscale it to the viewport; 1 = none. */
    upscale?: number;
    /** The history's share, 0 (max smoothing) … 1 (none); 0.12 default. */
    feedback?: number;
    /** Post-TAA sharpen 0–1; defaults to 0.5 with `upscale` below 1, else 0. */
    sharpness?: number;
    /** A first-person viewmodel: everything closer than this many metres to the camera is treated as
     *  fixed on screen — its history is read at the same pixel, not reprojected by the camera's motion,
     *  which would trail the weapon on every turn (TAA has no per-object motion vectors). 1 covers arms
     *  and weapon at eye height; 0 (the default) = off. A wall walked into within the band smears a little. */
    viewmodel?: number;
};
export type FogOptions = {
    /** A TINT on the in-scattered ambient, not an absolute colour: the engine multiplies it by the
     *  environment luminance, so white (the default) means "fog as bright as the ambient" and the fog
     *  brightens with `environmentIntensity`. Do NOT expect the same hex to look like it does in
     *  `skybox` — that one IS an absolute radiance and reads roughly an order of magnitude brighter.
     *  Tint towards the sky's hue; leave it white to sit at the ambient level. */
    color?: ColorInput;
    /** Metres from the camera before the fog starts (default 0). */
    start?: number;
    /** Extinction per metre at `height`; 0.01 ≈ clearly visible over ~100 m (default 0.01). */
    density?: number;
    /** The fog's "sea level" in world Y (default 0). */
    height?: number;
    /** How fast it thins with altitude, 1/m. 0 = uniform everywhere; higher = a ground-hugging layer
     *  you can see over (default 0). */
    heightFalloff?: number;
    /** Cap on how opaque it can get, 0–1 — keeps far shapes readable (default 1). */
    maxOpacity?: number;
    /** Metres after which fog stops applying; 0 = everywhere (default 0). */
    cutoff?: number;
    /** Take the colour from the environment in the view direction, tinted by `color`, instead of a
     *  flat `color`. Convincing when the IBL is a real sky (default false). */
    fromEnvironment?: boolean;
};
export type SceneOptions = {
    /** Image-based ambient lighting (default on). `false` turns it off; a STRING is the scene's own
     *  probe - `ibl: asset('../assets/ibl-interior.ktx')` - and is how two levels in one project get
     *  different environments. Without it the host looks for a project-wide `ibl.ktx`, which is one
     *  probe for every scene: swapping that file to suit an interior level silently relights the
     *  outdoor one. A named probe also travels through `asset()`, so a build only carries the
     *  environments its own entry point reaches. */
    ibl?: boolean | string;
    /** IBL intensity (default 20000). */
    environmentIntensity?: number;
    /** Camera exposure compensation in stops (default 0) - the same knob as
     *  `scene.camera.exposureCompensation`, next to the rest of the scene's lighting so a LEVEL can
     *  carry its own. The camera is a physical one at EV100 15 (f/16 - 1/125 - ISO 100), i.e. metered
     *  for bright sun; an interior lit at real levels needs +7..+9 to read at all. Expose the camera
     *  rather than inflating the lights: scaling lamps past what they physically emit gives bright
     *  fixtures in a black room, because it changes the RATIO, not the level. */
    exposureCompensation?: number;
    /** Auto exposure: the camera follows the light the view sees, on top of `exposureCompensation`
     *  (autoExposure.ts: what is measured, the options and their defaults). `true` = the defaults.
     *  `scene.autoExposure` after the fact. Off by default. */
    autoExposure?: boolean | AutoExposureOptions;
    /** The look: tone mapping, colour grading, a `.cube` LUT, bloom, vignette, ambient occlusion,
     *  screen-space reflections, depth of field — as one object (`scene.postProcessing` after the
     *  fact; every field is live, postProcessing.ts says which are free to animate). */
    postProcessing?: PostProcessingOptions;
    /** The sky. Three forms:
     *  - a colour — a flat clear colour;
     *  - `{ texture }` — a KTX1 **cubemap**, the sharp `<name>_skybox.ktx` that filament's `cmgen`
     *    produces from an equirectangular .hdr/.exr. This is the one to use for a real sky. Pass an
     *    `asset('../assets/sky.ktx')` handle or a bare staged filename;
     *  - `'environment'` — reuse the scene's IBL cubemap. Cheapest (no second texture) but that file
     *    is prefiltered for roughness, so the sky comes out soft; fine as a fallback, not as the goal.
     *
     *  Either texture form draws through filament's own skybox pass: a full-screen pass in device
     *  space after the opaque queue. No geometry, no meridian seam, no pole distortion — do NOT build
     *  a sky dome or a fullscreen equirect material by hand, both are strictly worse. */
    skybox?: ColorInput | "environment" | {
        texture: string;
    };
    /** Distance fog / aerial perspective: distant geometry loses contrast so the eye reads depth, and
     *  the hard edge where a finite level ends against the skybox goes away. By default the fog applies
     *  at every distance — the skybox included — so the sky itself takes the fog colour and the horizon
     *  blends on its own; `cutoff` opts geometry beyond a distance back out. */
    fog?: FogOptions;
    /** Anti-aliasing: `true` = 4× MSAA, `2`/`4` = that many samples, `false` = off (FXAA takes over),
     *  `"taa"` = temporal anti-aliasing (Filament's TAA: one full-screen history blend instead of the
     *  multisampled buffers — cheaper than MSAA on an integrated GPU and it also calms specular and
     *  foliage shimmer; see `taa` for its knobs). Unset keeps the host default (desktop 4×, mobile/web
     *  off). The biggest single fill-rate cost after resolution — turn it down on big screens first. */
    antialias?: boolean | 2 | 4 | "taa";
    /** The TAA's knobs (`antialias: "taa"`): `upscale` = render the 3D at this fraction (0.5–1) and let
     *  TAA reconstruct the full resolution — the cheap way to a lower render cost with most of the
     *  detail kept (`renderScale` shrinks the buffer and stretches it instead); `feedback` = the
     *  history's share, 0.12 by default (raise it toward 0.3 if fast motion ghosts); `sharpness` =
     *  a post-TAA sharpen 0–1, useful with `upscale`. */
    taa?: TaaOptions;
    /** Keep a stencil buffer for this scene (off by default: it costs memory and a clear per frame).
     *  Needed before any material's `stencil` test or write does anything. */
    stencil?: boolean;
    /** Render the 3D at this fraction of the viewport (0.25–1) and upscale; the UI stays at native
     *  resolution. A fixed, predictable cut of per-pixel GPU work — `0.75` is ~45 % cheaper and
     *  barely visible in motion, `0.5` quarters it. Headless renders ignore it. */
    renderScale?: number;
    /** Let the engine shrink the 3D buffers under `renderScale` only when frames run over budget
     *  (Filament dynamic resolution, sharpened upscale) down to `min` (default 0.5). Off by default:
     *  it makes the output frame-time dependent, so flow tests / headless renders never enable it. */
    dynamicResolution?: boolean | {
        min?: number;
    };
    /** Anisotropic filtering, 1 (off) … 16. Default 2. What it buys is detail on surfaces seen at a
     *  GRAZING angle — a first-person weapon, a floor, a wall — where the sample footprint is far
     *  longer in one axis than the other and isotropic filtering has to pick a mip for the long one,
     *  several levels coarser than the short axis deserves. Measured on a weapon seen from the side
     *  (local contrast): 8.18 at 1× → 10.02 at 2× → 10.84 at 4× → 11.29 at 8×. The default is 2
     *  because it is where the curve is steepest per unit of memory bandwidth; raise it if you have
     *  the headroom.
     *
     *  It is an ENGINE-WIDE default, not a property of this scene: a sampler is baked when its
     *  texture is bound, so this reaches the models a scene loads AFTER it (which is every model in a
     *  scene file — `env` is applied before the nodes build) and leaves already-loaded ones alone.
     *  On the desktop host `CREATOR_TEXTURE_ANISOTROPY` overrides it, for tuning without a rebuild. */
    anisotropy?: number;
    /** Engine-wide cap on texture size, 0 / unset = none (see `Texture.maxSize`): a KTX2 above it
     *  loses its top mip levels on load, a glTF image is downsampled. Applied before this scene's
     *  assets load; like `anisotropy` it does not touch textures already loaded. */
    maxTextureSize?: number;
};
export declare class Scene implements Presentable {
    /** Counts the skybox's assignments: a texture fetched for an earlier one is dropped. */
    private _skyboxTurn;
    readonly camera: Camera;
    /** The listener + global 3D audio knobs (docs/audio-plan.md). */
    readonly audio: SceneAudio;
    readonly _touchStartListeners: Array<(ev: SurfaceTouchStartEvent<Node | null>) => void>;
    private _material?;
    private readonly _postProcessing;
    /** The scene's post-processing (postProcessing.ts): a live object — write a field
     *  (`scene.postProcessing.contrast = 1.1`), or `apply({ ... })` several at once (named fields
     *  only), `reset()` for the defaults. Read-only: there is nothing to assign. An overlay's grading
     *  is its parent's; its bloom, vignette and the rest are its own. */
    get postProcessing(): PostProcessing;
    /** An explicit throw, not a bare getter: a bundle evaluated in sloppy mode would swallow the assignment silently. */
    set postProcessing(_: never);
    private readonly _autoExposure;
    /** The scene's auto exposure (autoExposure.ts): a live object — `scene.autoExposure.enabled =
     *  true`, a field per option, `apply({ ... })` for several; `offset`, `goal` and `brightness`
     *  say what it is doing. Read-only: there is nothing to assign. */
    get autoExposure(): AutoExposure;
    set autoExposure(_: never);
    private static _active;
    static get active(): Scene | null;
    /** Whether this host has the 3D engine. False where the bundle was marked `gl: disable` (no scene
     *  created anywhere in it) and in a 2d / core engine variant; there `new Scene()` throws. */
    static get supported(): boolean;
    constructor(options?: SceneOptions);
    /** Runtime form of `renderScale` / `dynamicResolution` (a graphics-settings menu). `renderScale`
     *  0.25–1; older hosts without the method ignore it. */
    setRenderOptions(renderScale: number, dynamicResolution?: boolean | {
        min?: number;
    }): void;
    /** Scene occlusion material: an unlit instance in the occluder blue (the built-in `unlit`, which
     *  every runtime carries) — one per scene, made on first use. */
    get occlusionMaterial(): Material;
    set skybox(sky: ColorInput | "environment" | {
        texture: string;
    });
    /** Runtime form of `fog` (weather, entering a building). `false` turns it off. */
    setFog(options: FogOptions | false): void;
    setMaterialGlobalParameter(i: number, x: number, y: number, z: number, w: number): void;
    setAntialias(mode: boolean | 2 | 4 | "taa", scale?: number, taa?: TaaOptions): void;
    /** Depth-reading effects on / off (a graphics-settings menu): soft particles and projected decals
     *  read the scene depth, which costs a depth pre-pass of every opaque draw (~12 % of a fill-bound
     *  frame). Off = hard-edged particles, no decals, no pre-pass. Engine-wide, live. */
    setDepthEffects(enabled: boolean): void;
    /** LOD distance (a graphics-settings menu): the engine's LOD thresholds × `bias`. 2 = every level
     *  switches at half the distance (a model must look twice as big on screen to keep its detail),
     *  0.5 = full detail twice as far, 1 = the defaults. Engine-wide, live. Only GLBs that carry
     *  `_LOD<n>` meshes (`lecodes assets doctor --lod`) have levels to switch. */
    setLodBias(bias: number): void;
    /** LOD culling for every model that sets none (`model.lodCulling`): a share of the viewport height —
     *  a model whose bounding sphere looks smaller than that leaves the scene (no draw at all) and comes
     *  back once it is a quarter larger. `0.01` = under 1 % of the screen's height; `0` (default) = off.
     *  Scaled by `setLodBias`. Engine-wide, live. */
    setLodCulling(size: number): void;
    /**
     * How bright the environment (IBL) lights the scene, in lux — `SceneOptions.environmentIntensity`
     * after the fact. Live: it changes the probe's intensity, not the probe, so it costs nothing and
     * can be dragged. (`setDefaultIbl`, the call that installs a probe, rebuilds the cubemap from the
     * ktx every time — never drive a slider through a scene option that has to re-open.)
     *
     * `lecodes lightmap bake` reads the same number off the live probe, so a scene dimmed here bakes
     * dimmed. Hosts without the call keep whatever the scene opened with, and the getter still
     * reports what was asked for.
     */
    get environmentIntensity(): number;
    set environmentIntensity(lux: number);
    private static _warnedEnvIntensity;
    /**
     * Light the scene from a live REFLECTION PROBE (ReflectionProbe.ts) — a cube drawn around the probe's position, the
     * probe riding the car / standing in the room: chrome and glass show what is actually around them, moving objects
     * included. `null` gives the light back to the scene's own probe (`SceneOptions.ibl`, at `environmentIntensity`;
     * re-installing it reloads the probe — a switch, not a per-frame call). A probe in no scene yet starts its view in this
     * one; one already in another scene draws only while that scene is on show.
     *
     * Prefiltered (the default), the probe gives the reflections at every roughness — a car body, painted metal blur it as
     * they should — and the diffuse ambient too (then `environmentIntensity` no longer changes it); it costs a GPU
     * filtering per completed cube (`ReflectionProbeOptions.prefilter`). `prefilter: false` gives one sharp level:
     * mirror-like surfaces (roughness near 0) are right, rougher ones read the sharp cube too, and only the reflections
     * change — the diffuse ambient keeps the scene's own probe's shape at `environmentIntensity`.
     *
     * A probe that draws while it lights reads what it writes — fine on OpenGL; a Vulkan backend may want two probes in
     * turn (a prefiltered probe never does: it lights from the filtered copy). Leave the probe's own carrier out of its view
     * (`layers`), or the cube is the inside of the car. Warns once on a host without the call.
     */
    get environment(): ReflectionProbe | null;
    set environment(probe: ReflectionProbe | null);
    private static _warnedEnvTexture;
    /** The scene's stencil buffer on / off (see `SceneOptions.stencil`). */
    setStencil(enabled: boolean): void;
    add(...list: Node[]): this;
    remove(...list: Node[]): this;
    /** class → instance, the authoritative store (named accessors mirror this). Kept in the public
     *  types: it is what makes a Scene a `SystemHost` there. */
    readonly _systems: Map<Function, Aspect<any, any, any>>;
    /** Build a system from `opts` (a class already on the scene is detached and built afresh). Returns the scene typed
     *  as now-having it (`scene.system(Hud).hud`). A `System<'x', Scene2D>` is rejected here. */
    system<Self extends TargetOf<A>, A extends Aspect<any, any, any>>(this: Self, ctor: AspectCtor<A>, opts?: Partial<A>): Self & FieldOf<A>;
    /** Safe access — undefined if the system isn't attached. */
    get<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): A | undefined;
    /** Existence check AND type guard: inside `if (scene.has(Hud))`, `scene.hud` is present. */
    has<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): this is this & FieldOf<A>;
    /** Detach a system (runs its onDetach). Chainable. */
    removeSystem<A extends Aspect<any, any, any>>(ctor: AspectCtor<A>): this;
    /** Tear the scene down: every system detaches (last-attached first) and the scene closes. Nodes
     *  are yours — destroy the ones you own; the native scene object itself is not released. */
    destroy(): void;
    createOverlay(options?: SceneOptions): Scene;
    warmRender(): Promise<void>;
    /** The scene's picture as a PNG `File`: the composite of its next frame — the scene, its overlays
     *  and its background (an AR scene's camera image), not the UI over them — encoded by the host
     *  (a share, an upload, a `UIImage` source). Rejects when the scene is not the one on screen, or
     *  something else is shown before the frame. */
    capture(): Promise<File>;
    /** Precompile the scene's shader variants so nothing is compiled mid-game. Every material the host
     *  knows is queued for the sun / shadow / fog / skinning variants and the dynamic-light key — the
     *  first point light (a muzzle flash, an explosion) would otherwise rebuild every lit shader in view
     *  on that frame. Call it once the sun and fog are set, typically under a loading screen; materials
     *  loaded later are queued in the background as they are created. Resolves at once on a host
     *  without the bridge. */
    precompileShaders(): Promise<void>;
    readonly cl: (() => void)[];
    _backButtonCallback?: () => void;
    private _vd?;
    /** Fires when the scene becomes the visible destination (incl. a pop revealing it). */
    onOpen(callback: () => void): this;
    /** Fires when the scene stops being visible (closed, replaced, or covered by a push). */
    onClose(callback: () => void): this;
    /** Hardware/system back while the scene is current. */
    onBack(callback: () => void): this;
    /** @deprecated Renamed `onBack` (2026-09-26). An alias for the projects compiled before the
     *  rename; removed with the release that recompiles them. */
    onBackPressed(callback: () => void): this;
    /** The widgets over the scene while it is presented — a HUD, a dialog, a sheet: `scene.widgets(hud)`
     *  sets them, `widgets.append` / `.remove` manage them, `widgets.list` reads them. Laid out
     *  over it. A touch the UI claims (a button, a scrollable, a scrim, an editable) stays the widget's;
     *  one on a widget's plain text or beside it reaches the scene. */
    get widgets(): WidgetSet<this>;
    /** Make this the active scene — shows it as the current destination (replaces a screen /
     *  another scene; only the active scene renders). The runtime activates the engine as part of
     *  presenting the destination. */
    open(options?: PresentOptions): void | Promise<void>;
    close(options?: DismissOptions): void;
    addEventListener(channel: "click", callback: (ev: ClickEvent<Node | null>) => void): void;
    addEventListener(channel: "touchstart", callback: (ev: SurfaceTouchStartEvent<Node | null>) => void): void;
    removeEventListener(channel: "click" | "touchstart", callback: (ev: any) => void): void;
}
/**
 * A 3D scene rendered in a VR headset (OpenXR — e.g. Meta Quest). The headset drives the camera:
 * every frame both eyes are rendered from the tracked head pose, so `scene.camera` position/lookAt
 * have no effect while the scene is open. The world origin is at floor level (stage space) —
 * author content with the ground at y = 0 and the user standing at the origin.
 *
 * `open()` rejects on hosts without a VR runtime ("VR is not supported on this device").
 */
export declare class VRScene extends Scene {
    open(options?: PresentOptions): Promise<void>;
    close(options?: DismissOptions): void;
}
