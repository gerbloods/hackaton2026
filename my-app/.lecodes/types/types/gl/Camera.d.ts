import { Vec3 } from "../math/vec";
import { Node, type NodeTweenProps } from "./Node";
import { Ray } from "./Ray";
import { RenderTexture } from "./RenderTexture";
import { type TweenMeta } from "../animate/tween/spec";
import type { Animation } from "../animate/tween/Animation";
/** Animatable camera props on top of the node transform. `fov` / `near` / `far` are the SCENE camera's: on a secondary
 *  camera they throw (set them directly — they are live — or from `animate({ onUpdate })`). */
export type CameraTweenProps = NodeTweenProps & {
    fov?: number | number[];
    near?: number | number[];
    far?: number | number[];
};
/** `new Camera(options)`: a SECONDARY camera's lens and what its view draws (the scene's own camera is `scene.camera`). */
export type CameraOptions = {
    /** Vertical field of view in degrees (default 60). Live: `camera.fov`. */
    fov?: number;
    /** Near clip distance in metres (default 0.01). Live: `camera.near`. */
    near?: number;
    /** Far clip distance in metres (default 1000). Live: `camera.far`. */
    far?: number;
    /** The layers its view draws, a bit mask over `Node.layer` (default 0xff = everything): a renderable is drawn when its
     *  layers share a bit with these — the player's own body left out of a mirror. Fixed when the view starts. */
    layers?: number;
    /** Shadows in its view (default `true`): the view renders shadow maps of its own each time it draws. Fixed when the
     *  view starts. */
    shadows?: boolean;
};
/** `camera.renderToTexture(options)`: the picture's size. */
export type RenderToTextureOptions = {
    /** Texels wide, 1..4096 (default 256). */
    width?: number;
    /** Texels tall, 1..4096 (default 256). */
    height?: number;
};
/** Projection every host starts a scene with (creator-gl scene.cpp / the lite core agree on these). */
export declare const CAMERA_DEFAULTS: {
    fov: number;
    near: number;
    far: number;
};
/**
 * A camera: a Node (position, `lookAt`, parenting — it looks down its −Z) with a lens, `fov` / `near` / `far`. Two kinds:
 *  - THE SCENE CAMERA, `scene.camera`: made by the Scene, it draws the screen. Its exposure, `projectionMatrix` and the
 *    ray helpers (`getRay`, `getViewDirection`) are the screen's, and its projection tweens (`animateTo({ fov })`).
 *  - A SECONDARY camera, `new Camera({ fov, layers, shadows })`: a plain node until `renderToTexture({ width, height })`
 *    gives it a second view of its scene, drawn into a texture every frame the scene is on show — a rear-view mirror, a
 *    monitor, a security camera. Place it like any node (`car.add(mirrorCam)`); its lens is live (`mirrorCam.fov = 50`),
 *    its view's schedule is `enabled` / `everyNth`. A cube of light for reflections is a `ReflectionProbe`.
 */
export declare class Camera extends Node {
    /** The scene this camera draws the screen of (Scene `_attach`); -1 = a secondary camera. */
    private _sceneId;
    /** Tween `fov` / `near` / `far` (a zoom, a dolly — the scene camera's) and the transform — see {@link Node.animateTo}. */
    animateTo(props: CameraTweenProps & TweenMeta): Animation;
    animateFrom(props: CameraTweenProps & TweenMeta): Animation;
    /** The scene camera's live projection matrix (updated by the host when the viewport / fov changes). A secondary
     *  camera's stays zero: its projection is `fov` / `near` / `far` at its texture's aspect. */
    readonly projectionMatrix: Float32Array<ArrayBuffer>;
    private _fov;
    private _near;
    private _far;
    /** Stay quiet until the app actually sets something — hosts may be configured with their own
     *  defaults (the headless core takes a `fov` option) and a blind push would overwrite them. */
    private _projSet;
    private _exposure;
    private _ev;
    private _exposureSet;
    private readonly _layers;
    private readonly _shadows;
    private _enabled;
    private _everyNth;
    /** A SECONDARY camera (`scene.camera` is the scene's own): a plain node until `renderToTexture`. `options`: its lens
     *  (live after, through `fov` / `near` / `far`) and what its view draws (`layers`, `shadows` — fixed). */
    constructor(options?: CameraOptions);
    /**
     * Draw this camera's view of its scene into a new 2D texture of `width × height` texels (default 256 × 256): the
     * tone-mapped picture as the screen would show it (LDR) — `screen.material.map = cam.renderToTexture({ ... })`. The
     * camera holds it (`camera.texture`).
     *
     * THE VIEW starts once the camera is in a scene (added to one, or under a node that is — at once if it already is)
     * and draws every frame that scene is on show, after the frame's update passes (aspects, physics, animation: this
     * frame's poses) and before the scene's own picture. It sees the scene's renderables, lights, environment and sky (not
     * its overlays) from the camera's WORLD pose (scale ignored) through `fov` / `near` / `far` at the texture's aspect,
     * with the `layers` and `shadows` the camera was made with, at the scene camera's exposure; its post-processing is the
     * engine's default tone mapping (the scene's grading, bloom and the rest are not mirrored). Moving the camera to
     * another scene later does not move the view.
     *
     * COST: every render is another pass over the scene — with `shadows`, its own shadow maps too. Keep the texture small,
     * draw less often (`everyNth`), leave out what the view does not need (`layers`), and turn it off out of sight
     * (`enabled = false`).
     *
     * Calling it again REPLACES the texture and the view: the previous view stops at once, its texture keeps its last
     * picture while something still shows it. Throws on the scene camera, and on a host without render textures (the web
     * hosts, for now).
     */
    renderToTexture(options?: RenderToTextureOptions): RenderTexture;
    /** The texture `renderToTexture` made — the latest, null before one. */
    get texture(): RenderTexture | null;
    /** Whether this secondary camera's view draws (default `true`). Off keeps the last picture in its texture and costs
     *  nothing — a mirror out of sight; back on, it renders on the next frame drawn. The scene camera always draws (reads
     *  `true`; setting it throws). */
    get enabled(): boolean;
    set enabled(on: boolean);
    /** Render this secondary camera's view once every N frames DRAWN (default 1 = every frame). The count restarts with
     *  each change: the next frame drawn renders, then one in every N. The scene camera draws every frame (reads 1;
     *  setting it throws). */
    get everyNth(): number;
    set everyNth(n: number);
    /** Exposure compensation in stops (default 0): +1 doubles how bright the scene renders, −2
     *  quarters it. The one exposure knob most games need — a dark interior, a flash of white, or eye
     *  adaptation when the sun swings into view (drop it, and the sun stays at the display's peak
     *  while everything else darkens). Scene light follows it; particle `emissive` is post-exposure
     *  and does not, so a fireball keeps its on-screen brightness. Cheap to animate every frame. The
     *  scene camera's: a secondary camera's view renders at its scene camera's exposure (what is set on
     *  a secondary camera is kept, unused). */
    /** The camera's EV100 with the compensation in: log2(aperture² / shutterSpeed x 100 / iso) - compensation. Sunny 16 is
     *  ~15; a lit surface of luminance L lands on screen at L / (1.2 x 2^ev100). */
    get ev100(): number;
    get exposureCompensation(): number;
    set exposureCompensation(stops: number);
    /** The physical camera: `aperture` in f-stops, `shutterSpeed` in seconds, `iso`, plus the same
     *  `compensation` in stops — any subset, one call. `camera.setExposure({ iso: 400 })` is two stops
     *  brighter than the default f/16 · 1/125 · ISO 100. The scene camera's (as `exposureCompensation`). */
    setExposure(exposure: {
        aperture?: number;
        shutterSpeed?: number;
        iso?: number;
        compensation?: number;
    }): this;
    /** Hosts that predate the call keep the fixed default (older wasm / native builds). */
    private _applyExposure;
    /** Vertical field of view in degrees (default 60) — a smaller angle is a longer lens. Live on both kinds: a
     *  secondary camera's reaches its view at the next render (before `renderToTexture`, the view's starting value). */
    get fov(): number;
    set fov(degrees: number);
    /** The horizontal field of view in degrees: the scene camera's at the screen's aspect, a secondary camera's at its
     *  texture's (square before `renderToTexture`). */
    get horizontalFov(): number;
    /** Near clip distance (default 0.01) — nothing closer than this draws. Live, as `fov`. */
    get near(): number;
    set near(distance: number);
    /** Far clip distance / view range (default 1000) — geometry past it is culled. Shadows keep
     *  their own (shorter) range, so a long view distance doesn't cost shadow sharpness. Live, as `fov`. */
    get far(): number;
    set far(distance: number);
    /** Set any of fov / near / far in one call: `camera.setProjection({ fov: 45, far: 5000 })`. */
    setProjection(projection: {
        fov?: number;
        near?: number;
        far?: number;
    }): this;
    /** Hosts that predate the call keep the fixed defaults (older wasm / native builds); a secondary camera's view keeps
     *  the projection it started with (warned once). */
    private _applyProjection;
    private static _warnedViewProjection;
    private _following;
    /** The node the camera currently follows (`follow()`), or null. */
    get following(): Node | null;
    /**
     * Make the camera ride a node: every late frame the camera takes the node's WORLD pose (−Z =
     * view direction), so movement aspects / animation on that node are camera moves — dolly shots,
     * a cutscene path, a `CameraPlace` in a scene file. A node carrying a `CameraPlace` also hands
     * over its projection (fov / near / far). `follow(null)` releases the camera where it is.
     * Following a new node stops following the previous one, and a node leads one camera at a time.
     * Either kind: the pose is written as the camera's own transform, so a following secondary
     * camera is a scene root, not a child.
     */
    follow(target: Node | {
        node: Node;
        applyTo(camera: Camera): void;
    } | null): this;
    /** The scene view's [width, height] in logical units — the units of the scene's touches
     *  (`clientX` / `clientY`) and of `getRay`, on every host; × `device.pixelRatio` for device px.
     *  [0, 0] before the scene has a viewport. The screen's, whichever camera reads it. */
    get displaySize(): [number, number];
    /** World-space ray direction through a point of the scene view (logical units, as a touch's). The scene camera's
     *  (a secondary camera throws). */
    getViewDirection(screenX: number, screenY: number): Vec3;
    /** A pick ray from the camera through a point of the scene view (logical units, as a touch's). The scene camera's
     *  (a secondary camera throws). */
    getRay(screenX: number, screenY: number): Ray;
}
